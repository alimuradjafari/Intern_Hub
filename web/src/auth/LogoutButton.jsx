import { useState } from "react";

import { LogOut } from "lucide-react";

import {
  useAuth,
} from "./AuthProvider";

export default function LogoutButton() {
  const { signOut } = useAuth();

  const [busy, setBusy] = useState(false);

  const [failed, setFailed] = useState(false);

  async function handleClick() {
    setBusy(true);

    setFailed(false);

    try {
      await signOut();
    } catch {
      setFailed(true);

      setBusy(false);
    }
  }

  return (
    <>
      <button
        type="button"
        disabled={busy}
        onClick={handleClick}
        className="mt-2.5 flex h-11.25
          cursor-pointer items-center
          gap-3 px-3 text-sm
          text-[#687085]
          hover:text-[#2448d8]"
      >
        <LogOut
          size={18}
          aria-hidden="true"
        />

        {busy ? "Logging out…" : "Log out"}
      </button>

      {failed && (
        <p
          role="alert"
          className="text-xs text-red-700"
        >
          Logout failed. Try again.
        </p>
      )}
    </>
  );
}