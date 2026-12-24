// Custom GLSL shaders for Phase 6 — Yggdrasil: The Tree of Eternity.
// Eternal Emerald palette:
//   #030B08 Eternal Darkness | #0B2419 Cosmic Forest | #135C38 Deep Emerald
//   #24B86A Temporal Green   | #78F5A2 Living Timeline | #C4A35A Divine Gold | #E1FFCD Eternal Light

export const STRAND_VERT = /* glsl */ `
  attribute float aPathProgress;
  attribute float aPathDistance;
  attribute float aGrowthStart;
  attribute float aGrowthEnd;
  attribute float aEnergyPhase;
  attribute float aEnergySpeed;
  attribute float aColourVariation;
  attribute float aTipFade;

  varying float vPathProgress;
  varying float vPathDistance;
  varying float vGrowthStart;
  varying float vGrowthEnd;
  varying float vEnergyPhase;
  varying float vEnergySpeed;
  varying float vColourVar;
  varying float vTipFade;
  varying vec3 vNormalWorld;
  varying vec3 vViewDirWorld;

  void main() {
    vPathProgress = aPathProgress;
    vPathDistance = aPathDistance;
    vGrowthStart = aGrowthStart;
    vGrowthEnd = aGrowthEnd;
    vEnergyPhase = aEnergyPhase;
    vEnergySpeed = aEnergySpeed;
    vColourVar = aColourVariation;
    vTipFade = aTipFade;

    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vViewDirWorld = normalize(cameraPosition - worldPos.xyz);

    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const STRAND_FRAG = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform float uGrowthProgress;
  uniform float uEnergyIntensity;
  uniform float uFlowSpeed;
  uniform float uBaseOpacity;

  uniform vec3 uDeepEmerald;
  uniform vec3 uTemporalGreen;
  uniform vec3 uLivingTimeline;
  uniform vec3 uDivineGold;
  uniform vec3 uEternalLight;

  varying float vPathProgress;
  varying float vPathDistance;
  varying float vGrowthStart;
  varying float vGrowthEnd;
  varying float vEnergyPhase;
  varying float vEnergySpeed;
  varying float vColourVar;
  varying float vTipFade;
  varying vec3 vNormalWorld;
  varying vec3 vViewDirWorld;

  void main() {
    float span = max(vGrowthEnd - vGrowthStart, 0.001);
    float localGrowth = clamp((uGrowthProgress - vGrowthStart) / span, 0.0, 1.0);
    if (localGrowth <= 0.002) discard;

    // Smooth shader-controlled growth reveal along the strand
    float edgeSoft = 0.08;
    float reveal = 1.0 - smoothstep(localGrowth - edgeSoft, localGrowth + 0.005, vPathProgress);
    if (reveal <= 0.005) discard;

    // Restrained luminous growth front while strand is actively extending (fades once complete)
    float isGrowing = smoothstep(0.0, 0.08, localGrowth) * (1.0 - smoothstep(0.92, 1.0, localGrowth));
    float front = exp(-abs(vPathProgress - localGrowth) * 24.0) * isGrowing;

    // Continuous longitudinal energy pulses travelling roots -> trunk -> branches
    float p1 = pow(0.5 + 0.5 * sin(vPathDistance * 0.42 - uTime * (uFlowSpeed * vEnergySpeed) + vEnergyPhase), 6.0);
    float p2 = pow(0.5 + 0.5 * sin(vPathDistance * 0.16 - uTime * (uFlowSpeed * 0.65 * vEnergySpeed) - vEnergyPhase * 0.5), 4.0);
    float pulse = p1 * 0.72 + p2 * 0.35;

    // Subtle view-dependent luminous core so strands look like living energy, not flat tubes
    float ndv = abs(dot(normalize(vNormalWorld), normalize(vViewDirWorld)));
    float core = pow(ndv, 1.25);

    vec3 baseCol = mix(uDeepEmerald, uTemporalGreen, clamp(vColourVar * 0.85 + core * 0.25, 0.0, 1.0));
    vec3 col = mix(baseCol, uLivingTimeline, clamp(pulse * 0.78 + core * 0.28, 0.0, 1.0));

    // Restrained golden divine highlights on select high-variation pathways
    float goldMask = smoothstep(0.72, 0.98, vColourVar) * smoothstep(0.25, 0.85, pulse);
    col = mix(col, uDivineGold, goldMask * 0.48);

    // Pale-green eternal highlight on peak pulse & active growth tip
    col = mix(col, uEternalLight, clamp(front * 0.95 + pow(pulse, 2.2) * 0.38, 0.0, 1.0));

    // Fade roots & fine canopy endpoints gracefully into cosmic darkness
    float tipAlpha = mix(1.0, 1.0 - smoothstep(0.58, 1.0, vPathProgress), vTipFade);

    // Restrained central illumination so individual trunk & canopy strands stay sharply distinguishable
    float alpha = reveal * tipAlpha * uBaseOpacity * (0.36 + core * 0.44 + pulse * 0.3 + front * 0.55);
    col *= uEnergyIntensity * (0.64 + core * 0.38 + pulse * 0.85 + front * 1.45);

    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.94));
  }
`;

export const YGG_NEBULA_VERT = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const YGG_NEBULA_FRAG = /* glsl */ `
  precision highp float;

  varying vec3 vDir;
  uniform float uTime;
  uniform float uEmeraldShift;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(
        mix(hash(i), hash(i + vec3(1, 0, 0)), f.x),
        mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x),
        f.y
      ),
      mix(
        mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x),
        mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x),
        f.y
      ),
      f.z
    );
  }

  float fbm(vec3 p) {
    float v = 0.0;
    float a = 0.52;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = p * 2.04 + vec3(5.7, 9.1, 3.3);
      a *= 0.48;
    }
    return v;
  }

  void main() {
    vec3 p = vDir * 2.1 + vec3(0.0, uTime * 0.004, 0.0);
    float d = fbm(p);
    float d2 = fbm(p * 2.2 + vec3(d * 1.1));
    float mask = smoothstep(0.38, 0.92, d * 0.62 + d2 * 0.38);

    // Subtle vertical halo aligned behind the trunk
    float centralGlow = exp(-pow(vDir.x * 2.8, 2.0) - pow((vDir.y - 0.12) * 1.9, 2.0));

    vec3 dark = vec3(0.012, 0.043, 0.031);     // #030B08 Eternal Darkness
    vec3 forest = vec3(0.043, 0.141, 0.098);   // #0B2419 Cosmic Forest
    vec3 ashViolet = vec3(0.09, 0.075, 0.13);  // Residual faint Incursion twilight

    vec3 bgBase = mix(ashViolet * 0.55, dark, uEmeraldShift);
    vec3 col = mix(bgBase, forest, mask * 0.85 * uEmeraldShift);
    col += vec3(0.075, 0.36, 0.22) * centralGlow * 0.28 * uEmeraldShift;
    gl_FragColor = vec4(col, 1.0);
  }
`;

export const YGG_PARTICLE_VERT = /* glsl */ `
  attribute float aSize;
  attribute float aSeed;
  attribute float aGStart;

  uniform float uTime;
  uniform float uGrowthProgress;
  uniform float uPixelRatio;
  uniform float uOpacity;

  varying float vAlpha;
  varying float vTint;

  void main() {
    float vis = smoothstep(aGStart - 0.05, aGStart + 0.08, uGrowthProgress);
    vec3 pos = position;
    // Gentle eternal upward drift without altering structural growth
    pos.y += sin(uTime * 0.45 + aSeed) * 0.35;
    pos.x += cos(uTime * 0.32 + aSeed * 1.3) * 0.22;

    vTint = 0.5 + 0.5 * sin(aSeed * 2.7);
    vAlpha = vis * uOpacity * (0.45 + 0.55 * sin(uTime * 1.2 + aSeed));

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    float s = aSize * uPixelRatio * (48.0 / max(-mvPos.z, 1.0));
    gl_PointSize = clamp(s, 0.8, 7.5);
    gl_Position = projectionMatrix * mvPos;
  }
`;

export const YGG_PARTICLE_FRAG = /* glsl */ `
  precision highp float;
  varying float vAlpha;
  varying float vTint;

  void main() {
    if (vAlpha <= 0.01) discard;
    float d = length(gl_PointCoord - 0.5);
    float core = 1.0 - smoothstep(0.0, 0.22, d);
    float halo = 1.0 - smoothstep(0.08, 0.5, d);
    float shape = core * 0.85 + halo * 0.24;
    if (shape <= 0.01) discard;

    vec3 emerald = vec3(0.471, 0.961, 0.635); // #78F5A2
    vec3 gold = vec3(0.769, 0.639, 0.353);    // #C4A35A
    vec3 col = mix(emerald, gold, smoothstep(0.8, 1.0, vTint) * 0.55);
    gl_FragColor = vec4(col * 1.2, shape * vAlpha);
  }
`;

export const YGG_STAR_VERT = /* glsl */ `
  attribute float aSize;
  attribute vec3 aColor;
  uniform float uPixelRatio;
  varying vec3 vColor;

  void main() {
    vColor = aColor;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = clamp(aSize * uPixelRatio * (52.0 / max(-mvPos.z, 1.0)), 0.6, 5.0);
    gl_Position = projectionMatrix * mvPos;
  }
`;

export const YGG_STAR_FRAG = /* glsl */ `
  precision highp float;
  varying vec3 vColor;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = (1.0 - smoothstep(0.0, 0.22, d)) * 0.78 + (1.0 - smoothstep(0.1, 0.5, d)) * 0.16;
    if (a <= 0.01) discard;
    gl_FragColor = vec4(vColor, a);
  }
`;
