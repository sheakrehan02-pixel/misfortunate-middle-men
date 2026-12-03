/**
 * The house mark: three M's that are also a saw-tooth roofline,
 * with a chimney on the last one.
 */
export function Mark({ size = 34 }: { size?: number }) {
  return (
    <svg className="mark" width={size * 1.35} height={size} viewBox="0 0 54 40" aria-hidden="true">
      <path
        d="M5 35V13l7 11 7-11v22m0-22 7 11 7-11v22m0-22 7 11 7-11v22"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M43.5 12V5.5" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M2 35.2h50" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}
