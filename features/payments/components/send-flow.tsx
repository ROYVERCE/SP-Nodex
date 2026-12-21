"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { buttonClass } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { Icon } from "@/components/ui/icon";
import { useAppHref } from "@/components/ui/app-surface";
import { Spinner } from "@/components/ui/spinner";
import { api, errorMessage } from "@/lib/api/client";
import { formatCountdown, formatPhone, formatSats, formatTzs } from "@/lib/format";
import type { PaymentResponse, PaymentStatusResponse, QuoteResponse, SendFormValues } from "@/features/payments/types";

import { isVodacomMpesa, normalizeTzPhone, parseTzs } from "../rules";
import { TERMINAL } from "../status";

const INVOICE_MS = 15 * 60 * 1000;

const STATUS_TEXT: Record<PaymentResponse["status"], string> = {
  pending_payment: "Waiting for Bitcoin payment",
  paid_processing: "Bitcoin received. M-Pesa payout processing",
  delivered: "M-Pesa delivered",
  expired: "Payment expired",
  failed: "Payment failed",
};

interface QuoteState {
  body: SendFormValues;
  recipient: string;
  recipientName: string;
  amountTzs: number;
  providerFeePercent: number;
  estimatedSats: number;
  expiresAt: number;
  idempotencyKey: string;
}

interface PaymentState extends PaymentResponse {
  amountTzs: number;
  receipt?: string | null;
}

export function SendFlow({
  initialPhone = "",
  initialName = "",
}: {
  /** A masked payment history entry can prefill only the name. */
  initialPhone?: string;
  initialName?: string;
} = {}) {
  const appHref = useAppHref();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [phone, setPhone] = useState(initialPhone);
  const [recipientName, setRecipientName] = useState(initialName);
  const [amount, setAmount] = useState("");
  const [formError, setFormError] = useState("");
  const [quoteError, setQuoteError] = useState("");
  const [quoted, setQuoted] = useState<QuoteState | null>(null);
  const [payment, setPayment] = useState<PaymentState | null>(null);
  const [busy, setBusy] = useState<"quote" | "generate" | null>(null);
  const [quoteLeft, setQuoteLeft] = useState(0);
  const [invoiceLeft, setInvoiceLeft] = useState(0);
  const [statusDraft, setStatusDraft] = useState<PaymentStatusResponse | null>(null);
  const [supportNeeded, setSupportNeeded] = useState(false);
  const [providerDown, setProviderDown] = useState<{ reason?: string } | null>(null);

  const heading = useRef<HTMLHeadingElement>(null);
  const previousStep = useRef(step);
  useEffect(() => {
    if (previousStep.current === step) return;
    previousStep.current = step;
    heading.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [step]);

  const mountedRef = useRef(true);
  const activePaymentIdRef = useRef<string | null>(null);
  const pollRef = useRef<number | null>(null);
  const [delayed, setDelayed] = useState(false);

  const stopPoll = useCallback(() => {
    if (pollRef.current) window.clearTimeout(pollRef.current);
    pollRef.current = null;
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      activePaymentIdRef.current = null;
      stopPoll();
    };
  }, [stopPoll]);

  /* 60s quote countdown */
  useEffect(() => {
    if (step !== 2 || !quoted) return;
    function tick() {
      if (!quoted) return;
      const left = quoted.expiresAt - Date.now();
      setQuoteLeft(Math.max(0, left));
      if (left <= 0) {
        window.clearInterval(timer);
        setQuoteError("Quote expired. Press Edit to get a new one.");
      }
    }
    const timer = window.setInterval(tick, 500);
    tick();
    return () => window.clearInterval(timer);
  }, [step, quoted]);

  /* invoice expiry countdown */
  useEffect(() => {
    if (step !== 3 || !payment) return;
    const expiresAt = new Date(payment.expiresAt).getTime();
    function tick() {
      setInvoiceLeft(Math.max(0, expiresAt - Date.now()));
    }
    const timer = window.setInterval(tick, 500);
    tick();
    return () => window.clearInterval(timer);
  }, [step, payment]);

  const applyStatus = useCallback((id: string, data: PaymentStatusResponse) => {
    setPayment((current) =>
      current && current.id === id
        ? {
            ...current,
            status: data.status,
            amountTzs: data.amountTzs ?? current.amountTzs,
            supportRef: data.supportRef ?? current.supportRef,
            receipt: data.receipt,
          }
        : current,
    );
    setStatusDraft(data);
    setSupportNeeded(Boolean(data.needsSupport));
    setProviderDown(null);
  }, []);

  // Schedule after completion so slow responses cannot overwrite newer statuses.
  function startPoll(id: string) {
    stopPoll();
    activePaymentIdRef.current = id;
    setDelayed(false);
    async function check() {
      const result = await api<PaymentStatusResponse>(`/api/payments/status/${id}`);
      if (activePaymentIdRef.current !== id) return;
      if (!result.ok) {
        setDelayed(result.status !== 503);
        setProviderDown(result.status === 503 ? { reason: errorMessage(result) } : null);
      } else {
        setDelayed(false);
        applyStatus(id, result.data);
        if (TERMINAL.has(result.data.status)) return;
      }
      pollRef.current = window.setTimeout(
        check,
        result.ok ? 5000 : result.status === 503 ? 60_000 : 10_000,
      );
    }
    pollRef.current = window.setTimeout(check, 2000);
  }

  async function onQuote(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const rawPhone = phone.trim();
    const name = recipientName.trim();
    const parsedAmount = parseTzs(amount);
    if (!rawPhone || !name) {
      setFormError("Enter the M-Pesa number, registered full name and amount.");
      return;
    }
    const normalized = normalizeTzPhone(rawPhone);
    if (!normalized || !isVodacomMpesa(normalized)) {
      setFormError("Only Vodacom M-Pesa numbers (0740 to 0769, 0790 to 0799) are supported.");
      return;
    }
    if (!/^[\p{L}\p{M}][\p{L}\p{M}'’ .-]{1,79}$/u.test(name)) {
      setFormError("Enter the recipient’s full registered name.");
      return;
    }
    if (parsedAmount === null) {
      setFormError("Enter 2,500 to 100,000 TZS in whole shillings.");
      return;
    }
    setFormError("");
    setBusy("quote");
    const body: SendFormValues = { phone: rawPhone, amountTzs: parsedAmount, recipientName: name };
    const result = await api<QuoteResponse>("/api/payments/quote", { method: "POST", body });
    if (!mountedRef.current) return;
    setBusy(null);
    if (!result.ok) {
      setFormError(errorMessage(result, "Unable to get a quote right now. Please try again."));
      return;
    }
    setQuoted({
      body,
      recipient: result.data.recipient,
      recipientName: result.data.recipientName,
      amountTzs: result.data.amountTzs,
      providerFeePercent: result.data.providerFeePercent,
      estimatedSats: result.data.estimatedSats,
      expiresAt: new Date(result.data.quoteExpiresAt).getTime(),
      idempotencyKey: crypto.randomUUID(),
    });
    setQuoteLeft(Math.max(0, new Date(result.data.quoteExpiresAt).getTime() - Date.now()));
    setQuoteError("");
    setStep(2);
  }

  function onEdit() {
    setQuoteError("");
    setStep(1);
  }

  async function onGenerate() {
    if (!quoted) return;
    if (Date.now() >= quoted.expiresAt) {
      setQuoteError("Quote expired. Press Edit to get a new one.");
      return;
    }
    setQuoteError("");
    setBusy("generate");
    const result = await api<PaymentResponse>("/api/payments/generate", {
      method: "POST",
      body: quoted.body,
      headers: { "Idempotency-Key": quoted.idempotencyKey },
    });
    if (!mountedRef.current) return;
    setBusy(null);
    if (!result.ok) {
      setQuoteError(errorMessage(result, "Unable to create an invoice right now. Please try again."));
      return;
    }
    const next: PaymentState = { ...result.data };
    setStatusDraft(null);
    setSupportNeeded(false);
    setProviderDown(null);
    setPayment(next);
    setInvoiceLeft(Math.max(0, new Date(next.expiresAt).getTime() - Date.now()));
    setStep(3);
    startPoll(next.id);
  }

  function sendAnother() {
    stopPoll();
    activePaymentIdRef.current = null;
    setPayment(null);
    setStatusDraft(null);
    setSupportNeeded(false);
    setProviderDown(null);
    setStep(1);
  }

  if (step === 1) {
    const amountValue = parseTzs(amount);
    const amountState = !amount ? "idle" : amountValue !== null ? "ok" : "bad";
    const normalized = phone ? normalizeTzPhone(phone) : null;
    const phoneState = !phone ? "idle" : normalized && isVodacomMpesa(normalized) ? "ok" : "bad";

    return (
      <div className="card form-card send-card">
        <div className="form-head">
          <span className="auth-step">
            <i data-on="true" />
            <i />
            <i />
            Step 1 of 3
          </span>
          <h1 ref={heading} tabIndex={-1}>Send to M-Pesa</h1>
          <p className="muted">Vodacom M-Pesa only. 2,500 to 100,000 TZS per transfer.</p>
        </div>
        <form className="form-stack" onSubmit={onQuote} noValidate>
          <div className="amount-field" data-state={amountState}>
            <label className="label" htmlFor="send-amount">
              Recipient gets
            </label>
            <div className="amount-input">
              <input
                id="send-amount"
                aria-describedby="amount-note"
                aria-invalid={amountState === "bad"}
                inputMode="numeric"
                size={Math.max(amount.length, 1)}
                placeholder="0"
                autoComplete="off"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
              />
              <span>TZS</span>
            </div>
            <div className="amount-presets" role="group" aria-label="Quick amounts">
              {[5000, 10000, 25000, 50000].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  aria-pressed={amountValue === preset}
                  onClick={() => setAmount(String(preset))}
                >
                  {preset.toLocaleString("en-US")}
                </button>
              ))}
            </div>
            <p id="amount-note" className="amount-note">
              {amountState === "bad"
                ? "Enter 2,500 to 100,000 TZS in whole shillings."
                : "Review the estimated sats before creating an invoice."}
            </p>
          </div>

          <div className="field">
            <div className="label-row">
              <label className="label" htmlFor="send-phone">
                M-Pesa number
              </label>
              <span className="label-check" data-ok={phoneState === "ok" ? "true" : undefined}>
                <Icon name="check" />
                {phoneState === "ok"
                  ? "Vodacom number"
                  : phoneState === "bad"
                    ? "Use a Vodacom 074, 075, 076 or 079 number"
                    : "Vodacom only"}
              </span>
            </div>
            <input
              id="send-phone"
              aria-invalid={phoneState === "bad"}
              className="input input-mono"
              inputMode="tel"
              placeholder="0741 234 567"
              autoComplete="off"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
            />
          </div>
          <div className="field">
            <label className="label" htmlFor="send-name">
              Registered name
            </label>
            <input
              id="send-name"
              className="input"
              maxLength={80}
              placeholder="Jane Asha Mushi"
              autoComplete="name"
              value={recipientName}
              onChange={(event) => setRecipientName(event.target.value)}
            />
            <p className="field-hint">Exactly as it appears on the recipient’s M-Pesa account.</p>
          </div>
          {formError ? (
            <p className="error-text" role="alert">
              {formError}
            </p>
          ) : null}
          <button
            type="submit"
            className={buttonClass({ variant: "primary", size: "lg", block: true })}
            disabled={busy === "quote"}
          >
            {busy === "quote" ? <Spinner /> : null}
            {busy === "quote" ? "Getting quote…" : "Get quote"}
          </button>
        </form>
      </div>
    );
  }

  if (step === 2 && quoted) {
    const expired = quoteLeft <= 0;
    return (
      <div className="card form-card">
        <div className="form-head">
          <span className="auth-step">
            <i data-on="true" />
            <i data-on="true" />
            <i />
            Step 2 of 3
          </span>
          <h1 ref={heading} tabIndex={-1}>Check the numbers</h1>
          <p className="muted">Nothing leaves your wallet until you pay the invoice on the next screen.</p>
        </div>

        <div className="summary-list">
          <div>
            <span>Recipient</span>
            <strong>{quoted.recipientName}</strong>
          </div>
          <div>
            <span>M-Pesa number</span>
            <strong className="mono">{formatPhone(quoted.recipient)}</strong>
          </div>
          <div>
            <span>Recipient gets</span>
            <strong>{formatTzs(quoted.amountTzs)}</strong>
          </div>
          <div>
            <span>Payout fee</span>
            <strong>{Number(quoted.providerFeePercent.toFixed(2))}%</strong>
          </div>
          <div>
            <span>SP Nodex fee</span>
            <strong>0%</strong>
          </div>
          <div className="summary-total">
            <span>You pay with Lightning</span>
            <strong>≈ {formatSats(quoted.estimatedSats)}</strong>
          </div>
          <div>
            <span>Quote valid for</span>
            <strong className="mono">{formatCountdown(quoteLeft)}</strong>
          </div>
        </div>

        <div className="callout">
          <Icon name="info" />
          <span>The exact sats amount is fixed when the invoice is created.</span>
        </div>

        {quoteError ? (
          <p className="error-text" role="alert">
            {quoteError}
          </p>
        ) : null}

        <div className="form-actions">
          <button
            type="button"
            className={buttonClass({ variant: "secondary" })}
            disabled={busy === "generate"}
            onClick={onEdit}
          >
            Edit
          </button>
          <button
            type="button"
            className={buttonClass({ variant: "primary" })}
            onClick={onGenerate}
            disabled={busy === "generate" || expired}
          >
            {busy === "generate" ? <Spinner /> : null}
            {busy === "generate" ? "Creating invoice…" : "Create invoice"}
          </button>
        </div>
      </div>
    );
  }

  if (!payment) return null;

  const status = payment.status;
  const awaitingConfirmation = status === "pending_payment" && invoiceLeft <= 0;
  const terminal = TERMINAL.has(status);
  const receiptAvailable = status === "paid_processing" || status === "delivered";
  const displayRef = statusDraft?.supportRef ?? payment.supportRef;

  return (
    <div className="invoice-wrap">
      <div className="card invoice-card">
        <div className="invoice-head">
          <div>
            <span className="auth-step">
              <i data-on="true" />
              <i data-on="true" />
              <i data-on="true" />
              Step 3 of 3
            </span>
            <h1 ref={heading} tabIndex={-1}>
              {awaitingConfirmation
                ? "Checking payment"
                : status === "pending_payment"
                  ? "Pay with Lightning"
                  : "Payment details"}
            </h1>
          </div>
          <span className="invoice-status" data-status={status} role="status">
            {awaitingConfirmation ? "Confirming status" : STATUS_TEXT[status]}
          </span>
        </div>

        {awaitingConfirmation ? (
          <p className="callout" role="status">
            The payment window has closed. Wait for confirmation before sending again.
          </p>
        ) : status === "pending_payment" ? (
          <>
            <div className="invoice-progress" data-low={invoiceLeft > 0 && invoiceLeft < 120_000} aria-hidden="true">
              <span style={{ transform: `scaleX(${Math.max(0, Math.min(1, invoiceLeft / INVOICE_MS))})` }} />
            </div>
            <div className="invoice-body">
              <div className="pay-amount">
                <span className="preview-label">Pay exactly</span>
                <p>
                  <strong>{payment.amountSats.toLocaleString("en-US")}</strong>
                  <span>sats</span>
                </p>
              </div>
              <div className="qr-box" aria-label="Lightning invoice QR code">
                <QRCodeSVG
                  value={`lightning:${payment.invoice}`}
                  size={210}
                  bgColor="#ffffff"
                  fgColor="#0a0a0b"
                  level="L"
                  marginSize={1}
                />
              </div>
              <div className="summary-list summary-compact">
                <div>
                  <span>Recipient</span>
                  <strong>{quoted?.recipientName}</strong>
                </div>
                <div>
                  <span>Recipient gets</span>
                  <strong>{formatTzs(payment.amountTzs)}</strong>
                </div>
                <div>
                  <span>Invoice expires in</span>
                  <strong className="mono">{formatCountdown(invoiceLeft)}</strong>
                </div>
              </div>
              <div className="raw-invoice mono">{payment.invoice}</div>
              <div className="invoice-actions">
                <CopyButton
                  value={payment.invoice}
                  label="Copy invoice"
                  ariaLabel="Copy the Lightning invoice"
                  successMessage="Invoice copied"
                  className={buttonClass({ variant: "secondary" })}
                />
                <a className={buttonClass({ variant: "primary" })} href={`lightning:${payment.invoice}`}>
                  Open in wallet
                </a>
                <a
                  className={buttonClass({ variant: "secondary" })}
                  href={`https://guardrail.branta.pro/v2/verify/${encodeURIComponent(payment.invoice)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Verify with Branta
                </a>
              </div>
              <p className="hint">
                Opens Branta in a new tab so you can check this invoice before you pay. Also compare the amount and
                recipient name in your wallet.
              </p>
            </div>
          </>
        ) : (
          <div className="outcome">
            {status === "delivered" ? (
              <svg className="ring-ok" viewBox="0 0 72 72" aria-hidden="true">
                <circle cx="36" cy="36" r="30" />
                <path d="M22 37l10 10 18-21" />
              </svg>
            ) : status === "paid_processing" ? (
              <Spinner large />
            ) : (
              <span className="outcome-icon">
                <Icon name="alert" />
              </span>
            )}
            <p className="outcome-text">
              {status === "delivered"
                ? `${formatTzs(payment.amountTzs)} delivered to ${quoted?.recipientName ?? "the recipient"}.${
                    payment.receipt ? ` Receipt ${payment.receipt}.` : ""
                  }`
                : status === "paid_processing"
                  ? "Bitcoin received. Your M-Pesa payout is processing and usually lands in about a minute."
                  : status === "expired"
                    ? "This invoice expired before payment. Nothing was taken."
                    : "This payment could not be completed."}
            </p>
            {receiptAvailable ? (
              <a className={buttonClass({ variant: "primary" })} href={`/api/receipts/${payment.id}`} download>
                <Icon name="download" />
                Download receipt (PDF)
              </a>
            ) : null}
          </div>
        )}

        <div className="callout">
          <Icon name="info" />
          <span>
            {delayed
              ? "Status update delayed. Retrying automatically. Reference "
              : supportNeeded
                ? "This is taking longer than usual. Contact support with reference "
                : providerDown
                  ? "Status check delayed. Reference "
                  : "Support reference: "}
            <strong>{displayRef}</strong>
            {providerDown?.reason ? ` (${providerDown.reason})` : ""}
          </span>
        </div>

        {terminal ? (
          <div className="form-actions">
            <button type="button" className={buttonClass({ variant: "primary" })} onClick={sendAnother}>
              Send another
            </button>
            <Link href={appHref("/")} className={buttonClass({ variant: "secondary" })}>
              Done
            </Link>
          </div>
        ) : null}
      </div>
    </div>
  );
}
