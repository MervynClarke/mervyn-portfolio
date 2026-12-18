/*
 * rig.js — procedural mannequin + skeleton for the Ho Sin Sul viewer.
 *
 * Everything here is built from three.js primitives; no external 3D assets.
 * The module knows nothing about Tang Soo Do — it just exposes:
 *   - JOINT_SPECS  : ordered joint list with anatomical DOF (labels + clamps)
 *   - ANCHOR_SPECS : named body sockets (throat, lapelL, wristR, ...)
 *   - createFigure(THREE, opts) : build a figure, pose it, resolve anchors
 *
 * Pose format (data-driven, matches data/techniques.json):
 *   pose[jointName] = [x, y, z]   // slider values in slot order, degrees
 *   pose.root       = { x, z, ry, y }  // world placement (see ROOT_SPEC)
 * A joint's slot is 0=x,1=y,2=z. Slots the joint doesn't use are ignored.
 * The stored value is the *labeled slider value*; the rig applies the
 * anatomical sign (so a knee "Bend" of 90 flexes the right way, and the
 * stored number stays a friendly positive 90). This keeps the editor and
 * the JSON trivially in sync: slider value === stored value.
 */

/* ------------------------------------------------------------------ */
/* Proportions (metres). Figure faces +Z; right side = +X.            */
/* ------------------------------------------------------------------ */
const P = {
  standH: 0.95,          // hip height off the ground when standing
  hipToSpine:  0.16,
  spineToChest:0.16,
  chestToNeck: 0.18,
  neckToHead:  0.10,
  chestToShoulderX: 0.14,
  chestToShoulderY: 0.12,
  shoulderToArmX: 0.06,
  shoulderToArmY: 0.05,
  upperArm: 0.29,
  foreArm:  0.25,
  hand:     0.11,
  hipX: 0.10,
  hipDrop: 0.06,
  thigh: 0.45,
  shin:  0.42,
  foot:  0.24,
};

/* ------------------------------------------------------------------ */
/* Joint DOF table — the anatomical limits, verbatim from the spec.   */
/* Each dof: { label, axis:'x'|'y'|'z', min, max, sign?, mirror? }     */
/*   sign   : baked anatomical direction (default +1)                  */
/*   mirror : this axis negates between Left/Right instances           */
/* Elbows and knees are single-slider hinges by design.               */
/* ------------------------------------------------------------------ */
const DOF = {
  neck:  [ {label:'Nod',axis:'x',min:-40,max:40},
           {label:'Turn',axis:'y',min:-70,max:70,mirror:true},
           {label:'Tilt',axis:'z',min:-30,max:30,mirror:true} ],
  chest: [ {label:'Bend',axis:'x',min:-20,max:40},
           {label:'Twist',axis:'y',min:-35,max:35,mirror:true},
           {label:'Side-bend',axis:'z',min:-25,max:25,mirror:true} ],
  spine: [ {label:'Bend',axis:'x',min:-20,max:40},
           {label:'Twist',axis:'y',min:-35,max:35,mirror:true},
           {label:'Side-bend',axis:'z',min:-25,max:25,mirror:true} ],
  /* NOTE on signs: arm/leg bones extend along local -Y, so a POSITIVE
     X-rotation swings the limb tip BACKWARD (-Z). Joints whose "positive
     slider = forward/up" therefore need sign:-1 baked in. Verified against
     on-screen motion — do not "simplify" these away. */
  shoulder: [ {label:'Forward-back',axis:'y',min:-20,max:20,mirror:true},
              {label:'Shrug',axis:'z',min:-15,max:25,mirror:true} ],
  upperArm: [ {label:'Forward-back',axis:'x',min:-50,max:170,sign:-1},
              {label:'Twist',axis:'y',min:-90,max:90,mirror:true},
              {label:'Raise-lower',axis:'z',min:-60,max:170,mirror:true} ],
  forearm: [ {label:'Bend',axis:'x',min:0,max:150,sign:-1} ],
  hand:  [ {label:'Bend',axis:'x',min:-70,max:70,sign:-1},
           {label:'Deviate',axis:'z',min:-25,max:25,mirror:true} ],
  thigh: [ {label:'Forward-back',axis:'x',min:-30,max:110,sign:-1},
           {label:'Twist',axis:'y',min:-40,max:40,mirror:true},
           {label:'Out-in',axis:'z',min:-45,max:30,sign:-1,mirror:true} ],
  shin:  [ {label:'Bend',axis:'x',min:0,max:140,sign:1} ],
  foot:  [ {label:'Point-flex',axis:'x',min:-40,max:30,sign:-1},
           {label:'Roll',axis:'z',min:-20,max:20,mirror:true} ],
  hips:  [ {label:'Bend',axis:'x',min:-20,max:30},
           {label:'Twist',axis:'y',min:-40,max:40,mirror:true},
           {label:'Side-bend',axis:'z',min:-20,max:20,mirror:true} ],
};

const ROOT_SPEC = [
  {key:'x',  label:'Slide X',        min:-2,   max:2   },
  {key:'z',  label:'Slide Z',        min:-2,   max:2   },
  {key:'ry', label:'Turn (Y)',       min:-180, max:180 },
  {key:'y',  label:'Crouch',         min:0,    max:1   },
];

/* ------------------------------------------------------------------ */
/* Skeleton definition. offset = rest position relative to parent.    */
/* dof references DOF table above; side = 'L' | 'R' | null.           */
/* limb = geometry drawn for this bone (see buildLimb).               */
/* ------------------------------------------------------------------ */
const S = {
  L: -1, R: 1,
};

const JOINTS = [
  { name:'hips',  parent:null,   offset:[0,0,0],
    dof:'hips',  limb:{type:'box', size:[0.30,0.20,0.20], center:[0,-0.02,0]} },

  { name:'spine', parent:'hips', offset:[0,P.hipToSpine,0],
    dof:'spine', limb:{type:'box', size:[0.30,0.20,0.19], center:[0,0.07,0]} },
  { name:'chest', parent:'spine',offset:[0,P.spineToChest,0],
    dof:'chest', limb:{type:'box', size:[0.35,0.22,0.21], center:[0,0.09,0]} },
  { name:'neck',  parent:'chest',offset:[0,P.chestToNeck,0],
    dof:'neck',  limb:{type:'cyl', r:0.045, h:0.12, center:[0,0.05,0]} },
  { name:'head',  parent:'neck', offset:[0,P.neckToHead,0],
    dof:null,    limb:{type:'head', r:0.115, center:[0,0.10,0]} },

  { name:'shoulderR', parent:'chest', side:'R', offset:[ P.chestToShoulderX,P.chestToShoulderY,0],
    dof:'shoulder', limb:{type:'sph', r:0.055, center:[0.03,-0.02,0]} },
  { name:'shoulderL', parent:'chest', side:'L', offset:[-P.chestToShoulderX,P.chestToShoulderY,0],
    dof:'shoulder', limb:{type:'sph', r:0.055, center:[-0.03,-0.02,0]} },

  { name:'upperArmR', parent:'shoulderR', side:'R', offset:[ P.shoulderToArmX,-P.shoulderToArmY,0],
    dof:'upperArm', limb:{type:'cap', r:0.05, h:P.upperArm, center:[0,-P.upperArm/2,0]} },
  { name:'upperArmL', parent:'shoulderL', side:'L', offset:[-P.shoulderToArmX,-P.shoulderToArmY,0],
    dof:'upperArm', limb:{type:'cap', r:0.05, h:P.upperArm, center:[0,-P.upperArm/2,0]} },

  { name:'forearmR', parent:'upperArmR', side:'R', offset:[0,-P.upperArm,0],
    dof:'forearm', limb:{type:'cap', r:0.043, h:P.foreArm, center:[0,-P.foreArm/2,0]} },
  { name:'forearmL', parent:'upperArmL', side:'L', offset:[0,-P.upperArm,0],
    dof:'forearm', limb:{type:'cap', r:0.043, h:P.foreArm, center:[0,-P.foreArm/2,0]} },

  { name:'handR', parent:'forearmR', side:'R', offset:[0,-P.foreArm,0],
    dof:'hand', limb:{type:'box', size:[0.09,P.hand,0.05], center:[0,-P.hand/2,0]} },
  { name:'handL', parent:'forearmL', side:'L', offset:[0,-P.foreArm,0],
    dof:'hand', limb:{type:'box', size:[0.09,P.hand,0.05], center:[0,-P.hand/2,0]} },

  { name:'thighR', parent:'hips', side:'R', offset:[ P.hipX,-P.hipDrop,0],
    dof:'thigh', limb:{type:'cap', r:0.075, h:P.thigh, center:[0,-P.thigh/2,0]} },
  { name:'thighL', parent:'hips', side:'L', offset:[-P.hipX,-P.hipDrop,0],
    dof:'thigh', limb:{type:'cap', r:0.075, h:P.thigh, center:[0,-P.thigh/2,0]} },

  { name:'shinR', parent:'thighR', side:'R', offset:[0,-P.thigh,0],
    dof:'shin', limb:{type:'cap', r:0.06, h:P.shin, center:[0,-P.shin/2,0]} },
  { name:'shinL', parent:'thighL', side:'L', offset:[0,-P.thigh,0],
    dof:'shin', limb:{type:'cap', r:0.06, h:P.shin, center:[0,-P.shin/2,0]} },

  { name:'footR', parent:'shinR', side:'R', offset:[0,-P.shin,0],
    dof:'foot', limb:{type:'box', size:[0.10,0.06,P.foot], center:[0,-0.03,0.07]} },
  { name:'footL', parent:'shinL', side:'L', offset:[0,-P.shin,0],
    dof:'foot', limb:{type:'box', size:[0.10,0.06,P.foot], center:[0,-0.03,0.07]} },
];

/* Named body sockets: { bone, offset } → world position each frame.  */
const ANCHOR_SPECS = {
  throat:     { bone:'neck', offset:[0, 0.05, 0.05] },
  chinR:      { bone:'head', offset:[0.04, 0.0, 0.10] },
  chinL:      { bone:'head', offset:[-0.04, 0.0, 0.10] },
  lapelR:     { bone:'chest',offset:[0.10, 0.14, 0.11] },
  lapelL:     { bone:'chest',offset:[-0.10,0.14, 0.11] },
  shoulderR:  { bone:'shoulderR', offset:[0.03,-0.02,0] },
  shoulderL:  { bone:'shoulderL', offset:[-0.03,-0.02,0] },
  wristR:     { bone:'handR', offset:[0,-0.02,0] },
  wristL:     { bone:'handL', offset:[0,-0.02,0] },
  elbowR:     { bone:'forearmR', offset:[0,0,0] },
  elbowL:     { bone:'forearmL', offset:[0,0,0] },
  waistFront: { bone:'hips', offset:[0,0.02,0.13] },
  waistRear:  { bone:'hips', offset:[0,0.02,-0.13] },
  neckSideR:  { bone:'neck', offset:[0.05,0.03,0] },
  neckSideL:  { bone:'neck', offset:[-0.05,0.03,0] },
  neckRear:   { bone:'neck', offset:[0,0.03,-0.06] },
  headTop:    { bone:'head', offset:[0,0.22,0] },
  hipR:        { bone:'hips', offset:[0.12,-0.02,0] },
  hipL:        { bone:'hips', offset:[-0.12,-0.02,0] },
};

/* Joints grouped for the editor's picker dropdown. */
const JOINT_GROUPS = [
  { label:'Torso & Head', joints:['hips','spine','chest','neck'] },
  { label:'Right Arm', joints:['shoulderR','upperArmR','forearmR','handR'] },
  { label:'Left Arm',  joints:['shoulderL','upperArmL','forearmL','handL'] },
  { label:'Right Leg', joints:['thighR','shinR','footR'] },
  { label:'Left Leg',  joints:['thighL','shinL','footL'] },
];

const DEG = Math.PI / 180;
const clamp = (v, lo, hi) => v < lo ? lo : v > hi ? hi : v;

/* Public: DOF list for a joint (with side-aware presentation is handled
   by the editor; clamps/labels are identical L vs R). */
function dofFor(jointName){
  const j = JOINTS.find(o => o.name === jointName);
  if (!j || !j.dof) return [];
  return DOF[j.dof];
}

/* ------------------------------------------------------------------ */
/* Materials                                                          */
/* ------------------------------------------------------------------ */
function makeMaterials(THREE, palette){
  return {
    suit: new THREE.MeshStandardMaterial({ color: palette.suit, roughness:0.75, metalness:0.0 }),
    limb: new THREE.MeshStandardMaterial({ color: palette.limb, roughness:0.8,  metalness:0.0 }),
    skin: new THREE.MeshStandardMaterial({ color: palette.skin, roughness:0.85, metalness:0.0 }),
    belt: new THREE.MeshStandardMaterial({ color: palette.belt, roughness:0.6,  metalness:0.0 }),
  };
}

const PALETTES = {
  defender: { suit:'#3f6fb2', limb:'#5580bd', skin:'#d9a684', belt:'#20304a' },
  attacker: { suit:'#9aa0a8', limb:'#aab0b8', skin:'#cf9a78', belt:'#7a2b25' },
};

/* Build the mesh for one bone's limb. Returns an Object3D added to bone. */
function buildLimb(THREE, spec, mats, isHead){
  const g = new THREE.Group();
  let mesh;
  if (spec.type === 'box'){
    mesh = new THREE.Mesh(new THREE.BoxGeometry(...spec.size), mats.suit);
  } else if (spec.type === 'cyl'){
    mesh = new THREE.Mesh(new THREE.CylinderGeometry(spec.r, spec.r, spec.h, 16), mats.skin);
  } else if (spec.type === 'cap'){
    mesh = new THREE.Mesh(new THREE.CapsuleGeometry(spec.r, spec.h - spec.r*2, 6, 12), mats.limb);
  } else if (spec.type === 'sph'){
    mesh = new THREE.Mesh(new THREE.SphereGeometry(spec.r, 14, 12), mats.limb);
  } else if (spec.type === 'head'){
    mesh = new THREE.Mesh(new THREE.SphereGeometry(spec.r, 18, 16), mats.skin);
    // nose nub so facing direction is legible
    const nose = new THREE.Mesh(new THREE.BoxGeometry(0.03,0.03,0.05), mats.skin);
    nose.position.set(0, spec.center[1]-0.01, spec.r+0.01);
    nose.castShadow = true; g.add(nose);
    // simple eyes
    const eyeMat = new THREE.MeshStandardMaterial({ color:'#20242b', roughness:0.4 });
    for (const sx of [-0.045,0.045]){
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.014,8,8), eyeMat);
      eye.position.set(sx, spec.center[1]+0.02, spec.r-0.005);
      g.add(eye);
    }
  }
  mesh.position.set(...spec.center);
  mesh.castShadow = true; mesh.receiveShadow = false;
  g.add(mesh);
  return g;
}

/* ------------------------------------------------------------------ */
/* createFigure                                                       */
/* ------------------------------------------------------------------ */
function createFigure(THREE, opts = {}){
  const palette = PALETTES[opts.role === 'attacker' ? 'attacker' : 'defender'];
  const mats = makeMaterials(THREE, palette);

  const root = new THREE.Group();
  root.name = (opts.role || 'defender') + ':root';

  const bones = {};          // name -> Object3D (the joint pivot)
  const limbMeshes = {};     // name -> Group (for click-picking)

  for (const j of JOINTS){
    const bone = new THREE.Object3D();
    bone.name = j.name;
    bone.userData.joint = j;
    bone.position.set(...j.offset);
    const parent = j.parent ? bones[j.parent] : root;
    parent.add(bone);
    bones[j.name] = bone;

    if (j.limb){
      const limb = buildLimb(THREE, j.limb, mats, j.limb.type === 'head');
      limb.userData.jointName = j.name;
      limb.traverse(o => { if (o.isMesh) o.userData.jointName = j.name; });
      bone.add(limb);
      limbMeshes[j.name] = limb;
    }
  }

  // belt band around hips (visual identity)
  const beltGeo = new THREE.BoxGeometry(0.33, 0.06, 0.23);
  const beltMesh = new THREE.Mesh(beltGeo, mats.belt);
  beltMesh.position.set(0, 0.02, 0);
  beltMesh.castShadow = true;
  bones.hips.add(beltMesh);

  root.position.y = P.standH;

  const scratch = new THREE.Vector3();

  const api = {
    role: opts.role || 'defender',
    root, bones, limbMeshes, palette,

    /* Apply a full pose object to the skeleton. */
    setPose(pose){
      pose = pose || {};
      for (const j of JOINTS){
        const bone = bones[j.name];
        if (!j.dof){ bone.rotation.set(0,0,0); continue; }
        const vals = pose[j.name] || [0,0,0];
        const isLeft = j.side === 'L';
        let ex = 0, ey = 0, ez = 0;
        for (const d of DOF[j.dof]){
          const slot = d.axis === 'x' ? 0 : d.axis === 'y' ? 1 : 2;
          let v = clamp(Number(vals[slot]) || 0, d.min, d.max);
          const sign = (d.sign || 1) * (d.mirror && isLeft ? -1 : 1);
          v *= sign;
          if (d.axis === 'x') ex = v; else if (d.axis === 'y') ey = v; else ez = v;
        }
        bone.rotation.set(ex*DEG, ey*DEG, ez*DEG, 'XYZ');
      }
      const r = pose.root || {};
      root.position.x = Number(r.x) || 0;
      root.position.z = Number(r.z) || 0;
      root.position.y = P.standH - (Number(r.y) || 0) * 0.45;   // crouch 0..1
      root.rotation.y = (Number(r.ry) || 0) * DEG;
    },

    /* World position of a named anchor into `out` (THREE.Vector3). */
    resolveAnchor(name, out){
      const spec = ANCHOR_SPECS[name];
      out = out || new THREE.Vector3();
      if (!spec){ return out.set(0,0,0); }
      const bone = bones[spec.bone];
      out.set(...spec.offset);
      bone.localToWorld(out);
      return out;
    },

    /* World position of a hand bone (for IK / debugging). */
    handWorld(side, out){
      out = out || new THREE.Vector3();
      bones['hand'+side].getWorldPosition(out);
      return out;
    },

    updateMatrices(){ root.updateMatrixWorld(true); },
  };

  return api;
}

export {
  JOINTS, JOINT_GROUPS, DOF, ROOT_SPEC, ANCHOR_SPECS, PALETTES, P,
  dofFor, createFigure, clamp,
};
