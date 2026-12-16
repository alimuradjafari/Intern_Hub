import { useEffect, useLayoutEffect, useRef } from "react";
import { Link, NavLink, useLocation } from "react-router";
import { LogOut, Menu, X } from "lucide-react";

import internHubMark from "../../assets/internhub-mark.svg";

// Mobile navigation drawer
export function MobileMenu({ items }) {
  const dialog = useRef(null);

  const location = useLocation();

  // Close the mobile menu when the route changes
  useLayoutEffect(() => {
    dialog.current.close();
  }, [location]);

  // Close the mobile menu when switching to desktop
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 64rem)");

    function closeOnDesktop() {
      if (desktop.matches) {
        dialog.current.close();
      }
    }

    desktop.addEventListener("change", closeOnDesktop);

    return () => {
      desktop.removeEventListener("change", closeOnDesktop);
    };
  }, []);

  return (
    <>
      {/* Hamburger menu button */}
      <button
        type="button"
        aria-label="Open navigation"
        aria-haspopup="dialog"
        aria-controls="workspace-menu"
        onClick={() => dialog.current.showModal()}
        className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-lg text-[#485165] hover:bg-[#eef1ff] hover:text-[#2448d8] lg:hidden"
      >
        <Menu size={22} aria-hidden="true" />
      </button>

      {/* Mobile sidebar dialog */}
      <dialog
        id="workspace-menu"
        ref={dialog}
        aria-label={
          location.pathname.startsWith("/admin/")
            ? "Administrator navigation"
            : location.pathname.startsWith(
                  "/organisation/",
                )
              ? "Organisation navigation"
              : "Student navigation"
        }
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            dialog.current.close();
          }
        }}
        className="fixed inset-0 m-0 h-dvh max-h-none w-72 max-w-[calc(100%-2rem)] overflow-y-auto overscroll-contain border-0 bg-white p-0 text-[#172033] shadow-xl backdrop:bg-[#172033]/40 lg:hidden"
      >
        {/* Close button */}
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => dialog.current.close()}
          className="absolute top-4 right-3 grid size-11 cursor-pointer place-items-center rounded-lg text-[#485165] hover:bg-[#eef1ff]"
        >
          <X size={20} aria-hidden="true" />
        </button>

        <DashboardSidebar items={items} mobile />
      </dialog>
    </>
  );
}

// Shared desktop and mobile sidebar
export default function DashboardSidebar({ items, mobile = false }) {
  const { pathname } = useLocation();

  const logout = pathname.startsWith("/admin/")
    ? "/admin/login"
    : pathname.startsWith("/organisation/")
      ? "/login?role=organisation"
      : "/login";

  const position = mobile
    ? "flex min-h-full"
    : "fixed inset-y-0 left-0 z-40 hidden w-63 overflow-y-auto lg:flex";

  return (
    <aside
      className={
        position +
        " flex-col border-r border-[#e7e9ef] bg-white px-4 pt-6 pb-4.5"
      }
    >
      {/* InternHub logo */}
      <Link
        to="/"
        className="flex w-fit items-center gap-2.5 px-2.5 font-heading text-xl font-extrabold tracking-[-0.7px] text-[#172256]"
      >
        <img src={internHubMark} alt="" className="size-7.25" />
        InternHub
      </Link>

      {/* Navigation */}
      <nav aria-label="Workspace" className="mt-9.25">
        <p className="mb-2.5 px-3 text-[10px] font-bold tracking-[1.5px] text-[#a0a5b2] uppercase">
          Workspace
        </p>

        <div className="grid gap-0.75">
          {items.map(({ label, path, icon: Icon, badge }) => (
            <NavLink
              key={path}
              to={path}
              className={({ isActive }) =>
                `flex h-11.25 items-center gap-3 rounded-[10px] px-3 text-sm transition-colors ${
                  isActive
                    ? "bg-[#eef1ff] font-semibold text-[#2448d8]"
                    : "text-[#5f6675] hover:bg-[#f7f8fb] hover:text-[#2448d8]"
                }`
              }
            >
              <Icon size={20} strokeWidth={1.7} aria-hidden="true" />

              {label}

              {badge > 0 && (
                <span className="ml-auto grid h-5.25 min-w-5.75 shrink-0 place-items-center rounded-full bg-[#dce3ff] px-1.5 text-[10px] font-bold text-[#475677]">
                  {badge}
                </span>
              )}
            </NavLink>
          ))}
        </div>
      </nav>

      {/* Bottom sidebar section */}
      <div className="mt-auto pt-6">
        {/* Help card */}
        <div className="rounded-[10px] border border-[#e3e7f4] bg-[#f4f6ff] p-3">
          <span
            aria-hidden="true"
            className="grid size-5.5 place-items-center rounded-full bg-[#2448d8] text-xs font-bold text-white"
          >
            ?
          </span>

          <p className="mt-3 text-[11px] font-bold">Need help?</p>

          <p className="mt-1 text-[9px] text-[#687085]">
            Visit our help centre or contact support.
          </p>

          <Link
            to="support"
            className="mt-1 flex min-h-11 items-center text-xs font-bold text-[#2448d8] hover:underline lg:mt-3 lg:block lg:min-h-0 lg:text-[9px]"
          >
            Get support
          </Link>
        </div>

        {/* Logout */}
        <Link
          to={logout}
          replace
          className="mt-2.5 flex h-11.25 items-center gap-3 px-3 text-sm text-[#687085] hover:text-[#2448d8]"
        >
          <LogOut
            size={18}
            aria-hidden="true"
          />

          Log out
        </Link>
      </div>
    </aside>
  );
}
