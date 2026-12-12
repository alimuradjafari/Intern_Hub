import { useSearchParams } from "react-router";
import { UserRound, Building2 } from "lucide-react";

export default function RoleSelector() {
  const [searchParams, setSearchParams] = useSearchParams();

  const selectedRole =
    searchParams.get("role") === "organisation" ? "organisation" : "student";

  const roles = [
    {
      value: "student",
      label: "Student",
      icon: UserRound,
    },
    {
      value: "organisation",
      label: "Organisation",
      icon: Building2,
    },
  ];

  return (
    <div
      role="group"
      aria-label="Account type"
      className="mb-4 grid grid-cols-2 rounded-[10px] bg-[#f1f3f7] p-1"
    >
      {roles.map((role) => {
        const Icon = role.icon;
        const isSelected = selectedRole === role.value;

        return (
          <button
            key={role.value}
            type="button"
            aria-pressed={isSelected}
            onClick={() =>
              setSearchParams({ role: role.value }, { replace: true })
            }
            className={`flex h-11 cursor-pointer items-center
                justify-center gap-1.5 rounded-[7px]
                text-xs font-semibold transition-all duration-200
                lg:h-9 lg:gap-1.75 lg:text-[10px]
                ${
                  isSelected
                    ? "bg-white text-[#2448d8] shadow-sm"
                    : "text-[#70798a] hover:text-[#2448d8]"
                }`}
          >
            <Icon className="size-4 shrink-0 lg:size-3.75" strokeWidth={1.8} />

            {role.label}
          </button>
        );
      })}
    </div>
  );
}
