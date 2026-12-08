import internHubMark from "../assets/internhub-mark.svg";

export default function Header() {
  return (
    <header className="bg-white text-[#172033]">
      <div className="mx-auto flex h-19 max-w-310 items-center gap-5 px-4 md:px-7">
        <a
          href="/"
          className="mr-auto inline-flex items-center gap-2 font-heading text-xl font-extrabold tracking-tight"
        >
          <img src={internHubMark} alt="" className="size-8" />
          <span>InternHub</span>
        </a>

        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-6 text-[13px] font-medium md:flex"
        >
          <a href="#internships">Internships</a>
          <a href="#how-it-works">How it works</a>
          <a href="#organisations">For organisations</a>
        </nav>

        <div className="flex items-center gap-4 text-xs font-bold md:ml-6">
          <a href="/login">Sign in</a>
          <a
            href="/register"
            className="rounded-lg bg-[#284ad7] px-4 py-3 text-white shadow-sm"
          >
            Create account
          </a>
        </div>
      </div>
    </header>
  );
}
