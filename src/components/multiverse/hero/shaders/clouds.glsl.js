// Domain-warped swirling cloud deck shader with latitudinal weather-band stretch.

export const cloudsVertexShader = /* glsl */ `
  varying vec3 vNormalWorld;
  varying vec3 vPosLocal;

  void main() {
    vPosLocal = normalize(position);
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const cloudsFragmentShader = /* glsl */ `
  precision highp float;

  uniform vec3 uSunDir;
  uniform vec3 uCloudTint;
  uniform float uSeed;
  uniform float uOpacity;
  uniform float uCoverage;
  uniform float uTime;

  varying vec3 vNormalWorld;
  varying vec3 vPosLocal;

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
        mix(hash(i + vec3(0, 0, 0)), hash(i + vec3(1, 0, 0)), f.x),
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
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p = p * 2.16 + vec3(4.2, 8.7, 3.3);
      a *= 0.47;
    }
    return v;
  }

  void main() {
    vec3 N = normalize(vNormalWorld);
    vec3 L = normalize(uSunDir);
    float ndl = dot(N, L);

    // Stretch longitudinally to suggest jet-stream trade winds & cyclonic bands
    vec3 base = vec3(vPosLocal.x * 2.8, vPosLocal.y * 4.4, vPosLocal.z * 2.8);
    vec3 p = base + vec3(uSeed * 2.1 + uTime * 0.011, uSeed * 4.7, uTime * 0.007);

    float warpA = fbm(p * 0.85);
    float warpB = fbm(p * 1.45 + vec3(warpA * 1.25, -warpA * 0.4, warpA * 0.85));
    float densityRaw = fbm(p * 1.9 + vec3(warpB * 1.15, -warpA * 0.55, warpB * 0.65));

    float threshold = 0.56 - uCoverage * 0.14;
    float density = smoothstep(threshold, threshold + 0.28, densityRaw);

    float light = smoothstep(-0.18, 0.56, ndl);
    float twilight = smoothstep(-0.22, 0.04, ndl) * (1.0 - smoothstep(0.04, 0.28, ndl));

    vec3 color = mix(uCloudTint * 0.05, uCloudTint, light);
    color += vec3(0.85, 0.64, 0.46) * twilight * 0.18;

    float alpha = density * uOpacity * (0.08 + 0.92 * light);
    gl_FragColor = vec4(color, clamp(alpha, 0.0, 0.78));
  }
`;
