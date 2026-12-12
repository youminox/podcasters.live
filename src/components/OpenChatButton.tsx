"use client";

export default function OpenChatButton({
  label = "Consultar al Ingeniero de Audio IA",
  className = "btn btn-amber shine",
}: {
  label?: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      data-magnetic
      onClick={() => window.dispatchEvent(new Event("pd-open-chat"))}
      className={className}
    >
      <span aria-hidden="true">🎙️</span>
      <span>{label}</span>
    </button>
  );
}
