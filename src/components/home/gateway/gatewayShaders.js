// Lightweight custom GLSL shaders for Beyond Our Reality — The Dimensional Breach.
// Zero raymarching; fast domain-warped 2D/3D procedural energy on low-cost geometry.

export const PORTAL_RING_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uBreach;
  uniform float uActivate;

  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vViewDirWorld;

  void main() {
    vUv = uv;
    float a = uv.x * 6.2831853;
    // Asymmetrical organic rupture displacement along toroidal breach
    float wave =
      sin(a * 3.0 + uTime * 0.9) * 0.14 +
      cos(a * 5.0 - uTime * 1.25) * 0.08 +
      sin(uv.y * 6.2831853 * 2.0 + a * 2.0 + uTime * 1.1) * 0.05;

    float radialAmp = (0.55 + uBreach * 0.65 + uActivate * 1.15);
    vec3 displaced = position + normal * (wave * radialAmp);

    vec4 worldPos = modelMatrix * vec4(displaced, 1.0);
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vViewDirWorld = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const PORTAL_RING_FRAG = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform float uOpacity;
  uniform float uActivate;

  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vViewDirWorld;

  void main() {
    if (uOpacity <= 0.01) discard;
    float ndv = abs(dot(normalize(vNormalWorld), normalize(vViewDirWorld)));
    float rim = pow(1.0 - ndv, 2.2);

    float flow = sin(vUv.x * 18.8495 - uTime * (1.8 + uActivate * 4.5) + sin(vUv.y * 12.566)) * 0.5 + 0.5;
    vec3 violet = vec3(0.475, 0.392, 0.773); // #7964C5
    vec3 emerald = vec3(0.196, 0.722, 0.647); // #32B8A5
    vec3 starlight = vec3(0.898, 0.906, 0.922); // #E5E7EB

    vec3 col = mix(violet, emerald, smoothstep(0.2, 0.85, flow));
    col = mix(col, starlight, pow(rim, 3.0) * (0.45 + uActivate * 0.55));
    col *= 0.85 + rim * 1.1 + flow * 0.55 + uActivate * 0.95;

    float alpha = clamp((0.28 + rim * 0.78 + flow * 0.25) * uOpacity, 0.0, 1.0);
    gl_FragColor = vec4(col, alpha);
  }
`;

export const PORTAL_CORE_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const PORTAL_CORE_FRAG = /* glsl */ `
  precision highp float;

  varying vec2 vUv;
  uniform float uTime;
  uniform float uOpacity;
  uniform float uActivate;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  void main() {
    if (uOpacity <= 0.01) discard;
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    if (r > 1.0) discard;

    float ang = atan(p.y, p.x);
    float swirl = ang + r * 3.8 - uTime * (0.65 + uActivate * 2.6);
    float n1 = noise(vec2(cos(swirl), sin(swirl)) * 2.2 + r * 2.4 - uTime * 0.2);
    float n2 = noise(p * 3.8 - vec2(0.0, uTime * 0.35));
    float energy = n1 * 0.62 + n2 * 0.38;

    float edgeBand = smoothstep(0.26, 0.88, r) * (1.0 - smoothstep(0.92, 1.0, r));
    float abyssMask = 1.0 - smoothstep(0.0, 0.42, r);

    vec3 voidCol = vec3(0.02, 0.024, 0.039);   // #05060A
    vec3 deepViolet = vec3(0.098, 0.078, 0.18);// #19142E
    vec3 violet = vec3(0.475, 0.392, 0.773);   // #7964C5
    vec3 emerald = vec3(0.196, 0.722, 0.647);  // #32B8A5
    vec3 starlight = vec3(0.898, 0.906, 0.922);// #E5E7EB

    vec3 swirlCol = mix(deepViolet, violet, smoothstep(0.25, 0.75, energy));
    swirlCol = mix(swirlCol, emerald, smoothstep(0.48, 0.92, energy) * (0.55 + uActivate * 0.45));
    swirlCol = mix(swirlCol, starlight, smoothstep(0.82, 1.0, energy) * edgeBand * 0.75);

    vec3 col = mix(swirlCol * (0.6 + edgeBand * 1.1 + uActivate * 0.8), voidCol, abyssMask * (1.0 - uActivate * 0.65));
    float alpha = (1.0 - smoothstep(0.84, 1.0, r)) * (0.78 + edgeBand * 0.22) * uOpacity;
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.96));
  }
`;

export const GATEWAY_PARTICLE_VERT = /* glsl */ `
  attribute float aAngle;
  attribute float aRadius;
  attribute float aDepth;
  attribute float aSize;
  attribute float aSeed;

  uniform float uTime;
  uniform float uBreach;
  uniform float uActivate;
  uniform float uPixelRatio;

  varying float vAlpha;
  varying float vTint;

  void main() {
    float spin = aAngle + uTime * (0.18 + uActivate * 1.45) * (0.5 + aSeed * 0.7);
    float rad = aRadius * (0.72 + uBreach * 0.48) * (1.0 + uActivate * 1.1);
    float z = aDepth + sin(uTime * 0.7 + aSeed * 12.0) * 0.35 + uActivate * 4.5;

    vec3 pos = vec3(cos(spin) * rad * 0.85, sin(spin) * rad * 1.18, z);
    vTint = fract(aSeed * 3.17);
    vAlpha = (0.35 + 0.65 * sin(uTime * 1.5 + aSeed * 9.0)) * (0.25 + uBreach * 0.75);

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = clamp(aSize * uPixelRatio * (38.0 / max(-mvPos.z, 1.0)), 0.8, 6.5);
    gl_Position = projectionMatrix * mvPos;
  }
`;

export const GATEWAY_PARTICLE_FRAG = /* glsl */ `
  precision highp float;
  varying float vAlpha;
  varying float vTint;

  void main() {
    if (vAlpha <= 0.01) discard;
    float d = length(gl_PointCoord - 0.5);
    float core = 1.0 - smoothstep(0.0, 0.22, d);
    float halo = 1.0 - smoothstep(0.1, 0.5, d);
    float shape = core * 0.85 + halo * 0.24;
    if (shape <= 0.01) discard;

    vec3 violet = vec3(0.475, 0.392, 0.773);
    vec3 emerald = vec3(0.196, 0.722, 0.647);
    vec3 col = mix(violet, emerald, vTint);
    gl_FragColor = vec4(col * 1.25, shape * vAlpha);
  }
`;
