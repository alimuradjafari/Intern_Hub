import { BriefcaseBusiness, Check, UserRound } from "lucide-react";

export default function AuthIllustration() {
  const cardClass =
    "absolute flex items-center gap-2.5 rounded-xl bg-white p-3 text-[9px] text-[#243047] shadow-[0_18px_45px_#07133340]";

  return (
    <div
      aria-hidden="true"
      className="relative mt-11.25 h-87.5 w-full shrink-0"
    >
      {/* Outer orbital line */}
      <div
        className="absolute top-[49%] left-1/2 h-64 w-[90%]
        -translate-1/2 rotate-14 rounded-[50%]
        border border-white/15"
      />

      {/* Inner orbital line */}
      <div
        className="absolute top-[49%] left-1/2 h-47 w-2/3
        -translate-1/2 -rotate-12 rounded-[50%]
        border border-white/15"
      />

      {/* Central user illustration */}
      <div
        className="absolute top-[49%] left-1/2 grid size-31.25
        -translate-1/2 place-items-center
        rounded-[32%_55%_46%_39%]
        bg-linear-to-br from-[#839cf6] via-[#c9d4ff] to-white
        text-[#294594] shadow-[0_22px_50px_#09143559]"
      >
        <UserRound size={40} strokeWidth={1.8} />
      </div>

      {/* Internship card */}
      <div className={`${cardClass} top-13.5 left-0`}>
        <span
          className="grid size-8.25 place-items-center
          rounded-lg bg-[#eef1ff] text-[#2448d8]"
        >
          <BriefcaseBusiness size={16} />
        </span>

        <div>
          <p className="font-bold">
            Frontend Developer Intern
          </p>

          <p className="mt-1 text-[8px] text-[#8b93a3]">
            94% profile match
          </p>
        </div>
      </div>

      {/* Application shortlisted card */}
      <div className={`${cardClass} right-0 bottom-10 xl:-right-1.25`}>
        <span
          className="grid size-8.25 place-items-center
          rounded-lg bg-[#e7f7f0] text-[#158063]"
        >
          <Check size={16} />
        </span>

        <div>
          <p className="font-bold">
            Application shortlisted
          </p>

          <p className="mt-1 text-[8px] text-[#8b93a3]">
            Nexora Labs · Just now
          </p>
        </div>
      </div>
    </div>
  );
}