import { Link } from "react-router";
import internHubMark from "../assets/internhub-mark.svg";

export default function Header() {
  return (
    <header className="bg-white text-[#172033]">
      <div className="mx-auto flex h-19 max-w-310 items-center gap-5 px-4 md:px-7">
        <Link
          to="/"
          className="mr-auto inline-flex items-center gap-2 font-heading text-xl font-extrabold tracking-tight"
        >
          <img src={internHubMark} alt="" className="size-8" />
          <span>InternHub</span>
        </Link>

        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-6 text-[13px] font-medium md:flex"
        >
          <a href="#internships">Internships</a>
          <a href="#how-it-works">How it works</a>
          <a href="#organisations">For organisations</a>
        </nav>

        <div className="flex items-center gap-4 text-xs font-bold md:ml-6">
          <Link to="/login">Sign in</Link>

          <Link
            to="/register"
            className="rounded-lg bg-[#284ad7] px-4 py-3 text-white shadow-sm"
          >
            Create account
          </Link>
        </div>
      </div>
    </header>
  );
}