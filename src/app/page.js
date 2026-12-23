import Hero from "@/components/home/Hero";
import AfterTheEnd from "@/components/story/AfterTheEnd";
import AFracturedMultiverse from "@/components/story/AFracturedMultiverse";
import TheRiseOfDoom from "@/components/story/TheRiseOfDoom";
import CharacterShowcase from "@/components/characters/CharacterShowcase";

export default function Home() {
  return (
    <main>
      <Hero />
      <AfterTheEnd />
      <AFracturedMultiverse />
      <TheRiseOfDoom />
      <CharacterShowcase />
    </main>
  );
}