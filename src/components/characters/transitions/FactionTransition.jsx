"use client";

import NewAvengersTransition from "./NewAvengersTransition";

export default function FactionTransition({
  config,
  isPreview = false,
  onComplete,
  onSkip,
}) {
  if (!config) return null;

  if (config.id === "operation-new-dawn") {
    return (
      <NewAvengersTransition
        config={config}
        isPreview={isPreview}
        onComplete={onComplete}
        onSkip={onSkip}
      />
    );
  }

  return null;
}
