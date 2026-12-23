import { EARTH_CONFIGS, RIFT_POSITION } from "../hero/earthConfigs";

const earthById = Object.fromEntries(EARTH_CONFIGS.map((e) => [e.id, e]));

// Slightly elevated default target Y shifts the planetary constellation downward into the
// center of the interactive zone below the Nexus header (without moving individual planets).
export const NEXUS_DEFAULT_TARGET = [0.0, 0.85, -14.2];
export const NEXUS_DEFAULT_ORBIT = {
  theta: 0.0,
  phi: 1.5,
  radius: 30.5,
};

// Radius-derived approach offsets so every selected Earth frames monumentally on the right (~45–52% width).
export const REALITIES = [
  {
    id: "earth-616",
    code: "616",
    designation: "EARTH-616",
    name: "The Avengers",
    narrativeTitle: "Legacy of the Avengers",
    description:
      "A familiar reality shaped by extraordinary heroes, impossible battles and the enduring responsibility of protecting existence.",
    accent: "#6CA6F8",
    kind: "earth",
    position: earthById["earth-616"].position,
    radius: earthById["earth-616"].radius,
    characterIds: ["thor", "steve-rogers", "sam-wilson", "shang-chi"],
    orbitDistance: earthById["earth-616"].radius * 3.1,
    lookShiftX: -1.85,
    mobileOrbitDistance: earthById["earth-616"].radius * 3.85,
    mobileLookShiftY: -0.95,
    defaultTheta: -0.22,
    defaultPhi: 1.44,
    hasExpedition: true,
    available: true,
  },
  {
    id: "earth-828",
    code: "828",
    designation: "EARTH-828",
    name: "Fantastic Four",
    narrativeTitle: "A Fantastic Tomorrow",
    description:
      "A retro-futuristic reality where scientific discovery, exploration and extraordinary abilities have reshaped humanity's understanding of the universe.",
    accent: "#6FD4DF",
    kind: "earth",
    position: earthById["earth-828"].position,
    radius: earthById["earth-828"].radius,
    characterIds: [
      "mister-fantastic",
      "invisible-woman",
      "human-torch",
      "the-thing",
    ],
    orbitDistance: earthById["earth-828"].radius * 3.1,
    lookShiftX: -1.35,
    mobileOrbitDistance: earthById["earth-828"].radius * 3.85,
    mobileLookShiftY: -0.75,
    defaultTheta: 0.24,
    defaultPhi: 1.42,
    hasExpedition: true,
    available: true,
  },
  {
    id: "earth-10005",
    code: "10005",
    designation: "EARTH-10005",
    name: "The Mutants",
    narrativeTitle: "The Mutant Legacy",
    description:
      "A reality shaped by mutantkind, extraordinary evolution and the continuing struggle between coexistence and survival.",
    accent: "#9A84D6",
    kind: "earth",
    position: earthById["earth-10005"].position,
    radius: earthById["earth-10005"].radius,
    characterIds: ["wolverine", "cyclops", "professor-x", "magneto"],
    orbitDistance: earthById["earth-10005"].radius * 3.1,
    lookShiftX: -1.45,
    mobileOrbitDistance: earthById["earth-10005"].radius * 3.85,
    mobileLookShiftY: -0.8,
    defaultTheta: -0.28,
    defaultPhi: 1.45,
    hasExpedition: true,
    available: true,
  },
  {
    id: "earth-838",
    code: "838",
    designation: "EARTH-838",
    name: "The Illuminati",
    narrativeTitle: "The Alternate Order",
    description:
      "An alternate reality protected by its own extraordinary individuals, where familiar possibilities have unfolded differently.",
    accent: "#4CBFA0",
    kind: "earth",
    position: earthById["earth-838"].position,
    radius: earthById["earth-838"].radius,
    characterIds: [],
    orbitDistance: earthById["earth-838"].radius * 3.15,
    lookShiftX: -1.2,
    mobileOrbitDistance: earthById["earth-838"].radius * 3.9,
    mobileLookShiftY: -0.68,
    defaultTheta: 0.22,
    defaultPhi: 1.4,
    hasExpedition: true,
    available: true,
  },
  {
    id: "the-void",
    code: "VOID",
    designation: "THE VOID",
    name: "Beyond the Timelines",
    narrativeTitle: "The End of Time",
    description:
      "A desolate realm containing remnants of pruned realities.",
    accent: "#C6AC7C",
    kind: "void",
    position: RIFT_POSITION,
    radius: 3.4,
    characterIds: [],
    orbitDistance: 13.8,
    lookShiftX: -1.9,
    mobileOrbitDistance: 16.5,
    mobileLookShiftY: -1.1,
    defaultTheta: -0.06,
    defaultPhi: 1.48,
    hasExpedition: true,
    available: true,
  },
];

export const REALITY_BY_ID = Object.fromEntries(REALITIES.map((r) => [r.id, r]));
