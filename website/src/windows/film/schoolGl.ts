// Draws the books with WebGL: cloth, paper, one lamp, and soft shadows on the floor.
import { BOOKS, roundOf, type Pose, type Size } from "./schoolBooks";
import { printBooks, printOf } from "./schoolArt";

export type Rgb = [number, number, number];
export type View = {
  /** Where the camera looks, and from which side. */
  x: number;
  y: number;
  z: number;
  yaw: number;
  pitch: number;
  /** Pixels for one unit of the room. */
  scale: number;
  /** Where the middle of the picture is in the window, in pixels. */
  cx: number;
  cy: number;
};
/** How far the camera is. Far enough that the letters stay straight. */
export const FAR = 15;
const LAMP: Rgb = [-0.36, 0.66, 0.66];
const SHADOW = 2048;
/** Half the width of the part of the room that the lamp lights. */
const REACH = 8;

export const rgb = (hex: string): Rgb => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

const VERTEX = `#version 300 es
layout(location=0) in vec3 at; layout(location=1) in vec3 normal;
layout(location=2) in vec2 uv; layout(location=3) in float kind;
uniform mat4 model, view, lamp;
out vec3 vNormal, vLamp, vLocal, vWorld; out vec2 vUv; flat out float vKind;
void main() {
  vec4 world = model * vec4(at, 1.);
  gl_Position = view * world;
  vNormal = mat3(model) * normal;
  vLamp = (lamp * world).xyz * .5 + .5;
  vWorld = world.xyz;
  vLocal = at; vUv = uv; vKind = kind;
}`;
const FRAGMENT = `#version 300 es
precision highp float;
in vec3 vNormal, vLamp, vLocal, vWorld; in vec2 vUv; flat in float vKind;
uniform sampler2D prints, depths;
uniform vec3 cloth, ink, accent, title, room, light, eye;
uniform float dim, ground;
out vec4 color;
const vec2 SPOTS[12] = vec2[](vec2(-.33,-.84),vec2(.36,-.9),vec2(-.79,-.4),vec2(.1,-.31),
  vec2(.82,-.36),vec2(-.35,.03),vec2(.47,.13),vec2(-.92,.24),vec2(.94,.3),vec2(-.4,.63),vec2(.15,.55),vec2(.41,.88));
float shade(float bias) {
  if (vLamp.x < 0. || vLamp.x > 1. || vLamp.y < 0. || vLamp.y > 1.) return 0.;
  float turn = fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584)))) * 6.283;
  mat2 spun = mat2(cos(turn), sin(turn), -sin(turn), cos(turn));
  float near = 0., found = 0.;
  for (int i = 0; i < 12; i++) {
    float d = texture(depths, vLamp.xy + spun * SPOTS[i] * .02).r;
    if (d < vLamp.z - bias) { near += d; found += 1.; }
  }
  if (found < 1.) return 0.;
  // The further from what blocks the lamp, the softer the edge
  float soft = clamp((vLamp.z - near / found) * .16, .0012, .02);
  float dark = 0.;
  for (int i = 0; i < 12; i++)
    dark += step(texture(depths, vLamp.xy + spun * SPOTS[i] * soft).r, vLamp.z - bias);
  return dark / 12.;
}
vec3 linear(vec3 c) { return pow(c, vec3(2.2)); }
void main() {
  if (ground > .5) {
    color = vec4(0., 0., 0., shade(.004) * .42 * smoothstep(9., 5., length(vLocal.xz)));
    return;
  }
  vec3 n = normalize(vNormal);
  // A face seen exactly from its edge can show through the ones in front of it
  if (vKind != 1. && abs(dot(n, normalize(eye - vWorld))) < .04) discard;
  vec3 base;
  if (vKind > 2.5) {
    float line = vLocal.y * 34.;
    float thin = clamp(1.4 - fwidth(line) * 2., 0., 1.);
    base = linear(vec3(.95, .91, .83)) * (1. - .28 * thin * smoothstep(.35, .5, abs(fract(line) - .5)));
  } else {
    base = linear(cloth);
    if (vKind > .5) {
      vec3 print = texture(prints, vUv).rgb;
      base = mix(base, linear(ink), print.r);
      base = mix(base, linear(vKind < 1.5 ? title : accent), print.g);
    }
  }
  float facing = max(dot(n, light), 0.);
  float lit = facing * (1. - shade(.0045 + .005 * (1. - facing)));
  // The room's own color comes back up from the floor
  vec3 bounce = mix(linear(room) * .3 + .25, vec3(.55), n.y * .5 + .5);
  vec3 c = base * (bounce + lit * .95);
  c = mix(c, linear(room) * .72, dim);
  color = vec4(pow(min(c, 1.), vec3(1. / 2.2)), 1.);
}`;

/** One book: boards around a rounded spine, and a block of pages set back inside. */
const meshOf = (size: Size, index: number, out: number[]) => {
  const { l, t, d } = size;
  const { spine, cover } = printOf(index);
  const board = Math.min(0.05, t * 0.12);
  const inset = 0.045;
  const round = roundOf(size);
  type P = { y: number; z: number; ny: number; nz: number; kind: number };
  const outer: P[] = [];
  const add = (y: number, z: number, ny: number, nz: number, kind: number) =>
    outer.push({ y, z, ny, nz, kind });
  add(t / 2, -d / 2, 1, 0, 2);
  add(t / 2, d / 2 - round, 1, 0, 2);
  const bend = (x: number) => Math.sign(x) * Math.abs(x) ** 0.55;
  const STEPS = 16;
  for (let i = 0; i <= STEPS; i++) {
    const a = (i / STEPS) * Math.PI;
    const y = bend(Math.cos(a));
    const z = bend(Math.sin(a));
    const ny = Math.sign(y) * Math.abs(y) ** 2.6 * (2 / t);
    const nz = z ** 2.6 / round;
    const long = Math.hypot(ny, nz);
    add((y * t) / 2, d / 2 - round + z * round, ny / long, nz / long, 1);
  }
  add(-t / 2, d / 2 - round, -1, 0, 0);
  add(-t / 2, -d / 2, -1, 0, 0);
  const inner = outer.map(({ y, z, nz }) => ({
    y: (y / (t / 2)) * (t / 2 - board),
    z: z - Math.max(0, nz) * board,
  }));

  type V = [
    x: number,
    y: number,
    z: number,
    nx: number,
    ny: number,
    nz: number,
    u: number,
    v: number,
  ];
  const quad = (a: V, b: V, c: V, e: V, kind: number) => {
    for (const p of [a, b, c, a, c, e]) out.push(...p, kind);
  };
  const h = l / 2;
  for (let i = 0; i < outer.length - 1; i++) {
    const a = outer[i];
    const b = outer[i + 1];
    const kind = a.kind === b.kind ? a.kind : -1;
    if (kind >= 0) {
      const at = (p: P, x: number): V => {
        let uv = [0, 0];
        if (kind === 1)
          uv = [
            spine[0] + (x / l + 0.5) * spine[2],
            spine[1] + (0.5 - p.y / t) * spine[3],
          ];
        if (kind === 2 && cover)
          uv = [
            cover[0] + (0.5 - p.z / d) * cover[2],
            cover[1] + (x / l + 0.5) * cover[3],
          ];
        return [x, p.y, p.z, 0, p.ny, p.nz, uv[0], uv[1]];
      };
      const face = kind === 2 && !cover ? 0 : kind;
      quad(at(a, -h), at(a, h), at(b, h), at(b, -h), face);
    }
    // The inside of the boards, and their thickness at the head and the tail
    const [c, e] = [inner[i], inner[i + 1]];
    const flat = (y: number, z: number, x: number, n: number[]): V => [
      x,
      y,
      z,
      n[0],
      n[1],
      n[2],
      0,
      0,
    ];
    const back = [0, -(a.ny + b.ny) / 2, -(a.nz + b.nz) / 2];
    quad(
      flat(c.y, c.z, -h, back),
      flat(c.y, c.z, h, back),
      flat(e.y, e.z, h, back),
      flat(e.y, e.z, -h, back),
      0,
    );
    for (const x of [-h, h]) {
      const n = [Math.sign(x), 0, 0];
      quad(
        flat(a.y, a.z, x, n),
        flat(b.y, b.z, x, n),
        flat(e.y, e.z, x, n),
        flat(c.y, c.z, x, n),
        0,
      );
    }
  }
  for (const side of [1, -1]) {
    const y0 = (side * t) / 2;
    const y1 = side * (t / 2 - board);
    const at = (x: number, y: number): V => [x, y, -d / 2, 0, 0, -1, 0, 0];
    quad(at(-h, y0), at(h, y0), at(h, y1), at(-h, y1), 0);
  }
  // Pages
  const y = t / 2 - board;
  const z0 = -d / 2 + inset;
  const z1 = d / 2 - round;
  const x1 = h - inset;
  for (const x of [-x1, x1]) {
    const at = (py: number, pz: number): V => [
      x,
      py,
      pz,
      Math.sign(x),
      0,
      0,
      0,
      0,
    ];
    quad(at(-y, z0), at(y, z0), at(y, z1), at(-y, z1), 3);
  }
  const at = (px: number, py: number): V => [px, py, z0, 0, 0, -1, 0, 0];
  quad(at(-x1, -y), at(x1, -y), at(x1, y), at(-x1, y), 3);
};

/** A column by column matrix from the place of a book. */
const matrixOf = (p: Pose, m: Float32Array) => {
  const [px, py, pz, x, y, z, w, s] = p;
  m[0] = (1 - 2 * (y * y + z * z)) * s;
  m[1] = 2 * (x * y + z * w) * s;
  m[2] = 2 * (x * z - y * w) * s;
  m[4] = 2 * (x * y - z * w) * s;
  m[5] = (1 - 2 * (x * x + z * z)) * s;
  m[6] = 2 * (y * z + x * w) * s;
  m[8] = 2 * (x * z + y * w) * s;
  m[9] = 2 * (y * z - x * w) * s;
  m[10] = (1 - 2 * (x * x + y * y)) * s;
  m[12] = px;
  m[13] = py;
  m[14] = pz;
  m[15] = 1;
};
/** The camera's three directions: right, up, and back toward it. */
export const sides = (yaw: number, pitch: number) => {
  const [sy, cy, sp, cp] = [
    Math.sin(yaw),
    Math.cos(yaw),
    Math.sin(pitch),
    Math.cos(pitch),
  ];
  return [cy, 0, -sy, -sy * sp, cp, -cy * sp, sy * cp, sp, cy * cp];
};
const viewOf = (view: View, w: number, h: number, m: Float32Array) => {
  const a = sides(view.yaw, view.pitch);
  const { x, y, z } = view;
  const rows = [0, 3, 6].map((i) => [
    a[i],
    a[i + 1],
    a[i + 2],
    -(a[i] * x + a[i + 1] * y + a[i + 2] * z),
  ]);
  rows[2][3] -= FAR;
  const fx = (2 * view.scale * FAR) / w;
  const fy = (2 * view.scale * FAR) / h;
  const ox = (2 * view.cx) / w - 1;
  const oy = 1 - (2 * view.cy) / h;
  const [near, far] = [2, 50];
  for (let c = 0; c < 4; c++) {
    const back = rows[2][c];
    m[c * 4] = fx * rows[0][c] - ox * back;
    m[c * 4 + 1] = fy * rows[1][c] - oy * back;
    m[c * 4 + 2] =
      ((far + near) / (near - far)) * back +
      (c === 3 ? (2 * far * near) / (near - far) : 0);
    m[c * 4 + 3] = -back;
  }
};
/** Which book is under a point of the window. -1 for none. */
export const pick = (view: View, poses: Pose[], px: number, py: number) => {
  const a = sides(view.yaw, view.pitch);
  const dx = (px - view.cx) / (view.scale * FAR);
  const dy = (view.cy - py) / (view.scale * FAR);
  const ray = [0, 1, 2].map((i) => a[i] * dx + a[3 + i] * dy - a[6 + i]);
  const eye = [view.x, view.y, view.z].map((v, i) => v + a[6 + i] * FAR);
  let best = Infinity;
  let found = -1;
  const m = new Float32Array(16);
  BOOKS.forEach(({ size }, book) => {
    const p = poses[book];
    if (!p[7]) return;
    matrixOf(p, m);
    let near = 0;
    let far = Infinity;
    [size.l, size.t, size.d].forEach((full, i) => {
      let from = 0;
      let go = 0;
      for (let k = 0; k < 3; k++) {
        from += (m[i * 4 + k] * (eye[k] - p[k])) / p[7] ** 2;
        go += (m[i * 4 + k] * ray[k]) / p[7] ** 2;
      }
      const t0 = (-full / 2 - from) / go;
      const t1 = (full / 2 - from) / go;
      near = Math.max(near, Math.min(t0, t1));
      far = Math.min(far, Math.max(t0, t1));
    });
    if (near < far && near < best) {
      best = near;
      found = book;
    }
  });
  return found;
};
const LAMP_VIEW = (() => {
  const m = new Float32Array(16);
  const a = sides(Math.atan2(LAMP[0], LAMP[2]), Math.asin(LAMP[1]));
  const middle = [0, 2, 0.5];
  const deep = [REACH, REACH, -16];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) m[c * 4 + r] = a[r * 3 + c] / deep[r];
    m[12 + r] =
      -(
        a[r * 3] * middle[0] +
        a[r * 3 + 1] * middle[1] +
        a[r * 3 + 2] * middle[2]
      ) / deep[r];
  }
  m[15] = 1;
  return m;
})();

export type Look = {
  cloth: Rgb;
  ink: Rgb;
  accent: Rgb;
  title: Rgb;
  dim: number;
};

export const openRoom = (canvas: HTMLCanvasElement) => {
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: true });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error(gl.getProgramInfoLog(program));
    return null;
  }
  gl.useProgram(program);
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const u = {
    model: uniform("model"),
    view: uniform("view"),
    cloth: uniform("cloth"),
    ink: uniform("ink"),
    accent: uniform("accent"),
    title: uniform("title"),
    room: uniform("room"),
    eye: uniform("eye"),
    dim: uniform("dim"),
    ground: uniform("ground"),
  };
  gl.uniform3fv(uniform("light"), LAMP);
  gl.uniformMatrix4fv(uniform("lamp"), false, LAMP_VIEW);
  gl.uniform1i(uniform("prints"), 0);
  gl.uniform1i(uniform("depths"), 1);

  const data: number[] = [];
  const parts = BOOKS.map(({ size }, i) => {
    const first = data.length / 9;
    meshOf(size, i, data);
    return { first, count: data.length / 9 - first };
  });
  const floor = data.length / 9;
  for (const [x, z] of [
    [-9, -9],
    [-9, 9],
    [9, 9],
    [-9, -9],
    [9, 9],
    [9, -9],
  ])
    data.push(x, 0, z, 0, 1, 0, 0, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
  let offset = 0;
  [3, 3, 2, 1].forEach((size, i) => {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, size, gl.FLOAT, false, 36, offset);
    offset += size * 4;
  });

  const depths = gl.createTexture();
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, depths);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SHADOW, SHADOW);
  for (const name of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
    gl.texParameteri(gl.TEXTURE_2D, name, gl.NEAREST);
  for (const name of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
    gl.texParameteri(gl.TEXTURE_2D, name, gl.CLAMP_TO_EDGE);
  const target = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, target);
  gl.framebufferTexture2D(
    gl.FRAMEBUFFER,
    gl.DEPTH_ATTACHMENT,
    gl.TEXTURE_2D,
    depths,
    0,
  );
  // The lamp's pass draws into the texture that the second one reads.
  const blank = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, blank);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RGBA,
    1,
    1,
    0,
    gl.RGBA,
    gl.UNSIGNED_BYTE,
    null,
  );
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  const print = () => {
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      printBooks(),
    );
    gl.generateMipmap(gl.TEXTURE_2D);
  };
  print();
  gl.texParameteri(
    gl.TEXTURE_2D,
    gl.TEXTURE_MIN_FILTER,
    gl.LINEAR_MIPMAP_LINEAR,
  );
  const sharp = gl.getExtension("EXT_texture_filter_anisotropic");
  if (sharp)
    gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 8);

  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const camera = new Float32Array(16);
  const models = BOOKS.map(() => new Float32Array(16));
  const same = new Float32Array([
    1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1,
  ]);

  const draw = (
    view: View,
    w: number,
    h: number,
    poses: Pose[],
    looks: Look[],
    room: Rgb,
  ) => {
    const dpr = Math.min(2, devicePixelRatio);
    const [pw, ph] = [Math.round(w * dpr), Math.round(h * dpr)];
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }
    gl.uniform1f(u.ground, 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, blank);
    gl.bindFramebuffer(gl.FRAMEBUFFER, target);
    gl.viewport(0, 0, SHADOW, SHADOW);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(u.view, false, LAMP_VIEW);
    parts.forEach(({ first, count }, i) => {
      if (!poses[i][7]) return;
      matrixOf(poses[i], models[i]);
      gl.uniformMatrix4fv(u.model, false, models[i]);
      gl.drawArrays(gl.TRIANGLES, first, count);
    });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.bindTexture(gl.TEXTURE_2D, depths);
    gl.viewport(0, 0, pw, ph);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    viewOf(view, w, h, camera);
    gl.uniformMatrix4fv(u.view, false, camera);
    const a = sides(view.yaw, view.pitch);
    gl.uniform3f(
      u.eye,
      view.x + a[6] * FAR,
      view.y + a[7] * FAR,
      view.z + a[8] * FAR,
    );
    gl.uniform3fv(u.room, room);
    parts.forEach(({ first, count }, i) => {
      if (!poses[i][7]) return;
      const { cloth, ink, accent, title, dim } = looks[i];
      gl.uniformMatrix4fv(u.model, false, models[i]);
      gl.uniform3fv(u.cloth, cloth);
      gl.uniform3fv(u.ink, ink);
      gl.uniform3fv(u.accent, accent);
      gl.uniform3fv(u.title, title);
      gl.uniform1f(u.dim, dim);
      gl.drawArrays(gl.TRIANGLES, first, count);
    });
    gl.uniform1f(u.ground, 1);
    gl.uniformMatrix4fv(u.model, false, same);
    gl.drawArrays(gl.TRIANGLES, floor, 6);
  };
  return { draw, print };
};
export type Room = NonNullable<ReturnType<typeof openRoom>>;
