// Custom GLSL shaders for Phase 5B.2 — Cosmic Extinction.
// Enhancements:
// - Procedural domain-warped deep-space nebula (Cosmic Oblivion -> Deep Cosmic Violet -> Celestial Blue)
// - Multi-layer starfield with restrained brightness & subtle seed variation
// - Real Voronoi/cellular edge-distance molten fractures on colliding Earths
// - 7-lobe domain-warped volumetric raymarched explosion with dark internal cavities
// - Directional curved plasma ejection ribbons
// - Organic displaced 3D spherical shockwave wavefront
// - Cooling molten fragments & brief anamorphic contact lens flare

export const NEBULA_VERT = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const NEBULA_FRAG = /* glsl */ `
  precision highp float;

  varying vec3 vDir;
  uniform float uTime;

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
      p = p * 2.05 + vec3(7.3, 11.1, 3.7);
      a *= 0.48;
    }
    return v;
  }

  void main() {
    vec3 p = vDir * 2.2;
    vec3 warp = vec3(
      fbm(p * 1.15 + vec3(0.0, uTime * 0.008, 0.0)),
      fbm(p * 1.15 + vec3(13.0, 0.0, uTime * 0.006)),
      fbm(p * 1.15 + vec3(uTime * 0.005, 27.0, 0.0))
    );
    vec3 q = p + (warp - 0.5) * 1.1;

    float d1 = fbm(q * 1.45);
    float d2 = fbm(q * 2.8 + vec3(5.2));
    float density = smoothstep(0.46, 0.92, d1 * 0.65 + d2 * 0.35);

    // Subtle galactic band inclination
    float band = exp(-abs(vDir.y * 0.85 + vDir.x * 0.35) * 2.6);
    float mask = density * (0.28 + band * 0.72);

    vec3 oblivion = vec3(0.027, 0.031, 0.051); // #07080D
    vec3 violet   = vec3(0.145, 0.125, 0.267); // #252044
    vec3 blue     = vec3(0.216, 0.424, 0.647); // #376CA5

    vec3 col = oblivion;
    col = mix(col, violet, mask * 0.62);
    col = mix(col, blue, mask * smoothstep(0.48, 0.95, d2) * 0.42);
    gl_FragColor = vec4(col, 1.0);
  }
`;

export const STAR_VERT = /* glsl */ `
  attribute float aSize;
  attribute float aBrightness;
  attribute float aSeed;
  attribute vec3 aColor;

  uniform float uPixelRatio;
  uniform float uTime;

  varying vec3 vColor;
  varying float vBright;

  void main() {
    vColor = aColor;
    // Extremely subtle brightness shimmer only on a small fraction of stars
    float shimmer = 1.0 + 0.14 * sin(uTime * 1.1 + aSeed) * step(78.0, aSeed);
    vBright = aBrightness * shimmer;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    float s = aSize * uPixelRatio * (56.0 / max(-mvPos.z, 1.0));
    gl_PointSize = clamp(s, 0.65, 6.0);
    gl_Position = projectionMatrix * mvPos;
  }
`;

export const STAR_FRAG = /* glsl */ `
  precision highp float;
  varying vec3 vColor;
  varying float vBright;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    float core = 1.0 - smoothstep(0.0, 0.2, d);
    float halo = 1.0 - smoothstep(0.1, 0.5, d);
    float alpha = (core * 0.85 + halo * 0.2) * vBright;
    if (alpha <= 0.01) discard;
    gl_FragColor = vec4(vColor, alpha);
  }
`;

export const COLLISION_EARTH_VERT = /* glsl */ `
  uniform vec3 uImpactLocalDir;
  uniform float uSurfaceCompression;
  uniform float uDamageAngularRadius;
  uniform float uTime;

  varying vec3 vNormalWorld;
  varying vec3 vOrigDir;
  varying vec3 vViewDirWorld;
  varying vec3 vWorldPos;
  varying float vImpactMask;

  void main() {
    vec3 dir = normalize(position);
    vOrigDir = dir;

    float alignment = clamp(dot(dir, normalize(uImpactLocalDir)), -1.0, 1.0);
    float angularDist = acos(alignment);
    float impactMask = 1.0 - smoothstep(uDamageAngularRadius * 0.2, uDamageAngularRadius, angularDist);
    vImpactMask = impactMask;

    float ripple = sin(dir.y * 16.0 + uTime * 2.2) * cos(dir.z * 14.0 - uTime * 1.7) * 0.012;
    float disp = impactMask * (uSurfaceCompression * 0.12 + uSurfaceCompression * ripple);
    vec3 displaced = position - dir * disp;

    vec4 worldPos = modelMatrix * vec4(displaced, 1.0);
    vWorldPos = worldPos.xyz;
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vViewDirWorld = normalize(cameraPosition - worldPos.xyz);

    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const COLLISION_EARTH_FRAG = /* glsl */ `
  precision highp float;

  uniform vec3 uSunDir;
  uniform vec3 uOceanDeep;
  uniform vec3 uOceanShallow;
  uniform vec3 uLandColor;
  uniform vec3 uLandHighColor;
  uniform vec3 uAtmosphereColor;
  uniform vec3 uCityColor;
  uniform vec3 uBlastOrigin;
  uniform float uSeed;
  uniform float uExposure;
  uniform float uCloudCoverage;
  uniform float uCloudTime;
  uniform float uSurfaceDamage;
  uniform float uImpactLightIntensity;
  uniform float uBlastRadius;
  uniform float uPlanetDestruction;

  varying vec3 vNormalWorld;
  varying vec3 vOrigDir;
  varying vec3 vViewDirWorld;
  varying vec3 vWorldPos;
  varying float vImpactMask;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  vec3 hash33(vec3 p) {
    p = fract(p * vec3(0.1031, 0.1030, 0.0973));
    p += dot(p, p.yxz + 33.33);
    return fract((p.xxy + p.yxx) * p.zyx);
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

  // Real 3D cellular edge-distance field (F2 - F1) for irregular tectonic cracks
  float cellularEdgeDistance(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    float d1 = 8.0;
    float d2 = 8.0;
    for (int z = -1; z <= 1; z++) {
      for (int y = -1; y <= 1; y++) {
        for (int x = -1; x <= 1; x++) {
          vec3 g = vec3(float(x), float(y), float(z));
          vec3 o = hash33(i + g) * 0.85;
          vec3 r = g + o - f;
          float d = dot(r, r);
          if (d < d1) {
            d2 = d1;
            d1 = d;
          } else if (d < d2) {
            d2 = d;
          }
        }
      }
    }
    return sqrt(d2) - sqrt(d1);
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
    float dmgNoise = fbm(vOrigDir * 6.5 + vec3(uSeed * 2.1));

    // Blast-driven progressive surface consumption aligned to irregular blast front
    float distToBlast = length(vWorldPos - uBlastOrigin);
    float blastFront = uBlastRadius + (dmgNoise - 0.45) * 2.6;
    float consumedMask = 1.0 - smoothstep(blastFront - 0.9, blastFront + 0.55, distToBlast);
    if (uPlanetDestruction > 0.01 && consumedMask > 0.94) discard;

    vec3 geomN = normalize(vNormalWorld);
    vec3 L = normalize(uSunDir);
    vec3 V = normalize(vViewDirWorld);
    float rawNdl = dot(geomN, L);

    float elevation = terrainHeight(vOrigDir);
    float landMask = smoothstep(0.498, 0.522, elevation);
    float coastShelf = smoothstep(0.445, 0.506, elevation) * (1.0 - landMask);
    float highland = smoothstep(0.585, 0.75, elevation);

    vec3 N = geomN;
    if (landMask > 0.02) {
      float eps = 0.008;
      float hx = terrainHeight(normalize(vOrigDir + vec3(eps, 0.0, 0.0))) - elevation;
      float hy = terrainHeight(normalize(vOrigDir + vec3(0.0, eps, 0.0))) - elevation;
      float hz = terrainHeight(normalize(vOrigDir + vec3(0.0, 0.0, eps))) - elevation;
      vec3 bumpGrad = vec3(hx, hy, hz) / eps;
      N = normalize(geomN - bumpGrad * 0.095 * landMask);
    }

    float ndl = dot(N, L);
    float absLat = abs(vOrigDir.y);
    float iceMask = smoothstep(0.76, 0.89, absLat + (elevation - 0.5) * 0.22);

    vec3 pTex = vOrigDir * 3.8 + vec3(uSeed * 2.7);
    vec3 ocean = mix(uOceanDeep, uOceanShallow, coastShelf * 0.82 + noise(pTex * 1.8) * 0.1);

    float aridBand = smoothstep(0.10, 0.34, absLat) * (1.0 - smoothstep(0.42, 0.62, absLat));
    float arid = clamp(aridBand * 0.62 + noise(pTex * 1.35 + vec3(7.1)) * 0.42, 0.0, 1.0);
    vec3 land = mix(uLandColor, uLandHighColor, arid * 0.68 + highland * 0.4);
    land = mix(land, vec3(0.36, 0.35, 0.32), highland * 0.42);
    land = mix(land, vec3(0.84, 0.87, 0.90), smoothstep(0.70, 0.84, elevation) * 0.68);

    vec3 albedo = mix(ocean, land, landMask);
    albedo = mix(albedo, vec3(0.82, 0.86, 0.90), iceMask);

    float diffuse = smoothstep(-0.14, 0.62, ndl);
    float cloudShadow = 1.0 - cloudShadowField(normalize(vOrigDir + L * 0.02)) * 0.22 * smoothstep(-0.06, 0.35, rawNdl);
    float twilight = smoothstep(-0.22, 0.05, rawNdl) * (1.0 - smoothstep(0.05, 0.30, rawNdl));

    vec3 H = normalize(L + V);
    float ndv = max(dot(geomN, V), 0.0);
    float waterFresnel = mix(0.1, 0.72, pow(1.0 - ndv, 3.6));
    float oceanSpec = pow(max(dot(geomN, H), 0.0), 54.0) * (1.0 - landMask) * (1.0 - iceMask);
    float glint = oceanSpec * waterFresnel * smoothstep(0.04, 0.48, rawNdl) * 0.095 * cloudShadow;

    float rim = pow(1.0 - ndv, 4.2);
    vec3 limbScatter = uAtmosphereColor * rim * (0.04 + 0.36 * smoothstep(-0.18, 0.58, rawNdl));

    float nightMask = smoothstep(0.05, -0.22, rawNdl);
    float fineDots = noise(vOrigDir * 38.0 + vec3(uSeed * 9.3));
    float cluster = smoothstep(0.60, 0.86, fbm(vOrigDir * 10.5 + vec3(uSeed * 2.1)));
    float cities =
      landMask *
      (1.0 - iceMask) *
      (1.0 - smoothstep(0.62, 0.74, absLat)) *
      cluster *
      smoothstep(0.60, 0.92, fineDots) *
      nightMask;

    vec3 color =
      albedo * vec3(0.042, 0.058, 0.092) +
      albedo * diffuse * uExposure * cloudShadow +
      mix(vec3(0.55, 0.38, 0.28), uAtmosphereColor, 0.48) * twilight * 0.11 +
      vec3(0.92, 0.95, 0.98) * glint +
      limbScatter +
      uCityColor * cities * 1.1;

    // Localized contact thermal illumination
    vec3 toBlast = normalize(uBlastOrigin - vWorldPos);
    float impactNdl = max(dot(geomN, toBlast), 0.0);
    float atten = 1.0 / (1.0 + distToBlast * distToBlast * 0.075);
    color += vec3(1.0, 0.62, 0.28) * impactNdl * atten * uImpactLightIntensity * 1.5;

    // Real Voronoi cellular molten fractures concentrated at the collision cap
    vec3 crustDark = vec3(0.129, 0.106, 0.098);  // #211B19
    vec3 thermalRed = vec3(0.647, 0.169, 0.220); // #A52B38
    vec3 moltenFire = vec3(0.957, 0.365, 0.133); // #F45D22
    vec3 solarAmber = vec3(1.000, 0.702, 0.278); // #FFB347
    vec3 whiteHot   = vec3(1.000, 0.945, 0.839); // #FFF1D6

    if (uSurfaceDamage > 0.01 && vImpactMask > 0.02) {
      vec3 warpedCellCoord = vOrigDir * 5.8 + vec3(dmgNoise * 1.45, uSeed * 0.9, -dmgNoise * 1.1);
      float edgeDist = cellularEdgeDistance(warpedCellCoord);
      float crackWidth = 0.045 + uSurfaceDamage * 0.055;
      float crackMask = 1.0 - smoothstep(crackWidth * 0.35, crackWidth + 0.065, edgeDist);
      float charHalo = (1.0 - smoothstep(crackWidth, crackWidth + 0.22, edgeDist)) * vImpactMask * uSurfaceDamage;

      float crackHeat = crackMask * vImpactMask * uSurfaceDamage * (0.55 + 0.65 * dmgNoise);
      vec3 crackCol = mix(thermalRed, moltenFire, smoothstep(0.18, 0.55, crackHeat));
      crackCol = mix(crackCol, solarAmber, smoothstep(0.5, 0.82, crackHeat));
      crackCol = mix(crackCol, whiteHot, smoothstep(0.8, 1.05, crackHeat) * 0.85);

      color = mix(color, crustDark, charHalo * 0.82);
      color += crackCol * crackHeat * 2.4;
    }

    // Narrow glowing thermal destruction front synchronized to volumetric fireball expansion
    float frontBand = smoothstep(0.08, 0.52, consumedMask) * (1.0 - smoothstep(0.75, 0.96, consumedMask));
    vec3 edgeCol = mix(moltenFire, whiteHot, clamp(frontBand * 1.15, 0.0, 1.0));
    if (uPlanetDestruction > 0.01) {
      color = mix(color, crustDark, smoothstep(0.02, 0.32, consumedMask) * 0.84);
      color += edgeCol * frontBand * 2.7 * uPlanetDestruction;
    }

    gl_FragColor = vec4(color, 1.0);
  }
`;

export const COLLISION_CLOUD_VERT = /* glsl */ `
  varying vec3 vNormalWorld;
  varying vec3 vOrigDir;
  varying vec3 vWorldPos;

  void main() {
    vOrigDir = normalize(position);
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const COLLISION_CLOUD_FRAG = /* glsl */ `
  precision highp float;

  uniform vec3 uSunDir;
  uniform vec3 uCloudTint;
  uniform vec3 uImpactLocalDir;
  uniform vec3 uBlastOrigin;
  uniform float uSeed;
  uniform float uOpacity;
  uniform float uCoverage;
  uniform float uTime;
  uniform float uCloudDisruption;
  uniform float uBlastRadius;
  uniform float uPlanetDestruction;

  varying vec3 vNormalWorld;
  varying vec3 vOrigDir;
  varying vec3 vWorldPos;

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

  void main() {
    float distToBlast = length(vWorldPos - uBlastOrigin);
    float align = clamp(dot(vOrigDir, normalize(uImpactLocalDir)), -1.0, 1.0);
    float impactMask = smoothstep(0.1, 0.92, align);

    vec3 p = vec3(vOrigDir.x * 2.8, vOrigDir.y * 4.4, vOrigDir.z * 2.8) +
      vec3(uSeed * 2.1 + uTime * 0.011, uSeed * 4.7, uTime * 0.007);
    float swirl = noise(p * 1.15);
    float d = noise(p * 2.1 + vec3(swirl * 1.15, -swirl * 0.35, swirl * 0.7)) * 0.65 +
              noise(p * 4.3) * 0.35;

    float breakup = impactMask * uCloudDisruption * (0.4 + swirl * 0.8);
    float alpha = smoothstep(0.54 - uCoverage * 0.14 + breakup * 0.45, 0.82, d) * uOpacity;

    float blastConsume = 1.0 - smoothstep(uBlastRadius - 1.2, uBlastRadius + 0.8, distToBlast);
    alpha *= 1.0 - blastConsume * uPlanetDestruction;
    if (alpha <= 0.01) discard;

    vec3 N = normalize(vNormalWorld);
    float ndl = smoothstep(-0.18, 0.55, dot(N, normalize(uSunDir)));
    vec3 col = uCloudTint * (0.14 + ndl * 0.92);
    col = mix(col, vec3(1.0, 0.68, 0.32), impactMask * uCloudDisruption * 0.62);

    gl_FragColor = vec4(col, alpha);
  }
`;

export const COLLISION_ATMO_VERT = /* glsl */ `
  uniform vec3 uImpactLocalDir;
  uniform float uAtmosphereCompression;

  varying vec3 vNormalWorld;
  varying vec3 vViewDirWorld;
  varying vec3 vOrigDir;

  void main() {
    vec3 dir = normalize(position);
    vOrigDir = dir;

    float align = clamp(dot(dir, normalize(uImpactLocalDir)), -1.0, 1.0);
    float comp = smoothstep(0.18, 0.98, align) * uAtmosphereCompression;
    vec3 displaced = position - dir * (comp * 0.055);

    vec4 worldPos = modelMatrix * vec4(displaced, 1.0);
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vViewDirWorld = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const COLLISION_ATMO_FRAG = /* glsl */ `
  precision highp float;

  uniform vec3 uSunDir;
  uniform vec3 uColor;
  uniform vec3 uImpactLocalDir;
  uniform float uIntensity;
  uniform float uThermalIntensity;
  uniform float uAtmosphereDisruption;

  varying vec3 vNormalWorld;
  varying vec3 vViewDirWorld;
  varying vec3 vOrigDir;

  void main() {
    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(vViewDirWorld);
    float rim = pow(clamp(0.68 - dot(N, V), 0.0, 1.0), 3.9);
    float sunFactor = smoothstep(-0.22, 0.65, dot(N, normalize(uSunDir)));

    float align = clamp(dot(vOrigDir, normalize(uImpactLocalDir)), -1.0, 1.0);
    float localHeat = smoothstep(0.08, 0.94, align) * uThermalIntensity;

    vec3 violet   = vec3(0.502, 0.333, 0.741);
    vec3 whiteHot = vec3(1.0, 0.945, 0.839);
    vec3 amber    = vec3(1.0, 0.702, 0.278);

    vec3 col = mix(uColor, violet, smoothstep(0.05, 0.45, localHeat));
    col = mix(col, whiteHot, smoothstep(0.4, 0.78, localHeat) * 0.78);
    col = mix(col, amber, smoothstep(0.62, 1.0, localHeat) * 0.85);

    float alpha = rim * uIntensity * (0.28 + sunFactor * 0.72 + localHeat * 1.15);
    alpha *= 1.0 - smoothstep(0.25, 1.0, uAtmosphereDisruption) * 0.92;
    if (alpha <= 0.005) discard;

    gl_FragColor = vec4(col, alpha);
  }
`;

export const MOLTEN_FRAGMENT_VERT = /* glsl */ `
  varying vec3 vNormalWorld;
  varying vec3 vLocalPos;
  varying vec3 vViewDirWorld;

  void main() {
    vLocalPos = position;
    vec4 worldPos = modelMatrix * instanceMatrix * vec4(position, 1.0);
    vNormalWorld = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
    vViewDirWorld = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const MOLTEN_FRAGMENT_FRAG = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform float uHeat;
  uniform float uCooling;
  uniform float uEmissionIntensity;
  uniform float uVeinWidth;
  uniform float uNoiseScale;
  uniform vec3 uRockColor;
  uniform vec3 uMagmaColor;
  uniform vec3 uHotColor;
  uniform vec3 uSunDir;

  varying vec3 vNormalWorld;
  varying vec3 vLocalPos;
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

  void main() {
    float n1 = noise(vLocalPos * uNoiseScale);
    float n2 = noise(vLocalPos * uNoiseScale * 2.15 + vec3(3.1, 1.7, 4.9));
    float rockNoise = n1 * 0.65 + n2 * 0.35;

    vec3 N = normalize(vNormalWorld);
    float ndl = max(dot(N, normalize(uSunDir)), 0.0);
    vec3 rockBase = mix(vec3(0.129, 0.106, 0.098), uRockColor, smoothstep(0.25, 0.85, rockNoise));
    vec3 lit = rockBase * (0.2 + ndl * 0.9);

    float veinMask = 1.0 - smoothstep(uVeinWidth, uVeinWidth + 0.08, abs(rockNoise - 0.5));
    float coolTerm = max(0.0, 1.0 - uCooling);
    float thermal = veinMask * uHeat * coolTerm * uEmissionIntensity;

    vec3 deepRed = vec3(0.647, 0.169, 0.220);
    vec3 magma = mix(deepRed, uMagmaColor, clamp(coolTerm * 1.4, 0.0, 1.0));
    magma = mix(magma, uHotColor, clamp(veinMask * coolTerm * 1.15, 0.0, 1.0));
    gl_FragColor = vec4(lit + magma * thermal, 1.0);
  }
`;

export const CONTACT_ENERGY_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uTurbulence;

  varying vec3 vNormalWorld;
  varying vec3 vViewDirWorld;
  varying vec3 vLocalDir;

  void main() {
    vec3 dir = normalize(position);
    vLocalDir = dir;
    float wob =
      sin(dir.x * 7.0 + uTime * 3.1) *
      cos(dir.y * 9.0 - uTime * 2.4) *
      0.09 * uTurbulence;
    vec3 disp = position * (1.0 + wob);
    vec4 worldPos = modelMatrix * vec4(disp, 1.0);
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vViewDirWorld = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const CONTACT_ENERGY_FRAG = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform float uAccumulation;
  uniform float uEnergyIntensity;
  uniform vec3 uCoreColor;
  uniform vec3 uThermalColor;
  uniform vec3 uTemporalColor;

  varying vec3 vNormalWorld;
  varying vec3 vViewDirWorld;
  varying vec3 vLocalDir;

  float hash(vec3 p) {
    return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453);
  }

  float noise(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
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

  void main() {
    if (uAccumulation <= 0.005) discard;
    float ndv = abs(dot(normalize(vNormalWorld), normalize(vViewDirWorld)));
    float n = noise(vLocalDir * 5.2 + vec3(uTime * 0.7, -uTime * 0.5, uTime * 0.3));
    float falloff = pow(ndv, 1.45);

    vec3 col = mix(uTemporalColor, uThermalColor, smoothstep(0.12, 0.58, falloff + n * 0.25));
    col = mix(col, uCoreColor, smoothstep(0.55, 0.94, falloff + n * 0.18));

    float alpha = falloff * (0.4 + n * 0.6) * uAccumulation * uEnergyIntensity;
    gl_FragColor = vec4(col * 1.45, clamp(alpha, 0.0, 0.94));
  }
`;

// Supernova-style bounded volumetric raymarched explosion with 7 blended thermal lobes + dark internal cavities
export const VOLUMETRIC_BLAST_VERT = /* glsl */ `
  varying vec3 vLocalPos;
  void main() {
    vLocalPos = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const VOLUMETRIC_BLAST_FRAG = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform float uBlastProgress;
  uniform float uDensity;
  uniform float uHeat;
  uniform float uSteps;
  uniform float uCooling;
  uniform vec3 uCameraLocal;

  varying vec3 vLocalPos;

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
    float a = 0.54;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = p * 2.06 + vec3(7.1, 3.3, 5.7);
      a *= 0.48;
    }
    return v;
  }

  // 7 asymmetric blended thermal lobes to completely break spherical bubble silhouette
  float lobeField(vec3 p, float t) {
    float e = smoothstep(0.0, 0.85, t);
    float l0 = 1.0 - smoothstep(0.18, 0.72, length(p));
    float l1 = 1.0 - smoothstep(0.12, 0.56, length(p - vec3( 0.36,  0.18,  0.12) * e));
    float l2 = 1.0 - smoothstep(0.12, 0.52, length(p - vec3(-0.38, -0.14,  0.16) * e));
    float l3 = 1.0 - smoothstep(0.10, 0.48, length(p - vec3( 0.14,  0.34, -0.24) * e));
    float l4 = 1.0 - smoothstep(0.10, 0.46, length(p - vec3(-0.18,  0.28,  0.28) * e));
    float l5 = 1.0 - smoothstep(0.10, 0.44, length(p - vec3( 0.22, -0.32, -0.18) * e));
    float l6 = 1.0 - smoothstep(0.08, 0.42, length(p - vec3(-0.12, -0.26, -0.34) * e));
    return clamp(max(max(max(l0, l1 * 0.9), max(l2 * 0.9, l3 * 0.85)), max(max(l4 * 0.82, l5 * 0.82), l6 * 0.78)), 0.0, 1.0);
  }

  vec2 intersectUnitSphere(vec3 ro, vec3 rd) {
    float b = dot(ro, rd);
    float c = dot(ro, ro) - 1.0;
    float h = b * b - c;
    if (h < 0.0) return vec2(-1.0);
    h = sqrt(h);
    return vec2(-b - h, -b + h);
  }

  vec3 thermalRamp(float temp, float cooling) {
    vec3 darkAsh  = vec3(0.129, 0.106, 0.098); // #211B19
    vec3 mantle   = vec3(0.286, 0.188, 0.153); // #493027
    vec3 red      = vec3(0.647, 0.169, 0.220); // #A52B38
    vec3 orange   = vec3(0.957, 0.365, 0.133); // #F45D22
    vec3 amber    = vec3(1.000, 0.702, 0.278); // #FFB347
    vec3 whiteHot = vec3(1.000, 0.945, 0.839); // #FFF1D6
    vec3 violet   = vec3(0.18, 0.15, 0.32);

    vec3 col = mix(darkAsh, mantle, smoothstep(0.0, 0.2, temp));
    col = mix(col, red, smoothstep(0.16, 0.42, temp));
    col = mix(col, orange, smoothstep(0.36, 0.64, temp));
    col = mix(col, amber, smoothstep(0.58, 0.84, temp));
    col = mix(col, whiteHot, smoothstep(0.78, 1.0, temp));

    // Blend cooled outer residue gently toward deep cosmic violet/ash in aftermath
    return mix(col, mix(mantle, violet, 0.55), cooling * (1.0 - smoothstep(0.3, 0.9, temp)) * 0.78);
  }

  void main() {
    if (uDensity <= 0.005) discard;

    vec3 ro = uCameraLocal;
    vec3 rd = normalize(vLocalPos - uCameraLocal);
    vec2 hit = intersectUnitSphere(ro, rd);
    if (hit.y <= 0.0) discard;

    float tStart = max(hit.x, 0.0);
    float tEnd = hit.y;
    float steps = clamp(uSteps, 6.0, 20.0);
    float stepSize = (tEnd - tStart) / steps;

    vec3 accCol = vec3(0.0);
    float accAlpha = 0.0;
    float drift = uTime * 0.16 + uBlastProgress * 1.25;
    float innerClearScale = 0.42 * smoothstep(0.45, 1.0, uBlastProgress);

    for (int i = 0; i < 20; i++) {
      if (float(i) >= steps || accAlpha > 0.96) break;

      float t = tStart + (float(i) + 0.5) * stepSize;
      vec3 p = ro + rd * t;
      float r = length(p);

      // Cheap empty-space skip before evaluating any 3D noise
      float coarseEnv = lobeField(p, uBlastProgress);
      if (coarseEnv <= 0.02) continue;

      // Single-octave lightweight domain warp (~3.4x fewer noise calls than 3x4-octave FBM)
      vec3 warp = vec3(
        noise(p * 1.85 + vec3(0.0, drift, 0.0)),
        noise(p * 1.85 + vec3(13.0, 0.0, drift)),
        noise(p * 1.85 + vec3(drift, 27.0, 0.0))
      );
      vec3 q = p + (warp - 0.5) * 0.58;

      float env = lobeField(q, uBlastProgress);
      if (env <= 0.01) continue;

      // Reuse 3-octave turbulence for both cavity sculpting and temperature ramp
      float turb = fbm(q * 2.45);

      float cavity = smoothstep(0.28, 0.76, turb);
      float innerClear = smoothstep(0.0, innerClearScale, r);
      float d = env * cavity * mix(1.0, innerClear, 0.65) * uDensity;

      if (d > 0.01) {
        float coreBoost = exp(-r * r * 6.0) * (1.0 - smoothstep(0.15, 0.72, uBlastProgress)) * 0.85;
        float temp = clamp((1.0 - r * 0.72) * 0.6 + turb * 0.52 + coreBoost, 0.0, 1.0) * uHeat;
        vec3 sCol = thermalRamp(temp, uCooling) * (0.62 + temp * 1.35);
        float sAlpha = 1.0 - exp(-d * stepSize * 3.4);

        accCol += (1.0 - accAlpha) * sCol * sAlpha;
        accAlpha += (1.0 - accAlpha) * sAlpha;
      }
    }

    if (accAlpha <= 0.006) discard;
    gl_FragColor = vec4(accCol, clamp(accAlpha, 0.0, 0.98));
  }
`;

export const PLASMA_EJECTION_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const PLASMA_EJECTION_FRAG = /* glsl */ `
  precision highp float;

  varying vec2 vUv;
  uniform float uTime;
  uniform float uReveal;
  uniform float uOpacity;
  uniform float uSeed;

  void main() {
    float p = vUv.x;
    float revealMask = 1.0 - smoothstep(uReveal - 0.14, uReveal + 0.02, p);
    if (revealMask <= 0.01 || uOpacity <= 0.005) discard;

    float taper = smoothstep(0.0, 0.12, p) * (1.0 - smoothstep(0.35, 1.0, p));
    float pulse = 0.68 + 0.32 * sin(p * 14.0 - uTime * 3.4 + uSeed);

    vec3 core = vec3(1.0, 0.945, 0.839);
    vec3 orange = vec3(0.957, 0.365, 0.133);
    vec3 red = vec3(0.647, 0.169, 0.220);

    vec3 col = mix(core, orange, smoothstep(0.08, 0.52, p));
    col = mix(col, red, smoothstep(0.45, 0.95, p));
    float alpha = revealMask * taper * pulse * uOpacity;
    gl_FragColor = vec4(col * 1.45, alpha);
  }
`;

export const SHOCKWAVE_VERT = /* glsl */ `
  uniform float uWaveProgress;
  uniform float uIrregularity;

  varying vec3 vNormalWorld;
  varying vec3 vViewDirWorld;

  void main() {
    vec3 dir = normalize(position);
    float disp = (
      sin(dir.x * 6.0 + uWaveProgress * 4.0) *
      cos(dir.y * 5.0 - uWaveProgress * 3.2) *
      0.5 +
      sin(dir.z * 8.0 + uWaveProgress * 2.5) * 0.5
    ) * uIrregularity;

    vec3 displaced = position * (1.0 + disp);
    vec4 worldPos = modelMatrix * vec4(displaced, 1.0);
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vViewDirWorld = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const SHOCKWAVE_FRAG = /* glsl */ `
  precision highp float;

  uniform float uWaveProgress;
  uniform float uOpacity;
  uniform vec3 uColorInner;
  uniform vec3 uColorOuter;

  varying vec3 vNormalWorld;
  varying vec3 vViewDirWorld;

  void main() {
    if (uOpacity <= 0.004) discard;
    float facing = abs(dot(normalize(vNormalWorld), normalize(vViewDirWorld)));
    float limb = pow(1.0 - facing, 4.1);
    float band = smoothstep(0.08, 0.68, limb) * (0.22 + 0.78 * pow(limb, 1.5));
    vec3 col = mix(uColorOuter, uColorInner, pow(limb, 2.0));
    float alpha = band * uOpacity * (1.0 - smoothstep(0.75, 1.0, uWaveProgress));
    gl_FragColor = vec4(col * 1.38, alpha);
  }
`;

export const BLAST_PARTICLE_VERT = /* glsl */ `
  attribute vec3 aDirection;
  attribute float aSpeed;
  attribute float aSize;
  attribute float aDelay;
  attribute float aHeat;

  uniform float uBlastProgress;
  uniform float uPixelRatio;

  varying float vAlpha;
  varying float vHeat;

  void main() {
    float t = clamp((uBlastProgress - aDelay) / max(1.0 - aDelay, 0.001), 0.0, 1.0);
    float ease = 1.0 - pow(1.0 - t, 2.15);
    vec3 pos = position + aDirection * (aSpeed * ease);

    vHeat = aHeat * (1.0 - t * 0.68);
    vAlpha = smoothstep(0.0, 0.06, t) * (1.0 - smoothstep(0.74, 1.0, t));

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    float pSize = aSize * uPixelRatio * (46.0 / max(-mvPos.z, 1.0));
    gl_PointSize = clamp(pSize, 0.75, 13.0);
    gl_Position = projectionMatrix * mvPos;
  }
`;

export const BLAST_PARTICLE_FRAG = /* glsl */ `
  precision highp float;

  uniform vec3 uColorLow;
  uniform vec3 uColorHigh;

  varying float vAlpha;
  varying float vHeat;

  void main() {
    if (vAlpha <= 0.01) discard;
    float d = length(gl_PointCoord - 0.5);
    float core = 1.0 - smoothstep(0.0, 0.2, d);
    float halo = 1.0 - smoothstep(0.08, 0.5, d);
    float shape = core * 0.9 + halo * 0.24;
    if (shape <= 0.01) discard;

    vec3 col = mix(uColorLow, uColorHigh, clamp(vHeat, 0.0, 1.0));
    col = mix(col, vec3(1.0, 0.945, 0.839), smoothstep(0.78, 1.0, vHeat) * core * 0.72);
    gl_FragColor = vec4(col * 1.3, shape * vAlpha);
  }
`;
