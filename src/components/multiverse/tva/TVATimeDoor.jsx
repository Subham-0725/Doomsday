"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import gsap from "gsap";
import { TIME_DOOR_VERT, TIME_DOOR_FRAG } from "./materials/TimeDoorMaterial";
import styles from "./TVA.module.css";

function TimeDoorQuad({ doorStateRef, arrivalImage, reducedMotion }) {
  const { size } = useThree();
  const meshRef = useRef(null);
  const texRef = useRef(null);

  const { geo, mat } = useMemo(() => {
    const g = new THREE.PlaneGeometry(2, 2);
    const m = new THREE.ShaderMaterial({
      vertexShader: TIME_DOOR_VERT,
      fragmentShader: TIME_DOOR_FRAG,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uOpenAmount: { value: 0 },
        uEdgeIntensity: { value: 1 },
        uSurfaceOpacity: { value: 0 },
        uDistortionStrength: { value: 0.012 },
        uScanIntensity: { value: 0.8 },
        uAspectRatio: { value: 16 / 9 },
        uDoorOpacity: { value: 0 },
        uColorPrimary: { value: new THREE.Color("#D58C32") },
        uColorHighlight: { value: new THREE.Color("#FFCC76") },
        uArrivalTexture: { value: null },
        uHasTexture: { value: 0 },
      },
    });
    return { geo: g, mat: m };
  }, []);

  useEffect(() => {
    const loader = new THREE.TextureLoader();
    let active = true;
    loader.load(arrivalImage, (tex) => {
      if (!active) {
        tex.dispose();
        return;
      }
      tex.colorSpace = THREE.SRGBColorSpace;
      texRef.current = tex;
      if (meshRef.current?.material?.uniforms) {
        meshRef.current.material.uniforms.uArrivalTexture.value = tex;
        meshRef.current.material.uniforms.uHasTexture.value = 1;
      }
    });

    return () => {
      active = false;
      texRef.current?.dispose();
      geo.dispose();
      mat.dispose();
    };
  }, [arrivalImage, geo, mat]);

  useFrame(({ clock }) => {
    const mesh = meshRef.current;
    const s = doorStateRef.current;
    if (!mesh?.material?.uniforms || !s) return;
    const u = mesh.material.uniforms;
    u.uTime.value = reducedMotion ? 0 : clock.getElapsedTime();
    u.uAspectRatio.value = size.width / Math.max(size.height, 1);
    u.uOpenAmount.value = s.openAmount;
    u.uEdgeIntensity.value = s.edgeIntensity;
    u.uSurfaceOpacity.value = s.surfaceOpacity;
    u.uDistortionStrength.value = s.distortion;
    u.uScanIntensity.value = s.scan;
    u.uDoorOpacity.value = s.doorOpacity;
  });

  return <mesh ref={meshRef} geometry={geo} material={mat} frustumCulled={false} />;
}

const ARRIVAL_CAPTIONS = {
  intro: "ESTABLISHING TEMPORAL JURISDICTION",
  activate: "TIME DOOR ACTIVATED",
  cross: "CROSSING THRESHOLD",
  corridor: "ARRIVAL OUTSIDE TIME",
  chamber: "ENTERING CONTROL CHAMBER",
};

// Mount-on-demand TVA Time Door arrival overlay (unmounts automatically on complete).
export default function TVATimeDoor({
  arrivalImage,
  environmentImage,
  reducedMotion = false,
  webglOk = true,
  onComplete,
}) {
  const rootRef = useRef(null);
  const doneRef = useRef(false);
  const tlRef = useRef(null);
  const [caption, setCaption] = useState(ARRIVAL_CAPTIONS.intro);
  const doorStateRef = useRef({
    openAmount: 0,
    edgeIntensity: 0.9,
    surfaceOpacity: 0,
    distortion: 0.012,
    scan: 0.75,
    doorOpacity: 0,
  });

  const finish = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    tlRef.current?.kill();
    onComplete?.();
  };

  useEffect(() => {
    doneRef.current = false;
    const el = rootRef.current;
    if (!el) return;

    if (reducedMotion || !webglOk) {
      const id = window.setTimeout(finish, 420);
      return () => window.clearTimeout(id);
    }

    const s = doorStateRef.current;
    s.openAmount = 0;
    s.edgeIntensity = 0.9;
    s.surfaceOpacity = 0;
    s.distortion = 0.014;
    s.scan = 0.85;
    s.doorOpacity = 0;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ onComplete: finish });
      tlRef.current = tl;

      tl.addLabel("tva-introduction", 0)
        .fromTo("[data-tva-bg]", { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "power2.out" }, 0)

        .addLabel("time-door-activation", 0.4)
        .call(() => setCaption(ARRIVAL_CAPTIONS.activate), null, "time-door-activation")
        .to(s, { doorOpacity: 1, duration: 0.25, ease: "power2.out" }, 0.4)
        .to(s, { openAmount: 0.72, duration: 0.75, ease: "power2.inOut" }, 0.52)
        .to(s, { surfaceOpacity: 0.92, distortion: 0.008, scan: 0.35, duration: 0.55, ease: "power3.out" }, 0.95)

        .addLabel("threshold-crossing", 1.8)
        .call(() => setCaption(ARRIVAL_CAPTIONS.cross), null, "threshold-crossing")
        .to(s, { openAmount: 1.0, distortion: 0.002, scan: 0.0, duration: 0.85, ease: "power2.in" }, 1.8)

        .addLabel("corridor-arrival", 2.55)
        .call(() => setCaption(ARRIVAL_CAPTIONS.corridor), null, "corridor-arrival")
        .fromTo(
          "[data-tva-corridor]",
          { opacity: 0, scale: 1.02 },
          { opacity: 1, scale: 1.12, duration: 2.25, ease: "sine.inOut" },
          2.55
        )
        .to(s, { doorOpacity: 0, duration: 0.45 }, 2.65)

        .addLabel("chamber-transition", 4.65)
        .call(() => setCaption(ARRIVAL_CAPTIONS.chamber), null, "chamber-transition")
        .fromTo(
          "[data-tva-amber-wash]",
          { opacity: 0 },
          { opacity: 0.86, duration: 0.55, ease: "power2.inOut" },
          4.65
        )
        .fromTo(
          "[data-tva-chamber-img]",
          { opacity: 0, scale: 1.04 },
          { opacity: 1, scale: 1.0, duration: 0.85, ease: "power2.out" },
          4.95
        )
        .to(
          "[data-tva-amber-wash]",
          { opacity: 0, duration: 0.65, ease: "power2.out" },
          5.3
        );
    }, el);

    return () => {
      tlRef.current?.kill();
      ctx.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reducedMotion, webglOk]);

  return (
    <div
      ref={rootRef}
      className={styles.arrivalOverlay}
      aria-live="polite"
      aria-label="Entering the Time Variance Authority"
    >
      <div className={styles.arrivalBackdrop} data-tva-bg />

      {/* Single lightweight WebGL portal surface (unmounts completely on arrival end) */}
      {webglOk && !reducedMotion && (
        <div className={styles.doorCanvasWrap}>
          <Canvas
            dpr={[1, 1.5]}
            gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
            camera={{ position: [0, 0, 1], fov: 45 }}
          >
            <TimeDoorQuad
              doorStateRef={doorStateRef}
              arrivalImage={arrivalImage}
              reducedMotion={reducedMotion}
            />
          </Canvas>
        </div>
      )}

      {/* Corridor approach image */}
      <div className={styles.arrivalMedia} data-tva-corridor>
        <Image
          src={arrivalImage}
          alt="TVA brutalist amber corridor"
          fill
          priority
          sizes="100vw"
          className={styles.arrivalImg}
        />
      </div>

      {/* Control chamber image revealed under doorway amber wash */}
      <div className={styles.arrivalMedia} data-tva-chamber-img>
        <Image
          src={environmentImage}
          alt="TVA Control Chamber"
          fill
          priority
          sizes="100vw"
          className={styles.arrivalImg}
        />
      </div>

      <div className={styles.amberWash} data-tva-amber-wash aria-hidden="true" />

      <div className={styles.arrivalBar}>
        <span className={styles.arrivalCaption}>{caption}</span>
        <button type="button" onClick={finish} className={`type-label ${styles.skipBtn}`}>
          Skip
        </button>
      </div>
    </div>
  );
}
