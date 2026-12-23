// Reality-exclusive Earth-838 Illuminati council data.
// Intentionally kept separate from src/data/characters.js so the main Characters page roster is untouched.
export const EARTH_838_CHARACTERS = [
  {
    id: "mister-fantastic",
    code: "01",
    name: "Mister Fantastic",
    realName: "Reed Richards",
    portrayedBy: "John Krasinski",
    faction: "The Illuminati",
    accent: "#2E6FB0",
    render: "/images/multiverse/earth-838/characters/mister-fantastic/render.webp",
    // No dedicated profile.webp exists on disk yet — crop cleanly from this Earth-838 render.
    portrait: "/images/multiverse/earth-838/characters/mister-fantastic/render.webp",
    portraitPos: "center 10%",
    description:
      "Branded the smartest man alive on Earth-838, Reed Richards leads the Baxter Foundation while bearing the heavy calculus of protecting an entire civilization from multiversal collapse.",
    abilities: [
      "Elastic physiology",
      "Extraordinary scientific intelligence",
      "Advanced engineering expertise",
    ],
  },
  {
    id: "professor-xavier",
    code: "02",
    name: "Professor Xavier",
    realName: "Charles Xavier",
    portrayedBy: "Patrick Stewart",
    faction: "The Illuminati",
    accent: "#C5AB76",
    render: "/images/multiverse/earth-838/characters/professor-xavier/render.webp",
    portrait: "/images/multiverse/earth-838/characters/professor-xavier/render.webp",
    portraitPos: "center 10%",
    description:
      "The guiding moral conscience of the Illuminati, Charles Xavier brings decades of quiet empathy and unmatched telepathic discipline to a council forced to make impossible decisions.",
    abilities: [
      "Telepathy",
      "Psychic communication",
      "Mental manipulation",
    ],
  },
  {
    id: "captain-carter",
    code: "03",
    name: "Captain Carter",
    realName: "Peggy Carter",
    portrayedBy: "Hayley Atwell",
    faction: "The Illuminati",
    accent: "#B03A48",
    render: "/images/multiverse/earth-838/characters/captain-carter/render.webp",
    portrait: "/images/multiverse/earth-838/characters/captain-carter/render.webp",
    portraitPos: "center 10%",
    description:
      "Enhanced by the Super Soldier Serum in place of Steve Rogers, Captain Carter serves as Earth-838's First Avenger — fearless, principled and uncompromising in defence of her reality.",
    abilities: [
      "Enhanced strength and endurance",
      "Exceptional combat proficiency",
      "Shield-based combat",
    ],
  },
  {
    id: "black-bolt",
    code: "04",
    name: "Black Bolt",
    realName: "Blackagar Boltagon",
    portrayedBy: "Anson Mount",
    faction: "The Illuminati",
    accent: "#9BA9B8",
    render: "/images/multiverse/earth-838/characters/black-bolt/render.webp",
    portrait: "/images/multiverse/earth-838/characters/black-bolt/render.webp",
    portraitPos: "center 10%",
    description:
      "Keeper of absolute silence and sovereign of the Inhumans, Black Bolt commands a quasi-sonic voice capable of levelling armies — a power restrained only by iron self-control.",
    abilities: [
      "Devastating quasi-sonic voice",
      "Superhuman physical capabilities",
      "Energy manipulation",
    ],
  },
  {
    id: "captain-marvel",
    code: "05",
    name: "Captain Marvel",
    realName: "Maria Rambeau",
    portrayedBy: "Lashana Lynch",
    faction: "The Illuminati",
    accent: "#D9A84E",
    render: "/images/multiverse/earth-838/characters/captain-marvel/render.webp",
    portrait: "/images/multiverse/earth-838/characters/captain-marvel/render.webp",
    portraitPos: "center 12%",
    description:
      "Forged in the light of cosmic energy on Earth-838, Maria Rambeau stands as the council's most formidable front-line protector — decisive, luminous and unyielding in orbit or battle.",
    abilities: [
      "Cosmic energy projection",
      "Superhuman strength",
      "Flight and enhanced durability",
    ],
  },
  {
    id: "baron-mordo",
    code: "06",
    name: "Baron Mordo",
    realName: "Karl Mordo",
    portrayedBy: "Chiwetel Ejiofor",
    faction: "The Illuminati",
    accent: "#4E8E64",
    render: "/images/multiverse/earth-838/characters/baron-mordo/render.webp",
    portrait: "/images/multiverse/earth-838/characters/baron-mordo/render.webp",
    portraitPos: "center 14%",
    description:
      "Earth-838's Sorcerer Supreme balances ancient mystical order with hard-won vigilance, policing dimensional threats before they can fracture the fragile harmony of his world.",
    abilities: [
      "Mastery of the mystic arts",
      "Magical constructs",
      "Mystical combat techniques",
    ],
  },
];

export const EARTH_838_CHARACTER_BY_ID = Object.fromEntries(
  EARTH_838_CHARACTERS.map((c) => [c.id, c])
);
