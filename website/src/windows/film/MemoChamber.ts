// Draws the chamber with WebGL: every chair is the same solid shape, put in 535 places,
// with one light and real shadows.
import { bench, chair, desk, sheet, tiers, type Shape } from "./MemoShapes";
import { HOUSE, SENATE } from "./MemoSeats";

/** Numbers per thing: x, y, z, turn, size, red, green, blue, glass. */
export const EACH = 9;
export type View = {
  /** The point looked at, and where on the canvas it goes. */
  x: number;
  y: number;
  z: number;
  cx: number;
  cy: number;
  turn: number;
  tilt: number;
  /** Pixels per unit at that point. */
  zoom: number;
};
export type Colors = { bg: number[]; ink: number[]; white: number[] };
export type Picture = {
  w: number;
  h: number;
  dpr: number;
  view: View;
  /** How far each row of steps has come out of the floor. */
  rows: Float32Array;
  chairs: Float32Array;
  benches: Float32Array;
  desks: Float32Array;
  showBenches: boolean;
  /** Some of the chairs are see-through. */
  glass: boolean;
  /** The memo's pages: x, y, z, turn, half its width, curl, and 1 if it is there. */
  pages: number[][];
  /** The line at 60: from x, z to x, z, height, how much it shows. */
  line: number[];
  /** How far the light reaches. */
  reach: number;
};

const VERTEX = `#version 300 es
layout(location=0) in vec3 at; layout(location=1) in vec3 normal; layout(location=2) in float extra;
layout(location=3) in vec4 place; layout(location=4) in vec4 look; layout(location=5) in float glass;
uniform mat4 camera, light; uniform int kind; uniform float rows[11]; uniform vec4 page; uniform vec2 curl; uniform float line[5];
out vec3 world, n; out vec3 paint; out float dark, see; out vec2 uv; out vec4 lit;
void main() {
  vec3 p = at; n = normal; dark = extra; paint = look.yzw; see = glass; uv = at.xz * .5 + .5;
  if (kind == 0) {
    float c = cos(place.w), s = sin(place.w);
    p = vec3(c*p.x + s*p.z, p.y, c*p.z - s*p.x) * look.x + place.xyz;
    n = vec3(c*n.x + s*n.z, n.y, c*n.z - s*n.x);
  } else if (kind == 1) { p = vec3(p.x*150., 0., p.z*150.);
  } else if (kind == 2) { float up = rows[int(extra + .5)]; p.y = p.y * up - .012; dark = up;
  } else if (kind == 3) {
    float lift = curl.x * max(0., p.x*.6 + p.z - .7);
    p = vec3(p.x, lift, p.z * 1.294) * curl.y;
    n = normalize(vec3(-curl.x * step(.01, lift) * .4, 1., -curl.x * step(.01, lift)));
    float c = cos(page.w), s = sin(page.w);
    p = vec3(c*p.x + s*p.z, p.y, c*p.z - s*p.x) + page.xyz;
    n = vec3(c*n.x + s*n.z, n.y, c*n.z - s*n.x);
  } else { p = vec3(mix(line[0], line[2], uv.x), uv.y * line[4], mix(line[1], line[3], uv.x)); }
  world = p; lit = light * vec4(p, 1.); gl_Position = camera * vec4(p, 1.);
}`;
const FRAGMENT = `#version 300 es
precision highp float; precision highp int; precision highp sampler2DShadow;
in vec3 world, n; in vec3 paint; in float dark, see; in vec2 uv; in vec4 lit;
uniform int kind; uniform bool ghosts, casting; uniform vec3 bg, ink, white, eye; uniform float soft, shown;
uniform sampler2DShadow shade; uniform sampler2D print; out vec4 color;
const vec3 SUN = normalize(vec3(-.55, 1., .5));
float sun(vec3 normal) {
  vec3 q = lit.xyz * .5 + .5;
  if (q.x < 0. || q.x > 1. || q.y < 0. || q.y > 1. || q.z > 1.) return 1.;
  float sum = 0.;
  for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++)
    sum += texture(shade, vec3(q.xy + vec2(x, y) * soft, q.z - .0012));
  vec2 edge = smoothstep(.5, .42, abs(q.xy - .5));
  return mix(1., sum / 9., edge.x * edge.y);
}
void main() {
  if (casting) { if (see > .5) discard; color = vec4(1.); return; }
  if (kind == 4) { color = vec4(ink, shown * (.1 + .75 * smoothstep(.965, .985, uv.y) + .5 * smoothstep(.03, .0, uv.y))); return; }
  vec3 normal = normalize(n);
  vec3 toEye = normalize(eye - world);
  float s = sun(normal);
  float face = max(dot(normal, SUN), 0.);
  if (kind == 1) { color = vec4(mix(bg * mix(vec3(.6, .67, .82), vec3(1.), .18), bg, s), 1.); return; }
  vec3 base = kind == 2 ? mix(bg, mix(bg, white, .62), clamp(dark * 1.4, 0., 1.)) : paint;
  if (kind == 0) base = mix(base, ink, dark * .62);
  if (kind == 3) base = texture(print, uv).rgb * vec3(.96, .965, .98);
  // Pale things take the blue of the room in their shade. Strong colors stay clean.
  float strong = max(base.r, max(base.g, base.b)) - min(base.r, min(base.g, base.b));
  vec3 low = mix(vec3(.6, .67, .81), vec3(.68, .67, .68), min(1., strong * 2.));
  vec3 sky = mix(low, vec3(.8, .82, .86), normal.y * .5 + .5);
  vec3 c = base * (sky + vec3(.3, .28, .24) * face * s);
  if (kind == 2) c = mix(bg, c, clamp(dark * 3., 0., 1.));
  if (kind == 0) {
    float rim = pow(1. - max(dot(normal, toEye), 0.), 3.);
    vec3 half_ = normalize(SUN + toEye);
    c += rim * .16 * vec3(.8, .9, 1.) + pow(max(dot(normal, half_), 0.), 40.) * .2 * s;
    if (see > .01) {
      if (!ghosts) discard;
      float edge = .3 + .7 * pow(1. - abs(dot(normal, toEye)), 1.3);
      color = vec4(mix(mix(c, white, see * .35), paint * .9, edge * see), mix(1., edge, see)); return;
    }
    if (ghosts) discard;
  }
  color = vec4(c, 1.);
}`;

type Mesh = {
  array: WebGLVertexArrayObject;
  count: number;
  buffer?: WebGLBuffer;
};
const SHADE = 2048;

const times = (a: Float32Array, b: Float32Array, to: Float32Array) => {
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++)
      to[c * 4 + r] =
        a[r] * b[c * 4] +
        a[4 + r] * b[c * 4 + 1] +
        a[8 + r] * b[c * 4 + 2] +
        a[12 + r] * b[c * 4 + 3];
};
/** Turns the world so that `back` points at the eye. */
const facing = (
  to: Float32Array,
  back: number[],
  right: number[],
  eye: number[],
) => {
  const up = [
    back[1] * right[2] - back[2] * right[1],
    back[2] * right[0] - back[0] * right[2],
    back[0] * right[1] - back[1] * right[0],
  ];
  [right, up, back].forEach((axis, r) => {
    for (let c = 0; c < 3; c++) to[c * 4 + r] = axis[c];
    to[12 + r] = -(axis[0] * eye[0] + axis[1] * eye[1] + axis[2] * eye[2]);
    to[r * 4 + 3] = 0;
  });
  to[15] = 1;
};

export class Chamber {
  private g: WebGL2RenderingContext;
  private program: WebGLProgram;
  private names = new Map<string, WebGLUniformLocation | null>();
  private chair: Mesh;
  /** The same chairs with fewer corners, for the shadows and from far away. */
  private plainChair: Mesh;
  private bench: Mesh;
  private desk: Mesh;
  private tiers: Mesh;
  private flat: Mesh;
  private shade: WebGLTexture;
  private target: WebGLFramebuffer;
  private prints: WebGLTexture[];
  private camera = new Float32Array(16);
  private light = new Float32Array(16);
  private turned = new Float32Array(16);
  private lens = new Float32Array(16);
  eye = [0, 0, 0];

  static make(canvas: HTMLCanvasElement) {
    const g = canvas.getContext("webgl2", { antialias: true, alpha: false });
    return g && !g.isContextLost() ? new Chamber(g) : null;
  }
  private constructor(g: WebGL2RenderingContext) {
    this.g = g;
    this.program = g.createProgram();
    for (const [type, source] of [
      [g.VERTEX_SHADER, VERTEX],
      [g.FRAGMENT_SHADER, FRAGMENT],
    ] as const) {
      const shader = g.createShader(type)!;
      g.shaderSource(shader, source);
      g.compileShader(shader);
      if (!g.getShaderParameter(shader, g.COMPILE_STATUS))
        console.error(g.getShaderInfoLog(shader));
      g.attachShader(this.program, shader);
    }
    g.linkProgram(this.program);
    g.useProgram(this.program);
    this.chair = this.mesh(chair(true), SENATE);
    this.plainChair = this.mesh(chair(false), SENATE, this.chair.buffer);
    this.bench = this.mesh(bench(), HOUSE);
    this.desk = this.mesh(desk(), SENATE);
    this.tiers = this.mesh(tiers());
    this.flat = this.mesh(sheet(16));
    this.shade = g.createTexture();
    g.bindTexture(g.TEXTURE_2D, this.shade);
    g.texStorage2D(g.TEXTURE_2D, 1, g.DEPTH_COMPONENT24, SHADE, SHADE);
    g.texParameteri(
      g.TEXTURE_2D,
      g.TEXTURE_COMPARE_MODE,
      g.COMPARE_REF_TO_TEXTURE,
    );
    for (const end of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER])
      g.texParameteri(g.TEXTURE_2D, end, g.LINEAR);
    this.target = g.createFramebuffer();
    g.bindFramebuffer(g.FRAMEBUFFER, this.target);
    g.framebufferTexture2D(
      g.FRAMEBUFFER,
      g.DEPTH_ATTACHMENT,
      g.TEXTURE_2D,
      this.shade,
      0,
    );
    // White paper, until the pages load
    this.prints = [0, 1].map(() => {
      const print = g.createTexture();
      g.bindTexture(g.TEXTURE_2D, print);
      g.texImage2D(
        g.TEXTURE_2D,
        0,
        g.RGBA,
        1,
        1,
        0,
        g.RGBA,
        g.UNSIGNED_BYTE,
        new Uint8Array([255, 255, 255, 255]),
      );
      return print;
    });
    g.uniform1i(this.at("shade"), 0);
    g.uniform1i(this.at("print"), 1);
    g.enable(g.DEPTH_TEST);
  }
  private at(name: string) {
    if (!this.names.has(name))
      this.names.set(name, this.g.getUniformLocation(this.program, name));
    return this.names.get(name)!;
  }
  private mesh(shape: Shape, places = 0, shared?: WebGLBuffer): Mesh {
    const g = this.g;
    const array = g.createVertexArray();
    g.bindVertexArray(array);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
    g.bufferData(g.ARRAY_BUFFER, new Float32Array(shape), g.STATIC_DRAW);
    [3, 3, 1].forEach((size, i) => {
      g.enableVertexAttribArray(i);
      g.vertexAttribPointer(i, size, g.FLOAT, false, 28, [0, 12, 24][i]);
    });
    const count = shape.length / 7;
    if (!places) return { array, count };
    const buffer = shared ?? g.createBuffer();
    g.bindBuffer(g.ARRAY_BUFFER, buffer);
    if (!shared)
      g.bufferData(g.ARRAY_BUFFER, places * EACH * 4, g.DYNAMIC_DRAW);
    [4, 4, 1].forEach((size, i) => {
      g.enableVertexAttribArray(3 + i);
      g.vertexAttribPointer(
        3 + i,
        size,
        g.FLOAT,
        false,
        EACH * 4,
        [0, 16, 32][i],
      );
      g.vertexAttribDivisor(3 + i, 1);
    });
    return { array, count, buffer };
  }
  setPage(n: number, image: HTMLImageElement) {
    const g = this.g;
    g.activeTexture(g.TEXTURE1);
    g.bindTexture(g.TEXTURE_2D, this.prints[n]);
    g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, image);
    g.generateMipmap(g.TEXTURE_2D);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR);
    const sharp = g.getExtension("EXT_texture_filter_anisotropic");
    if (sharp)
      g.texParameterf(g.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  }
  setColors({ bg, ink, white }: Colors) {
    const g = this.g;
    g.uniform3fv(this.at("bg"), bg);
    g.uniform3fv(this.at("ink"), ink);
    g.uniform3fv(this.at("white"), white);
    g.clearColor(bg[0], bg[1], bg[2], 1);
  }
  /** Where the camera is. Call before `spot` and `draw`. */
  look({ x, y, z, cx, cy, turn, tilt, zoom }: View, w: number, h: number) {
    const lens = Math.max(w, h) * 1.15;
    const far = lens / zoom;
    const back = [
      Math.sin(turn) * Math.cos(tilt),
      Math.sin(tilt),
      Math.cos(turn) * Math.cos(tilt),
    ];
    const right = [Math.cos(turn), 0, -Math.sin(turn)];
    const { eye } = this;
    eye[0] = x + back[0] * far;
    eye[1] = y + back[1] * far;
    eye[2] = z + back[2] * far;
    facing(this.turned, back, right, eye);
    const near = far * 0.08;
    const end = far + 160;
    const m = this.lens.fill(0);
    m[0] = (2 * lens) / w;
    m[5] = (2 * lens) / h;
    m[8] = 1 - (2 * cx) / w;
    m[9] = (2 * cy) / h - 1;
    m[10] = (near + end) / (near - end);
    m[11] = -1;
    m[14] = (2 * near * end) / (near - end);
    times(m, this.turned, this.camera);
  }
  /** Where a point of the room is on the canvas. */
  spot(x: number, y: number, z: number, w: number, h: number) {
    const m = this.camera;
    const depth = m[3] * x + m[7] * y + m[11] * z + m[15];
    return [
      (((m[0] * x + m[4] * y + m[8] * z + m[12]) / depth) * 0.5 + 0.5) * w,
      (0.5 - ((m[1] * x + m[5] * y + m[9] * z + m[13]) / depth) * 0.5) * h,
    ];
  }
  draw(picture: Picture) {
    const { g } = this;
    const { w, h, dpr, view, reach, rows, line } = picture;
    const canvas = g.canvas as HTMLCanvasElement;
    const wide = Math.round(w * dpr);
    const high = Math.round(h * dpr);
    if (canvas.width !== wide || canvas.height !== high) {
      canvas.width = wide;
      canvas.height = high;
    }
    for (const [{ buffer }, data] of [
      [this.chair, picture.chairs],
      [this.bench, picture.benches],
      [this.desk, picture.desks],
    ] as const) {
      g.bindBuffer(g.ARRAY_BUFFER, buffer!);
      g.bufferSubData(g.ARRAY_BUFFER, 0, data);
    }
    const size = Math.hypot(0.55, 1, 0.5);
    const sun = [-0.55 / size, 1 / size, 0.5 / size];
    const flat = Math.hypot(sun[2], sun[0]);
    facing(
      this.turned,
      sun,
      [sun[2] / flat, 0, -sun[0] / flat],
      [view.x, view.y, view.z],
    );
    const m = this.lens.fill(0);
    m[0] = m[5] = 1 / reach;
    m[10] = -1 / (reach * 2 + 2);
    m[15] = 1;
    times(m, this.turned, this.light);
    g.uniformMatrix4fv(this.at("light"), false, this.light);
    g.uniform1fv(this.at("rows"), rows);
    g.uniform1fv(this.at("line"), line);
    g.uniform1f(this.at("soft"), 1.5 / SHADE);
    g.uniform3fv(this.at("eye"), this.eye);
    g.uniform1i(this.at("ghosts"), 0);

    const near = view.zoom > 90 ? this.chair : this.plainChair;
    // What the light sees, for the shadows
    g.activeTexture(g.TEXTURE0);
    g.bindTexture(g.TEXTURE_2D, null);
    g.bindFramebuffer(g.FRAMEBUFFER, this.target);
    g.viewport(0, 0, SHADE, SHADE);
    g.clear(g.DEPTH_BUFFER_BIT);
    g.uniformMatrix4fv(this.at("camera"), false, this.light);
    g.uniform1i(this.at("casting"), 1);
    g.colorMask(false, false, false, false);
    this.solids(picture, this.plainChair);
    g.colorMask(true, true, true, true);
    g.uniform1i(this.at("casting"), 0);

    g.bindFramebuffer(g.FRAMEBUFFER, null);
    g.bindTexture(g.TEXTURE_2D, this.shade);
    g.viewport(0, 0, wide, high);
    g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
    g.uniformMatrix4fv(this.at("camera"), false, this.camera);
    this.solids(picture, near);
    this.plain(1, this.flat);
    g.enable(g.BLEND);
    g.blendFunc(g.SRC_ALPHA, g.ONE_MINUS_SRC_ALPHA);
    if (picture.glass) {
      g.uniform1i(this.at("ghosts"), 1);
      this.many(near, SENATE);
    }
    if (line[5] > 0.01) {
      g.uniform1f(this.at("shown"), line[5]);
      g.depthMask(false);
      this.plain(4, this.flat);
      g.depthMask(true);
    }
    g.disable(g.BLEND);
  }
  private solids({ rows, pages, showBenches }: Picture, seat: Mesh) {
    this.many(seat, SENATE);
    this.many(this.desk, SENATE);
    if (showBenches) this.many(this.bench, HOUSE);
    if (rows.some((up) => up > 0.003)) this.plain(2, this.tiers);
    pages.forEach((page, n) => {
      if (!page[6]) return;
      const { g } = this;
      g.uniform4f(this.at("page"), page[0], page[1], page[2], page[3]);
      g.uniform2f(this.at("curl"), page[5], page[4]);
      g.activeTexture(g.TEXTURE1);
      g.bindTexture(g.TEXTURE_2D, this.prints[n]);
      this.plain(3, this.flat);
    });
    this.g.activeTexture(this.g.TEXTURE0);
  }
  private many({ array, count }: Mesh, places: number) {
    this.g.uniform1i(this.at("kind"), 0);
    this.g.bindVertexArray(array);
    this.g.drawArraysInstanced(this.g.TRIANGLES, 0, count, places);
  }
  private plain(kind: number, { array, count }: Mesh) {
    this.g.uniform1i(this.at("kind"), kind);
    this.g.bindVertexArray(array);
    this.g.drawArrays(this.g.TRIANGLES, 0, count);
  }
}
