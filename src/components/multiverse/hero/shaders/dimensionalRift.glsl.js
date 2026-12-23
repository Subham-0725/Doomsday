// Asymmetric Spacetime Anomaly shader (replaces symmetric neon portal ring).
// Deep dark void core surrounded by warped gold/emerald accretion filaments & subtle lensing rim.

export const dimensionalRiftVertexShader = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const dimensionalRiftFragmentShader = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform float uReveal;
  uniform float uIntensity;
  uniform float uLayerOffset;

  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p = p * 2.06 + vec2(2.3, 7.1);
      a *= 0.49;
    }
    return v;
  }

  void main() {
    vec2 uv = (vUv - 0.5) * 2.0;

    // Asymmetric diagonal shear so the anomaly feels torn open rather than round
    float shear = uv.y * 0.24;
    vec2 p = vec2((uv.x - shear) * 1.42, uv.y * 0.92);
    float r = length(p);
    float angle = atan(p.y, p.x);

    // Localized inward-flowing domain warp
    float swirlA = fbm(vec2(angle * 2.1 + uTime * 0.1 + uLayerOffset, r * 3.4 - uTime * 0.22));
    float swirlB = fbm(vec2(angle * 3.6 - uTime * 0.14 - uLayerOffset, r * 5.2 - uTime * 0.3));
    float warpR = r + (swirlA - 0.5) * 0.28 + (swirlB - 0.5) * 0.14;

    // Deep singularity void center
    float coreVoid = 1.0 - smoothstep(0.02, 0.28, warpR);
    // Razor-sharp curved accretion lensing arc
    float lensArc = smoothstep(0.18, 0.27, warpR) * (1.0 - smoothstep(0.27, 0.44, warpR));
    // Soft organic outer mist
    float mist = smoothstep(0.24, 0.48, warpR) * (1.0 - smoothstep(0.48, 0.96, warpR));

    float filament = pow(clamp(swirlB * 0.7 + swirlA * 0.45, 0.0, 1.0), 2.1);

    // Restrained Cosmic Eternity palette (no oversaturated neon ring)
    vec3 gold = vec3(0.776, 0.675, 0.486);     // #C6AC7C
    vec3 ivory = vec3(0.949, 0.933, 0.894);    // #F2EEE4
    vec3 emerald = vec3(0.063, 0.620, 0.435);  // muted Timeline Emerald
    vec3 indigo = vec3(0.090, 0.130, 0.310);   // deep Celestial Indigo

    vec3 col = mix(indigo, emerald, smoothstep(0.28, 0.78, swirlA));
    col = mix(col, gold, smoothstep(0.42, 0.84, filament));
    col = mix(col, ivory, lensArc * pow(filament, 2.0) * 0.62);

    vec3 finalCol = col * (lensArc * (0.9 + filament * 1.1) + mist * (0.28 + filament * 0.45));
    // Keep the inner tear authentically dark
    finalCol *= (1.0 - coreVoid * 0.96);

    float alpha = (lensArc * 0.82 + mist * 0.34 * filament + coreVoid * 0.68) * uReveal * uIntensity;
    alpha *= (1.0 - smoothstep(0.80, 1.0, r));

    gl_FragColor = vec4(finalCol, clamp(alpha, 0.0, 0.92));
  }
`;
