// Central configuration for cinematic faction chapter transitions.
// Do not rely solely on canonical faction affiliation strings.

export const FACTION_TRANSITIONS = [
  {
    id: "operation-new-dawn",
    sourceCharacterId: "mystique",
    destinationCharacterId: "winter-soldier",
    outgoingChapter: "X-Men",
    incomingChapter: "The New Avengers",
    sessionStorageKey: "faction-transition-xmen-new-avengers-seen",
    audioSrc: "/audio/faction/new-avengers/transition.mp3",
    audioDurationSec: 6.0,
    audioVolume: 0.7,
    assets: {
      outgoingEmblem: "/images/factions/x-men/emblem.webp",
      incomingEmblem: "/images/factions/new-avengers/emblem.webp",
    },
    // Refined timestamps measured from 50ms RMS scan of transition.mp3 (48kHz, stereo, 192kbps).
    syncPoints: {
      xmenFarewell: 0.0,
      xmenCrackSwell: 0.55,
      classifiedStart: 0.65,
      classifiedStamp: 1.2,
      emblemStart: 1.25,
      primaryEmblemImpact: 1.5, // -11.14 dB peak
      lockSustainA: 1.95,
      lockSustainB: 2.2,
      lockSustainC: 2.55,
      titleClimaxPrep: 2.85,
      secondaryTitleImpact: 3.1, // -13.93 dB climax region (3.00–3.30s)
      taglineReveal: 3.45,
      handoffStart: 4.5,
      end: 6.0,
    },
  },
];

export function getFactionTransitionById(id) {
  return FACTION_TRANSITIONS.find((item) => item.id === id) || null;
}

export function findFactionTransitionBetween(sourceId, destinationId) {
  return (
    FACTION_TRANSITIONS.find(
      (item) =>
        item.sourceCharacterId === sourceId &&
        item.destinationCharacterId === destinationId
    ) || null
  );
}
