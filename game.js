import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const $=s=>document.querySelector(s), game=$('#game');
const scene=new THREE.Scene();scene.background=new THREE.Color('#101716');scene.fog=new THREE.FogExp2('#111918',.022);
const camera=new THREE.PerspectiveCamera(72,innerWidth/innerHeight,.1,180);camera.position.set(0,1.72,7);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;renderer.outputColorSpace=THREE.SRGBColorSpace;game.appendChild(renderer.domElement);
const hemi=new THREE.HemisphereLight(0xb4c3b5,0x171a17,1.05);scene.add(hemi);
const keyLight=new THREE.DirectionalLight(0xe3dfc5,1.15);keyLight.position.set(-8,14,12);keyLight.castShadow=true;keyLight.shadow.mapSize.set(1024,1024);keyLight.shadow.camera.left=-24;keyLight.shadow.camera.right=24;keyLight.shadow.camera.top=28;keyLight.shadow.camera.bottom=-65;scene.add(keyLight);
const mat=(color,rough=.8,metal=0)=>new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal});
const concrete=mat('#555952'), darkConcrete=mat('#252d2b'), tile=mat('#555953'), wornTile=mat('#353c39'), steel=mat('#282f2e',.46,.58), rust=mat('#554336',.72,.35), glass=mat('#253533',.25,.4), ivory=mat('#b5ad95'), yellow=mat('#c19b58'), red=mat('#743f36'), cloth=mat('#38423a'), skin=mat('#9e8170'), black=mat('#202523');
const box=(x,y,z,sx,sy,sz,material, parent=scene)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),material);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o};
const cylinder=(x,y,z,r1,r2,h,material,parent=scene)=>{let o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,12),material);o.position.set(x,y,z);o.castShadow=true;parent.add(o);return o};
// Station shell and platform
box(0,-.48,-20,22,.9,92,tile);box(0,8,-20,22,.45,92,darkConcrete);
box(-11.2,3.5,-20,.55,7,92,concrete);box(11.2,3.5,-20,.55,7,92,concrete);
// dark tunnel throat
box(0,2.4,-67,22,5,20,black);box(-2,2,-57,17,4,2,darkConcrete);box(2,2,-67,17,4,2,darkConcrete);
for(let z=-63;z<0;z+=5){let arch=new THREE.Mesh(new THREE.TorusGeometry(10.2,.23,8,40,Math.PI),steel);arch.rotation.z=Math.PI;arch.position.set(0,1.5,z);arch.castShadow=true;scene.add(arch);box(-10.1,3.7,z,.3,5,.45,steel);box(10.1,3.7,z,.3,5,.45,steel)}
// tile bands and platform edge
for(let z=-65;z<20;z+=1){box(-10.91,1.1,z,.08,.09,.85,z%5===0?yellow:darkConcrete);box(10.91,1.1,z,.08,.09,.85,z%5===0?yellow:darkConcrete)}
box(0,.03,-20,19.5,.09,92,wornTile);box(-9.3,.04,-20,1.6,.11,92,tile);box(9.3,.04,-20,1.6,.11,92,tile);
// Track trench and rails
box(-5.8,-.7,-22,5,.4,92,black);for(let x of [-7.45,-4.15])box(x,-.36,-22,.16,.3,92,steel);for(let z=-65;z<22;z+=1.5)box(-5.8,-.51,z,4.1,.12,.22,rust);
// Platform columns, fixtures, station signage
for(let z=-59;z<10;z+=11){box(7.8,3.2,z,1.05,6,.95,darkConcrete);box(7.8,6.35,z,1.2,.18,1.15,ivory);box(7.8,5.95,z,.72,.32,.04,mat('#26342e'));box(-9.5,3,z,1.0,5.6,.8,steel);box(-9.5,5.85,z,1.1,.2,.9,yellow)}
for(let z=-60;z<4;z+=15){box(0,7.72,z,2,.12,5,steel);let lamp=new THREE.PointLight(0xe5c997,30,14,1.8);lamp.position.set(0,7,z);scene.add(lamp);box(0,7.7,z,1.1,.11,2.3,mat('#c8bb92',.35))}
// Long station wayfinding signs
for(let z of [-45,-15,15]){box(0,5.7,z,6.4,.85,.18,mat('#26352e'));box(0,5.25,z,.08,.16,.2,yellow);box(-1.2,5.72,z+.105,2.8,.06,.03,ivory);box(2.1,5.72,z+.105,1,.06,.03,ivory)}
// Train carriages, stopped on dark track: four joined cars with door/window details
const train=mat('#777b6e',.42,.3), trainDark=mat('#303a36',.3,.45);
for(let c=0;c<4;c++){let z=-43+c*16;box(-5.8,2.3,z,4.7,3.55,15.2,train);box(-5.8,4.13,z,4.75,.17,15.25,ivory);box(-5.8,.61,z,4.5,.24,14.5,steel);box(-3.41,2.3,z,.06,3.15,15.2,steel);
 for(let wz=-5.3;wz<=5.4;wz+=3.25){box(-5.8,3.12,z+wz,4.79,1.05,1.85,glass);box(-3.36,3.12,z+wz,.04,1.1,1.95,steel);box(-5.8,3.66,z+wz,4.8,.08,1.92,steel)}
 for(let dz of [-6.6,0,6.6]){let door=box(-3.37,1.95,z+dz,.08,2.45,1.2,trainDark);box(-3.32,1.95,z+dz,.09,2.3,.035,yellow);}
 // Interior benches visible through broad smoked windows
 for(let iz of [-4.7,-1.6,1.6,4.7]){box(-5.9,1.33,z+iz,2.8,.45,.52,red);for(let bx of [-7,-5,-4.2])cylinder(bx,.78,z+iz,.045,.045,.75,steel)}
 for(let iz of [-6,6])box(-5.8,2.1,z+iz,4.6,2.8,.18,trainDark);
}
// Scattered station furniture, benches, bins and abandoned clutter
for(let z of [-51,-25,1]){box(7.5,.68,z,2.5,.14,.55,steel);for(let x of [6.55,8.4])box(x,.35,z,.12,.6,.12,steel);box(9.4,.65,z+2,.68,1.3,.7,mat('#343c38'));box(9.4,1.35,z+2,.74,.12,.74,steel)}
for(let i=0;i<34;i++){let x=(Math.random()-.5)*18,z=-62+Math.random()*77;if(Math.abs(x)<7&&z<-3&&z>-59)continue;let debris=box(x,.07,z,.12+Math.random()*.3,.1,.18+Math.random()*.35,i%3?darkConcrete:rust);debris.rotation.y=Math.random()*3}
// Utility pipes and cable trays
for(let x of [-9.2,9.2]){cylinder(x,6.4,-20,.13,.13,88,steel);cylinder(x,6.05,-20,.065,.065,88,rust)}
// Flickering fixtures & red emergency glow
const emergency=new THREE.PointLight(0xc94f36,26,18,2);emergency.position.set(8,3.4,-45);scene.add(emergency);
// Skyless storm rain, drifting dust and mist
const rainGeo=new THREE.BufferGeometry(), rainCount=750, rainPos=new Float32Array(rainCount*3);for(let i=0;i<rainCount;i++){rainPos[i*3]=(Math.random()-.5)*32;rainPos[i*3+1]=Math.random()*16;rainPos[i*3+2]=-65+Math.random()*85}rainGeo.setAttribute('position',new THREE.BufferAttribute(rainPos,3));const rain=new THREE.Points(rainGeo,new THREE.PointsMaterial({color:0xa8b8b7,size:.045,transparent:true,opacity:.43}));scene.add(rain);
const world={started:false,paused:true,health:100,stamina:100,ammo:12,reserve:48,kills:0,scrap:0,supplies:0,elapsed:0,inventory:{'FIELD RATIONS':1,'9MM ROUND':48,'FIELD DRESSING':1,'SCRAP METAL':0},zombies:[],loot:[],toastTimer:0,gameover:false,scenePart:'station'};
const keys={};let yaw=0,pitch=0,fireCooldown=0,walkPhase=0,locked=false,activeHint=null,noiseTimer=0;
const player={pos:camera.position, speed:4.2};
const setMessage=(text)=>{let t=$('#toast');t.textContent=text;t.classList.add('show');world.toastTimer=2.6};
const announce=(text)=>{$('#objective-toast').querySelector('b').textContent=text;let t=$('#objective-toast');t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2900)};
const addInventory=(name,count=1)=>{world.inventory[name]=(world.inventory[name]||0)+count;renderInventory()};
function renderInventory(){let g=$('#inventory-grid');if(!g)return;let entries=Object.entries(world.inventory).filter(([,n])=>n>0);let icons={'FIELD RATIONS':'▤','9MM ROUND':'⌁','FIELD DRESSING':'✚','SCRAP METAL':'▧','STRONG COFFEE':'◒'};g.innerHTML='';for(let i=0;i<12;i++){let e=entries[i],slot=document.createElement('div');slot.className='inventory-slot'+(e?' filled':'');slot.innerHTML=e?`<span class="item-count">×${e[1]}</span><span class="item-symbol">${icons[e[0]]||'◇'}</span><span class="item-name">${e[0]}</span>`:'';g.appendChild(slot)}$('#capacity-label').textContent=`${entries.length.toString().padStart(2,'0')} / 12 SLOTS`;$('#scrap-count').textContent=world.scrap}

// Recoverable field caches, marked by a restrained amber beacon
const crateMat=mat('#71634a'), glowMat=new THREE.MeshBasicMaterial({color:0xd5a15f});
const pickups=[{x:8.5,z:-5,label:'SUPPLY CASE',kind:'supply'},{x:-8.2,z:-17,label:'ABANDONED PACK',kind:'supply'},{x:8.1,z:-36,label:'MEDICAL LOCKER',kind:'supply'}];
for(const p of pickups){const g=new THREE.Group();g.position.set(p.x,0,p.z);scene.add(g);box(0,.38,0,.8,.68,.58,crateMat,g);box(0,.73,0,.82,.08,.6,steel,g);box(0,.75,0,.12,.1,.62,yellow,g);let orb=new THREE.Mesh(new THREE.OctahedronGeometry(.14),glowMat);orb.position.y=1.16;g.add(orb);let light=new THREE.PointLight(0xd49e5d,3,4);light.position.y=1.25;g.add(light);p.group=g;p.taken=false;world.loot.push(p)}
// Trade counter and sealed, climbable route to daylight
const market=box(10.25,1.65,-20,1.2,3.2,3.8,mat('#3a3e34'));box(9.58,1.4,-20,1.15,1.7,3.1,mat('#242a25'));box(9.55,2.4,-20,1.2,.15,3.2,yellow);box(9.5,2.68,-20,1.3,.05,3.4,ivory);
box(0,2,-63,6,4,1.1,steel);box(0,4.2,-63,6,.18,1.1,red);box(0,1.5,-62.4,.08,2.8,.1,yellow);
// First-person sidearm, mounted to the camera so it reads as a proper FPS view
const weaponRig=new THREE.Group();weaponRig.position.set(.31,-.3,-.62);camera.add(weaponRig);let gunBody=new THREE.Mesh(new THREE.BoxGeometry(.14,.16,.48),steel);gunBody.position.set(0,0,0);weaponRig.add(gunBody);let slide=new THREE.Mesh(new THREE.BoxGeometry(.15,.09,.35),mat('#a0a18f',.3,.7));slide.position.set(0,.075,-.035);weaponRig.add(slide);let grip=new THREE.Mesh(new THREE.BoxGeometry(.11,.2,.13),black);grip.position.set(0,-.14,.12);grip.rotation.x=-.19;weaponRig.add(grip);let muzzleLight=new THREE.PointLight(0xffb36b,0,5);muzzleLight.position.set(0,0,-.48);weaponRig.add(muzzleLight);
// Suspended door panel, station signage and evacuation map
function labelPlane(text,x,y,z,color='#d2c8ae'){let c=document.createElement('canvas');c.width=512;c.height=128;let ctx=c.getContext('2d');ctx.fillStyle='#27332e';ctx.fillRect(0,0,512,128);ctx.fillStyle=color;ctx.font='bold 42px monospace';ctx.fillText(text,22,78);let tex=new THREE.CanvasTexture(c);let m=new THREE.Mesh(new THREE.PlaneGeometry(4,1),new THREE.MeshBasicMaterial({map:tex}));m.position.set(x,y,z);scene.add(m)}labelPlane('ASHFORD CENTRAL',-8.9,4.7,-8);labelPlane('EXIT  /  STREET',8.9,4.5,-54);
// Hand-built infected: layered clothes, torn fabric, asymmetry and a lurching silhouette
function makeZombie(x,z,fast=false){let root=new THREE.Group();root.position.set(x,0,z);scene.add(root);let clothes=[mat('#45483e'),mat('#51433c'),mat('#343b38'),mat('#5b5142')][Math.floor(Math.random()*4)], rotten=[mat('#9a8872'),mat('#827660'),mat('#a08a75')][Math.floor(Math.random()*3)];
 let torso=new THREE.Mesh(new THREE.CapsuleGeometry(.3,.63,4,7),clothes);torso.position.y=1.22;torso.rotation.z=(Math.random()-.5)*.22;torso.castShadow=true;root.add(torso);
 let coat=new THREE.Mesh(new THREE.BoxGeometry(.64,.52,.22),mat('#2c322e'));coat.position.set(0,1.2,-.04);coat.rotation.z=.1;root.add(coat);
 let head=new THREE.Mesh(new THREE.SphereGeometry(.22,9,8),rotten);head.position.set(.02,1.91,0);head.scale.set(.88,1.1,.9);head.castShadow=true;root.add(head);
 let hair=new THREE.Mesh(new THREE.SphereGeometry(.23,8,6),mat('#302e28'));hair.position.set(0,2.06,-.025);hair.scale.set(1,.55,.96);root.add(hair);
 let eyeMat=new THREE.MeshBasicMaterial({color:0xd64a35});for(let ex of [-.08,.08]){let eye=new THREE.Mesh(new THREE.SphereGeometry(.028,6,5),eyeMat);eye.position.set(ex,1.95,.19);root.add(eye)}
 let limbs=[];for(let side of [-1,1]){let arm=new THREE.Group();arm.position.set(side*.36,1.52,0);root.add(arm);let upper=new THREE.Mesh(new THREE.CapsuleGeometry(.1,.37,3,6),clothes);upper.position.set(side*.08,-.27,.02);upper.rotation.z=side*.19;arm.add(upper);let hand=new THREE.Mesh(new THREE.SphereGeometry(.095,7,6),rotten);hand.position.set(side*.16,-.57,.1);arm.add(hand);limbs.push(arm);
 let leg=new THREE.Group();leg.position.set(side*.15,.79,0);root.add(leg);let trouser=new THREE.Mesh(new THREE.CapsuleGeometry(.13,.45,3,6),clothes);trouser.position.y=-.29;leg.add(trouser);let shoe=new THREE.Mesh(new THREE.BoxGeometry(.19,.12,.29),black);shoe.position.set(0,-.55,.065);leg.add(shoe);limbs.push(leg)}
 let blood=new THREE.Mesh(new THREE.SphereGeometry(.095,6,5),red);blood.position.set(-.17,1.45,.19);root.add(blood);
 let zed={root,limbs,fast,speed:fast?1.28:.68,hp:fast?2:1,attack:0,phase:Math.random()*6,dead:false};world.zombies.push(zed);return zed}
// The train disgorges the first infected from the unlit carriage and tunnel
for(let i=0;i<6;i++)makeZombie((Math.random()-.5)*13,-24-Math.random()*31,i===1||i===4);
// Sound design: synthesized tactile effects keep the prototype self-contained
let audio=null,master=null;
function initAudio(){if(audio)return;audio=new (window.AudioContext||window.webkitAudioContext)();master=audio.createGain();master.gain.value=.12;master.connect(audio.destination)}
function tone(freq,duration,type='sine',gain=.12,endFreq=freq){if(!audio)return;let o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.setValueAtTime(freq,audio.currentTime);o.frequency.exponentialRampToValueAtTime(Math.max(20,endFreq),audio.currentTime+duration);g.gain.setValueAtTime(gain,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+duration);o.connect(g);g.connect(master);o.start();o.stop(audio.currentTime+duration)}
function gunshot(){tone(105,.16,'sawtooth',.33,38);tone(44,.23,'triangle',.25,22);tone(950,.055,'square',.07,210);if(navigator.vibrate)navigator.vibrate(18)}
function startGame(){if(world.started)return;world.started=true;world.paused=false;initAudio();if(audio.state==='suspended')audio.resume();$('#intro').classList.add('hidden');$('#pause-screen').classList.add('hidden');document.body.requestPointerLock?.();tone(170,.8,'sine',.08,72);announce('Find supplies. Then find the exit.');setTimeout(()=>setMessage('The train is empty. You are not alone.'),900)}
$('#start-button').onclick=startGame;
function pauseGame(){if(!world.started||world.gameover)return;world.paused=true;$('#pause-screen').classList.remove('hidden');document.exitPointerLock?.()}
function resumeGame(){world.paused=false;$('#pause-screen').classList.add('hidden');if(innerWidth>700)document.body.requestPointerLock?.()}
$('#pause-button').onclick=pauseGame;$('#mobile-pause').onclick=pauseGame;$('#resume-button').onclick=resumeGame;$('#restart-button').onclick=()=>location.reload();$('#retry-button').onclick=()=>location.reload();
$('#sound-toggle').onclick=()=>{initAudio();master.gain.value=master.gain.value>.01?0:.12;$('#sound-toggle').style.color=master.gain.value>.01?'#d9d9d0':'#c2594d'};
const onPointer=(e)=>{if(!world.started||world.paused||!locked)return;yaw-=e.movementX*.0022;pitch-=e.movementY*.0018;pitch=THREE.MathUtils.clamp(pitch,-1.18,1.18)};document.addEventListener('mousemove',onPointer);document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===document.body;if(!locked&&world.started&&!world.paused&&innerWidth>700)pauseGame()});
document.addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='Escape'&&world.started&&!world.paused)pauseGame();if(e.code==='KeyE')interact();if(e.code==='KeyR')reload();if(e.code==='Tab'){e.preventDefault();toggleInventory()}if(e.code==='KeyF')fire()});document.addEventListener('keyup',e=>keys[e.code]=false);renderer.domElement.addEventListener('mousedown',e=>{if(e.button===0){if(!world.started)startGame();else fire()}});
function reload(){if(world.ammo>=12||world.reserve<=0)return;let n=Math.min(12-world.ammo,world.reserve);world.ammo+=n;world.reserve-=n;addInventory('9MM ROUND',-n);if(world.inventory['9MM ROUND']<=0)delete world.inventory['9MM ROUND'];tone(360,.08,'square',.04,210);setMessage('MAGAZINE RELOADED');updateHud()}
function fire(){if(!world.started||world.paused||world.gameover||fireCooldown>0)return;if(world.ammo<=0){tone(180,.06,'square',.04,140);setMessage('EMPTY · PRESS R TO RELOAD');return}world.ammo--;fireCooldown=.32;weaponRig.position.z=-.53;muzzleLight.intensity=7;setTimeout(()=>muzzleLight.intensity=0,45);gunshot();let dir=new THREE.Vector3();camera.getWorldDirection(dir);let best=null,bestD=30;for(const z of world.zombies){if(z.dead)continue;let v=z.root.position.clone().sub(camera.position),d=v.length(),dot=dir.dot(v.normalize());if(dot>.965&&d<bestD){best=z;bestD=d}}
 if(best){best.hp--;best.root.rotation.x=-.13;setTimeout(()=>best.root.rotation.x=0,110);if(best.hp<=0){best.dead=true;world.kills++;world.scrap+=Math.random()<.38?1:0;best.root.traverse(o=>{if(o.isMesh){o.material=red}});setTimeout(()=>{scene.remove(best.root);world.zombies=world.zombies.filter(z=>z!==best)},1300);setMessage(best.fast?'RUSHER DOWN':'INFECTED DOWN');tone(75,.16,'triangle',.1,42)}else setMessage('HIT');}updateHud()}
function toggleInventory(){let el=$('#inventory-modal');el.classList.toggle('open');renderInventory();if(el.classList.contains('open'))document.exitPointerLock?.();else if(world.started&&!world.paused&&innerWidth>700)document.body.requestPointerLock?.()}
$('#inventory-close').onclick=toggleInventory;$('#mobile-bag').onclick=toggleInventory;$('#market-close').onclick=()=>$('#market-modal').classList.remove('open');
document.querySelectorAll('[data-trade]').forEach(b=>b.onclick=()=>{let type=b.dataset.trade,cost=type==='medkit'?2:1;if(world.scrap<cost){setMessage('NOT ENOUGH SCRAP');return}world.scrap-=cost;if(type==='medkit'){world.health=Math.min(100,world.health+35);addInventory('FIELD DRESSING',1)}if(type==='ammo'){world.reserve+=12;addInventory('9MM ROUND',12)}if(type==='coffee'){world.stamina=100;addInventory('STRONG COFFEE',1)}setMessage('TRADE COMPLETE');updateHud();renderInventory()});
function interact(){if(!world.started||world.paused)return;if(activeHint==='loot'){let p=world.loot.find(p=>!p.taken&&Math.hypot(camera.position.x-p.x,camera.position.z-p.z)<2.5);if(!p)return;p.taken=true;p.group.visible=false;world.supplies++;world.scrap+=Math.random()<.67?1:0;addInventory(p.kind==='supply'?'FIELD RATIONS':'FIELD DRESSING',1);if(p.kind==='supply')addInventory('SCRAP METAL',1);if(world.supplies>=3){$('#mission-title').textContent='THE WAY OUT';$('#mission-copy').textContent='The emergency stairwell leads to the surface.';$('#objective-text').innerHTML='Reach the street exit <b>→</b>';announce('All set. Reach the emergency exit.')}else announce(`Supplies secured · ${world.supplies} of 3`);setMessage(`${p.label} SEARCHED`);updateHud();return}
 if(activeHint==='market'){document.exitPointerLock?.();$('#market-modal').classList.add('open');return}
 if(activeHint==='exit'){if(world.supplies<3){setMessage('THE EXIT IS JAMMED · FIND 3 SUPPLIES');return}buildSurface();world.scenePart='surface';$('#location-name').textContent='ASHFORD · SURFACE';$('#location-sub').textContent='NORTH EXIT · CITY LEVEL';$('#mission-title').textContent='THE CITY';$('#mission-copy').textContent='The signal is coming from the hospital. Keep moving.';$('#objective-text').innerHTML='Reach the safe zone <b>✓</b>';box(0,-.5,-75,180,1,180,mat('#252b28'));box(0,18,-120,180,36,8,mat('#252a27'));for(let x=-60;x<=60;x+=16){box(x,13,-115,10,26,10,mat('#303632'));for(let y=4;y<24;y+=5)for(let wx=x-3;wx<x+5;wx+=3)box(wx,y,-109.8,.95,1.4,.08,y%10<5?glass:yellow)}for(let x=-75;x<75;x+=12){box(x,8,-78,1.3,16,1.3,steel)}for(let i=0;i<10;i++)makeZombie((Math.random()-.5)*22,-95-Math.random()*34,i<3);camera.position.set(0,1.72,-69);yaw=0;setMessage('THE CITY IS STILL BREATHING');announce('Reach the hospital safe zone.');}
 else if(activeHint==='safe'){world.health=100;setMessage('SAFE ZONE · CONDITION RESTORED');$('#mission-title').textContent='SAFE FOR NOW';$('#mission-copy').textContent='Chapter complete · more of Ashford awaits.';$('#objective-text').innerHTML='Chapter 01 complete <b>✓</b>';announce('CHAPTER COMPLETE');}}

// Building access & street-level playable sequel space
function buildSurface(){scene.background=new THREE.Color('#263533');scene.fog=new THREE.FogExp2('#293735',.012);hemi.intensity=1.35;keyLight.intensity=1.65;keyLight.color.set('#e7d9bb');
 // boulevard blocks framing the explorable street
 box(0,-.48,-104,70,.9,110,mat('#333935'));for(let side of [-1,1]){let x=side*25;for(let j=0;j<4;j++){let z=-87-j*20,h=16+Math.random()*14,w=10+Math.random()*6;box(x,h/2,z,w,h,13,mat(['#414640','#363c38','#4b4b42'][j%3]));box(x,h,z,w+.3,.5,13.3,steel);for(let yy=3;yy<h-2;yy+=3.7)for(let xx=x-w/2+1.5;xx<x+w/2-1;xx+=2.7){let win=box(xx,yy,z-6.56,1.05,1.55,.08,Math.random()>.48?glass:mat('#9e855b'));if(Math.random()>.77)win.material=mat('#574b39')}}}
 // luminous wet roadway and puddle strips
 box(0,.03,-105,12,.12,105,mat('#202724',.24,.24));for(let i=0;i<35;i++){let puddle=box((Math.random()-.5)*11,.095,-60-Math.random()*92,.3+Math.random()*1.7,.012,.4+Math.random()*2,mat('#414c48',.14,.32));puddle.rotation.y=Math.random()*.3}
 // abandoned vehicles with glass, lamps, tires
 const carMat=[mat('#61584a'),mat('#3e4845'),mat('#755446')];for(let i=0;i<10;i++){let x=(i%2?1:-1)*(7+Math.random()*8),z=-64-Math.floor(i/2)*16;let g=new THREE.Group();g.position.set(x,0,z);scene.add(g);box(0,.7,0,2.1,1,4.2,carMat[i%3],g);box(0,1.35,-.2,1.85,.65,2.3,glass,g);box(0,1.7,-.2,2,.12,2.5,steel,g);for(let xx of [-.95,.95])for(let zz of [-1.3,1.3])cylinder(xx,.38,zz,.36,.36,.19,black,g).rotation.z=Math.PI/2;for(let xx of [-.7,.7])box(xx,.8,2.12,.27,.22,.07,yellow,g);if(i%3===0)g.rotation.y=.17}
 // street lamps and emergency-lit bus stop
 for(let x of [-9,9])for(let z=-58;z>-160;z-=24){cylinder(x,3.5,z,.11,.16,7,steel);box(x,7,z-1.1,1.2,.12,.22,ivory);let l=new THREE.PointLight(0xd6ba86,17,12,1.7);l.position.set(x,6.6,z-1);scene.add(l)}
 // the hospital safehouse with a readable façade and open approach
 box(-13,9,-145,18,18,18,mat('#70776b'));box(-13,18.1,-145,18.5,.6,18.5,ivory);box(-13,5,-135.8,3.2,5,.22,steel);box(-13,5,-135.65,2.7,4.5,.08,glass);box(-13,12,-135.7,8,.8,.1,mat('#263b35'));box(-13,12,-135.6,.18,.8,.1,red);labelPlane('ST. AGNES HOSPITAL',-17,12,-135.5);box(-8,1,-130,2,.2,8,yellow);
 // Safe-zone floodlight
 let safe=new THREE.PointLight(0xb7cda4,38,30,1.4);safe.position.set(-13,8,-130);scene.add(safe);
}
function update(dt){if(world.toastTimer>0){world.toastTimer-=dt;if(world.toastTimer<=0)$('#toast').classList.remove('show')};fireCooldown=Math.max(0,fireCooldown-dt);weaponRig.position.z=THREE.MathUtils.lerp(weaponRig.position.z,-.62,dt*13);let moving=false;
 if(world.started&&!world.paused&&!world.gameover&&!$('#inventory-modal').classList.contains('open')&&!$('#market-modal').classList.contains('open')){
  camera.rotation.order='YXZ';camera.rotation.y=yaw;camera.rotation.x=pitch;
  let fwd=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw)),right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw)),v=new THREE.Vector3();if(keys.KeyW||keys.ArrowUp)v.add(fwd);if(keys.KeyS||keys.ArrowDown)v.sub(fwd);if(keys.KeyD||keys.ArrowRight)v.add(right);if(keys.KeyA||keys.ArrowLeft)v.sub(right);
  if(v.lengthSq()){moving=true;v.normalize();let sprint=keys.ShiftLeft&&world.stamina>4;let speed=player.speed*(sprint?1.48:1);camera.position.addScaledVector(v,speed*dt);if(sprint)world.stamina=Math.max(0,world.stamina-18*dt)}else world.stamina=Math.min(100,world.stamina+10*dt);
  camera.position.x=THREE.MathUtils.clamp(camera.position.x,-10.3,10.3);if(world.scenePart==='station')camera.position.z=THREE.MathUtils.clamp(camera.position.z,-60,17);else{camera.position.x=THREE.MathUtils.clamp(camera.position.x,-34,34);camera.position.z=THREE.MathUtils.clamp(camera.position.z,-172,-67)}
  // Camera height bob and weapon sway
  walkPhase+=dt*(moving?11:2);camera.position.y=1.72+(moving?Math.sin(walkPhase)*.035:0);weaponRig.position.x=.31+(moving?Math.sin(walkPhase*.5)*.018:0);weaponRig.rotation.z=moving?Math.sin(walkPhase*.5)*.018:0;
  // Threats home in with diverse tempos, posture motion, and tangible attacks
  for(const z of world.zombies){if(z.dead)continue;let delta=camera.position.clone().sub(z.root.position);delta.y=0;let d=delta.length();z.phase+=dt*4.4;z.root.rotation.y=Math.atan2(delta.x,delta.z);z.root.position.y=Math.sin(z.phase)*.035;if(d>1.25){delta.normalize();z.root.position.addScaledVector(delta,z.speed*dt);z.limbs[0].rotation.x=Math.sin(z.phase)*.48;z.limbs[1].rotation.x=-Math.sin(z.phase)*.44;z.limbs[2].rotation.x=Math.sin(z.phase+Math.PI)*.7;z.limbs[3].rotation.x=-Math.sin(z.phase+Math.PI)*.7}else{z.attack-=dt;if(z.attack<=0){z.attack=1.3;world.health-=z.fast?13:8;tone(64,.16,'sawtooth',.13,34);setMessage(z.fast?'RUSHER ATTACKS':'BITTEN · MOVE');if(world.health<=0){world.health=0;world.gameover=true;world.paused=true;$('#death-copy').textContent=`You eliminated ${world.kills} infected and recovered ${world.supplies} supplies.`;$('#death-screen').classList.remove('hidden')}}}}
  // Context-sensitive prompt
  activeHint=null;let hint='';let nearest=3;
  for(const p of world.loot){if(!p.taken){let d=Math.hypot(camera.position.x-p.x,camera.position.z-p.z);if(d<nearest){nearest=d;activeHint='loot';hint=`E   SEARCH ${p.label}`}}}
  let md=Math.hypot(camera.position.x-9.5,camera.position.z+20);if(md<2.2){activeHint='market';hint='E   OPEN THE TRADER'}
  let ed=Math.hypot(camera.position.x,camera.position.z+63);if(world.scenePart==='station'&&ed<3){activeHint='exit';hint=world.supplies>=3?'E   FORCE THE EXIT':'E   EXIT JAMMED · FIND SUPPLIES'}
  if(world.scenePart==='surface'&&Math.hypot(camera.position.x+13,camera.position.z+130)<5){activeHint='safe';hint='E   ENTER THE SAFE ZONE'}
  let ih=$('#interact-hint');if(hint){ih.querySelector('span').textContent=hint.replace(/^E\s+/, '');ih.querySelector('kbd').textContent='E';ih.classList.add('show')}else ih.classList.remove('show');
  world.elapsed+=dt;if(world.elapsed>4){world.elapsed=0;let m=Math.floor(Math.random()*60);$('#clock').textContent=`02:${String(m).padStart(2,'0')} AM`}
 }
 // Rain falls through shaft entrance and fades deep underground
 let a=rain.geometry.attributes.position;for(let i=0;i<rainCount;i++){a.array[i*3+1]-=dt*11;if(a.array[i*3+1]<0){a.array[i*3+1]=16;a.array[i*3+2]=-65+Math.random()*85}}a.needsUpdate=true;
 let t=performance.now()*.001;for(let i=0;i<scene.children.length;i++){let o=scene.children[i];if(o.isPointLight&&o!==hemi&&o!==keyLight){if(o===emergency)o.intensity=22+Math.sin(t*7)*5+Math.sin(t*17)*2}}
 updateHud();renderer.render(scene,camera)
}
let prev=performance.now();function loop(now){requestAnimationFrame(loop);let dt=Math.min((now-prev)/1000,.05);prev=now;update(dt)}requestAnimationFrame(loop);
// Mobile joystick and touch look/fire controls
let moveTouch=null,moveOrigin=null,lookTouch=null;const pad=$('.pad-ring'),knob=$('#move-knob');function moveStart(e){e.preventDefault();moveTouch=e.changedTouches[0].identifier;let r=pad.getBoundingClientRect();moveOrigin={x:r.left+r.width/2,y:r.top+r.height/2};pad.setPointerCapture?.(e.pointerId)}function moveUpdate(e){if(moveTouch===null)return;let x=e.clientX-moveOrigin.x,y=e.clientY-moveOrigin.y,len=Math.hypot(x,y),max=39;if(len>max){x=x/len*max;y=y/len*max}knob.style.transform=`translate(calc(-50% + ${x}px),calc(-50% + ${y}px))`;keys.KeyW=y< -12;keys.KeyS=y>12;keys.KeyA=x< -12;keys.KeyD=x>12}function moveEnd(){moveTouch=null;keys.KeyW=keys.KeyS=keys.KeyA=keys.KeyD=false;knob.style.transform='translate(-50%,-50%)'}pad.addEventListener('pointerdown',moveStart);window.addEventListener('pointermove',moveUpdate);window.addEventListener('pointerup',moveEnd);
const look=$('#look-pad');let lp=null;look.addEventListener('pointerdown',e=>{lp={id:e.pointerId,x:e.clientX,y:e.clientY};look.setPointerCapture(e.pointerId)});look.addEventListener('pointermove',e=>{if(!lp||lp.id!==e.pointerId)return;yaw-=(e.clientX-lp.x)*.004;pitch=THREE.MathUtils.clamp(pitch-(e.clientY-lp.y)*.003,-1.18,1.18);lp.x=e.clientX;lp.y=e.clientY});look.addEventListener('pointerup',()=>lp=null);
$('#mobile-fire').addEventListener('pointerdown',e=>{e.preventDefault();if(!world.started)startGame();fire()});$('#mobile-use').addEventListener('pointerdown',e=>{e.preventDefault();interact()});$('#mobile-reload').addEventListener('pointerdown',e=>{e.preventDefault();reload()});
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7))});
renderInventory();updateHud();
function updateHud(){ $('#health-value').textContent=`${Math.max(0,Math.ceil(world.health))}%`;$('#health-bar').style.width=`${world.health}%`;$('#stamina-value').textContent=`${Math.ceil(world.stamina)}%`;$('#stamina-bar').style.width=`${world.stamina}%`;$('#ammo-current').textContent=String(world.ammo).padStart(2,'0');$('#ammo-reserve').textContent=String(world.reserve).padStart(3,'0');$('#kills').textContent=String(world.kills).padStart(2,'0');$('#scrap-count').textContent=world.scrap;$('#objective-text').innerHTML=world.supplies<3?`Scavenge supplies <b>${world.supplies} / 3</b>`:'Reach the street exit <b>→</b>';$('#mission-progress').style.width=`${Math.min(100,world.supplies/3*100)}%`;$('#distance').textContent=world.supplies<3?`${Math.max(0,3-world.supplies)} NEEDED`:'EXIT AHEAD'}
