import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "./useAuth.js";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
      <path
        fill="currentColor"
        d="M21.35 11.1H12v2.98h5.35c-.23 1.38-1 2.54-2.14 3.32v2.76h3.46c2.02-1.86 3.18-4.6 3.18-7.86 0-.76-.07-1.47-.2-2.2Z"
      />
      <path
        fill="currentColor"
        d="M12 22c2.97 0 5.46-.98 7.28-2.66l-3.46-2.76c-.96.65-2.2 1.03-3.82 1.03-2.94 0-5.43-1.87-6.32-4.4H2.09v2.84A10 10 0 0 0 12 22Z"
      />
      <path
        fill="currentColor"
        d="M5.68 13.21A5.98 5.98 0 0 1 5.36 11c0-.77.13-1.52.32-2.21V5.95H2.09A10 10 0 0 0 2 11c0 1.61.39 3.14 1.07 4.45l2.61-2.24Z"
      />
      <path
        fill="currentColor"
        d="M12 4.12c1.62 0 3.07.56 4.22 1.66l3.16-3.16C17.45.88 14.97 0 12 0A10 10 0 0 0 2.09 5.95l3.59 2.84C6.57 6 9.06 4.12 12 4.12Z"
      />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
      <path
        fill="currentColor"
        d="M16.7 13.2c0-2.3 1.9-3.4 1.9-3.4-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.1-2.8.8-3.5.8-.8 0-1.9-.8-3-.8-1.5 0-3 .9-3.9 2.2-1.6 2.4-.4 5.9 1.1 7.9.7 1 1.5 2 2.6 1.9 1 0 1.4-.6 2.7-.6s1.7.6 2.8.6c1.1 0 1.8-1 2.5-1.9.8-1 1.1-2 1.1-2.1 0 0-2-.8-2-2.8Z"
      />
      <path
        fill="currentColor"
        d="M14.7 3.7c.6-.8 1-1.9.9-3-1 .1-2.2.7-2.9 1.5-.6.7-1.1 1.8-1 2.9 1 .1 2.1-.5 3-1.4Z"
      />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
      <path
        fill="currentColor"
        d="M4.98 3.5a2.48 2.48 0 1 1 0 4.96 2.48 2.48 0 0 1 0-4.96ZM3 8.75h3.95V21H3V8.75Zm7.02 0h3.78v1.67h.05c.53-1 1.84-2.05 3.78-2.05 4.04 0 4.79 2.66 4.79 6.12V21h-3.94v-5.2c0-1.24-.02-2.83-1.73-2.83-1.74 0-2 1.36-2 2.74V21h-3.93V8.75Z"
      />
    </svg>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   Left-panel: dot grid + node/connection graph.
   Uses viewBox so coordinates are absolute pixels — percentages are INVALID
   for SVG shape attributes (cx, cy, x1, y1 …) without a viewBox.
───────────────────────────────────────────────────────────────────────────── */
function NodePattern() {
  // Node positions inside a 500×800 canvas
  const nodes = [
    { x: 50, y: 120, r: 3 },
    { x: 175, y: 240, r: 4.5 },
    { x: 300, y: 160, r: 3 },
    { x: 400, y: 304, r: 3.5 },
    { x: 90, y: 440, r: 4 },
    { x: 275, y: 400, r: 5.5 },
    { x: 190, y: 608, r: 3 },
    { x: 350, y: 560, r: 3.5 },
  ];
  const edges = [
    [0, 1],
    [1, 2],
    [2, 3],
    [1, 4],
    [2, 5],
    [4, 5],
    [5, 3],
    [4, 6],
    [5, 7],
    [0, 4],
    [6, 7],
    [3, 7],
  ];
  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full"
      viewBox="0 0 500 800"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <pattern id="ndp-dots" x="0" y="0" width="30" height="30" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="1.5" fill="rgba(56,189,248,0.3)" />
        </pattern>
        {/* Radial fade — pattern fades toward the right edge */}
        <radialGradient id="ndp-fade" cx="25%" cy="50%" r="65%" gradientUnits="objectBoundingBox">
          <stop offset="0%" stopColor="white" stopOpacity="1" />
          <stop offset="100%" stopColor="white" stopOpacity="0" />
        </radialGradient>
        <mask id="ndp-mask">
          <rect x="0" y="0" width="500" height="800" fill="url(#ndp-fade)" />
        </mask>
      </defs>

      {/* Dot grid */}
      <rect x="0" y="0" width="500" height="800" fill="url(#ndp-dots)" mask="url(#ndp-mask)" />

      {/* Connection lines */}
      <g stroke="rgba(56,189,248,0.35)" strokeWidth="1.5" fill="none" mask="url(#ndp-mask)">
        {edges.map(([a, b], i) => (
          <line key={i} x1={nodes[a].x} y1={nodes[a].y} x2={nodes[b].x} y2={nodes[b].y} />
        ))}
      </g>

      {/* Pulse rings on two prominent nodes */}
      <g mask="url(#ndp-mask)">
        <circle
          cx={175}
          cy={240}
          r={12}
          fill="none"
          stroke="rgba(56,189,248,0.5)"
          strokeWidth="2"
        />
        <circle
          cx={275}
          cy={400}
          r={16}
          fill="none"
          stroke="rgba(56,189,248,0.5)"
          strokeWidth="2"
        />
      </g>

      {/* Node fills */}
      <g mask="url(#ndp-mask)">
        {nodes.map((n, i) => (
          <circle key={i} cx={n.x} cy={n.y} r={n.r * 1.5} fill="rgba(56,189,248,0.65)" />
        ))}
      </g>

      {/* Sweeping accent curve across lower half */}
      <path
        d="M -25 680 C 100 520, 250 576, 375 464 S 475 320, 525 280"
        fill="none"
        stroke="rgba(14,165,233,0.35)"
        strokeWidth="3"
        mask="url(#ndp-mask)"
      />
    </svg>
  );
}

/* Right-panel: two graceful diagonal arcs — subtle sky accents. */
function FormPanelArc() {
  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full"
      viewBox="0 0 500 800"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      preserveAspectRatio="xMidYMid slice"
    >
      <path
        d="M -50 880 C 150 640, 300 240, 550 -80"
        fill="none"
        stroke="rgba(56,189,248,0.2)"
        strokeWidth="3"
      />
      <path
        d="M -50 1040 C 125 760, 325 360, 575 80"
        fill="none"
        stroke="rgba(56,189,248,0.1)"
        strokeWidth="2"
      />
    </svg>
  );
}

export default function SignIn({ onClose }) {
  const navigate = useNavigate();
  const { login, register, forgotPassword, resetPassword } = useAuth();

  const [mode, setMode] = useState("signin");
  const [resetStep, setResetStep] = useState("request"); // "request" or "submit"

  // Form state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [resetCode, setResetCode] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  // UI state
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose?.();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const changeMode = (nextMode) => {
    setMode(nextMode);
    setError("");
    setSuccessMsg("");
    setResetStep("request");
    setConfirmPassword("");
    setResetCode("");
    setPassword("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    setIsSubmitting(true);

    try {
      if (mode === "signin") {
        await login(email, password, rememberMe);
        onClose?.();
        navigate("/dashboard");
      } else if (mode === "signup") {
        await register(name, email, password);
        onClose?.();
        navigate("/dashboard");
      } else if (mode === "reset") {
        if (resetStep === "request") {
          await forgotPassword(email);
          setSuccessMsg("If that account exists, we sent a code to it.");
          setResetStep("submit");
        } else {
          if (password !== confirmPassword) {
            throw new Error("Passwords do not match");
          }
          await resetPassword(email, resetCode, password);
          setSuccessMsg("Password reset successfully. You can now sign in.");
          setMode("signin");
        }
      }
    } catch (err) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const isSignInMode = mode === "signin";
  const isResetMode = mode === "reset";
  const panelIsFlipped = mode !== "signin";

  const leftPanelTitle = isResetMode
    ? "Recover your account."
    : "The fastest way back into your market flow.";

  const leftPanelCopy = isResetMode
    ? "Reset your password securely, regain access, and get back to saved searches without breaking your workflow."
    : "Pick up the latest listings, revisit saved searches, and keep your data-backed decisions moving without breaking your rhythm.";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4 py-10 text-white">
      {/* ── Backdrop ── */}
      <button
        type="button"
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        aria-label="Close sign in dialog"
        onClick={onClose}
      />

      {/* ── Card — Markit Institutional Navy ── */}
      <div className="relative z-10 min-h-[50rem] w-full max-w-6xl overflow-hidden rounded-[2rem] border border-sky-400/30 bg-[#07132e]/95 shadow-2xl shadow-sky-950/80 backdrop-blur-xl">
        <div className="relative min-h-[50rem]">
          {/* Subtle sky radial glows ── */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(14,165,233,0.12),transparent_35%),radial-gradient(circle_at_bottom_right,rgba(56,189,248,0.08),transparent_30%)]" />
          {/* Centre divider blur */}
          <div className="pointer-events-none absolute inset-y-0 left-1/2 z-20 w-28 -translate-x-1/2 bg-[linear-gradient(90deg,transparent,rgba(4,8,22,0.8),transparent)] blur-2xl" />

          {/* ── Left / info panel ── */}
          <section
            className={`absolute inset-y-0 left-0 w-full overflow-hidden px-8 py-16 transition-transform duration-700 ease-in-out will-change-transform sm:px-10 sm:py-18 lg:w-1/2 lg:px-12 lg:py-20 ${
              panelIsFlipped ? "lg:translate-x-full" : "lg:translate-x-0"
            }`}
            style={{
              background: "linear-gradient(160deg,#0b214d 0%,#07132e 55%,#040816 100%)",
            }}
          >
            {/* Dot-grid + node/connection pattern */}
            <NodePattern />
            {/* Faint top-left glow layered on top of pattern */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(14,165,233,0.12),transparent_45%)]" />
            <div className="relative z-10 flex h-full min-h-[32rem] flex-col justify-between gap-14 py-8 lg:py-10">
              <div className="max-w-xl">
                {/* Eyebrow */}
                <p className="text-sm font-semibold tracking-[0.35em] text-sky-400 uppercase">
                  Markit access
                </p>
                <h1 className="mt-5 max-w-lg text-4xl font-black tracking-tight text-white sm:text-5xl lg:text-6xl">
                  {leftPanelTitle}
                </h1>
                <p className="mt-5 max-w-xl text-base leading-7 text-zinc-300 sm:text-lg">
                  {leftPanelCopy}
                </p>
              </div>
            </div>
          </section>

          {/* ── Right / form panel ── */}
          <section
            className={`absolute inset-y-0 left-0 w-full bg-gradient-to-b from-[#0a183b] via-[#07132e] to-[#040a1c] px-6 py-16 transition-transform duration-700 ease-in-out will-change-transform sm:px-8 sm:py-18 lg:w-1/2 lg:px-10 lg:py-20 ${
              panelIsFlipped ? "lg:translate-x-0" : "lg:translate-x-full"
            }`}
          >
            {/* Graceful arc curves — subtle sky, keep form area clean */}
            <FormPanelArc />

            <div className="relative z-10 flex h-full flex-col">
              <div className="mb-10 flex items-start justify-between gap-4 lg:mb-12">
                <div>
                  {/* Eyebrow */}
                  <p className="text-sm font-semibold tracking-[0.3em] text-sky-400 uppercase">
                    {isResetMode
                      ? "Password recovery"
                      : isSignInMode
                        ? "Welcome back"
                        : "Join Markit"}
                  </p>
                  <h2 className="mt-3 text-3xl font-black tracking-tight text-white">
                    {isResetMode ? "Reset Password" : isSignInMode ? "Sign In" : "Create Account"}
                  </h2>
                  <p className="mt-3 max-w-md text-sm leading-6 text-zinc-300">
                    {isResetMode
                      ? "Enter your account email and choose a new password to restore access."
                      : isSignInMode
                        ? "Enter your details to access your Markit workspace."
                        : "Create your Markit account to save searches, follow listings, and keep your workflow in one place."}
                  </p>
                </div>

                <button
                  type="button"
                  className="rounded-full border border-sky-400/30 bg-[#061230] px-3 py-2 text-sm font-semibold text-zinc-300 transition hover:border-sky-400 hover:bg-sky-400/20 hover:text-white"
                  onClick={onClose}
                  aria-label="Close sign in dialog"
                >
                  ×
                </button>
              </div>

              <form className="space-y-4" onSubmit={handleSubmit}>
                {error && (
                  <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
                    {error}
                  </div>
                )}

                {successMsg && (
                  <div className="rounded-xl border border-sky-400/30 bg-sky-500/10 px-4 py-3 text-sm text-sky-200">
                    {successMsg}
                  </div>
                )}

                {!isSignInMode && !isResetMode && (
                  <div className="space-y-2">
                    <label htmlFor="name" className="text-sm font-medium text-zinc-300">
                      Full name
                    </label>
                    <input
                      id="name"
                      name="name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      autoComplete="name"
                      placeholder="Your full name"
                      className="w-full rounded-2xl border border-sky-400/25 bg-[#050e24] px-4 py-3 text-sm text-white transition outline-none placeholder:text-zinc-500 focus:border-sky-400 focus:ring-1 focus:ring-sky-400/40 focus:bg-[#071536]"
                    />
                  </div>
                )}

                <div className="space-y-2">
                  <label htmlFor="email" className="text-sm font-medium text-zinc-300">
                    Email address
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    placeholder="you@example.com"
                    className="w-full rounded-2xl border border-sky-400/25 bg-[#050e24] px-4 py-3 text-sm text-white transition outline-none placeholder:text-zinc-500 focus:border-sky-400 focus:ring-1 focus:ring-sky-400/40 focus:bg-[#071536]"
                  />
                </div>

                {isResetMode && resetStep === "submit" && (
                  <div className="space-y-2">
                    <label htmlFor="reset-code" className="text-sm font-medium text-zinc-300">
                      Reset code
                    </label>
                    <input
                      id="reset-code"
                      name="reset-code"
                      type="text"
                      required
                      value={resetCode}
                      onChange={(e) => setResetCode(e.target.value)}
                      inputMode="numeric"
                      placeholder="Enter the 6-digit code"
                      className="w-full rounded-2xl border border-sky-400/25 bg-[#050e24] px-4 py-3 text-sm text-white transition outline-none placeholder:text-zinc-500 focus:border-sky-400 focus:ring-1 focus:ring-sky-400/40 focus:bg-[#071536]"
                    />
                  </div>
                )}

                {(!isResetMode || resetStep === "submit") && (
                  <div className="space-y-2">
                    <label htmlFor="password" className="text-sm font-medium text-zinc-300">
                      {isResetMode ? "New password" : "Password"}
                    </label>
                    <input
                      id="password"
                      name="password"
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoComplete={isResetMode ? "new-password" : "current-password"}
                      placeholder={isResetMode ? "Enter a new password" : "Enter your password"}
                      className="w-full rounded-2xl border border-sky-400/25 bg-[#050e24] px-4 py-3 text-sm text-white transition outline-none placeholder:text-zinc-500 focus:border-sky-400 focus:ring-1 focus:ring-sky-400/40 focus:bg-[#071536]"
                    />
                  </div>
                )}

                {isResetMode && resetStep === "submit" && (
                  <div className="space-y-2">
                    <label htmlFor="confirm-password" className="text-sm font-medium text-zinc-300">
                      Confirm new password
                    </label>
                    <input
                      id="confirm-password"
                      name="confirm-password"
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      autoComplete="new-password"
                      placeholder="Re-enter your new password"
                      className="w-full rounded-2xl border border-sky-400/25 bg-[#050e24] px-4 py-3 text-sm text-white transition outline-none placeholder:text-zinc-500 focus:border-sky-400 focus:ring-1 focus:ring-sky-400/40 focus:bg-[#071536]"
                    />
                  </div>
                )}

                <div className="flex items-center justify-between gap-4 pt-1 text-sm">
                  {isResetMode ? (
                    <span className="text-zinc-400">
                      Use a strong password you do not reuse elsewhere.
                    </span>
                  ) : (
                    <label className="flex items-center gap-2 text-zinc-300">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="h-4 w-4 rounded border-sky-400/30 bg-[#050e24] accent-sky-400"
                      />
                      Remember me
                    </label>
                  )}

                  {isSignInMode ? (
                    <button
                      type="button"
                      className="font-semibold text-sky-400 transition hover:text-sky-300"
                      onClick={() => changeMode("reset")}
                    >
                      Forgot password?
                    </button>
                  ) : isResetMode ? (
                    <button
                      type="button"
                      className="font-semibold text-sky-400 transition hover:text-sky-300"
                      onClick={() => changeMode("signin")}
                    >
                      Back to sign in
                    </button>
                  ) : (
                    <span className="text-zinc-400">Secure registration</span>
                  )}
                </div>

                {/* Primary CTA — institutional vibrant gradient ── */}
                <button
                  disabled={isSubmitting}
                  className="mt-2 w-full rounded-full bg-gradient-to-r from-sky-400 to-blue-500 py-3.5 font-extrabold text-zinc-950 shadow-lg shadow-sky-500/25 transition hover:from-sky-300 hover:to-blue-400 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSubmitting
                    ? "Please wait..."
                    : isResetMode
                      ? resetStep === "request"
                        ? "Send Reset Code"
                        : "Update Password"
                      : isSignInMode
                        ? "Sign In"
                        : "Create Account"}
                </button>
              </form>

              {!isResetMode ? (
                <>
                  <div className="my-6 flex items-center gap-4 text-xs tracking-[0.32em] text-zinc-400 uppercase">
                    <span className="h-px flex-1 bg-sky-400/20" />
                    <span>Or continue with</span>
                    <span className="h-px flex-1 bg-sky-400/20" />
                  </div>

                  {/* Social buttons ── */}
                  <div className="grid gap-3 sm:grid-cols-3">
                    <button className="flex items-center justify-center gap-2 rounded-2xl border border-sky-400/20 bg-[#061230] px-4 py-3 text-sm font-semibold text-zinc-200 shadow-sm transition hover:border-sky-400/40 hover:bg-[#091b3e] hover:text-white">
                      <GoogleIcon />
                      Google
                    </button>
                    <button className="flex items-center justify-center gap-2 rounded-2xl border border-sky-400/20 bg-[#061230] px-4 py-3 text-sm font-semibold text-zinc-200 shadow-sm transition hover:border-sky-400/40 hover:bg-[#091b3e] hover:text-white">
                      <AppleIcon />
                      Apple
                    </button>
                    <button className="flex items-center justify-center gap-2 rounded-2xl border border-sky-400/20 bg-[#061230] px-4 py-3 text-sm font-semibold text-zinc-200 shadow-sm transition hover:border-sky-400/40 hover:bg-[#091b3e] hover:text-white">
                      <LinkedInIcon />
                      LinkedIn
                    </button>
                  </div>
                </>
              ) : null}

              <div className="mt-6 text-center text-sm text-zinc-400">
                {isResetMode ? (
                  <>
                    Remember your password?{" "}
                    <button
                      type="button"
                      className="font-bold text-sky-400 transition hover:text-sky-300"
                      onClick={() => changeMode("signin")}
                    >
                      Sign in
                    </button>
                  </>
                ) : isSignInMode ? (
                  <>
                    Don&apos;t have an account?{" "}
                    <button
                      type="button"
                      className="font-bold text-sky-400 transition hover:text-sky-300"
                      onClick={() => changeMode("signup")}
                    >
                      Create one
                    </button>
                  </>
                ) : (
                  <>
                    Already have an account?{" "}
                    <button
                      type="button"
                      className="font-bold text-sky-400 transition hover:text-sky-300"
                      onClick={() => changeMode("signin")}
                    >
                      Sign in
                    </button>
                  </>
                )}
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
