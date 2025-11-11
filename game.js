// Game configuration
const config = {
    shipSpeed: 2,
    collisionDamage: 15,
    nearMissDistance: 50,
    slowNavigationTime: 3000, // ms without clicking
    goalZoneWidth: 100
};

// Level configurations
const levels = [
    { level: 1, asteroidCount: 8, asteroidSpeed: 0.3, minSize: 20, maxSize: 35, name: "TRAINING FIELD", gravityWells: 0, wormholes: 0 },
    { level: 2, asteroidCount: 9, asteroidSpeed: 0.45, minSize: 18, maxSize: 38, name: "MINOR HAZARD ZONE", gravityWells: 0, wormholes: 0 },
    { level: 3, asteroidCount: 10, asteroidSpeed: 0.6, minSize: 16, maxSize: 40, name: "DANGER SECTOR", gravityWells: 0, wormholes: 0 },
    { level: 4, asteroidCount: 11, asteroidSpeed: 0.75, minSize: 15, maxSize: 42, name: "GRAVITY FIELD", gravityWells: 1, wormholes: 0 },
    { level: 5, asteroidCount: 12, asteroidSpeed: 0.9, minSize: 14, maxSize: 44, name: "DISTORTION ZONE", gravityWells: 2, wormholes: 0 },
    { level: 6, asteroidCount: 13, asteroidSpeed: 1.1, minSize: 14, maxSize: 46, name: "RIFT SECTOR", gravityWells: 2, wormholes: 1 },
    { level: 7, asteroidCount: 14, asteroidSpeed: 1.3, minSize: 13, maxSize: 48, name: "CHAOS EXPANSE", gravityWells: 3, wormholes: 1 },
    { level: 8, asteroidCount: 16, asteroidSpeed: 1.5, minSize: 12, maxSize: 50, name: "FINAL SECTOR", gravityWells: 3, wormholes: 2 }
];

// Mother's angry messages
const motherMessages = [
    "You KILLED my son! INCOMPETENT human!",
    "ZAR'VOTH was my only child! His death is on YOUR hands!",
    "The Hegemony will remember this failure!",
    "I curse your entire species for this tragedy!",
    "Place flowers for my fallen son... it is the LEAST you can do.",
    "His father will hear of this DISGRACE!",
    "You have brought SHAME upon our entire civilization!"
];

// Game state
const game = {
    canvas: null,
    ctx: null,
    ship: null,
    asteroids: [],
    gravityWells: [],
    wormholes: [],
    targetX: null,
    targetY: null,
    hull: 100,
    distance: 0,
    isMoving: false,
    lastClickTime: Date.now(),
    alienMood: 'neutral',
    collisionCount: 0,
    nearMissCount: 0,
    currentLevel: 1,
    levelComplete: false,
    gameWon: false,
    isPaused: false,
    isDead: false,
    explosionParticles: [],
    tutorialsShown: {
        gravityWells: false,
        wormholes: false
    }
};

// Alien responses based on events
const alienResponses = {
    collision: [
        "INCOMPETENT! Our hull integrity is failing!",
        "You STRUCK an asteroid! Are you trying to kill us?!",
        "DAMAGE SUSTAINED! This is unacceptable!",
        "By the void... our shields buckle! Navigate with CARE!",
        "Another impact! Your species' primitive navigation skills are SHOWING!"
    ],
    nearMiss: [
        "Too close, human. FAR too close.",
        "That proximity was... uncomfortable. Adequate, but barely.",
        "We felt that asteroid's gravitational pull. Be more precise.",
        "Acceptable trajectory. Do not test our patience further.",
        "Close approach detected. Our sensors are screaming."
    ],
    goodNavigation: [
        "Competent trajectory. We acknowledge your... adequacy.",
        "Acceptable path. Perhaps you are not entirely useless.",
        "Clean navigation. For a primitive species, this is... tolerable.",
        "Satisfactory route. Continue with such precision.",
        "No collisions detected. We are... not displeased."
    ],
    tooSlow: [
        "MOVE, human! We don't have all cycle!",
        "Why have you stopped?! Navigate or we shall find another guide!",
        "Your hesitation is testing our PATIENCE!",
        "ACT! Time is not infinite, even for superior beings!",
        "The void awaits no one! PROCEED!"
    ],
    levelStart: [
        "New obstacle field detected. Navigate us through, human.",
        "Another sector to traverse. Do not disappoint us.",
        "Entering new field. Your primitive skills will be tested.",
        "We approach greater danger. Prove your worth."
    ],
    levelComplete: [
        "Acceptable. We survived this sector. Barely.",
        "You have... adequacy. We proceed to the next field.",
        "Tolerable navigation. Perhaps you are learning.",
        "We acknowledge your competence. For now."
    ],
    gravityWell: [
        "Gravitational anomaly detected! Compensate, human!",
        "The gravity well pulls at us! Navigate with CARE!",
        "We feel the pull of the anomaly! Do not let it doom us!",
        "Gravity distortion ahead! Your skills will be tested!"
    ],
    wormhole: [
        "SPATIAL RIFT detected! Use it wisely... or perish!",
        "Wormhole entrance ahead. Calculate your trajectory!",
        "The rift in space beckons. Choose your path carefully!",
        "Quantum tunnel detected. It may save us... or condemn us!"
    ],
    critical: [
        "CRITICAL DAMAGE! You have doomed us all!",
        "Hull failure imminent! This is YOUR fault, human!",
        "We are DYING because of your incompetence!",
        "Abandon hope. Our vessel cannot withstand more abuse!"
    ],
    victory: [
        "We have... survived. Due to your navigation. We are grudgingly impressed.",
        "The field is cleared. You have proven marginally competent.",
        "Success. You may have saved us, human. We shall remember this.",
        "Acceptable performance. Perhaps your species has SOME worth after all."
    ]
};

// Initialize game
function init() {
    game.canvas = document.getElementById('gameCanvas');
    game.ctx = game.canvas.getContext('2d');
    
    // Set canvas size
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    
    // Start first level
    startLevel(1);
    
    // Event listeners
    game.canvas.addEventListener('click', handleClick);
    
    // Start game loop
    gameLoop();
    
    // Start slow navigation checker
    setInterval(checkNavigationSpeed, 4000);
}

function resizeCanvas() {
    const container = game.canvas.parentElement;
    game.canvas.width = container.clientWidth;
    game.canvas.height = container.clientHeight;
}

function startLevel(levelNum) {
    // Check for tutorial popups before starting level
    const levelConfig = levels[levelNum - 1];
    
    if (levelNum === 4 && !game.tutorialsShown.gravityWells) {
        showTutorial('gravityWells', () => {
            continueStartLevel(levelNum, levelConfig);
        });
        return;
    }
    
    if (levelNum === 6 && !game.tutorialsShown.wormholes) {
        showTutorial('wormholes', () => {
            continueStartLevel(levelNum, levelConfig);
        });
        return;
    }
    
    continueStartLevel(levelNum, levelConfig);
}

function continueStartLevel(levelNum, levelConfig) {
    game.currentLevel = levelNum;
    game.levelComplete = false;
    game.isPaused = false;
    game.hull = 100;
    game.collisionCount = 0;
    game.nearMissCount = 0;
    
    // Reset movement state so ship starts still
    game.targetX = null;
    game.targetY = null;
    game.isMoving = false;
    
    // Create ship on LEFT side
    game.ship = {
        x: 50,
        y: game.canvas.height / 2,
        size: 8,
        angle: 0
    };
    
    // Generate asteroids for this level
    generateAsteroids(levelConfig);
    
    // Generate gravity wells
    generateGravityWells(levelConfig);
    
    // Generate wormholes
    generateWormholes(levelConfig);
    
    // Update UI
    updateUI();
    updateStatus('ACTIVE', 'active');
    document.getElementById('status').textContent = `LEVEL ${levelNum}`;
    
    // Alien message
    if (levelNum === 1) {
        sendAlienMessage(`LEVEL ${levelNum}: ${levelConfig.name}. Guide us to the right side, human. Do not fail.`);
    } else {
        sendAlienMessage(`LEVEL ${levelNum}: ${levelConfig.name}. ${getRandomResponse('levelStart')}`);
    }
}

function showTutorial(type, callback) {
    game.isPaused = true;
    const popup = document.getElementById('tutorialPopup');
    const header = document.getElementById('tutorialHeader');
    const title = document.getElementById('tutorialTitle');
    const text = document.getElementById('tutorialText');
    const button = document.getElementById('tutorialButton');
    
    if (type === 'gravityWells') {
        header.textContent = 'NEW HAZARD DETECTED';
        title.textContent = 'GRAVITY WELLS';
        text.innerHTML = `Dark circular zones that pull your ship toward their center. Avoid getting dragged into asteroids!
            <br><br>
            The closer you are, the stronger the pull.`;
        game.tutorialsShown.gravityWells = true;
    } else if (type === 'wormholes') {
        header.textContent = 'NEW ELEMENT DETECTED';
        title.textContent = 'WORMHOLES';
        text.innerHTML = `Glowing portal pairs that instantly teleport your ship.
            <br><br>
            Enter one portal to exit through its pair. Use wisely!
            <br><br>
            Can save time... or doom you.`;
        game.tutorialsShown.wormholes = true;
    }
    
    popup.classList.remove('hidden');
    
    button.onclick = () => {
        popup.classList.add('hidden');
        game.isPaused = false;
        callback();
    };
}

function generateGravityWells(levelConfig) {
    game.gravityWells = [];
    if (levelConfig.gravityWells === 0) return;
    
    const startZone = 200;
    const endZone = game.canvas.width - config.goalZoneWidth - 150;
    
    for (let i = 0; i < levelConfig.gravityWells; i++) {
        const x = Math.random() * (endZone - startZone) + startZone;
        const y = Math.random() * (game.canvas.height - 200) + 100;
        
        game.gravityWells.push({
            x: x,
            y: y,
            radius: 80,
            strength: 0.15
        });
    }
}

function generateWormholes(levelConfig) {
    game.wormholes = [];
    if (levelConfig.wormholes === 0) return;
    
    const startZone = 200;
    const endZone = game.canvas.width - config.goalZoneWidth - 200;
    
    for (let i = 0; i < levelConfig.wormholes; i++) {
        const x1 = Math.random() * (endZone - startZone) * 0.4 + startZone;
        const y1 = Math.random() * (game.canvas.height - 200) + 100;
        
        const x2 = Math.random() * (endZone - startZone) * 0.4 + startZone + (endZone - startZone) * 0.5;
        const y2 = Math.random() * (game.canvas.height - 200) + 100;
        
        game.wormholes.push({
            entrance: { x: x1, y: y1, radius: 30 },
            exit: { x: x2, y: y2, radius: 30 },
            used: false
        });
    }
}

function applyGravityWells() {
    for (let well of game.gravityWells) {
        const dx = well.x - game.ship.x;
        const dy = well.y - game.ship.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < well.radius) {
            const force = well.strength * (1 - distance / well.radius);
            game.ship.x += (dx / distance) * force * 2;
            game.ship.y += (dy / distance) * force * 2;
        }
    }
}

function checkWormholes() {
    for (let wormhole of game.wormholes) {
        if (wormhole.used) continue;
        
        const dxEntrance = game.ship.x - wormhole.entrance.x;
        const dyEntrance = game.ship.y - wormhole.entrance.y;
        const distanceEntrance = Math.sqrt(dxEntrance * dxEntrance + dyEntrance * dyEntrance);
        
        if (distanceEntrance < wormhole.entrance.radius) {
            game.ship.x = wormhole.exit.x;
            game.ship.y = wormhole.exit.y;
            wormhole.used = true;
            setTimeout(() => { wormhole.used = false; }, 1000);
            return;
        }
    }
}

function generateAsteroids(levelConfig) {
    game.asteroids = [];
    const padding = 80;
    const startZone = 150; // Left side safety zone
    const endZone = game.canvas.width - config.goalZoneWidth - 100; // Right side before goal
    
    for (let i = 0; i < levelConfig.asteroidCount; i++) {
        const size = Math.random() * (levelConfig.maxSize - levelConfig.minSize) + levelConfig.minSize;
        let x, y;
        let attempts = 0;
        
        // Generate position in the middle area
        do {
            x = Math.random() * (endZone - startZone) + startZone;
            y = Math.random() * (game.canvas.height - padding * 2) + padding;
            attempts++;
        } while (attempts < 50);
        
        // Random velocity for moving asteroids
        const angle = Math.random() * Math.PI * 2;
        const speed = levelConfig.asteroidSpeed * (0.7 + Math.random() * 0.6);
        
        game.asteroids.push({
            x: x,
            y: y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            size: size,
            points: generateAsteroidShape(size),
            hit: false,
            nearMissReported: false
        });
    }
}

function updateAsteroids() {
    for (let asteroid of game.asteroids) {
        // Move asteroid
        asteroid.x += asteroid.vx;
        asteroid.y += asteroid.vy;
        
        // Bounce off edges
        if (asteroid.x - asteroid.size < 0 || asteroid.x + asteroid.size > game.canvas.width) {
            asteroid.vx *= -1;
            asteroid.x = Math.max(asteroid.size, Math.min(game.canvas.width - asteroid.size, asteroid.x));
        }
        if (asteroid.y - asteroid.size < 0 || asteroid.y + asteroid.size > game.canvas.height) {
            asteroid.vy *= -1;
            asteroid.y = Math.max(asteroid.size, Math.min(game.canvas.height - asteroid.size, asteroid.y));
        }
    }
}

function generateAsteroidShape(size) {
    const points = [];
    const numPoints = 8;
    for (let i = 0; i < numPoints; i++) {
        const angle = (i / numPoints) * Math.PI * 2;
        const randomRadius = size * (0.7 + Math.random() * 0.3);
        points.push({
            x: Math.cos(angle) * randomRadius,
            y: Math.sin(angle) * randomRadius
        });
    }
    return points;
}

function handleClick(e) {
    const rect = game.canvas.getBoundingClientRect();
    game.targetX = e.clientX - rect.left;
    game.targetY = e.clientY - rect.top;
    game.isMoving = true;
    game.lastClickTime = Date.now();
    
    // Show click indicator
    showClickIndicator(e.clientX, e.clientY);
}

function showClickIndicator(x, y) {
    const indicator = document.getElementById('clickIndicator');
    indicator.style.left = x + 'px';
    indicator.style.top = y + 'px';
    indicator.classList.remove('active');
    void indicator.offsetWidth; // Trigger reflow
    indicator.classList.add('active');
}

function updateShip() {
    if (game.isPaused || game.levelComplete) return;
    
    if (!game.isMoving || game.targetX === null) {
        // Check if reached goal zone
        checkGoalReached();
        return;
    }
    
    const dx = game.targetX - game.ship.x;
    const dy = game.targetY - game.ship.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    if (distance < 5) {
        game.isMoving = false;
        game.targetX = null;
        game.targetY = null;
        checkGoalReached();
        return;
    }
    
    // Move ship
    const vx = (dx / distance) * config.shipSpeed;
    const vy = (dy / distance) * config.shipSpeed;
    
    game.ship.x += vx;
    game.ship.y += vy;
    game.ship.angle = Math.atan2(dy, dx);
    
    // Apply gravity wells
    applyGravityWells();
    
    // Check wormholes
    checkWormholes();
    
    // Update distance traveled
    game.distance += Math.abs(vx) + Math.abs(vy);
    updateUI();
    
    // Check collisions
    checkCollisions();
    
    // Check if reached goal
    checkGoalReached();
}

function checkGoalReached() {
    const goalX = game.canvas.width - config.goalZoneWidth;
    
    if (game.ship.x >= goalX && !game.levelComplete) {
        game.levelComplete = true;
        game.isPaused = true;
        
        if (game.currentLevel === 8) {
            // Game won!
            game.gameWon = true;
            setTimeout(() => {
                showVictory();
            }, 1500);
        } else {
            // Level complete, move to next
            sendAlienMessage(getRandomResponse('levelComplete'));
            setTimeout(() => {
                startLevel(game.currentLevel + 1);
            }, 3000);
        }
    }
}

function showVictory() {
    const victoryScreen = document.getElementById('victoryScreen');
    const finalHull = document.getElementById('finalHull');
    const finalDistance = document.getElementById('finalDistance');
    const alienMessage = document.getElementById('alienFinalMessage');
    
    finalHull.textContent = Math.floor(game.hull);
    finalDistance.textContent = Math.floor(game.distance);
    
    const messages = [
        "You have proven yourself... adequate. We acknowledge your contribution to our survival, human.",
        "INCREDIBLE! Against all odds, you have navigated ALL sectors. We are... impressed. Perhaps your species has potential after all.",
        "We have survived. Due to YOUR navigation. This is... unexpected. We shall remember this day, human.",
        "Eight sectors cleared. You have exceeded our expectations. The Hegemony will hear of your competence."
    ];
    
    alienMessage.textContent = messages[Math.floor(Math.random() * messages.length)];
    victoryScreen.classList.remove('hidden');
    
    document.getElementById('playAgainButton').onclick = () => {
        victoryScreen.classList.add('hidden');
        game.distance = 0;
        game.tutorialsShown = { gravityWells: false, wormholes: false };
        startLevel(1);
    };
}

function checkCollisions() {
    for (let asteroid of game.asteroids) {
        const dx = game.ship.x - asteroid.x;
        const dy = game.ship.y - asteroid.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        // Collision
        if (distance < asteroid.size + game.ship.size) {
            handleCollision(asteroid);
        }
        // Near miss
        else if (distance < asteroid.size + config.nearMissDistance && !asteroid.nearMissReported) {
            handleNearMiss(asteroid);
        }
    }
}

function handleCollision(asteroid) {
    if (asteroid.hit) return;
    
    asteroid.hit = true;
    game.hull -= config.collisionDamage;
    game.collisionCount++;
    
    if (game.hull <= 0) {
        game.hull = 0;
        gameOver();
    } else if (game.hull <= 30) {
        sendAlienMessage(getRandomResponse('critical'));
        updateStatus('CRITICAL', 'critical');
    } else {
        sendAlienMessage(getRandomResponse('collision'));
        if (game.hull <= 50) {
            updateStatus('WARNING', 'warning');
        }
    }
    
    updateUI();
}

function handleNearMiss(asteroid) {
    asteroid.nearMissReported = true;
    game.nearMissCount++;
    
    if (Math.random() < 0.4) { // 40% chance to comment
        sendAlienMessage(getRandomResponse('nearMiss'));
    }
}

function checkNavigationSpeed() {
    const timeSinceClick = Date.now() - game.lastClickTime;
    
    if (timeSinceClick > config.slowNavigationTime && !game.isMoving && game.hull > 0) {
        sendAlienMessage(getRandomResponse('tooSlow'));
    }
}

function gameOver() {
    game.isDead = true;
    game.isMoving = false;
    game.isPaused = true;
    updateStatus('DESTROYED', 'critical');
    sendAlienMessage("HULL BREACH! We are... fading... Your incompetence has... killed us...");
    
    // Create explosion particles
    createExplosion(game.ship.x, game.ship.y);
    
    // Show funeral screen after explosion
    setTimeout(() => {
        showFuneral();
    }, 1500);
}

function createExplosion(x, y) {
    const particleCount = 30;
    for (let i = 0; i < particleCount; i++) {
        const angle = (Math.PI * 2 * i) / particleCount;
        const speed = 2 + Math.random() * 3;
        game.explosionParticles.push({
            x: x,
            y: y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            size: 3 + Math.random() * 4,
            life: 1.0
        });
    }
}

function updateExplosion() {
    for (let i = game.explosionParticles.length - 1; i >= 0; i--) {
        const p = game.explosionParticles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.1; // Gravity
        p.life -= 0.02;
        
        if (p.life <= 0) {
            game.explosionParticles.splice(i, 1);
        }
    }
}

function showFuneral() {
    const funeralScreen = document.getElementById('funeralScreen');
    const motherMessage = document.getElementById('motherMessage');
    
    // Random mother message
    motherMessage.textContent = motherMessages[Math.floor(Math.random() * motherMessages.length)];
    
    funeralScreen.classList.remove('hidden');
    
    // Setup flower dragging
    initFlowerDragging();
    
    // Setup continue button
    document.getElementById('continueButton').onclick = () => {
        funeralScreen.classList.add('hidden');
        // Clear dropped flowers
        document.getElementById('droppedFlowers').innerHTML = '';
        // Reset particles
        game.explosionParticles = [];
        game.isDead = false;
        // Restart current level
        startLevel(game.currentLevel);
    };
}

function initFlowerDragging() {
    const flowers = document.querySelectorAll('.flower');
    const droppedArea = document.getElementById('droppedFlowers');
    let draggedFlower = null;
    
    flowers.forEach(flower => {
        flower.addEventListener('dragstart', (e) => {
            draggedFlower = flower.cloneNode(true);
            flower.classList.add('dragging');
        });
        
        flower.addEventListener('dragend', (e) => {
            flower.classList.remove('dragging');
        });
    });
    
    document.addEventListener('dragover', (e) => {
        e.preventDefault();
    });
    
    document.addEventListener('drop', (e) => {
        e.preventDefault();
        if (draggedFlower) {
            const droppedFlower = document.createElement('div');
            droppedFlower.className = 'dropped-flower';
            droppedFlower.textContent = '✿';
            droppedFlower.style.left = e.clientX - 20 + 'px';
            droppedFlower.style.top = e.clientY - 20 + 'px';
            droppedArea.appendChild(droppedFlower);
            draggedFlower = null;
        }
    });
}

function sendAlienMessage(text) {
    const messagesDiv = document.getElementById('messages');
    const messageEl = document.createElement('div');
    messageEl.className = 'message alien';
    messageEl.innerHTML = `
        <span class="sender">ZAR'VOTH:</span>
        <span class="text">${text}</span>
    `;
    messagesDiv.appendChild(messageEl);
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
}

function getRandomResponse(category) {
    const responses = alienResponses[category];
    return responses[Math.floor(Math.random() * responses.length)];
}

function updateUI() {
    document.getElementById('hull').textContent = Math.max(0, Math.floor(game.hull));
    document.getElementById('distance').textContent = Math.floor(game.distance);
}

function updateStatus(text, className) {
    const statusEl = document.getElementById('status');
    statusEl.textContent = text;
    statusEl.className = className;
}

function draw() {
    const ctx = game.ctx;
    
    // Clear canvas
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, game.canvas.width, game.canvas.height);
    
    // Draw goal zone on the right
    const goalX = game.canvas.width - config.goalZoneWidth;
    ctx.fillStyle = '#f0f0f0';
    ctx.fillRect(goalX, 0, config.goalZoneWidth, game.canvas.height);
    ctx.strokeStyle = '#1a1a1a';
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 10]);
    ctx.beginPath();
    ctx.moveTo(goalX, 0);
    ctx.lineTo(goalX, game.canvas.height);
    ctx.stroke();
    ctx.setLineDash([]);
    
    // Draw "GOAL" text
    ctx.fillStyle = '#999';
    ctx.font = 'bold 16px "Courier New"';
    ctx.textAlign = 'center';
    ctx.fillText('GOAL', goalX + config.goalZoneWidth / 2, game.canvas.height / 2);
    
    // Draw gravity wells
    for (let well of game.gravityWells) {
        ctx.fillStyle = 'rgba(50, 50, 50, 0.15)';
        ctx.beginPath();
        ctx.arc(well.x, well.y, well.radius, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.strokeStyle = '#666';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.arc(well.x, well.y, well.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        
        // Center dot
        ctx.fillStyle = '#1a1a1a';
        ctx.beginPath();
        ctx.arc(well.x, well.y, 4, 0, Math.PI * 2);
        ctx.fill();
    }
    
    // Draw wormholes
    for (let wormhole of game.wormholes) {
        // Entrance
        ctx.strokeStyle = '#1a1a1a';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(wormhole.entrance.x, wormhole.entrance.y, wormhole.entrance.radius, 0, Math.PI * 2);
        ctx.stroke();
        
        ctx.fillStyle = 'rgba(100, 100, 100, 0.2)';
        ctx.beginPath();
        ctx.arc(wormhole.entrance.x, wormhole.entrance.y, wormhole.entrance.radius, 0, Math.PI * 2);
        ctx.fill();
        
        // Exit
        ctx.strokeStyle = '#1a1a1a';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(wormhole.exit.x, wormhole.exit.y, wormhole.exit.radius, 0, Math.PI * 2);
        ctx.stroke();
        
        ctx.fillStyle = 'rgba(100, 100, 100, 0.2)';
        ctx.beginPath();
        ctx.arc(wormhole.exit.x, wormhole.exit.y, wormhole.exit.radius, 0, Math.PI * 2);
        ctx.fill();
        
        // Connection line
        ctx.strokeStyle = '#999';
        ctx.lineWidth = 1;
        ctx.setLineDash([10, 10]);
        ctx.beginPath();
        ctx.moveTo(wormhole.entrance.x, wormhole.entrance.y);
        ctx.lineTo(wormhole.exit.x, wormhole.exit.y);
        ctx.stroke();
        ctx.setLineDash([]);
    }
    
    // Draw asteroids
    ctx.strokeStyle = '#1a1a1a';
    ctx.lineWidth = 2;
    
    for (let asteroid of game.asteroids) {
        ctx.beginPath();
        const points = asteroid.points;
        ctx.moveTo(asteroid.x + points[0].x, asteroid.y + points[0].y);
        
        for (let i = 1; i < points.length; i++) {
            ctx.lineTo(asteroid.x + points[i].x, asteroid.y + points[i].y);
        }
        ctx.closePath();
        
        // Fill hit asteroids
        if (asteroid.hit) {
            ctx.fillStyle = '#d4d4d4';
            ctx.fill();
        }
        
        ctx.stroke();
    }
    
    // Draw path line if moving
    if (game.isMoving && game.targetX !== null) {
        ctx.setLineDash([5, 5]);
        ctx.strokeStyle = '#999';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(game.ship.x, game.ship.y);
        ctx.lineTo(game.targetX, game.targetY);
        ctx.stroke();
        ctx.setLineDash([]);
    }
    
    // Draw explosion particles
    for (let p of game.explosionParticles) {
        ctx.fillStyle = `rgba(26, 26, 26, ${p.life})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
    }
    
    // Draw ship (triangle) - only if not dead
    if (!game.isDead) {
        ctx.save();
        ctx.translate(game.ship.x, game.ship.y);
        ctx.rotate(game.ship.angle);
        
        ctx.fillStyle = '#1a1a1a';
        ctx.beginPath();
        ctx.moveTo(game.ship.size, 0);
        ctx.lineTo(-game.ship.size, -game.ship.size / 2);
        ctx.lineTo(-game.ship.size, game.ship.size / 2);
        ctx.closePath();
        ctx.fill();
        
        ctx.restore();
    }
    
    // Draw target indicator if set
    if (game.targetX !== null) {
        ctx.strokeStyle = '#1a1a1a';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(game.targetX, game.targetY, 5, 0, Math.PI * 2);
        ctx.stroke();
    }
}

function gameLoop() {
    if (!game.isPaused) {
        updateAsteroids();
        updateShip();
    }
    if (game.isDead) {
        updateExplosion();
    }
    draw();
    requestAnimationFrame(gameLoop);
}

// Start game when page loads
window.addEventListener('load', init);
