/*
 * viewer.js — scene, camera, render loop, and the whole viewer UI.
 * The renderer knows nothing about Tang Soo Do; all content comes from data.
 */
import * as THREE from '../lib/three.module.js';
import { Player } from './player.js';
import { JOINTS, ANCHOR_SPECS } from './rig.js';

/* Data load: prefer techniques.json over http (edits show on refresh, no
   build step); fall back to the importable mirror for raw file:// use. */
async function loadData(){
  try {
    const url = new URL('../data/techniques.json', import.meta.url);
    const r = await fetch(url, { cache:'no-store' });
    if (r.ok) return await r.json();
  } catch(e){ /* file:// blocks fetch — use the mirror below */ }
  const m = await import('../data/techniques.js');
  return m.DATA;
}

/* ============================ scene ============================ */
const canvas = document.getElementById('viewport');
const wrap = document.getElementById('viewport-wrap');
const renderer = new THREE.WebGLRenderer({ canvas, antialias:true, alpha:true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(38, 1, 0.05, 100);

const ambient = new THREE.AmbientLight(0xffffff, 0.75);
scene.add(ambient);
const sun = new THREE.DirectionalLight(0xffffff, 1.4);
sun.position.set(2.2, 4.0, 2.6);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.camera.near = 0.5; sun.shadow.camera.far = 14;
sun.shadow.camera.left = -3; sun.shadow.camera.right = 3;
sun.shadow.camera.top = 3; sun.shadow.camera.bottom = -3;
sun.shadow.bias = -0.0008;
scene.add(sun);

/* ground + grid */
const groundMat = new THREE.ShadowMaterial({ opacity:0.28 });
const ground = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), groundMat);
ground.rotation.x = -Math.PI/2;
ground.receiveShadow = true;
scene.add(ground);
const grid = new THREE.GridHelper(12, 24);
grid.position.y = 0.001;
scene.add(grid);

/* ============================ player ============================ */
const player = new Player(THREE, scene);

/* ============================ overlays ============================ */
// skeleton lines
const skelMat = new THREE.LineBasicMaterial({ color:0x22d3ee });
const skelGeo = new THREE.BufferGeometry();
const skelSegs = [];        // pairs of [childBone, parentBone] across both figures
for (const fig of [player.defender, player.attacker]){
  for (const j of JOINTS){
    if (!j.parent) continue;
    skelSegs.push([fig.bones[j.name], fig.bones[j.parent]]);
  }
}
const skelPos = new Float32Array(skelSegs.length * 2 * 3);
skelGeo.setAttribute('position', new THREE.BufferAttribute(skelPos, 3));
const skeleton = new THREE.LineSegments(skelGeo, skelMat);
skeleton.frustumCulled = false;
skeleton.visible = false;
scene.add(skeleton);

// anchor markers
const anchorMat = new THREE.MeshBasicMaterial({ color:0xffcc33 });
const anchorGroup = new THREE.Group();
anchorGroup.visible = false;
scene.add(anchorGroup);
const anchorDots = [];
for (const fig of [player.defender, player.attacker]){
  for (const name of Object.keys(ANCHOR_SPECS)){
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), anchorMat);
    anchorGroup.add(dot);
    anchorDots.push({ fig, name, dot });
  }
}
// contact markers (grip points) — always built, shown in editor or with anchors
const contactMat = new THREE.MeshBasicMaterial({ color:0xff3355 });
const contactGroup = new THREE.Group();
scene.add(contactGroup);
const contactDots = [];
for (let i=0;i<6;i++){
  const d = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 10), contactMat);
  d.visible = false; contactGroup.add(d); contactDots.push(d);
}

const V = new THREE.Vector3();

/* ============================ camera orbit ============================ */
const cam = { target:new THREE.Vector3(0,0.95,0), radius:3.4, theta:0.5, phi:1.25, minR:1.2, maxR:9 };
function applyCam(){
  const sp = Math.sin(cam.phi), cp = Math.cos(cam.phi);
  camera.position.set(
    cam.target.x + cam.radius*sp*Math.sin(cam.theta),
    cam.target.y + cam.radius*cp,
    cam.target.z + cam.radius*sp*Math.cos(cam.theta)
  );
  camera.lookAt(cam.target);
}
const CAM_PRESETS = {
  front:{theta:0, phi:1.45}, rear:{theta:Math.PI, phi:1.45},
  side:{theta:Math.PI/2, phi:1.42}, top:{theta:0.001, phi:0.12},
  threequarter:{theta:0.6, phi:1.2},
};
function setPreset(name){
  const p = CAM_PRESETS[name]; if(!p) return;
  cam.theta = p.theta; cam.phi = p.phi;
  if (name==='top') cam.radius = 4.2;
  applyCam();
}

/* pointer + touch orbit */
(function(){
  let dragging=false, lx=0, ly=0, pinchD=0;
  const clampPhi = v => Math.max(0.08, Math.min(Math.PI-0.08, v));
  canvas.addEventListener('pointerdown', e=>{ dragging=true; lx=e.clientX; ly=e.clientY; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e=>{
    if(!dragging) return;
    const dx=e.clientX-lx, dy=e.clientY-ly; lx=e.clientX; ly=e.clientY;
    cam.theta -= dx*0.008; cam.phi = clampPhi(cam.phi - dy*0.008); applyCam();
  });
  canvas.addEventListener('pointerup', e=>{ dragging=false; });
  canvas.addEventListener('pointercancel', ()=>{ dragging=false; });
  canvas.addEventListener('wheel', e=>{
    e.preventDefault();
    cam.radius = Math.max(cam.minR, Math.min(cam.maxR, cam.radius * (1 + Math.sign(e.deltaY)*0.1)));
    applyCam();
  }, {passive:false});
  // touch pinch
  canvas.addEventListener('touchmove', e=>{
    if(e.touches.length===2){
      const a=e.touches[0], b=e.touches[1];
      const d=Math.hypot(a.clientX-b.clientX, a.clientY-b.clientY);
      if(pinchD){ cam.radius = Math.max(cam.minR, Math.min(cam.maxR, cam.radius*(pinchD/d))); applyCam(); }
      pinchD=d; e.preventDefault();
    }
  }, {passive:false});
  canvas.addEventListener('touchend', ()=>{ pinchD=0; });
})();

/* ============================ resize ============================ */
function resize(){
  const w = wrap.clientWidth, h = wrap.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w, h, false);
  camera.aspect = w/h; camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(wrap);

/* theme-reactive scene colours */
function themeColors(){
  const dark = document.documentElement.getAttribute('data-theme')==='dark';
  grid.material.opacity = 0.5; grid.material.transparent = true;
  const c1 = dark ? 0x2c333e : 0xc2c8d0, c2 = dark ? 0x232932 : 0xd6dbe2;
  grid.material.color.setHex(c1);
  if (grid.material.vertexColors) grid.geometry.attributes.color && 0;
  skelMat.color.setHex(dark ? 0x38e0f0 : 0x0e7c8c);
}
window.addEventListener('themechange', themeColors);

/* ============================ render loop ============================ */
let last = performance.now();
let showAnchors = false, showSkeleton = false;
function frame(now){
  const dt = Math.min(0.05, (now-last)/1000); last = now;
  // auto-correct canvas size if it drifts from the container (robust to
  // missed ResizeObserver callbacks during initial layout)
  const w = wrap.clientWidth, h = wrap.clientHeight;
  if (w && h && (Math.abs(canvas.width - Math.round(w*renderer.getPixelRatio())) > 1 ||
                 Math.abs(canvas.height - Math.round(h*renderer.getPixelRatio())) > 1)){
    resize();
  }
  try {
    player.update(dt);
    if (player.tech) syncTransportUI();
  } catch(e){ console.error('frame update error', e); }

  if (showSkeleton){
    let o=0;
    for (const [c,p] of skelSegs){
      c.getWorldPosition(V); skelPos[o++]=V.x; skelPos[o++]=V.y; skelPos[o++]=V.z;
      p.getWorldPosition(V); skelPos[o++]=V.x; skelPos[o++]=V.y; skelPos[o++]=V.z;
    }
    skelGeo.attributes.position.needsUpdate = true;
  }
  if (anchorGroup.visible){
    for (const a of anchorDots){ a.fig.resolveAnchor(a.name, V); a.dot.position.copy(V); a.dot.visible = !(a.fig===player.attacker && player.attacker.hidden); }
  }
  // contact markers
  const contacts = player._contacts || [];
  const editing = new URLSearchParams(location.search).get('edit')==='1';
  for (let i=0;i<contactDots.length;i++){
    const c = contacts[i];
    if (c && (editing || anchorGroup.visible)){ contactDots[i].position.copy(c.point); contactDots[i].visible = true; }
    else contactDots[i].visible = false;
  }
  renderer.render(scene, camera);
  if (!window.__loopPaused) rafId = requestAnimationFrame(frame);
}
let rafId = 0;
window.__pauseLoop = ()=>{ window.__loopPaused = true; if(rafId) cancelAnimationFrame(rafId); };
window.__resumeLoop = ()=>{ if(window.__loopPaused){ window.__loopPaused=false; last=performance.now(); rafId=requestAnimationFrame(frame); } };

/* ============================ data / state ============================ */
let techniques = [];   // filled in place by main() after loadData()
const state = { view:'list', filters:{ pointOfReference:'all', pressure:'all', idTiming:'all' }, selectedId:null };

const RANK_ORDER = ['9th Gup','8th Gup','7th Gup','6th Gup','5th Gup','4th Gup','3rd Gup','2nd Gup','1st Gup','Cho Dan Bo','1st Dan'];
function rankIdx(r){ const i = RANK_ORDER.indexOf(r); return i<0?99:i; }

function passesFilters(t){
  const f = state.filters;
  for (const k of ['pointOfReference','pressure','idTiming']){
    if (f[k]!=='all' && t[k]!==f[k]) return false;
  }
  return true;
}
function motionClass(t){
  if (!t.keyframes || !t.keyframes.length) return 'empty';
  return t.status==='reviewed' ? 'animated' : 'placeholder';
}

/* ============================ left rail: filters ============================ */
const FILTER_DEFS = [
  { key:'pointOfReference', label:'Point of Reference', opts:['all','inside','outside','both','na'] },
  { key:'pressure', label:'Pressure', opts:['all','static','pushing','pulling','na'] },
  { key:'idTiming', label:'ID Timing', opts:['all','early','late','na'] },
];
function buildFilters(){
  const host = document.getElementById('filters');
  host.innerHTML = '';
  for (const def of FILTER_DEFS){
    const row = document.createElement('div'); row.className='filter-row';
    const lbl = document.createElement('span'); lbl.className='lbl'; lbl.textContent=def.label; row.appendChild(lbl);
    for (const o of def.opts){
      const chip = document.createElement('button');
      chip.className = 'chip' + (state.filters[def.key]===o?' on':'');
      chip.textContent = o==='all' ? 'All' : o;
      chip.onclick = ()=>{ state.filters[def.key]=o; buildFilters(); buildList(); };
      row.appendChild(chip);
    }
    host.appendChild(row);
  }
}

/* ============================ left rail: technique list ============================ */
function buildList(){
  const host = document.getElementById('tech-list');
  host.innerHTML = '';
  for (const group of [{id:'hosinsul',title:'Ho Sin Sul'},{id:'supporting',title:'Supporting Skills'}]){
    const items = techniques.filter(t=>t.group===group.id && passesFilters(t));
    if (!items.length) continue;
    const gt = document.createElement('div'); gt.className='group-title'; gt.textContent=group.title;
    host.appendChild(gt);
    // group by rank in curriculum order
    const byRank = {};
    for (const t of items){ (byRank[t.rank] ||= []).push(t); }
    const ranks = Object.keys(byRank).sort((a,b)=>rankIdx(a)-rankIdx(b));
    for (const rank of ranks){
      const list = byRank[rank];
      const rg = document.createElement('div'); rg.className='rank-group';
      const head = document.createElement('div'); head.className='rank-head';
      head.appendChild(swatchEl(list[0].beltColors));
      const rk = document.createElement('span'); rk.className='rk'; rk.textContent=rank;
      const bl = document.createElement('span'); bl.className='bl'; bl.textContent=list[0].belt;
      head.appendChild(rk); head.appendChild(bl);
      rg.appendChild(head);
      for (const t of list) rg.appendChild(techEl(t));
      host.appendChild(rg);
    }
  }
}
function swatchEl(colors){
  const s = document.createElement('span'); s.className='swatch';
  for (const c of (colors||['#888'])){ const sp=document.createElement('span'); sp.style.background=c; s.appendChild(sp); }
  return s;
}
function techEl(t){
  const el = document.createElement('button');
  const mc = motionClass(t);
  el.className = 'tech' + (t.id===state.selectedId?' sel':'') + (mc==='empty'?' unanimated':'');
  const dot = document.createElement('span'); dot.className='dot '+mc; el.appendChild(dot);
  const nm = document.createElement('span'); nm.className='nm'; nm.textContent=t.name; el.appendChild(nm);
  if (t.solo){ const b=document.createElement('span'); b.className='badge-solo'; b.textContent='SOLO'; el.appendChild(b); }
  el.onclick = ()=>selectTechnique(t.id);
  el.dataset.id = t.id;
  return el;
}

/* ============================ grammar matrix ============================ */
function buildGrammar(){
  const host = document.getElementById('grammar-view');
  // rows = attack family (derived from name), cols = pressure/idTiming progression
  const cols = ['static','pushing','pulling','early','late','na'];
  const colLabel = {static:'Static',pushing:'Pushing',pulling:'Pulling',early:'Early ID',late:'Late ID',na:'—'};
  // family key = strip trailing pressure/timing words
  function family(t){
    return t.name
      .replace(/\s*(Static|Pushing|Pulling)\b/gi,'')
      .replace(/\s*(Early|Late)\s*ID\b/gi,'')
      .replace(/\s*\(.*?\)\s*/g,' ')
      .replace(/—.*$/,'').trim();
  }
  const hs = techniques.filter(t=>t.group==='hosinsul');
  const fams = [];
  const map = {};
  for (const t of hs){
    const f = family(t);
    if (!map[f]){ map[f]={}; fams.push(f); }
    const col = t.pressure!=='na' ? t.pressure : (t.idTiming!=='na' ? t.idTiming : 'na');
    (map[f][col] ||= []).push(t);
  }
  let html = '<table><thead><tr><th>Attack / Scenario</th>';
  for (const c of cols) html += '<th>'+colLabel[c]+'</th>';
  html += '</tr></thead><tbody>';
  for (const f of fams){
    html += '<tr><td><b>'+esc(f)+'</b></td>';
    for (const c of cols){
      const cell = map[f][c]||[];
      html += '<td>';
      for (const t of cell){
        html += '<span class="g-t" data-id="'+t.id+'">'+esc(shortName(t))+
                '<span class="g-rank"> · '+esc(t.rank)+'</span></span>';
      }
      html += '</td>';
    }
    html += '</tr>';
  }
  html += '</tbody></table>';
  host.innerHTML = html;
  host.querySelectorAll('.g-t').forEach(el=>{
    el.onclick = ()=>{ setView('list'); selectTechnique(el.dataset.id); };
  });
}
function shortName(t){ return t.name.replace(/^(Front|Side|Rear)\s+Choke\s*/,'').replace(/Choke\s*/,'') || t.name; }

/* ============================ selection + steps ============================ */
function selectTechnique(id){
  const t = techniques.find(x=>x.id===id);
  if (!t) return;
  state.selectedId = id;
  player.setTechnique(t);
  player.playing = false;
  // badge
  const badge = document.getElementById('badge');
  badge.classList.toggle('hidden', t.status==='reviewed');
  // camera
  setPreset('threequarter');
  cam.radius = t.solo ? 3.2 : 3.9; applyCam();
  // hide-attacker default for solo
  player.attacker.hidden = !!t.solo;
  document.querySelector('[data-toggle="hideAttacker"]').classList.toggle('on', player.attacker.hidden);
  // meta + steps
  renderMeta(t);
  renderSteps(t);
  buildList();
  document.getElementById('steps-title').textContent = t.name;
  if (window.__editorAPI) window.__editorAPI.onSelect(t);
}

function renderMeta(t){
  const host = document.getElementById('tech-meta');
  const tags = [];
  if (t.pointOfReference!=='na') tags.push('PoR: '+t.pointOfReference);
  if (t.pressure!=='na') tags.push('Pressure: '+t.pressure);
  if (t.idTiming!=='na') tags.push('ID: '+t.idTiming);
  if (t.solo) tags.push('Solo');
  let html = '<div>'+ (t.rank+' · '+t.belt) +'</div>';
  html += '<div>'+ tags.map(x=>'<span class="axis-tag">'+esc(x)+'</span>').join('') +'</div>';
  if (t.notes) html += '<div style="margin-top:6px">'+esc(t.notes)+'</div>';
  host.innerHTML = html;
}
function renderSteps(t){
  const host = document.getElementById('step-list');
  host.innerHTML = '';
  if (!t.keyframes || !t.keyframes.length){
    host.innerHTML = '<div class="empty-note">Not yet animated.<br>Author this technique in the editor (add <code>?edit=1</code> to the URL).</div>';
    return;
  }
  t.keyframes.forEach((kf, i)=>{
    const el = document.createElement('div'); el.className='step'; el.dataset.i=i;
    el.innerHTML = '<span class="n">'+(i+1)+'</span>'+esc(kf.step||'(no description)')+
      '<span class="dur">'+(kf.duration!=null?kf.duration+'s':'')+'</span>';
    el.onclick = ()=>{ player.playing=false; player.seek(player.times[i]); };
    host.appendChild(el);
  });
}
function highlightStep(){
  const cur = player.currentKeyframe();
  document.querySelectorAll('#step-list .step').forEach(el=>{
    el.classList.toggle('active', Number(el.dataset.i)===cur);
  });
}

/* ============================ transport ============================ */
const scrub = document.getElementById('scrub');
const playBtn = document.getElementById('play');
playBtn.onclick = ()=>{ player.togglePlay(); playBtn.textContent = player.playing?'⏸':'▶'; };
document.getElementById('prev-kf').onclick = ()=>{ stepKf(-1); };
document.getElementById('next-kf').onclick = ()=>{ stepKf(1); };
function stepKf(d){
  player.playing=false; playBtn.textContent='▶';
  const cur = player.currentKeyframe();
  const n = Math.max(0, Math.min(player.keyframeCount()-1, cur+d));
  player.seek(player.times[n]);
}
scrub.addEventListener('input', ()=>{
  player.playing=false; playBtn.textContent='▶';
  player.seek(player.duration * (scrub.value/1000));
});
document.getElementById('loop').onchange = e=>player.setLoop(e.target.checked);
wireSeg('speed-seg', b=>player.setSpeed(parseFloat(b.dataset.speed)));

function syncTransportUI(){
  if (!scrub.matches(':active') && player.duration>0)
    scrub.value = Math.round(1000*player.time/player.duration);
  document.getElementById('time').textContent =
    player.time.toFixed(2)+' / '+player.duration.toFixed(2)+'s';
  document.getElementById('kf-label').textContent =
    player.keyframeCount()? ('KF '+(player.currentKeyframe()+1)+'/'+player.keyframeCount()) : '—';
  if (!player.playing) playBtn.textContent='▶';
  highlightStep();
}

/* ============================ camera + view toggles ============================ */
document.querySelectorAll('.cam-presets button').forEach(b=>{
  b.onclick = ()=>setPreset(b.dataset.cam);
});
document.querySelectorAll('.view-toggles button').forEach(b=>{
  b.onclick = ()=>{
    const k = b.dataset.toggle;
    if (k==='mirror'){ player.setMirror(!player.mirror); b.classList.toggle('on', player.mirror); }
    else if (k==='hideAttacker'){ player.attacker.hidden=!player.attacker.hidden; b.classList.toggle('on', player.attacker.hidden); }
    else if (k==='anchors'){ showAnchors=!showAnchors; anchorGroup.visible=showAnchors; b.classList.toggle('on', showAnchors); }
    else if (k==='skeleton'){ showSkeleton=!showSkeleton; skeleton.visible=showSkeleton; b.classList.toggle('on', showSkeleton); }
  };
});

/* view (list vs grammar) */
document.querySelectorAll('#view-toggle .chip').forEach(b=>{
  b.onclick = ()=>setView(b.dataset.view);
});
function setView(v){
  state.view = v;
  document.querySelectorAll('#view-toggle .chip').forEach(c=>c.classList.toggle('on', c.dataset.view===v));
  const grammar = v==='grammar';
  document.getElementById('grammar-view').classList.toggle('hidden', !grammar);
  document.getElementById('tech-list').classList.toggle('hidden', grammar);
  document.getElementById('filters').classList.toggle('hidden', grammar);
  if (grammar) buildGrammar();
}

/* ============================ util ============================ */
function wireSeg(id, apply){
  const seg = document.getElementById(id);
  seg.querySelectorAll('button').forEach(b=>{
    b.onclick = ()=>{ seg.querySelectorAll('button').forEach(x=>x.classList.remove('on')); b.classList.add('on'); apply(b); };
  });
}
function esc(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

/* ============================ boot ============================ */
// data-independent setup runs immediately
applyCam();
themeColors();
resize();
requestAnimationFrame(frame);

// expose a small API for the editor (techniques is the live array, filled below)
window.__viewer = {
  THREE, scene, camera, cam, applyCam, setPreset, renderer, canvas, wrap,
  player, techniques, selectTechnique, buildList, renderSteps, renderMeta,
  anchorGroup, showAnchorsRef:()=>showAnchors, state,
};

async function main(){
  const doc = await loadData();
  techniques.length = 0;
  (doc.techniques || []).forEach(t => techniques.push(t));
  buildFilters();
  buildList();
  // select the Front Choke Static proof first (best demo), else first technique
  const first = techniques.find(t=>t.id==='7gup-front-choke-static') || techniques[0];
  if (first) selectTechnique(first.id);

  // editor is code-split: only fetched when ?edit=1
  if (new URLSearchParams(location.search).get('edit')==='1'){
    import('./editor.js').then(m=>m.initEditor(window.__viewer)).catch(err=>{
      console.error('Editor failed to load', err);
    });
  }
}
main();
