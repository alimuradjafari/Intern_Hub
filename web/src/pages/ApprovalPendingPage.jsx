import { Link, useLocation } from "react-router";
import { Clock3, ShieldCheck, Mail } from "lucide-react";

import AuthHeader from "../components/AuthHeader";

export default function ApprovalPendingPage() {
  const location = useLocation();

  const organisationName =
    location.state?.organisationName || "Your organisation";

  return (
    <div>
      <AuthHeader
        subtitle="Organisation registration"
        title="Approval pending"
        description="Organisation accounts require administrator approval before access is granted."
      />

      {/* Pending status */}
      <div
        className="rounded-xl border border-[#efdfb9]
        bg-[#fff8e5] p-5"
      >
        <div
          className="mb-3 grid size-11 place-items-center
          rounded-full bg-[#ffedbd] text-[#946200]"
        >
          <Clock3 size={22} strokeWidth={1.8} />
        </div>

        <h2 className="font-heading text-sm font-bold text-[#8c620a]">
          Awaiting administrator review
        </h2>

        <p className="mt-1.5 text-[10px] leading-4 text-[#937846]">
          <strong>{organisationName}</strong> must be verified
          by an InternHub administrator before you can sign in.
        </p>
      </div>

      {/* Review process */}
      <div className="mt-5">
        <h3 className="text-[11px] font-bold text-[#172033]">
          What happens next?
        </h3>

        <div className="mt-3.5 flex flex-col gap-4">
          <div className="flex items-start gap-3">
            <span
              className="grid size-8 shrink-0 place-items-center
              rounded-lg bg-[#eef1ff] text-[#2448d8]"
            >
              <ShieldCheck size={17} strokeWidth={1.8} />
            </span>

            <div>
              <p className="text-[10px] font-bold text-[#172033]">
                Organisation verification
              </p>

              <p className="mt-1 text-[9px] leading-4 text-[#7b8392]">
                Our administrators will review your organisation
                details and registration information.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <span
              className="grid size-8 shrink-0 place-items-center
              rounded-lg bg-[#eef1ff] text-[#2448d8]"
            >
              <Mail size={17} strokeWidth={1.8} />
            </span>

            <div>
              <p className="text-[10px] font-bold text-[#172033]">
                Email notification
              </p>

              <p className="mt-1 text-[9px] leading-4 text-[#7b8392]">
                You will receive an email once a decision has
                been made regarding your application.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Return to sign in */}
      <Link
        to="/login?role=organisation"
        className="mt-6 flex h-12 w-full items-center
        justify-center rounded-lg bg-[#2448d8]
        text-sm font-bold text-white
        shadow-[0_6px_16px_rgba(36,72,216,0.17)]
        transition-all duration-200
        hover:bg-[#1d3cbe]
        lg:h-10.75 lg:text-[11px]"
      >
        Back to sign in
      </Link>

      {/* Temporary development notice */}
      <p className="mt-3 text-center text-[9px] text-[#8a91a0]">
        Preview only — no registration has been submitted.
      </p>
    </div>
  );
}