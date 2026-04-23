export function ProgressBar({ pct }: { pct: number }) {
  return (
    <div className="relative h-1 bg-neutral-800 overflow-hidden">
      <div
        className="absolute inset-y-0 left-0 transition-all duration-500 bg-[#03fcfc]"
        style={{ width: `${Math.max(0, Math.min(100, pct))}%` }}
      />
    </div>
  );
}
