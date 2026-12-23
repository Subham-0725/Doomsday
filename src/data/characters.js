import doomRender from "../../public/images/characters/doctor-doom/render.webp";
import thorRender from "../../public/images/characters/thor/render.webp";
import steveRender from "../../public/images/characters/Steve-Rogers/render.webp";
import shangChiRender from "../../public/images/characters/shang-chi/render.webp";
import lokiRender from "../../public/images/characters/loki/render.webp";
import sentryRender from "../../public/images/characters/sentry/render.webp";
import antManRender from "../../public/images/characters/ant-man/render.webp";

import samRender from "../../public/images/characters/sam-wilson/render.webp";
import shuriRender from "../../public/images/characters/shuri/render.webp";
import namorRender from "../../public/images/characters/namor/render.webp";
import wolverineRender from "../../public/images/characters/wolverine/render.webp";
import deadpoolRender from "../../public/images/characters/deadpool/render.webp";
import reedRender from "../../public/images/characters/mister-fantastic/render.webp";
import sueRender from "../../public/images/characters/invisible-woman/render.webp";
import johnnyRender from "../../public/images/characters/human-torch/render.webp";
import thingRender from "../../public/images/characters/the-thing/render.webp";
import thingSmashRender from "../../public/images/characters/the-thing/smash-render.webp";
import cyclopsRender from "../../public/images/characters/cyclops/render.webp";
import magnetoRender from "../../public/images/characters/magneto/render.webp";
import xavierRender from "../../public/images/characters/professor-xavier/render.webp";
import gambitRender from "../../public/images/characters/gambit/render.webp";
import nightcrawlerRender from "../../public/images/characters/nightcrawler/render.webp";
import beastRender from "../../public/images/characters/beast/render.webp";
import mystiqueRender from "../../public/images/characters/mystique/render.webp";
import winterSoldierRender from "../../public/images/characters/winter-soldier/render.webp";
import yelenaRender from "../../public/images/characters/yelena/render.webp";
import redGuardianRender from "../../public/images/characters/red-guardian/render.webp";
import usAgentRender from "../../public/images/characters/us-agent/render.webp";
import ghostRender from "../../public/images/characters/ghost/render.webp";

export const characters = [
  {
    id: "doctor-doom",
    name: "Doctor Doom",
    displayWord: "DOOM",
    realName: "Victor von Doom",
    actor: "Robert Downey Jr.",
    faction: "Doctor Doom",
    title: "The Sovereign of Latveria",

    description:
      "A brilliant scientist and master of sorcery, Victor von Doom combines extraordinary intellect with mystical power in his relentless pursuit of supremacy.",

    abilities: [
      "Genius-level intellect",
      "Advanced technology",
      "Mystical sorcery",
      "Powered armour",
    ],

    images: {
      render: doomRender,
      profile: "/images/characters/doctor-doom/profile.webp",
    },

    theme: {
      primary: "#81C99C",
      secondary: "#C6AC7C",
      background: "#080B0A",
      glow: "#13845D",
    },

    effects: {
      motif: "/images/characters/doctor-doom/torn-standard.webp",
      environment: "/images/characters/doctor-doom/valley.webp",
      position: "68%",
      scale: 1,
      intensity: 0.98,
    },
  },
  {
    id: "thor",
    name: "Thor",
    displayWord: "THOR",
    realName: "Thor Odinson",
    actor: "Chris Hemsworth",
    faction: "Avengers",
    title: "The God of Thunder",

    description:
      "The Asgardian God of Thunder, Thor wields the power of lightning and possesses extraordinary strength. A warrior shaped by loss, sacrifice and centuries of battle, he stands among Earth's mightiest protectors.",

    abilities: [
      "Lightning manipulation",
      "Superhuman strength",
      "Asgardian durability",
      "Enchanted weapon mastery",
    ],

    images: {
      render: thorRender,
      profile: "/images/characters/thor/profile.webp",
      background: "/images/characters/thor/background.webp",
    },

    theme: {
      primary: "#00BFFF",
      secondary: "#C6AC7C",
      background: "#080F1C",
      glow: "#2563EB",
      divineGold: "#FFB800",
      lightningGold: "#FFE6A0",
      lightningWhite: "#E0F2FE",
      metalGradient:
        "linear-gradient(116deg, #E0F2FE 6%, #8ED8F8 36%, #2D8CFF 62%, #FFE6A0 86%, #C6AC7C 100%)",
      wordmarkColor: "#00BFFF",
      rimDropShadow:
        "drop-shadow(-1.5px 0 3px rgba(0, 191, 255, 0.34)) drop-shadow(1.5px -0.5px 4px rgba(255, 184, 0, 0.22))",
      vignetteColor: "#050A14",
      groundGlow: "rgba(0, 191, 255, 0.26)",
      borderColor: "rgba(198, 172, 124, 0.42)",
      descriptionColor: "#CFD9E8",
      abilityColor: "#DCE6F2",
    },

    effects: {
      effectComponent: "thor-lightning",
      environment: "/images/characters/thor/background.webp",
      position: "68%",
      scale: 1.03,
      aspectRatio: "828 / 1403",
      intensity: 1,
      singleWord: true,
      envOpacity: 0.9,
      envMask:
        "linear-gradient(90deg, rgba(0,0,0,0.22) 0%, rgba(0,0,0,0.6) 33%, rgba(0,0,0,0.92) 54%, black 70%)",
      wordTop: "16%",
      wordLeft: "18%",
      wordSize: "29vw",
    },
  },
  {
    id: "steve-rogers",
    name: "Steve Rogers",
    displayWord: "ROGERS",
    realName: "Captain America",
    actor: "Chris Evans",
    faction: "Avengers",
    title: "The First Avenger",

    description:
      "A soldier transformed by the Super Soldier Serum, Steve Rogers embodies courage, sacrifice and unwavering determination. Worthy of wielding Mjolnir, he stands as a symbol of hope against overwhelming odds.",

    abilities: [
      "Enhanced strength",
      "Enhanced endurance",
      "Master combatant",
      "Tactical leadership",
      "Mjolnir wielding",
    ],

    images: {
      render: steveRender,
      profile: "/images/characters/Steve-Rogers/profile.webp",
      background: "/images/characters/Steve-Rogers/background.webp",
    },

    theme: {
      primary: "#3B82F6",
      secondary: "#D4A574",
      background: "#080E1B",
      glow: "#2563EB",
      prefixGradient:
        "linear-gradient(118deg, #F2EEE4 4%, #D2D8E0 36%, #94A3B8 70%, #64748B 100%)",
      metalGradient:
        "linear-gradient(118deg, #CBD5E1 4%, #3B82F6 34%, #2563EB 60%, #991B26 88%, #B91C2C 100%)",
      wordmarkColor: "#2563EB",
      diamondColor: "#B91C2C",
      rimDropShadow:
        "drop-shadow(-2px -1px 3px rgba(212, 165, 116, 0.26)) drop-shadow(2px 0 3px rgba(37, 99, 235, 0.32)) drop-shadow(0 0 2px rgba(185, 28, 44, 0.16))",
      vignetteColor: "#060B16",
      groundGlow: "rgba(37, 99, 235, 0.16)",
      borderColor: "rgba(191, 197, 206, 0.32)",
      descriptionColor: "#D4DAE3",
      abilityColor: "#DCE2EC",
    },

    effects: {
      effectComponent: "steve-shattered-star",
      environment: "/images/characters/Steve-Rogers/background.webp",
      position: "68%",
      scale: 1.04,
      aspectRatio: "736 / 1308",
      intensity: 1,
      prefixDistressed: true,
      envOpacity: 0.88,
      envMask:
        "linear-gradient(90deg, rgba(0,0,0,0.14) 0%, rgba(0,0,0,0.44) 28%, rgba(0,0,0,0.88) 52%, black 70%)",
      figureMask:
        "linear-gradient(180deg, black 0%, black 76%, rgba(0,0,0,0.82) 86%, rgba(0,0,0,0.32) 95%, transparent 100%)",
      wordTop: "15%",
      wordLeft: "11%",
      wordSize: "27vw",
    },
  },
  {
    id: "shang-chi",
    name: "Shang-Chi",
    displayWord: "SHANG-CHI",
    realName: "Xu Shang-Chi",
    actor: "Simu Liu",
    faction: "Avengers",
    title: "The Master of the Ten Rings",

    description:
      "A master martial artist trained from childhood, Shang-Chi embraces his heritage and wields the legendary Ten Rings. Combining extraordinary combat skills with ancient mystical power, he forges his own destiny beyond the shadow of his past.",

    abilities: [
      "Martial arts mastery",
      "Ten Rings manipulation",
      "Mystical energy projection",
      "Enhanced agility",
      "Expert hand-to-hand combat",
    ],

    images: {
      render: shangChiRender,
      profile: "/images/characters/shang-chi/profile.webp",
      background: "/images/characters/shang-chi/background.webp",
    },

    theme: {
      primary: "#FFB52E",
      secondary: "#C6AC7C",
      background: "#100B09",
      glow: "#B91C24",
      metalGradient:
        "linear-gradient(118deg, #FFE2A3 4%, #FFB52E 28%, #B91C24 64%, #7F151B 94%)",
      wordmarkColor: "#FFB52E",
      diamondColor: "#B91C24",
      rimDropShadow:
        "drop-shadow(-1.5px -0.5px 3px rgba(255, 181, 46, 0.34)) drop-shadow(1.5px 0 3px rgba(185, 28, 36, 0.28))",
      vignetteColor: "#0D0806",
      groundGlow: "rgba(255, 181, 46, 0.2)",
      borderColor: "rgba(198, 172, 124, 0.38)",
      descriptionColor: "#E8D6B8",
      abilityColor: "#EDE0CC",
    },

    effects: {
      effectComponent: "shang-chi-dragon",
      environment: "/images/characters/shang-chi/background.webp",
      position: "68%",
      scale: 1.02,
      aspectRatio: "736 / 1308",
      intensity: 1,
      singleWord: true,
      singleWordSize: "1.02em",
      envOpacity: 0.9,
      envMask:
        "linear-gradient(90deg, rgba(0,0,0,0.16) 0%, rgba(0,0,0,0.5) 30%, rgba(0,0,0,0.92) 54%, black 70%)",
      wordTop: "20%",
      wordLeft: "8%",
      wordSize: "19vw",
    },
  },
  {
    id: "loki",
    name: "Loki",
    displayWord: "LOKI",
    realName: "Loki Laufeyson",
    actor: "Tom Hiddleston",
    faction: "Independent",
    title: "The God of Stories",

    description:
      "Once driven by ambition and mischief, Loki embraces a greater purpose beyond the throne he once desired. Now sustaining the branching timelines of the multiverse, he stands as a solitary guardian of countless realities.",

    abilities: [
      "Time manipulation",
      "Timeline preservation",
      "Mystical sorcery",
      "Illusion casting",
      "Time-slipping",
    ],

    images: {
      render: lokiRender,
      profile: "/images/characters/loki/profile.webp",
      background: "/images/characters/loki/background.webp",
    },

    theme: {
      primary: "#39FF88",
      secondary: "#C6AC7C",
      background: "#030A08",
      glow: "#22B8CF",
      metalGradient:
        "linear-gradient(118deg, #A7F3D0 4%, #39FF88 32%, #064E3B 70%, #C6AC7C 98%)",
      wordmarkColor: "#22B8CF",
      diamondColor: "#39FF88",
      rimDropShadow:
        "drop-shadow(-1.5px -0.5px 3px rgba(34, 184, 207, 0.34)) drop-shadow(1.5px -0.5px 3px rgba(57, 255, 136, 0.32))",
      vignetteColor: "#030A08",
      groundGlow: "rgba(34, 184, 207, 0.22)",
      borderColor: "rgba(198, 172, 124, 0.34)",
      descriptionColor: "#CFE4DE",
      abilityColor: "#DCEEE8",
    },

    effects: {
      effectComponent: "loki-timelines",
      environment: "/images/characters/loki/background.webp",
      position: "68%",
      scale: 1.03,
      aspectRatio: "827 / 1180",
      intensity: 1,
      singleWord: true,
      singleWordSize: "1.48em",
      envOpacity: 0.84,
      envMask:
        "linear-gradient(90deg, rgba(0,0,0,0.16) 0%, rgba(0,0,0,0.52) 30%, rgba(0,0,0,0.92) 54%, black 70%)",
      wordTop: "16%",
      wordLeft: "18%",
      wordSize: "30vw",
    },
  },
  {
    id: "sentry",
    name: "Sentry",
    displayWord: "SENTRY",
    realName: "Robert Reynolds",
    actor: "Lewis Pullman",
    faction: "Independent",
    title: "The Power of a Million Exploding Suns",

    description:
      "Gifted with extraordinary power, Robert Reynolds stands among the most formidable beings on Earth. Yet beneath the radiant strength of Sentry lies the Void, a manifestation of darkness that threatens everything he seeks to protect.",

    abilities: [
      "Superhuman strength",
      "Flight",
      "Extreme durability",
      "Energy projection",
      "Void manifestation",
    ],

    images: {
      render: sentryRender,
      profile: "/images/characters/sentry/profile.webp",
      background: "/images/characters/sentry/background.webp",
    },

    theme: {
      primary: "#FFB800",
      secondary: "#C6AC7C",
      background: "#030305",
      glow: "#FFB800",
      metalGradient:
        "linear-gradient(122deg, #FFF4D6 4%, #FFD76A 28%, #FFB800 54%, #101C38 82%, #08090D 98%)",
      wordmarkColor: "#FFB800",
      diamondColor: "#FFB800",
      rimDropShadow:
        "drop-shadow(-2px -1px 4px rgba(255, 215, 106, 0.36)) drop-shadow(2px 0 4px rgba(16, 28, 56, 0.55))",
      vignetteColor: "#030305",
      groundGlow: "rgba(255, 184, 0, 0.22)",
      borderColor: "rgba(198, 172, 124, 0.36)",
      descriptionColor: "#E5DEC9",
      abilityColor: "#EDE6D4",
    },

    effects: {
      effectComponent: "sentry-solar-void",
      environment: "/images/characters/sentry/background.webp",
      position: "68%",
      scale: 1.03,
      aspectRatio: "828 / 1269",
      intensity: 1,
      singleWord: true,
      singleWordSize: "1.18em",
      envOpacity: 0.88,
      envMask:
        "linear-gradient(90deg, rgba(0,0,0,0.14) 0%, rgba(0,0,0,0.46) 30%, rgba(0,0,0,0.92) 52%, black 70%)",
      wordTop: "16%",
      wordLeft: "12%",
      wordSize: "25vw",
    },
  },
  {
    id: "ant-man",
    name: "Ant-Man",
    displayWord: "ANT-MAN",
    realName: "Scott Lang",
    actor: "Paul Rudd",
    faction: "Avengers",
    title: "The Quantum Avenger",

    description:
      "Armed with revolutionary Pym Particle technology, Scott Lang can manipulate his size while retaining extraordinary combat capabilities. His adventures through the Quantum Realm have revealed a universe far beyond ordinary human perception.",

    abilities: [
      "Size manipulation",
      "Enhanced strength",
      "Ant communication",
      "Quantum Realm traversal",
      "Pym Particle technology",
    ],

    images: {
      render: antManRender,
      profile: "/images/characters/ant-man/profile.webp",
      background: "/images/characters/ant-man/background.webp",
    },

    theme: {
      primary: "#FF3535",
      secondary: "#C6AC7C",
      background: "#08090D",
      glow: "#B91C1C",
      metalGradient:
        "linear-gradient(120deg, #BFC5CE 4%, #FF3535 30%, #B91C1C 62%, #7F1D1D 96%)",
      wordmarkColor: "#FF3535",
      diamondColor: "#FF3535",
      rimDropShadow:
        "drop-shadow(-1.5px -0.5px 3px rgba(255, 53, 53, 0.34)) drop-shadow(1.5px 0.5px 3px rgba(34, 211, 238, 0.3))",
      vignetteColor: "#08090D",
      groundGlow: "rgba(185, 28, 28, 0.24)",
      borderColor: "rgba(191, 197, 206, 0.34)",
      descriptionColor: "#DCE1E8",
      abilityColor: "#E4E8EE",
    },

    effects: {
      effectComponent: "ant-man-quantum",
      environment: "/images/characters/ant-man/background.webp",
      position: "70%",
      scale: 0.96,
      aspectRatio: "602 / 903",
      intensity: 1,
      singleWord: true,
      singleWordSize: "1.12em",
      envOpacity: 0.86,
      envMask:
        "linear-gradient(90deg, rgba(0,0,0,0.14) 0%, rgba(0,0,0,0.48) 30%, rgba(0,0,0,0.92) 54%, black 70%)",
      wordTop: "18%",
      wordLeft: "9%",
      wordSize: "21vw",
    },
  },
  {
    id: "sam-wilson",
    name: "Captain America",
    displayWord: "CAPTAIN",
    realName: "Sam Wilson",
    actor: "Anthony Mackie",
    faction: "Avengers",
    title: "The Wings of Freedom",
    description:
      "Carrying the legacy of Captain America, Sam Wilson combines exceptional combat skills, advanced vibranium technology and unwavering determination. Without the advantages of a super-soldier serum, he proves that true heroism is defined by courage, compassion and leadership.",
    abilities: [
      "Advanced aerial combat", "Vibranium wing technology", "Shield mastery",
      "Tactical leadership", "Expert hand-to-hand combat",
    ],
    images: {
      render: samRender,
      profile: "/images/characters/sam-wilson/profile.webp",
    },
    theme: {
      primary: "#94A3B8", secondary: "#C6AC7C", background: "#080F1D", glow: "#14294D",
      prefixGradient: "linear-gradient(115deg, #fff 8%, #E5E7EB 50%, #94A3B8 88%)",
      metalGradient: "linear-gradient(112deg, #E5C8CB 0%, #E86571 18%, #C41E3A 65%, #A62C44 90%)",
      wordmarkColor: "#E5E7EB", diamondColor: "#94A3B8",
      rimDropShadow: "drop-shadow(-1px -1px 1px #e5e7eb88) drop-shadow(2px 0 3px #1d4ed855)",
      vignetteColor: "#080F1D", groundGlow: "#94A3B822",
      borderColor: "#94A3B85C", descriptionColor: "#DAE1EA", abilityColor: "#E5E7EB",
    },
    effects: {
      effectComponent: "vibranium-wings",
      environment: "/images/characters/sam-wilson/background.webp",
      position: "71%", aspectRatio: "828 / 1319", scale: 0.97,
      prefixDistressed: true, envOpacity: 0.94,
      envMask: "linear-gradient(90deg, #0002, #0004 29%, #000c 49%, black 72%)",
      wordTop: "20%", wordLeft: "14%", wordSize: "23vw",
    },
  },
  {
    id: "shuri",
    name: "Black Panther",
    displayWord: "PANTHER",
    realName: "Shuri",
    actor: "Letitia Wright",
    faction: "Wakanda",
    title: "The Protector of Wakanda",

    description:
      "A brilliant scientist and the protector of Wakanda, Shuri combines extraordinary intellect with the power of the Black Panther. Armed with advanced vibranium technology and the strength of her ancestral legacy, she stands as a guardian of her nation's future.",

    abilities: [
      "Genius-level intellect",
      "Enhanced strength and agility",
      "Vibranium suit technology",
      "Kinetic energy absorption and release",
      "Advanced combat skills",
    ],

    images: {
      render: shuriRender,
      profile: "/images/characters/shuri/profile.webp",
      background: "/images/characters/shuri/background.webp",
    },

    theme: {
      primary: "#A855F7",
      secondary: "#C6AC7C",
      background: "#08060D",
      glow: "#4C1D95",
      prefixGradient:
        "linear-gradient(122deg, #F2EEE4 4%, #D4AF37 42%, #8A6F2B 82%, #3D2E14 100%)",
      metalGradient:
        "linear-gradient(118deg, #D8B4FE 4%, #A855F7 32%, #4C1D95 68%, #24103F 96%)",
      wordmarkColor: "#A855F7",
      diamondColor: "#A855F7",
      rimDropShadow:
        "drop-shadow(-1.5px -0.5px 3px rgba(168, 85, 247, 0.42)) drop-shadow(1.5px 0.5px 3px rgba(212, 175, 55, 0.34))",
      vignetteColor: "#06040A",
      groundGlow: "rgba(168, 85, 247, 0.22)",
      borderColor: "rgba(198, 172, 124, 0.38)",
      descriptionColor: "#DFD9E8",
      abilityColor: "#EAE4F2",
    },

    effects: {
      effectComponent: "shuri-vibranium",
      environment: "/images/characters/shuri/background.webp",
      position: "69%",
      scale: 1.02,
      aspectRatio: "828 / 1108",
      intensity: 1,
      prefixDistressed: true,
      envOpacity: 0.86,
      envMask:
        "linear-gradient(90deg, rgba(0,0,0,0.14) 0%, rgba(0,0,0,0.46) 30%, rgba(0,0,0,0.92) 52%, black 70%)",
      wordTop: "17%",
      wordLeft: "11%",
      wordSize: "22vw",
    },
  },
  {
    id: "namor",
    name: "Namor",
    displayWord: "NAMOR",
    realName: "K'uk'ulkan",
    actor: "Tenoch Huerta Mejía",
    faction: "Talokan",
    title: "The King of Talokan",

    description:
      "The formidable ruler of Talokan, Namor possesses extraordinary strength, aquatic abilities and the power of flight. Driven by an unwavering commitment to protecting his underwater civilization, he commands the respect of his people and fiercely defends their existence.",

    abilities: [
      "Superhuman strength",
      "Underwater respiration",
      "Aquatic adaptation",
      "Flight",
      "Enhanced durability",
      "Vibranium spear mastery",
    ],

    images: {
      render: namorRender,
      profile: "/images/characters/namor/profile.webp",
      background: "/images/characters/namor/download.webp",
    },

    theme: {
      primary: "#14B8A6",
      secondary: "#C6AC7C",
      background: "#031719",
      glow: "#0F766E",
      metalGradient:
        "linear-gradient(122deg, #CCFBF1 4%, #67E8F9 26%, #14B8A6 56%, #927344 86%, #C6AC7C 98%)",
      wordmarkColor: "#14B8A6",
      diamondColor: "#14B8A6",
      rimDropShadow:
        "drop-shadow(-1.5px -0.5px 3px rgba(103, 232, 249, 0.34)) drop-shadow(1.5px 0.5px 3px rgba(198, 172, 124, 0.28))",
      vignetteColor: "#021012",
      groundGlow: "rgba(20, 184, 166, 0.24)",
      borderColor: "rgba(198, 172, 124, 0.38)",
      descriptionColor: "#CFE6E4",
      abilityColor: "#DDF0EE",
    },

    effects: {
      effectComponent: "namor-ocean",
      environment: "/images/characters/namor/download.webp",
      position: "69%",
      scale: 1.02,
      aspectRatio: "827 / 1168",
      intensity: 1,
      singleWord: true,
      singleWordSize: "1.42em",
      envOpacity: 0.88,
      envMask:
        "linear-gradient(90deg, rgba(0,0,0,0.16) 0%, rgba(0,0,0,0.5) 30%, rgba(0,0,0,0.92) 54%, black 70%)",
      wordTop: "16%",
      wordLeft: "14%",
      wordSize: "27vw",
    },
  },
  {
    id: "wolverine",
    name: "Wolverine",
    displayWord: "WOLVERINE",
    realName: "James Howlett (Logan)",
    actor: "Hugh Jackman",
    faction: "X-Men",
    title: "The Unbreakable",

    description:
      "Forged through a lifetime of conflict and survival, Logan possesses extraordinary regenerative abilities and an indestructible adamantium-coated skeleton. Armed with razor-sharp claws and heightened animalistic instincts, Wolverine remains a formidable warrior who refuses to surrender.",

    abilities: [
      "Regenerative healing factor",
      "Adamantium-coated skeleton",
      "Retractable adamantium-coated claws",
      "Heightened senses",
      "Enhanced physical capabilities",
      "Expert close-quarters combat",
    ],

    images: {
      render: wolverineRender,
      profile: "/images/characters/wolverine/profile.webp",
      background: "/images/characters/wolverine/background.webp",
    },

    theme: {
      primary: "#EAB308",
      secondary: "#C6AC7C",
      background: "#111214",
      glow: "#EA580C",
      metalGradient:
        "linear-gradient(118deg, #FEF08A 4%, #FBBF24 28%, #EAB308 58%, #A16207 88%, #64748B 100%)",
      wordmarkColor: "#C0C5CE",
      diamondColor: "#EAB308",
      rimDropShadow:
        "drop-shadow(-1.5px -0.5px 3px rgba(192, 197, 206, 0.42)) drop-shadow(1.5px 0.5px 3px rgba(234, 88, 12, 0.34))",
      vignetteColor: "#0C0D0F",
      groundGlow: "rgba(234, 88, 12, 0.2)",
      borderColor: "rgba(192, 197, 206, 0.36)",
      descriptionColor: "#E2E4E9",
      abilityColor: "#ECEEF2",
    },

    effects: {
      effectComponent: "wolverine-adamantium",
      environment: "/images/characters/wolverine/background.webp",
      position: "69%",
      scale: 0.98,
      aspectRatio: "1063 / 1080",
      intensity: 1,
      singleWord: true,
      singleWordSize: "1.02em",
      envOpacity: 0.42,
      envMask:
        "linear-gradient(90deg, rgba(0,0,0,0.06) 0%, rgba(0,0,0,0.28) 34%, rgba(0,0,0,0.82) 58%, black 76%)",
      wordTop: "19%",
      wordLeft: "8%",
      wordSize: "19.5vw",
    },
  },
  {
    id: "deadpool",
    name: "Deadpool",
    displayWord: "DEADPOOL",
    realName: "Wade Wilson",
    actor: "Ryan Reynolds",
    faction: "Independent",
    title: "The Merc with a Mouth",

    description:
      "Unpredictable, irreverent and nearly impossible to kill, Wade Wilson possesses an extraordinary regenerative healing factor and exceptional combat skills. Armed with twin katanas, relentless sarcasm and a complete disregard for conventional heroism, Deadpool approaches every battle on his own terms.",

    abilities: [
      "Regenerative healing factor",
      "Enhanced physical capabilities",
      "Master swordsman",
      "Expert marksmanship",
      "Close-quarters combat",
      "Fourth-wall awareness",
    ],

    images: {
      render: deadpoolRender,
      profile: "/images/characters/deadpool/profile.webp",
      background: "/images/characters/deadpool/background.webp",
    },

    theme: {
      primary: "#DC2626",
      secondary: "#C6AC7C",
      background: "#0D0D0F",
      glow: "#991B1B",
      metalGradient:
        "linear-gradient(118deg, #FF6B6B 4%, #DC2626 36%, #991B1B 72%, #202024 98%)",
      wordmarkColor: "#DC2626",
      diamondColor: "#DC2626",
      rimDropShadow:
        "drop-shadow(-1.5px -0.5px 3px rgba(220, 38, 38, 0.42)) drop-shadow(1.5px 0.5px 3px rgba(192, 197, 206, 0.32))",
      vignetteColor: "#0A0A0C",
      groundGlow: "rgba(220, 38, 38, 0.24)",
      borderColor: "rgba(192, 197, 206, 0.32)",
      descriptionColor: "#E2E4E9",
      abilityColor: "#ECEEF2",
    },

    effects: {
      effectComponent: "deadpool-chaos",
      environment: "/images/characters/deadpool/background.webp",
      position: "69%",
      scale: 1.06,
      aspectRatio: "1026 / 2048",
      intensity: 1,
      singleWord: true,
      singleWordSize: "1.08em",
      envOpacity: 0.72,
      envMask:
        "linear-gradient(90deg, rgba(0,0,0,0.12) 0%, rgba(0,0,0,0.4) 32%, rgba(0,0,0,0.88) 54%, black 72%)",
      wordTop: "18%",
      wordLeft: "8%",
      wordSize: "20vw",
    },
  },
  {
    id: "mister-fantastic",
    name: "Mister Fantastic",
    displayWord: "FANTASTIC",
    realName: "Reed Richards",
    actor: "Pedro Pascal",
    faction: "Fantastic Four",
    title: "The Brilliant Mind",

    description:
      "One of the most brilliant scientific minds in the universe, Reed Richards possesses the extraordinary ability to stretch and reshape his body. Combining revolutionary scientific discoveries with his elastic physiology, Mister Fantastic continually pushes the boundaries of human understanding and exploration.",

    abilities: [
      "Superhuman elasticity",
      "Molecular malleability",
      "Genius-level intellect",
      "Advanced scientific expertise",
      "Extraordinary invention skills",
      "Enhanced physical resilience",
    ],

    images: {
      render: reedRender,
      profile: "/images/characters/mister-fantastic/profile.webp",
      background: "/images/characters/mister-fantastic/background.webp",
    },

    theme: {
      primary: "#5295F5",
      secondary: "#C6AC7C",
      background: "#071525",
      glow: "#123D73",
      prefixGradient:
        "linear-gradient(122deg, #FFFFFF 4%, #E8F1FA 38%, #BFC9D5 78%, #64748B 100%)",
      metalGradient:
        "linear-gradient(118deg, #7DD3FC 4%, #5295F5 34%, #2563EB 68%, #123D73 98%)",
      wordmarkColor: "#5295F5",
      diamondColor: "#5295F5",
      rimDropShadow:
        "drop-shadow(-1.5px -0.5px 3px rgba(232, 241, 250, 0.36)) drop-shadow(1.5px 0.5px 4px rgba(82, 149, 245, 0.36))",
      vignetteColor: "#050E1A",
      groundGlow: "rgba(37, 99, 235, 0.2)",
      borderColor: "rgba(191, 201, 213, 0.36)",
      descriptionColor: "#DCE7F5",
      abilityColor: "#E8F1FA",
    },

    effects: {
      effectComponent: "mister-fantastic-elastic",
      environment: "/images/characters/mister-fantastic/background.webp",
      position: "69%",
      scale: 1.02,
      aspectRatio: "1199 / 1916",
      intensity: 1,
      prefixDistressed: true,
      lastLineScale: "0.96em",
      envOpacity: 0.34,
      envMask:
        "linear-gradient(90deg, rgba(0,0,0,0.06) 0%, rgba(0,0,0,0.28) 32%, rgba(0,0,0,0.82) 56%, black 76%)",
      wordTop: "18%",
      wordLeft: "8%",
      wordSize: "20vw",
    },
  },
  {
    id: "invisible-woman",
    name: "Invisible Woman",
    displayWord: "INVISIBLE",
    realName: "Sue Storm",
    actor: "Vanessa Kirby",
    faction: "Fantastic Four",
    title: "The Unseen Guardian",

    description:
      "Possessing the extraordinary ability to manipulate light and generate powerful invisible force fields, Sue Storm stands as one of the Fantastic Four's most formidable members. Combining compassion, courage and remarkable control over her abilities, she protects those she loves with a strength that extends far beyond what the eye can see.",

    abilities: [
      "Invisibility",
      "Psionic force-field generation",
      "Protective energy barriers",
      "Light manipulation",
      "Force-field constructs",
      "Defensive combat expertise",
    ],

    images: {
      render: sueRender,
      profile: "/images/characters/invisible-woman/profile.webp",
      background: "/images/characters/invisible-woman/background.webp",
    },

    theme: {
      primary: "#38BDF8",
      secondary: "#C6AC7C",
      background: "#071320",
      glow: "#0B253A",
      metalGradient:
        "linear-gradient(180deg, #F0F9FF 6%, #BAE6FD 48%, #38BDF8 96%)",
      wordmarkColor: "#7DD3FC",
      diamondColor: "#38BDF8",
      rimDropShadow:
        "drop-shadow(-1.5px -0.5px 4px rgba(186, 230, 253, 0.34)) drop-shadow(1.5px 0.5px 5px rgba(56, 189, 248, 0.28))",
      vignetteColor: "#040C16",
      groundGlow: "rgba(56, 189, 248, 0.2)",
      borderColor: "rgba(191, 201, 213, 0.34)",
      descriptionColor: "#DCEAF7",
      abilityColor: "#F0F9FF",
    },

    effects: {
      effectComponent: "invisible-woman-field",
      environment: "/images/characters/invisible-woman/background.webp",
      position: "69%",
      scale: 1.03,
      aspectRatio: "736 / 1104",
      intensity: 1,
      prefixOptical: true,
      lastLineScale: "1.32em",
      envOpacity: 0.36,
      envMask:
        "linear-gradient(90deg, rgba(0,0,0,0.06) 0%, rgba(0,0,0,0.26) 32%, rgba(0,0,0,0.82) 56%, black 76%)",
      wordTop: "18%",
      wordLeft: "8%",
      wordSize: "20vw",
    },
  },
  {
    id: "human-torch",
    name: "Human Torch",
    displayWord: "TORCH",
    realName: "Johnny Storm",
    actor: "Joseph Quinn",
    faction: "Fantastic Four",
    title: "The Living Flame",

    description:
      "Gifted with the extraordinary ability to engulf his body in flames, Johnny Storm transforms into the Human Torch, commanding intense heat and fire with remarkable precision. Combining fearless confidence, high-speed flight and explosive power, he brings relentless energy to the Fantastic Four.",

    abilities: [
      "Pyrokinesis",
      "Plasma generation",
      "Flame transformation",
      "High-speed flight",
      "Heat resistance",
      "Nova flame generation",
    ],

    images: {
      render: johnnyRender,
      profile: "/images/characters/human-torch/profile.webp",
      background: "/images/characters/human-torch/background.webp",
    },

    theme: {
      primary: "#F97316",
      secondary: "#C6AC7C",
      background: "#140807",
      glow: "#991B1B",
      prefixGradient:
        "linear-gradient(180deg, #FFF9ED 6%, #FFF1C2 62%, #E5C890 100%)",
      metalGradient:
        "linear-gradient(180deg, #FFF1C2 0%, #FDE047 22%, #FBBF24 44%, #F97316 70%, #991B1B 98%)",
      wordmarkColor: "#EA580C",
      diamondColor: "#F97316",
      rimDropShadow:
        "drop-shadow(-1.5px -0.5px 4px rgba(251, 191, 36, 0.36)) drop-shadow(1.5px 0.5px 6px rgba(234, 88, 12, 0.42))",
      vignetteColor: "#140807",
      groundGlow: "rgba(234, 88, 12, 0.32)",
      borderColor: "rgba(249, 115, 22, 0.34)",
      descriptionColor: "#F2E2D0",
      abilityColor: "#FFF1C2",
    },

    effects: {
      effectComponent: "human-torch-inferno",
      environment: "/images/characters/human-torch/background.webp",
      position: "69%",
      scale: 1.04,
      aspectRatio: "828 / 1229",
      intensity: 1,
      prefixDistressed: true,
      lastLineScale: "1.34em",
      envOpacity: 0.44,
      envMask:
        "linear-gradient(90deg, rgba(0,0,0,0.06) 0%, rgba(0,0,0,0.28) 32%, rgba(0,0,0,0.86) 56%, black 76%)",
      wordTop: "18%",
      wordLeft: "8%",
      wordSize: "20vw",
    },
  },
  {
    id: "the-thing",
    name: "The Thing",
    displayWord: "THING",
    realName: "Ben Grimm",
    fullName: "Benjamin Jacob Grimm",
    actor: "Ebon Moss-Bachrach",
    faction: "Fantastic Four",
    title: "The Unbreakable Titan",

    description:
      "Transformed by cosmic radiation into a powerful being of living stone, Ben Grimm possesses extraordinary strength, remarkable durability and an unbreakable spirit. Beneath his formidable rocky exterior lies a loyal friend, courageous protector and indispensable member of the Fantastic Four.",

    abilities: [
      "Superhuman strength",
      "Extreme durability",
      "Rock-like physiology",
      "Enhanced stamina",
      "Expert close-quarters combat",
      "Exceptional impact resistance",
    ],

    images: {
      render: thingRender,
      smashRender: thingSmashRender,
      profile: "/images/characters/the-thing/profile.webp",
      background: "/images/characters/the-thing/background.webp",
    },

    theme: {
      primary: "#C26732",
      secondary: "#C6AC7C",
      background: "#171310",
      glow: "#78350F",
      prefixGradient:
        "linear-gradient(180deg, #F2EEE4 8%, #D6C3A5 70%, #A8A29E 100%)",
      metalGradient:
        "linear-gradient(180deg, #F0B878 0%, #E89B50 32%, #C26732 68%, #78350F 100%)",
      wordmarkColor: "#C26732",
      diamondColor: "#E89B50",
      rimDropShadow:
        "drop-shadow(-1.5px -0.5px 4px rgba(240, 184, 120, 0.28)) drop-shadow(1.5px 0.5px 6px rgba(23, 59, 115, 0.34))",
      vignetteColor: "#171310",
      groundGlow: "rgba(120, 53, 15, 0.3)",
      borderColor: "rgba(194, 103, 50, 0.36)",
      descriptionColor: "#EAE2D7",
      abilityColor: "#F2EEE4",
    },

    effects: {
      effectComponent: "the-thing-stone",
      environment: "/images/characters/the-thing/background.webp",
      position: "69%",
      scale: 1.07,
      aspectRatio: "1200 / 2140",
      intensity: 1,
      prefixDistressed: true,
      lastLineScale: "1.34em",
      envOpacity: 0.44,
      envMask:
        "linear-gradient(90deg, rgba(0,0,0,0.06) 0%, rgba(0,0,0,0.28) 32%, rgba(0,0,0,0.86) 56%, black 76%)",
      wordTop: "18%",
      wordLeft: "8%",
      wordSize: "20vw",
    },
  },
  {
    id: "cyclops",
    name: "Cyclops",
    displayWord: "CYCLOPS",
    realName: "Scott Summers",
    actor: "James Marsden",
    faction: "X-Men",
    title: "The Optic Commander",

    description:
      "A disciplined leader and master tactician, Scott Summers possesses the extraordinary ability to project powerful concussive optic blasts. Guided by unwavering determination and a commitment to mutantkind, Cyclops leads the X-Men through impossible challenges with courage, precision and conviction.",

    abilities: [
      "Concussive optic blasts",
      "Precision beam control",
      "Expert tactical leadership",
      "Spatial awareness",
      "Advanced combat training",
      "Optic blast ricochet techniques",
    ],

    images: {
      render: cyclopsRender,
      profile: "/images/characters/cyclops/profile.webp",
      background: "/images/characters/cyclops/background.webp",
    },

    theme: {
      primary: "#DC2626",
      secondary: "#C6AC7C",
      background: "#090607",
      glow: "#991B1B",
      metalGradient:
        "linear-gradient(180deg, #F2EEE4 4%, #CBD5E1 40%, #DC2626 76%, #450A0A 100%)",
      wordmarkColor: "#DC2626",
      diamondColor: "#FF4545",
      rimDropShadow:
        "drop-shadow(-1.5px -0.5px 4px rgba(255, 69, 69, 0.36)) drop-shadow(1.5px 0.5px 6px rgba(23, 59, 115, 0.38))",
      vignetteColor: "#090607",
      groundGlow: "rgba(153, 27, 27, 0.34)",
      borderColor: "rgba(220, 38, 38, 0.38)",
      descriptionColor: "#EAE1DA",
      abilityColor: "#F2EEE4",
    },

    effects: {
      effectComponent: "cyclops-optic",
      environment: "/images/characters/cyclops/background.webp",
      position: "69%",
      scale: 1.14,
      aspectRatio: "640 / 1600",
      intensity: 1,
      singleWord: true,
      singleWordSize: "1.1em",
      envOpacity: 0.48,
      envMask:
        "linear-gradient(90deg, rgba(0,0,0,0.06) 0%, rgba(0,0,0,0.3) 32%, rgba(0,0,0,0.88) 56%, black 76%)",
      wordTop: "18%",
      wordLeft: "8%",
      wordSize: "20vw",
    },
  },
  {
    id: "magneto",
    name: "Magneto",
    displayWord: "MAGNETO",
    realName: "Erik Lehnsherr",
    actor: "Ian McKellen",
    faction: "Mutants",
    title: "The Master of Magnetism",

    description:
      "A powerful mutant capable of manipulating magnetic fields, Erik Lehnsherr commands metal with extraordinary precision and devastating force. Driven by his experiences and unwavering determination to protect mutantkind, Magneto stands as one of the most formidable and complex figures in mutant history.",

    abilities: [
      "Magnetic field manipulation",
      "Metal manipulation",
      "Electromagnetic shielding",
      "Magnetic levitation",
      "Large-scale environmental manipulation",
      "Strategic leadership",
    ],

    images: {
      render: magnetoRender,
      profile: "/images/characters/magneto/profile.webp",
      background: "/images/characters/magneto/background.webp",
    },

    theme: {
      primary: "#A855F7",
      secondary: "#C6AC7C",
      background: "#10090F",
      glow: "#581C87",
      metalGradient:
        "linear-gradient(180deg, #F2EEE4 4%, #D6D3D1 34%, #A61B46 72%, #350D20 100%)",
      wordmarkColor: "#A855F7",
      diamondColor: "#A855F7",
      rimDropShadow:
        "drop-shadow(-1.5px -0.5px 4px rgba(168, 85, 247, 0.36)) drop-shadow(1.5px 0.5px 6px rgba(166, 27, 70, 0.38))",
      vignetteColor: "#10090F",
      groundGlow: "rgba(88, 28, 135, 0.34)",
      borderColor: "rgba(168, 85, 247, 0.34)",
      descriptionColor: "#E6DCE6",
      abilityColor: "#F2EEE4",
    },

    effects: {
      effectComponent: "magneto-magnetic",
      environment: "/images/characters/magneto/background.webp",
      position: "69%",
      scale: 1.05,
      aspectRatio: "848 / 1248",
      intensity: 1,
      singleWord: true,
      singleWordSize: "1.06em",
      envOpacity: 0.48,
      envMask:
        "linear-gradient(90deg, rgba(0,0,0,0.06) 0%, rgba(0,0,0,0.28) 32%, rgba(0,0,0,0.86) 56%, black 76%)",
      wordTop: "18%",
      wordLeft: "8%",
      wordSize: "20vw",
    },
  },
  {
    id: "professor-x",
    name: "Professor X",
    displayWord: "XAVIER",
    realName: "Charles Xavier",
    actor: "Patrick Stewart",
    faction: "X-Men",
    title: "The World's Greatest Telepath",

    description:
      "One of the most powerful telepaths in existence, Charles Xavier possesses the extraordinary ability to connect with, influence and understand the minds of others. As the founder of the X-Men, he dedicates his life to protecting mutantkind and pursuing peaceful coexistence between humans and mutants.",

    abilities: [
      "Telepathy",
      "Mind reading",
      "Psychic communication",
      "Mental manipulation",
      "Astral projection",
      "Psychic shielding",
      "Mutant detection through Cerebro",
    ],

    images: {
      render: xavierRender,
      profile: "/images/characters/professor-xavier/profile.webp",
      background: "/images/characters/professor-xavier/background.webp",
    },

    theme: {
      primary: "#38BDF8",
      secondary: "#C6AC7C",
      background: "#050A12",
      glow: "#183B56",
      prefixGradient:
        "linear-gradient(180deg, #E0F2FE 6%, #A5F3FC 52%, #38BDF8 100%)",
      metalGradient:
        "linear-gradient(180deg, #E0F2FE 0%, #A5F3FC 36%, #38BDF8 74%, #2563EB 100%)",
      wordmarkColor: "#38BDF8",
      diamondColor: "#38BDF8",
      rimDropShadow:
        "drop-shadow(-1.5px -0.5px 4px rgba(165, 243, 252, 0.34)) drop-shadow(1.5px 0.5px 5px rgba(37, 99, 235, 0.32))",
      vignetteColor: "#050A12",
      groundGlow: "rgba(56, 189, 248, 0.18)",
      borderColor: "rgba(56, 189, 248, 0.3)",
      descriptionColor: "#DCEAF5",
      abilityColor: "#E0F2FE",
    },

    effects: {
      effectComponent: "professor-x-cerebro",
      environment: "/images/characters/professor-xavier/background.webp",
      position: "69%",
      scale: 1.03,
      aspectRatio: "828 / 1283",
      intensity: 1,
      prefixDistressed: true,
      lastLineScale: "1.65em",
      envOpacity: 0.44,
      envMask:
        "linear-gradient(90deg, rgba(0,0,0,0.06) 0%, rgba(0,0,0,0.28) 32%, rgba(0,0,0,0.86) 56%, black 76%)",
      wordTop: "18%",
      wordLeft: "8%",
      wordSize: "20vw",
    },
  },
  {
    id: "gambit",
    name: "Gambit",
    displayWord: "GAMBIT",
    realName: "Remy LeBeau",
    actor: "Channing Tatum",
    faction: "X-Men",
    title: "The Ragin' Cajun",

    description:
      "A charismatic mutant with the extraordinary ability to convert potential energy into explosive kinetic energy, Remy LeBeau combines remarkable agility, precision and combat expertise with his signature charged playing cards. Beneath his effortless charm lies a resourceful fighter whose unpredictable tactics make him a formidable member of the X-Men.",

    abilities: [
      "Kinetic energy manipulation",
      "Explosive object charging",
      "Enhanced agility",
      "Acrobatics",
      "Expert bo staff combat",
      "Precision card throwing",
      "Master thievery",
    ],

    images: {
      render: gambitRender,
      profile: "/images/characters/gambit/profile.webp",
      background: "/images/characters/gambit/background.webp",
    },

    theme: {
      primary: "#DB2777",
      secondary: "#C6AC7C",
      background: "#09060D",
      glow: "#581C87",
      metalGradient:
        "linear-gradient(180deg, #F5EEF1 0%, #E7D5DD 38%, #C05A8B 74%, #6D1844 100%)",
      wordmarkColor: "#A855F7",
      diamondColor: "#F472B6",
      rimDropShadow:
        "brightness(1.04) contrast(1.04) drop-shadow(-1px -0.5px 2px rgba(244, 114, 182, 0.22)) drop-shadow(1px 0.5px 3px rgba(88, 28, 135, 0.24))",
      vignetteColor: "#09060D",
      groundGlow: "rgba(190, 24, 93, 0.24)",
      borderColor: "rgba(244, 114, 182, 0.28)",
      descriptionColor: "#EAE0EA",
      abilityColor: "#FFF1F7",
    },

    effects: {
      effectComponent: "gambit-kinetic",
      environment: "/images/characters/gambit/background.webp",
      position: "66%",
      scale: 1.04,
      aspectRatio: "828 / 1527",
      intensity: 1,
      singleWord: true,
      singleWordSize: "1.1em",
      envOpacity: 0.42,
      envMask:
        "linear-gradient(90deg, rgba(0,0,0,0.05) 0%, rgba(0,0,0,0.22) 34%, rgba(0,0,0,0.82) 56%, black 76%)",
      wordTop: "18%",
      wordLeft: "8%",
      wordSize: "20vw",
    },
  },
  {
    id: "nightcrawler",
    name: "Nightcrawler",
    displayWord: "NIGHTCRAWLER",
    realName: "Kurt Wagner",
    actor: "Alan Cumming",
    faction: "X-Men",
    title: "The Phantom of the Shadows",

    description:
      "A remarkably agile mutant capable of teleporting across space, Kurt Wagner moves through an alternate dimension to disappear and reappear almost instantaneously. Despite his demonic appearance, Nightcrawler possesses a compassionate nature, unwavering faith and a deep commitment to protecting others.",

    abilities: [
      "Teleportation",
      "Enhanced agility",
      "Acrobatics",
      "Wall crawling",
      "Prehensile tail",
      "Night vision",
      "Shadow concealment",
      "Skilled swordsmanship",
    ],

    images: {
      render: nightcrawlerRender,
      profile: "/images/characters/nightcrawler/profile.webp",
      background: "/images/characters/nightcrawler/background.webp",
    },

    theme: {
      primary: "#818CF8",
      secondary: "#C6AC7C",
      background: "#04050B",
      glow: "#25234D",
      prefixGradient:
        "linear-gradient(180deg, #F2EEE4 8%, #CBD5E1 58%, #64748B 92%, #25234D 100%)",
      metalGradient:
        "linear-gradient(180deg, #F2EEE4 0%, #CBD5E1 46%, #818CF8 78%, #25234D 100%)",
      wordmarkColor: "#475569",
      diamondColor: "#818CF8",
      rimDropShadow:
        "brightness(1.18) contrast(1.04) saturate(1.04) drop-shadow(0 -1px 2px rgba(203, 213, 225, 0.16))",
      vignetteColor: "#04050B",
      groundGlow: "rgba(37, 35, 77, 0.28)",
      borderColor: "rgba(203, 213, 225, 0.24)",
      descriptionColor: "#E2E6F5",
      abilityColor: "#F2EEE4",
    },

    effects: {
      effectComponent: "nightcrawler-shadows",
      environment: "/images/characters/nightcrawler/background.webp",
      position: "69%",
      scale: 1.04,
      aspectRatio: "899 / 1083",
      intensity: 1,
      headingPrefix: "NIGHT",
      headingEmphasis: "CRAWLER",
      prefixDistressed: true,
      shadowDisplacement: true,
      lastLineScale: "1.08em",
      envOpacity: 0.56,
      envMask:
        "linear-gradient(90deg, rgba(0,0,0,0.08) 0%, rgba(0,0,0,0.34) 32%, rgba(0,0,0,0.88) 56%, black 76%)",
      wordTop: "22%",
      wordLeft: "5%",
      wordSize: "14.5vw",
    },
  },
  {
    id: "beast",
    name: "Beast",
    displayWord: "BEAST",
    realName: "Dr. Henry McCoy",
    actor: "Kelsey Grammer",
    faction: "X-Men",
    title: "The Brilliant Beast",

    description:
      "A brilliant scientist and exceptionally powerful mutant, Henry McCoy possesses extraordinary strength, agility and heightened senses. Beneath his formidable blue-furred appearance lies a remarkable intellect, combining scientific innovation, compassion and unwavering dedication to mutantkind.",

    abilities: [
      "Superhuman strength",
      "Enhanced agility",
      "Heightened senses",
      "Acrobatics",
      "Enhanced durability",
      "Scientific genius",
      "Advanced biochemical expertise",
    ],

    images: {
      render: beastRender,
      profile: "/images/characters/beast/profile.webp",
      background: "/images/characters/beast/background.webp",
    },

    theme: {
      primary: "#0D9488",
      secondary: "#C6AC7C",
      background: "#060B10",
      glow: "#0C2435",
      metalGradient:
        "linear-gradient(180deg, #F2EEE4 0%, #CBD5E1 46%, #0D9488 78%, #0C2435 100%)",
      wordmarkColor: "#0D9488",
      diamondColor: "#FBBF24",
      rimDropShadow:
        "contrast(1.04) drop-shadow(-1.5px -0.5px 3px rgba(103, 232, 249, 0.24)) drop-shadow(1.5px 0.5px 4px rgba(217, 119, 6, 0.16))",
      vignetteColor: "#060B10",
      groundGlow: "rgba(13, 148, 136, 0.24)",
      borderColor: "rgba(13, 148, 136, 0.34)",
      descriptionColor: "#DCE6EE",
      abilityColor: "#F2EEE4",
    },

    effects: {
      effectComponent: "beast-genome",
      environment: "/images/characters/beast/background.webp",
      position: "68%",
      scale: 0.96,
      aspectRatio: "922 / 866",
      intensity: 1,
      singleWord: true,
      singleWordSize: "1.34em",
      envOpacity: 0.44,
      envMask:
        "linear-gradient(90deg, rgba(0,0,0,0.06) 0%, rgba(0,0,0,0.22) 34%, rgba(0,0,0,0.78) 58%, black 78%)",
      wordTop: "18%",
      wordLeft: "8%",
      wordSize: "24vw",
    },
  },
  {
    id: "mystique",
    name: "Mystique",
    displayWord: "MYSTIQUE",
    realName: "Raven Darkhölme",
    actor: "Rebecca Romijn",
    faction: "Brotherhood of Mutants",
    title: "The Master of Deception",

    description:
      "A highly skilled mutant capable of transforming her physical appearance, Raven Darkhölme can assume countless identities with remarkable precision. Combining her shapeshifting abilities with exceptional combat skills, espionage and manipulation, Mystique is one of mutantkind's most unpredictable and elusive figures.",

    abilities: [
      "Shapeshifting",
      "Voice mimicry",
      "Enhanced agility",
      "Accelerated healing",
      "Espionage",
      "Martial arts",
      "Infiltration",
    ],

    images: {
      render: mystiqueRender,
      profile: "/images/characters/mystique/profile.webp",
      background: "/images/characters/mystique/background.webp",
    },

    theme: {
      primary: "#2563EB",
      secondary: "#C6AC7C",
      background: "#05070C",
      glow: "#101B35",
      metalGradient:
        "linear-gradient(180deg, #F2EEE4 0%, #CBD5E1 46%, #2563EB 80%, #101B35 100%)",
      wordmarkColor: "#7DD3FC",
      diamondColor: "#B91C1C",
      rimDropShadow:
        "brightness(1.1) contrast(1.04) drop-shadow(-1.5px -0.5px 3px rgba(203, 213, 225, 0.24)) drop-shadow(1.5px 0.5px 4px rgba(185, 28, 28, 0.16))",
      vignetteColor: "#05070C",
      groundGlow: "rgba(18, 62, 128, 0.26)",
      borderColor: "rgba(203, 213, 225, 0.26)",
      descriptionColor: "#DEE5F0",
      abilityColor: "#F2EEE4",
    },

    effects: {
      effectComponent: "mystique-mirrors",
      environment: "/images/characters/mystique/background.webp",
      position: "74%",
      scale: 1.04,
      aspectRatio: "572 / 1215",
      intensity: 1,
      singleWord: true,
      singleWordSize: "1.08em",
      envOpacity: 0.42,
      envMask:
        "linear-gradient(90deg, rgba(0,0,0,0.06) 0%, rgba(0,0,0,0.22) 34%, rgba(0,0,0,0.78) 58%, black 78%)",
      wordTop: "19%",
      wordLeft: "7%",
      wordSize: "20vw",
    },
  },
  {
    id: "winter-soldier",
    name: "Winter Soldier",
    displayWord: "SOLDIER",
    realName: "James Buchanan Barnes",
    actor: "Sebastian Stan",
    faction: "New Avengers",
    title: "The Ghost of the Past",

    description:
      "Once transformed into HYDRA's deadliest assassin, Bucky Barnes now fights to reclaim the identity that was stolen from him. Armed with enhanced physical abilities, a vibranium prosthetic arm and decades of combat experience, he carries the weight of his past while choosing his own future.",

    abilities: [
      "Enhanced Strength",
      "Vibranium Arm",
      "Expert Marksmanship",
      "Master Combatant",
      "Tactical Espionage",
    ],

    images: {
      render: winterSoldierRender,
      profile: "/images/characters/winter-soldier/profile.webp",
      background: "/images/characters/winter-soldier/background.webp",
    },

    theme: {
      primary: "#A8ADB4",
      secondary: "#C6AC7C",
      background: "#080A0C",
      glow: "#20252B",
      prefixGradient:
        "linear-gradient(180deg, #F2EEE4 8%, #A8ADB4 56%, #4B5563 100%)",
      metalGradient:
        "linear-gradient(180deg, #F2EEE4 0%, #A8ADB4 36%, #4B5563 72%, #20252B 100%)",
      wordmarkColor: "#A8ADB4",
      diamondColor: "#B91C1C",
      rimDropShadow:
        "brightness(1.06) contrast(1.04) drop-shadow(-1.5px -0.5px 3px rgba(168, 173, 180, 0.22)) drop-shadow(1.5px 0.5px 4px rgba(185, 28, 28, 0.16))",
      vignetteColor: "#080A0C",
      groundGlow: "rgba(32, 37, 43, 0.34)",
      borderColor: "rgba(168, 173, 180, 0.28)",
      descriptionColor: "#DCE0E5",
      abilityColor: "#F2EEE4",
    },

    effects: {
      effectComponent: "winter-soldier-hydra",
      environment: "/images/characters/winter-soldier/background.webp",
      position: "69%",
      scale: 1.06,
      aspectRatio: "684 / 1797",
      intensity: 1,
      prefixDistressed: true,
      lastLineScale: "1.14em",
      envOpacity: 0.42,
      envMask:
        "linear-gradient(90deg, rgba(0,0,0,0.06) 0%, rgba(0,0,0,0.2) 34%, rgba(0,0,0,0.78) 58%, black 78%)",
      wordTop: "18%",
      wordLeft: "8%",
      wordSize: "21vw",
    },
  },
  {
    id: "yelena-belova",
    name: "Yelena Belova",
    displayWord: "WIDOW",
    realName: "Yelena Belova",
    actor: "Florence Pugh",
    faction: "New Avengers",
    title: "The Deadliest Widow",

    description:
      "Trained within the Red Room to become an exceptionally skilled assassin, Yelena Belova broke free from the system that controlled her. Armed with exceptional combat abilities, tactical intelligence and an uncompromising determination, she now defines her own purpose beyond the legacy of the Black Widow.",

    abilities: [
      "Master Assassin",
      "Expert Martial Artist",
      "Espionage",
      "Expert Marksmanship",
      "Tactical Weaponry",
    ],

    images: {
      render: yelenaRender,
      profile: "/images/characters/yelena/profile.webp",
      background: "/images/characters/yelena/background.webp",
    },

    theme: {
      primary: "#70845A",
      secondary: "#C6AC7C",
      background: "#080C09",
      glow: "#18231B",
      prefixGradient:
        "linear-gradient(180deg, #F2EEE4 8%, #B5C2A0 56%, #70845A 100%)",
      metalGradient:
        "linear-gradient(180deg, #B5C2A0 0%, #70845A 46%, #354A32 82%, #18231B 100%)",
      wordmarkColor: "#70845A",
      diamondColor: "#991B1B",
      rimDropShadow:
        "brightness(1.06) contrast(1.04) drop-shadow(-1.5px -0.5px 3px rgba(181, 194, 160, 0.22)) drop-shadow(1.5px 0.5px 4px rgba(53, 74, 50, 0.28))",
      vignetteColor: "#080C09",
      groundGlow: "rgba(53, 74, 50, 0.28)",
      borderColor: "rgba(112, 132, 90, 0.34)",
      descriptionColor: "#DEE3D8",
      abilityColor: "#F2EEE4",
    },

    effects: {
      effectComponent: "yelena-widow",
      environment: "/images/characters/yelena/background.webp",
      position: "69%",
      scale: 1.04,
      aspectRatio: "669 / 1182",
      intensity: 1,
      eyebrowOverride: "025 / New Avengers",
      displayAlias: "The Deadliest Widow",
      prefixDistressed: true,
      lastLineScale: "1.14em",
      envOpacity: 0.42,
      envMask:
        "linear-gradient(90deg, rgba(0,0,0,0.06) 0%, rgba(0,0,0,0.22) 34%, rgba(0,0,0,0.78) 58%, black 78%)",
      wordTop: "18%",
      wordLeft: "8%",
      wordSize: "24vw",
    },
  },
  {
    id: "red-guardian",
    name: "Red Guardian",
    displayWord: "GUARDIAN",
    realName: "Alexei Shostakov",
    actor: "David Harbour",
    faction: "New Avengers",
    title: "The Soviet Legend",

    description:
      "Once celebrated as the Soviet Union's answer to Captain America, Alexei Shostakov carries the strength of a super soldier and the pride of a forgotten era. Beneath his imposing armour and larger-than-life personality lies a man determined to reclaim his purpose and prove that his greatest days are not behind him.",

    abilities: [
      "Superhuman Strength",
      "Enhanced Durability",
      "Enhanced Stamina",
      "Expert Combatant",
      "Shield Mastery",
    ],

    images: {
      render: redGuardianRender,
      profile: "/images/characters/red-guardian/profile.webp",
      background: "/images/characters/red-guardian/background.webp",
    },

    theme: {
      primary: "#B91C1C",
      secondary: "#D4AF37",
      background: "#100909",
      glow: "#350D0D",
      prefixGradient:
        "linear-gradient(180deg, #F2EEE4 8%, #D6C8AE 64%, #797570 100%)",
      metalGradient:
        "linear-gradient(180deg, #D4AF37 0%, #B91C1C 34%, #7F1D1D 76%, #350D0D 100%)",
      wordmarkColor: "#B91C1C",
      diamondColor: "#D4AF37",
      rimDropShadow:
        "brightness(1.06) contrast(1.04) drop-shadow(-1.5px -0.5px 3px rgba(212, 175, 55, 0.2)) drop-shadow(1.5px 0.5px 4px rgba(185, 28, 28, 0.24))",
      vignetteColor: "#100909",
      groundGlow: "rgba(127, 29, 29, 0.28)",
      borderColor: "rgba(212, 175, 55, 0.3)",
      descriptionColor: "#E6DFD3",
      abilityColor: "#F2EEE4",
    },

    effects: {
      effectComponent: "red-guardian-star",
      environment: "/images/characters/red-guardian/background.webp",
      position: "69%",
      scale: 1.05,
      aspectRatio: "776 / 1600",
      intensity: 1,
      eyebrowOverride: "026 / New Avengers",
      prefixDistressed: true,
      lastLineScale: "1.06em",
      envOpacity: 0.42,
      envMask:
        "linear-gradient(90deg, rgba(0,0,0,0.06) 0%, rgba(0,0,0,0.22) 34%, rgba(0,0,0,0.78) 58%, black 78%)",
      wordTop: "18%",
      wordLeft: "7%",
      wordSize: "19vw",
    },
  },
  {
    id: "us-agent",
    name: "U.S. Agent",
    displayWord: "AGENT",
    realName: "John Walker",
    actor: "Wyatt Russell",
    faction: "New Avengers",
    title: "The Fallen Patriot",

    description:
      "Once chosen to carry the mantle of Captain America, John Walker struggled under the weight of expectations, personal loss and impossible responsibilities. Enhanced by the Super Soldier Serum, he now operates as U.S. Agent, navigating the uncertain boundaries between duty, justice and redemption.",

    abilities: [
      "Superhuman Strength",
      "Enhanced Durability",
      "Enhanced Reflexes",
      "Expert Combatant",
      "Shield Mastery",
    ],

    images: {
      render: usAgentRender,
      profile: "/images/characters/us-agent/profile.webp",
      background: "/images/characters/us-agent/background.webp",
    },

    theme: {
      primary: "#626A75",
      secondary: "#C6AC7C",
      background: "#08090C",
      glow: "#181F2B",
      prefixGradient:
        "linear-gradient(180deg, #F2EEE4 8%, #B8B5AC 62%, #626A75 100%)",
      metalGradient:
        "linear-gradient(180deg, #B8B5AC 0%, #626A75 42%, #343B46 78%, #181F2B 100%)",
      wordmarkColor: "#626A75",
      diamondColor: "#A52A32",
      rimDropShadow:
        "brightness(1.06) contrast(1.04) drop-shadow(-1.5px -0.5px 3px rgba(184, 181, 172, 0.2)) drop-shadow(1.5px 0.5px 4px rgba(112, 28, 36, 0.22))",
      vignetteColor: "#08090C",
      groundGlow: "rgba(24, 31, 43, 0.34)",
      borderColor: "rgba(98, 106, 117, 0.36)",
      descriptionColor: "#DDDCD7",
      abilityColor: "#F2EEE4",
    },

    effects: {
      effectComponent: "us-agent-shield",
      environment: "/images/characters/us-agent/background.webp",
      position: "69%",
      scale: 1.05,
      aspectRatio: "738 / 1600",
      intensity: 1,
      eyebrowOverride: "027 / New Avengers",
      prefixDistressed: true,
      lastLineScale: "1.18em",
      envOpacity: 0.44,
      envMask:
        "linear-gradient(90deg, rgba(0,0,0,0.06) 0%, rgba(0,0,0,0.24) 34%, rgba(0,0,0,0.78) 58%, black 78%)",
      wordTop: "18%",
      wordLeft: "8%",
      wordSize: "24vw",
    },
  },
  {
    id: "ghost",
    name: "Ghost",
    displayWord: "GHOST",
    realName: "Ava Starr",
    actor: "Hannah John-Kamen",
    faction: "New Avengers",
    title: "The Quantum Phantom",

    description:
      "Following a quantum accident that destabilized her molecular structure, Ava Starr gained the ability to phase through physical matter. Once forced to use her condition as a weapon, she now navigates the uncertain boundary between survival, freedom and control over her own existence.",

    abilities: [
      "Molecular Phasing",
      "Intangibility",
      "Invisibility",
      "Expert Combatant",
      "Espionage",
    ],

    images: {
      render: ghostRender,
      profile: "/images/characters/ghost/profile.webp",
      background: "/images/characters/ghost/background.webp",
    },

    theme: {
      primary: "#A5F3FC",
      secondary: "#C6AC7C",
      background: "#05080D",
      glow: "#263442",
      prefixGradient:
        "linear-gradient(180deg, #E2E8F0 8%, #94A3B8 60%, #64748B 100%)",
      metalGradient:
        "linear-gradient(180deg, #E2E8F0 0%, #94A3B8 44%, #64748B 76%, #263442 100%)",
      wordmarkColor: "#64748B",
      diamondColor: "#A5F3FC",
      rimDropShadow:
        "brightness(1.04) contrast(1.04) drop-shadow(-1.5px -0.5px 4px rgba(165, 243, 252, 0.24)) drop-shadow(1.5px 0.5px 4px rgba(226, 232, 240, 0.16))",
      vignetteColor: "#05080D",
      groundGlow: "rgba(38, 52, 66, 0.36)",
      borderColor: "rgba(148, 163, 184, 0.32)",
      descriptionColor: "#CBD5E1",
      abilityColor: "#E2E8F0",
    },

    effects: {
      effectComponent: "ghost-phase",
      environment: "/images/characters/ghost/background.webp",
      position: "69%",
      scale: 1.04,
      aspectRatio: "736 / 1308",
      intensity: 1,
      singleWord: true,
      phaseShift: true,
      eyebrowOverride: "028 / New Avengers",
      envOpacity: 0.72,
      envMask:
        "linear-gradient(90deg, rgba(0,0,0,0.08) 0%, rgba(0,0,0,0.28) 32%, rgba(0,0,0,0.84) 56%, black 76%)",
      wordTop: "17%",
      wordLeft: "11%",
      wordSize: "26vw",
    },
  },
];
