// Quiet placeholder for "nothing here yet" and recoverable problems.
// One small tinted panel — no dashed card, no big emoji.
type Props = {
  title: string;
  children?: React.ReactNode; // hint text and/or an action button
  tone?: "neutral" | "warn";
};

export default function EmptyState({ title, children, tone = "neutral" }: Props) {
  const colors =
    tone === "warn"
      ? "bg-accent-100/60 text-amber-900"
      : "bg-stone-100/70 text-stone-600";
  return (
    <div className={`motion-safe:animate-step-in rounded-3xl px-5 py-6 text-center ${colors}`}>
      <p className="font-bold text-stone-800">{title}</p>
      {children && <div className="mt-1 text-sm">{children}</div>}
    </div>
  );
}
