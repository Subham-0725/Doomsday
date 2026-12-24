"use client";

import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { REALITIES } from "../data/realities";

// Projects live responsive 3D reality world positions to 2D screen coordinates (zero React re-renders).
export default function RealityLabelProjector({ active, nexusLayout, onProject }) {
  const { camera, size } = useThree();
  const projVec = useRef(new THREE.Vector3());

  useFrame(() => {
    if (!active || !onProject) return;

    const placements = nexusLayout?.placements;

    for (let i = 0; i < REALITIES.length; i++) {
      const r = REALITIES[i];
      const p = placements?.[r.id];
      const pos = p ? p.position : r.position;
      const offsetY = p
        ? p.labelOffsetY
        : -(r.kind === "void" ? 2.4 : r.radius + 0.55);

      // Project just BELOW each planet/void so labels naturally expand downward away from the header
      projVec.current.set(pos[0], pos[1] + offsetY, pos[2]);
      projVec.current.project(camera);

      const inView =
        projVec.current.z >= -1 &&
        projVec.current.z <= 1 &&
        projVec.current.x >= -1.08 &&
        projVec.current.x <= 1.08 &&
        projVec.current.y >= -1.08 &&
        projVec.current.y <= 1.08;

      const x = (projVec.current.x * 0.5 + 0.5) * size.width;
      const y = (-projVec.current.y * 0.5 + 0.5) * size.height;
      onProject(r.id, x, y, inView);
    }
  });

  return null;
}
