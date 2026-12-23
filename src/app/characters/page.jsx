import CharacterShowcase from "../../components/characters/CharacterShowcase";
import { characters } from "../../data/characters";

export default async function CharactersPage({ searchParams }) {
  let initialCharacterId = characters[0].id;
  let previewTransitionId = null;

  // Development-only preview hooks:
  // /characters?character=thor
  // /characters?transition=operation-new-dawn
  if (process.env.NODE_ENV === "development") {
    const resolved = await searchParams;
    const requested = resolved?.character;
    if (typeof requested === "string" && characters.some((c) => c.id === requested)) {
      initialCharacterId = requested;
    }
    if (typeof resolved?.transition === "string") {
      previewTransitionId = resolved.transition;
    }
  }

  return (
    <main>
      <CharacterShowcase
        initialCharacterId={initialCharacterId}
        previewTransitionId={previewTransitionId}
      />
    </main>
  );
}
