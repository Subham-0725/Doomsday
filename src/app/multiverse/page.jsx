import MultiverseHero from "@/components/multiverse/hero/MultiverseHero";
import TVASection from "@/components/multiverse/tva/TVASection";

export const metadata = {
  title: "Multiverse — Avengers: Doomsday",
  description:
    "Beyond Reality: travel through infinite alternate Earths in the Avengers: Doomsday Multiverse.",
};

export default function MultiversePage() {
  return (
    <main className="min-h-screen w-full bg-[#030509] text-[#F2EEE4]">
      <MultiverseHero />
      <TVASection />
    </main>
  );
}
