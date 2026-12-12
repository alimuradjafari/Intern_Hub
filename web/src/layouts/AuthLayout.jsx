import { Outlet, Link } from "react-router";
import { ShieldCheck, Check } from "lucide-react";
import internHubMark from "../assets/internhub-mark.svg";
import AuthIllustration from "../components/AuthIllustration";

export default function AuthLayout() {
  return (
    <main className="grid min-h-dvh bg-white lg:grid-cols-[46%_54%]">
      {/* Left panel */}
      <aside
        className="relative hidden overflow-hidden
        bg-[linear-gradient(145deg,#111a45_0%,#1d3282_60%,#2849c6_100%)]
        px-[7vw] py-10.5 text-white lg:flex"
      >
        {/* Decorative circles */}
        <div
          aria-hidden="true"
          className="absolute -top-40 -right-60 size-130 rounded-full border border-white/10"
        />

        <div
          aria-hidden="true"
          className="absolute -bottom-27.5 -left-25 size-70 rounded-full bg-white/3"
        />

        <div className="relative flex w-full flex-col">
          {/* Logo */}
          <Link to="/" className="inline-flex w-fit items-center gap-2.5">
            <img src={internHubMark} alt="" className="size-7.5" />

            <span className="font-heading text-[22px] font-extrabold tracking-[-0.7px]">
              InternHub
            </span>
          </Link>

          {/* Illustration will go here */}
          <AuthIllustration />

          {/* Bottom content */}
          <div className="mt-auto pt-5">
            <blockquote className="max-w-102.5 font-heading text-[21px] leading-[1.4] font-bold">
              “The right opportunity can shape an entire career.”
            </blockquote>

            <p className="mt-2 max-w-105 text-[11px] leading-[1.7] text-[#c8d1f0]">
              Discover verified internships, build real experience and manage
              every step in one place.
            </p>

            <div className="mt-7 flex flex-wrap gap-5.5 text-[9px] text-[#d8def4]">
              <span className="flex items-center gap-1.75">
                <ShieldCheck size={15} />
                Verified organisations
              </span>

              <span className="flex items-center gap-1.75">
                <Check size={15} />
                Transparent applications
              </span>
            </div>
          </div>
        </div>
      </aside>

      {/* Right panel */}
      <section
        className="flex min-w-0 items-start justify-center
        px-5 py-8 sm:items-center sm:px-10 sm:py-12
        lg:py-8"
      >
        <div className="w-full max-w-115">
          {/* Mobile and tablet logo */}
          <Link
            to="/"
            className="mb-9 inline-flex items-center gap-2 lg:hidden"
          >
            <img src={internHubMark} alt="" className="size-8" />

            <span
              className="font-heading text-xl font-extrabold
              tracking-tight text-[#172033]"
            >
              InternHub
            </span>
          </Link>

          {/* Authentication pages */}
          <Outlet />
        </div>
      </section>
    </main>
  );
}
