// One long banana chip: a flat, curled and twisted strip with real thickness, skinned with a photo of our own chips.
// It can be drawn whole or as one of its two halves. Plain WebGL2, one mesh for every chip and crumb.
const ALONG = 44, ROUND = 14;

const VERT = `#version 300 es
in vec2 a; // along the chip, and around its cross-section
uniform vec2 screen, hub; uniform float far; // hub: the vanishing point, in the middle of the ring
uniform vec3 spot, spread; // where it is, and how far this half has moved away, in pixels
uniform vec4 shape;        // length in pixels, width and curl and twist against that length
uniform mat3 turn, tear;   // the whole chip, and what this half does on top of that
uniform float part, seed;
out vec2 uv; out vec3 n; out float s;
vec3 mid(float u) { float k = shape.z, x = (u - .5) * k; return abs(k) < .01 ? vec3(u - .5, 0, 0) : vec3(sin(x), 0, 1. - cos(x)) / k; }
vec3 place(vec2 q) {
  float u = q.x, t = q.y * 6.2831853, x = (u - .5) * shape.z;
  float ends = pow(max(0., 1. - pow(abs(u * 2. - 1.), 9.)), .5);
  float wide = shape.y * ends * (1. + .1 * sin(u * 9. + seed) + .05 * sin(u * 23. + seed * 2.));
  float roll = shape.w * (u - .5) + .25 * sin(u * 7. + seed);
  vec3 along = vec3(cos(x), 0, sin(x)), up = vec3(-sin(x), 0, cos(x)), side = vec3(0, 1, 0);
  vec3 across = side * cos(roll) + up * sin(roll), out_ = cross(along, across);
  float c = cos(t), e = sin(t);
  // Slightly hollow across, wavy along
  float cup = .22 * wide * c * c + .012 * sin(u * 13. + seed * 3.) * c;
  return mid(u) + across * c * wide + out_ * (cup + e * .0085 * ends);
}
void main() {
  vec2 e = vec2(.004, .01);
  vec2 q = vec2(clamp(a.x, .006, .994), a.y);
  vec3 m = cross(place(q + vec2(0, e.y)) - place(q - vec2(0, e.y)), place(q + vec2(e.x, 0)) - place(q - vec2(e.x, 0)));
  vec3 p = place(a), hold = mid(.5 + part * .25);
  p = turn * (tear * (p - hold) + hold);
  n = turn * tear * normalize(m + vec3(0, 0, 1e-7));
  uv = vec2(a.x, cos(a.y * 6.2831853) * .5 + .5); s = sin(a.y * 6.2831853);
  vec3 w = p * shape.x + spot + spread;
  float d = max(.05, 1. - w.z / far);
  vec2 flat_ = hub * d + w.xy - hub;
  gl_Position = vec4(flat_.x / screen.x * 2. - d, d - flat_.y / screen.y * 2., -w.z / far * .4 * d, d);
}`;

const FRAG = `#version 300 es
precision highp float;
in vec2 uv; in vec3 n; in float s; out vec4 o;
uniform sampler2D skin; uniform float part, seed, row;
void main() {
  // The break runs across in waves of different sizes, never straight
  float line = .5 + .014 * sin(uv.y * 8. + seed) + .007 * sin(uv.y * 21. + seed * 3.) + .0025 * sin(uv.y * 57. + seed * 5.);
  if (part != 0. && (uv.x - line) * part < 0.) discard;
  vec3 m = normalize(n), light = normalize(vec3(-.4, -.75, .6));
  bool inner = !gl_FrontFacing;
  vec2 at = vec2(s > 0. ? uv.x : 1. - uv.x, (row + .03 + .94 * uv.y) / 3.);
  vec3 c = texture(skin, at).rgb;
  c = pow(c, vec3(1.25)) * vec3(1.04, .86, .6);
  float lit = max(0., dot(m, light)), back = max(0., dot(-m, light));
  float gloss = pow(max(0., dot(m, normalize(light + vec3(0, 0, 1)))), 22.);
  c *= .8 + .46 * lit + .12 * back;
  c += vec3(1., .82, .5) * gloss * .2;
  // Fried a little darker along the rim, pale where it broke
  float rim = smoothstep(.8, 1., abs(uv.y * 2. - 1.));
  c *= 1. - .2 * rim;
  if (part != 0.) c = mix(c, vec3(1., .86, .5), .65 * smoothstep(.02, .0, abs(uv.x - line)));
  if (inner) c = vec3(.98, .8, .42);
  o = vec4(c, 1.);
}`;

export type Turn = readonly [yaw: number, pitch: number, roll: number];
export interface Draw { x: number; y: number; z: number; long: number; wide: number; curl: number; twist: number; turn: Turn; part: -1 | 0 | 1; tear: Turn; dx: number; dy: number; dz: number; seed: number; row: number }

/** Column by column, for WebGL. */
function matrix([yaw, pitch, roll]: Turn, to: Float32Array) {
  const a = Math.cos(yaw), b = Math.sin(yaw), c = Math.cos(pitch), d = Math.sin(pitch), e = Math.cos(roll), f = Math.sin(roll);
  to[0] = e * a - f * d * b; to[1] = f * a + e * d * b; to[2] = -c * b;
  to[3] = -f * c; to[4] = e * c; to[5] = d;
  to[6] = e * b + f * d * a; to[7] = f * b - e * d * a; to[8] = c * a;
  return to;
}

/** Returns null when WebGL is not available. */
export function createChips(canvas: HTMLCanvasElement, skin: HTMLImageElement) {
  const gl = canvas.getContext("webgl2", { antialias: true });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, code] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error(gl.getProgramInfoLog(program));
    return null;
  }
  gl.useProgram(program);
  const points: number[] = [], index: number[] = [];
  for (let i = 0; i <= ALONG; i++) for (let j = 0; j <= ROUND; j++) points.push(i / ALONG, j / ROUND);
  for (let i = 0; i < ALONG; i++) for (let j = 0; j < ROUND; j++) {
    const k = i * (ROUND + 1) + j;
    index.push(k, k + 1, k + ROUND + 1, k + 1, k + ROUND + 2, k + ROUND + 1);
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(index), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(program, "a");
  gl.enableVertexAttribArray(at);
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, skin);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.enable(gl.DEPTH_TEST);
  gl.frontFace(gl.CW); // y points down here, which mirrors the mesh
  const [screen, hub, far, spot, spread, shape, turn, tear, part, seed, row] =
    ["screen", "hub", "far", "spot", "spread", "shape", "turn", "tear", "part", "seed", "row"].map((name) => gl.getUniformLocation(program, name));
  const m = new Float32Array(9);
  return {
    resize(width: number, height: number, hubX: number, hubY: number) {
      const sharp = Math.min(devicePixelRatio, 1.5);
      canvas.width = Math.round(width * sharp);
      canvas.height = Math.round(height * sharp);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(screen, width, height);
      gl.uniform2f(hub, hubX, hubY);
      gl.uniform1f(far, Math.max(width, height) * 1.6);
    },
    clear() { gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); },
    draw(c: Draw) {
      gl.uniform3f(spot, c.x, c.y, c.z);
      gl.uniform3f(spread, c.dx, c.dy, c.dz);
      gl.uniform4f(shape, c.long, c.wide, c.curl, c.twist);
      gl.uniformMatrix3fv(turn, false, matrix(c.turn, m));
      gl.uniformMatrix3fv(tear, false, matrix(c.tear, m));
      gl.uniform1f(part, c.part);
      gl.uniform1f(seed, c.seed);
      gl.uniform1f(row, c.row);
      gl.drawElements(gl.TRIANGLES, index.length, gl.UNSIGNED_SHORT, 0);
    },
  };
}
