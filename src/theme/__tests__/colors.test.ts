import { darkColors, lightColors, type Palette } from "@/theme/colors";

/** WCAG 2.x relative luminance of a #RRGGBB colour. */
function luminance(hex: string): number {
  const channels = [1, 3, 5].map(
    (i) => parseInt(hex.slice(i, i + 2), 16) / 255,
  );
  const [r, g, b] = channels.map((c) =>
    c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** AA for body text. */
const AA_TEXT = 4.5;
/** AA for icons and other non-text UI (WCAG 1.4.11). */
const AA_NON_TEXT = 3;

type Key = keyof Palette;

/** Every foreground/background pair the app actually draws as text. */
const TEXT_PAIRS: [Key, Key][] = [
  ["textPrimary", "background"],
  ["textPrimary", "card"],
  ["textPrimary", "surface"],
  ["textSecondary", "card"],
  ["textMuted", "background"],
  ["textMuted", "card"],
  ["accentText", "background"],
  ["accentText", "card"],
  ["accentText", "primaryLight"],
  ["completedWord", "surface"],
  ["activeWord", "surface"],
  // The paused bookmark draws the active sentence on activeWordBg.
  ["activeWord", "activeWordBg"],
  ["textPrimary", "activeWordBg"],
  ["textPrimary", "primaryLight"],
  ["success", "card"],
];

describe.each([
  ["light", lightColors],
  ["dark", darkColors],
])("%s palette", (_name, palette) => {
  it.each(TEXT_PAIRS)("%s on %s meets AA for text", (fg, bg) => {
    expect(contrast(palette[fg], palette[bg])).toBeGreaterThanOrEqual(AA_TEXT);
  });

  it("keeps read, unread and already-read text apart", () => {
    // Read/unread are also told apart by hue (orange vs neutral), so this
    // only guards against the two becoming nearly the same colour.
    expect(
      contrast(palette.textPrimary, palette.completedWord),
    ).toBeGreaterThan(2);
    expect(palette.activeWord).not.toBe(palette.textPrimary);
  });

  it("draws icons on the brand fill at AA for non-text", () => {
    expect(contrast(palette.onPrimary, palette.primary)).toBeGreaterThanOrEqual(
      AA_NON_TEXT,
    );
  });

  it("uses only #RRGGBB values", () => {
    for (const value of Object.values(palette)) {
      expect(value).toMatch(/^#[0-9A-F]{6}$/i);
    }
  });
});
