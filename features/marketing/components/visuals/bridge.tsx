import { PartnerMark } from "@/components/ui/partner-mark";
import { Glyph } from "@/components/ui/glyph";

/**
 * About: what SP Nodex is, drawn as the thing it is. Lightning on one side,
 * Vodacom M-Pesa on the other, SP Nodex in between, and one payment crossing.
 */
export function BridgeVisual() {
  return (
    <div className="bridge" aria-hidden="true">
      <div className="bridge-row">
        <span className="bridge-end">
          <span className="bridge-tile bridge-tile-ln">
            <Glyph name="bolt" />
          </span>
          <small>Lightning</small>
        </span>

        <span className="bridge-span">
          <span className="bridge-line" />
          <span className="bridge-hub">
            <span className="bridge-hub-mark">
              <Glyph name="bolt" />
            </span>
            SP Nodex
          </span>
          <span className="bridge-token">
            <b>6,398 sats</b>
            <b>10,000 TZS</b>
          </span>
        </span>

        <span className="bridge-end">
          <span className="bridge-tile bridge-tile-voda">
            <PartnerMark name="mpesa" />
          </span>
          <small>M-Pesa</small>
        </span>
      </div>
      <p className="bridge-place">
        <span>Dar es Salaam</span>
        <span>6.79° S, 39.21° E</span>
      </p>
    </div>
  );
}
