import * as THREE from 'three'

/**
 * The polycarbonate bubble as a reflection-only shell with its own, designed highlight.
 *
 * A sphere mirrors the whole studio, and the studio is a ring of strips built for the
 * lens: on the bubble that became a cage of hard bars round the module. Real bubbles in
 * the reference photos show one large soft highlight, a fainter copy from the inner
 * surface and a bright rim. So the bubble does not sample the environment: it draws one
 * soft window, placed relative to the viewer so it sits on the upper shoulder of the
 * bubble from every camera, plus a Fresnel rim, and breaks both with faint dust and
 * hairline scratches so the surface is not CG-clean.
 *
 * Blend is reflection + background x (1 - alpha), as for the lens elements, so the
 * module and the page stay visible through it. No transmission pass.
 */
export type BubbleOptions = {
  /** Peak brightness of the window highlight (scene-linear, before tone mapping). */
  highlight: number
  /** Brightness of the rim where the wall is seen edge-on. */
  rim: number
  /** Direction of the window in view space (x right, y up, z towards the viewer). */
  key: [number, number, number]
  /** Half-size of the window, as tangents of its half-angles. */
  size: [number, number]
  /** Veil the clear wall itself adds over what is behind it. */
  opacity: number
  /** Strength of dust and scratches, 0 = clean. */
  wear: number
  /** Half-width of the edge falloff, in the same units as `size`. */
  feather: number
}

const vertexShader = /* glsl */ `
  varying vec3 vViewNormal;
  varying vec3 vViewPosition;
  varying vec3 vLocal;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vViewPosition = mv.xyz;
    vViewNormal = normalMatrix * normal;
    vLocal = normalize(normal);
    gl_Position = projectionMatrix * mv;
  }
`

const fragmentShader = /* glsl */ `
  uniform float uHighlight;
  uniform float uRim;
  uniform vec3 uKey;
  uniform vec2 uSize;
  uniform float uOpacity;
  uniform float uWear;
  uniform float uCorner;
  uniform float uFeather;
  varying vec3 vViewNormal;
  varying vec3 vViewPosition;
  varying vec3 vLocal;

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
      mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y),
      f.z);
  }

  void main() {
    vec3 N = normalize(vViewNormal);
    vec3 V = normalize(-vViewPosition);
    if (dot(N, V) < 0.0) N = -N;
    float ndv = clamp(dot(N, V), 0.0, 1.0);
    vec3 R = reflect(-V, N);

    // the window: a soft rounded rectangle round the key direction, with a faint glazing bar
    vec3 L = normalize(uKey);
    vec3 T = normalize(cross(vec3(0.0, 1.0, 0.0), L));
    vec3 B = cross(L, T);
    float along = dot(R, L);
    vec2 q = vec2(dot(R, T), dot(R, B)) / max(along, 1e-3);
    // rounded rectangle with a short, definite falloff: the shape a softbox or a window
    // leaves on a clear dome (the sphere bends it by itself)
    vec2 d = abs(q) - uSize + uCorner;
    float sd = length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - uCorner;
    float window = step(0.0, along) * smoothstep(uFeather, -uFeather, sd);
    // brighter towards its top, as a lit panel is, and one faint glazing bar
    window *= 0.72 + 0.28 * smoothstep(-uSize.y, uSize.y, q.y);
    window *= 1.0 - 0.18 * smoothstep(0.035, 0.0, abs(q.x));

    float fresnel = pow(1.0 - ndv, 5.0);
    // a crisp line where the wall is seen edge-on, and a broad faint veil leading up to it
    float rim = pow(1.0 - ndv, 7.0) * 1.6 + pow(1.0 - ndv, 2.6) * 0.16;

    // wear: sparse dust specks and long hairline scratches, in the bubble's own frame
    float dust = smoothstep(0.90, 0.98, noise(vLocal * 210.0)) * 0.8 + smoothstep(0.86, 0.96, noise(vLocal * 70.0)) * 0.25;
    vec3 s = vec3(vLocal.x * 9.0 + vLocal.y * 5.0, vLocal.y * 260.0 - vLocal.x * 120.0, vLocal.z * 9.0);
    float scratch = smoothstep(0.945, 0.985, noise(s)) * (0.4 + 0.6 * noise(vLocal * 3.0));
    float haze = noise(vLocal * 6.0);
    // Wear is only resolved up close: once a speck is smaller than a pixel it is gone,
    // so the bubble is clean at landing distance and dusty when it fills the frame.
    float close = smoothstep(0.55, 0.12, length(fwidth(vLocal * 210.0)));
    float wear = uWear * close * (dust * 0.7 + scratch * 0.8);

    float light = window * uHighlight * (0.6 + 1.2 * fresnel) * (1.0 - uWear * 0.18 * haze - wear * 0.5);
    light += rim * uRim;
    // dust and scratches catch the light wherever there is some
    light += wear * (0.07 + 0.7 * window * uHighlight + 0.5 * rim * uRim);

    vec3 colour = vec3(0.96, 0.98, 1.0) * light;
    float alpha = uOpacity + 0.05 * window * uHighlight + 0.25 * rim * uRim + wear * 0.05;
    gl_FragColor = vec4(colour, clamp(alpha, 0.0, 1.0));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

export function createBubbleMaterial(options: BubbleOptions) {
  return new THREE.ShaderMaterial({
    name: 'BubbleGlass',
    vertexShader,
    fragmentShader,
    uniforms: {
      uHighlight: { value: options.highlight },
      uRim: { value: options.rim },
      uKey: { value: new THREE.Vector3(...options.key) },
      uSize: { value: new THREE.Vector2(...options.size) },
      uOpacity: { value: options.opacity },
      uWear: { value: options.wear },
      uCorner: { value: Math.min(options.size[0], options.size[1]) * 0.35 },
      uFeather: { value: options.feather },
    },
    transparent: true,
    side: THREE.DoubleSide,
    forceSinglePass: true,
    depthWrite: false,
    premultipliedAlpha: false,
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    blendSrcAlpha: THREE.OneFactor,
    blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
  })
}
