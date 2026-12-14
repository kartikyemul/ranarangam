// Tiny perspective camera so we get real 3D on a plain 2D canvas (no three.js, no deps).
// World axes: x = east, y = up, z = south (screen-down). Ground plane is y = 0.

const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross3 = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const norm3 = (a) => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

function basis(pos, target) {
  const f = norm3(sub3(target, pos));
  const r = norm3(cross3(f, [0, 1, 0]));
  const u = cross3(r, f);
  return { f, r, u };
}

// Half-height of the view. On narrow (portrait) screens we zoom out so the arena still fits.
const viewTan = (fovy, w, h) => Math.tan(fovy / 2) * Math.max(1, 1.6 / (w / h));

export function createCamera() {
  return {
    base: [0, 22, 15],
    target: [0, 0, 1],
    fovy: (40 * Math.PI) / 180,
    shake: 0,
    t: 0,
    eye: [0, 22, 15],
    f: [0, 0, -1], r: [1, 0, 0], u: [0, 1, 0],
    w: 1, h: 1, th: 1,
  };
}

export function updateCamera(cam, dt) {
  cam.t += dt;
  cam.shake = Math.max(0, cam.shake - dt * 2.5);
}

// Slow cinematic orbit for the menus.
export function orbitCamera(cam, t) {
  cam.t = t;
  cam.base = [Math.sin(t * 0.2) * 26, 15, Math.cos(t * 0.2) * 26];
  cam.target = [0, 0.5, 0];
}

// Call once per frame before drawing. Applies screen shake and caches the view basis.
export function prepareCamera(cam, w, h) {
  const s = cam.shake;
  const off = [Math.sin(cam.t * 57) * s * 0.4, Math.cos(cam.t * 43) * s * 0.3, Math.sin(cam.t * 71) * s * 0.4];
  cam.eye = [cam.base[0] + off[0], cam.base[1] + off[1], cam.base[2] + off[2]];
  Object.assign(cam, basis(cam.eye, cam.target));
  cam.w = w;
  cam.h = h;
  cam.th = viewTan(cam.fovy, w, h);
}

// World point -> screen. Returns null if it is behind the camera.
// k = pixels per world unit at that depth (used to size spheres).
export function project(cam, x, y, z) {
  const rel = [x - cam.eye[0], y - cam.eye[1], z - cam.eye[2]];
  const d = dot3(rel, cam.f);
  if (d < 0.2) return null;
  const k = cam.h / 2 / (cam.th * d);
  return { x: cam.w / 2 + dot3(rel, cam.r) * k, y: cam.h / 2 - dot3(rel, cam.u) * k, d, k };
}

export function depth(cam, x, y, z) {
  return dot3([x - cam.eye[0], y - cam.eye[1], z - cam.eye[2]], cam.f);
}

// Mouse pixel -> point on the ground (y = 0). Ignores shake so aiming stays steady.
export function groundPoint(cam, mx, my, w, h) {
  const { f, r, u } = basis(cam.base, cam.target);
  const th = viewTan(cam.fovy, w, h);
  const nx = (mx / w) * 2 - 1;
  const ny = 1 - (my / h) * 2;
  const dir = [0, 1, 2].map((i) => f[i] + r[i] * nx * th * (w / h) + u[i] * ny * th);
  if (dir[1] > -1e-4) return null;
  const k = -cam.base[1] / dir[1];
  return { x: cam.base[0] + dir[0] * k, z: cam.base[2] + dir[2] * k };
}
