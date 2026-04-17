// ==========================================
// Initialization & Three.js Setup
// ==========================================
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0f172a); // Dark blue ocean/void
scene.fog = new THREE.Fog(0x0f172a, 30, 150);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
// Top down angled view
camera.position.set(0, 50, 40);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
scene.add(ambientLight);

const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
dirLight.position.set(20, 50, 20);
dirLight.castShadow = true;
dirLight.shadow.camera.left = -50;
dirLight.shadow.camera.right = 50;
dirLight.shadow.camera.top = 50;
dirLight.shadow.camera.bottom = -50;
dirLight.shadow.mapSize.width = 2048;
dirLight.shadow.mapSize.height = 2048;
scene.add(dirLight);

// ==========================================
// Arena Setup
// ==========================================
let arenaRadius = 30;
const INITIAL_ARENA_RADIUS = 30;

// Water background plane
const waterGeo = new THREE.PlaneGeometry(300, 300);
const waterMat = new THREE.MeshLambertMaterial({ color: 0x05445E });
const water = new THREE.Mesh(waterGeo, waterMat);
water.rotation.x = -Math.PI / 2;
water.position.y = -5;
water.receiveShadow = true;
scene.add(water);

// Island Platform
const islandGeo = new THREE.CylinderGeometry(arenaRadius, arenaRadius, 2, 64);
const islandMat = new THREE.MeshLambertMaterial({ color: 0x27ae60 });
const island = new THREE.Mesh(islandGeo, islandMat);
island.position.y = -1;
island.receiveShadow = true;
scene.add(island);

// ==========================================
// Player Setup
// ==========================================
const players = [];
const scores = [0, 0, 0, 0];
const PLAYER_RADIUS = 2;

const pColors = [0xff4757, 0x1e90ff, 0x2ed573, 0xffa502];
const nameTags = ["P1", "P2", "P3", "P4"];
const startPositions = [
    { x: -15, z: -15 },
    { x: 15, z: -15 },
    { x: -15, z: 15 },
    { x: 15, z: 15 }
];

const keys = {};
window.addEventListener('keydown', e => { keys[e.key.toLowerCase()] = true; });
window.addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });

for(let i=0; i<4; i++) {
    const geo = new THREE.SphereGeometry(PLAYER_RADIUS, 32, 32);
    const mat = new THREE.MeshLambertMaterial({ color: pColors[i] });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);
    
    players.push({
        id: i,
        mesh: mesh,
        x: startPositions[i].x,
        z: startPositions[i].z,
        vx: 0,
        vz: 0,
        isDead: false
    });
}

// ==========================================
// Game State & UI
// ==========================================
const uiMenu = document.getElementById('main-menu');
const uiRoundOver = document.getElementById('round-over');
const uiHud = document.getElementById('hud');
const txtWinner = document.getElementById('round-winner');
const scoreUI = [
    document.querySelector('#score-p1 span'),
    document.querySelector('#score-p2 span'),
    document.querySelector('#score-p3 span'),
    document.querySelector('#score-p4 span')
];

let isPlaying = false;

document.getElementById('btn-start').onclick = () => startRound();

function resetPositions() {
    arenaRadius = INITIAL_ARENA_RADIUS;
    island.scale.set(1, 1, 1);
    
    for(let i=0; i<4; i++) {
        players[i].x = startPositions[i].x;
        players[i].z = startPositions[i].z;
        players[i].vx = 0;
        players[i].vz = 0;
        players[i].isDead = false;
        players[i].mesh.visible = true;
        players[i].mesh.position.set(startPositions[i].x, PLAYER_RADIUS, startPositions[i].z);
    }
}

function startRound() {
    uiMenu.classList.add('hidden');
    uiRoundOver.classList.add('hidden');
    uiHud.classList.remove('hidden');
    resetPositions();
    isPlaying = true;
}

function updateScores() {
    for(let i=0; i<4; i++) scoreUI[i].innerText = scores[i];
}

function endRound(winnerId) {
    isPlaying = false;
    if(winnerId !== null) {
        scores[winnerId]++;
        txtWinner.innerText = `${nameTags[winnerId]} WINS ROUND!`;
        txtWinner.style.color = '#' + pColors[winnerId].toString(16).padStart(6, '0');
    } else {
        txtWinner.innerText = "DRAW!";
        txtWinner.style.color = "#fff";
    }
    updateScores();
    uiRoundOver.classList.remove('hidden');
    
    setTimeout(() => {
        startRound();
    }, 3000);
}

// ==========================================
// Physics Engine
// ==========================================
const ACCEL = 80;
const FRICTION = 0.94; // Slide friction
const MAX_SPEED = 25;

function processInput(dt) {
    if(!isPlaying) return;
    
    // P1: WASD
    if(keys['w']) players[0].vz -= ACCEL * dt;
    if(keys['s']) players[0].vz += ACCEL * dt;
    if(keys['a']) players[0].vx -= ACCEL * dt;
    if(keys['d']) players[0].vx += ACCEL * dt;
    
    // P2: Arrows
    if(keys['arrowup']) players[1].vz -= ACCEL * dt;
    if(keys['arrowdown']) players[1].vz += ACCEL * dt;
    if(keys['arrowleft']) players[1].vx -= ACCEL * dt;
    if(keys['arrowright']) players[1].vx += ACCEL * dt;
    
    // P3: IJKL
    if(keys['i']) players[2].vz -= ACCEL * dt;
    if(keys['k']) players[2].vz += ACCEL * dt;
    if(keys['j']) players[2].vx -= ACCEL * dt;
    if(keys['l']) players[2].vx += ACCEL * dt;
    
    // P4: Numpad 8546
    if(keys['8']) players[3].vz -= ACCEL * dt;
    if(keys['5']) players[3].vz += ACCEL * dt;
    if(keys['4']) players[3].vx -= ACCEL * dt;
    if(keys['6']) players[3].vx += ACCEL * dt;
}

function resolveCollisions() {
    // Sphere to Sphere elastic collision
    for(let i=0; i<4; i++) {
        if(players[i].isDead) continue;
        for(let j=i+1; j<4; j++) {
            if(players[j].isDead) continue;
            
            let p1 = players[i];
            let p2 = players[j];
            
            let dx = p2.x - p1.x;
            let dz = p2.z - p1.z;
            let dist = Math.hypot(dx, dz);
            
            let minDist = PLAYER_RADIUS * 2;
            
            if(dist < minDist && dist > 0) {
                // Overlap resolution
                let overlap = minDist - dist;
                let nx = dx / dist;
                let nz = dz / dist;
                
                // Push apart 50/50 relative mass
                p1.x -= nx * overlap * 0.5;
                p1.z -= nz * overlap * 0.5;
                p2.x += nx * overlap * 0.5;
                p2.z += nz * overlap * 0.5;
                
                // Momentum transfer (100% elastic flat transfer for bouncy effect)
                let kx = (p1.vx - p2.vx);
                let kz = (p1.vz - p2.vz);
                let p = 2.0 * (nx * kx + nz * kz) / 2.0; // mass = 1 for both
                
                let bounciness = 1.2; // Extra punch!
                p1.vx -= p * 1 * nx * bounciness;
                p1.vz -= p * 1 * nz * bounciness;
                p2.vx += p * 1 * nx * bounciness;
                p2.vz += p * 1 * nz * bounciness;
            }
        }
    }
}

const clock = new THREE.Clock();
function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.1);
    
    if(isPlaying) {
        processInput(dt);
        
        // Shrink Arena
        arenaRadius -= 0.5 * dt;
        if(arenaRadius < 5) arenaRadius = 5;
        let scale = arenaRadius / INITIAL_ARENA_RADIUS;
        island.scale.set(scale, 1, scale);
        
        let aliveCount = 0;
        let lastAlive = null;
        
        for(let p of players) {
            if(p.isDead) continue;
            
            // Physics
            p.vx *= FRICTION;
            p.vz *= FRICTION;
            
            // Cap speed
            let speed = Math.hypot(p.vx, p.vz);
            if(speed > MAX_SPEED) {
                p.vx = (p.vx / speed) * MAX_SPEED;
                p.vz = (p.vz / speed) * MAX_SPEED;
            }
            
            p.x += p.vx * dt;
            p.z += p.vz * dt;
            
            // Render update
            p.mesh.position.x = p.x;
            p.mesh.position.z = p.z;
            
            // Ball rolling visually
            p.mesh.rotation.x += p.vz * dt * 0.5;
            p.mesh.rotation.z -= p.vx * dt * 0.5;
            
            // Check falling
            let distFromCenter = Math.hypot(p.x, p.z);
            if(distFromCenter > arenaRadius + PLAYER_RADIUS*0.5) {
                p.isDead = true;
                p.mesh.visible = false;
            } else {
                aliveCount++;
                lastAlive = p.id;
            }
        }
        
        resolveCollisions();
        
        // Round Win Condition
        if(aliveCount === 1) {
            endRound(lastAlive);
        } else if (aliveCount === 0) {
            endRound(null); // Draw
        }
    }
    
    // Rotating camera to make it feel epic
    if(!isPlaying && !uiMenu.classList.contains('hidden')) {
        camera.position.x = Math.sin(clock.getElapsedTime()*0.5) * 50;
        camera.position.z = Math.cos(clock.getElapsedTime()*0.5) * 50;
        camera.lookAt(0,0,0);
    } else if (isPlaying) {
        camera.position.set(0, 60, 40);
        camera.lookAt(0,0,0);
    }
    
    renderer.render(scene, camera);
}
animate();

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});
