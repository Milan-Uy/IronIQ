export function TypingIndicator() {
  return (
    <div className="flex items-center gap-1.5 py-2" role="status">
      <span className="sr-only">The coach is thinking</span>
      {[0, 150, 300].map((delay) => (
        <span
          key={delay}
          aria-hidden
          className="size-1.5 rounded-full bg-primary-tint"
          style={{ animation: "ironiq-pulse-dot 1.2s ease-in-out infinite", animationDelay: `${delay}ms` }}
        />
      ))}
    </div>
  );
}
