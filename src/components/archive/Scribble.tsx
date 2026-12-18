/* A hand-drawn underline. It draws itself once with motion allowed; otherwise it is simply there. */
export function Scribble() {
  return (
    <svg className="arc-scribble" viewBox="0 0 400 20" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path pathLength="1" d="M4 12 C 50 3, 100 18, 170 9 S 290 4, 330 11 S 380 13, 396 7" />
      <path pathLength="1" d="M30 18 C 110 12, 200 19, 300 15" style={{ opacity: 0.6 }} />
    </svg>
  );
}
