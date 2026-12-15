import { useEffect, useRef, useState } from "react";

import {
  Link,
  useNavigate,
  useSearchParams,
} from "react-router";

import { Bell, Search } from "lucide-react";

import { MobileMenu } from "./DashboardSidebar";

export default function DashboardHeader({
  name,
  role,
  initials,
  items,
  notice,
}) {
  const inputRef = useRef(null);

  const navigate = useNavigate();

  const [params] = useSearchParams();

  const query = params.get("q") ?? "";

  const [unread, setUnread] = useState(true);

  // Keyboard shortcut for search
  useEffect(() => {
    function focusSearch(event) {
      // Avoid interfering with an open dialog
      if (document.querySelector("dialog[open]")) {
        return;
      }

      if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault();

        inputRef.current?.select();
      }
    }

    window.addEventListener(
      "keydown",
      focusSearch
    );

    return () => {
      window.removeEventListener(
        "keydown",
        focusSearch
      );
    };
  }, []);

  // Navigate to internship search results
  function handleSearch(event) {
    event.preventDefault();

    const text = inputRef.current.value.trim();

    navigate(
      text
        ? "internships?q=" + encodeURIComponent(text)
        : "internships"
    );
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-1.5 border-b border-[#e7e9ef] bg-white px-2 sm:gap-3 sm:px-7 lg:h-19 lg:px-8.5">
      {/* Mobile navigation */}
      <MobileMenu items={items} />

      {/* Search bar */}
      <form
        role="search"
        onSubmit={handleSearch}
        className="flex h-10 min-w-0 max-w-102.5 flex-1 items-center gap-2.5 rounded-[9px] border border-[#e1e4ea] bg-[#fafbfc] px-3 focus-within:border-[#2448d8]"
      >
        <Search
          size={16}
          className="shrink-0 text-[#8a91a0]"
        />

        <input
          ref={inputRef}
          key={query}
          defaultValue={query}
          type="search"
          aria-label="Search internships and companies"
          placeholder="Search internships, companies..."
          className="min-w-0 flex-1 truncate bg-transparent text-base outline-none lg:text-[13px]"
        />

        <kbd className="hidden rounded border border-[#e7e9ef] bg-white px-1.5 py-0.5 text-[10px] text-[#8a91a0] sm:block">
          Ctrl K
        </kbd>
      </form>

      {/* Header actions */}
      <div className="ml-auto flex items-center gap-2 sm:gap-5">
        {/* Notification button */}
        <button
          type="button"
          popoverTarget="notifications"
          onClick={() => setUnread(false)}
          aria-label={
            unread
              ? "Notifications, 1 unread"
              : "Notifications"
          }
          className="relative grid size-10 cursor-pointer place-items-center rounded-full text-[#5f6675] hover:bg-[#f1f3f7]"
        >
          <Bell
            size={20}
            strokeWidth={1.7}
          />

          {unread && (
            <span className="absolute top-2 right-2 size-1.5 rounded-full border border-white bg-[#e35067]" />
          )}
        </button>

        {/* Notification panel */}
        <div
          id="notifications"
          popover="auto"
          className="fixed inset-auto top-16 right-4 m-0 w-72 max-w-[90vw] rounded-xl border border-[#e7e9ef] bg-white p-4 text-sm text-[#172033] shadow-lg lg:top-19 lg:right-8.5"
        >
          <h2 className="font-bold">
            Notifications
          </h2>

          <p className="mt-2 text-xs">
            {notice ??
              "Welcome to InternHub! Complete your student profile."}
          </p>
        </div>

        {/* Student profile */}
        <Link
          to="profile"
          aria-label={name + ", " + role + " profile"}
          className="flex items-center gap-2.5"
        >
          <span className="grid size-9 place-items-center rounded-full bg-[#dbe2ff] text-xs font-bold text-[#294594]">
            {initials}
          </span>

          <span className="hidden max-w-36 sm:block">
            <span className="block truncate text-xs font-bold">
              {name}
            </span>

            <span className="mt-0.5 block text-[10px] text-[#8a91a0]">
              {role}
            </span>
          </span>
        </Link>
      </div>
    </header>
  );
}