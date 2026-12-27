import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const canvas = document.getElementById('scene3d');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.6));
renderer.setSize(innerWidth, innerHeight, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#bf8d7b');
scene.fog = new THREE.Fog('#b88a79', 115, 470);
const camera = new THREE.PerspectiveCamera(61, innerWidth / innerHeight, 0.1, 900);
camera.position.set(0, 5, 11);
const hemi = new THREE.HemisphereLight('#d8e6e8', '#272820', 2.05);
scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffe3bd', 3.2);
sun.position.set(-45, 70, -35);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.camera.left = -38; sun.shadow.camera.right = 38;
sun.shadow.camera.top = 48; sun.shadow.camera.bottom = -32;
sun.shadow.bias = -0.00025;
scene.add(sun);

const mat = (color, roughness = 0.8, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
const groundMat = mat('#3d4942');
const ground = new THREE.Mesh(new THREE.PlaneGeometry(2400, 1600), groundMat);
ground.rotation.x = -Math.PI / 2; ground.position.set(0, -0.28, -360); ground.receiveShadow = true; scene.add(ground);

function ridge(points, color, z, depth) {
  const vertices = [0, -0.15, z];
  for (const [x, y] of points) vertices.push(x, y, z);
  vertices.push(0, -0.15, z);
  const indices = [];
  for (let i = 1; i < points.length; i++) indices.push(0, i, i + 1);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3)); geo.setIndex(indices); geo.computeVertexNormals();
  const mountain = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 1, side: THREE.DoubleSide }));
  mountain.position.z = 0; mountain.castShadow = true; scene.add(mountain);
  const back = new THREE.Mesh(new THREE.ConeGeometry(depth, depth * 1.2, 7), mat(color));
  back.position.set(points[Math.floor(points.length / 2)][0], depth * .38, z - depth * .22); back.scale.x = 2.7; scene.add(back);
}
ridge([[-210, 14], [-175, 27], [-140, 16], [-103, 37], [-69, 19], [-30, 34], [8, 15], [47, 31], [88, 16], [132, 34], [174, 18], [215, 30]], '#536365', -385, 58);
ridge([[-205, 8], [-162, 20], [-121, 10], [-81, 28], [-43, 13], [0, 21], [45, 11], [88, 25], [130, 9], [171, 23], [212, 12]], '#39494a', -315, 45);
const fuji = new THREE.Group();
const fujiRock = new THREE.Mesh(new THREE.ConeGeometry(42, 63, 9, 5), mat('#596261'));
fujiRock.position.y = 31.2; fujiRock.castShadow = true; fuji.add(fujiRock);
const snow = new THREE.Mesh(new THREE.ConeGeometry(20.5, 27, 9, 3), new THREE.MeshStandardMaterial({ color: '#ded8c9', roughness: .95, flatShading: true }));
snow.position.y = 51; snow.castShadow = true; fuji.add(snow);
fuji.position.set(68, -1, -335); fuji.rotation.y = .17; scene.add(fuji);

const roadMat = new THREE.MeshStandardMaterial({ color: '#303537', roughness: .91, metalness: .04 });
const shoulderMat = new THREE.MeshStandardMaterial({ color: '#777264', roughness: 1 });
const roadGeo = new THREE.BufferGeometry(), shoulderGeo = new THREE.BufferGeometry();
const rows = 100;
for (const geo of [roadGeo, shoulderGeo]) {
  const positions = new Float32Array((rows + 1) * 2 * 3), indices = [];
  for (let i = 0; i < rows; i++) { const a = i * 2; indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3)); geo.setIndex(indices); geo.attributes.position.setUsage(THREE.DynamicDrawUsage);
}
const road = new THREE.Mesh(roadGeo, roadMat), shoulder = new THREE.Mesh(shoulderGeo, shoulderMat);
road.receiveShadow = shoulder.receiveShadow = true; road.position.y = -0.11; shoulder.position.y = -0.14; scene.add(shoulder, road);
const centerDashes = [], edgeDashes = [];
function stripe(x, z, w, len, color = '#d6d0be') {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, .025, len), mat(color, .76)); m.position.set(x, -.075, z); scene.add(m); return m;
}
for (let i = 0; i < 32; i++) {
  centerDashes.push(stripe(0, -i * 15 - 5, .15, 6));
  for (const side of [-1, 1]) edgeDashes.push(stripe(side * 5.38, -i * 9 - 3, .11, 1.8, '#d7cfba'));
}

const roadside = [];
const barkMat = mat('#332c26'), pineMats = [mat('#1e302d'), mat('#263a35'), mat('#31423a')];
function makeTree() {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.13, .22, 3.1, 6), barkMat); trunk.position.y = 1.45; trunk.castShadow = true; g.add(trunk);
  for (let i = 0; i < 4; i++) { const layer = new THREE.Mesh(new THREE.ConeGeometry(2.15 - i * .34, 3.4, 7), pineMats[i % pineMats.length]); layer.position.y = 3.1 + i * 1.75; layer.castShadow = true; g.add(layer); }
  return g;
}
for (let i = 0; i < 50; i++) {
  const tree = makeTree(); const side = i % 2 ? -1 : 1;
  tree.userData = { side, spread: 11 + (i % 5) * 4, phase: (i * 23) % 500, rate: .8 + (i % 4) * .12 };
  tree.scale.setScalar(.72 + (i % 6) * .11); scene.add(tree); roadside.push(tree);
}
const railPosts = [], railBars = [];
const railMat = new THREE.MeshStandardMaterial({ color: '#b8b9b1', metalness: .55, roughness: .42 });
const redMat = mat('#c85847', .5);
for (let i = 0; i < 58; i++) {
  for (const side of [-1, 1]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(.11, .8, .15), railMat); post.castShadow = true; scene.add(post);
    const reflector = new THREE.Mesh(new THREE.BoxGeometry(.12, .17, .04), redMat); post.add(reflector); reflector.position.set(0, .24, .085);
    railPosts.push({ mesh: post, side, z: -i * 8.5 - 4 });
    if (i < 57) { const bar = new THREE.Mesh(new THREE.BoxGeometry(.12, .23, 8.7), railMat); scene.add(bar); railBars.push({ mesh: bar, side, z: -i * 8.5 - 8.25 }); }
  }
}

const car = new THREE.Group();
const carPaint = new THREE.MeshPhysicalMaterial({ color: '#e84d36', metalness: .62, roughness: .28, clearcoat: .9, clearcoatRoughness: .2 });
const glassMat = new THREE.MeshPhysicalMaterial({ color: '#29434a', metalness: .35, roughness: .16, clearcoat: 1 });
const tireMat = mat('#101314', .85), wheelMat = new THREE.MeshStandardMaterial({ color: '#9a9b91', metalness: .83, roughness: .27 });
const lampMat = new THREE.MeshStandardMaterial({ color: '#ffd9a1', emissive: '#ffb762', emissiveIntensity: 2.5 });
const tailMat = new THREE.MeshStandardMaterial({ color: '#ec322c', emissive: '#ff211a', emissiveIntensity: 2 });
const body = new THREE.Mesh(new THREE.BoxGeometry(1.92, .57, 4.25), carPaint); body.position.y = .62; body.castShadow = true; car.add(body);
const hood = new THREE.Mesh(new THREE.BoxGeometry(1.82, .18, 1.35), carPaint); hood.position.set(0, .91, -1.32); hood.castShadow = true; car.add(hood);
const bumpers = new THREE.Mesh(new THREE.BoxGeometry(1.94, .22, .28), mat('#202527', .5, .35)); bumpers.position.set(0, .42, -2.12); car.add(bumpers);
const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.46, .64, 1.92), glassMat); cabin.position.set(0, 1.16, .08); cabin.castShadow = true; car.add(cabin);
const roof = new THREE.Mesh(new THREE.BoxGeometry(1.25, .13, 1.05), carPaint); roof.position.set(0, 1.51, .1); roof.castShadow = true; car.add(roof);
const splitter = new THREE.Mesh(new THREE.BoxGeometry(2.02, .08, .35), mat('#171c1e', .55)); splitter.position.set(0, .34, -2.18); car.add(splitter);
for (const x of [-.68, .68]) {
  const pillar = new THREE.Mesh(new THREE.BoxGeometry(.08, .55, .08), carPaint); pillar.position.set(x, 1.18, -.82); car.add(pillar);
  const pillarRear = pillar.clone(); pillarRear.position.z = .92; car.add(pillarRear);
}
for (const x of [-.72, .72]) {
  const head = new THREE.Mesh(new THREE.BoxGeometry(.35, .13, .07), lampMat); head.position.set(x, .73, -2.16); car.add(head);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(.42, .15, .07), tailMat); tail.position.set(x, .73, 2.16); car.add(tail);
}
const wheels = [];
for (const x of [-1.01, 1.01]) for (const z of [-1.35, 1.35]) {
  const wheel = new THREE.Group(); wheel.position.set(x, .43, z);
  const tire = new THREE.Mesh(new THREE.CylinderGeometry(.43, .43, .25, 16), tireMat); tire.rotation.z = Math.PI / 2; tire.castShadow = true; wheel.add(tire);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(.23, .23, .27, 12), wheelMat); hub.rotation.z = Math.PI / 2; wheel.add(hub);
  car.add(wheel); wheels.push(wheel);
}
const wing = new THREE.Group();
for (const x of [-.66, .66]) { const support = new THREE.Mesh(new THREE.BoxGeometry(.07, .35, .08), mat('#202426')); support.position.set(x, 1.2, 1.75); wing.add(support); }
const wingTop = new THREE.Mesh(new THREE.BoxGeometry(1.72, .1, .42), carPaint); wingTop.position.set(0, 1.38, 1.78); wing.add(wingTop); car.add(wing);
const carLight = new THREE.PointLight('#ff563b', 1.6, 8); carLight.position.set(0, .55, 2.5); car.add(carLight); scene.add(car);

const smokeMat = new THREE.MeshStandardMaterial({ color: '#c4cbc5', transparent: true, opacity: .22, roughness: 1, depthWrite: false });
const smoke = [];
for (let i = 0; i < 12; i++) { const puff = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), smokeMat.clone()); puff.visible = false; scene.add(puff); smoke.push(puff); }
const tireMarks = [];
const markMat = new THREE.MeshBasicMaterial({ color: '#141819', transparent: true, opacity: .42 });
for (let i = 0; i < 24; i++) { const mark = new THREE.Mesh(new THREE.BoxGeometry(.16, .012, 2.1), markMat); mark.visible = false; scene.add(mark); tireMarks.push(mark); }

const carColors = ['#e84d36', '#e7e5d9', '#456c83', '#e7b13e'];
const carSizes = [[1, 1, 1], [.94, .96, .94], [1.04, 1.04, 1.02], [1.01, 1, .98]];
function selectedCar(index) {
  const n = Math.max(0, Math.min(3, index | 0));
  carPaint.color.set(carColors[n]); car.scale.set(...carSizes[n]); wing.visible = n === 2 || n === 3;
  roof.material = n === 1 ? mat('#ede9da', .35, .25) : carPaint;
}
function roadCenter(z, data) {
  const u = -z;
  return Math.sin(data.offset * 1.05 + u * .012) * (2.1 + Math.abs(data.curve || 0) * 5.2) + Math.sin(data.offset * .31 + u * .003) * 2.0;
}
function updateRibbon(geo, data, halfWidth, y, shift = 0) {
  const attr = geo.attributes.position, array = attr.array;
  for (let i = 0; i <= rows; i++) {
    const z = 18 - i * 5.15, center = roadCenter(z, data) + shift, slope = (roadCenter(z - .5, data) - roadCenter(z + .5, data));
    const a = i * 6; array[a] = center - halfWidth; array[a + 1] = y; array[a + 2] = z;
    array[a + 3] = center + halfWidth; array[a + 4] = y; array[a + 5] = z;
  }
  attr.needsUpdate = true; geo.computeVertexNormals();
}
function readData() {
  if (typeof window.__driveState === 'function') return window.__driveState();
  return { speed: 0, lane: 0, steer: 0, slide: 0, offset: 0, curve: 0, carIndex: 0, menu: true, paused: false };
}
let last = performance.now(), smokeTick = 0, driftTime = 0;
function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now;
  const d = readData();
  const speed = d.menu || d.paused ? 0 : d.speed || 0;
  const advance = speed * dt * .042;
  selectedCar(d.carIndex || 0);
  updateRibbon(shoulderGeo, d, 8.6, -.15);
  updateRibbon(roadGeo, d, 5.45, -.11);
  for (let i = 0; i < centerDashes.length; i++) {
    const dash = centerDashes[i]; dash.position.z += advance;
    if (dash.position.z > 18) dash.position.z -= 32 * 15;
    dash.position.x = roadCenter(dash.position.z, d); dash.rotation.y = Math.atan2(roadCenter(dash.position.z - 1, d) - roadCenter(dash.position.z + 1, d), 2);
  }
  for (let i = 0; i < edgeDashes.length; i++) {
    const dash = edgeDashes[i]; dash.position.z += advance;
    if (dash.position.z > 18) dash.position.z -= 32 * 9;
    const side = i % 2 ? 1 : -1; dash.position.x = roadCenter(dash.position.z, d) + side * 5.35;
  }
  for (const item of railPosts) {
    item.z += advance; if (item.z > 18) item.z -= 58 * 8.5;
    const x = roadCenter(item.z, d) + item.side * 6.35; item.mesh.position.set(x, .25, item.z);
  }
  for (const item of railBars) {
    item.z += advance; if (item.z > 18) item.z -= 57 * 8.5;
    const x = roadCenter(item.z, d) + item.side * 6.35;
    const slope = roadCenter(item.z - 4, d) - roadCenter(item.z + 4, d);
    item.mesh.position.set(x, .72, item.z); item.mesh.rotation.y = Math.atan2(slope, 8);
  }
  for (const tree of roadside) {
    const u = tree.userData; u.phase += advance * u.rate; if (u.phase > 24) u.phase -= 500;
    const z = 15 - u.phase; tree.position.set(roadCenter(z, d) + u.side * (u.spread + 4), -.2, z);
  }
  const laneX = (d.lane || 0) * 5.05, baseX = roadCenter(0, d) + laneX;
  car.position.set(baseX, .04 + Math.sin(now * .008) * (speed > 10 ? .012 : 0), 0);
  car.rotation.y = (d.steer || 0) * -.08 + (d.slide || 0) * Math.sign(d.steer || 1) * -.12;
  car.rotation.z = -(d.steer || 0) * .035;
  for (const wheel of wheels) wheel.rotation.x -= advance * 2.5;
  const targetCam = new THREE.Vector3(baseX * .55, 4.5 + speed * .0016, 10.2);
  camera.position.lerp(targetCam, 1 - Math.exp(-dt * 3.4));
  const look = new THREE.Vector3(baseX * .24 + (d.steer || 0) * .65, .9, -17);
  camera.lookAt(look); camera.rotateZ(-(d.steer || 0) * .012 - (d.slide || 0) * Math.sign(d.steer || 1) * .012);
  smokeTick += dt; driftTime += dt;
  if ((d.slide || 0) > .3 && !d.menu && smokeTick > .065) {
    smokeTick = 0;
    const puff = smoke[Math.floor(Math.random() * smoke.length)]; puff.visible = true; puff.position.set(baseX + (Math.random() - .5) * 1.5, .35 + Math.random() * .5, 1.3 + Math.random() * .8); puff.scale.setScalar(.35 + Math.random() * .48); puff.userData.life = 1;
  }
  for (const puff of smoke) if (puff.visible) { puff.userData.life -= dt * .65; puff.position.y += dt * .38; puff.scale.multiplyScalar(1 + dt * .42); puff.material.opacity = Math.max(0, puff.userData.life * .2); if (puff.userData.life <= 0) puff.visible = false; }
  const drifting = (d.slide || 0) > .3 && speed > 25;
  for (let i = 0; i < tireMarks.length; i++) {
    const mark = tireMarks[i];
    if (drifting) { mark.visible = true; mark.position.set(baseX + (i % 2 ? .82 : -.82), -.055, 2 + i * 2.2); mark.rotation.y = car.rotation.y; }
    else mark.visible = false;
  }
  const exposure = d.menu ? 1.1 : .92; renderer.toneMappingExposure += (exposure - renderer.toneMappingExposure) * Math.min(1, dt * 2);
  renderer.render(scene, camera);
}
function resize() { renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.6)); renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
addEventListener('resize', resize);
requestAnimationFrame(animate);
