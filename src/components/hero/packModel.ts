// The pack photo wrapped around a puffed pouch, so it has real volume when it turns. Plain WebGL2, one mesh.
// Under the cursor the skin opens: first a blueprint drawing of the pack, then the chips inside.
import { fit, linked, onPhone } from "../phone";

const COLS = 36, ROWS = 56;
/** How many points the opening is made of; they trail behind the cursor and melt together. */
export const DROPS = 7;

const VERT = `#version 300 es
in vec3 a; // u, v, side (1 front, -1 back)
uniform vec3 turn; // yaw, pitch, roll
uniform float ratio, view;
out vec2 uv; out vec3 n; out vec3 n0; out float side;
float puff(vec2 p) {
  float across = pow(max(0., 1. - pow(abs(p.x * 2. - 1.), 2.4)), .8);
  float seal = smoothstep(.09, .5, p.y);           // flat at the zip, full lower down
  float foot = sqrt(max(0., 1. - pow(smoothstep(.86, 1., p.y), 2.)));
  return .19 * across * seal * foot + .004;
}
vec3 place(vec2 p) { return vec3((p.x * 2. - 1.) * ratio, 1. - p.y * 2., puff(p)); }
vec3 spin(vec3 p) {
  float c = cos(turn.z), s = sin(turn.z); p.xy = vec2(p.x * c - p.y * s, p.x * s + p.y * c);
  c = cos(turn.y); s = sin(turn.y); p.yz = vec2(p.y * c + p.z * s, p.z * c - p.y * s);
  c = cos(turn.x); s = sin(turn.x); p.xz = vec2(p.x * c + p.z * s, p.z * c - p.x * s);
  return p;
}
void main() {
  vec2 q = clamp(a.xy, .004, .996); float e = .004;
  vec3 dx = place(q + vec2(e, 0)) - place(q - vec2(e, 0)), dy = place(q - vec2(0, e)) - place(q + vec2(0, e));
  n0 = normalize(cross(dx, dy)); n0.z *= a.z; n = spin(n0);
  vec3 p = place(a.xy); p.z *= a.z; p = spin(p);
  uv = a.xy; side = a.z;
  float w = 5. - p.z;
  gl_Position = vec4(p.xy * 5. / view, -p.z * .5 * w / 5., w);
}`;

const FRAG = `#version 300 es
precision highp float;
in vec2 uv; in vec3 n; in vec3 n0; in float side; out vec4 o;
uniform sampler2D photo, inside;
uniform vec3 drops[7]; // x, y, radius, in pack heights
uniform vec2 lean;
uniform vec3 spice; // colour the masala gives the chips
uniform float ratio, time;
float ink(vec2 p) { return dot(textureLod(photo, p, 1.).rgb, vec3(.3, .55, .15)); }
// Distance to the melted edge of all drops, with a slow wobble so it never looks like a circle
float melt(vec2 p) {
  p += .014 * vec2(sin(p.y * 15. + time * 1.5) + .3 * sin(p.y * 29. - time * 1.9), cos(p.x * 16. - time * 1.3) + .3 * sin(p.x * 27. + time * 1.7));
  float sum = 0.;
  for (int i = 0; i < 7; i++) if (drops[i].z > .002) sum += exp(-26. * (length(p - drops[i].xy) - drops[i].z));
  return sum > 0. ? -log(sum) / 26. : 1.;
}
vec3 blueprint(vec2 p) {
  vec2 e = vec2(.0024 / ratio, .0024);
  float gx = ink(p + vec2(e.x, 0)) - ink(p - vec2(e.x, 0)), gy = ink(p + vec2(0, e.y)) - ink(p - vec2(0, e.y));
  vec2 cell = vec2(p.x * ratio, p.y) * 34., fine = abs(fract(cell) - .5), wide = abs(fract(cell / 4.) - .5);
  float grid = .16 * smoothstep(.45, .5, max(fine.x, fine.y)) + .22 * smoothstep(.485, .5, max(wide.x, wide.y));
  return mix(vec3(.05, .2, .62), vec3(.9, .96, 1.), min(1., grid + smoothstep(.1, .42, length(vec2(gx, gy)))));
}
void main() {
  vec4 c = texture(photo, uv);
  if (c.a < .02) discard;
  vec3 m = normalize(n), light = normalize(vec3(-.45, .6, .75));
  if (side < 0.) c.rgb = vec3(.06, .055, .055) * c.a;
  // The photo has its own light, so only the change caused by turning is added
  float shade = 1. + .55 * (dot(m, light) - dot(normalize(n0), light));
  float gloss = pow(max(0., dot(m, normalize(light + vec3(0, 0, 1)))), 26.);
  float rest = pow(max(0., dot(normalize(n0), normalize(light + vec3(0, 0, 1)))), 26.);
  float edge = 1.;
  vec2 here = vec2(uv.x * ratio, uv.y);
  if (side > 0. && drops[0].z > .002) edge = melt(here);
  if (edge < .06) {
    float soft = fwidth(edge) + .0008;
    // The chips lie deeper than the skin, so they slide a little against it and sit in its shadow
    vec3 chips = texture(inside, clamp((uv - .5) * .94 + .5 + lean, 0., 1.)).rgb * spice;
    float under = melt(here - vec2(.012, .02));
    chips *= mix(.38, 1.06, smoothstep(.004, -.05, under));
    vec3 draft = blueprint(uv);
    float band = .034 + .012 * sin(here.x * 23. + here.y * 17. + time);
    vec3 open = mix(chips, draft, smoothstep(-soft, soft, edge));
    float rim = 1. - smoothstep(.0015, .0015 + soft, abs(edge));
    open = mix(open, vec3(1), rim);
    float cover = 1. - smoothstep(band - soft, band + soft, edge);
    o = vec4(mix(c.rgb * clamp(shade, .45, 1.35) * (1. - .35 * smoothstep(band + .02, band, edge)), open * c.a, cover), c.a);
    return;
  }
  o = vec4(c.rgb * clamp(shade, .45, 1.35) + vec3(1., .96, .88) * max(0., gloss - rest * .6) * .26 * c.a, c.a);
}`;

/** `room` is how much bigger the square canvas is than the pack is tall. The photo of the inside is fetched after `calm`. Returns null when WebGL is not available. */
export async function createPack(canvas: HTMLCanvasElement, src: string, insideSrc: string, room: number, spice: readonly [number, number, number], alive: () => boolean, calm: Promise<void>) {
  const most = onPhone() ? 1.5 : 2;
  const gl = canvas.getContext("webgl2", { antialias: true, premultipliedAlpha: true });
  if (!gl) return null;
  const img = Object.assign(new Image(), { src });
  await img.decode();
  // React mounts twice in development and both mounts share this canvas; only the live one may set it up
  if (!alive()) return null;

  const program = gl.createProgram();
  for (const [type, code] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!(await linked(gl, program)) || !alive()) return null;
  gl.useProgram(program);

  const points: number[] = [], index: number[] = [];
  for (const side of [-1, 1]) {
    const base = points.length / 3;
    for (let r = 0; r <= ROWS; r++) for (let c = 0; c <= COLS; c++) points.push(c / COLS, r / ROWS, side);
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const k = base + r * (COLS + 1) + c;
      index.push(k, k + 1, k + COLS + 1, k + 1, k + COLS + 2, k + COLS + 1);
    }
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(index), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(program, "a");
  gl.enableVertexAttribArray(at);
  gl.vertexAttribPointer(at, 3, gl.FLOAT, false, 0, 0);

  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const sharp = gl.getExtension("EXT_texture_filter_anisotropic");
  const paint = (picture: HTMLImageElement, unit: number) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (sharp) gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 4);
  };
  paint(img, 0);
  // Chip-coloured until the photo of the inside is there; nobody sees it before touching a pack
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([226, 160, 58, 255]));
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  calm.then(async () => {
    const chips = Object.assign(new Image(), { src: fit(insideSrc, 640) });
    await chips.decode();
    if (alive() && !gl.isContextLost()) paint(chips, 1);
  }).catch(console.error);
  gl.uniform1i(gl.getUniformLocation(program, "photo"), 0);
  gl.uniform1i(gl.getUniformLocation(program, "inside"), 1);

  gl.uniform1f(gl.getUniformLocation(program, "ratio"), img.naturalWidth / img.naturalHeight);
  gl.uniform1f(gl.getUniformLocation(program, "view"), room);
  gl.uniform3f(gl.getUniformLocation(program, "spice"), ...spice);
  const [turn, drops, lean, clock] = ["turn", "drops", "lean", "time"].map((name) => gl.getUniformLocation(program, name));
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  return {
    resize(css: number) {
      canvas.width = canvas.height = Math.round(css * Math.min(devicePixelRatio, most));
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
    /** `opening` holds x, y and radius of every drop. */
    render(yaw: number, pitch: number, roll: number, opening: Float32Array, time: number) {
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform3f(turn, yaw, pitch, roll);
      gl.uniform3fv(drops, opening);
      gl.uniform2f(lean, yaw * -0.06, pitch * 0.04);
      gl.uniform1f(clock, time % 1000);
      gl.drawElements(gl.TRIANGLES, index.length, gl.UNSIGNED_SHORT, 0);
    },
  };
}
