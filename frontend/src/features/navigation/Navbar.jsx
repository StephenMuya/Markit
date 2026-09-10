import { Link } from "react-router-dom";
import Dropdown from "../../components/Dropdown/Dropdown";
import { navigationContent } from "../../data/siteContent";

export default function Navbar({ onSignInClick }) {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-6 sm:pt-8 lg:pt-10 sm:px-6">
      <header className="font-display flex items-center justify-between rounded-2xl border border-white/20 bg-transparent px-5 py-3 backdrop-blur-xl sm:px-6">
        {/* Markit wordmark */}
        <Link
          to="/"
          className="font-display text-xl font-bold tracking-normal text-white transition hover:text-sky-400"
        >
          Markit
        </Link>

        {/* Nav links */}
        <nav className="font-display hidden items-center justify-center gap-1 md:flex">
          <Dropdown label="Product" items={navigationContent.productItems} dark />
          <Dropdown label="Solutions" items={navigationContent.solutionItems} dark />
          <a
            className="font-display rounded-lg px-3 py-1.5 text-sm font-bold text-white/80 transition hover:bg-white/10 hover:text-white"
            href="#pipeline"
          >
            Pipeline
          </a>
          <a
            className="font-display rounded-lg px-3 py-1.5 text-sm font-bold text-white/80 transition hover:bg-white/10 hover:text-white"
            href="#use-cases"
          >
            Use Cases
          </a>
          <a
            className="font-display rounded-lg px-3 py-1.5 text-sm font-bold text-white/80 transition hover:bg-white/10 hover:text-white"
            href="#infrastructure"
          >
            Architecture
          </a>
        </nav>

        {/* Sign In */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="font-display rounded-xl border border-sky-400/60 bg-sky-400/10 px-4 py-2 text-sm font-bold text-sky-400 shadow-sm transition hover:border-white hover:bg-white hover:text-[#060e22] hover:shadow-md hover:shadow-white/20"
            onClick={onSignInClick}
          >
            Sign In
          </button>
        </div>
      </header>
    </div>
  );
}
