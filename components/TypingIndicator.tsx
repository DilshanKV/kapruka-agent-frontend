export default function TypingIndicator() {
  return (
    <div className="flex justify-start">
      <div className="hud-panel glow-cyan flex items-center gap-1.5 rounded-2xl rounded-bl-sm px-4 py-3">
        <span className="h-2 w-2 animate-bounce rounded-full bg-cyan-400 [animation-delay:-0.3s]" />
        <span className="h-2 w-2 animate-bounce rounded-full bg-cyan-400 [animation-delay:-0.15s]" />
        <span className="h-2 w-2 animate-bounce rounded-full bg-cyan-400" />
      </div>
    </div>
  );
}
