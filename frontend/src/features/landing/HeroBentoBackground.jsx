export default function HeroBentoBackground() {
  return (
    <div
      className="pointer-events-none absolute inset-0 select-none overflow-hidden"
      aria-hidden="true"
    >
      {/* ── Base Deep Blue + White Atmosphere ── */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#060e22] via-[#091b3e] to-[#040816]" />

      {/* ── Blending Ambient Gradients (Gradients of Blue & Soft White) ── */}
      <div className="absolute -top-32 -left-20 h-96 w-96 rounded-full bg-blue-600/25 blur-3xl" />
      <div className="absolute top-1/4 -right-24 h-[32rem] w-[32rem] rounded-full bg-sky-400/20 blur-3xl" />
      <div className="absolute bottom-20 left-1/3 h-80 w-80 rounded-full bg-indigo-500/20 blur-3xl" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-96 w-96 rounded-full bg-blue-400/10 blur-2xl" />
    </div>
  );
}
