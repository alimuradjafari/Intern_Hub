import Header from "../components/Header";
import Hero from "../components/Hero";
import InternshipListings from "../components/InternshipListings";
import HowItWorks from "../components/HowItWorks";
import ForOrganisations from "../components/ForOrganisations";
import Footer from "../components/Footer";

export default function HomePage() {
  return (
    <>
      <Header />

      <main className="mx-auto max-w-400 px-4 pt-4 lg:px-9.5 lg:pt-8.5">
        <Hero />
        <InternshipListings />
        <HowItWorks />
        <ForOrganisations />
      </main>

      <Footer />
    </>
  );
}