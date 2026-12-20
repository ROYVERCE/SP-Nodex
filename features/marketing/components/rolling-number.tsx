const n = (value: number) => value.toLocaleString("en-US");

const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

/**
 * A mechanical counter: every digit is a drum that rolls to its new place,
 * and the drums settle right to left, as a till's do. Columns are keyed from
 * the right so a units drum stays the units drum when the number grows.
 */
export function Rolling({ value }: { value: number }) {
  const chars = n(value).split("");
  return (
    <i className="odo" aria-hidden="true">
      {chars.map((c, i) => {
        const fromRight = chars.length - 1 - i;
        return /\d/.test(c) ? (
          <i
            key={`d${fromRight}`}
            className="odo-drum"
            style={{ ["--d" as string]: Number(c), ["--k" as string]: fromRight }}
          >
            <i className="odo-strip">
              {DIGITS.map((d) => (
                <i key={d}>{d}</i>
              ))}
            </i>
          </i>
        ) : (
          <i key={`s${fromRight}`} className="odo-sep">
            {c}
          </i>
        );
      })}
    </i>
  );
}
