// The 3D part of "From farm to pack": three green bananas, one of them peeled, sliced lengthwise, fried and dropped into the pack.
// One number drives all of it: 0 growing, 1 cutting, 2 frying, 3 packing. The skins are our own photos, unrolled.
import {
  AmbientLight, BackSide, BufferAttribute, BufferGeometry, CanvasTexture, type Material, DirectionalLight, FrontSide, Group, HemisphereLight, Mesh, MeshPhysicalMaterial, MeshStandardMaterial,
  NeutralToneMapping, PCFShadowMap, PerspectiveCamera, PMREMGenerator, Points, PointsMaterial, RepeatWrapping, Scene, SRGBColorSpace, type Texture, TextureLoader, WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { fit, nextFrame } from "../phone";

const { PI, sin, cos, abs, min, max, sqrt } = Math;
const clamp = (x: number) => min(1, max(0, x));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** 0 before a, 1 after b, smooth in between. */
const step = (a: number, b: number, s: number) => { const t = clamp((s - a) / (b - a)); return t * t * (3 - 2 * t); };

type Point = { x: number; y: number; z: number };
type Shape = (u: number, v: number, p: Point) => void;

/** A curved sheet whose shape can change: `shape` says where each point is, the normals follow from the neighbours. */
class Sheet {
  geometry = new BufferGeometry();
  private at: Float32Array; private normals: Float32Array; private grid: Float32Array;
  /** `from` and `to` are the part of the way round that this sheet covers; `round` when it closes on itself. */
  constructor(private nu: number, private nv: number, private from = 0, private to = 1, flip = false) {
    const count = (nu + 1) * (nv + 1), uv = new Float32Array(count * 2), index: number[] = [];
    this.at = new Float32Array(count * 3);
    this.normals = new Float32Array(count * 3);
    this.grid = new Float32Array((nu + 1) * (nv + 3) * 3);
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
      const k = i * (nv + 1) + j;
      uv[k * 2] = i / nu; uv[k * 2 + 1] = mix(from, to, j / nv);
      if (i < nu && j < nv) index.push(...(flip ? [k, k + 1, k + nv + 1, k + 1, k + nv + 2, k + nv + 1] : [k, k + nv + 1, k + 1, k + 1, k + nv + 1, k + nv + 2]));
    }
    this.sign = flip ? -1 : 1;
    this.geometry.setIndex(index);
    this.geometry.setAttribute("position", new BufferAttribute(this.at, 3));
    this.geometry.setAttribute("normal", new BufferAttribute(this.normals, 3));
    this.geometry.setAttribute("uv", new BufferAttribute(uv, 2));
  }
  private sign: number;
  set(shape: Shape) {
    const { nu, nv, grid: g, at, normals } = this, p = { x: 0, y: 0, z: 0 }, row = nv + 3;
    // One extra column on both sides, so sheets that meet have the same normal along the seam
    for (let i = 0; i <= nu; i++) for (let j = 0; j < row; j++) {
      shape(i / nu, this.from + ((j - 1) / nv) * (this.to - this.from), p);
      const k = (i * row + j) * 3;
      g[k] = p.x; g[k + 1] = p.y; g[k + 2] = p.z;
    }
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
      const k = (i * row + j + 1) * 3, a = (min(nu, i + 1) * row + j + 1) * 3, b = (max(0, i - 1) * row + j + 1) * 3, o = (i * (nv + 1) + j) * 3;
      const ux = g[a] - g[b], uy = g[a + 1] - g[b + 1], uz = g[a + 2] - g[b + 2];
      const vx = g[k + 3] - g[k - 3], vy = g[k + 4] - g[k - 2], vz = g[k + 5] - g[k - 1];
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      const l = Math.hypot(nx, ny, nz) * this.sign;
      if (abs(l) < 1e-7) { nx = i < nu / 2 ? -1 : 1; ny = nz = 0; } else { nx /= l; ny /= l; nz /= l; }
      at[o] = g[k]; at[o + 1] = g[k + 1]; at[o + 2] = g[k + 2];
      normals[o] = nx; normals[o + 1] = ny; normals[o + 2] = nz;
    }
    this.geometry.attributes.position.needsUpdate = this.geometry.attributes.normal.needsUpdate = true;
  }
}

/** Bends a straight thing of the given curvature. Returns [along, away]. */
const bend = (x: number, h: number, k: number): [number, number] => {
  if (abs(k) < 1e-3) return [x, h];
  const r = 1 / k, a = x * k;
  return [sin(a) * (r - h), r - cos(a) * (r - h)];
};

const CREAM = "#fff4cd", LONG = 6.2, BENT = 0.235, SLICES = 7, LAYER = 0.205;
/** Radius of a banana from its stem (0) to its tip (1). */
const radius = (u: number) => {
  const b = clamp((u - 0.075) / 0.9), body = 0.76 * Math.pow(max(0, 1 - Math.pow(abs(2 * b - 1), 2.7)), 0.62);
  const stem = 0.2 * (1 + 0.35 * step(0.03, 0, u)) * step(0.2, 0.12, u), tip = 0.115 * step(0.93, 0.965, u);
  return sqrt(body * body + stem * stem + tip * tip) * min(1, u * 200) * min(1, (1 - u) * 200);
};
const skinAt = (u: number, v: number) => { const t = v * 2 * PI, r = radius(u) * (1 + 0.045 * cos(5 * t) * step(0.1, 0.3, u) * step(1, 0.8, u)); return [r * sin(t), r * cos(t)]; };
const banana: Shape = (u, v, p) => {
  const [y, z] = skinAt(u, v), [x, away] = bend((u - 0.5) * LONG, z, BENT);
  // The stem bends a little more
  const s = step(0.2, 0, u);
  p.x = x; p.y = y; p.z = away + s * s * 0.35;
};
/** One of four strips of peel. `front`: how far it has been pulled off; `drop`: how far it has fallen. */
const peel = (part: number, front: number, drop: number): Shape => {
  const mid = ((part + 0.5) / 4) * 2 * PI, ny = sin(mid), nz = cos(mid), curl = 1.05 + 0.25 * (part % 2);
  return (u, v, p) => {
    banana(u, v, p);
    const w = (front - u) * LONG;
    if (w <= 0 && !drop) return;
    const [y, z] = skinAt(u, v), a = min(max(0, w) / curl, 2.5), rest = max(0, w) - a * curl;
    const away = curl * (1 - cos(a)) + rest * sin(a);
    const [x, zz] = bend((max(front, u) - 0.5) * LONG - curl * sin(a) - rest * cos(a), z + nz * away, BENT);
    p.x = x - drop * (1.5 - part); p.y = y + ny * away - drop * (11 + part * 2); p.z = zz + nz * drop * 3;
  };
};

/** One slice. `open` 0: a layer inside the banana, 1: a flat slice; `fry` 0: raw, 1: a curled chip. */
const slice = (k: number, open: number, fry: number): Shape => {
  const layer = (k - (SLICES - 1) / 2) * LAYER, seed = k * 1.7 + 0.4;
  // The outer layers are shorter: they start and end where the banana gets as thick as they are high
  let from = 0.09, to = 0.965;
  while (radius(from) * 0.9 < abs(layer) + 0.03) from += 0.004;
  while (radius(to) * 0.9 < abs(layer) + 0.03) to -= 0.004;
  const across = mix(BENT, 0.045 + 0.02 * sin(seed), open), curl = fry * (0.13 + 0.09 * sin(seed * 2.3)) * (k % 2 ? -1 : 1), twist = fry * (0.75 + 0.35 * sin(seed * 3.1)) * (k % 3 ? 1 : -1);
  return (u, v, p) => {
    const t = v * 2 * PI, c = cos(t), e = sin(t), r = radius(mix(from, to, u)) * 0.9;
    const inside = sqrt(max(0, r * r - layer * layer)) * min(1, u * 40, (1 - u) * 40);
    const flat = 0.6 * Math.pow(max(0, 1 - Math.pow(abs(2 * u - 1), 4.4)), 0.55) * (1 + 0.05 * sin(u * 8 + seed) + 0.025 * sin(u * 19 + seed * 2));
    let wide = mix(inside, flat, open) * (1 - 0.14 * fry) * (1 + fry * (0.07 * sin(u * 17 + seed * 5 + c * 2) + 0.04 * sin(u * 41 + seed)));
    if (wide < 0.002) wide = 0.002;
    const thick = mix(LAYER * 0.52, 0.07, open) * (1 - 0.25 * fry) * min(1, wide * 8);
    let z = c * wide, y = Math.sign(e) * sqrt(abs(e)) * thick;
    // Fried chips are hollow across, wavy along and rippled at the edge
    y += fry * (0.16 * c * c * wide + 0.055 * sin(u * 14 + seed * 3) * c + 0.05 * sin(u * 27 + seed) * c * c) + open * 0.02 * sin(u * 9 + seed);
    const a = twist * (u - 0.5) * 2, yy = y * cos(a) - z * sin(a);
    z = y * sin(a) + z * cos(a);
    const long = (mix(mix(from, to, u), u * 0.9 + 0.05, open) - 0.5) * LONG * (1 - 0.06 * fry);
    const [x1, z1] = bend(long, z, across), [x2, y2] = bend(x1, yy, curl);
    p.x = x2; p.y = y2; p.z = z1;
  };
};

const PACK_W = 4.3;
/** `mouth`: how far the top is pulled open. */
const pouch = (side: 1 | -1, ratio: number, mouth: number): Shape => (u, v, p) => {
  const e = 1 - Math.pow(abs(2 * u - 1), 2.6), full = Math.pow(max(0, sin(PI * clamp((1 - v - 0.12) / 0.92))), 0.55);
  const crease = 0.018 * sin(u * 11 + v * 7) * e + 0.012 * sin(u * 23 - v * 17) * e;
  p.x = side * (u - 0.5) * PACK_W * (1 - 0.05 * mouth * step(0.75, 1, v));
  p.y = (v - 0.5) * PACK_W * ratio;
  p.z = side * (0.02 + 0.46 * e * full + crease * full + mouth * 0.6 * e * step(0.6, 1, v));
};

/** Where every chip floats in the oil: x, y, z, then its turn. */
const AFLOAT = [
  [0.8, -3.1, 0.5, 0.7, 0.35, -0.5], [-0.8, -1.9, 1.5, 0.95, 0.15, -0.3], [0.9, -1.2, -1.3, 1.35, -0.3, 0.6], [0.35, -0.1, 1.1, 0.6, 0.25, -0.42],
  [-0.7, 0.9, -0.4, 0.75, -0.2, -0.36], [0.75, 1.5, -1.5, 1.2, 0.4, 0.66], [0.1, 2.75, 0.2, 0.85, -0.2, -0.08],
];

function dot(draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  draw(c.getContext("2d")!);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}
const bubble = () => dot((g) => {
  const r = g.createRadialGradient(32, 32, 6, 32, 32, 30);
  r.addColorStop(0, "rgb(255 214 130 / 0.1)"); r.addColorStop(0.72, "rgb(255 205 110 / 0.22)"); r.addColorStop(0.93, "rgb(255 232 170 / 0.85)"); r.addColorStop(1, "rgb(255 232 170 / 0)");
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  g.fillStyle = "rgb(255 250 230 / 0.95)"; g.beginPath(); g.ellipse(22, 20, 6, 4, -0.7, 0, 7); g.fill();
});
const crystal = () => dot((g) => { g.translate(32, 32); g.rotate(0.5); g.fillStyle = "#fff"; g.fillRect(-15, -13, 30, 26); g.fillStyle = "rgb(205 214 224)"; g.fillRect(-15, 3, 30, 10); });

/** `lite`: smaller pictures and fewer points, for phones. Loads the photos and returns the scene, or throws when WebGL or a photo is missing. */
export async function createProcess(canvas: HTMLCanvasElement, front: string, lite: boolean) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  // Reading the compiler log blocks the page for half a second
  renderer.debug.checkShaderErrors = process.env.NODE_ENV === "development";
  const loader = new TextureLoader();
  const load = async (src: string) => { const t = await loader.loadAsync(src); t.colorSpace = SRGBColorSpace; t.anisotropy = min(8, renderer.capabilities.getMaxAnisotropy()); return t; };
  let green: Texture, raw: Texture, fried: Texture, face: Texture, rear: Texture;
  try {
    [green, raw, fried, face, rear] = await Promise.all(["/img/real/skin-green.webp", "/img/real/skin-raw.webp", "/img/real/skin-fried.webp", front, "/img/pack-back.webp"].map((src, i) => load(i < 3 ? src : fit(src, 640))));
  } catch (error) { renderer.dispose(); throw error; }
  green.wrapT = raw.wrapT = RepeatWrapping;

  renderer.toneMapping = NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  const scene = new Scene(), camera = new PerspectiveCamera(26, 1, 5, 60);
  camera.position.z = 5 / Math.tan((13 * PI) / 180); // the view is 10 units high
  // A whole room of reflected light, or on a phone just a bright sky over a warm floor
  let room: Texture | undefined;
  if (lite) scene.add(new HemisphereLight("#fff8ec", "#a98a5e", 1.25));
  else {
    const studio = new PMREMGenerator(renderer);
    room = studio.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = room;
    scene.environmentIntensity = 0.42;
    studio.dispose();
  }
  await nextFrame();
  const sun = new DirectionalLight("#fff1dc", 2.5), rim = new DirectionalLight("#ffd9a0", 1.1);
  sun.position.set(-6, 10, 11); rim.position.set(7, 3, -6);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(lite ? 512 : 1024);
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 34 });
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 4;
  scene.add(sun, rim, new AmbientLight("#fff", 0.25));

  const mesh = (geometry: BufferGeometry, material: Material, parent: Group) => {
    const m = new Mesh(geometry, material);
    m.castShadow = m.receiveShadow = true;
    m.frustumCulled = false;
    parent.add(m);
    return m;
  };

  // Bananas. Stem and tip are darker than the peel, painted on through the vertex colours
  const peelSkin = new MeshPhysicalMaterial({ map: green, bumpMap: green, bumpScale: 0.6, roughness: 0.46, clearcoat: lite ? 0 : 0.25, clearcoatRoughness: 0.4, vertexColors: true });
  const lining = new MeshStandardMaterial({ color: "#efe3b0", roughness: 0.8, side: BackSide });
  const paint = (sheet: Sheet, nu: number, nv: number) => {
    const c = new Float32Array((nu + 1) * (nv + 1) * 3);
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
      const u = i / nu, k = (i * (nv + 1) + j) * 3, dark = max(step(0.05, 0.0, u), step(0.955, 0.985, u)), pale = step(0.24, 0.06, u) * 0.35;
      c[k] = mix(1 + pale * 0.7, 0.42, dark); c[k + 1] = mix(1 + pale * 0.1, 0.2, dark); c[k + 2] = mix(1, 0.3, dark);
    }
    sheet.geometry.setAttribute("color", new BufferAttribute(c, 3));
  };
  const long = lite ? 48 : 72;
  const bunch = new Group(), tilt = new Group();
  bunch.add(tilt); scene.add(bunch);
  const whole = new Sheet(long, lite ? 20 : 30);
  whole.set(banana); paint(whole, long, lite ? 20 : 30);
  const others = [-1, 1].map((side) => { const g = new Group(); g.userData.side = side; mesh(whole.geometry, peelSkin, g); tilt.add(g); return g; });
  const strips = [0, 1, 2, 3].map((i) => {
    const s = new Sheet(long, lite ? 5 : 8, i / 4, (i + 1) / 4);
    paint(s, long, lite ? 5 : 8);
    mesh(s.geometry, peelSkin, tilt); mesh(s.geometry, lining, tilt);
    return s;
  });

  await nextFrame();

  // Peeled and still whole. The cut runs along it and leaves the slices behind
  const bare = new Sheet(long, 24), flesh = new MeshPhysicalMaterial({ color: CREAM, map: raw, bumpMap: raw, bumpScale: 1.2, roughness: 0.6, clearcoat: lite ? 0 : 0.12, clearcoatRoughness: 0.5 });
  bare.set((u, v, p) => { const t = v * 2 * PI, q = radius(mix(0.09, 0.965, u)) * 0.915 * sqrt(min(1, u * 24, (1 - u) * 24)), [x, away] = bend((mix(0.09, 0.965, u) - 0.5) * LONG, q * cos(t), BENT); p.x = x; p.y = q * sin(t); p.z = away; });
  const nude = mesh(bare.geometry, flesh, tilt), every = bare.geometry.index!.count;

  // Slices: the raw photo turns into the fried one
  const fry = { value: 0 };
  const cooked = flesh.clone();
  cooked.onBeforeCompile = (shader) => {
    shader.uniforms.fry = fry; shader.uniforms.fried = { value: fried };
    shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nattribute vec2 hot; varying vec2 vHot;").replace("#include <uv_vertex>", "#include <uv_vertex>\nvHot = hot;");
    shader.fragmentShader = shader.fragmentShader.replace("#include <common>", "#include <common>\nuniform sampler2D fried; uniform float fry; varying vec2 vHot;").replace("#include <map_fragment>", `
      vec3 pale = texture2D(map, vMapUv).rgb, gold = texture2D(fried, vHot).rgb;
      float edge = smoothstep(.6, 1., abs(cos(vMapUv.y * 6.2831853)));
      gold = pow(gold, vec3(1.12)) * vec3(1.12, .92, .7) * (1. - .3 * edge);
      // The edge browns first
      diffuseColor.rgb = mix(diffuseColor.rgb * pale, gold, smoothstep(0., 1., fry * 1.5 - .5 * (1. - edge)));`);
  };
  const pile = new Group();
  scene.add(pile);
  const chips = Array.from({ length: SLICES }, (_, k) => {
    const s = new Sheet(lite ? 40 : 64, lite ? 12 : 20), uv = s.geometry.attributes.uv, hot = new Float32Array(uv.count * 2);
    for (let i = 0; i < uv.count; i++) {
      const u = uv.getX(i), v = uv.getY(i), across = cos(v * 2 * PI) * 0.5 + 0.5, half = (v % 1) < 0.5 ? 0 : 1;
      hot[i * 2] = k % 2 ? u : 1 - u; hot[i * 2 + 1] = ((k + half) % 2) * 0.5 + 0.02 + across * 0.46;
      const along = 0.02 + ((k * 3) % SLICES) * 0.045 + u * 0.68; // another part of the photo for each slice
      uv.setXY(i, k % 2 ? along : 1 - along, (k % 3 ? across : 1 - across) * 0.96 + 0.02);
    }
    s.geometry.setAttribute("hot", new BufferAttribute(hot, 2));
    return { sheet: s, mesh: mesh(s.geometry, cooked, pile), key: "" };
  });

  await nextFrame();

  // Pack
  const pack = new Group(), size = (t: Texture) => { const i = t.image as { width: number; height: number }; return i.height / i.width; }, ratio = size(face);
  scene.add(pack);
  const foil = new MeshStandardMaterial({ color: "#6d6a64", roughness: 0.35, metalness: 0.75, side: BackSide });
  const sides = ([[1, face], [-1, rear]] as const).map(([side, map]) => {
    const s = new Sheet(lite ? 20 : 30, lite ? 28 : 44, 0, 1), art = new MeshPhysicalMaterial({ map, alphaTest: 0.5, roughness: 0.42, clearcoat: lite ? 0 : 0.35, clearcoatRoughness: 0.3, side: FrontSide });
    mesh(s.geometry, art, pack);
    const inner = mesh(s.geometry, foil, pack);
    inner.scale.setScalar(0.985);
    return { s, side };
  });

  // Bubbles in the oil, then salt
  const seeds = Array.from({ length: 170 }, (_, i) => { const r = (n: number) => { const x = sin(i * 127.1 + n * 311.7) * 43758.5453; return x - Math.floor(x); }; return [r(1), r(2), r(3), r(4)]; });
  const cloud = (from: number, to: number, size_: number, map: Texture) => {
    const g = new BufferGeometry(), at = new BufferAttribute(new Float32Array((to - from) * 3), 3);
    g.setAttribute("position", at);
    const material = new PointsMaterial({ map, size: size_ * 4.3, transparent: true, depthWrite: false, opacity: 0 }), points = new Points(g, material);
    points.frustumCulled = false;
    scene.add(points);
    return { at, material, points, seeds: seeds.slice(from, to) };
  };
  const round = bubble(), grain = crystal();
  const bubbles = [cloud(0, 16, 0.44, round), cloud(16, 46, 0.24, round), cloud(46, 100, 0.11, round)], salt = cloud(100, 170, 0.09, grain);

  let peeled = "", mouthWas = -1, roomy = 1, spread = 9, frame = 0;
  // Drawing the shadows costs as much as the scene, so a phone renews them every third frame
  renderer.shadowMap.autoUpdate = !lite;

  const made = {
    /** Middle of the scene as a share of the canvas, and how much of it the scene may fill. */
    resize(width: number, height: number, x: number, y: number, wide: number, high: number) {
      renderer.setPixelRatio(min(devicePixelRatio, lite ? 1.25 : 1.5));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.setViewOffset(width, height, (0.5 - x) * width, (0.5 - y) * height, width, height);
      camera.updateProjectionMatrix();
      const view = (10 * width) / height;
      roomy = min((wide * view) / 6.1, (high * 10) / 7.5);
      spread = view;
    },
    draw(s: number, time: number) {
      const t = time, drift = sin(t * 0.7) * 0.04;
      const leave = step(0.32, 0.62, s), pull = step(0.4, 0.74, s), fall = step(0.7, 0.9, s), open = step(0.76, 1, s);
      const cook = step(1.45, 1.95, s), loose = step(1.36, 1.92, s), gather = step(2.32, 2.62, s);
      const rise = step(2.38, 2.68, s), shut = step(2.84, 2.96, s), grow = step(2.78, 3.02, s);

      // Growing: the bunch turns, two bananas leave, the third is peeled
      bunch.visible = s < 0.95;
      if (bunch.visible) {
        bunch.scale.setScalar(roomy * mix(1.12, 1, pull));
        bunch.rotation.set(0.12, mix(-1.25, 0.42, step(-0.9, 0.36, s)) * (1 - step(0.4, 0.7, s)) + drift, mix(-0.16, 0, pull));
        tilt.rotation.x = mix(-1.42, 0, step(0.42, 0.86, s));
        others.forEach((g) => {
          const { side } = g.userData;
          g.visible = leave < 1;
          g.position.set(leave * 3 * side, side * 1.3 + leave * 5 * side, -0.12 - leave * 9);
          g.rotation.set(side * 0.1, 0, side * 0.1 + leave * side);
        });
        const cut = 1 - step(0.69, 0.78, s);
        nude.visible = pull > 0 && cut > 0;
        bare.geometry.setDrawRange(0, Math.floor((every * cut) / 144) * 144);
        const key = `${pull.toFixed(4)} ${fall.toFixed(4)}`;
        if (key !== peeled) { peeled = key; strips.forEach((sheet, i) => sheet.set(peel(i, pull * 1.02, fall))); }
      }

      // Cutting, frying and falling into the pack
      pile.visible = s > 0.68 && s < 2.96;
      pile.scale.setScalar(roomy);
      if (pile.visible) {
        fry.value = cook;
        chips.forEach(({ sheet, mesh: m }, k) => {
          const key = `${open.toFixed(4)} ${cook.toFixed(4)}`;
          if (chips[k].key !== key) { chips[k].key = key; sheet.set(slice(k, open, cook)); }
          const a = AFLOAT[k], up = k - (SLICES - 1) / 2, own = step(0.76 + (SLICES - 1 - k) * 0.012, 0.93 + (SLICES - 1 - k) * 0.012, s);
          const spin = (s - 2) * (0.5 + 0.12 * k) * (k % 2 ? 1 : -1) * loose, bob = loose * (1 - gather);
          let x = mix(0.12 * sin(k * 2.6) * own, a[0], loose), y = mix(mix(up * LAYER, up * 0.98, own), a[1] + bob * 0.12 * sin(t * 1.1 + k * 1.9), loose), z = mix(0, a[2], loose);
          let rx = mix(own * 1.12, a[3] + spin * 0.7, loose), ry = mix(0, a[4] + spin * 0.5, loose), rz = mix(0.05 * sin(k * 1.9) * own, a[5] + bob * 0.05 * sin(t * 0.8 + k), loose), scale = 1;
          // Together above the pack, on edge, then down one after the other
          const down = step(2.6 + k * 0.022, 2.76 + k * 0.022, s);
          x = mix(x, 0.32 * sin(k * 2.2), gather); y = mix(y, 2.45 + up * 0.34, gather) - down * (4.6 + up * 0.34); z = mix(z, 0, gather);
          rx = mix(rx, 1.35, gather); ry = mix(ry, 0, gather); rz = mix(rz, 0.5 * sin(k * 2.9), gather); scale = mix(1, 0.4, gather) * (1 - 0.6 * step(0.25, 0.6, down));
          if (s < 0.9) { const lie = mix(-1.42, 0, step(0.42, 0.86, s)); const c = cos(lie), d = sin(lie); [y, z] = [y * c - z * d, y * d + z * c]; rx += lie; rz += mix(-0.16, 0, pull); }
          m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.scale.setScalar(scale);
          m.visible = down < 0.72; // well inside the pack by then
        });
      }

      // Packing: it comes up turning, showing its back first, and stands open under the chips
      pack.visible = s > 2.36;
      if (pack.visible) {
        const mouth = step(2.5, 2.64, s) * (1 - shut), high = PACK_W * ratio, small = mix(0.66, 1.04, grow) * min(1, 7 / high);
        if (mouth !== mouthWas) { mouthWas = mouth; sides.forEach(({ s: sheet, side }) => sheet.set(pouch(side, ratio, mouth))); }
        pack.scale.setScalar(roomy * small);
        pack.position.set(0, roomy * (mix(-9, mix(-1.75, 0, grow), rise) + drift), 0);
        pack.rotation.set(mix(0.16, 0.02, grow), mix(-4.4, -0.16, rise) + 0.3 * step(2.9, 3.35, s) + drift, mix(0, 0.035, grow));
      }

      const heat = step(1.5, 1.85, s) * (1 - step(2.35, 2.55, s));
      bubbles.forEach(({ at, material, points, seeds: own }, n) => {
        points.visible = heat > 0;
        if (!heat) return;
        material.opacity = heat * 0.8;
        own.forEach(([a, b, c, d], i) => at.setXYZ(i, (a - 0.5) * (n ? spread * 1.7 : 9) + sin(t * (1 + d) + i) * 0.1, ((b * 13 + t * (0.35 + d * 0.5) + s * 5) % 13) - 6.5, (c - 0.5) * 7));
        at.needsUpdate = true;
      });
      const pinch = step(2.4, 2.5, s) * (1 - step(2.74, 2.82, s));
      salt.points.visible = pinch > 0;
      if (pinch) {
        salt.material.opacity = pinch;
        salt.seeds.forEach(([a, b, c, d], i) => { const y = (b * 5 + 5 - ((t * (1.6 + d) + s * 9) % 5)) % 5; salt.at.setXYZ(i, (a - 0.5) * 2.6 * roomy, (y - 0.1) * roomy, (c - 0.5) * 1.6 * roomy); });
        salt.at.needsUpdate = true;
      }
      if (lite && frame++ % 3 === 0) renderer.shadowMap.needsUpdate = true;
      renderer.render(scene, camera);
    },
    dispose() {
      scene.traverse((o) => {
        if (!(o instanceof Mesh || o instanceof Points)) return;
        o.geometry.dispose();
        (o.material as Material).dispose();
      });
      [green, raw, fried, face, rear, round, grain, room].forEach((x) => x?.dispose());
      renderer.dispose();
      // Phones allow only a few of these at once
      renderer.forceContextLoss();
    },
  };
  // Get everything onto the graphics card in small portions, before it is on the screen
  await renderer.compileAsync(scene, camera);
  for (const picture of [green, raw, fried, face, rear]) { renderer.initTexture(picture); await nextFrame(); }
  for (const s of [0.6, 0.9, 2, 2.7]) { made.draw(s, 0); await nextFrame(); }
  return made;
}
