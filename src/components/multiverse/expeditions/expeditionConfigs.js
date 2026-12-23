// Reusable data-driven expedition configs (Earth-616 & Earth-828).

export const EXPEDITION_CONFIGS = {
  "earth-616": {
    id: "earth-616",
    designation: "DIMENSIONAL EXPEDITION / 001",
    realityLabel: "EARTH-616",
    titleTop: "LEGACY OF",
    titleMain: "THE AVENGERS",
    subtitle: "Heroes fall. Their legacy endures.",
    narrative:
      "From the battles that threatened existence to the sacrifices that preserved it, Earth's Mightiest Heroes have left a legacy that extends beyond any single generation. Their greatest strength was never power alone, but the courage to stand together when everything was at stake.",
    arrivalImage: "/images/multiverse/earth-616/arrival.webp",
    environmentImage: "/images/multiverse/earth-616/environment.webp",
    palette: {
      bg: "#080D12",
      blue: "#243C50",
      steel: "#506B7A",
      gold: "#C6AC7C",
      horizon: "#E8C78D",
      ivory: "#F2EEE4",
    },
    archiveCharacterIds: [
      "thor",
      "steve-rogers",
      "sam-wilson",
      "shang-chi",
      "ant-man",
      "shuri",
    ],
    available: true,
  },

  "earth-828": {
    id: "earth-828",
    designation: "DIMENSIONAL EXPEDITION / 002",
    realityLabel: "EARTH—828",
    titleTop: "A FANTASTIC",
    titleMain: "TOMORROW",
    subtitle: "The future belongs to the curious.",
    narrative:
      "In a world where imagination shapes the future, four extraordinary individuals stand together as explorers, protectors and family. From the Baxter Building, the Fantastic Four venture beyond the boundaries of science and into the unknown.",
    arrivalImage: "/images/multiverse/earth-828/arrival.webp",
    environmentImage: "/images/multiverse/earth-828/environment.webp",
    palette: {
      bg: "#102A43",
      blue: "#2878B8",
      cyan: "#72C5E8",
      chrome: "#D8E5EA",
      ivory: "#F4EBD8",
      amber: "#E9A65B",
    },
    members: [
      {
        code: "01",
        characterId: "mister-fantastic",
        ability: "Elasticity and extraordinary scientific intelligence",
        accent: "#2878B8",
      },
      {
        code: "02",
        characterId: "invisible-woman",
        ability: "Invisibility and force-field generation",
        accent: "#72C5E8",
      },
      {
        code: "03",
        characterId: "human-torch",
        ability: "Flame generation, thermal manipulation and flight",
        accent: "#E9A65B",
      },
      {
        code: "04",
        characterId: "the-thing",
        ability: "Superhuman strength and durability",
        accent: "#C47D3B",
      },
    ],
    available: true,
  },

  "earth-10005": {
    id: "earth-10005",
    designation: "DIMENSIONAL EXPEDITION / 003",
    realityLabel: "EARTH—10005",
    titleTop: "THE MUTANT",
    titleMain: "LEGACY",
    subtitle: "Evolution is not a choice. Acceptance is.",
    location: "XAVIER INSTITUTE FOR GIFTED YOUNGSTERS",
    narrative:
      "Behind the gates of Xavier's Institute stands a generation unlike any other. United by their differences, divided by their beliefs, the mutants carry the extraordinary potential of evolution — and the uncertain future of humanity.",
    arrivalImage: "/images/multiverse/earth-10005/arrival.webp",
    environmentImage: "/images/multiverse/earth-10005/environment.webp",
    palette: {
      bg: "#0B1019",
      blue: "#252D43",
      violet: "#594675",
      silver: "#879BC0",
      gold: "#D3AF69",
      ivory: "#E4E2DC",
    },
    members: [
      {
        characterId: "wolverine",
        ability: "Regenerative Healing & Adamantium Claws",
        accent: "#D3AF69",
      },
      {
        characterId: "cyclops",
        ability: "Optic Concussive Blasts",
        accent: "#D93848",
      },
      {
        characterId: "magneto",
        ability: "Magnetic Field Manipulation",
        accent: "#8E6FD1",
      },
      {
        characterId: "professor-x",
        ability: "Omega-Level Telepathy",
        accent: "#879BC0",
      },
      {
        characterId: "gambit",
        ability: "Kinetic Energy Charging",
        accent: "#E040B0",
      },
      {
        characterId: "nightcrawler",
        ability: "Interdimensional Teleportation",
        accent: "#6C5CE7",
      },
      {
        characterId: "beast",
        ability: "Enhanced Strength & Genius Intellect",
        accent: "#4A8FD9",
      },
      {
        characterId: "mystique",
        ability: "Cellular Shapeshifting",
        accent: "#22A6C4",
      },
    ],
    available: true,
  },

  "earth-838": {
    id: "earth-838",
    designation: "DIMENSIONAL EXPEDITION / 004",
    realityLabel: "EARTH—838",
    faction: "THE ILLUMINATI",
    titleTop: "THE ALTERNATE",
    titleMain: "ORDER",
    subtitle: "Power demands wisdom. Wisdom demands sacrifice.",
    location: "ILLUMINATI HEADQUARTERS",
    narrative:
      "In a reality shaped by extraordinary intellect and power, six individuals stand as guardians of their world's future. United by responsibility and divided by conviction, the Illuminati confront the consequences of decisions that extend far beyond their own universe.",
    arrivalImage: "/images/multiverse/earth-838/arrival.webp",
    environmentImage: "/images/multiverse/earth-838/environment.webp",
    palette: {
      bg: "#101820",
      slate: "#344553",
      steel: "#718D9E",
      silver: "#C2CCD1",
      gold: "#C5AB76",
      ivory: "#EAE8DF",
    },
    available: true,
  },

  "the-void": {
    id: "the-void",
    kind: "void",
    designation: "DIMENSIONAL EXPEDITION / 005",
    realityLabel: "LOCATION UNKNOWN",
    titleTop: "BEYOND THE",
    titleMain: "TIMELINES",
    subtitle: "Nothing truly disappears. It ends up here.",
    location: "THE VOID / END OF TIME",
    narrative:
      "At the end of time lies a forgotten wasteland where discarded realities meet their end. Beneath the shadow of Alioth, the remnants of fallen civilizations and fractured histories stretch across a world abandoned by time itself.",
    arrivalImage: "/images/multiverse/the-void/arrival.webp",
    environmentImage: "/images/multiverse/the-void/environment.webp",
    palette: {
      bg: "#0D0C10",
      ash: "#302A38",
      violet: "#64516E",
      dust: "#857968",
      rust: "#A64D35",
      ivory: "#DED6C8",
    },
    available: true,
  },
};

export const EXPEDITION_BY_ID = EXPEDITION_CONFIGS;
