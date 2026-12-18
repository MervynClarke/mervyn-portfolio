/*
 * editor.js — pose/keyframe authoring UI. Loaded ONLY when ?edit=1.
 *
 * Designed for an author with zero animation experience: no curves, no
 * timeline handles. The loop is: match a reference frame → nudge sliders →
 * Add Keyframe → repeat. IK-driven arms are locked; you pose the other figure.
 */
import { JOINT_GROUPS, DOF, ROOT_SPEC, ANCHOR_SPECS, dofFor, clamp } from './rig.js';

let VW;                       // the viewer API (window.__viewer)
let tech = null;             // current technique (working copy, live)
const ed = {
  figure: 'defender',
  joint: 'chest',
  kf: 0,
  undo: [], redo: [], maxUndo: 60,
  ref: { el:null, kind:null, url:null, flip:false, opacity:0.5 },
};

const ANCHOR_NAMES = Object.keys(ANCHOR_SPECS);
const HAND_LABEL = { handR:'Right Hand', handL:'Left Hand' };

/* ============================ entry ============================ */
export function initEditor(viewer){
  VW = viewer;
  injectCss();
  buildShell();
  window.__editorAPI = { onSelect(t){ setTech(t); } };
  // adopt whatever the viewer already selected
  setTech(VW.player.tech);
  wireCanvasPick();
  wireKeys();
  wireReferenceDrop();
  // show contact markers + a subtle grid always in editor
  VW.anchorGroup.visible = false;
  restoreAutosave();
}

function setTech(t){
  tech = t;
  if (!tech) return;
  ed.kf = 0;
  ed.figure = tech.solo ? 'defender' : ed.figure;
  seekKf();
  renderAll();
}

/* ============================ commit / undo ============================ */
function snapshot(){ return JSON.stringify({ tech, ph: tech.id }); }
function pushUndo(){
  ed.undo.push(snapshot());
  if (ed.undo.length > ed.maxUndo) ed.undo.shift();
  ed.redo.length = 0;
}
function applySnapshot(s){
  const data = JSON.parse(s);
  // copy fields back into the live tech object (keep identity)
  const idx = VW.techniques.findIndex(x=>x.id===data.tech.id);
  if (idx>=0){ Object.assign(VW.techniques[idx], data.tech); tech = VW.techniques[idx]; }
  commit(true);
  renderAll();
}
function undo(){ if(!ed.undo.length) return; ed.redo.push(snapshot()); applySnapshot(ed.undo.pop()); }
function redo(){ if(!ed.redo.length) return; ed.undo.push(snapshot()); applySnapshot(ed.redo.pop()); }

function commit(skipUndo){
  VW.player.recompute();
  seekKf(true);
  VW.renderSteps(tech); VW.renderMeta(tech); VW.buildList();
  autosave();
}
function seekKf(keepTime){
  const times = VW.player.times;
  ed.kf = Math.max(0, Math.min(ed.kf, VW.player.keyframeCount()-1));
  VW.player.playing = false;
  if (!keepTime) VW.player.seek(times[ed.kf] || 0);
}

/* ============================ keyframe pose access ============================ */
function ensureKf(i){
  if (!tech.keyframes[i]) tech.keyframes[i] = { index:i, duration:0.6, step:'' };
  return tech.keyframes[i];
}
function figKey(){ return ed.figure; }

// current resolved value (with inheritance) for a joint slot at ed.kf
function resolvedValue(joint, slot){
  const res = VW.player._resolved[figKey()][ed.kf];
  if (!res) return 0;
  if (joint==='root'){ const r=res.root||{}; return Number(r[slot])||0; }
  const v = res[joint]; return v ? (Number(v[slot])||0) : 0;
}
// write an override into ed.kf
function setJointValue(joint, slotOrKey, value){
  pushUndo();
  const kf = ensureKf(ed.kf);
  const who = figKey();
  kf[who] = kf[who] || {};
  if (joint==='root'){
    const cur = kf[who].root || {};
    // seed from resolved so we keep the other root fields
    const res = (VW.player._resolved[who][ed.kf]||{}).root || {};
    kf[who].root = Object.assign({ x:num(res.x), z:num(res.z), ry:num(res.ry), y:num(res.y) }, cur);
    kf[who].root[slotOrKey] = value;
  } else {
    // seed the full triple from resolved so untouched slots persist
    const res = VW.player._resolved[who][ed.kf] || {};
    const seed = (res[joint] || [0,0,0]).slice();
    const cur = (kf[who][joint] || seed).slice();
    cur[slotOrKey] = value;
    kf[who][joint] = cur;
  }
  commit();
}

/* which arms are IK-driven at ed.kf (sliders disabled) */
function ikArmsAt(kf){
  const out = {};
  for (const g of (tech.grips||[])){
    const from=g.fromKeyframe||0, to=(g.toKeyframe!=null?g.toKeyframe:99);
    if (kf>=from && kf<=to){
      const [f,h] = g.hand.split('.');
      out[f+':'+(h.endsWith('L')?'L':'R')] = true;
    }
  }
  return out;
}

/* ============================ UI: shell ============================ */
function buildShell(){
  const root = document.getElementById('editor-root');
  root.innerHTML =
    '<div id="ed-drawer" class="ed-drawer">'+
      '<div class="ed-head">'+
        '<b>✎ Pose Editor</b>'+
        '<span class="ed-status-wrap">status '+
          '<select id="ed-status"><option>placeholder</option><option>authored</option><option>reviewed</option></select>'+
        '</span>'+
        '<button id="ed-collapse" class="ed-x" title="Collapse">▸</button>'+
      '</div>'+
      '<div id="ed-body" class="ed-body">'+
        '<div class="ed-sec"><div class="ed-row">'+
          '<div class="ed-seg" id="ed-fig">'+
            '<button data-f="defender" class="on">Defender</button>'+
            '<button data-f="attacker">Attacker</button>'+
          '</div>'+
          '<button id="ed-mirrorpose" class="ed-btn ghost" title="Swap L/R on this figure">Mirror Pose</button>'+
        '</div>'+
        '<div class="ed-row"><label class="ed-lbl">Joint</label><select id="ed-joint" class="ed-grow"></select></div>'+
        '<div id="ed-sliders"></div>'+
        '</div>'+

        '<div class="ed-sec"><div class="ed-sec-t">Keyframes</div>'+
          '<div id="ed-kfstrip" class="ed-kfstrip"></div>'+
          '<div class="ed-row">'+
            '<button id="ed-addkf" class="ed-btn">+ Add Keyframe</button>'+
            '<button id="ed-dupkf" class="ed-btn ghost">Duplicate</button>'+
            '<button id="ed-delkf" class="ed-btn ghost">Delete</button>'+
            '<button id="ed-mvl" class="ed-btn ghost" title="Move earlier">◀</button>'+
            '<button id="ed-mvr" class="ed-btn ghost" title="Move later">▶</button>'+
          '</div>'+
          '<div class="ed-row"><label class="ed-lbl">Duration</label>'+
            '<input id="ed-dur" type="number" step="0.05" min="0.05" class="ed-num"> s</div>'+
          '<div class="ed-row"><label class="ed-lbl">Step</label></div>'+
          '<textarea id="ed-step" class="ed-step" rows="2" placeholder="Describe this step from class instruction…"></textarea>'+
        '</div>'+

        '<div class="ed-sec"><div class="ed-sec-t">Grips</div><div id="ed-grips"></div>'+
          '<button id="ed-addgrip" class="ed-btn ghost">+ Add Grip</button></div>'+

        '<div class="ed-sec"><div class="ed-sec-t">Attacker Placement</div><div id="ed-place"></div>'+
          '<div class="ed-row" id="ed-place-presets">'+
            '<button class="ed-btn ghost" data-place="front">Front</button>'+
            '<button class="ed-btn ghost" data-place="behind">Behind</button>'+
            '<button class="ed-btn ghost" data-place="left">Left</button>'+
            '<button class="ed-btn ghost" data-place="right">Right</button>'+
            '<button class="ed-btn ghost" data-place="mount">Mount</button>'+
          '</div></div>'+

        '<div class="ed-sec"><div class="ed-sec-t">Pose Presets</div>'+
          '<div id="ed-presets" class="ed-wrap"></div>'+
          '<div class="ed-row"><input id="ed-presetname" class="ed-grow" placeholder="preset name">'+
            '<button id="ed-savepreset" class="ed-btn ghost">Save Pose</button></div></div>'+

        '<div class="ed-sec"><div class="ed-sec-t">Reference Overlay</div>'+
          '<div class="ed-hint">Drop a video or image onto the viewport.</div>'+
          '<div class="ed-row"><label class="ed-lbl">Opacity</label>'+
            '<input id="ed-refop" type="range" min="0" max="100" value="50" class="ed-grow"></div>'+
          '<div class="ed-row"><label class="ed-chk"><input type="checkbox" id="ed-refflip"> Flip horizontally</label>'+
            '<button id="ed-refclear" class="ed-btn ghost">Remove</button></div>'+
          '<div id="ed-refvid" class="ed-row hidden">'+
            '<button id="ed-rvplay" class="ed-btn ghost">▶/⏸</button>'+
            '<button id="ed-rvback" class="ed-btn ghost">⏪ frame</button>'+
            '<button id="ed-rvfwd" class="ed-btn ghost">frame ⏩</button>'+
            '<input id="ed-rvscrub" type="range" min="0" max="1000" value="0" class="ed-grow"></div>'+
        '</div>'+

        '<div class="ed-sec"><div class="ed-row">'+
          '<button id="ed-undo" class="ed-btn ghost">↶ Undo</button>'+
          '<button id="ed-redo" class="ed-btn ghost">↷ Redo</button></div>'+
          '<div class="ed-row">'+
          '<button id="ed-copy" class="ed-btn">Copy JSON</button>'+
          '<button id="ed-download" class="ed-btn ghost">Download techniques.json</button></div>'+
          '<div class="ed-row">'+
          '<button id="ed-load" class="ed-btn ghost">Load JSON…</button>'+
          '<input id="ed-file" type="file" accept="application/json,.json" class="hidden"></div>'+
        '</div>'+
      '</div>'+
    '</div>';

  // wire static controls
  document.getElementById('ed-collapse').onclick = ()=>{
    const d = document.getElementById('ed-drawer'); d.classList.toggle('collapsed');
    document.getElementById('ed-collapse').textContent = d.classList.contains('collapsed')?'◂':'▸';
  };
  segWire('ed-fig', b=>{ ed.figure=b.dataset.f; renderAll(); });
  document.getElementById('ed-joint').onchange = e=>{ ed.joint=e.target.value; renderSliders(); highlightPick(); };
  document.getElementById('ed-status').onchange = e=>{ pushUndo(); tech.status=e.target.value; commit(); VW.player.tech && document.getElementById('badge').classList.toggle('hidden', tech.status==='reviewed'); };
  document.getElementById('ed-mirrorpose').onclick = mirrorFigurePose;

  document.getElementById('ed-addkf').onclick = addKeyframe;
  document.getElementById('ed-dupkf').onclick = ()=>duplicateKeyframe();
  document.getElementById('ed-delkf').onclick = deleteKeyframe;
  document.getElementById('ed-mvl').onclick = ()=>moveKeyframe(-1);
  document.getElementById('ed-mvr').onclick = ()=>moveKeyframe(1);
  document.getElementById('ed-dur').onchange = e=>{ pushUndo(); ensureKf(ed.kf).duration = Math.max(0.05, parseFloat(e.target.value)||0.6); commit(); renderKfStrip(); };
  document.getElementById('ed-step').onchange = e=>{ pushUndo(); ensureKf(ed.kf).step = e.target.value; commit(); };

  document.getElementById('ed-addgrip').onclick = addGrip;
  segPlaceWire();
  document.getElementById('ed-savepreset').onclick = savePreset;

  document.getElementById('ed-undo').onclick = undo;
  document.getElementById('ed-redo').onclick = redo;
  document.getElementById('ed-copy').onclick = copyJson;
  document.getElementById('ed-download').onclick = downloadJson;
  document.getElementById('ed-load').onclick = ()=>document.getElementById('ed-file').click();
  document.getElementById('ed-file').onchange = loadJsonFile;

  // reference overlay controls
  document.getElementById('ed-refop').oninput = e=>{ ed.ref.opacity=e.target.value/100; applyRef(); };
  document.getElementById('ed-refflip').onchange = e=>{ ed.ref.flip=e.target.checked; applyRef(); };
  document.getElementById('ed-refclear').onclick = clearRef;
  document.getElementById('ed-rvplay').onclick = ()=>{ const v=ed.ref.el; if(v&&v.paused)v.play(); else if(v)v.pause(); };
  document.getElementById('ed-rvback').onclick = ()=>frameStep(-1);
  document.getElementById('ed-rvfwd').onclick = ()=>frameStep(1);
  document.getElementById('ed-rvscrub').oninput = e=>{ const v=ed.ref.el; if(v&&v.duration) v.currentTime = v.duration*(e.target.value/1000); };
}

/* ============================ UI: render ============================ */
function renderAll(){
  if (!tech) return;
  document.getElementById('ed-status').value = tech.status||'placeholder';
  // figure seg availability
  document.querySelectorAll('#ed-fig button').forEach(b=>{
    b.classList.toggle('on', b.dataset.f===ed.figure);
    b.disabled = tech.solo && b.dataset.f==='attacker';
  });
  renderJointSelect();
  renderSliders();
  renderKfStrip();
  renderKfFields();
  renderGrips();
  renderPlacement();
  renderPresets();
  highlightPick();
}
function renderJointSelect(){
  const sel = document.getElementById('ed-joint');
  sel.innerHTML='';
  const rootOpt=document.createElement('option'); rootOpt.value='root'; rootOpt.textContent='Root (whole body)'; sel.appendChild(rootOpt);
  for (const g of JOINT_GROUPS){
    const og=document.createElement('optgroup'); og.label=g.label;
    for (const j of g.joints){ const o=document.createElement('option'); o.value=j; o.textContent=j; og.appendChild(o); }
    sel.appendChild(og);
  }
  sel.value = ed.joint;
}
function renderSliders(){
  const host = document.getElementById('ed-sliders'); host.innerHTML='';
  const joint = ed.joint;
  const ik = ikArmsAt(ed.kf);
  const armSide = joint.endsWith('L')?'L':joint.endsWith('R')?'R':null;
  const isArm = /^(upperArm|forearm|hand)/.test(joint);
  const locked = isArm && armSide && ik[ed.figure+':'+armSide];

  if (joint==='root'){
    for (const d of ROOT_SPEC) host.appendChild(sliderRow(d.label, d.key, resolvedValue('root', d.key), d.min, d.max, false, 'root'));
    return;
  }
  const dof = dofFor(joint);
  if (!dof.length){ host.innerHTML='<div class="ed-hint">This joint has no adjustable rotation.</div>'; return; }
  if (locked) host.innerHTML='<div class="ed-hint ik">Driven by grip — pose the other figure instead.</div>';
  for (const d of dof){
    const slot = d.axis==='x'?0:d.axis==='y'?1:2;
    host.appendChild(sliderRow(d.label, slot, resolvedValue(joint, slot), d.min, d.max, locked, joint));
  }
}
function sliderRow(label, key, val, min, max, disabled, joint){
  const row=document.createElement('div'); row.className='ed-slider'+(disabled?' dis':'');
  const l=document.createElement('div'); l.className='ed-slabel'; l.textContent=label;
  const r=document.createElement('input'); r.type='range'; r.min=min; r.max=max; r.step=(max-min>6?1:0.02); r.value=val; r.disabled=disabled;
  const n=document.createElement('input'); n.type='number'; n.className='ed-num'; n.value=round(val); n.min=min; n.max=max; n.disabled=disabled;
  const apply=v=>{ v=clamp(parseFloat(v)||0,min,max); r.value=v; n.value=round(v); setJointValue(joint, key, v); };
  r.oninput=()=>{ n.value=round(r.value); };
  r.onchange=()=>apply(r.value);
  n.onchange=()=>apply(n.value);
  row.appendChild(l); row.appendChild(r); row.appendChild(n);
  return row;
}
function renderKfStrip(){
  const host=document.getElementById('ed-kfstrip'); host.innerHTML='';
  (tech.keyframes||[]).forEach((kf,i)=>{
    const b=document.createElement('button'); b.className='ed-kf'+(i===ed.kf?' on':'');
    b.textContent=(i+1); b.title=kf.step||'';
    b.onclick=()=>{ ed.kf=i; seekKf(); renderSliders(); renderKfFields(); renderKfStrip(); renderGrips(); };
    host.appendChild(b);
  });
}
function renderKfFields(){
  const kf = tech.keyframes[ed.kf];
  document.getElementById('ed-dur').value = kf ? (kf.duration!=null?kf.duration:0.6) : '';
  document.getElementById('ed-step').value = kf ? (kf.step||'') : '';
}

/* ============================ keyframes ============================ */
function currentPoseSnapshot(who){
  // full resolved pose at current kf for a figure → a flat override
  const res = VW.player._resolved[who][ed.kf] || {};
  return JSON.parse(JSON.stringify(res));
}
function addKeyframe(){
  pushUndo();
  const at = ed.kf;
  const nk = { index:at+1, duration:0.5, step:'',
    defender: currentPoseSnapshot('defender') };
  if (!tech.solo) nk.attacker = currentPoseSnapshot('attacker');
  tech.keyframes.splice(at+1, 0, nk);
  reindex(); ed.kf=at+1; commit(); renderAll();
}
function duplicateKeyframe(){
  pushUndo();
  const src = tech.keyframes[ed.kf]; if(!src) return;
  const copy = JSON.parse(JSON.stringify(src));
  tech.keyframes.splice(ed.kf+1,0,copy); reindex(); ed.kf++; commit(); renderAll();
}
function deleteKeyframe(){
  if (tech.keyframes.length<=1) return;
  pushUndo();
  tech.keyframes.splice(ed.kf,1); reindex(); ed.kf=Math.max(0,ed.kf-1); commit(); renderAll();
}
function moveKeyframe(d){
  const j=ed.kf+d; if(j<0||j>=tech.keyframes.length) return;
  pushUndo();
  const arr=tech.keyframes; [arr[ed.kf],arr[j]]=[arr[j],arr[ed.kf]]; ed.kf=j; reindex(); commit(); renderAll();
}
function reindex(){ tech.keyframes.forEach((k,i)=>k.index=i); }

function mirrorFigurePose(){
  pushUndo();
  const who=figKey();
  const kf=ensureKf(ed.kf); kf[who]=kf[who]||{};
  const res=VW.player._resolved[who][ed.kf]||{};
  const swapped={};
  for (const name in res){
    if (name==='root'){ const r=res.root; swapped.root={x:-num(r.x),z:num(r.z),y:num(r.y),ry:-num(r.ry)}; continue; }
    const tgt = name.endsWith('L')?name.slice(0,-1)+'R':name.endsWith('R')?name.slice(0,-1)+'L':name;
    const dof = DOF[dofKeyOf(name)]||[];
    const vals=(res[name]||[0,0,0]).slice();
    const nv=[0,0,0];
    for (const d of dof){ const s=d.axis==='x'?0:d.axis==='y'?1:2; nv[s]=d.mirror?-num(vals[s]):num(vals[s]); }
    swapped[tgt]=nv;
  }
  kf[who]=swapped; commit(); renderAll();
}
/* ============================ grips ============================ */
function renderGrips(){
  const host=document.getElementById('ed-grips'); host.innerHTML='';
  (tech.grips||[]).forEach((g,i)=>{
    const [hf,hb]=g.hand.split('.'); const [af,an]=g.anchor.split('.');
    const row=document.createElement('div'); row.className='ed-grip';
    row.innerHTML =
      figSel(hf,'gh-f')+ handSel(hb,'gh-h')+' grips '+ figSel(af,'ga-f')+ anchorSel(an,'ga-a')+
      ' KF <input type="number" class="ed-kfnum gf" value="'+(g.fromKeyframe||0)+'" min="0"> to '+
      '<input type="number" class="ed-kfnum gt" value="'+(g.toKeyframe!=null?g.toKeyframe:0)+'" min="0">'+
      ' <button class="ed-x gdel">✕</button>'+
      '<div class="ed-slider small"><div class="ed-slabel">Elbow hint</div>'+
      '<input type="range" class="gh-hint" min="-90" max="90" step="1" value="'+(g.elbowHint||0)+'">'+
      '<input type="number" class="ed-num gh-hintn" value="'+(g.elbowHint||0)+'"></div>';
    // wire
    const set=(k,v)=>{ pushUndo(); Object.assign(g,updateGrip(g,k,v)); commit(); renderGrips(); };
    row.querySelector('.gh-f').onchange=e=>set('hf',e.target.value);
    row.querySelector('.gh-h').onchange=e=>set('hb',e.target.value);
    row.querySelector('.ga-f').onchange=e=>set('af',e.target.value);
    row.querySelector('.ga-a').onchange=e=>set('an',e.target.value);
    row.querySelector('.gf').onchange=e=>{ pushUndo(); g.fromKeyframe=parseInt(e.target.value)||0; commit(); };
    row.querySelector('.gt').onchange=e=>{ pushUndo(); g.toKeyframe=parseInt(e.target.value)||0; commit(); };
    row.querySelector('.gdel').onclick=()=>{ pushUndo(); tech.grips.splice(i,1); commit(); renderGrips(); };
    const hint=row.querySelector('.gh-hint'), hintn=row.querySelector('.gh-hintn');
    hint.oninput=()=>{ hintn.value=hint.value; };
    hint.onchange=()=>{ pushUndo(); g.elbowHint=parseFloat(hint.value)||0; commit(); };
    hintn.onchange=()=>{ hint.value=hintn.value; pushUndo(); g.elbowHint=parseFloat(hintn.value)||0; commit(); };
    host.appendChild(row);
  });
}
function updateGrip(g,k,v){
  let [hf,hb]=g.hand.split('.'); let [af,an]=g.anchor.split('.');
  if(k==='hf')hf=v; if(k==='hb')hb=v; if(k==='af')af=v; if(k==='an')an=v;
  return { hand:hf+'.'+hb, anchor:af+'.'+an };
}
function addGrip(){
  pushUndo();
  tech.grips=tech.grips||[];
  tech.grips.push({ hand:'attacker.handR', anchor:'defender.throat', fromKeyframe:0, toKeyframe:Math.max(0,tech.keyframes.length-1), elbowHint:0 });
  commit(); renderGrips();
}
function figSel(v,cls){ return '<select class="'+cls+'"><option'+(v==='defender'?' selected':'')+'>defender</option><option'+(v==='attacker'?' selected':'')+'>attacker</option></select>'; }
function handSel(v,cls){ return '<select class="'+cls+'"><option value="handR"'+(v==='handR'?' selected':'')+'>Right Hand</option><option value="handL"'+(v==='handL'?' selected':'')+'>Left Hand</option></select>'; }
function anchorSel(v,cls){ return '<select class="'+cls+'">'+ANCHOR_NAMES.map(a=>'<option'+(a===v?' selected':'')+'>'+a+'</option>').join('')+'</select>'; }

/* ============================ placement ============================ */
function renderPlacement(){
  const host=document.getElementById('ed-place'); host.innerHTML='';
  const a = tech.attackerStart || (tech.attackerStart={distance:0.55,angle:0,facing:180});
  const defs=[['distance','Distance',0.2,1.2,0.01],['angle','Angle around',-180,180,1],['facing','Facing',-180,180,1]];
  for (const [k,label,min,max,step] of defs){
    const row=document.createElement('div'); row.className='ed-slider';
    row.innerHTML='<div class="ed-slabel">'+label+'</div>'+
      '<input type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+(a[k]!=null?a[k]:0)+'">'+
      '<input type="number" class="ed-num" value="'+round(a[k]!=null?a[k]:0)+'">';
    const rg=row.querySelector('input[type=range]'), nn=row.querySelector('input[type=number]');
    const set=v=>{ v=clamp(parseFloat(v)||0,min,max); rg.value=v; nn.value=round(v); pushUndo(); a[k]=v; commit(); };
    rg.oninput=()=>nn.value=round(rg.value); rg.onchange=()=>set(rg.value); nn.onchange=()=>set(nn.value);
    host.appendChild(row);
  }
  if (tech.solo) host.innerHTML='<div class="ed-hint">Solo technique — no attacker.</div>';
}
function segPlaceWire(){
  document.querySelectorAll('#ed-place-presets [data-place]').forEach(b=>{
    b.onclick=()=>{
      const P={front:[0.5,0,180],behind:[0.5,180,0],left:[0.5,-90,90],right:[0.5,90,-90],mount:[0.25,0,180]};
      const v=P[b.dataset.place]; pushUndo();
      tech.attackerStart={distance:v[0],angle:v[1],facing:v[2]}; commit(); renderPlacement();
    };
  });
}

/* ============================ presets ============================ */
const BUILTIN_PRESETS = {
  'Rest': {},
  'Natural Stance': { thighR:[6,0,-4], thighL:[6,0,4], shinR:[6,0,0], shinL:[6,0,0] },
  'Fighting Stance': { hips:[5,0,0], thighR:[15,0,-8], shinR:[25,0,0], thighL:[10,0,8], shinL:[20,0,0],
    upperArmR:[35,0,25], forearmR:[90,0,0], upperArmL:[35,0,25], forearmL:[90,0,0] },
  'Hands-Up Guard': { upperArmR:[40,0,30], forearmR:[100,0,0], upperArmL:[40,0,30], forearmL:[100,0,0], neck:[5,0,0] },
  'Choke Grip (attacker)': { upperArmR:[80,0,20], forearmR:[60,0,0], upperArmL:[80,0,20], forearmL:[60,0,0] },
  'Bear Hug (attacker)': { upperArmR:[70,0,40], forearmR:[110,0,0], upperArmL:[70,0,40], forearmL:[110,0,0], hips:[10,0,0] },
};
function userPresets(){ try{ return JSON.parse(localStorage.getItem('hosinsul-presets')||'{}'); }catch(e){ return {}; } }
function renderPresets(){
  const host=document.getElementById('ed-presets'); host.innerHTML='';
  const all=Object.assign({}, BUILTIN_PRESETS, userPresets());
  for (const name in all){
    const b=document.createElement('button'); b.className='ed-chip'; b.textContent=name;
    b.onclick=()=>applyPreset(all[name]); host.appendChild(b);
  }
}
function applyPreset(pose){
  pushUndo();
  const who=figKey(); const kf=ensureKf(ed.kf); kf[who]=kf[who]||{};
  for (const j in pose) kf[who][j]=pose[j].slice();
  commit(); renderAll();
}
function savePreset(){
  const name=(document.getElementById('ed-presetname').value||'').trim(); if(!name) return;
  const who=figKey(); const res=VW.player._resolved[who][ed.kf]||{};
  const pose={}; for(const j in res){ if(j==='root')continue; pose[j]=(res[j]||[0,0,0]).slice(); }
  const up=userPresets(); up[name]=pose;
  try{ localStorage.setItem('hosinsul-presets', JSON.stringify(up)); }catch(e){}
  document.getElementById('ed-presetname').value=''; renderPresets();
}

/* ============================ reference overlay ============================ */
function wireReferenceDrop(){
  const wrap=VW.wrap;
  ['dragover','drop'].forEach(ev=>wrap.addEventListener(ev,e=>{e.preventDefault();}));
  wrap.addEventListener('drop', e=>{
    const f=e.dataTransfer.files[0]; if(!f) return;
    setRefFile(f);
  });
}
function setRefFile(f){
  clearRef();
  const url=URL.createObjectURL(f); ed.ref.url=url;
  const holder=document.getElementById('refcanvas-holder');
  if (f.type.startsWith('video')){
    const v=document.createElement('video'); v.src=url; v.loop=true; v.muted=true; v.playsInline=true;
    v.ontimeupdate=()=>{ const s=document.getElementById('ed-rvscrub'); if(v.duration) s.value=Math.round(1000*v.currentTime/v.duration); };
    holder.appendChild(v); ed.ref.el=v; ed.ref.kind='video';
    document.getElementById('ed-refvid').classList.remove('hidden');
  } else {
    const img=document.createElement('img'); img.src=url; holder.appendChild(img); ed.ref.el=img; ed.ref.kind='image';
    document.getElementById('ed-refvid').classList.add('hidden');
  }
  applyRef();
}
function applyRef(){
  const el=ed.ref.el; if(!el) return;
  el.style.opacity=ed.ref.opacity;
  el.style.transform=ed.ref.flip?'scaleX(-1)':'none';
}
function clearRef(){
  const holder=document.getElementById('refcanvas-holder'); holder.innerHTML='';
  if (ed.ref.url) URL.revokeObjectURL(ed.ref.url);
  ed.ref={ el:null, kind:null, url:null, flip:document.getElementById('ed-refflip').checked, opacity:ed.ref.opacity };
  document.getElementById('ed-refvid').classList.add('hidden');
}
function frameStep(dir){ const v=ed.ref.el; if(v&&v.tagName==='VIDEO'){ v.pause(); v.currentTime=Math.max(0,Math.min(v.duration||0, v.currentTime + dir*(1/30))); } }

/* ============================ export / import ============================ */
function fullDoc(){ return { schemaVersion:1, techniques: VW.techniques }; }
function copyJson(){
  const s=JSON.stringify(tech,null,2);
  navigator.clipboard && navigator.clipboard.writeText(s).then(
    ()=>toast('Copied this technique to clipboard'),
    ()=>fallbackCopy(s));
}
function downloadJson(){
  const blob=new Blob([JSON.stringify(fullDoc(),null,2)],{type:'application/json'});
  const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='techniques.json'; a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
function loadJsonFile(e){
  const f=e.target.files[0]; if(!f) return;
  const r=new FileReader();
  r.onload=()=>{ try{ importDoc(JSON.parse(r.result)); toast('Loaded JSON'); }catch(err){ toast('Invalid JSON: '+err.message); } };
  r.readAsText(f); e.target.value='';
}
function importDoc(doc){
  if (doc.techniques && Array.isArray(doc.techniques)){
    VW.techniques.length=0; doc.techniques.forEach(t=>VW.techniques.push(t));
  } else if (doc.id && doc.keyframes){
    const i=VW.techniques.findIndex(x=>x.id===doc.id);
    if(i>=0) VW.techniques[i]=doc; else VW.techniques.push(doc);
  }
  VW.buildList();
  const cur=VW.techniques.find(x=>x.id===(tech&&tech.id))||VW.techniques[0];
  VW.selectTechnique(cur.id);
}

/* ============================ canvas pick (raycast) ============================ */
function wireCanvasPick(){
  const c=VW.canvas, THREE=VW.THREE;
  const ray=new THREE.Raycaster(); const m=new THREE.Vector2();
  let dx=0,dy=0,down=null;
  c.addEventListener('pointerdown',e=>{ down=[e.clientX,e.clientY]; dx=0;dy=0; });
  c.addEventListener('pointermove',e=>{ if(down){ dx=Math.abs(e.clientX-down[0]); dy=Math.abs(e.clientY-down[1]); } });
  c.addEventListener('pointerup',e=>{
    if(!down) return; const moved=dx+dy>5; down=null; if(moved) return;
    const r=c.getBoundingClientRect();
    m.x=((e.clientX-r.left)/r.width)*2-1; m.y=-((e.clientY-r.top)/r.height)*2+1;
    ray.setFromCamera(m, VW.camera);
    const targets=[];
    for (const fig of [VW.player.defender, VW.player.attacker]){
      if (fig===VW.player.attacker && VW.player.attacker.hidden) continue;
      for (const n in fig.limbMeshes) targets.push(fig.limbMeshes[n]);
    }
    const hits=ray.intersectObjects(targets,true);
    if(hits.length){
      let o=hits[0].object; while(o&&!o.userData.jointName) o=o.parent;
      if(o&&o.userData.jointName){
        // which figure?
        let f=VW.player.defender.root.getObjectById(o.id)?'defender':'attacker';
        // more robust: check ancestry
        f = belongsTo(o, VW.player.attacker.root)?'attacker':'defender';
        ed.figure=f; ed.joint=o.userData.jointName;
        renderAll();
      }
    }
  });
}
function belongsTo(obj, root){ let o=obj; while(o){ if(o===root) return true; o=o.parent; } return false; }
function highlightPick(){
  // tint selected joint's limb
  for (const fig of [VW.player.defender, VW.player.attacker]){
    for (const n in fig.limbMeshes){
      fig.limbMeshes[n].traverse(o=>{ if(o.isMesh&&o.material&&o.material.emissive) o.material.emissive.setHex(0x000000); });
    }
  }
  const fig=ed.figure==='attacker'?VW.player.attacker:VW.player.defender;
  const lm=fig.limbMeshes[ed.joint];
  if(lm) lm.traverse(o=>{ if(o.isMesh&&o.material&&o.material.emissive) o.material.emissive.setHex(0x335577); });
}

/* ============================ keys, autosave, misc ============================ */
function wireKeys(){
  window.addEventListener('keydown', e=>{
    if (e.target.matches('input,textarea,select')) return;
    if ((e.ctrlKey||e.metaKey) && e.key.toLowerCase()==='z'){ e.preventDefault(); e.shiftKey?redo():undo(); }
    else if (e.key===']'){ ed.kf=Math.min(ed.kf+1,VW.player.keyframeCount()-1); seekKf(); renderAll(); }
    else if (e.key==='['){ ed.kf=Math.max(ed.kf-1,0); seekKf(); renderAll(); }
  });
}
function autosave(){ try{ localStorage.setItem('hosinsul-edit', JSON.stringify(fullDoc())); }catch(e){ /* in-memory fallback: no-op */ } }
function restoreAutosave(){ /* opt-in only; we don't clobber the shipped data automatically */ }

function segWire(id,fn){ const s=document.getElementById(id); s.querySelectorAll('button').forEach(b=>b.onclick=()=>{ s.querySelectorAll('button').forEach(x=>x.classList.remove('on')); b.classList.add('on'); fn(b); }); }
function num(v){ return (typeof v==='number'&&isFinite(v))?v:(parseFloat(v)||0); }
function round(v){ return Math.round((parseFloat(v)||0)*100)/100; }
function toast(msg){
  let t=document.getElementById('ed-toast');
  if(!t){ t=document.createElement('div'); t.id='ed-toast'; document.body.appendChild(t); }
  t.textContent=msg; t.className='show'; clearTimeout(t._h); t._h=setTimeout(()=>t.className='',1800);
}
function fallbackCopy(s){ const ta=document.createElement('textarea'); ta.value=s; document.body.appendChild(ta); ta.select(); try{document.execCommand('copy');toast('Copied');}catch(e){toast('Copy failed');} ta.remove(); }

/* map a joint name to its DOF key (rig JOINTS dof field) */
import { JOINTS } from './rig.js';
function dofKeyOf(name){ const j=JOINTS.find(o=>o.name===name); return j&&j.dof; }

/* ============================ styles ============================ */
function injectCss(){
  const css = `
  .ed-drawer{position:fixed;top:64px;right:8px;width:340px;max-height:calc(100vh - 84px);z-index:40;
    background:var(--card);border:1px solid var(--line);border-radius:14px;box-shadow:0 10px 30px rgba(0,0,0,.35);
    display:flex;flex-direction:column;font-size:13px}
  .ed-drawer.collapsed{width:auto}
  .ed-drawer.collapsed .ed-body{display:none}
  .ed-head{display:flex;align-items:center;gap:8px;padding:9px 11px;border-bottom:1px solid var(--line)}
  .ed-head b{flex:0 0 auto}
  .ed-status-wrap{margin-left:auto;font-size:11px;color:var(--muted)}
  .ed-body{overflow:auto;padding:10px;display:flex;flex-direction:column;gap:12px}
  .ed-sec{border:1px solid var(--line);border-radius:10px;padding:9px}
  .ed-sec-t{font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.05em;color:var(--muted);margin-bottom:7px}
  .ed-row{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:5px 0}
  .ed-lbl{font-size:11px;font-weight:700;color:var(--muted);min-width:56px}
  .ed-grow{flex:1;min-width:60px}
  .ed-seg{display:inline-flex;background:var(--card-2);border-radius:8px;padding:2px}
  .ed-seg button{border:none;background:transparent;padding:6px 10px;border-radius:6px;font-weight:700;color:var(--muted);cursor:pointer;font-size:12.5px}
  .ed-seg button.on{background:var(--accent);color:#fff}
  .ed-seg button:disabled{opacity:.4;cursor:not-allowed}
  .ed-btn{border:none;border-radius:9px;background:var(--accent);color:#fff;font-weight:700;padding:7px 10px;font-size:12.5px;cursor:pointer}
  .ed-btn.ghost{background:var(--card-2);color:var(--ink)}
  .ed-x{border:none;background:var(--card-2);color:var(--ink);border-radius:7px;cursor:pointer;padding:3px 7px;font-weight:800}
  .ed-slider{display:grid;grid-template-columns:96px 1fr 56px;align-items:center;gap:7px;margin:6px 0}
  .ed-slider.small{grid-template-columns:70px 1fr 50px}
  .ed-slider.dis{opacity:.45}
  .ed-slabel{font-size:12px;color:var(--ink)}
  .ed-num{width:56px;border:1px solid var(--line);border-radius:6px;padding:4px;background:var(--card);color:var(--ink);font-size:12px}
  .ed-kfnum{width:44px;border:1px solid var(--line);border-radius:6px;padding:3px;background:var(--card);color:var(--ink)}
  input[type=range]{accent-color:var(--accent)}
  select{border:1px solid var(--line);border-radius:6px;padding:4px;background:var(--card);color:var(--ink);font-size:12px}
  .ed-kfstrip{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:6px}
  .ed-kf{width:30px;height:30px;border:1px solid var(--line);border-radius:7px;background:var(--card-2);color:var(--ink);font-weight:700;cursor:pointer}
  .ed-kf.on{background:var(--accent);color:#fff;border-color:var(--accent)}
  .ed-step{width:100%;border:1px solid var(--line);border-radius:8px;padding:6px;background:var(--card);color:var(--ink);font-family:inherit;font-size:12.5px;resize:vertical}
  .ed-grip{border:1px dashed var(--line);border-radius:9px;padding:7px;margin-bottom:7px;line-height:2}
  .ed-hint{font-size:11.5px;color:var(--muted);margin:2px 0}
  .ed-hint.ik{color:var(--warn-tx);background:var(--warn-bg);border:1px solid var(--warn-bd);border-radius:7px;padding:5px 7px}
  .ed-wrap{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:6px}
  .ed-chip{border:1px solid var(--line);background:var(--card-2);color:var(--ink);border-radius:999px;padding:4px 9px;font-size:12px;cursor:pointer}
  .ed-chk{font-size:12px;color:var(--ink);display:inline-flex;gap:5px;align-items:center}
  #ed-toast{position:fixed;bottom:20px;left:50%;transform:translateX(-50%) translateY(20px);opacity:0;
    background:#222;color:#fff;padding:9px 16px;border-radius:9px;z-index:60;transition:.2s;font-size:13px;pointer-events:none}
  #ed-toast.show{opacity:1;transform:translateX(-50%) translateY(0)}
  @media(max-width:1080px){ .ed-drawer{top:auto;bottom:8px;right:8px;left:8px;width:auto;max-height:60vh} }
  `;
  const s=document.createElement('style'); s.textContent=css; document.head.appendChild(s);
}
