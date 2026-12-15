import { useState } from "react";
import { Outlet } from "react-router";

import DashboardHeader from "../components/dashboard/DashboardHeader";
import DashboardSidebar from "../components/dashboard/DashboardSidebar";
import Footer from "../components/Footer";

import { initialProfile } from "../data/studentProfile";

export default function DashboardLayout({ items }) {
  const [profile, setProfile] = useState(initialProfile);

  const { firstName, lastName } = profile;

  const name = firstName + " " + lastName;

  const initials = (
    firstName[0] + lastName[0]
  ).toUpperCase();

  const user = {
    name,
    initials,
    role: "Student",
  };

  return (
    <div className="min-h-dvh bg-[#f7f8fb] text-[#172033]">
      <DashboardSidebar items={items} />

      <div className="min-w-0 lg:ml-63">
        <DashboardHeader {...user} items={items} />

        <main className="mx-auto max-w-400 px-5 pt-6 sm:px-7 lg:px-9.5 lg:pt-8.5">
          <Outlet
            context={{
              ...user,
              profile,
              setProfile,
            }}
          />

          <Footer portal />
        </main>
      </div>
    </div>
  );
}