import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js';

const $ = (id) => document.getElementById(id);
const canvas = $('game');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9a8f7a);
scene.fog = new THREE.FogExp2(0x9a8f7a, 0.012);
const camera = new THREE.PerspectiveCamera(76, innerWidth / innerHeight, 0.08, 180);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.13;

const clock = new THREE.Clock();
const WORLD = 54;
const UP = new THREE.Vector3(0, 1, 0);
const raycaster = new THREE.Raycaster();
const colors = { lime: 0xd7ff63, orange: 0xff654d, dark: 0x202827 };
const state = { started: false, paused: true, ended: false, yaw: 0, pitch: 0, health: 100, ammo: 30, reserve: 120, kills: 0, shots: 0, hits: 0, time: 0, round: 1, reloading: false, reloadDeadline: 0, fireCooldown: 0, messageTime: 0, hitTime: 0, damageTime: 0, botSpawnDelay: 0, bots: [], particles: [], tracers: [], ragdolls: [], keys: {}, mobile: matchMedia('(pointer: coarse)').matches, walkBob: 0, recoil: 0, sway: 0 };

const mat = (color, roughness = 0.8, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
const mats = {
  ground: mat(0x67624e), concrete: mat(0x817c6b), concreteDark: mat(0x464d49), metal: mat(0x343d3a, .37, .7), rust: mat(0x855b43), crate: mat(0x756344), crateLight: mat(0x9a8052), black: mat(0x171c1b, .34, .6), cloth: mat(0x4e5e56), player: mat(0x667f62), skin: mat(0xb78d6d), enemy: mat(0x503b38), enemyAccent: mat(0xd05d45), visor: new THREE.MeshStandardMaterial({ color: 0x7ab5a5, emissive: 0x154c44, emissiveIntensity: .7, roughness: .2, metalness: .65 }), lamp: new THREE.MeshBasicMaterial({ color: colors.lime }), warmLamp: new THREE.MeshBasicMaterial({ color: 0xff9b58 })
};
function box(parent, x, y, z, sx, sy, sz, material, cast = true) { const mesh = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), material); mesh.position.set(x,y,z); mesh.castShadow=cast;mesh.receiveShadow=true;parent.add(mesh);return mesh; }
function cylinder(parent,x,y,z,rt,rb,h,material,segments=8){const mesh=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,segments),material);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;}
function sphere(parent,x,y,z,r,material,w=12,h=8){const mesh=new THREE.Mesh(new THREE.SphereGeometry(r,w,h),material);mesh.position.set(x,y,z);mesh.castShadow=true;parent.add(mesh);return mesh;}
function seedRandom(seed){let x=seed;return()=>{x=(x*1664525+1013904223)>>>0;return x/4294967296;};}
const rand=seedRandom(811);

function buildWorld(){
  scene.add(new THREE.HemisphereLight(0xc9d9cf,0x574b3e,2.15));
  const sun=new THREE.DirectionalLight(0xffdfb0,3.2);sun.position.set(-18,30,20);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-38;sun.shadow.camera.right=38;sun.shadow.camera.top=38;sun.shadow.camera.bottom=-38;sun.shadow.bias=-.00035;sun.shadow.radius=4;scene.add(sun);
  const fill=new THREE.DirectionalLight(0xa6c9bf,1.1);fill.position.set(20,12,-16);scene.add(fill);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(WORLD*2,WORLD*2),mats.ground);floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
  const lineMat=new THREE.MeshBasicMaterial({color:0xd7bd84,transparent:true,opacity:.16});
  for(let k=-24;k<=24;k+=6){box(scene,k,.012,0,.035,.012,48,lineMat,false);box(scene,0,.013,k,48,.012,.035,lineMat,false);}
  box(scene,0,1.6,-WORLD,WORLD*2,3.2,1.3,mats.concreteDark);box(scene,0,1.6,WORLD,WORLD*2,3.2,1.3,mats.concreteDark);box(scene,-WORLD,1.6,0,1.3,3.2,WORLD*2,mats.concreteDark);box(scene,WORLD,1.6,0,1.3,3.2,WORLD*2,mats.concreteDark);
  buildSetDressing();
}
function buildSetDressing(){
  const containers=[[-11,-9,8,3.4,2.8],[11,-8,8,3.4,2.8],[-11,10,8,3.4,2.8],[11,10,8,3.4,2.8],[0,-17,12,3.1,2.5],[0,17,12,3.1,2.5],[-19,0,6,4.3,2.8],[19,0,6,4.3,2.8]];
  containers.forEach(([x,z,len,h,width],i)=>{const body=box(scene,x,h/2,z,len,h,width,i%2?mats.rust:mats.concreteDark);for(let n=0;n<Math.floor(len/2);n++)box(scene,x-len/2+1+n*2,h/2,z+width/2+.025,.09,h-.25,.08,mats.metal);box(scene,x,h+.035,z,len+.08,.08,width+.08,mats.metal);box(scene,x,h*.68,z+width/2+.08,.55,.055,.025,i%2?mats.warmLamp:mats.lamp,false);body.userData.blocker=true;});
  const cratePositions=[[-5,-4],[5,-4],[-5,5],[5,5],[-16,-12],[16,-12],[-16,12],[16,12],[-3,14],[3,-14]];
  cratePositions.forEach(([x,z],i)=>{const size=i>5?2.1:1.8;const c=box(scene,x,size/2,z,size,size,size,i%3===0?mats.crateLight:mats.crate);box(scene,x,size+.045,z,size+.06,.08,size+.06,mats.metal);for(let side=-1;side<=1;side+=2)box(scene,x+side*size*.35,size/2,z,.06,size*.8,size*.8,mats.rust);c.userData.blocker=true;});
  for(let i=0;i<13;i++){const a=i/13*Math.PI*2,r=21+(rand()-.5)*3,x=Math.cos(a)*r,z=Math.sin(a)*r;const barrier=box(scene,x,.65,z,3.4,1.3,.65,mats.concrete);barrier.rotation.y=a*.45;barrier.userData.blocker=true;}
  for(const [x,z] of [[-21,-18],[21,-18],[-21,18],[21,18]]){cylinder(scene,x,2.5,z,.12,.17,5,mats.metal,8);box(scene,x,5,z,.7,.18,.7,mats.black);box(scene,x,5.08,z,.4,.06,.4,mats.warmLamp,false);const light=new THREE.PointLight(0xff9b58,14,12,2);light.position.set(x,4.6,z);scene.add(light);}
  for(let i=0;i<55;i++){const x=(rand()-.5)*45,z=(rand()-.5)*45,rock=sphere(scene,x,.12+rand()*.1,z,.1+rand()*.22,i%2?mats.concreteDark:mats.rust,6,4);rock.scale.set(1.7,.7,.8);rock.rotation.y=rand()*6;}
  const skylineMat=new THREE.MeshStandardMaterial({color:0x55554c,roughness:1});for(let i=0;i<28;i++){const a=i/28*Math.PI*2,r=46+rand()*5,h=5+rand()*14,w=2+rand()*5;box(scene,Math.cos(a)*r,h/2-1,Math.sin(a)*r,w,h,w,skylineMat,false);}
  const pad=new THREE.Mesh(new THREE.CylinderGeometry(2.2,2.2,.06,32),new THREE.MeshStandardMaterial({color:0x455544,roughness:.65,emissive:0x172214}));pad.position.set(0,.035,0);pad.receiveShadow=true;scene.add(pad);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(2.25,.035,6,42),mats.lamp);ring.rotation.x=Math.PI/2;ring.position.y=.075;scene.add(ring);for(let i=0;i<4;i++)box(scene,0,.08,-1.7+i*1.1,.8,.055,.055,mats.lamp);
}
buildWorld();

function buildWeapon(){
  const gun=new THREE.Group();camera.add(gun);gun.position.set(.31,-.27,-.55);gun.rotation.set(-.03,.04,-.02);
  const body=box(gun,0,0,0,.19,.16,.56,mats.black);body.rotation.x=-.04;box(gun,0,.075,-.12,.15,.07,.29,mats.metal);box(gun,0,-.12,.03,.13,.2,.17,mats.black);box(gun,0,-.02,-.35,.105,.09,.43,mats.metal);cylinder(gun,0,-.02,-.62,.035,.035,.22,mats.black,10).rotation.x=Math.PI/2;box(gun,0,.055,-.36,.1,.035,.13,mats.lamp);box(gun,0,.08,-.06,.07,.025,.08,mats.black);const sight=cylinder(gun,0,.11,-.22,.025,.025,.08,mats.metal,8);sight.rotation.x=Math.PI/2;const mag=box(gun,0,-.19,-.01,.105,.23,.12,mats.black);mag.rotation.x=-.12;box(gun,-.115,-.04,.02,.045,.08,.2,mats.metal);box(gun,.115,-.04,.02,.045,.08,.2,mats.metal);const muzzle=new THREE.PointLight(0xffc879,0,3,2);muzzle.position.set(0,-.02,-.72);gun.add(muzzle);gun.userData.muzzle=muzzle;return gun;
}
const weapon=buildWeapon();
const player={position:new THREE.Vector3(0,0,0),velocity:new THREE.Vector3(),radius:.38,onGround:true,eyeHeight:1.67};camera.position.set(0,player.eyeHeight,0);scene.add(camera);
function segment(parent,from,to,radius,material,sides=8){const a=new THREE.Vector3(...from),b=new THREE.Vector3(...to),d=new THREE.Vector3().subVectors(b,a);const mesh=new THREE.Mesh(new THREE.CylinderGeometry(radius*.76,radius,d.length(),sides),material);mesh.position.copy(a).add(b).multiplyScalar(.5);mesh.quaternion.setFromUnitVectors(UP,d.normalize());mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;}
function makeBot(index,position){
  const root=new THREE.Group();root.position.set(position.x,0,position.z);scene.add(root);const body=new THREE.Group();root.add(body);const vest=index%3===0?mats.enemy:index%3===1?mats.cloth:mats.concreteDark;
  const chest=box(body,0,1.08,0,.62,.68,.36,vest);const parts=[chest];box(body,0,1.38,0,.67,.12,.38,mats.enemyAccent);box(body,0,.7,0,.42,.18,.3,mats.black);
  const head=sphere(body,0,1.69,0,.23,mats.enemy,12,8);const mask=box(body,0,1.67,-.19,.3,.11,.08,mats.visor);parts.push(head,mask);cylinder(body,0,1.93,0,.14,.18,.14,mats.black,8);
  for(const s of [-1,1]){parts.push(sphere(body,s*.39,1.29,0,.17,mats.enemyAccent));parts.push(segment(body,[s*.39,1.25,0],[s*.48,.94,-.02],.115,vest));parts.push(segment(body,[s*.48,.94,-.02],[s*.46,.69,-.12],.09,mats.enemy));parts.push(box(body,s*.46,.63,-.14,.13,.12,.13,mats.skin));parts.push(segment(body,[s*.16,.67,0],[s*.17,.35,0],.13,mats.enemy));parts.push(segment(body,[s*.17,.35,0],[s*.17,.11,.02],.095,mats.cloth));parts.push(box(body,s*.17,.08,-.06,.22,.14,.35,mats.black));}
  const gun=box(body,.15,.91,-.35,.13,.12,.62,mats.black);parts.push(gun);box(body,.15,.98,-.38,.1,.035,.3,mats.metal);const glow=new THREE.PointLight(0xff654d,.4,2);glow.position.set(0,1.67,-.23);root.add(glow);
  for(const p of parts)p.userData.bot=index;return{index,root,body,parts,position:root.position,health:100,alive:true,dead:false,phase:rand()*8,fire:1+rand()*2,stun:0,walk:rand()*6,seed:rand()*20};
}
function spawnBots(count=4){const spots=[[-17,-15],[17,-15],[-17,15],[17,15],[-21,0],[21,0],[0,-21],[0,21],[-8,-19],[8,19]];for(let i=0;i<count;i++){const [x,z]=spots[i%spots.length];state.bots.push(makeBot(state.bots.length,{x:x+(rand()-.5)*2,z:z+(rand()-.5)*2}));}updateScore();}
const solidMeshes=[];scene.traverse(o=>{if(o.isMesh&&o.userData.blocker)solidMeshes.push(o);});
function collidesAt(x,z,radius=player.radius){if(Math.abs(x)>WORLD-1.6||Math.abs(z)>WORLD-1.6)return true;for(const mesh of solidMeshes){const b=new THREE.Box3().setFromObject(mesh),cx=THREE.MathUtils.clamp(x,b.min.x,b.max.x),cz=THREE.MathUtils.clamp(z,b.min.z,b.max.z);if((x-cx)**2+(z-cz)**2<radius*radius)return true;}return false;}
function createTracer(start,end,hit=false){const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints([start.clone(),end.clone()]),new THREE.LineBasicMaterial({color:hit?0xff654d:0xffe6a3,transparent:true,opacity:.9}));scene.add(line);state.tracers.push({line,life:.075});}
function impact(point,color=0xe6a66f){for(let i=0;i<5;i++){const mesh=new THREE.Mesh(new THREE.SphereGeometry(.035+rand()*.035,5,4),new THREE.MeshBasicMaterial({color,transparent:true}));mesh.position.copy(point);scene.add(mesh);state.particles.push({mesh,vel:new THREE.Vector3((rand()-.5)*3,rand()*2,(rand()-.5)*3),life:.3+rand()*.35});}}

function resetGame(){state.bots.forEach(b=>scene.remove(b.root));state.bots=[];state.particles.forEach(p=>{scene.remove(p.mesh);p.mesh.geometry.dispose();p.mesh.material.dispose();});state.particles=[];state.tracers.forEach(t=>{scene.remove(t.line);t.line.geometry.dispose();t.line.material.dispose();});state.tracers=[];state.ragdolls.forEach(p=>scene.remove(p.mesh));state.ragdolls=[];state.health=100;state.ammo=30;state.reserve=120;state.kills=0;state.shots=0;state.hits=0;state.time=0;state.round=1;state.reloading=false;state.reloadDeadline=0;state.fireCooldown=0;state.walkBob=0;state.recoil=0;state.messageTime=0;state.hitTime=0;state.damageTime=0;state.ended=false;state.botSpawnDelay=0;player.position.set(0,0,0);player.velocity.set(0,0,0);player.onGround=true;state.yaw=0;state.pitch=0;camera.rotation.set(0,0,0);camera.position.set(0,player.eyeHeight,0);$('start-screen').classList.add('hidden');$('end-screen').classList.add('hidden');$('hud').classList.add('active');$('prompt').style.opacity=state.mobile?'0':'1';$('round').textContent='01';$('health-fill').style.width='100%';$('health-value').textContent='100';$('status').textContent='ENGAGED';$('player-state').textContent='IN THE FIGHT';spawnBots(4);renderUI();}
function startGame(){resetGame();state.started=true;state.paused=false;if(!state.mobile)canvas.requestPointerLock?.();}
$('start-button').addEventListener('click',startGame);$('continue-button').addEventListener('click',()=>{resetGame();state.started=true;state.paused=false;if(!state.mobile)canvas.requestPointerLock?.();});
document.addEventListener('pointerlockchange',()=>{if(!state.started||state.ended)return;state.paused=document.pointerLockElement!==canvas; $('pause-tag').classList.toggle('show',state.paused);$('status').textContent=state.paused?'PAUSED':'ENGAGED';});
document.addEventListener('mousemove',e=>{if(state.paused||state.mobile)return;state.yaw-=e.movementX*.0022;state.pitch=THREE.MathUtils.clamp(state.pitch-e.movementY*.0022,-1.35,1.35);camera.rotation.order='YXZ';camera.rotation.set(state.pitch,state.yaw,0);});$('pause-tag').addEventListener('click',()=>canvas.requestPointerLock?.());
document.addEventListener('keydown',e=>{state.keys[e.code]=true;if(['Space','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault();if(e.code==='KeyR'&&state.started&&!state.paused)reload();if(e.code==='Escape'&&document.pointerLockElement===canvas)document.exitPointerLock();});document.addEventListener('keyup',e=>{state.keys[e.code]=false;});
canvas.addEventListener('mousedown',e=>{if(e.button!==0)return;if(state.started&&state.paused&&!state.mobile){canvas.requestPointerLock?.();return;}if(!state.paused&&state.started)state.keys.Fire=true;});document.addEventListener('mouseup',e=>{if(e.button===0)state.keys.Fire=false;});
let lookTouch=null,stickTouch=null,stickVector={x:0,y:0};canvas.addEventListener('touchstart',e=>{if(!state.mobile||!state.started||state.paused)return;for(const t of e.changedTouches)if(t.clientX>innerWidth*.35)lookTouch={id:t.identifier,x:t.clientX,y:t.clientY};},{passive:true});canvas.addEventListener('touchmove',e=>{if(!lookTouch)return;for(const t of e.changedTouches)if(t.identifier===lookTouch.id){state.yaw-=(t.clientX-lookTouch.x)*.006;state.pitch=THREE.MathUtils.clamp(state.pitch-(t.clientY-lookTouch.y)*.006,-1.25,1.25);camera.rotation.set(state.pitch,state.yaw,0);lookTouch.x=t.clientX;lookTouch.y=t.clientY;}},{passive:true});canvas.addEventListener('touchend',e=>{for(const t of e.changedTouches)if(lookTouch&&t.identifier===lookTouch.id)lookTouch=null;});
const stick=$('touch-stick');stick.addEventListener('pointerdown',e=>{stickTouch=e.pointerId;stick.setPointerCapture(e.pointerId);});stick.addEventListener('pointermove',e=>{if(stickTouch!==e.pointerId)return;const r=stick.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),len=Math.min(35,Math.hypot(dx,dy)),a=Math.atan2(dy,dx);stickVector={x:Math.cos(a)*len/35,y:Math.sin(a)*len/35};stick.querySelector('span').style.transform=`translate(calc(-50% + ${stickVector.x*35}px),calc(-50% + ${stickVector.y*35}px))`;});stick.addEventListener('pointerup',()=>{stickTouch=null;stickVector={x:0,y:0};stick.querySelector('span').style.transform='translate(-50%,-50%)';});$('touch-fire').addEventListener('pointerdown',e=>{e.preventDefault();state.keys.Fire=true;});$('touch-fire').addEventListener('pointerup',()=>state.keys.Fire=false);$('touch-fire').addEventListener('pointerleave',()=>state.keys.Fire=false);$('touch-reload').addEventListener('pointerdown',e=>{e.preventDefault();reload();});
function reload(){if(state.reloading||state.ammo===30||state.reserve<=0)return;state.reloading=true;state.reloadDeadline=performance.now()+1350;$('player-state').textContent='RELOADING';const fill=$('reload-fill');fill.style.transition='none';fill.style.width='0%';fill.getBoundingClientRect();requestAnimationFrame(()=>{if(!state.reloading)return;fill.style.transition='width 1.35s linear';requestAnimationFrame(()=>{if(state.reloading)fill.style.width='100%';});});}
function finishReload(){const loaded=Math.min(30-state.ammo,state.reserve);state.ammo+=loaded;state.reserve-=loaded;state.reloading=false;state.reloadDeadline=0;$('reload-fill').style.transition='none';$('reload-fill').style.width='0%';$('player-state').textContent=state.health<30?'CRITICAL':state.health<65?'WOUNDED':'IN THE FIGHT';renderUI();}
function updateReload(){if(state.reloading&&performance.now()>=state.reloadDeadline)finishReload();}
function fire(){if(state.fireCooldown>0||state.reloading)return;if(state.ammo<=0){reload();state.fireCooldown=.18;return;}state.fireCooldown=.115;state.ammo--;state.shots++;state.recoil=Math.min(.09,state.recoil+.045);weapon.userData.muzzle.intensity=8;setTimeout(()=>{if(weapon.userData.muzzle)weapon.userData.muzzle.intensity=0;},42);
  camera.updateMatrixWorld(true);const origin=new THREE.Vector3().setFromMatrixPosition(camera.matrixWorld),direction=new THREE.Vector3();camera.getWorldDirection(direction);raycaster.set(origin,direction);raycaster.far=90;scene.updateMatrixWorld(true);
  const targets=[];for(const b of state.bots)if(b.alive)targets.push(...b.parts);const intersections=raycaster.intersectObjects([...solidMeshes,...targets],false);let end=origin.clone().addScaledVector(direction,75);
  if(intersections.length){const hit=intersections[0],botIndex=hit.object.userData.bot;end.copy(hit.point);if(botIndex!==undefined){const bot=state.bots[botIndex];if(bot?.alive){bot.health-=42;bot.stun=.16;state.hits++;state.hitTime=.12;$('hit-marker').classList.add('show');impact(hit.point,0xff654d);if(bot.health<=0)killBot(bot,direction);}}else impact(hit.point);}
  createTracer(origin.clone().addScaledVector(direction,.65),end);renderUI();
}
function killBot(bot,shotDirection){if(!bot.alive)return;bot.alive=false;bot.dead=true;state.kills++;state.messageTime=1.3;$('center-message').classList.add('show');$('message-text').textContent='HOSTILE DOWN';state.ragdolls.push(...createRagdoll(bot,shotDirection));scene.remove(bot.root);updateScore();if(state.bots.every(b=>!b.alive))state.botSpawnDelay=2.3;}
function createRagdoll(bot,shotDirection){scene.updateMatrixWorld(true);const physics=[];const impulse=shotDirection.clone().multiplyScalar(-1.6);for(const mesh of bot.parts){mesh.updateWorldMatrix(true,false);const world=mesh.matrixWorld.clone();scene.add(mesh);mesh.matrix.copy(world);mesh.matrix.decompose(mesh.position,mesh.quaternion,mesh.scale);mesh.matrixAutoUpdate=true;mesh.castShadow=true;const vel=impulse.clone().add(new THREE.Vector3((rand()-.5)*3,1+rand()*2,(rand()-.5)*3));physics.push({mesh,vel,spin:new THREE.Vector3((rand()-.5)*9,(rand()-.5)*9,(rand()-.5)*9),life:5});}return physics;}
function damagePlayer(amount,source){if(state.ended||state.paused)return;state.health=Math.max(0,state.health-amount);state.damageTime=.24;$('damage-vignette').style.opacity='.8';state.messageTime=Math.max(state.messageTime,.45);$('message-text').textContent=source?'INCOMING FIRE':'DAMAGE TAKEN';$('center-message').classList.add('show');if(state.health<=0)endGame(false);renderUI();}
function clearBlocker(origin,direction,distance){raycaster.set(origin,direction);raycaster.far=distance;return raycaster.intersectObjects(solidMeshes,false).length===0;}
function updateBots(dt){
  const playerTarget=new THREE.Vector3(player.position.x,1.15,player.position.z);
  for(const bot of state.bots){if(!bot.alive)continue;bot.fire-=dt;bot.stun=Math.max(0,bot.stun-dt);bot.walk+=dt;const dx=player.position.x-bot.position.x,dz=player.position.z-bot.position.z,dist=Math.hypot(dx,dz)||.001,dirX=dx/dist,dirZ=dz/dist;
    let move=0;if(bot.stun===0){if(dist>10)move=1;else if(dist<5.2)move=-.45;else move=Math.sin(bot.walk*.7+bot.seed)*.25;}
    const strafe=Math.sin(bot.walk*.62+bot.seed)*.36, speed=(2.0+Math.min(state.round*.15,1))*dt;let nx=bot.position.x+(dirX*move-dirZ*strafe)*speed,nz=bot.position.z+(dirZ*move+dirX*strafe)*speed;
    if(!collidesAt(nx,nz,.55)){bot.position.x=nx;bot.position.z=nz;}else{const sx=bot.position.x-dirZ*speed*1.5,sz=bot.position.z+dirX*speed*1.5;if(!collidesAt(sx,sz,.55)){bot.position.x=sx;bot.position.z=sz;}}
    bot.body.position.y=move===0?Math.abs(Math.sin(bot.walk*2))*.035:Math.abs(Math.sin(bot.walk*8))*.075;bot.body.rotation.y=Math.atan2(-dirX,-dirZ);bot.body.rotation.z=move===0?Math.sin(bot.walk*.7+bot.seed)*.025:0;
    const sightOrigin=new THREE.Vector3(bot.position.x,1.45,bot.position.z),toPlayer=playerTarget.clone().sub(sightOrigin),distance=toPlayer.length();toPlayer.normalize();
    if(bot.fire<=0&&distance<31&&clearBlocker(sightOrigin,toPlayer,distance)){bot.fire=Math.max(.65,1.45+rand()*.95-state.round*.08);const accuracy=THREE.MathUtils.clamp(.82-distance*.018-(player.velocity.length()>.3?.18:0),.18,.72);const end=new THREE.Vector3(player.position.x,1.35,player.position.z);if(rand()<accuracy){damagePlayer(6+Math.floor(rand()*5),true);end.x+=(rand()-.5)*.8;end.z+=(rand()-.5)*.8;}else{end.x+=(rand()-.5)*2.8;end.y+=(rand()-.5)*1.5;end.z+=(rand()-.5)*2.8;}createTracer(sightOrigin,end,true);}
  }
}
function updatePlayer(dt){
  let forward=(state.keys.KeyW||state.keys.ArrowUp?1:0)-(state.keys.KeyS||state.keys.ArrowDown?1:0)+(stickVector.y*-1),side=(state.keys.KeyD||state.keys.ArrowRight?1:0)-(state.keys.KeyA||state.keys.ArrowLeft?1:0)+stickVector.x;const len=Math.hypot(forward,side)||1;forward/=len;side/=len;
  const moving=Math.abs(forward)+Math.abs(side)>0;const sprint=state.keys.ShiftLeft||state.keys.ShiftRight;const speed=sprint?8.2:5.7;const fx=-Math.sin(state.yaw),fz=-Math.cos(state.yaw),rx=Math.cos(state.yaw),rz=-Math.sin(state.yaw);const dx=(fx*forward+rx*side)*speed*dt,dz=(fz*forward+rz*side)*speed*dt;
  if(!collidesAt(player.position.x+dx,player.position.z))player.position.x+=dx;if(!collidesAt(player.position.x,player.position.z+dz))player.position.z+=dz;
  if((state.keys.Space||state.keys.TouchJump)&&player.onGround){player.velocity.y=5.1;player.onGround=false;state.keys.TouchJump=false;}if(!player.onGround){player.velocity.y-=14*dt;player.position.y+=player.velocity.y*dt;if(player.position.y<=0){player.position.y=0;player.velocity.y=0;player.onGround=true;}}
  player.velocity.x=dx/Math.max(dt,.001);player.velocity.z=dz/Math.max(dt,.001);if(moving)state.walkBob+=dt*(sprint?13:9);const bob=moving?Math.sin(state.walkBob)*.035:0;camera.position.set(player.position.x,player.eyeHeight+player.position.y+bob,player.position.z);weapon.position.y=-.27+Math.abs(Math.sin(state.walkBob*.5))*.012;weapon.rotation.x=-.03+Math.sin(state.walkBob)*.018-state.recoil;state.recoil=Math.max(0,state.recoil-dt*.3);if(state.keys.Fire)fire();
}
function updatePhysics(dt){for(let i=state.ragdolls.length-1;i>=0;i--){const p=state.ragdolls[i];p.life-=dt;p.vel.y-=9.8*dt;p.mesh.position.addScaledVector(p.vel,dt);p.mesh.rotation.x+=p.spin.x*dt;p.mesh.rotation.y+=p.spin.y*dt;p.mesh.rotation.z+=p.spin.z*dt;if(p.mesh.position.y<.08){p.mesh.position.y=.08;p.vel.y=Math.abs(p.vel.y)*.18;p.vel.x*=.76;p.vel.z*=.76;p.spin.multiplyScalar(.72);}if(p.life<=0){scene.remove(p.mesh);state.ragdolls.splice(i,1);}}
  for(let i=state.particles.length-1;i>=0;i--){const p=state.particles[i];p.life-=dt;p.vel.y-=4*dt;p.mesh.position.addScaledVector(p.vel,dt);p.mesh.material.opacity=Math.max(0,p.life*2);if(p.life<=0){scene.remove(p.mesh);state.particles.splice(i,1);}}
  for(let i=state.tracers.length-1;i>=0;i--){const t=state.tracers[i];t.life-=dt;t.line.material.opacity=Math.max(0,t.life*12);if(t.life<=0){scene.remove(t.line);t.line.geometry.dispose();t.line.material.dispose();state.tracers.splice(i,1);}}
}
function formatTime(seconds){const total=Math.floor(seconds);return `${String(Math.floor(total/60)).padStart(2,'0')}:${String(total%60).padStart(2,'0')}`;}
function updateScore(){
  $('kills').textContent=String(state.kills).padStart(2,'0');
  $('remaining').textContent=String(state.bots.filter(bot=>bot.alive).length).padStart(2,'0');
  $('round').textContent=String(state.round).padStart(2,'0');
}
function renderUI(){
  $('health-value').textContent=String(Math.ceil(state.health));
  $('health-fill').style.width=`${state.health}%`;
  $('ammo').textContent=String(state.ammo).padStart(2,'0');
  $('reserve').textContent=String(state.reserve).padStart(3,'0');
  $('clock').textContent=formatTime(state.time);
  $('status').textContent=state.ended?'COMPLETE':state.paused?'PAUSED':state.reloading?'RELOADING':'ENGAGED';
  if(!state.reloading&&state.health>0)$('player-state').textContent=state.health<30?'CRITICAL':state.health<65?'WOUNDED':'IN THE FIGHT';
  updateScore();
}
function drawRadar(){
  const canvas=$('radar-canvas'),ctx=canvas.getContext('2d');
  if(!ctx)return;
  const w=canvas.width,h=canvas.height,cx=w/2,cy=h/2,r=57,scale=r/(WORLD-2);
  ctx.clearRect(0,0,w,h);
  ctx.save();
  ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.clip();
  ctx.fillStyle='rgba(8,15,16,.88)';ctx.fillRect(0,0,w,h);
  ctx.strokeStyle='rgba(215,255,99,.15)';ctx.lineWidth=1;
  for(const ring of [.33,.66,1]){ctx.beginPath();ctx.arc(cx,cy,r*ring,0,Math.PI*2);ctx.stroke();}
  ctx.beginPath();ctx.moveTo(cx-r,cy);ctx.lineTo(cx+r,cy);ctx.moveTo(cx,cy-r);ctx.lineTo(cx,cy+r);ctx.stroke();
  ctx.strokeStyle='rgba(215,255,99,.2)';ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+Math.sin(state.yaw)*r,cy-Math.cos(state.yaw)*r);ctx.stroke();
  for(const bot of state.bots){if(!bot.alive)continue;const x=cx+(bot.position.x-player.position.x)*scale,y=cy+(bot.position.z-player.position.z)*scale;if(Math.hypot(x-cx,y-cy)>r-4)continue;ctx.fillStyle='#ff654d';ctx.shadowColor='#ff654d';ctx.shadowBlur=8;ctx.beginPath();ctx.arc(x,y,3,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;}
  ctx.fillStyle='#d7ff63';ctx.save();ctx.translate(cx,cy);ctx.rotate(state.yaw);ctx.beginPath();ctx.moveTo(0,-6);ctx.lineTo(4,4);ctx.lineTo(0,2);ctx.lineTo(-4,4);ctx.closePath();ctx.fill();ctx.restore();
  ctx.restore();
  ctx.strokeStyle='rgba(215,255,99,.5)';ctx.lineWidth=1;ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.stroke();
}
function endGame(won){
  if(state.ended)return;
  state.ended=true;state.paused=true;state.keys.Fire=false;
  if(document.pointerLockElement===canvas)document.exitPointerLock();
  $('pause-tag').classList.remove('show');$('status').textContent=won?'COMPLETE':'LOST';
  $('end-title').innerHTML=won?'MISSION<br><span>COMPLETE</span>':'OPERATIVE<br><span>DOWN</span>';
  $('end-copy').textContent=won?'All hostiles eliminated. Dustfall is secure.':'The simulation ended before extraction. Regroup and redeploy.';
  $('final-kills').textContent=String(state.kills).padStart(2,'0');
  $('accuracy').textContent=`${state.shots?Math.round(state.hits/state.shots*100):0}%`;
  $('final-time').textContent=formatTime(state.time);
  $('continue-button').querySelector('span').textContent=won?'DEPLOY AGAIN':'RUN IT BACK';
  $('end-screen').classList.remove('hidden');
}
function updateRound(dt){
  if(state.botSpawnDelay<=0)return;
  state.botSpawnDelay-=dt;
  if(state.botSpawnDelay>0)return;
  if(state.round>=3){endGame(true);return;}
  state.round++;
  state.health=Math.min(100,state.health+25);
  state.reserve=Math.min(180,state.reserve+45);
  state.ammo=30;state.reloading=false;
  const count=Math.min(4+state.round-1,7);
  spawnBots(count);
  state.messageTime=1.6;$('center-message').classList.add('show');$('message-text').textContent=`ROUND ${String(state.round).padStart(2,'0')} — INBOUND`;
  $('player-state').textContent='IN THE FIGHT';renderUI();
}
function updateTimers(dt){
  if(state.hitTime>0){state.hitTime-=dt;if(state.hitTime<=0)$('hit-marker').classList.remove('show');}
  if(state.messageTime>0){state.messageTime-=dt;if(state.messageTime<=0)$('center-message').classList.remove('show');}
  if(state.damageTime>0){state.damageTime-=dt;$('damage-vignette').style.opacity=String(Math.max(0,state.damageTime/.24*.8));if(state.damageTime<=0)$('damage-vignette').style.opacity='0';}
  if(state.fireCooldown>0)state.fireCooldown=Math.max(0,state.fireCooldown-dt);
  updateRound(dt);
}
function animate(){
  requestAnimationFrame(animate);
  const dt=Math.min(clock.getDelta(),.05);
  updateReload();
  if(state.started&&!state.paused&&!state.ended){state.time+=dt;updateTimers(dt);if(!state.ended){updatePlayer(dt);updateBots(dt);}}
  updatePhysics(dt);
  weapon.visible=state.started&&!state.ended;
  drawRadar();
  renderer.render(scene,camera);
}
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));}
window.addEventListener('resize',resize);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state.started&&!state.mobile&&!state.ended&&document.pointerLockElement===canvas)document.exitPointerLock();});
$('touch-controls').addEventListener('contextmenu',e=>e.preventDefault());
renderUI();animate();
