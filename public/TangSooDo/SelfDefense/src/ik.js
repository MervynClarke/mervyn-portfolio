/*
 * ik.js — analytic two-bone IK for a gripping arm (upperArm + forearm).
 *
 * Given a world-space target (the anchor the hand is welded to), orient the
 * upperArm and forearm bones so the wrist lands on the target. Elbow position
 * is disambiguated by a pole hint (default: down-and-out), nudgeable per-grip
 * via an `elbowHint` angle. Out-of-reach targets clamp to full extension
 * rather than NaN-ing.
 *
 * Bones extend along their local -Y. The solver writes bone.quaternion
 * (local to parent), so it composes cleanly with the posed clavicle above it.
 */
import { P } from './rig.js';

const DEG = Math.PI / 180;

// scratch objects (module-local, reused each solve — single-threaded)
let _T, _V = {};
function ensure(THREE){
  if (_T) return;
  _T = true;
  for (const k of ['S','u','pole','bendAxis','perp','elbowDir','E','fDir','down','boneY'])
    _V[k] = new THREE.Vector3();
  _V.q1 = new THREE.Quaternion();
  _V.q2 = new THREE.Quaternion();
  _V.qP = new THREE.Quaternion();
  _V.qInv = new THREE.Quaternion();
  _V.m = new THREE.Matrix4();
}

/*
 * solveArmIK(THREE, upperArm, forearm, target, opts)
 *   upperArm, forearm : THREE.Object3D bones (forearm is child of upperArm)
 *   target            : THREE.Vector3 world position for the wrist
 *   opts.side         : 'R' | 'L'  (which way "out" is)
 *   opts.elbowHint    : degrees, rotates the pole around the shoulder→target axis
 *   opts.l1, opts.l2  : bone lengths (default from rig proportions)
 * Returns the world position actually reached (== target unless clamped).
 */
export function solveArmIK(THREE, upperArm, forearm, target, opts = {}){
  ensure(THREE);
  const V = _V;
  const l1 = opts.l1 != null ? opts.l1 : P.upperArm;
  const l2 = opts.l2 != null ? opts.l2 : P.foreArm;
  const side = opts.side === 'L' ? -1 : 1;

  // Shoulder (upperArm socket) world position.
  upperArm.parent.updateWorldMatrix(true, false);
  const S = upperArm.getWorldPosition(V.S);

  // Vector to target, clamped to reachable length.
  const u = V.u.copy(target).sub(S);
  let d = u.length();
  const dmin = Math.abs(l1 - l2) + 1e-3;
  const dmax = l1 + l2 - 1e-3;
  const reached = d >= dmin && d <= dmax;
  d = Math.max(dmin, Math.min(dmax, d));
  if (u.lengthSq() < 1e-9) u.set(0, -1, 0);
  u.normalize();

  // Pole hint: down-and-out, then rotated by elbowHint about u.
  const pole = V.pole.set(side * 0.6, -1.0, -0.35).normalize();
  if (opts.elbowHint){
    V.q1.setFromAxisAngle(u, opts.elbowHint * DEG);
    pole.applyQuaternion(V.q1);
  }

  // Bending-plane normal; guard against pole parallel to u.
  const bendAxis = V.bendAxis.crossVectors(u, pole);
  if (bendAxis.lengthSq() < 1e-6){
    bendAxis.crossVectors(u, V.down.set(0.001, -1, 0.002)).normalize();
  } else bendAxis.normalize();

  // perp = direction, in-plane, perpendicular to u, pointing toward the pole.
  const perp = V.perp.crossVectors(bendAxis, u).normalize();
  if (perp.dot(pole) < 0) perp.multiplyScalar(-1);

  // Shoulder angle (between u and the upperArm), law of cosines.
  let cosA = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d);
  cosA = Math.max(-1, Math.min(1, cosA));
  const A = Math.acos(cosA);

  // elbowDir = u tilted toward pole by A.
  const elbowDir = V.elbowDir
    .copy(u).multiplyScalar(Math.cos(A))
    .addScaledVector(perp, Math.sin(A))
    .normalize();

  // Elbow world position and forearm direction.
  const E = V.E.copy(S).addScaledVector(elbowDir, l1);
  const fDir = V.fDir.copy(target).sub(E);
  if (fDir.lengthSq() < 1e-9) fDir.copy(u); else fDir.normalize();

  // World quaternions: local -Y → elbowDir (upper), -Y → fDir (fore).
  const down = V.down.set(0, -1, 0);
  const qU = V.q1.setFromUnitVectors(down, elbowDir);
  const qF = V.q2.setFromUnitVectors(down, fDir);

  // Convert to local. upperArm.local = parentWorld⁻¹ · qU.
  upperArm.parent.getWorldQuaternion(V.qP);
  V.qInv.copy(V.qP).invert();
  upperArm.quaternion.copy(V.qInv).multiply(qU);
  // forearm.local = qU⁻¹ · qF  (parent of forearm is upperArm, world == qU).
  V.qInv.copy(qU).invert();
  forearm.quaternion.copy(V.qInv).multiply(qF);

  upperArm.updateWorldMatrix(false, true);

  // Return actual reached point (wrist).
  const out = new THREE.Vector3().copy(E).addScaledVector(fDir, l2);
  out.__reached = reached;
  return out;
}
