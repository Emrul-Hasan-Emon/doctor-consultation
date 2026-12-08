/**
 * The glow behind a dark section: slow coloured light and a fine grid. Purely
 * decorative, so it is hidden from screen readers and takes no clicks.
 */
export function Backdrop({ calm }: { calm?: boolean }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      <div className="animate-drift absolute -top-40 left-[8%] size-136 rounded-full bg-teal-500/25 blur-[110px]" />
      <div className="animate-drift absolute top-10 -right-20 size-120 rounded-full bg-emerald-400/15 blur-[110px] [animation-delay:-6s]" />
      {!calm && (
        <div className="animate-drift absolute -bottom-52 left-[38%] size-104 rounded-full bg-gold-400/12 blur-[120px] [animation-delay:-11s]" />
      )}
      <div className="bg-grid absolute inset-0" />
    </div>
  );
}
