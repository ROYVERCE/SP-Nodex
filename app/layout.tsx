import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Instrument_Sans, JetBrains_Mono } from "next/font/google";
import { ToastProvider } from "@/components/ui/toast";
import "./globals.css";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const body = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

const description =
  "Create a wallet in seconds, pay with Lightning and let anyone in Tanzania receive Shillings in M-Pesa. No email, no password.";

export const metadata: Metadata = {
  metadataBase: new URL("https://spnodex.xyz"),
  title: {
    default: "SP Nodex — Send Bitcoin. They get M-Pesa.",
    template: "%s — SP Nodex",
  },
  description,
  applicationName: "SP Nodex",
  keywords: [
    "SP Nodex",
    "Bitcoin Tanzania",
    "Lightning Network",
    "M-Pesa",
    "Vodacom",
    "send Bitcoin to M-Pesa",
  ],
  authors: [{ name: "SP Nodex" }],
  openGraph: {
    type: "website",
    siteName: "SP Nodex",
    title: "SP Nodex — Send Bitcoin. They get M-Pesa.",
    description,
    images: [
      {
        url: "/assets/og.png",
        width: 1200,
        height: 630,
        alt: "SP Nodex — Send Bitcoin. They get M-Pesa.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "SP Nodex — Send Bitcoin. They get M-Pesa.",
    description,
    images: ["/assets/og.png"],
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
    apple: "/apple-touch-icon.png",
  },
  manifest: "/site.webmanifest",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0a0b0d" },
    { media: "(prefers-color-scheme: light)", color: "#f4efe4" },
  ],
};

const themeScript = `try{var m=localStorage.getItem("spnodex-theme")||"system";document.documentElement.dataset.theme=m==="light"||m==="dark"?m:(matchMedia("(prefers-color-scheme:light)").matches?"light":"dark")}catch(e){document.documentElement.dataset.theme="dark"}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className={`${display.variable} ${body.variable} ${mono.variable}`}>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
