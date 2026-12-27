import * as THREE from 'three';

const world = document.querySelector('#world');
const scene = new THREE.Scene();
scene.background = new THREE.Color('#edc7bd');
scene.fog = new THREE.FogExp2('#c9b8ac', 0.00165);
const camera = new THREE.PerspectiveCamera(48, innerWidth / innerHeight, 0.1, 1200);
camera.position.set(0, 7.3, 17);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
// Keep the scene responsive on mobile and software-rendered browsers; subtle material shading
// and the player's soft contact shadow provide enough depth without a costly full-scene shadow pass.
renderer.shadowMap.enabled = false;
world.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight('#fff0e7', '#677d68', 2.05));
const sun = new THREE.DirectionalLight('#fff0d6', 3.1);
sun.position.set(-90, 130, 100);
sun.castShadow = false;
scene.add(sun);

const mat = (color, roughness = 0.82, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...extra });
const asphaltMat = mat('#45464a', 0.95);
const shoulderMat = mat('#b19c8d', 1);
const groundMat = mat('#809374', 1);
const blossomMats = ['#e9a1ae', '#f2b4bb', '#db899e', '#f4c4c6'].map((c) => mat(c, 0.92));
const trunkMat = mat('#66544a');

function makeTexture(base, seed = 1, fleck = '#ffffff') {
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 256;
  const c = canvas.getContext('2d'); c.fillStyle = base; c.fillRect(0, 0, 256, 256);
  let n = seed;
  const rand = () => { n = (n * 1664525 + 1013904223) >>> 0; return n / 4294967296; };
  for (let i = 0; i < 2800; i++) {
    const alpha = rand() * 0.12;
    c.fillStyle = fleck; c.globalAlpha = alpha;
    const size = rand() * 2.3 + .3; c.fillRect(rand() * 256, rand() * 256, size, size);
  }
  c.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.anisotropy = 4;
  return tex;
}
asphaltMat.map = makeTexture('#4b4b50', 31, '#d6c6bd'); asphaltMat.map.repeat.set(2, 35); asphaltMat.needsUpdate = true;
shoulderMat.map = makeTexture('#aa9889', 26, '#5e594f'); shoulderMat.map.repeat.set(1, 30); shoulderMat.needsUpdate = true;
groundMat.map = makeTexture('#75886d', 41, '#d4c7a6'); groundMat.map.repeat.set(80, 80); groundMat.needsUpdate = true;

const ground = new THREE.Mesh(new THREE.PlaneGeometry(2000, 2000), groundMat);
ground.rotation.x = -Math.PI / 2; ground.position.set(0, -0.12, -300); ground.receiveShadow = true; scene.add(ground);

// A layered volcanic silhouette and a softly lit snow crown anchor the distant view.
function makeFuji() {
  const group = new THREE.Group();
  const segments = 96, levels = [{ y: -3, r: 104 }, { y: 30, r: 75 }, { y: 66, r: 38 }, { y: 109, r: 0.7 }];
  const positions = [], indices = [];
  for (const level of levels) for (let i = 0; i <= segments; i++) {
    const a = i / segments * Math.PI * 2;
    const waviness = level.r > 2 ? 1 + .014 * Math.sin(a * 7) + .008 * Math.cos(a * 13) : 1;
    positions.push(Math.cos(a) * level.r * waviness, level.y, Math.sin(a) * level.r * waviness);
  }
  for (let row = 0; row < levels.length - 1; row++) for (let i = 0; i < segments; i++) {
    const a = row * (segments + 1) + i, b = a + segments + 1;
    indices.push(a, b, a + 1, a + 1, b, b + 1);
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3)); geo.setIndex(indices); geo.computeVertexNormals();
  const mountain = new THREE.Mesh(geo, mat('#788b92', 1)); mountain.castShadow = true; mountain.receiveShadow = true; group.add(mountain);
  // Snow is a bright, irregular band that follows the mountain's upper ridgeline.
  const snowPos = [], snowIdx = [], peakY = 109;
  for (let i = 0; i <= segments; i++) {
    const a = i / segments * Math.PI * 2;
    const jag = Math.sin(a * 9 + .2) * 2.4 + Math.sin(a * 17) * 1.2;
    const r = 37 * (1 + .014 * Math.sin(a * 7) + .008 * Math.cos(a * 13));
    snowPos.push(Math.cos(a) * r, 64 + jag, Math.sin(a) * r);
    snowPos.push(0, peakY, 0);
  }
  for (let i = 0; i < segments; i++) { snowIdx.push(i * 2, i * 2 + 1, i * 2 + 2); snowIdx.push(i * 2 + 1, i * 2 + 3, i * 2 + 2); }
  const snowGeo = new THREE.BufferGeometry(); snowGeo.setAttribute('position', new THREE.Float32BufferAttribute(snowPos, 3)); snowGeo.setIndex(snowIdx); snowGeo.computeVertexNormals();
  const snow = new THREE.Mesh(snowGeo, mat('#f3e8db', 0.96)); snow.position.y = .3; group.add(snow);
  group.position.set(0, -4, -455); scene.add(group);
}
makeFuji();

// Soft distant ridges sit below Fuji to build a layered Japanese alpine horizon.
function ridge(color, x, z, width, height, seed) {
  const points = [], indices = [], count = 48;
  let v = seed; const random = () => { v = (v * 16807) % 2147483647; return v / 2147483647; };
  points.push(0, height, 0);
  for (let i = 0; i <= count; i++) {
    const t = i / count, xx = (t - .5) * width;
    points.push(xx, -2 + random() * height * .38, (random() - .5) * 13);
  }
  for (let i = 1; i <= count; i++) indices.push(0, i, i + 1);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3)); g.setIndex(indices); g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat(color, 1, { side: THREE.DoubleSide })); m.position.set(x, 0, z); scene.add(m);
}
ridge('#a29a95', 0, -425, 520, 47, 313); ridge('#8c998b', 0, -330, 700, 31, 123);

const pathX = (s) => 2.8 * Math.sin(s * .0024) + 1.25 * Math.sin(s * .0063 + .8);
const roadRows = 116, roadWidthSegments = 2, roadLength = 560;
const roadGeo = new THREE.BufferGeometry();
const roadPos = new Float32Array((roadRows + 1) * (roadWidthSegments + 1) * 3);
const roadUv = [], roadIdx = [];
for (let row = 0; row <= roadRows; row++) for (let col = 0; col <= roadWidthSegments; col++) roadUv.push(col / roadWidthSegments, row / roadRows * 35);
for (let row = 0; row < roadRows; row++) for (let col = 0; col < roadWidthSegments; col++) {
  const a = row * (roadWidthSegments + 1) + col, b = a + roadWidthSegments + 1;
  roadIdx.push(a, b, a + 1, a + 1, b, b + 1);
}
roadGeo.setAttribute('position', new THREE.BufferAttribute(roadPos, 3)); roadGeo.setAttribute('uv', new THREE.Float32BufferAttribute(roadUv, 2)); roadGeo.setIndex(roadIdx);
const road = new THREE.Mesh(roadGeo, asphaltMat); road.receiveShadow = true; road.castShadow = false; scene.add(road);

const dashGeo = new THREE.BoxGeometry(.12, .035, 3.2);
const dashMat = new THREE.MeshStandardMaterial({ color: '#f5e8d4', roughness: .8, emissive: '#5e5444', emissiveIntensity: .05 });
const dashes = [];
for (let i = 0; i < 76; i++) {
  for (const x of [-2.32, 2.32]) { const d = new THREE.Mesh(dashGeo, dashMat); d.receiveShadow = true; scene.add(d); dashes.push({ mesh: d, s: i * 8 + (x > 0 ? 4 : 0), x }); }
}
const edgeLines = [];
for (const side of [-1, 1]) {
  const line = new THREE.Mesh(new THREE.BoxGeometry(.11, .04, roadLength), new THREE.MeshStandardMaterial({ color: '#efe3d5', roughness: .8 }));
  scene.add(line); edgeLines.push({ mesh: line, side });
}

// Repeated trees are instanced for a dense canopy without a heavy scene graph.
const TREE_COUNT = 118, CLUSTERS = 5, LOOP = 1040;
const trees = [];
let randState = 91273;
const random = () => { randState = (randState * 1664525 + 1013904223) >>> 0; return randState / 4294967296; };
for (let i = 0; i < TREE_COUNT; i++) {
  const scale = .76 + random() * .75;
  trees.push({ s: -150 + i * (LOOP / TREE_COUNT), side: i % 2 ? 1 : -1, offset: 11.5 + random() * 12, scale, phase: random() * Math.PI * 2, color: Math.floor(random() * blossomMats.length) });
}
const trunkInstances = new THREE.InstancedMesh(new THREE.CylinderGeometry(.13, .22, 3.8, 7), trunkMat, TREE_COUNT);
trunkInstances.castShadow = true; trunkInstances.receiveShadow = true; scene.add(trunkInstances);
const crownInstances = blossomMats.map((material) => {
  const mesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), material, TREE_COUNT * CLUSTERS);
  mesh.castShadow = true; mesh.receiveShadow = true; scene.add(mesh); return mesh;
});
const dummy = new THREE.Object3D();
const treeClusterOffsets = [[0, 0, 0, 1], [-.72, -.05, .02, .72], [.68, .18, -.12, .75], [-.16, .43, .52, .66], [.23, -.15, -.62, .68]];
function updateTrees(progress) {
  const counts = crownInstances.map(() => 0);
  trees.forEach((tree, i) => {
    while (tree.s < progress - 50) tree.s += LOOP;
    const z = progress - tree.s;
    const x = pathX(tree.s) + tree.side * tree.offset;
    dummy.position.set(x, 1.82 * tree.scale, z); dummy.scale.set(tree.scale, tree.scale, tree.scale); dummy.updateMatrix(); trunkInstances.setMatrixAt(i, dummy.matrix);
    treeClusterOffsets.forEach(([ox, oy, oz, size], k) => {
      const mesh = crownInstances[tree.color], at = counts[tree.color]++;
      dummy.position.set(x + ox * tree.scale, (3.15 + oy) * tree.scale, z + oz * tree.scale);
      dummy.scale.set(size * tree.scale * 1.1, size * tree.scale * .82, size * tree.scale);
      dummy.rotation.set(0, tree.phase + k, (k % 2 ? .14 : -.14)); dummy.updateMatrix(); mesh.setMatrixAt(at, dummy.matrix);
    });
  });
  trunkInstances.instanceMatrix.needsUpdate = true;
  crownInstances.forEach((mesh, i) => { mesh.count = counts[i]; mesh.instanceMatrix.needsUpdate = true; });
}

function addCloud(x, y, z, scale) {
  const group = new THREE.Group();
  for (let i = 0; i < 5; i++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), mat('#f8e6dc', 1));
    puff.position.set((i - 2) * .8, Math.sin(i * 3) * .14, 0); puff.scale.set(1.05, .38 + (i % 2) * .12, .45); group.add(puff);
  }
  group.position.set(x, y, z); group.scale.setScalar(scale); scene.add(group);
}
addCloud(-78, 70, -390, 8); addCloud(80, 82, -435, 10); addCloud(-127, 48, -320, 5);

// Compact stylized roadster with glass, lamps and visible rolling tires.
function makeCar(color = '#e9d8c8', accent = '#c76375') {
  const car = new THREE.Group();
  const bodyMat = mat(color, .34, { metalness: .18 });
  const accentMat = mat(accent, .4, { metalness: .12 });
  const glassMat = new THREE.MeshStandardMaterial({ color: '#344b53', roughness: .2, metalness: .28, transparent: true, opacity: .88 });
  const rubber = mat('#222326', .94), hub = mat('#d5c9b6', .32, { metalness: .55 });
  function box(w, h, d, material, x, y, z, cast = true) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material); mesh.position.set(x, y, z); mesh.castShadow = cast; mesh.receiveShadow = true; car.add(mesh); return mesh;
  }
  box(1.74, .52, 3.75, bodyMat, 0, .66, 0);
  box(1.51, .42, 1.11, bodyMat, 0, .93, -.95);
  box(1.4, .59, 1.44, glassMat, 0, 1.23, .05);
  box(1.53, .13, 1.55, bodyMat, 0, 1.56, .05);
  box(1.52, .12, .38, accentMat, 0, .94, 1.87);
  box(1.35, .1, .34, accentMat, 0, .65, -1.65);
  box(.34, .15, .12, mat('#fff0ca', .35, { emissive: '#ffcb79', emissiveIntensity: 1.1 }), -.59, .77, -1.91);
  box(.34, .15, .12, mat('#fff0ca', .35, { emissive: '#ffcb79', emissiveIntensity: 1.1 }), .59, .77, -1.91);
  box(.38, .13, .12, mat('#ef7180', .35, { emissive: '#d52e42', emissiveIntensity: .65 }), -.58, .77, 1.91);
  box(.38, .13, .12, mat('#ef7180', .35, { emissive: '#d52e42', emissiveIntensity: .65 }), .58, .77, 1.91);
  const wheelGeo = new THREE.CylinderGeometry(.39, .39, .26, 18);
  for (const x of [-.89, .89]) for (const z of [-1.15, 1.17]) {
    const tire = new THREE.Mesh(wheelGeo, rubber); tire.rotation.z = Math.PI / 2; tire.position.set(x, .39, z); tire.castShadow = true; car.add(tire);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(.18, .18, .275, 12), hub); cap.rotation.z = Math.PI / 2; cap.position.set(x * 1.015, .39, z); car.add(cap);
  }
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(1.65, 20), new THREE.MeshBasicMaterial({ color: '#26323a', transparent: true, opacity: .22, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.scale.set(1, 1.4, 1); shadow.position.set(0, .04, .1); car.add(shadow);
  return car;
}
const player = makeCar('#f2e7d8', '#bd5d70'); player.position.set(0, 0, 7.6); scene.add(player);
const trafficPalette = [['#587a7a', '#e7aa7f'], ['#d6a858', '#6a454c'], ['#7d7e88', '#d2b58b'], ['#ece0cf', '#728783'], ['#956476', '#e3b47a']];
const traffic = [];
function spawnTraffic(s = progress + 110 + random() * 110) {
  const lane = [-4.25, 0, 4.25][Math.floor(random() * 3)];
  const colors = trafficPalette[Math.floor(random() * trafficPalette.length)];
  const mesh = makeCar(colors[0], colors[1]); mesh.scale.setScalar(.94); scene.add(mesh);
  traffic.push({ mesh, s, lane, wobble: random() * Math.PI * 2, speed: 48 + random() * 52, color: colors });
}

let progress = 0, speed = 0, steering = 0, started = false, ended = false, nextSpawn = 0;
let best = Number(localStorage.getItem('sakura-run-best') || 0);
let touchSteer = 0, accelerate = false;
const speedEl = document.querySelector('#speed-value'), distanceEl = document.querySelector('#distance-value');
const bestEl = document.querySelector('#best-value'), fillEl = document.querySelector('#speed-fill');
bestEl.textContent = best.toFixed(2);
const startScreen = document.querySelector('#start-screen'), endScreen = document.querySelector('#end-screen');
const startButton = document.querySelector('#start-button'), retryButton = document.querySelector('#retry-button');
const key = Object.create(null);
addEventListener('keydown', (event) => {
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(event.key)) event.preventDefault();
  key[event.key.toLowerCase()] = true;
  if (event.key === 'Enter' && !started) startGame();
});
addEventListener('keyup', (event) => { key[event.key.toLowerCase()] = false; });
function bindTouch(id, direction) {
  const button = document.querySelector(id);
  const down = (e) => { e.preventDefault(); touchSteer = direction; };
  const up = () => { if (touchSteer === direction) touchSteer = 0; };
  button.addEventListener('pointerdown', down); button.addEventListener('pointerup', up); button.addEventListener('pointercancel', up); button.addEventListener('pointerleave', up);
}
bindTouch('#steer-left', -1); bindTouch('#steer-right', 1);
function startGame() {
  progress = 0; speed = 58; steering = 0; nextSpawn = 35; ended = false; started = true;
  traffic.forEach((bot) => scene.remove(bot.mesh)); traffic.length = 0;
  startScreen.classList.add('hidden'); endScreen.classList.add('hidden');
}
startButton.addEventListener('click', startGame); retryButton.addEventListener('click', startGame);
function endGame() {
  ended = true; started = false; speed = 0;
  const km = progress / 1000;
  document.querySelector('#final-distance').textContent = `${km.toFixed(2)} km`;
  if (km > best) { best = km; localStorage.setItem('sakura-run-best', best); bestEl.textContent = best.toFixed(2); }
  setTimeout(() => endScreen.classList.remove('hidden'), 650);
}

let toastTimer;
function showToast() {
  const toast = document.querySelector('#toast'); toast.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('show'), 950);
}
let lastToast = 0;
function updateRoad() {
  const pos = roadGeo.attributes.position;
  for (let row = 0; row <= roadRows; row++) {
    const s = progress + 515 - row * (roadLength / roadRows);
    const z = progress - s, center = pathX(s);
    for (let col = 0; col <= roadWidthSegments; col++) {
      const x = (col - roadWidthSegments / 2) * 18;
      const at = (row * (roadWidthSegments + 1) + col) * 3;
      pos.array[at] = center + x; pos.array[at + 1] = .005; pos.array[at + 2] = z;
    }
  }
  pos.needsUpdate = true; roadGeo.computeVertexNormals();
  for (const { mesh, s, x } of dashes) {
    const ds = ((s - progress) % 608 + 608) % 608;
    const worldS = progress + ds;
    mesh.position.set(pathX(worldS) + x, .03, -ds);
  }
  for (const { mesh, side } of edgeLines) {
    const center = pathX(progress + 250);
    mesh.position.set(center + side * 7.1, .035, -250);
    mesh.rotation.y = -Math.atan((pathX(progress + 255) - pathX(progress + 245)) / 10);
  }
}

const clock = new THREE.Clock();
function frame() {
  requestAnimationFrame(frame);
  const dt = Math.min(clock.getDelta(), .045);
  if (started && !ended) {
    const steerIn = (key.arrowright || key.d ? 1 : 0) - (key.arrowleft || key.a ? 1 : 0) + touchSteer;
    steering += (steerIn - steering) * Math.min(1, dt * 5.2);
    const boosting = key.arrowup || key.w || accelerate;
    const braking = key.arrowdown || key.s;
    const targetSpeed = braking ? 55 : boosting ? 178 : 119;
    speed += (targetSpeed - speed) * Math.min(1, dt * (boosting ? 1.15 : 1.8));
    const dist = speed / 3.6 * dt;
    progress += dist;
    player.position.x = pathX(progress - 7.6) + steering * 5.5;
    player.rotation.y = -steering * .085 - (pathX(progress + 10) - pathX(progress - 10)) * .018;
    player.rotation.z = -steering * .045;
    camera.position.x += ((pathX(progress) + steering * 1.05) - camera.position.x) * Math.min(1, dt * 2.2);
    camera.position.y = 7.3 + Math.sin(progress * .007) * .08;
    camera.lookAt(camera.position.x * .58, 1.4, -82);
    if (progress > nextSpawn) { spawnTraffic(); nextSpawn += 29 + random() * 34; }
    for (let i = traffic.length - 1; i >= 0; i--) {
      const bot = traffic[i], dz = progress - bot.s;
      const z = -dz;
      bot.mesh.position.set(pathX(bot.s) + bot.lane, 0, z);
      bot.mesh.rotation.y = -(pathX(bot.s + 4) - pathX(bot.s - 4)) * .08;
      if (z > 13 && z < 22 && Math.abs(player.position.x - bot.mesh.position.x) > 2.2 && progress - bot.s > lastToast + 70) { lastToast = progress - bot.s; showToast(); }
      if (z > 4 && z < 11 && Math.abs(player.position.x - bot.mesh.position.x) < 2.35) { endGame(); }
      if (z > 40) { scene.remove(bot.mesh); traffic.splice(i, 1); }
    }
    const km = progress / 1000;
    speedEl.textContent = `${Math.round(speed).toString().padStart(3, '0')}`;
    distanceEl.textContent = km.toFixed(2);
    document.querySelector('#gear-value').textContent = speed < 1 ? 'N' : speed < 85 ? '2' : speed < 130 ? '3' : '4';
    fillEl.style.width = `${Math.min(100, speed / 1.9)}%`;
  }
  updateRoad(); updateTrees(progress);
  renderer.render(scene, camera);
}
frame();
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight); renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
});

// Pointer/touch screen can also accelerate by holding the sky; steering buttons remain independent.
world.addEventListener('pointerdown', () => { if (started) accelerate = true; });
addEventListener('pointerup', () => { accelerate = false; });
document.querySelector('#sound-toggle').addEventListener('click', (event) => {
  const button = event.currentTarget; const label = button.querySelector('.sound-label');
  const on = button.dataset.on !== 'true'; button.dataset.on = String(on); label.textContent = on ? 'SOUND ON' : 'SOUND OFF';
});
