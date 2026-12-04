import * as THREE from 'three';

// SUNSET CITY — compact, mobile-first open-world sandbox.
const $ = (id) => document.getElementById(id);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bb9c8);
scene.fog = new THREE.Fog(0x9bb9c8, 105, 330);
const camera = new THREE.PerspectiveCamera(65, innerWidth / innerHeight, .1, 600);
const renderer = new THREE.WebGLRenderer({ antialias: innerWidth > 700, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
$('game').appendChild(renderer.domElement);

const hemi = new THREE.HemisphereLight(0xd8eaff, 0x566044, 1.65); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffe0b3, 3.0); sun.position.set(-65, 100, 55); sun.castShadow = true; sun.shadow.mapSize.set(1024,1024); sun.shadow.camera.left=-115; sun.shadow.camera.right=115; sun.shadow.camera.top=115; sun.shadow.camera.bottom=-115; sun.shadow.bias=-.0002; scene.add(sun);
const mat = (color, roughness=.85, metalness=0) => new THREE.MeshStandardMaterial({color,roughness,metalness});
const mats = {road:mat(0x30383d),side:mat(0x9b9c96),line:mat(0xe9dfbd),grass:mat(0x52744b),trunk:mat(0x594333),leaf:mat(0x477b53),glass:new THREE.MeshPhysicalMaterial({color:0x8eb8c5,roughness:.16,metalness:.25,transparent:true,opacity:.72}),rubber:mat(0x17191b),rim:mat(0xb8c2c8,.35,.8),white:mat(0xe8e4d9),black:mat(0x15191c),gold:mat(0xd4a24c,.28,.7)};
const ground = new THREE.Mesh(new THREE.PlaneGeometry(500,500), mats.grass); ground.rotation.x=-Math.PI/2; ground.receiveShadow=true; scene.add(ground);
const city = new THREE.Group(); scene.add(city);
const colliders=[]; const shopSpots=[]; const roadLines=[]; const foliage=[];
const block=34, road=12, grid=7, extent=(block+road)*grid/2;
function box(parent,w,h,d,material,x,y,z,shadow=true){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=shadow;m.receiveShadow=true;parent.add(m);return m;}
function addTree(x,z,scale=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(scale);const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.22,.34,3.2,7),mats.trunk);trunk.position.y=1.6;trunk.castShadow=true;g.add(trunk);for(let i=0;i<4;i++){const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(1.35-i*.08,1),new THREE.MeshStandardMaterial({color:[0x386d4a,0x4e8050,0x5a8955][i%3],roughness:.95}));crown.position.set((Math.random()-.5)*.7,3.2+i*.48,(Math.random()-.5)*.7);crown.scale.set(1,1.05,.95);crown.castShadow=true;g.add(crown);foliage.push({mesh:crown,phase:Math.random()*Math.PI*2,base:crown.rotation.z});}city.add(g);}
function createCity(){
  // Road grid
  for(let i=-grid;i<=grid;i++){
    const p=i*(block+road);
    const r1=new THREE.Mesh(new THREE.PlaneGeometry(road,extent*2+road),mats.road);r1.rotation.x=-Math.PI/2;r1.position.set(p,.015,0);r1.receiveShadow=true;city.add(r1);
    const r2=new THREE.Mesh(new THREE.PlaneGeometry(extent*2+road,road),mats.road);r2.rotation.x=-Math.PI/2;r2.position.set(0,.016,p);r2.receiveShadow=true;city.add(r2);
    for(let j=-grid;j<grid;j++){const q=(j+.5)*(block+road);box(city,.16,.025,4,mats.line,p,.035,q);box(city,4,.025,.16,mats.line,q,.036,p);}
  }
  for(let ix=-grid;ix<grid;ix++)for(let iz=-grid;iz<grid;iz++){
    const cx=(ix+.5)*(block+road),cz=(iz+.5)*(block+road);
    // sidewalk pads
    const pad=new THREE.Mesh(new THREE.PlaneGeometry(block,block),mats.side);pad.rotation.x=-Math.PI/2;pad.position.set(cx,.025,cz);pad.receiveShadow=true;city.add(pad);
    const roll=Math.random();
    if(roll<.18){ // park
      const lawn=new THREE.Mesh(new THREE.PlaneGeometry(block-3,block-3),mats.grass);lawn.rotation.x=-Math.PI/2;lawn.position.set(cx,.045,cz);city.add(lawn);
      for(let t=0;t<9;t++)addTree(cx+(Math.random()-.5)*25,cz+(Math.random()-.5)*25,.65+Math.random()*.45);
      for(let b=0;b<2;b++)box(city,4,.65,.6,mats.trunk,cx+(b-0.5)*9,.65,cz+5);
    } else {
      const w=10+Math.random()*9,d=10+Math.random()*9,h=8+Math.random()*34;
      const colors=[0xb8a99a,0x8e9da5,0xc7bfae,0x777f88,0xc6a98a,0x89978f];
      const buildingMat=mat(colors[Math.floor(Math.random()*colors.length)],.78,.05);
      const b=box(city,w,h,d,buildingMat,cx,.06+h/2,cz);colliders.push({x:cx,z:cz,w,d});
      // roof parapet and windows
      box(city,w+.3,.5,d+.3,mat(0x4d555a),cx,h+.3,cz,false);
      const winMat=new THREE.MeshStandardMaterial({color:0x243d4a,metalness:.35,roughness:.22,emissive:0x142c38,emissiveIntensity:.18});
      for(let yy=3;yy<h-1;yy+=3.1)for(let xx=-w/2+1.5;xx<w/2-1;xx+=2.8){box(city,1.25,1.55,.08,winMat,cx+xx,yy,cz+d/2+.06,false);box(city,1.25,1.55,.08,winMat,cx+xx,yy,cz-d/2-.06,false);}
      // occasional street-level shops
      if(Math.random()<.48){const shop={x:cx,z:cz+d/2+2.5,used:false};shopSpots.push(shop);box(city,Math.min(w-1,8),2.8,.18,mat(0x243c48),cx,1.55,cz+d/2+.16,false);box(city,Math.min(w-1,8),.65,.22,mat([0xd16c3f,0x347d77,0xc29a48][Math.floor(Math.random()*3)]),cx,3.35,cz+d/2+.3,false);}
      if(Math.random()<.35){addTree(cx-w/2-2,cz+d/2+4,.75);addTree(cx+w/2+2,cz+d/2+4,.7);}
    }
  }
  // street lamps
  const lampMat=mat(0x343a3c,.6,.5), bulbMat=new THREE.MeshBasicMaterial({color:0xffd69a});
  for(let i=-grid;i<=grid;i++)for(let j=-grid;j<=grid;j++){const x=i*(block+road)+road/2+1,z=j*(block+road)+road/2+1;box(city,.16,5,.16,lampMat,x,2.5,z);box(city,1.2,.13,.35,lampMat,x+.48,5,z);const bulb=box(city,.7,.08,.25,bulbMat,x+.48,4.9,z,false);}
}
createCity();

// Player and third-person camera
const player=new THREE.Group();scene.add(player);player.position.set(0,0,0);
const bodyMat=mat(0x315b79,.55), skin=mat(0xc88d68), pants=mat(0x242c36), shoe=mat(0x16191b);
const torso=box(player,.8,1.05,.42,bodyMat,0,1.55,0);const head=new THREE.Mesh(new THREE.SphereGeometry(.28,12,10),skin);head.position.y=2.25;head.castShadow=true;player.add(head);
const legs=[];for(const x of [-.22,.22]){const leg=box(player,.24,.72,.28,pants,x,.68,0);const foot=box(player,.25,.16,.42,shoe,x,.18,.08);legs.push(leg);}
const arms=[];for(const x of [-.52,.52]){const arm=box(player,.2,.78,.22,bodyMat,x,1.55,0);arms.push(arm);}
const playerState={heading:0,velocity:new THREE.Vector3(),health:100,money:500,inventory:{snack:0,medkit:0},inCar:null,wanted:0,lastCrime:0};

// Car construction: original generic road-car silhouettes, no brand logos.
const cars=[], traffic=[], police=[];
function makeWheel(parent,x,z,r=.42){const g=new THREE.Group();g.position.set(x,r,z);const tire=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.3,16),mats.rubber);tire.rotation.z=Math.PI/2;tire.castShadow=true;g.add(tire);const rim=new THREE.Mesh(new THREE.CylinderGeometry(r*.62,r*.62,.315,12),mats.rim);rim.rotation.z=Math.PI/2;g.add(rim);const hub=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.33,12),mats.black);hub.rotation.z=Math.PI/2;g.add(hub);for(let i=0;i<6;i++){const a=i*Math.PI/3;const spoke=box(g,.055,.055,r*.92,mats.rim,0,Math.cos(a)*r*.3,Math.sin(a)*r*.3,false);spoke.rotation.x=a;}parent.add(g);return g;}
function makeCar(color=0x567b9a,isCop=false){const root=new THREE.Group();const paint=new THREE.MeshPhysicalMaterial({color:isCop?0xe5e5dc:color,metalness:.62,roughness:.28,clearcoat:.85,clearcoatRoughness:.18});const dark=mat(0x151a1d,.6,.2);const glass=new THREE.MeshPhysicalMaterial({color:0x6c99a9,metalness:.35,roughness:.16,transparent:true,opacity:.78});
  box(root,2.05,.65,4.35,paint,0,.82,0);box(root,1.85,.28,3.8,dark,0,.48,0);box(root,1.75,.68,2.2,paint,0,1.38,-.12);
  const cabin=box(root,1.58,.72,1.95,glass,0,1.85,-.12,false);cabin.material=glass;
  box(root,1.68,.12,1.95,paint,0,2.22,-.12,false);
  // bumpers, grille, lamps
  box(root,1.95,.22,.18,dark,0,.67,2.2);box(root,1.95,.22,.18,dark,0,.67,-2.2);box(root,.85,.3,.05,dark,0,.88,2.28,false);
  const lamp=new THREE.MeshBasicMaterial({color:0xfff0c5});for(const x of [-.72,.72])box(root,.38,.2,.06,lamp,x,1.02,2.2,false);
  const tail=new THREE.MeshBasicMaterial({color:0xd72f27});for(const x of [-.72,.72])box(root,.42,.22,.06,tail,x,1.02,-2.2,false);
  const wheels=[];for(const x of [-1.05,1.05])for(const z of [-1.42,1.42])wheels.push(makeWheel(root,x,z));
  if(isCop){box(root,1.2,.12,.35,mat(0x22272b),0,2.32,0,false);box(root,.48,.16,.18,new THREE.MeshBasicMaterial({color:0x287bff}),-.34,2.42,0,false);box(root,.48,.16,.18,new THREE.MeshBasicMaterial({color:0xff3030}),.34,2.42,0,false);}
  root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});scene.add(root);
  const car={mesh:root,wheels,heading:0,speed:0,maxSpeed:isCop?27:24,accel:18,steer:0,isCop,ai:false,health:100};cars.push(car);return car;
}
function placeCar(car,x,z,heading=0){car.mesh.position.set(x,0,z);car.heading=heading;car.mesh.rotation.y=heading;}
const palette=[0x456b8b,0x9c4e42,0x2f776c,0xb5a35b,0x373d48,0xd5d2c9,0x8a5e9b,0x315c91];
for(let i=0;i<22;i++){const c=makeCar(palette[i%palette.length]);const axis=Math.random()<.5;const lane=(Math.random()-.5)*4;const p=(Math.random()-.5)*extent*1.7;placeCar(c,axis?lane:p,axis?p:lane,axis?0:Math.PI/2);c.ai=true;c.routeAxis=axis?'z':'x';c.routeDir=Math.random()<.5?1:-1;c.mesh.position.y=0;traffic.push(c);}
const playerCar=makeCar(0x245c82);placeCar(playerCar,5,2,Math.PI);playerCar.ai=false;

// Pedestrians with lightweight reactions and simple walk/idle states.
const peds=[];
function makePed(x,z){const g=new THREE.Group();const coat=mat([0x9b5142,0x375b75,0x6b7752,0x8b7a9c,0xc0a16c][Math.floor(Math.random()*5)]);const skinM=mat(0xb77f60);box(g,.48,.7,.3,coat,0,1.12,0);const h=new THREE.Mesh(new THREE.SphereGeometry(.2,10,8),skinM);h.position.y=1.62;g.add(h);const l1=box(g,.16,.62,.18,mats.black,-.12,.45,0),l2=box(g,.16,.62,.18,mats.black,.12,.45,0);scene.add(g);g.position.set(x,0,z);peds.push({mesh:g,legs:[l1,l2],heading:Math.random()*Math.PI*2,speed:.7+Math.random()*.45,state:'walk',timer:Math.random()*5});}
for(let i=0;i<55;i++){const x=(Math.random()-.5)*extent*1.8,z=(Math.random()-.5)*extent*1.8;makePed(x,z);}

// Pickups, shop/customer simulation and world interactions.
const pickups=[];function addPickup(x,z,type){const color=type==='cash'?0x47d99a:0xe45e55;const m=new THREE.Mesh(new THREE.OctahedronGeometry(.55),new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.22,metalness:.2,roughness:.3}));m.position.set(x,.9,z);scene.add(m);pickups.push({mesh:m,type});}
for(let i=0;i<18;i++)addPickup((Math.random()-.5)*extent*1.5,(Math.random()-.5)*extent*1.5,Math.random()<.65?'cash':'medkit');
const customers=[];for(const s of shopSpots){if(Math.random()<.7){const g=new THREE.Group();const cm=mat([0x9b5142,0x375b75,0x6b7752,0x8b7a9c][Math.floor(Math.random()*4)]);box(g,.42,.68,.28,cm,0,1,0);const ch=new THREE.Mesh(new THREE.SphereGeometry(.18,9,8),skin);ch.position.y=1.48;g.add(ch);scene.add(g);g.position.set(s.x+(Math.random()-.5)*4,0,s.z+5);customers.push({mesh:g,shop:s,state:'approach',timer:1+Math.random()*2,phase:Math.random()*6});}}

// Input state and touch UI
const keys={},touch={x:0,y:0,gas:false,brake:false,jump:false,handbrake:false,sprint:false,interact:false};
addEventListener('keydown',e=>{keys[e.code]=true;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();if(e.code==='KeyE')interact();if(e.code==='KeyF')shopInteract();if(e.code==='KeyR')resetPlayer();});
addEventListener('keyup',e=>keys[e.code]=false);
const stick=$('stick-zone'),knob=$('stick-knob');let stickId=null;
stick.addEventListener('pointerdown',e=>{stickId=e.pointerId;stick.setPointerCapture(stickId);moveStick(e);});stick.addEventListener('pointermove',e=>{if(e.pointerId===stickId)moveStick(e);});function moveStick(e){const r=$('stick-base').getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,dx=e.clientX-cx,dy=e.clientY-cy,max=r.width*.34,len=Math.hypot(dx,dy)||1;const x=dx/Math.max(len,max),y=dy/Math.max(len,max),d=Math.min(len,max);touch.x=x*d/max;touch.y=y*d/max;knob.style.left=`calc(50% + ${touch.x*34}px)`;knob.style.top=`calc(50% + ${touch.y*34}px)`;}
function releaseStick(){stickId=null;touch.x=touch.y=0;knob.style.left='50%';knob.style.top='50%';}stick.addEventListener('pointerup',releaseStick);stick.addEventListener('pointercancel',releaseStick);stick.addEventListener('lostpointercapture',releaseStick);
document.querySelectorAll('[data-control]').forEach(btn=>{const k=btn.dataset.control;const down=e=>{e.preventDefault();touch[k]=true;btn.classList.add('pressed');if(k==='interact')interact();};const up=e=>{e.preventDefault();touch[k]=false;btn.classList.remove('pressed');};btn.addEventListener('pointerdown',down);btn.addEventListener('pointerup',up);btn.addEventListener('pointercancel',up);btn.addEventListener('lostpointercapture',up);});

function toast(msg){const el=$('toast');el.textContent=msg;el.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove('show'),1900);}
function updateHud(){$('money').textContent=`$ ${playerState.money}`;$('health').textContent=`♥ ${Math.max(0,Math.round(playerState.health))}`;$('wanted').textContent='★'.repeat(playerState.wanted)+'☆'.repeat(5-playerState.wanted);}
function nearestCar(){let best=null,dist=5;for(const c of cars){if(c===playerState.inCar)continue;const d=c.mesh.position.distanceTo(player.position);if(d<dist){dist=d;best=c;}}return best;}
function interact(){if(playerState.inCar){const c=playerState.inCar;playerState.inCar=null;player.visible=true;player.position.copy(c.mesh.position);player.position.x+=Math.sin(c.heading)*2.8;player.position.z+=Math.cos(c.heading)*2.8;playerState.heading=c.heading;toast('Exited vehicle');return;}const c=nearestCar();if(c){playerState.inCar=c;player.visible=false;c.speed=0;toast('Vehicle entered · drive with joystick or WASD');return;}shopInteract();}
function shopInteract(){let best=null,d=7;for(const s of shopSpots){const dd=Math.hypot(player.position.x-s.x,player.position.z-s.z);if(dd<d){d=dd;best=s;}}if(!best){toast('No shop nearby');return;}if(playerState.money>=35){playerState.money-=35;playerState.health=Math.min(100,playerState.health+30);playerState.inventory.snack++;toast('Bought a snack · +30 health · $35');}else toast('Not enough cash · need $35');updateHud();}
function resetPlayer(){if(playerState.inCar){playerState.inCar.speed=0;playerState.inCar=null;}player.visible=true;player.position.set(0,0,0);playerState.velocity.set(0,0,0);playerState.heading=0;toast('Returned to city centre');}
function crime(){playerState.wanted=Math.min(5,playerState.wanted+1);playerState.lastCrime=performance.now()/1000;updateHud();}

// Police spawn and pursuit
let policeTimer=0;
function spawnPolice(){if(police.length>=playerState.wanted*2||playerState.wanted===0)return;const target=playerState.inCar?playerState.inCar.mesh.position:player.position;const angle=Math.random()*Math.PI*2;const c=makeCar(0,true);placeCar(c,target.x+Math.cos(angle)*45,target.z+Math.sin(angle)*45,Math.atan2(target.x-c.mesh.position.x,target.z-c.mesh.position.z));c.ai=true;c.isPolice=true;police.push(c);}

// Collision helpers
function collideBuildings(pos,radius=1){for(const b of colliders){const dx=Math.max(Math.abs(pos.x-b.x)-b.w/2,0),dz=Math.max(Math.abs(pos.z-b.z)-b.d/2,0);if(dx*dx+dz*dz<radius*radius)return true;}return false;}
function updatePlayer(dt){const moving=playerState.inCar?playerState.inCar.mesh:player;const forward=-(keys.KeyS||keys.ArrowDown?1:0)+(keys.KeyW||keys.ArrowUp?1:0)-touch.y;const side=-(keys.KeyA||keys.ArrowLeft?1:0)+(keys.KeyD||keys.ArrowRight?1:0)+touch.x;
 if(playerState.inCar){const c=playerState.inCar;const gas=(keys.KeyW||keys.ArrowUp||touch.gas)?1:0,brake=(keys.KeyS||keys.ArrowDown||touch.brake)?1:0,steer=THREE.MathUtils.clamp(side,-1,1);c.speed+=gas*c.accel*dt-brake*c.accel*1.5*dt;if(!gas&&!brake)c.speed*=Math.pow(.985,dt*60);c.speed=THREE.MathUtils.clamp(c.speed,-9,c.maxSpeed);c.heading+=steer*(.65+Math.abs(c.speed)*.035)*dt*Math.sign(c.speed||1);if(keys.Space||touch.handbrake)c.speed*=Math.pow(.94,dt*60);const nx=c.mesh.position.x+Math.sin(c.heading)*c.speed*dt,nz=c.mesh.position.z+Math.cos(c.heading)*c.speed*dt;const test=new THREE.Vector3(nx,0,nz);if(!collideBuildings(test,1.7)){c.mesh.position.set(nx,0,nz);}else{c.speed*=-.22;if(Math.abs(c.speed)>8){playerState.health=Math.max(0,playerState.health-3);crime();}}c.mesh.rotation.y=c.heading;c.wheels.forEach(w=>w.rotation.x+=c.speed*dt*2.2);if(Math.abs(c.speed)>17&&Math.random()<dt*.12)crime();
 }else{const run=(keys.ShiftLeft||touch.sprint)?1.65:1;const speed=4.5*run;const mag=Math.hypot(forward,side);if(mag>.08){const angle=Math.atan2(side,forward);const desired=playerState.heading+angle;playerState.heading=THREE.MathUtils.lerp(playerState.heading,desired,Math.min(1,dt*9));const nx=player.position.x+Math.sin(desired)*speed*dt,nz=player.position.z+Math.cos(desired)*speed*dt;if(!collideBuildings(new THREE.Vector3(nx,0,nz),.65))player.position.set(nx,0,nz);legs[0].rotation.x=Math.sin(performance.now()*.012)*.55;legs[1].rotation.x=-legs[0].rotation.x;}else{legs.forEach(l=>l.rotation.x=0);}player.rotation.y=playerState.heading;if(keys.Space||touch.jump)player.position.y=Math.min(.55,player.position.y+dt*3);else player.position.y=Math.max(0,player.position.y-dt*3);}
}
function updateTraffic(dt){for(const c of traffic){const p=c.mesh.position;if(c.routeAxis==='z'){p.z+=c.routeDir*dt*8;if(Math.abs(p.z)>extent*1.65)c.routeDir*=-1;}else{p.x+=c.routeDir*dt*8;if(Math.abs(p.x)>extent*1.65)c.routeDir*=-1;}c.heading=c.routeAxis==='z'?(c.routeDir>0?0:Math.PI):(c.routeDir>0?Math.PI/2:-Math.PI/2);c.mesh.rotation.y=c.heading;c.wheels.forEach(w=>w.rotation.x+=dt*2.5);}}
function updatePeds(dt){const target=playerState.inCar?playerState.inCar.mesh.position:player.position;for(const p of peds){const m=p.mesh,dx=m.position.x-target.x,dz=m.position.z-target.z,dist=Math.hypot(dx,dz);p.timer-=dt;if(dist<9){p.state='flee';p.heading=Math.atan2(dx,dz);p.speed=3.2;}else if(p.timer<0){p.state=Math.random()<.25?'idle':'walk';p.timer=2+Math.random()*5;p.heading+= (Math.random()-.5)*1.7;p.speed=p.state==='idle'?0:.75;}if(p.state!=='idle'){const nx=m.position.x+Math.sin(p.heading)*p.speed*dt,nz=m.position.z+Math.cos(p.heading)*p.speed*dt;if(!collideBuildings(new THREE.Vector3(nx,0,nz),.4)){m.position.x=nx;m.position.z=nz;}else p.heading+=Math.PI*.7;}m.rotation.y=p.heading;p.legs[0].rotation.x=Math.sin(performance.now()*.008+p.timer)*.45;p.legs[1].rotation.x=-p.legs[0].rotation.x;}}
function updatePolice(dt){policeTimer-=dt;if(policeTimer<=0){spawnPolice();policeTimer=3;}const target=playerState.inCar?playerState.inCar.mesh.position:player.position;for(let i=police.length-1;i>=0;i--){const c=police[i],p=c.mesh.position,dx=target.x-p.x,dz=target.z-p.z,d=Math.hypot(dx,dz);if(d>180||playerState.wanted===0){scene.remove(c.mesh);cars.splice(cars.indexOf(c),1);police.splice(i,1);continue;}c.heading=Math.atan2(dx,dz);c.speed=THREE.MathUtils.lerp(c.speed,Math.min(23,d*.8),dt*1.5);p.x+=Math.sin(c.heading)*c.speed*dt;p.z+=Math.cos(c.heading)*c.speed*dt;c.mesh.rotation.y=c.heading;c.wheels.forEach(w=>w.rotation.x+=c.speed*dt*2);if(d<4&&performance.now()/1000-playerState.lastCrime>4){playerState.health=Math.max(0,playerState.health-7*dt);if(playerState.health<=0){playerState.wanted=0;resetPlayer();playerState.health=55;toast('Busted · recovered at city centre');}}}}
function updatePickups(dt){for(let i=pickups.length-1;i>=0;i--){const p=pickups[i];p.mesh.rotation.y+=dt*1.6;p.mesh.position.y=.9+Math.sin(performance.now()*.002+i)*.18;const pos=playerState.inCar?playerState.inCar.mesh.position:player.position;if(p.mesh.position.distanceTo(pos)<2.4){if(p.type==='cash'){playerState.money+=50;toast('Cash collected · +$50');}else{playerState.health=Math.min(100,playerState.health+25);toast('First-aid collected · +25 health');}scene.remove(p.mesh);pickups.splice(i,1);updateHud();}}}
function updateShops(dt){for(const c of customers){c.timer-=dt;const door=new THREE.Vector3(c.shop.x,0,c.shop.z-1.8);if(c.state==='approach'){c.mesh.position.lerp(door,Math.min(1,dt*.8));if(c.timer<=0){c.state='browse';c.timer=2+Math.random()*3;}}else if(c.state==='browse'){if(c.timer<=0){c.state='buy';c.timer=1.2;}}else if(c.state==='buy'){if(c.timer<=0){c.state='leave';c.timer=3;}}else if(c.state==='leave'){const away=new THREE.Vector3(c.shop.x+7*Math.sin(c.phase),0,c.shop.z+7*Math.cos(c.phase));c.mesh.position.lerp(away,Math.min(1,dt*.55));if(c.timer<=0){c.state='approach';c.timer=2+Math.random()*4;c.mesh.position.set(c.shop.x+Math.sin(c.phase)*7,0,c.shop.z+Math.cos(c.phase)*7);}}c.mesh.rotation.y=Math.atan2(c.shop.x-c.mesh.position.x,c.shop.z-c.mesh.position.z);}}
function updateHint(){const pos=playerState.inCar?playerState.inCar.mesh.position:player.position;let msg='';if(!playerState.inCar&&nearestCar())msg='E · ENTER VEHICLE';else if(!playerState.inCar&&shopSpots.some(s=>Math.hypot(pos.x-s.x,pos.z-s.z)<7))msg='E / F · SHOP · Snack $35';else if(playerState.inCar)msg='E · EXIT VEHICLE';$('hint').textContent=msg;$('hint').style.display=msg?'block':'none';}
function updateCamera(dt){const target=playerState.inCar?playerState.inCar.mesh.position:player.position;const heading=playerState.inCar?playerState.inCar.heading:playerState.heading;const distance=playerState.inCar?10:7.5,height=playerState.inCar?5.2:4.2;const desired=new THREE.Vector3(target.x-Math.sin(heading)*distance,target.y+height,target.z-Math.cos(heading)*distance);camera.position.lerp(desired,1-Math.pow(.001,dt));camera.lookAt(target.x,target.y+1.3,target.z);}
function drawMinimap(){const c=$('minimap'),ctx=c.getContext('2d'),w=c.width;ctx.clearRect(0,0,w,w);ctx.fillStyle='#172630';ctx.fillRect(0,0,w,w);const scale=w/(extent*2.3),pos=playerState.inCar?playerState.inCar.mesh.position:player.position;ctx.strokeStyle='#707a7e';ctx.lineWidth=road*scale;for(let i=-grid;i<=grid;i++){let p=w/2+i*(block+road)*scale;ctx.beginPath();ctx.moveTo(p,0);ctx.lineTo(p,w);ctx.stroke();ctx.beginPath();ctx.moveTo(0,p);ctx.lineTo(w,p);ctx.stroke();}ctx.fillStyle='#ffcf87';for(const s of shopSpots){const x=w/2+(s.x-pos.x)*scale,y=w/2+(s.z-pos.z)*scale;ctx.fillRect(x-2,y-2,4,4);}ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(w/2,w/2,4,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(w/2,w/2);ctx.lineTo(w/2+Math.sin(playerState.heading)*12,w/2+Math.cos(playerState.heading)*12);ctx.stroke();}

let last=performance.now(),fpsTick=0;function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-last)/1000,.04);last=now;updatePlayer(dt);updateTraffic(dt);updatePeds(dt);updatePolice(dt);updatePickups(dt);updateShops(dt);for(const f of foliage){f.mesh.rotation.z=Math.sin(now*.00045+f.phase)*.035;f.mesh.rotation.x=Math.cos(now*.00035+f.phase)*.025;}updateHint();updateCamera(dt);drawMinimap();sun.position.x=-65+Math.sin(now*.00004)*15;renderer.render(scene,camera);fpsTick+=dt;if(fpsTick>1){fpsTick=0;}}
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));}addEventListener('resize',resize);addEventListener('orientationchange',resize);
updateHud();camera.position.set(-7,5,-8);camera.lookAt(0,1,0);requestAnimationFrame(animate);
setTimeout(()=>{$('loading').style.opacity='0';setTimeout(()=>$('loading').remove(),750);toast('Welcome to SUNSET CITY');},700);
