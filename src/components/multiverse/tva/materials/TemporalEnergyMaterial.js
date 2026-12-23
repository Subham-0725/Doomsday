// Lean, high-craft GLSL Temporal Radiance energy shaders for the non-interactive Archive.
// Supports arc-length-consistent multi-frequency energy pulses, progressive uReveal formation,
// luminous advancing formation front, and soft Fresnel outer halo.

export const ARCHIVE_CORE_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    vUv = uv;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

export const ARCHIVE_CORE_FRAG = /* glsl */ `
  precision highp float;

  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  uniform float uTime;
  uniform float uReveal;
  uniform float uFlowSpeed;
  uniform float uEnergyIntensity;
  uniform float uSeed;
  uniform float uCurveLength;
  uniform float uFrontIntensity;
  uniform float uOpacity;
  uniform vec3 uCoreColor;
  uniform vec3 uEnergyColor;
  uniform vec3 uOuterColor;

  void main() {
    float p = vUv.x;
    float revealMask = 1.0 - smoothstep(uReveal - 0.018, uReveal + 0.012, p);
    if (revealMask <= 0.005 || uReveal <= 0.002) discard;

    // Arc-length consistent energy pulses travelling left -> right
    float dist = p * uCurveLength;
    float phase1 = dist * 2.1 - uTime * uFlowSpeed + uSeed;
    float phase2 = dist * 4.4 - uTime * uFlowSpeed * 0.65 + uSeed * 1.7;
    float pulse1 = pow(0.5 + 0.5 * sin(phase1), 4.5);
    float pulse2 = pow(0.5 + 0.5 * sin(phase2), 8.0);

    // Bright advancing energy front while revealing (fades away once fully formed)
    float front = exp(-abs(p - uReveal) * 32.0) * uFrontIntensity;

    float facing = abs(dot(normalize(vNormal), normalize(vViewDir)));
    float coreFalloff = pow(facing, 1.15);

    float energy = 0.64 + pulse1 * 0.28 + pulse2 * 0.14 + front * 1.35;
    vec3 col = mix(uOuterColor, uEnergyColor, clamp(coreFalloff * 0.85 + pulse1 * 0.25, 0.0, 1.0));
    col = mix(col, uCoreColor, clamp(pulse1 * 0.42 + front * 0.85, 0.0, 1.0));
    col *= energy * uEnergyIntensity;

    float alpha = clamp(revealMask * (0.72 + coreFalloff * 0.28 + front * 0.6), 0.0, 1.0) * uOpacity;
    gl_FragColor = vec4(col, alpha);
  }
`;

export const ARCHIVE_HALO_FRAG = /* glsl */ `
  precision highp float;

  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  uniform float uTime;
  uniform float uReveal;
  uniform float uFlowSpeed;
  uniform float uSeed;
  uniform float uCurveLength;
  uniform float uOpacity;
  uniform vec3 uEnergyColor;

  void main() {
    float p = vUv.x;
    float revealMask = 1.0 - smoothstep(uReveal - 0.02, uReveal + 0.015, p);
    if (revealMask <= 0.005 || uReveal <= 0.002) discard;

    float dist = p * uCurveLength;
    float pulse = pow(0.5 + 0.5 * sin(dist * 2.1 - uTime * uFlowSpeed + uSeed), 4.0);
    float facing = abs(dot(normalize(vNormal), normalize(vViewDir)));
    float falloff = pow(facing, 2.2);

    float alpha = revealMask * falloff * (0.14 + pulse * 0.14) * uOpacity;
    gl_FragColor = vec4(uEnergyColor * (1.0 + pulse * 0.5), alpha);
  }
`;

export const ARCHIVE_PARTICLE_VERT = /* glsl */ `
  attribute float aSize;
  uniform float uPixelRatio;

  void main() {
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * uPixelRatio * (18.0 / max(-mvPos.z, 1.0));
    gl_Position = projectionMatrix * mvPos;
  }
`;

export const ARCHIVE_PARTICLE_FRAG = /* glsl */ `
  precision highp float;

  uniform vec3 uColor;
  uniform float uOpacity;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    float alpha = (1.0 - smoothstep(0.06, 0.5, d)) * uOpacity;
    if (alpha <= 0.01) discard;
    gl_FragColor = vec4(uColor, alpha);
  }
`;
