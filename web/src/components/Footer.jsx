import { Link } from "react-router";
import internHubMark from "../assets/internhub-mark.svg";

export default function Footer({ portal = false }) {
  return (
    <footer className={portal ? "mt-8" : "px-4 lg:px-9.5"}>
      <div
        className={`flex min-h-22.5 flex-wrap items-center gap-x-4.5 gap-y-3 border-t border-[#e7e9ef] py-5 text-[9px] ${
          portal ? "" : "mx-auto max-w-296"
        }`}
      >
        {/* Brand */}
        <a
          href="/"
          className="inline-flex items-center gap-2.5 font-heading text-xl font-extrabold tracking-[-0.7px] text-[#172256]"
        >
          <img
            src={internHubMark}
            alt=""
            className="size-5.5"
          />
          InternHub
        </a>

        {/* Copyright */}
        <p className="text-[#9298a4]">
          © 2026 InternHub. Built for better beginnings.
        </p>

        {/* Footer navigation */}
        <nav
          aria-label="Footer navigation"
          className="flex gap-4.5 text-[#7e8593] sm:ml-auto"
        >
          <Link to="/privacy" className="hover:underline">
            Privacy
          </Link>

          <Link
            to={portal ? "support" : "#"}
            className="hover:underline"
          >
            Help centre
          </Link>
        </nav>
      </div>
    </footer>
  );
}