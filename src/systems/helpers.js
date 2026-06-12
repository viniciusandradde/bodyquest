import * as THREE from 'three'

// Shared anatomical landmarks for a standing body about 1.75 m tall.
// y is up, y = 0 at the floor. +x is the body's anatomical LEFT
// (the viewer's right when facing the front of the body).
// +z is anterior (out of the chest, toward the default camera).
export const BODY = {
  height: 1.75,
  head: { x: 0, y: 1.6, z: 0, r: 0.1 },
  brain: { x: 0, y: 1.625, z: 0 },
  neckTop: { x: 0, y: 1.52, z: 0 },
  neckBase: { x: 0, y: 1.44, z: 0 },
  shoulderL: { x: 0.19, y: 1.42, z: 0 },
  shoulderR: { x: -0.19, y: 1.42, z: 0 },
  elbowL: { x: 0.235, y: 1.13, z: 0.01 },
  elbowR: { x: -0.235, y: 1.13, z: 0.01 },
  wristL: { x: 0.255, y: 0.87, z: 0.03 },
  wristR: { x: -0.255, y: 0.87, z: 0.03 },
  chest: { x: 0, y: 1.25, z: 0 },
  heart: { x: 0.025, y: 1.27, z: 0.03 },
  lungL: { x: 0.085, y: 1.28, z: 0 },
  lungR: { x: -0.085, y: 1.28, z: 0 },
  diaphragmY: 1.135,
  abdomen: { x: 0, y: 1.02, z: 0 },
  stomach: { x: 0.05, y: 1.1, z: 0.03 },
  liver: { x: -0.06, y: 1.12, z: 0.03 },
  pancreas: { x: 0.01, y: 1.06, z: 0 },
  kidneyL: { x: 0.07, y: 1.06, z: -0.06 },
  kidneyR: { x: -0.07, y: 1.06, z: -0.06 },
  pelvis: { x: 0, y: 0.92, z: 0 },
  bladder: { x: 0, y: 0.9, z: 0.05 },
  spineZ: -0.06,
  spineTopY: 1.5,
  spineBottomY: 0.95,
  hipL: { x: 0.09, y: 0.9, z: 0 },
  hipR: { x: -0.09, y: 0.9, z: 0 },
  kneeL: { x: 0.1, y: 0.5, z: 0.02 },
  kneeR: { x: -0.1, y: 0.5, z: 0.02 },
  ankleL: { x: 0.105, y: 0.07, z: 0 },
  ankleR: { x: -0.105, y: 0.07, z: 0 },
}

export function v3(p) {
  return p instanceof THREE.Vector3 ? p.clone() : new THREE.Vector3(p.x, p.y, p.z)
}

export function organMaterial(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color(color),
    roughness: opts.roughness ?? 0.45,
    metalness: opts.metalness ?? 0.05,
    flatShading: opts.flatShading ?? false,
  })
}

export function sphereMesh(r, color, opts = {}) {
  const geo = new THREE.SphereGeometry(
    r,
    opts.widthSegments ?? 24,
    opts.heightSegments ?? 16,
    opts.phiStart ?? 0,
    opts.phiLength ?? Math.PI * 2,
    opts.thetaStart ?? 0,
    opts.thetaLength ?? Math.PI,
  )
  return new THREE.Mesh(geo, organMaterial(color, opts))
}

export function ellipsoidMesh(rx, ry, rz, color, opts = {}) {
  const mesh = sphereMesh(1, color, opts)
  mesh.scale.set(rx, ry, rz)
  return mesh
}

export function tubeMesh(points, radius, color, opts = {}) {
  const pts = points.map(v3)
  const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', opts.tension ?? 0.5)
  const geo = new THREE.TubeGeometry(
    curve,
    opts.tubularSegments ?? Math.min(64, Math.max(24, pts.length * 8)),
    radius,
    opts.radialSegments ?? 10,
    false,
  )
  return new THREE.Mesh(geo, organMaterial(color, opts))
}

export function capsuleMesh(p1, p2, radius, color, opts = {}) {
  const a = v3(p1)
  const b = v3(p2)
  const dir = b.clone().sub(a)
  const len = dir.length()
  const geo = new THREE.CapsuleGeometry(radius, len, opts.capSegments ?? 6, opts.radialSegments ?? 14)
  const mesh = new THREE.Mesh(geo, organMaterial(color, opts))
  mesh.position.copy(a).addScaledVector(dir, 0.5)
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize())
  return mesh
}

export function latheMesh(profile, color, opts = {}) {
  const pts = profile.map(([r, y]) => new THREE.Vector2(r, y))
  const geo = new THREE.LatheGeometry(pts, opts.segments ?? 24)
  return new THREE.Mesh(geo, organMaterial(color, opts))
}

export function torusMesh(R, r, color, arc = Math.PI * 2, opts = {}) {
  const geo = new THREE.TorusGeometry(R, r, opts.radialSegments ?? 10, opts.tubularSegments ?? 32, arc)
  return new THREE.Mesh(geo, organMaterial(color, opts))
}

export function coneMesh(r, h, color, opts = {}) {
  const geo = new THREE.ConeGeometry(r, h, opts.radialSegments ?? 18)
  return new THREE.Mesh(geo, organMaterial(color, opts))
}

export function place(obj, x, y, z, rot) {
  obj.position.set(x, y, z)
  if (rot) obj.rotation.set(rot.x ?? 0, rot.y ?? 0, rot.z ?? 0)
  return obj
}

export function group(...children) {
  const g = new THREE.Group()
  for (const c of children) g.add(c)
  return g
}
