import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const root=document.querySelector('#game');
const scene=new THREE.Scene();scene.background=new THREE.Color(0x172a36);scene.fog=new THREE.FogExp2(0x172a36,.012);
const camera=new THREE.PerspectiveCamera(76,innerWidth/innerHeight,.08,90);camera.position.set(2,1.7,2);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.55;root.appendChild(renderer.domElement);
const $=id=>document.getElementById(id),clock=new THREE.Clock();
const mat=(color,metalness=.2,roughness=.55,emissive=0)=>new THREE.MeshStandardMaterial({color,metalness,roughness,emissive,emissiveIntensity:emissive?1.2:0});
const wallMat=mat(0x526b78,.48,.48),darkMat=mat(0x263b47,.42,.52),floorMat=mat(0x344650,.35,.65),trimMat=mat(0x91aab3,.65,.32),cyanMat=mat(0x42dfff,.25,.25,0x159fbd),amberMat=mat(0xffae55,.2,.3,0xb9631e),redMat=mat(0xff334e,.2,.3,0xc91b38),whiteMat=mat(0xc9e4ed,.25,.3);
const raw=[
'#####################',
'#.........#.........#',
'#.###.###.#.###.###.#',
'#o#...#.......#...#o#',
'#.#.###.#####.###.#.#',
'#...................#',
'###.#.##...##.#.###.#',
'#...#....#....#.....#',
'#.#####..#..#####.#.#',
'#.................#.#',
'#.###.###.###.###.#.#',
'#...#.....P.....#...#',
'###.#.##...##.#.###.#',
'#.....#.....#.......#',
'#.###.#.###.#.###.#.#',
'#o....#.....#....o..#',
'#####################'];
const grid=raw.map(r=>r.split('')),W=grid[0].length,H=grid.length;
const isWall=(x,z)=>{const c=grid[Math.floor(z)]?.[Math.floor(x)];return !c||c==='#'};
const world=new THREE.Group();scene.add(world);
scene.add(new THREE.HemisphereLight(0xc8e9ff,0x45515b,2.0));
const keyLight=new THREE.DirectionalLight(0xe3f4ff,2.0);keyLight.position.set(5,11,4);keyLight.castShadow=true;keyLight.shadow.mapSize.set(1024,1024);keyLight.shadow.camera.left=-18;keyLight.shadow.camera.right=18;keyLight.shadow.camera.top=18;keyLight.shadow.camera.bottom=-18;scene.add(keyLight);
const floor=new THREE.Mesh(new THREE.PlaneGeometry(W,H),floorMat);floor.rotation.x=-Math.PI/2;floor.position.set(W/2,0,H/2);floor.receiveShadow=true;world.add(floor);
const ceiling=new THREE.Mesh(new THREE.PlaneGeometry(W,H),mat(0x293b45,.25,.7));ceiling.rotation.x=Math.PI/2;ceiling.position.set(W/2,3.5,H/2);world.add(ceiling);
const gridHelper=new THREE.GridHelper(60,60,0x547c8a,0x38505a);gridHelper.position.set(W/2,.012,H/2);gridHelper.scale.set(W/60,1,H/60);world.add(gridHelper);
const wallBoxes=[];
for(let z=0;z<H;z++)for(let x=0;x<W;x++)if(grid[z][x]==='#'){
 const g=new THREE.Group();g.position.set(x+.5,0,z+.5);world.add(g);
 const body=new THREE.Mesh(new THREE.BoxGeometry(1,3.5,1),wallMat);body.position.y=1.75;body.castShadow=true;body.receiveShadow=true;g.add(body);
 const inset=new THREE.Mesh(new THREE.BoxGeometry(.76,2.45,.035),darkMat);inset.position.set(0,1.8,.51);g.add(inset);
 const panel=new THREE.Mesh(new THREE.BoxGeometry(.67,.08,.05),trimMat);panel.position.set(0,2.85,.535);g.add(panel);
 for(let yy of [.55,2.95]){const seam=new THREE.Mesh(new THREE.BoxGeometry(.78,.025,.04),trimMat);seam.position.set(0,yy,.54);g.add(seam)}
 const lamp=new THREE.Mesh(new THREE.BoxGeometry(.16,.035,.045),cyanMat);lamp.position.set(-.32,2.6,.55);g.add(lamp);
 const side=new THREE.Mesh(new THREE.BoxGeometry(.045,2.5,.045),trimMat);side.position.set(.39,1.8,.55);g.add(side);
 wallBoxes.push(g);
}
function addLight(x,z,color=0x8beaff,intensity=5){const l=new THREE.PointLight(color,intensity,10,1.4);l.position.set(x,2.85,z);scene.add(l);const glow=new THREE.Mesh(new THREE.BoxGeometry(.55,.035,.12),new THREE.MeshBasicMaterial({color}));glow.position.set(x,3.25,z);world.add(glow)}
for(let z=1;z<H-1;z+=2)for(let x=1;x<W-1;x+=3)if(!isWall(x+.5,z+.5))addLight(x+.5,z+.5,(x+z)%2?0x72dfff:0xffc477,4.2);
// Architectural details: floor strips, wall conduits, console stations.
for(let z=1;z<H-1;z++)for(let x=1;x<W-1;x++)if(!isWall(x,z)&&((x*3+z*5)%13===0)){
 const consoleG=new THREE.Group();consoleG.position.set(x+.5,0,z+.5);world.add(consoleG);
 const base=new THREE.Mesh(new THREE.BoxGeometry(.58,.92,.28),darkMat);base.position.y=.46;base.castShadow=true;consoleG.add(base);
 const screen=new THREE.Mesh(new THREE.BoxGeometry(.48,.38,.035),new THREE.MeshStandardMaterial({color:0x0b2732,emissive:0x087a9b,emissiveIntensity:1.5,metalness:.3,roughness:.2}));screen.position.set(0,.7,-.16);consoleG.add(screen);
 for(let i=0;i<3;i++){const led=new THREE.Mesh(new THREE.BoxGeometry(.07,.025,.025),i===1?amberMat:cyanMat);led.position.set(-.15+i*.15,.34,-.17);consoleG.add(led)}
}
const player={x:10.5,z:11.5,yaw:Math.PI,pitch:0,health:100,energy:45,parts:0,score:0,speed:0};
const collides=(x,z,r=.22)=>isWall(x-r,z-r)||isWall(x+r,z-r)||isWall(x-r,z+r)||isWall(x+r,z+r);
const pickupGroup=new THREE.Group();scene.add(pickupGroup);const pickups=[];
for(let z=1;z<H-1;z++)for(let x=1;x<W-1;x++)if(!isWall(x+.5,z+.5)){
 const special=grid[z][x]==='o'||((x*7+z*11)%19===0);
 if(grid[z][x]==='o'||((x*7+z*11)%5===0&&((x+z)%3===0))){
  const group=new THREE.Group();group.position.set(x+.5,.38,z+.5);pickupGroup.add(group);
  const core=new THREE.Mesh(new THREE.OctahedronGeometry(special?.2:.13,special?1:0),special?amberMat:cyanMat);core.castShadow=true;group.add(core);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(special?.29:.2,.018,6,24),new THREE.MeshBasicMaterial({color:special?0xffb45e:0x54eaff}));ring.rotation.x=Math.PI/2;group.add(ring);
  pickups.push({group,x:x+.5,z:z+.5,special,active:true});
 }
}
const exitGroup=new THREE.Group();exitGroup.position.set(19.5,.1,15.5);scene.add(exitGroup);
const gate=new THREE.Mesh(new THREE.BoxGeometry(.12,2.5,1.3),new THREE.MeshStandardMaterial({color:0x183a40,emissive:0x00b98b,emissiveIntensity:.8,transparent:true,opacity:.65}));gate.position.y=1.2;exitGroup.add(gate);
for(let i=0;i<5;i++){const bar=new THREE.Mesh(new THREE.BoxGeometry(.15,.07,1.45),new THREE.MeshBasicMaterial({color:0x54ffbd}));bar.position.set(0,.3+i*.47,0);exitGroup.add(bar)}
addLight(19.5,15.5,0x2bffc1,4);
function makeDroid(x,z){
 const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);
 const body=new THREE.Mesh(new THREE.BoxGeometry(.52,.72,.42),mat(0x3d5965,.8,.32));body.position.y=.78;body.castShadow=true;g.add(body);
 const head=new THREE.Mesh(new THREE.BoxGeometry(.42,.32,.38),darkMat);head.position.set(0,1.34,0);head.castShadow=true;g.add(head);
 const eye=new THREE.Mesh(new THREE.BoxGeometry(.28,.07,.035),redMat);eye.position.set(0,1.37,-.205);g.add(eye);
 const shoulderMat=mat(0x718b92,.85,.3);
 for(const s of [-1,1]){const arm=new THREE.Mesh(new THREE.BoxGeometry(.16,.58,.18),shoulderMat);arm.position.set(s*.36,.8,0);arm.rotation.z=s*.12;arm.castShadow=true;g.add(arm);const leg=new THREE.Mesh(new THREE.BoxGeometry(.17,.48,.2),darkMat);leg.position.set(s*.14,.25,0);g.add(leg)}
 const aura=new THREE.PointLight(0xff334e,.6,2);aura.position.y=1.35;g.add(aura);
 return {group:g,x,z,stun:0,attack:0,phase:Math.random()*6,alive:true};
}
const enemies=[makeDroid(3.5,5.5),makeDroid(16.5,5.5),makeDroid(8.5,9.5),makeDroid(17.5,13.5)];
// First-person maintenance hammer: anchored to the camera, with a deliberately weighty swing.
const weapon=new THREE.Group();camera.add(weapon);weapon.position.set(.48,-.43,-.72);weapon.rotation.set(-.08,-.14,-.12);
const forearm=new THREE.Mesh(new THREE.CylinderGeometry(.105,.13,.48,10),mat(0x344b58,.55,.48));forearm.rotation.x=Math.PI/2;forearm.position.set(.02,-.18,.30);weapon.add(forearm);
const cuff=new THREE.Mesh(new THREE.TorusGeometry(.12,.025,8,18),trimMat);cuff.position.set(.02,-.12,.12);weapon.add(cuff);
const handle=new THREE.Mesh(new THREE.CylinderGeometry(.045,.055,.75,10),mat(0x75543a,.25,.58));handle.rotation.x=Math.PI/2;handle.position.z=.18;weapon.add(handle);
const head=new THREE.Mesh(new THREE.BoxGeometry(.55,.2,.24),mat(0x83939a,.85,.25));head.position.set(0,.05,-.19);head.castShadow=true;weapon.add(head);
const cap=new THREE.Mesh(new THREE.BoxGeometry(.16,.25,.27),amberMat);cap.position.set(-.2,.05,-.19);weapon.add(cap);
const grip=new THREE.Mesh(new THREE.TorusGeometry(.08,.018,7,14),trimMat);grip.position.set(0,-.12,.12);weapon.add(grip);
scene.add(camera);
const keys={forward:false,back:false,left:false,right:false,turnL:false,turnR:false};let active=false,partsTotal=pickups.length,score=Number(localStorage.getItem('cu-score')||0),swing=0,hitDone=false,empPulse=0,damageCooldown=0,toastTimeout=0,elapsed=0;
function updateHud(){ $('health').textContent=Math.max(0,Math.round(player.health))+'%';$('parts').textContent=String(player.parts).padStart(2,'0')+' / '+String(partsTotal).padStart(2,'0');$('energy').textContent=String(Math.round(player.energy)).padStart(3,'0');$('score').textContent=String(score).padStart(5,'0');$('objectiveTop').textContent=player.parts>=partsTotal?'Uplink unlocked':'Recover components';$('objective').textContent=player.parts>=partsTotal?'UPLINK ACTIVE · REACH THE GREEN GATE':'SALVAGE COMPONENTS · '+player.parts+'/'+partsTotal+' RECOVERED'}
function toast(s){$('toast').textContent=s;$('toast').classList.add('show');clearTimeout(toastTimeout);toastTimeout=setTimeout(()=>$('toast').classList.remove('show'),1450)}
function showPanel(title,copy,button){active=false;$('panel').innerHTML='<div class="eyebrow">MOTOR CITY NETWORK // SECTOR REPORT</div><h1>'+title+'</h1><p>'+copy+'</p><div class="actions"><button class="action" id="restart">'+button+'</button></div>';$('overlay').style.display='flex';$('restart').onclick=()=>location.reload()}
function start(){player.x=10.5;player.z=11.5;player.yaw=Math.PI;player.pitch=0;player.health=100;player.energy=45;player.parts=0;player.speed=0;score=Number(localStorage.getItem('cu-score')||0);for(const p of pickups){p.active=true;p.group.visible=true}for(const e of enemies){e.alive=true;e.group.visible=true;e.stun=0;e.x=e.group.position.x;e.z=e.group.position.z}active=true;$('overlay').style.display='none';toast('INTAKE DECK // SYSTEMS ONLINE');updateHud()}
function strike(){if(!active||swing>0)return;swing=.55;hitDone=false}
function emp(){if(!active||player.energy<30)return;player.energy-=30;empPulse=1;for(const e of enemies)if(e.alive&&Math.hypot(e.x-player.x,e.z-player.z)<5)e.stun=4;toast('EMP DISCHARGED // HOSTILES DISABLED');updateHud()}
function damage(amount){if(damageCooldown>0)return;player.health=Math.max(0,player.health-amount);damageCooldown=.7;document.body.style.boxShadow='inset 0 0 100px #ff173c88';setTimeout(()=>document.body.style.boxShadow='',150);if(player.health<=0)showPanel('SIGNAL <em>LOST</em>','Your integrity has collapsed. The security intelligence has reclaimed the intake deck.','REDEPLOY');updateHud()}
function movement(dt){
 const turn=(keys.turnR?1:0)-(keys.turnL?1:0);player.yaw-=turn*2.15*dt;
 const forward=(keys.forward?1:0)-(keys.back?1:0),strafe=(keys.right?1:0)-(keys.left?1:0);
 let dx=(-Math.sin(player.yaw)*forward+Math.cos(player.yaw)*strafe),dz=(-Math.cos(player.yaw)*forward-Math.sin(player.yaw)*strafe);
 const len=Math.hypot(dx,dz);if(len>0){dx/=len;dz/=len}
 const target=len?3.25:0;player.speed=THREE.MathUtils.damp(player.speed,target, len?7:9,dt);
 const nx=player.x+dx*player.speed*dt,nz=player.z+dz*player.speed*dt;
 if(!collides(nx,player.z))player.x=nx;if(!collides(player.x,nz))player.z=nz;
 camera.position.set(player.x,1.68+Math.sin(elapsed*9)*Math.min(.018,player.speed*.004),player.z);camera.rotation.order='YXZ';camera.rotation.y=player.yaw;camera.rotation.x=player.pitch;
}
function updateEnemies(dt){
 for(const e of enemies){if(!e.alive)continue;e.phase+=dt*5;e.group.position.y=Math.sin(e.phase)*.025;
  if(e.stun>0){e.stun-=dt;e.group.rotation.z=Math.sin(elapsed*18)*.12;continue}
  e.group.rotation.z=0;const dx=player.x-e.x,dz=player.z-e.z,d=Math.hypot(dx,dz);
  if(d<8){e.group.rotation.y=Math.atan2(dx,dz);if(d>1.05){const step=Math.min(1.15*dt,(d-.8));const nx=e.x+dx/d*step,nz=e.z+dz/d*step;if(!collides(nx,e.z,.24))e.x=nx;if(!collides(e.x,nz,.24))e.z=nz;e.group.position.x=e.x;e.group.position.z=e.z}else{e.attack-=dt;if(e.attack<=0){damage(8);e.attack=1.15}}}
 }
}
function updateCombat(dt){
 if(swing>0){swing=Math.max(0,swing-dt);const t=1-swing/.55;const arc=Math.sin(t*Math.PI);weapon.rotation.z=-.10-arc*1.05;weapon.rotation.x=-.04+arc*.42;weapon.rotation.y=-.12-arc*.18;weapon.position.y=-.43-arc*.10;
  if(!hitDone&&t>.3){hitDone=true;let target=null,best=2.05;for(const e of enemies){if(!e.alive)continue;const dx=e.x-player.x,dz=e.z-player.z,d=Math.hypot(dx,dz),dot=(dx*(-Math.sin(player.yaw))+dz*(-Math.cos(player.yaw)))/Math.max(d,.001);if(d<best&&dot>.25){best=d;target=e}}if(target){target.stun=2.2;score+=150;toast('BREACH HIT // DROID STAGGERED');updateHud()}}
 }else{weapon.rotation.x=THREE.MathUtils.damp(weapon.rotation.x,-.04,15,dt);weapon.rotation.y=THREE.MathUtils.damp(weapon.rotation.y,-.12,15,dt);weapon.rotation.z=THREE.MathUtils.damp(weapon.rotation.z,-.10,15,dt);weapon.position.y=THREE.MathUtils.damp(weapon.position.y,-.43,15,dt)}
 if(empPulse>0){empPulse=Math.max(0,empPulse-dt*1.6)}
}
function collect(dt){for(const p of pickups){if(!p.active)continue;p.group.rotation.y+=dt*1.2;p.group.position.y=.38+Math.sin(elapsed*2.4+p.x)*.08;if(Math.hypot(player.x-p.x,player.z-p.z)<.62){p.active=false;p.group.visible=false;player.parts++;score+=p.special?300:100;if(p.special)player.energy=Math.min(100,player.energy+22);else player.energy=Math.min(100,player.energy+4);toast(p.special?'POWER CORE RECOVERED':'DROID PART ACQUIRED');updateHud()}}}
function drawMap(){const c=$('map'),ctx=c.getContext('2d'),cw=Math.max(1,Math.round(c.clientWidth*2)),ch=Math.max(1,Math.round(c.clientHeight*2));if(c.width!==cw)c.width=cw;if(c.height!==ch)c.height=ch;ctx.fillStyle='#06111a';ctx.fillRect(0,0,cw,ch);const sx=cw/W,sy=ch/H;for(let z=0;z<H;z++)for(let x=0;x<W;x++)if(grid[z][x]==='#'){ctx.fillStyle='#284454';ctx.fillRect(x*sx,z*sy,sx+.5,sy+.5)}for(const p of pickups)if(p.active){ctx.fillStyle=p.special?'#ffbd68':'#62eaff';ctx.fillRect(p.x*sx-2,p.z*sy-2,4,4)}ctx.fillStyle='#45ffc4';ctx.fillRect(19*sx,15*sy,6,6);for(const e of enemies)if(e.alive){ctx.fillStyle=e.stun>0?'#ffbd68':'#ff435b';ctx.beginPath();ctx.arc(e.x*sx,e.z*sy,4,0,Math.PI*2);ctx.fill()}ctx.save();ctx.translate(player.x*sx,player.z*sy);ctx.rotate(-player.yaw);ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(0,-8);ctx.lineTo(5,6);ctx.lineTo(0,3);ctx.lineTo(-5,6);ctx.closePath();ctx.fill();ctx.restore()}
function update(dt){elapsed+=dt;damageCooldown=Math.max(0,damageCooldown-dt);movement(dt);updateEnemies(dt);updateCombat(dt);collect(dt);if(player.parts>=partsTotal&&Math.hypot(player.x-19.5,player.z-15.5)<1.05)showPanel('SECTOR <em>SECURED</em>','The uplink responds. One encrypted signal slips through the static: “You are not the first to wake us.” The next deck is waiting.','RETURN TO MENU');drawMap()}
function loop(){requestAnimationFrame(loop);const dt=Math.min(clock.getDelta(),.04);if(active)update(dt);else{elapsed+=dt;for(const p of pickups)p.group.rotation.y+=dt*.5}renderer.render(scene,camera)}
$('start').onclick=start;$('manual').onclick=()=>{$('panel').innerHTML='<div class="eyebrow">FIELD MANUAL // OPERATIONS</div><h1>STAY <em>MOBILE.</em></h1><p>Use the directional pad or WASD to move. The turn buttons or arrow keys rotate your view. Drag across the open screen area to look around. Tap BREACH to swing the maintenance hammer. EMP consumes 30 energy and disables nearby droids. Collect every component, then reach the green uplink on your tactical display.</p><div class="actions"><button class="action" id="back">RETURN</button></div>';$('back').onclick=()=>location.reload()};
$('attack').addEventListener('pointerdown',e=>{e.preventDefault();strike()});$('emp').addEventListener('pointerdown',e=>{e.preventDefault();emp()});
document.querySelectorAll('[data-key]').forEach(b=>{const k=b.dataset.key;const on=e=>{e.preventDefault();keys[k]=true;b.classList.add('active')},off=e=>{e.preventDefault();keys[k]=false;b.classList.remove('active')};b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);b.addEventListener('pointercancel',off);b.addEventListener('pointerleave',off)});
const keymap={KeyW:'forward',ArrowUp:'forward',KeyS:'back',ArrowDown:'back',KeyA:'left',KeyD:'right',ArrowLeft:'turnL',ArrowRight:'turnR'};addEventListener('keydown',e=>{if(keymap[e.code]){keys[keymap[e.code]]=true;e.preventDefault()}if(e.code==='Space'){strike();e.preventDefault()}if(e.code==='KeyE')emp()});addEventListener('keyup',e=>{if(keymap[e.code])keys[keymap[e.code]]=false});
let drag=null;renderer.domElement.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||e.pointerType==='mouse'){drag={x:e.clientX,y:e.clientY,id:e.pointerId};renderer.domElement.setPointerCapture(e.pointerId)}});renderer.domElement.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId||!active)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;player.yaw-=dx*.0042;player.pitch=THREE.MathUtils.clamp(player.pitch-dy*.003,-.55,.55);drag.x=e.clientX;drag.y=e.clientY});renderer.domElement.addEventListener('pointerup',()=>drag=null);renderer.domElement.addEventListener('pointercancel',()=>drag=null);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.setSize(innerWidth,innerHeight)});
updateHud();drawMap();loop();
