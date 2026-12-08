import Header from './components/Header.jsx'
import Hero from "./components/Hero";

export default function App() {
  return (
  <>
    <Header />
    <main className="mx-auto max-w-[1600px] px-4 pt-4 lg:px-9.5 lg:pt-8.5">
      <Hero />
    </main>
  </>
);
}