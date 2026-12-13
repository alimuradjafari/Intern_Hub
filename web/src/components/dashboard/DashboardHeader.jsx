import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { Bell, Search } from "lucide-react";

import internHubMark from "../../assets/internhub-mark.svg";

export default function DashboardHeader({
  name,
  role,
  initials,
}) {
  const inputRef = useRef(null);

  const navigate = useNavigate();

  const [params] = useSearchParams();

  const query = params.get("q") ?? "";

  const [unread, setUnread] = useState(true);

  // Keyboard shortcut
  useEffect(() => {
    function focusSearch(event) {
      if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault();

        inputRef.current?.select();
      }
    }

    window.addEventListener("keydown", focusSearch);

    return () => {
      window.removeEventListener("keydown", focusSearch);
    };
  }, []);

  // Search submission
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
    <header
      className="sticky top-0 z-30 flex h-16
      items-center gap-3 border-b border-[#e7e9ef]
      bg-white px-4 sm:px-7 lg:h-19 lg:px-8.5"
    >
      {/* Mobile logo */}
      <Link to="/" className="shrink-0 lg:hidden">
        <img
          src={internHubMark}
          alt="InternHub home"
          className="size-7"
        />
      </Link>

      {/* Search bar */}
      <form
        role="search"
        onSubmit={handleSearch}
        className="flex h-10 min-w-0 max-w-102.5
        flex-1 items-center gap-2.5 rounded-[9px]
        border border-[#e1e4ea] bg-[#fafbfc] px-3
        transition-colors focus-within:border-[#2448d8]"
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
          className="min-w-0 flex-1 bg-transparent
          text-base outline-none lg:text-[13px]"
        />

        {/* Keyboard shortcut */}
        <kbd
          className="hidden rounded border border-[#e7e9ef]
          bg-white px-1.5 py-0.5 text-[10px]
          text-[#8a91a0] sm:block"
        >
          Ctrl K
        </kbd>
      </form>

      {/* Right-side controls */}
      <div className="ml-auto flex items-center gap-2 sm:gap-5">
        {/* Notifications */}
        <button
          type="button"
          popoverTarget="notifications"
          onClick={() => setUnread(false)}
          aria-label={
            unread ? "Notifications, 1 unread" : "Notifications"
          }
          className="relative grid size-10 cursor-pointer
          place-items-center rounded-full text-[#5f6675]
          transition-colors hover:bg-[#f1f3f7]"
        >
          <Bell size={20} strokeWidth={1.7} />

          {unread && (
            <span
              className="absolute top-2 right-2 size-1.5
              rounded-full border border-white bg-[#e35067]"
            />
          )}
        </button>

        {/* Notification popup */}
        <div
          id="notifications"
          popover="auto"
          className="fixed inset-auto top-16 right-4
          m-0 w-72 max-w-[90vw] rounded-xl
          border border-[#e7e9ef] bg-white p-4
          text-sm text-[#172033] shadow-lg
          lg:top-19 lg:right-8.5"
        >
          <h2 className="font-bold">
            Notifications
          </h2>

          <p className="mt-2 text-xs">
            Welcome to InternHub! Complete your student profile.
          </p>
        </div>

        {/* User profile */}
        <Link
          to="profile"
          aria-label={`${name}, ${role} profile`}
          className="flex items-center gap-2.5"
        >
          {/* Avatar */}
          <span
            className="grid size-9 place-items-center
            rounded-full bg-[#dbe2ff] text-xs
            font-bold text-[#294594]"
          >
            {initials}
          </span>

          {/* User information */}
          <span className="hidden sm:block">
            <span className="block text-xs font-bold">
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