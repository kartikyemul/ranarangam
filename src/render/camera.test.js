import test from 'node:test';
import assert from 'node:assert/strict';
import { createCamera, prepareCamera, project, groundPoint } from './camera.js';

test('mouse picking is the inverse of projection', () => {
  const cam = createCamera();
  prepareCamera(cam, 1280, 720);
  for (const [x, z] of [[0, 0], [3, 2], [-8, -5], [10, 7]]) {
    const p = project(cam, x, 0, z);
    const g = groundPoint(cam, p.x, p.y, 1280, 720);
    assert.ok(Math.abs(g.x - x) < 1e-3 && Math.abs(g.z - z) < 1e-3, `round trip for ${x},${z}`);
  }
});

test('points behind the camera are not drawn', () => {
  const cam = createCamera();
  prepareCamera(cam, 800, 600);
  assert.equal(project(cam, 0, 30, 40), null);
});

test('moving up-screen means moving away (negative z)', () => {
  const cam = createCamera();
  prepareCamera(cam, 1280, 720);
  assert.ok(project(cam, 0, 0, -5).y < project(cam, 0, 0, 5).y);
});

test('portrait screens still round-trip and fit the arena width', () => {
  const cam = createCamera();
  prepareCamera(cam, 400, 800);
  const p = project(cam, 5, 0, 3);
  const g = groundPoint(cam, p.x, p.y, 400, 800);
  assert.ok(Math.abs(g.x - 5) < 1e-3 && Math.abs(g.z - 3) < 1e-3);
  const left = project(cam, -14, 0, 0);
  const right = project(cam, 14, 0, 0);
  assert.ok(left.x > 0 && right.x < 400);
});
