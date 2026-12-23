// Phase 2.1 refined procedural 3D Earth surface shader.
// Improved sunlit terrain readability, balanced deep-blue oceans, soft specular sheen,
// finite-difference mountain bump normals, projected cloud shadows, and crisp terminator.
// Note: Procedural noise is artistically plausible, not geographically accurate Earth imagery.

export const earthSurfaceVertexShader = /* glsl */ `
  varying vec3 vNormalWorld;
  varying vec3 vPosLocal;
  varying vec3 vViewDirWorld;

  void main() {
    vPosLocal = normalize(position);
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vViewDirWorld = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const earthSurfaceFragmentShader = /* glsl */ `
  precision highp float;

  uniform vec3 uSunDir;
  uniform vec3 uOceanDeep;
  uniform vec3 uOceanShallow;
  uniform vec3 uLandColor;
  uniform vec3 uLandHighColor;
  uniform vec3 uAtmosphereColor;
  uniform vec3 uCityColor;
  uniform float uSeed;
  uniform float uExposure;
  uniform float uCloudCoverage;
  uniform float uCloudTime;

  varying vec3 vNormalWorld;
  varying vec3 vPosLocal;
  varying vec3 vViewDirWorld;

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
    mat3 rot = mat3(
       0.80,  0.60,  0.00,
      -0.60,  0.80,  0.00,
       0.00,  0.00,  1.00
    );
    for (int i = 0; i < 6; i++) {
      v += a * noise(p);
      p = rot * p * 2.07 + vec3(13.7, 7.3, 5.1);
      a *= 0.49;
    }
    return v;
  }

  float terrainHeight(vec3 dir) {
    vec3 p = dir * 2.35 + vec3(uSeed * 3.1, uSeed * 1.7, uSeed * 4.3);
    float w1 = fbm(p * 0.65);
    float w2 = fbm(p * 1.32 + vec3(w1 * 0.52));
    return fbm(p + vec3(w1 * 0.6, w2 * 0.3, -w1 * 0.4));
  }

  float cloudShadowField(vec3 dir) {
    vec3 p = vec3(dir.x * 2.8, dir.y * 4.4, dir.z * 2.8) +
      vec3(uSeed * 2.1 + uCloudTime * 0.011, uSeed * 4.7, uCloudTime * 0.007);
    float swirl = noise(p * 1.15);
    float d = noise(p * 2.1 + vec3(swirl * 1.15, -swirl * 0.35, swirl * 0.7)) * 0.65 +
              noise(p * 4.3) * 0.35;
    return smoothstep(0.56 - uCloudCoverage * 0.14, 0.82, d);
  }

  void main() {
    vec3 geomN = normalize(vNormalWorld);
    vec3 L = normalize(uSunDir);
    vec3 V = normalize(vViewDirWorld);
    float rawNdl = dot(geomN, L);

    float elevation = terrainHeight(vPosLocal);
    float landMask = smoothstep(0.498, 0.522, elevation);
    float coastShelf = smoothstep(0.445, 0.506, elevation) * (1.0 - landMask);
    float highland = smoothstep(0.585, 0.75, elevation);

    // Subtle finite-difference terrain bump normals on land only
    vec3 N = geomN;
    if (landMask > 0.02) {
      float eps = 0.008;
      float hx = terrainHeight(normalize(vPosLocal + vec3(eps, 0.0, 0.0))) - elevation;
      float hy = terrainHeight(normalize(vPosLocal + vec3(0.0, eps, 0.0))) - elevation;
      float hz = terrainHeight(normalize(vPosLocal + vec3(0.0, 0.0, eps))) - elevation;
      vec3 bumpGrad = vec3(hx, hy, hz) / eps;
      N = normalize(geomN - bumpGrad * 0.095 * landMask);
    }

    float ndl = dot(N, L);
    float absLat = abs(vPosLocal.y);
    float iceMask = smoothstep(0.76, 0.89, absLat + (elevation - 0.5) * 0.22);

    // Rich deep-blue ocean bathymetry with crisp turquoise coastal shelves
    vec3 pTex = vPosLocal * 3.8 + vec3(uSeed * 2.7);
    vec3 ocean = mix(uOceanDeep, uOceanShallow, coastShelf * 0.82 + noise(pTex * 1.8) * 0.1);

    // Clear, natural Earth biomes (forest -> dry savannah/ochre -> mountain stone -> snow)
    float aridBand = smoothstep(0.10, 0.34, absLat) * (1.0 - smoothstep(0.42, 0.62, absLat));
    float arid = clamp(aridBand * 0.62 + noise(pTex * 1.35 + vec3(7.1)) * 0.42, 0.0, 1.0);
    vec3 land = mix(uLandColor, uLandHighColor, arid * 0.68 + highland * 0.4);
    land = mix(land, vec3(0.36, 0.35, 0.32), highland * 0.42);
    land = mix(land, vec3(0.84, 0.87, 0.90), smoothstep(0.70, 0.84, elevation) * 0.68);

    vec3 albedo = mix(ocean, land, landMask);
    albedo = mix(albedo, vec3(0.82, 0.86, 0.90), iceMask);

    // Crisp but smooth day/night terminator with soft cloud shadow darkening
    float diffuse = smoothstep(-0.14, 0.62, ndl);
    float cloudShadow = 1.0 - cloudShadowField(normalize(vPosLocal + L * 0.02)) * 0.2 * smoothstep(-0.06, 0.35, rawNdl);
    float twilight = smoothstep(-0.22, 0.05, rawNdl) * (1.0 - smoothstep(0.05, 0.30, rawNdl));

    // Soft, realistic Fresnel-modulated ocean reflection (eliminates harsh white patch)
    vec3 H = normalize(L + V);
    float ndv = max(dot(geomN, V), 0.0);
    float waterFresnel = mix(0.12, 0.85, pow(1.0 - ndv, 3.4));
    float oceanSpec = pow(max(dot(geomN, H), 0.0), 48.0) * (1.0 - landMask) * (1.0 - iceMask);
    float glint = oceanSpec * waterFresnel * smoothstep(0.04, 0.48, rawNdl) * 0.11 * cloudShadow;

    // Restrained Rayleigh limb scatter on surface
    float rim = pow(1.0 - ndv, 4.4);
    vec3 limbScatter = uAtmosphereColor * rim * (0.05 + 0.34 * smoothstep(-0.2, 0.56, rawNdl));

    // Land-restricted illustrative city lights (strictly dark hemisphere)
    float nightMask = smoothstep(0.05, -0.22, rawNdl);
    float fineDots = noise(vPosLocal * 38.0 + vec3(uSeed * 9.3));
    float cluster = smoothstep(0.60, 0.86, fbm(vPosLocal * 10.5 + vec3(uSeed * 2.1)));
    float cities =
      landMask *
      (1.0 - iceMask) *
      (1.0 - smoothstep(0.62, 0.74, absLat)) *
      cluster *
      smoothstep(0.60, 0.92, fineDots) *
      nightMask;

    // Readable dark hemisphere without washing out planetary contrast
    vec3 ambient = albedo * vec3(0.045, 0.062, 0.095);
    vec3 sunLit = albedo * diffuse * uExposure * cloudShadow;
    vec3 terminatorGlow = mix(vec3(0.55, 0.38, 0.28), uAtmosphereColor, 0.48) * twilight * 0.11;
    vec3 cityGlow = uCityColor * cities * 1.1;

    vec3 color = ambient + sunLit + terminatorGlow + vec3(0.92, 0.95, 0.98) * glint + limbScatter + cityGlow;

    gl_FragColor = vec4(color, 1.0);
  }
`;
