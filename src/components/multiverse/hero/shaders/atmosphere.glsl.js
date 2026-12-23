// Thin Rayleigh + restrained Mie atmospheric scattering limb shader.
// Replaces thick glowing-marble outlines with a crisp sunlight-dependent halo.

export const atmosphereVertexShader = /* glsl */ `
  varying vec3 vNormalWorld;
  varying vec3 vViewDirWorld;

  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vViewDirWorld = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const atmosphereFragmentShader = /* glsl */ `
  precision highp float;

  uniform vec3 uSunDir;
  uniform vec3 uColor;
  uniform float uIntensity;

  varying vec3 vNormalWorld;
  varying vec3 vViewDirWorld;

  void main() {
    // BackSide shell normals point outward relative to view — flip for limb math
    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(vViewDirWorld);
    vec3 L = normalize(uSunDir);

    float ndv = clamp(dot(-N, V), 0.0, 1.0);
    // Razor-thin edge peak with rapid exponential falloff (no chunky halo)
    float rayleighRim = pow(1.0 - ndv, 4.8) * smoothstep(0.0, 0.28, 1.0 - ndv);
    float sunFactor = smoothstep(-0.24, 0.56, dot(N, L));

    // Restrained Mie forward scatter near the sunlit terminator
    float mie = pow(max(dot(-V, L), 0.0), 10.0) * 0.22;
    float alpha = rayleighRim * (0.04 + 0.96 * sunFactor) * uIntensity + mie * rayleighRim * 0.55;

    // Slight warm shift right along the twilight terminator
    float terminator = smoothstep(-0.22, 0.08, dot(N, L)) * (1.0 - smoothstep(0.08, 0.34, dot(N, L)));
    vec3 scatterCol = mix(uColor, vec3(0.95, 0.78, 0.58), terminator * 0.28);

    gl_FragColor = vec4(scatterCol * (0.72 + 0.42 * sunFactor), clamp(alpha, 0.0, 0.78));
  }
`;
