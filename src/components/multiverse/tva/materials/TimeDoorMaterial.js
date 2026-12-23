// Custom GLSL ShaderMaterial definition for the rectangular TVA amber Time Door.
// Features rounded-box SDF, cover-mapped arrival.webp membrane preview,
// bounded noise distortion, activation scanline, and 3-layer amber energy edge.

export const TIME_DOOR_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

export const TIME_DOOR_FRAG = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform float uTime;
  uniform float uOpenAmount;
  uniform float uEdgeIntensity;
  uniform float uSurfaceOpacity;
  uniform float uDistortionStrength;
  uniform float uScanIntensity;
  uniform float uAspectRatio;
  uniform float uDoorOpacity;
  uniform vec3 uColorPrimary;
  uniform vec3 uColorHighlight;
  uniform sampler2D uArrivalTexture;
  uniform float uHasTexture;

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

  float sdRoundedBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  vec2 coverUv(vec2 uv, float targetAspect, float texAspect) {
    vec2 s = uv - 0.5;
    if (targetAspect > texAspect) {
      s.y *= texAspect / targetAspect;
    } else {
      s.x *= targetAspect / texAspect;
    }
    return s + 0.5;
  }

  void main() {
    if (uDoorOpacity <= 0.002) discard;

    vec2 p = vUv - 0.5;
    p.x *= uAspectRatio;

    // Human-proportion vertical doorway that expands from a razor-thin amber line
    float halfH = mix(0.26, 0.56, smoothstep(0.0, 0.9, uOpenAmount));
    float halfW = mix(0.006, 0.24, smoothstep(0.08, 0.72, uOpenAmount));
    // During threshold crossing, expand wide to swallow viewport seamlessly
    float crossExpand = smoothstep(0.72, 1.0, uOpenAmount);
    halfW = mix(halfW, max(uAspectRatio * 0.72, 1.1), crossExpand);
    halfH = mix(halfH, 0.72, crossExpand);

    float d = sdRoundedBox(p, vec2(halfW, halfH), mix(0.018, 0.004, crossExpand));

    float interior = 1.0 - smoothstep(-0.008, 0.008, d);
    float innerEdge = exp(-abs(d) * 140.0);
    float mainEdge = exp(-abs(d) * 38.0);
    float outerGlow = exp(-max(d, 0.0) * 8.5);

    // Subtle membrane noise & bounded UV displacement
    float n1 = noise(vUv * 8.0 + vec2(0.0, uTime * 0.45)) - 0.5;
    float n2 = noise(vUv * 16.0 - vec2(uTime * 0.25, uTime * 0.2)) - 0.5;
    vec2 destUv = coverUv(vUv, uAspectRatio, 1672.0 / 941.0);
    destUv.x += n1 * uDistortionStrength;
    destUv.y += n2 * uDistortionStrength * 0.35;
    destUv = clamp(destUv, 0.002, 0.998);

    // Subtle analogue scan band moving down the portal during activation
    float scanPos = fract(uTime * 0.55);
    float scanBand = exp(-abs(vUv.y - (1.0 - scanPos)) * 28.0) * uScanIntensity;

    vec3 membrane = mix(vec3(0.06, 0.04, 0.02), uColorPrimary * 0.36, 0.45 + n1 * 0.4);
    if (uHasTexture > 0.5) {
      vec3 texCol = texture2D(uArrivalTexture, destUv).rgb;
      vec3 tinted = mix(texCol * vec3(1.12, 0.9, 0.66), texCol, crossExpand);
      membrane = mix(membrane, tinted, uSurfaceOpacity);
    }
    membrane += uColorHighlight * scanBand * 0.32;

    // Combine interior membrane with precise rectangular 3-layer amber border
    vec3 col = vec3(0.04, 0.03, 0.02) * outerGlow * 0.3;
    col += uColorPrimary * outerGlow * 0.42 * uEdgeIntensity;
    col = mix(col, membrane, interior);
    col += uColorPrimary * mainEdge * 0.95 * uEdgeIntensity;
    col += uColorHighlight * innerEdge * 1.25 * uEdgeIntensity;

    float alpha = clamp(
      interior * max(0.72, uSurfaceOpacity) +
      mainEdge * 0.88 * uEdgeIntensity +
      outerGlow * 0.38 * uEdgeIntensity +
      innerEdge * 0.95 * uEdgeIntensity,
      0.0,
      1.0
    ) * uDoorOpacity;

    gl_FragColor = vec4(col, alpha);
  }
`;
