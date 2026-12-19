import { useEffect, useState } from "react";
import Header from "../components/Header";
import Hero from "../components/Hero";
import InternshipListings from "../components/InternshipListings";
import HowItWorks from "../components/HowItWorks";
import ForOrganisations from "../components/ForOrganisations";
import Footer from "../components/Footer";
import { loadPublicInternships } from "../public/internships";

export default function HomePage() {
  const [internships, setInternships] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    loadPublicInternships().then(
      (rows) => active && setInternships(rows),
      (reason) => active && setError(reason.message),
    );
    return () => { active = false; };
  }, []);

  return (
    <>
      <Header />

      <main className="mx-auto max-w-400 px-4 pt-4 lg:px-9.5 lg:pt-8.5">
        <Hero internships={internships} />
        <InternshipListings internships={internships} error={error} />
        <HowItWorks />
        <ForOrganisations />
      </main>

      <Footer />
    </>
  );
}
