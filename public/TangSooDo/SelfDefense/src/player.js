/*
 * player.js — keyframe interpolation + playback + grip/IK application.
 *
 * A technique is a list of keyframes; each keyframe may specify a partial
 * pose for the defender and/or attacker. Omitted joints inherit from the
 * previous keyframe (rest at keyframe 0). Segment i (kf[i-1] → kf[i]) lasts
 * kf[i].duration seconds; keyframe 0 sits at t = 0.
 *
 * Grips weld one figure's hand to the other's anchor over a keyframe window,
 * solved by two-bone IK, and blended in/out across the neighbouring segment
 * so the arm never pops.
 */
import { JOINTS, DOF, createFigure, clamp } from './rig.js';
import { solveArmIK } from './ik.js';

const REST = {};   // neutral pose = all zeros (arms hang, figure stands)

const smooth = u => u * u * (3 - 2 * u);

// shortest-path interpolation for an angle slot
function lerpAngle(a, b, e){
  let d = ((b - a + 540) % 360) - 180;
  return a + d * e;
}

export class Player {
  constructor(THREE, scene){
    this.THREE = THREE;
    this.defender = createFigure(THREE, { role:'defender' });
    this.attacker = createFigure(THREE, { role:'attacker' });
    scene.add(this.defender.root);
    scene.add(this.attacker.root);
    this.figures = { defender:this.defender, attacker:this.attacker };

    this.tech = null;
    this.times = [0];
    this.duration = 0;
    this.time = 0;
    this.playing = false;
    this.loop = true;
    this.speed = 1;
    this.mirror = false;
    this._resolved = { defender:[], attacker:[] };
  }

  /* ---- technique setup ---- */
  setTechnique(tech){
    this.tech = tech;
    this._rebuild();
    this.time = 0;
    this.attacker.hidden = false;
    this.seek(0);
  }

  /* Recompute timing + resolved poses in place (after editor mutations),
     preserving current time and visibility. */
  recompute(){
    const t = Math.min(this.time, 1e9);
    this._rebuild();
    this.seek(Math.min(t, this.duration || 0));
  }

  _rebuild(){
    const tech = this.tech;
    const kfs = (tech && tech.keyframes) || [];
    // cumulative segment times
    this.times = [0];
    for (let i = 1; i < kfs.length; i++)
      this.times[i] = this.times[i-1] + Math.max(0.05, kfs[i].duration || 0.6);
    this.duration = this.times[kfs.length - 1] || 0;

    // base placement for the attacker (relative to defender)
    this._placement = this._placementRoot(tech);

    // resolve inherited full poses per keyframe
    for (const who of ['defender','attacker']){
      const arr = [];
      let acc = {};
      for (let i = 0; i < kfs.length; i++){
        acc = mergePose(acc, kfs[i][who]);
        arr[i] = deepClone(acc);
      }
      this._resolved[who] = arr;
    }
  }

  _placementRoot(tech){
    const a = (tech && tech.attackerStart) || { distance:0.55, angle:0, facing:180 };
    const ang = (a.angle || 0) * Math.PI/180;
    const dist = a.distance != null ? a.distance : 0.55;
    return {
      x: Math.sin(ang) * dist,
      z: Math.cos(ang) * dist,
      ry: a.facing != null ? a.facing : 180,
      y: 0,
    };
  }

  keyframeCount(){ return this.tech ? this.tech.keyframes.length : 0; }

  /* position in continuous keyframe space (0 .. count-1) for time t */
  _kfPos(t){
    const n = this.times.length;
    if (n <= 1) return 0;
    if (t <= 0) return 0;
    if (t >= this.duration) return n - 1;
    let i = 1;
    while (i < n && this.times[i] < t) i++;
    const t0 = this.times[i-1], t1 = this.times[i];
    const u = t1 > t0 ? (t - t0) / (t1 - t0) : 0;
    return (i-1) + u;
  }

  currentKeyframe(){ return Math.round(this._kfPos(this.time)); }

  /* ---- per-frame evaluation ---- */
  seek(t){
    if (!this.tech){ return; }
    this.time = clamp(t, 0, this.duration || 0);
    const p = this._kfPos(this.time);
    const i0 = Math.floor(p);
    const i1 = Math.min(i0 + 1, this.keyframeCount() - 1);
    const e = smooth(p - i0);

    for (const who of ['defender','attacker']){
      const res = this._resolved[who];
      const pose = interpPose(res[i0] || REST, res[i1] || res[i0] || REST, e);
      let finalPose = pose;
      if (who === 'attacker') finalPose = this._withPlacement(pose);
      if (this.mirror) finalPose = mirrorPose(finalPose);
      this.figures[who].setPose(finalPose);
    }
    this.defender.updateMatrices();
    this.attacker.updateMatrices();

    // grips (IK) after FK pose is set
    this._applyGrips(p);

    this.attacker.root.visible = !this.attacker.hidden;
  }

  _withPlacement(pose){
    const out = deepClone(pose);
    const base = this._placement;
    const r = out.root || {};
    // keyframe root is an OFFSET from the attacker's base placement, so a
    // keyframe ry of 0 means "keep facing the defender", not "face +Z".
    out.root = {
      x: (num(r.x)) + base.x,
      z: (num(r.z)) + base.z,
      ry: (num(r.ry)) + base.ry,
      y: (num(r.y)),
    };
    return out;
  }

  _applyGrips(p){
    const grips = (this.tech && this.tech.grips) || [];
    this._contacts = [];
    for (const g of grips){
      const w = gripWeight(p, g.fromKeyframe, g.toKeyframe, this.keyframeCount());
      if (w <= 0) continue;
      const [hf, hb] = g.hand.split('.');      // e.g. "attacker" , "handR"
      const [af, an] = g.anchor.split('.');    // e.g. "defender" , "throat"
      const handFig = this.figures[hf];
      const anchFig = this.figures[af];
      if (!handFig || !anchFig) continue;
      const side = hb.endsWith('L') ? 'L' : 'R';
      const upper = handFig.bones['upperArm'+side];
      const fore  = handFig.bones['forearm'+side];

      const target = anchFig.resolveAnchor(this.mirror ? mirrorAnchor(an) : an, new this.THREE.Vector3());

      // remember authored (FK) arm quats to blend from
      const q0u = upper.quaternion.clone();
      const q0f = fore.quaternion.clone();
      const reached = solveArmIK(this.THREE, upper, fore, target, {
        side: this.mirror ? (side === 'L' ? 'R' : 'L') : side,
        elbowHint: g.elbowHint || 0,
      });
      if (w < 1){   // blend authored → IK by w
        // NOTE: slerpQuaternions(qa, qb, t) does copy(qa) first, so qb must
        // not alias the target quaternion — clone the IK result first.
        const qIKu = upper.quaternion.clone();
        const qIKf = fore.quaternion.clone();
        upper.quaternion.slerpQuaternions(q0u, qIKu, w);
        fore.quaternion.slerpQuaternions(q0f, qIKf, w);
        upper.updateWorldMatrix(false, true);
      }
      this._contacts.push({ figure:hf, point:target.clone() });
    }
  }

  /* ---- transport ---- */
  play(){ this.playing = true; }
  pause(){ this.playing = false; }
  togglePlay(){ this.playing = !this.playing; }
  setSpeed(s){ this.speed = s; }
  setLoop(v){ this.loop = v; }
  setMirror(v){ this.mirror = v; this.seek(this.time); }

  update(dt){
    if (!this.playing || !this.tech || this.duration <= 0) return;
    let t = this.time + dt * this.speed;
    if (t >= this.duration){
      if (this.loop) t = t % this.duration;
      else { t = this.duration; this.playing = false; }
    }
    this.seek(t);
  }
}

/* ------------------------------------------------------------------ */
/* pose helpers                                                       */
/* ------------------------------------------------------------------ */
function mergePose(base, over){
  const out = deepClone(base);
  if (!over) return out;
  for (const k in over){
    if (k === 'root'){
      out.root = Object.assign({}, out.root, over.root);
    } else {
      out[k] = (over[k] || []).slice();
    }
  }
  return out;
}

function interpPose(a, b, e){
  const out = {};
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const k of keys){
    if (k === 'root'){
      const ra = a.root || {}, rb = b.root || {};
      out.root = {
        x:  lerp(num(ra.x), num(rb.x), e),
        z:  lerp(num(ra.z), num(rb.z), e),
        y:  lerp(num(ra.y), num(rb.y), e),
        ry: lerpAngle(num(ra.ry), num(rb.ry), e),
      };
      continue;
    }
    const va = a[k] || [0,0,0], vb = b[k] || [0,0,0];
    out[k] = [
      lerpAngle(num(va[0]), num(vb[0]), e),
      lerpAngle(num(va[1]), num(vb[1]), e),
      lerpAngle(num(va[2]), num(vb[2]), e),
    ];
  }
  return out;
}

/* Mirror a pose L<->R and negate mirrored axes (for the Mirror toggle). */
function mirrorPose(pose){
  const out = {};
  for (const j of JOINTS){
    if (!j.dof) continue;
    const src = swapName(j.name);
    const vals = pose[src] || [0,0,0];
    const dof = DOF[j.dof];
    const nv = [0,0,0];
    for (const d of dof){
      const slot = d.axis === 'x' ? 0 : d.axis === 'y' ? 1 : 2;
      nv[slot] = d.mirror ? -num(vals[slot]) : num(vals[slot]);
    }
    out[j.name] = nv;
  }
  const r = pose.root || {};
  out.root = { x:-num(r.x), z:num(r.z), y:num(r.y), ry:-num(r.ry) };
  return out;
}
function swapName(n){
  if (n.endsWith('L')) return n.slice(0,-1)+'R';
  if (n.endsWith('R')) return n.slice(0,-1)+'L';
  return n;
}
function mirrorAnchor(n){ return swapName(n); }

/* grip IK weight at continuous keyframe position p */
function gripWeight(p, from, to, count){
  from = from || 0; to = (to != null ? to : count-1);
  if (p < from - 1 || p > to + 1) return 0;
  if (p < from) return clamp(p - (from - 1), 0, 1);   // blend in
  if (p <= to) return 1;                              // held
  return clamp(1 - (p - to), 0, 1);                   // blend out
}

const num = v => (typeof v === 'number' && isFinite(v)) ? v : 0;
const lerp = (a,b,e) => a + (b-a)*e;
function deepClone(o){ return JSON.parse(JSON.stringify(o || {})); }

export { mirrorPose, mergePose, interpPose };
