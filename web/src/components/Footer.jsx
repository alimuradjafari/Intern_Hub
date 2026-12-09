import internHubMark from "../assets/internhub-mark.svg";

export default function Footer() {
  return (
    <footer className="px-4 lg:px-9.5">
      <div className="mx-auto flex min-h-22.5 max-w-296 flex-wrap items-center gap-x-4.5 gap-y-3 border-t border-[#e7e9ef] py-5 text-[9px]">
        <a
          href="/"
          className="inline-flex items-center gap-2.5 font-heading text-xl font-extrabold tracking-[-0.7px] text-[#172256]"
        >
          <img src={internHubMark} alt="" className="size-5.5" />
          InternHub
        </a>

        <p className="text-[#9298a4]">
          © 2026 InternHub. Built for better beginnings.
        </p>

        <nav
          aria-label="Footer navigation"
          className="flex gap-4.5 text-[#7e8593] sm:ml-auto"
        >
          <a href="#" className="hover:underline">Privacy</a>
          <a href="#" className="hover:underline">Help centre</a>
        </nav>
      </div>
    </footer>
  );
}