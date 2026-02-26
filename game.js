const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const btnLeft = document.getElementById("btn-left");
const btnRight = document.getElementById("btn-right");
const btnJump = document.getElementById("btn-jump");
const btnAttack = document.getElementById("btn-attack");
const btnShoot = document.getElementById("btn-shoot");

const WORLD_BOTTOM = canvas.height;
const FLOOR_Y = 620;
const LEVEL_LENGTH = 13200;
const CAMERA_ZOOM = 1.5;
const CAMERA_LEAD = 0.45;
const MAX_LIVES = 5;
const PLAYER_DRAW_SCALE = 1.72;
const ENEMY_DRAW_SCALE = 1.85;
const ENEMY_GRAVITY = 0.72;
const ENEMY_MAX_FALL = 18;

const WEAPON_STATS = {
  pistol: {
    label: "Pistola",
    ammoMax: 20,
    cooldown: 12,
    speed: 11,
    damage: 26,
    tint: "rgba(255, 215, 74, 0.96)",
    fullAsset: "pistolFull",
    shootAsset: "pistolShoot",
    itemAsset: "pistolFull",
    holdW: 50,
    holdH: 22,
    fullFrameWidth: 64,
    shootFrameWidth: 64,
    itemFrameWidth: 64,
    shootFps: 18
  },
  rifle: {
    label: "Fusil",
    ammoMax: 72,
    cooldown: 4,
    speed: 13.5,
    damage: 17,
    tint: "rgba(255, 194, 110, 0.95)",
    fullAsset: "rifleFull",
    shootAsset: "rifleShoot",
    itemAsset: "rifleFull",
    holdW: 66,
    holdH: 25,
    fullFrameWidth: 128,
    shootFrameWidth: 128,
    itemFrameWidth: 128,
    shootFps: 22
  },
  shotgun: {
    label: "Escopeta",
    ammoMax: 6,
    cooldown: 34,
    speed: 8.5,
    damage: 999,
    tint: "rgba(255, 236, 171, 0.95)",
    fullAsset: "shotgunFull",
    shootAsset: "shotgunShoot",
    itemAsset: "shotgunFull",
    holdW: 62,
    holdH: 22,
    fullFrameWidth: 96,
    shootFrameWidth: 160,
    itemFrameWidth: 96,
    shootFps: 14
  }
};

const controls = {
  left: false,
  right: false,
  down: false,
  jump: false,
  attack: false,
  shoot: false
};

const physics = {
  speed: 5.35,
  accel: 0.24,
  friction: 0.83,
  gravity: 0.78,
  jumpForce: -18.2,
  maxFall: 19
};

const player = {
  x: 140,
  y: 430,
  w: 52,
  h: 68,
  vx: 0,
  vy: 0,
  onGround: false,
  jumpLock: false,
  facing: 1,
  runTime: 0,
  rollTimer: 0,
  airRollUsed: false,
  pendingAirRoll: false,
  lastJumpTap: 0,
  coyote: 0,
  jumpBuffer: 0,
  invuln: 0,
  damageStack: 0,
  hasWeapon: false,
  weapons: {
    pistol: false,
    rifle: false,
    shotgun: false
  },
  weaponType: "pistol",
  ammo: {
    pistol: 0,
    rifle: 0,
    shotgun: 0
  },
  meleeTimer: 0,
  meleeCooldown: 0,
  meleeSwingId: 0,
  shootCooldown: 0,
  shootFxTimer: 0
};

const game = {
  lives: MAX_LIVES,
  gameOver: false,
  win: false,
  debug: false,
  fps: 60,
  kills: 0
};

let playerName = "Panda";

const ASSET_PATHS = {
  background: [
    "assets/backgrounds/background.png",
    "assets/backgrounds/cave/cave_bg.png",
    "assets/backgrounds/background.webp",
    "assets/backgrounds/background.jpg"
  ],
  worldDecor: [
    "assets/backgrounds/cave/mossy_decor.png",
    "assets/backgrounds/cave/cave_hills.png",
    "assets/backgrounds/cave/cave_bg.png"
  ],
  worldHills: [
    "assets/_imports/mossy/Mossy Tileset/Mossy - MossyHills.png",
    "assets/backgrounds/cave/cave_hills.png"
  ],
  worldBackDecor: [
    "assets/_imports/mossy/Mossy Tileset/Mossy - BackgroundDecoration.png",
    "assets/backgrounds/cave/mossy_decor.png"
  ],
  worldHazards: [
    "assets/_imports/mossy/Mossy Tileset/Mossy - Decorations&Hazards.png"
  ],
  worldPlatforms: [
    "assets/backgrounds/cave/mossy_platforms.png",
    "assets/backgrounds/cave/cave_tileset.png"
  ],
  pandaDefault: [
    "assets/sprites/panda/panda.png",
    "assets/sprites/panda/panda.webp",
    "assets/sprites/panda/panda.jpg"
  ],
  pandaIdle: [
    "assets/sprites/panda/idle.png",
    "assets/sprites/panda/source/petey/spritesheets/Idle.png",
    "assets/sprites/panda/idle.webp",
    "assets/sprites/panda/idle.jpg"
  ],
  pandaRun: [
    "assets/sprites/panda/run.png",
    "assets/sprites/panda/source/petey/spritesheets/Walk.png",
    "assets/sprites/panda/run.webp",
    "assets/sprites/panda/walk.png"
  ],
  pandaRoll: [
    "assets/sprites/panda/source/petey/spritesheets/Roll.png"
  ],
  pandaMelee: [
    "assets/sprites/panda/source/petey/spritesheets/RightLeftCombo.png",
    "assets/sprites/panda/source/petey/spritesheets/RightHook.png",
    "assets/sprites/panda/source/petey/spritesheets/LeftJab.png"
  ],
  skeletonIdle: [
    "assets/sprites/enemies/skeleton/idle.png"
  ],
  skeletonWalk: [
    "assets/sprites/enemies/skeleton/walk.png"
  ],
  skeletonAttack: [
    "assets/sprites/enemies/skeleton/attack1.png",
    "assets/sprites/enemies/skeleton/attack2.png"
  ],
  wizardIdle: [
    "assets/sprites/enemies/wizard/idle.png"
  ],
  wizardWalk: [
    "assets/sprites/enemies/wizard/walk.png"
  ],
  slimeGreen: [
    "assets/sprites/enemies/slime/green_anim.png",
    "assets/sprites/enemies/slime/green_idle.png"
  ],
  slimeOrange: [
    "assets/sprites/enemies/slime/orange_anim.png",
    "assets/sprites/enemies/slime/orange_idle.png"
  ],
  redSlime: [
    "assets/sprites/npc/red_slime.png"
  ],
  forestMonster1: [
    "assets/sprites/npc/forest_monsters/monster_1.png"
  ],
  forestMonster2: [
    "assets/sprites/npc/forest_monsters/monster_2.png"
  ],
  forestMonster3: [
    "assets/sprites/npc/forest_monsters/monster_3.png"
  ],
  forestMonster4: [
    "assets/sprites/npc/forest_monsters/monster_4.png"
  ],
  pistolFull: [
    "assets/sprites/items/weapons/pistol_full.png",
    "assets/sprites/items/weapons/pistol_sheet.png"
  ],
  pistolShoot: [
    "assets/sprites/items/weapons/pistol_shoot.png"
  ],
  rifleFull: [
    "assets/sprites/items/weapons/rifle_full.png"
  ],
  rifleShoot: [
    "assets/sprites/items/weapons/rifle_shoot.png"
  ],
  shotgunFull: [
    "assets/sprites/items/weapons/shotgun_full.png"
  ],
  shotgunShoot: [
    "assets/sprites/items/weapons/shotgun_shoot.png"
  ],
  bullet: [
    "assets/sprites/items/weapons/bullet.png"
  ]
};

const assets = {
  background: null,
  worldDecor: null,
  worldHills: null,
  worldBackDecor: null,
  worldHazards: null,
  worldPlatforms: null,
  pandaDefault: null,
  pandaIdle: null,
  pandaRun: null,
  pandaRoll: null,
  pandaMelee: null,
  skeletonIdle: null,
  skeletonWalk: null,
  skeletonAttack: null,
  wizardIdle: null,
  wizardWalk: null,
  slimeGreen: null,
  slimeOrange: null,
  redSlime: null,
  forestMonster1: null,
  forestMonster2: null,
  forestMonster3: null,
  forestMonster4: null,
  pistolFull: null,
  pistolShoot: null,
  rifleFull: null,
  rifleShoot: null,
  shotgunFull: null,
  shotgunShoot: null,
  bullet: null
};

const EFFECT_PATHS = {
  fire: [
    "assets/fx/explosions/PNG/Fire/Fire1.png",
    "assets/fx/explosions/PNG/Fire/Fire2.png",
    "assets/fx/explosions/PNG/Fire/Fire3.png",
    "assets/fx/explosions/PNG/Fire/Fire4.png",
    "assets/fx/explosions/PNG/Fire/Fire5.png",
    "assets/fx/explosions/PNG/Fire/Fire6.png"
  ],
  blueGas: [
    "assets/fx/explosions/PNG/Explosion_blue_oval/Explosion_blue_oval1.png",
    "assets/fx/explosions/PNG/Explosion_blue_oval/Explosion_blue_oval2.png",
    "assets/fx/explosions/PNG/Explosion_blue_oval/Explosion_blue_oval3.png",
    "assets/fx/explosions/PNG/Explosion_blue_oval/Explosion_blue_oval4.png",
    "assets/fx/explosions/PNG/Explosion_blue_oval/Explosion_blue_oval5.png",
    "assets/fx/explosions/PNG/Explosion_blue_oval/Explosion_blue_oval6.png",
    "assets/fx/explosions/PNG/Explosion_blue_oval/Explosion_blue_oval7.png",
    "assets/fx/explosions/PNG/Explosion_blue_oval/Explosion_blue_oval8.png",
    "assets/fx/explosions/PNG/Explosion_blue_oval/Explosion_blue_oval9.png",
    "assets/fx/explosions/PNG/Explosion_blue_oval/Explosion_blue_oval10.png"
  ],
  water: [
    "assets/fx/explosions/PNG/Explosion_blue_circle/Explosion_blue_circle1.png",
    "assets/fx/explosions/PNG/Explosion_blue_circle/Explosion_blue_circle2.png",
    "assets/fx/explosions/PNG/Explosion_blue_circle/Explosion_blue_circle3.png",
    "assets/fx/explosions/PNG/Explosion_blue_circle/Explosion_blue_circle4.png",
    "assets/fx/explosions/PNG/Explosion_blue_circle/Explosion_blue_circle5.png",
    "assets/fx/explosions/PNG/Explosion_blue_circle/Explosion_blue_circle6.png",
    "assets/fx/explosions/PNG/Explosion_blue_circle/Explosion_blue_circle7.png",
    "assets/fx/explosions/PNG/Explosion_blue_circle/Explosion_blue_circle8.png",
    "assets/fx/explosions/PNG/Explosion_blue_circle/Explosion_blue_circle9.png",
    "assets/fx/explosions/PNG/Explosion_blue_circle/Explosion_blue_circle10.png"
  ]
};

const effectFrames = {
  fire: [],
  blueGas: [],
  water: []
};

const PLANT_ANIM_SETS = {
  plant1: {
    prefix: "assets/_imports/forest/Plant Animations/Plant 1/Plant1_",
    frames: 90,
    step: 3
  },
  plant4: {
    prefix: "assets/_imports/forest/Plant Animations/Plant 4/Plant4_",
    frames: 60,
    step: 2
  },
  plantWind: {
    prefix: "assets/_imports/forest/Plant Animations/Plant Wind 1/Plant Wind 1_",
    frames: 30,
    step: 1
  },
  blueFlower: {
    prefix: "assets/_imports/forest/Plant Animations/BlueFlower2/BluePlantClosed_",
    frames: 60,
    step: 2
  },
  jumpPlant: {
    prefix: "assets/_imports/forest/Plant Animations/PlantJump/JumpPlant_",
    frames: 20,
    step: 1
  }
};

const plantAnimFrames = {
  plant1: [],
  plant4: [],
  plantWind: [],
  blueFlower: [],
  jumpPlant: []
};

const WEAPON_ORDER = ["pistol", "rifle", "shotgun"];

let cameraX = 0;
let solids = [];
let enemies = [];
let items = [];
let bullets = [];
let enemyProjectiles = [];
let ambientPlants = [];
let explosions = [];
let worldNpcs = [];
let rockDecor = [];
let checkpoint = { x: 140, y: 430 };

const ROCK_SOURCES = [
  { x: 1618, y: 416, w: 388, h: 248 },
  { x: 2008, y: 430, w: 344, h: 232 },
  { x: 2358, y: 410, w: 356, h: 252 }
];

const questGiver = {
  x: 250,
  y: FLOOR_Y - 60,
  w: 50,
  h: 60,
  bob: 0
};

const rescueMonsters = [
  { fixedX: 1180, x: 1180, y: FLOOR_Y - 38, w: 34, h: 34, rescued: false, bob: 0, jumpTimer: 0, rescueFxPlayed: false, assetKey: "forestMonster1", label: "Amigo 1" },
  { fixedX: 2140, x: 2140, y: FLOOR_Y - 40, w: 36, h: 36, rescued: false, bob: 0, jumpTimer: 0, rescueFxPlayed: false, assetKey: "forestMonster2", label: "Amigo 2" },
  { fixedX: 3180, x: 3180, y: FLOOR_Y - 38, w: 34, h: 34, rescued: false, bob: 0, jumpTimer: 0, rescueFxPlayed: false, assetKey: "forestMonster3", label: "Amigo 3" },
  { fixedX: 4260, x: 4260, y: FLOOR_Y - 40, w: 36, h: 36, rescued: false, bob: 0, jumpTimer: 0, rescueFxPlayed: false, assetKey: "forestMonster4", label: "Amigo 4" },
  { fixedX: 5440, x: 5440, y: FLOOR_Y - 39, w: 35, h: 35, rescued: false, bob: 0, jumpTimer: 0, rescueFxPlayed: false, assetKey: "forestMonster1", label: "Amigo 5" },
  { fixedX: 6680, x: 6680, y: FLOOR_Y - 41, w: 37, h: 37, rescued: false, bob: 0, jumpTimer: 0, rescueFxPlayed: false, assetKey: "forestMonster2", label: "Amigo 6" },
  { fixedX: 7920, x: 7920, y: FLOOR_Y - 38, w: 34, h: 34, rescued: false, bob: 0, jumpTimer: 0, rescueFxPlayed: false, assetKey: "forestMonster3", label: "Amigo 7" },
  { fixedX: 9180, x: 9180, y: FLOOR_Y - 40, w: 36, h: 36, rescued: false, bob: 0, jumpTimer: 0, rescueFxPlayed: false, assetKey: "forestMonster4", label: "Amigo 8" },
  { fixedX: 10420, x: 10420, y: FLOOR_Y - 39, w: 35, h: 35, rescued: false, bob: 0, jumpTimer: 0, rescueFxPlayed: false, assetKey: "forestMonster1", label: "Amigo 9" },
  { fixedX: 11840, x: 11840, y: FLOOR_Y - 42, w: 38, h: 38, rescued: false, bob: 0, jumpTimer: 0, rescueFxPlayed: false, assetKey: "forestMonster2", label: "Amigo 10" }
];

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

function shuffled(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

function sx(worldX) {
  return (worldX - cameraX) * CAMERA_ZOOM;
}

function sy(worldY) {
  return canvas.height - (WORLD_BOTTOM - worldY) * CAMERA_ZOOM;
}

function sw(worldW) {
  return worldW * CAMERA_ZOOM;
}

function sh(worldH) {
  return worldH * CAMERA_ZOOM;
}

function overlaps(a, b) {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

function rescuedCount() {
  return rescueMonsters.filter((monster) => monster.rescued).length;
}

function sheetFrameCount(image) {
  if (!image) return 1;
  if (image.width <= image.height * 1.2) return 1;
  return Math.max(1, Math.floor(image.width / image.height));
}

function frameCountByWidth(image, frameWidth) {
  if (!image || !frameWidth) return 1;
  return Math.max(1, Math.floor(image.width / frameWidth));
}

function loadFirstImage(paths, assign) {
  let index = 0;

  function tryNext() {
    if (index >= paths.length) return;
    const image = new Image();
    const path = paths[index];
    index += 1;

    image.onload = () => assign(image);
    image.onerror = () => tryNext();
    image.src = path;
  }

  tryNext();
}

function loadOptionalAssets() {
  for (const key of Object.keys(ASSET_PATHS)) {
    loadFirstImage(ASSET_PATHS[key], (image) => {
      assets[key] = image;
    });
  }
}

function loadEffectFrames() {
  for (const [kind, paths] of Object.entries(EFFECT_PATHS)) {
    effectFrames[kind] = [];
    for (let i = 0; i < paths.length; i += 1) {
      const image = new Image();
      image.src = paths[i];
      effectFrames[kind].push(image);
    }
  }
}

function loadPlantFrames() {
  for (const [kind, config] of Object.entries(PLANT_ANIM_SETS)) {
    plantAnimFrames[kind] = [];
    for (let i = 0; i < config.frames; i += config.step) {
      const image = new Image();
      const frameText = String(i).padStart(5, "0");
      image.src = `${config.prefix}${frameText}.png`;
      plantAnimFrames[kind].push(image);
    }
  }
}

function askPlayerName() {
  try {
    const saved = localStorage.getItem("panda_player_name");
    if (saved && saved.trim()) {
      playerName = saved.trim().slice(0, 18);
    }
  } catch {
    // ignore storage errors
  }

  const typed = window.prompt("Pon tu nombre para Panda Typeeeshy", playerName);
  if (typed === null) return;

  const clean = typed.trim().slice(0, 18);
  if (clean) playerName = clean;

  try {
    localStorage.setItem("panda_player_name", playerName);
  } catch {
    // ignore storage errors
  }
}

function resetControls() {
  controls.left = false;
  controls.right = false;
  controls.down = false;
  controls.jump = false;
  controls.attack = false;
  controls.shoot = false;
}

function triggerAirRoll() {
  if (game.gameOver || game.win) return;
  if (player.onGround || player.airRollUsed) return;

  player.airRollUsed = true;
  player.pendingAirRoll = false;
  player.rollTimer = 18;
  player.jumpLock = true;
  player.vy = Math.min(player.vy, -10.8);
  player.vx = player.facing * 10.8;
}

function setupInput() {
  window.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();

    if (key === "a" || key === "arrowleft") controls.left = true;
    if (key === "d" || key === "arrowright") controls.right = true;
    if (key === "s" || key === "arrowdown") controls.down = true;

    if (key === "w" || key === "arrowup" || key === " ") {
      if (event.repeat) {
        event.preventDefault();
        return;
      }
      const now = performance.now();
      if (!player.onGround && !player.airRollUsed) {
        player.pendingAirRoll = true;
      }
      player.lastJumpTap = now;
      controls.jump = true;
      player.jumpBuffer = 8;
      event.preventDefault();
    }

    if (key === "j" || key === "x" || key === "n") controls.attack = true;
    if (key === "k" || key === "f" || key === "c" || key === "m") controls.shoot = true;

    if (key === "b" && !event.repeat) cycleWeapon();

    if (event.key === "F3") {
      game.debug = !game.debug;
      event.preventDefault();
    }

    if (key === "r" && (game.gameOver || game.win)) {
      restartLevel();
    }
  });

  window.addEventListener("keyup", (event) => {
    const key = event.key.toLowerCase();

    if (key === "a" || key === "arrowleft") controls.left = false;
    if (key === "d" || key === "arrowright") controls.right = false;
    if (key === "s" || key === "arrowdown") controls.down = false;
    if (key === "w" || key === "arrowup" || key === " ") controls.jump = false;
    if (key === "j" || key === "x" || key === "n") controls.attack = false;
    if (key === "k" || key === "f" || key === "c" || key === "m") controls.shoot = false;
  });

  window.addEventListener("blur", resetControls);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) resetControls();
  });
}

function bindHoldButton(button, onPress, onRelease) {
  if (!button) return;

  const press = (event) => {
    event.preventDefault();
    onPress();
  };

  const release = (event) => {
    event.preventDefault();
    onRelease();
  };

  button.addEventListener("pointerdown", press);
  button.addEventListener("pointerup", release);
  button.addEventListener("pointercancel", release);
  button.addEventListener("pointerleave", release);

  button.addEventListener("touchstart", press, { passive: false });
  button.addEventListener("touchend", release, { passive: false });
  button.addEventListener("touchcancel", release, { passive: false });
}

function setupTouchControls() {
  bindHoldButton(
    btnLeft,
    () => {
      controls.left = true;
    },
    () => {
      controls.left = false;
    }
  );

  bindHoldButton(
    btnRight,
    () => {
      controls.right = true;
    },
    () => {
      controls.right = false;
    }
  );

  bindHoldButton(
    btnJump,
    () => {
      controls.jump = true;
      player.jumpBuffer = 8;
    },
    () => {
      controls.jump = false;
    }
  );

  bindHoldButton(
    btnAttack,
    () => {
      controls.attack = true;
    },
    () => {
      controls.attack = false;
    }
  );

  bindHoldButton(
    btnShoot,
    () => {
      controls.shoot = true;
    },
    () => {
      controls.shoot = false;
    }
  );
}

function addSolid(x, y, w, h, kind) {
  solids.push({ x, y, w, h, kind });
}

function spawnSkeleton(x, y, minX, maxX, speed) {
  enemies.push({
    type: "skeleton",
    x,
    y,
    w: 50,
    h: 60,
    vx: 0,
    vy: 0,
    onGround: false,
    facing: -1,
    speed,
    minX,
    maxX,
    hp: 110,
    maxHp: 110,
    alive: true,
    deadTimer: 28,
    attackCooldown: 0,
    jumpCooldown: 0,
    turnTimer: 0,
    hitFlash: 0,
    animTime: Math.random() * 4,
    lastHitSwingId: -1
  });
}

function spawnWizard(x, y, minX, maxX, speed) {
  enemies.push({
    type: "wizard",
    x,
    y,
    w: 50,
    h: 60,
    vx: 0,
    vy: 0,
    onGround: false,
    facing: -1,
    speed,
    minX,
    maxX,
    hp: 62,
    maxHp: 62,
    alive: true,
    deadTimer: 28,
    attackCooldown: 0,
    fireCooldown: 46 + Math.random() * 52,
    burstShots: 0,
    burstDelay: 0,
    jumpCooldown: 0,
    turnTimer: 0,
    hopTime: Math.random() * 8,
    hitFlash: 0,
    animTime: Math.random() * 4,
    lastHitSwingId: -1
  });
}

function spawnSlime(x, y, minX, maxX, speed, variant) {
  enemies.push({
    type: "slime",
    variant,
    x,
    y,
    w: 48,
    h: 38,
    vx: 0,
    vy: 0,
    onGround: false,
    facing: -1,
    speed,
    minX,
    maxX,
    hp: variant === "orange" ? 44 : 34,
    maxHp: variant === "orange" ? 44 : 34,
    alive: true,
    deadTimer: 24,
    attackCooldown: 0,
    jumpCooldown: 0,
    turnTimer: 0,
    hitFlash: 0,
    hopTime: Math.random() * 10,
    animTime: Math.random() * 4,
    lastHitSwingId: -1
  });
}

function fireWizardBurst(enemy) {
  const originX = enemy.x + enemy.w / 2 + enemy.facing * 14;
  const originY = enemy.y + enemy.h * 0.42;
  const playerCenterY = player.y + player.h / 2;
  const aimY = clamp((playerCenterY - originY) * 0.014, -0.5, 0.7);
  const speed = 5.2;
  const jump = enemy.burstShots % 2 === 0 ? 0.22 : -0.22;

  enemyProjectiles.push({
    x: originX - 11,
    y: originY - 11,
    w: 22,
    h: 22,
    vx: enemy.facing * speed,
    vy: aimY + jump,
    life: 132,
    ownerType: "wizard"
  });
}

function addWeaponItem(x, y, weaponId) {
  items.push({
    type: "weapon",
    weaponId,
    x,
    y,
    w: 52,
    h: 28,
    picked: false,
    bob: Math.random() * 10
  });
}

function addAmbientPlant(x, y, w, h, assetKey, layer = "front", animSet = null) {
  ambientPlants.push({
    x,
    y,
    w,
    h,
    assetKey,
    layer,
    animSet,
    animRate: 0.22 + Math.random() * 0.18,
    bob: Math.random() * 20,
    sway: Math.random() * 6,
    swayAmp: 1 + Math.random() * 2.6
  });
}

function addWorldNpc(x, y, w, h, assetKey, minX, maxX) {
  worldNpcs.push({
    x,
    y,
    w,
    h,
    vx: 0,
    vy: 0,
    onGround: false,
    facing: Math.random() > 0.5 ? 1 : -1,
    speed: 1.05 + Math.random() * 0.55,
    minX,
    maxX,
    jumpCooldown: 25 + Math.random() * 60,
    bob: Math.random() * 12,
    assetKey
  });
}

function addRockDecor(x, y, w, h, sourceIndex, layer = "back", alpha = 0.88) {
  rockDecor.push({
    x,
    y,
    w,
    h,
    sourceIndex: sourceIndex % ROCK_SOURCES.length,
    layer,
    alpha
  });
}

function addExplosion(type, x, y, size) {
  explosions.push({
    type,
    x,
    y,
    size,
    frame: 0,
    tick: 0
  });
}

function firstUnlockedWeapon() {
  if (player.weapons.pistol) return "pistol";
  if (player.weapons.rifle) return "rifle";
  if (player.weapons.shotgun) return "shotgun";
  return null;
}

function selectWeapon(weaponId) {
  if (!player.weapons[weaponId]) return;
  player.weaponType = weaponId;
}

function cycleWeapon() {
  const unlocked = WEAPON_ORDER.filter((weaponId) => player.weapons[weaponId]);
  if (unlocked.length === 0) return;
  const index = unlocked.indexOf(player.weaponType);
  player.weaponType = unlocked[(index + 1) % unlocked.length];
}

function buildLevel() {
  solids = [];
  enemies = [];
  items = [];
  bullets = [];
  enemyProjectiles = [];
  ambientPlants = [];
  explosions = [];
  worldNpcs = [];
  rockDecor = [];

  addSolid(0, 0, LEVEL_LENGTH, 84, "ceiling");

  const floorSegments = [
    { x: 0, w: 1280, top: FLOOR_Y },
    { x: 1400, w: 1160, top: FLOOR_Y + 18 },
    { x: 2680, w: 1140, top: FLOOR_Y + 36 },
    { x: 3940, w: 1120, top: FLOOR_Y + 54 },
    { x: 5180, w: 1120, top: FLOOR_Y + 72 },
    { x: 6420, w: 1100, top: FLOOR_Y + 58 },
    { x: 7640, w: 1140, top: FLOOR_Y + 44 },
    { x: 8900, w: 1120, top: FLOOR_Y + 28 },
    { x: 10140, w: 1120, top: FLOOR_Y + 16 },
    { x: 11380, w: 1820, top: FLOOR_Y }
  ];

  const floorTopAt = (x) => {
    for (const segment of floorSegments) {
      if (x >= segment.x && x <= segment.x + segment.w) return segment.top;
    }
    return FLOOR_Y;
  };

  const seedNoise = (v) => {
    const s = Math.sin(v * 12.9898) * 43758.5453;
    return s - Math.floor(s);
  };

  for (const segment of floorSegments) {
    addSolid(segment.x, segment.top, segment.w, WORLD_BOTTOM - segment.top, "ground");
  }

  // Rocks every ~5 blocks so the map keeps detail but stays readable.
  const rockStep = 64 * 5;
  for (let s = 0; s < floorSegments.length; s += 1) {
    const seg = floorSegments[s];
    for (let x = seg.x + 38; x < seg.x + seg.w - 38; x += rockStep) {
      const clusterCount = seedNoise(x * 0.09 + s * 1.7) > 0.62 ? 2 : 1;
      for (let c = 0; c < clusterCount; c += 1) {
        const n = seedNoise((x + c * 17.7) * 0.17 + s * 3.1);
        const size = 66 + n * 104;
        const sourceIndex = Math.floor(seedNoise((x + c * 13.1) * 0.11 + 9.4) * ROCK_SOURCES.length);
        const offsetX = (c - (clusterCount - 1) * 0.5) * (26 + n * 18);
        const y = seg.top - size * (0.56 + seedNoise((x + c * 9.3) * 0.07) * 0.1);
        addRockDecor(x + offsetX, y, size * 1.18, size * 0.74, sourceIndex, "back", 0.42 + n * 0.22);
        if (n > 0.65) {
          addRockDecor(
            x + offsetX + 10,
            y - 7,
            size * 0.9,
            size * 0.6,
            (sourceIndex + 1) % ROCK_SOURCES.length,
            "front",
            0.56 + n * 0.18
          );
        }
      }
    }
  }

  const airPlatforms = [];
  let platformX = 700;
  let platformY = 548;
  for (let i = 0; i < 31; i += 1) {
    const width = 168 + (i % 4) * 34;
    const yWave = Math.sin(i * 0.95) * 46;
    const y = clamp(platformY + yWave, 450, 600);
    airPlatforms.push([platformX, Math.round(y), width, 18]);
    platformX += 360 + (i % 3) * 78;
    platformY += i % 2 === 0 ? -8 : 10;
  }
  for (const platform of airPlatforms) {
    addSolid(platform[0], platform[1], platform[2], platform[3], "platform");
  }

  for (let i = 0; i < airPlatforms.length; i += 1) {
    const platform = airPlatforms[i];
    const detailCount = Math.random() < 0.45 ? 2 : 1;
    for (let j = 0; j < detailCount; j += 1) {
      const ratio = detailCount === 1 ? 0.5 : j / (detailCount - 1);
      const n = seedNoise((i * 17.1 + j * 9.7) * 0.21);
      const sourceIndex = Math.floor(seedNoise((i + 1) * (j + 3) * 0.13) * ROCK_SOURCES.length);
      const size = 34 + n * 34;
      const x = platform[0] + 24 + ratio * (platform[2] - 48) - size * 0.5;
      const y = platform[1] - size * (0.56 + n * 0.07);
      addRockDecor(x, y, size * 1.1, size * 0.64, sourceIndex, "front", 0.54 + n * 0.16);
    }
  }

  const stoneBases = [1540, 3280, 5040, 6780, 8460, 10140, 11720, 12640];
  for (let i = 0; i < stoneBases.length; i += 1) {
    const x = stoneBases[i];
    const h = 76 + (i % 3) * 22;
    addSolid(x, floorTopAt(x + 22) - h, 92, h, "stone");
  }

  const highestSurfaceAt = (x) => {
    let top = floorTopAt(x);
    for (const solid of solids) {
      if (solid.kind === "ceiling") continue;
      if (x < solid.x || x > solid.x + solid.w) continue;
      if (solid.y > 190 && solid.y < top) top = solid.y;
    }
    return top;
  };

  for (let i = 0; i < 24; i += 1) {
    const width = Math.round(randomBetween(220, 520));
    const height = Math.round(randomBetween(74, 168));
    const baseX = 280 + i * ((LEVEL_LENGTH - 560) / 24);
    const x = Math.round(clamp(baseX + randomBetween(-160, 160), 40, LEVEL_LENGTH - width - 40));
    const y = Math.round(randomBetween(84, 210));
    addSolid(x, y, width, height, "ceiling");
  }
  // Near roof strips so the cave ceiling is clearly close.
  for (let x = -140; x < LEVEL_LENGTH; x += 620) {
    const width = Math.round(randomBetween(340, 560));
    const height = Math.round(randomBetween(46, 92));
    const roofX = Math.round(clamp(x + randomBetween(-80, 90), 0, LEVEL_LENGTH - width));
    const roofY = Math.round(randomBetween(232, 318));
    addSolid(roofX, roofY, width, height, "ceiling");
  }

  for (let i = 0; i < 76; i += 1) {
    const seg = floorSegments[Math.floor(Math.random() * floorSegments.length)];
    const sourceIndex = Math.floor(Math.random() * ROCK_SOURCES.length);
    const wide = randomBetween(78, 230);
    const tall = randomBetween(32, 120);
    const x = randomBetween(seg.x + 24, seg.x + seg.w - 24);
    const y = seg.top - tall * randomBetween(0.58, 0.92);
    const front = Math.random() < 0.26;
    addRockDecor(
      x - wide * 0.5,
      y,
      wide,
      tall,
      sourceIndex,
      front ? "front" : "back",
      front ? randomBetween(0.44, 0.64) : randomBetween(0.22, 0.42)
    );
  }

  for (let i = 0; i < 34; i += 1) {
    const sourceIndex = Math.floor(Math.random() * ROCK_SOURCES.length);
    const wide = randomBetween(130, 340);
    const tall = randomBetween(44, 128);
    const x = randomBetween(40, LEVEL_LENGTH - 40);
    const y = randomBetween(80, 292);
    addRockDecor(x - wide * 0.5, y, wide, tall, sourceIndex, "back", randomBetween(0.16, 0.32));
  }

  const rescueXPool = [];
  for (let s = 1; s < floorSegments.length; s += 1) {
    const seg = floorSegments[s];
    const margin = 150;
    const usable = seg.w - margin * 2;
    if (usable < 260) continue;
    const slots = Math.max(1, Math.floor(usable / 360));
    for (let i = 0; i < slots; i += 1) {
      const base = seg.x + margin + ((i + 0.5) / slots) * usable;
      const jitter = randomBetween(-92, 92);
      rescueXPool.push(clamp(base + jitter, seg.x + margin, seg.x + seg.w - margin));
    }
  }

  const rescueFallback = [1120, 2140, 3220, 4360, 5520, 6660, 7820, 9040, 10320, 11860];
  const rescueSafeXs = [];
  for (const x of shuffled(rescueXPool)) {
    if (x < 900) continue;
    if (rescueSafeXs.some((takenX) => Math.abs(takenX - x) < 290)) continue;
    rescueSafeXs.push(x);
    if (rescueSafeXs.length >= rescueMonsters.length) break;
  }
  for (const x of rescueFallback) {
    if (rescueSafeXs.length >= rescueMonsters.length) break;
    if (rescueSafeXs.some((takenX) => Math.abs(takenX - x) < 290)) continue;
    rescueSafeXs.push(x);
  }

  const weaponCaveCenters = [];
  let weaponAttempts = 0;
  while (weaponCaveCenters.length < 7 && weaponAttempts < 300) {
    weaponAttempts += 1;
    const seg = floorSegments[1 + Math.floor(Math.random() * (floorSegments.length - 1))];
    const centerX = randomBetween(seg.x + 180, seg.x + seg.w - 180);
    if (centerX < 900) continue;
    if (rescueSafeXs.some((takenX) => Math.abs(takenX - centerX) < 210)) continue;
    if (weaponCaveCenters.some((takenX) => Math.abs(takenX - centerX) < 420)) continue;
    weaponCaveCenters.push(centerX);
  }

  const isProtectedArea = (centerX) => {
    if (centerX < 780) return true;
    for (const rx of rescueSafeXs) {
      if (Math.abs(rx - centerX) < 180) return true;
    }
    for (const wx of weaponCaveCenters) {
      if (Math.abs(wx - centerX) < 180) return true;
    }
    return false;
  };

  const spawnGroundEnemyAt = (centerX, minX, maxX) => {
    if (isProtectedArea(centerX)) return false;
    if (maxX - minX < 120) return false;
    const roll = Math.random();
    const top = highestSurfaceAt(centerX);
    if (roll < 0.24) {
      spawnWizard(
        centerX - 25,
        top - 60,
        minX,
        maxX,
        randomBetween(1.12, 1.42)
      );
      return true;
    }
    if (roll < 0.66) {
      spawnSkeleton(
        centerX - 25,
        top - 60,
        minX,
        maxX,
        randomBetween(1.66, 2.02)
      );
      return true;
    }
    const variant = Math.random() < 0.48 ? "orange" : "green";
    spawnSlime(
      centerX - 24,
      top - 38,
      minX,
      maxX,
      randomBetween(0.74, 1.02),
      variant
    );
    return true;
  };

  const floorEnemySlots = [];
  for (const seg of floorSegments) {
    const margin = 160;
    const usable = seg.w - margin * 2;
    if (usable < 260) continue;
    const slotCount = Math.max(1, Math.floor(usable / 420));
    for (let i = 0; i < slotCount; i += 1) {
      const centerX = seg.x + margin + ((i + randomBetween(0.18, 0.86)) / slotCount) * usable;
      floorEnemySlots.push({
        centerX,
        minX: seg.x + 28,
        maxX: seg.x + seg.w - 28
      });
    }
  }

  let groundSpawned = 0;
  for (const slot of shuffled(floorEnemySlots)) {
    if (groundSpawned >= 11) break;
    if (spawnGroundEnemyAt(slot.centerX, slot.minX, slot.maxX)) {
      groundSpawned += 1;
    }
  }

  let ledgeSpawned = 0;
  for (const ledge of shuffled(airPlatforms)) {
    if (ledgeSpawned >= 8) break;
    if (ledge[2] < 168) continue;
    const minX = ledge[0] + 10;
    const maxX = ledge[0] + ledge[2] - 10;
    const centerX = randomBetween(minX + 28, maxX - 28);
    if (isProtectedArea(centerX)) continue;
    if (spawnGroundEnemyAt(centerX, minX, maxX)) {
      ledgeSpawned += 1;
    }
  }

  const plantAssets = ["forestMonster1", "forestMonster2", "forestMonster3", "forestMonster4"];
  const plantAnimSets = ["plant1", "plant4", "plantWind", "blueFlower", "jumpPlant"];

  for (let i = 0; i < 72; i += 1) {
    const x = 340 + i * 268;
    const size = 54 + (i % 5) * 18;
    const assetKey = plantAssets[i % plantAssets.length];
    const layer = i % 3 === 0 ? "back" : "front";
    const y = floorTopAt(x) - (size * 0.86);
    addAmbientPlant(x, y, size, size, assetKey, layer, plantAnimSets[i % plantAnimSets.length]);
  }
  for (let i = 0; i < airPlatforms.length; i += 2) {
    const platform = airPlatforms[i];
    const pSize = 42 + (i % 4) * 12;
    addAmbientPlant(
      platform[0] + platform[2] * 0.25,
      platform[1] - pSize * 0.82,
      pSize,
      pSize,
      plantAssets[(i + 1) % plantAssets.length],
      "front",
      plantAnimSets[(i + 2) % plantAnimSets.length]
    );
  }

  // Blue plant everywhere, randomized and multiplied.
  for (const seg of floorSegments) {
    let px = seg.x + 72;
    while (px < seg.x + seg.w - 72) {
      const size = randomBetween(52, 104);
      const layer = Math.random() < 0.52 ? "back" : "front";
      addAmbientPlant(
        px + randomBetween(-20, 20),
        seg.top - size * randomBetween(0.82, 0.95),
        size * randomBetween(0.84, 1.18),
        size * randomBetween(0.9, 1.24),
        "forestMonster4",
        layer,
        "blueFlower"
      );
      px += randomBetween(156, 228);
    }
  }
  for (const platform of airPlatforms) {
    if (Math.random() > 0.35) continue;
    const size = randomBetween(44, 86);
    addAmbientPlant(
      platform[0] + randomBetween(18, platform[2] - 18) - size * 0.5,
      platform[1] - size * randomBetween(0.78, 0.92),
      size,
      size,
      "forestMonster4",
      Math.random() < 0.45 ? "back" : "front",
      "blueFlower"
    );
  }

  // Fill the cave with animated plants so it feels alive (and lighter than too many rocks).
  for (const seg of floorSegments) {
    for (let x = seg.x + 60; x < seg.x + seg.w - 60; x += 320) {
      const size = randomBetween(60, 118);
      const setIndex = Math.floor(Math.random() * plantAnimSets.length);
      addAmbientPlant(
        x + randomBetween(-24, 24),
        seg.top - size * randomBetween(0.82, 0.94),
        size * randomBetween(0.72, 1.02),
        size,
        plantAssets[Math.floor(Math.random() * plantAssets.length)],
        "back",
        plantAnimSets[setIndex]
      );
    }
  }
  for (const platform of airPlatforms) {
    if (Math.random() > 0.72) continue;
    const size = randomBetween(40, 84);
    addAmbientPlant(
      platform[0] + randomBetween(20, platform[2] - 20) - size * 0.5,
      platform[1] - size * randomBetween(0.78, 0.9),
      size,
      size,
      plantAssets[Math.floor(Math.random() * plantAssets.length)],
      "back",
      plantAnimSets[Math.floor(Math.random() * plantAnimSets.length)]
    );
  }

  const npcCandidates = [];
  for (const seg of floorSegments) {
    const slots = Math.max(1, Math.floor(seg.w / 520));
    for (let i = 0; i < slots; i += 1) {
      npcCandidates.push(seg.x + 90 + ((i + randomBetween(0.1, 0.95)) / slots) * (seg.w - 180));
    }
  }
  for (let i = 0; i < airPlatforms.length; i += 1) {
    if (Math.random() > 0.62) continue;
    const platform = airPlatforms[i];
    npcCandidates.push(platform[0] + randomBetween(28, platform[2] - 28));
  }
  let spawnedNpcs = 0;
  for (const x of shuffled(npcCandidates)) {
    if (spawnedNpcs >= 22) break;
    if (x < 730) continue;
    if (isProtectedArea(x) && Math.random() < 0.4) continue;
    const top = highestSurfaceAt(x + 30);
    const h = randomBetween(38, 88);
    const w = h * randomBetween(0.86, 1.18);
    const roam = randomBetween(90, 190);
    const assetKey = plantAssets[Math.floor(Math.random() * plantAssets.length)];
    addWorldNpc(
      x - w * 0.5,
      top - h,
      w,
      h,
      assetKey,
      clamp(x - roam, 0, LEVEL_LENGTH - 120),
      clamp(x + roam, 120, LEVEL_LENGTH)
    );
    spawnedNpcs += 1;
  }

  addWeaponItem(620, floorTopAt(620) - 46, "pistol");

  for (let i = 0; i < weaponCaveCenters.length; i += 1) {
    const centerX = weaponCaveCenters[i];
    const top = floorTopAt(centerX);
    const caveWidth = randomBetween(170, 210);
    const caveHeight = randomBetween(112, 148);
    const wallW = randomBetween(30, 38);
    const roofH = randomBetween(22, 30);
    const left = centerX - caveWidth * 0.5;
    const right = centerX + caveWidth * 0.5;
    const roofY = top - caveHeight;

    addSolid(left, roofY, wallW, caveHeight, "stone");
    addSolid(right - wallW, roofY, wallW, caveHeight, "stone");
    addSolid(left, roofY, caveWidth, roofH, "stone");

    const pickRoll = Math.random();
    const weaponId = i === 0
      ? "pistol"
      : (pickRoll < 0.46 ? "rifle" : (pickRoll < 0.8 ? "shotgun" : "pistol"));
    addWeaponItem(centerX - 26, top - 52, weaponId);
  }

  questGiver.x = 250;
  questGiver.y = floorTopAt(250) - 60;
  questGiver.bob = 0;

  for (let i = 0; i < rescueMonsters.length; i += 1) {
    const monster = rescueMonsters[i];
    monster.fixedX = rescueSafeXs[i] || (1100 + i * 980);
    monster.x = monster.fixedX;
    monster.y = floorTopAt(monster.fixedX + monster.w * 0.5) - monster.h;
    monster.rescued = false;
    monster.bob = 0;
    monster.jumpTimer = 0;
    monster.rescueFxPlayed = false;
  }

  checkpoint = { x: 140, y: 430 };
}

function nearbySolids(minX, maxX) {
  const list = [];
  for (const solid of solids) {
    if (solid.x + solid.w >= minX && solid.x <= maxX) {
      list.push(solid);
    }
  }
  return list;
}

function surfaceYAt(x, fallbackY) {
  let top = fallbackY;
  for (const solid of solids) {
    if (solid.kind === "ceiling") continue;
    if (x < solid.x - 0.1 || x > solid.x + solid.w + 0.1) continue;
    if (solid.y < top) top = solid.y;
  }
  return top;
}

function respawnPlayer() {
  player.x = checkpoint.x;
  player.y = checkpoint.y;
  player.vx = 0;
  player.vy = 0;
  player.onGround = false;
  player.jumpLock = false;
  player.coyote = 0;
  player.jumpBuffer = 0;
  player.rollTimer = 0;
  player.airRollUsed = false;
  player.pendingAirRoll = false;
  player.lastJumpTap = 0;
  player.damageStack = 0;
}

function canDamagePlayerFromFront(attackerCenterX) {
  const playerCenter = player.x + player.w * 0.5;
  if (player.facing > 0) return attackerCenterX >= playerCenter - 4;
  return attackerCenterX <= playerCenter + 4;
}

function hurtPlayer(attackerCenterX) {
  if (game.gameOver || game.win || player.invuln > 0) return;

  if (attackerCenterX !== undefined && !canDamagePlayerFromFront(attackerCenterX)) {
    player.invuln = 12;
    return;
  }

  player.damageStack += 1;
  player.invuln = 34;
  if (player.damageStack < 2) return;
  player.damageStack = 0;

  game.lives -= 1;

  if (game.lives <= 0) {
    game.lives = 0;
    game.gameOver = true;
    player.vx = 0;
    player.vy = 0;
    return;
  }

  player.invuln = 86;
  respawnPlayer();
}

function triggerMelee() {
  if (game.gameOver || game.win || player.meleeCooldown > 0) return;
  player.meleeTimer = 9;
  player.meleeCooldown = 20;
  player.meleeSwingId += 1;
}

function triggerShoot() {
  if (game.gameOver || game.win) return;
  if (player.shootCooldown > 0) return;
  if (!player.weapons[player.weaponType]) return;

  const weapon = WEAPON_STATS[player.weaponType];
  if (!weapon) return;
  if (player.ammo[player.weaponType] <= 0) return;

  player.shootCooldown = weapon.cooldown;
  player.shootFxTimer = Math.max(player.shootFxTimer, 7);
  player.ammo[player.weaponType] -= 1;

  const shootDown = controls.down;
  const bulletW = player.weaponType === "shotgun" ? 12 : 8;
  const bulletH = player.weaponType === "shotgun" ? 7 : 4;
  const shotX = shootDown
    ? player.x + player.w * 0.5 - bulletW * 0.5
    : player.x + player.w / 2 + player.facing * 30;
  const shotY = shootDown
    ? player.y + player.h * 0.82
    : player.y + player.h * 0.44;

  let autoAimVy = 0;
  if (!shootDown) {
    const shotCenterX = shotX + bulletW * 0.5;
    const shotCenterY = shotY + bulletH * 0.5;
    let bestScore = Number.POSITIVE_INFINITY;
    for (const enemy of enemies) {
      if (!enemy.alive) continue;
      const enemyCenterX = enemy.x + enemy.w * 0.5;
      const enemyCenterY = enemy.y + enemy.h * 0.5;
      const forward = (enemyCenterX - shotCenterX) * player.facing;
      if (forward < 16 || forward > 860) continue;
      const dy = enemyCenterY - shotCenterY;
      if (Math.abs(dy) > 250) continue;
      const score = forward + Math.abs(dy) * 1.35;
      if (score < bestScore) {
        bestScore = score;
        autoAimVy = clamp(dy * 0.028, -2.9, 2.9);
      }
    }
  }

  const vx = shootDown
    ? player.facing * (player.weaponType === "shotgun" ? 1.4 : 1.9)
    : player.facing * weapon.speed;
  const vy = shootDown ? weapon.speed * 0.98 : autoAimVy;

  bullets.push({
    x: shotX,
    y: shotY,
    w: bulletW,
    h: bulletH,
    vx,
    vy,
    life: player.weaponType === "shotgun" ? 114 : 142,
    damage: weapon.damage,
    tint: weapon.tint
  });
}

function getMeleeHitbox() {
  if (player.meleeTimer <= 0) return null;

  const width = 62;
  const height = 50;
  const x = player.facing > 0
    ? player.x + player.w - 4
    : player.x - width + 4;

  return {
    x,
    y: player.y + 10,
    w: width,
    h: height
  };
}

function damageEnemy(enemy, amount, knockback, swingId) {
  if (!enemy.alive) return;
  if (swingId !== undefined && enemy.lastHitSwingId === swingId) return;

  enemy.hp -= amount;
  enemy.hitFlash = 8;
  enemy.vx += knockback;

  if (swingId !== undefined) {
    enemy.lastHitSwingId = swingId;
  }

  if (enemy.hp <= 0) {
    enemy.hp = 0;
    enemy.alive = false;
    game.kills += 1;
    addExplosion("fire", enemy.x + enemy.w * 0.5, enemy.y + enemy.h * 0.32, Math.max(enemy.w, enemy.h) * 6.2);
    addExplosion("blueGas", enemy.x + enemy.w * 0.5, enemy.y + enemy.h * 0.28, Math.max(enemy.w, enemy.h) * 5.1);
  }
}

function updatePlayer(dt) {
  if (player.pendingAirRoll) triggerAirRoll();

  if (controls.jump) player.jumpBuffer = 8;
  else player.jumpBuffer = Math.max(0, player.jumpBuffer - dt);

  if (controls.attack && player.meleeCooldown <= 0) triggerMelee();
  if (controls.shoot && player.shootCooldown <= 0) triggerShoot();

  const dir = (controls.right ? 1 : 0) - (controls.left ? 1 : 0);
  let targetVx = dir * physics.speed;
  if (player.rollTimer > 0) {
    targetVx = player.facing * 11.4;
  }
  player.vx += (targetVx - player.vx) * physics.accel * dt;

  if (dir === 0 && player.rollTimer <= 0) player.vx *= Math.pow(physics.friction, dt);
  if (Math.abs(player.vx) < 0.02) player.vx = 0;

  if (player.vx > 0.08) player.facing = 1;
  if (player.vx < -0.08) player.facing = -1;

  if (player.onGround) player.coyote = 8;
  else player.coyote = Math.max(0, player.coyote - dt);

  if (player.jumpBuffer > 0 && player.coyote > 0 && !player.jumpLock) {
    player.vy = physics.jumpForce;
    player.onGround = false;
    player.coyote = 0;
    player.jumpBuffer = 0;
    player.jumpLock = true;
  }

  if (!controls.jump) player.jumpLock = false;

  const gravityScale = player.rollTimer > 0 ? 0.52 : 1;
  player.vy += physics.gravity * gravityScale * dt;
  const maxFall = player.rollTimer > 0 ? physics.maxFall * 0.78 : physics.maxFall;
  if (player.vy > maxFall) player.vy = maxFall;

  const solidsNear = nearbySolids(player.x - 220, player.x + 320);

  player.x += player.vx * dt;
  for (const solid of solidsNear) {
    if (!overlaps(player, solid)) continue;
    if (player.vx > 0) player.x = solid.x - player.w;
    if (player.vx < 0) player.x = solid.x + solid.w;
    player.vx = 0;
  }

  player.y += player.vy * dt;
  player.onGround = false;

  for (const solid of solidsNear) {
    if (!overlaps(player, solid)) continue;

    if (player.vy > 0) {
      player.y = solid.y - player.h;
      player.vy = 0;
      player.onGround = true;
    } else if (player.vy < 0) {
      player.y = solid.y + solid.h;
      player.vy = 0;
    }
  }

  if (player.onGround && player.x > checkpoint.x + 240) {
    checkpoint = {
      x: player.x,
      y: Math.min(player.y, 450)
    };
  }

  if (player.y > WORLD_BOTTOM + 260) {
    hurtPlayer();
  }

  if (player.onGround) {
    player.airRollUsed = false;
    player.pendingAirRoll = false;
  }

  if (player.onGround && Math.abs(player.vx) > 0.16) {
    player.runTime += Math.abs(player.vx) * dt;
  }

  player.invuln = Math.max(0, player.invuln - dt);
  player.meleeCooldown = Math.max(0, player.meleeCooldown - dt);
  player.shootCooldown = Math.max(0, player.shootCooldown - dt);
  player.meleeTimer = Math.max(0, player.meleeTimer - dt);
  player.shootFxTimer = Math.max(0, player.shootFxTimer - dt);
  player.rollTimer = Math.max(0, player.rollTimer - dt);
}

function updateEnemies(dt) {
  for (let i = enemies.length - 1; i >= 0; i -= 1) {
    const enemy = enemies[i];

    if (!enemy.alive) {
      enemy.deadTimer -= dt;
      if (enemy.deadTimer <= 0) enemies.splice(i, 1);
      continue;
    }

    const playerCenterX = player.x + player.w / 2;
    const enemyCenterX = enemy.x + enemy.w / 2;
    const distX = playerCenterX - enemyCenterX;
    const closeY = Math.abs(player.y - enemy.y) < 170;
    let desired = 0;
    let wantsHop = false;

    if (enemy.type === "wizard") {
      const inSpellRange = Math.abs(distX) < 560 && closeY;

      if (inSpellRange) {
        const dirToPlayer = Math.sign(distX || enemy.facing || 1);

        if (Math.abs(distX) < 210) desired = -dirToPlayer * enemy.speed * 1.2;
        else if (Math.abs(distX) > 360) desired = dirToPlayer * enemy.speed * 1.05;
        else desired = 0;

        if (enemy.fireCooldown <= 0 && enemy.burstShots <= 0) {
          enemy.burstShots = 3;
          enemy.burstDelay = 0;
          enemy.fireCooldown = 120 + Math.random() * 44;
        }
      } else {
        if (enemy.x <= enemy.minX) enemy.facing = 1;
        if (enemy.x + enemy.w >= enemy.maxX) enemy.facing = -1;
        desired = enemy.facing * enemy.speed * 0.72;
      }

      enemy.burstDelay = Math.max(0, enemy.burstDelay - dt);
      enemy.fireCooldown = Math.max(0, enemy.fireCooldown - dt);

      if (enemy.burstShots > 0 && enemy.burstDelay <= 0) {
        fireWizardBurst(enemy);
        enemy.burstShots -= 1;
        enemy.burstDelay = 24;
      }
      if (enemy.jumpCooldown <= 0 && Math.abs(distX) < 360) wantsHop = true;
      enemy.hopTime += dt * (Math.abs(enemy.vx) > 0.25 ? 0.95 : 0.6);
    } else if (enemy.type === "slime") {
      const nearPlayer = Math.abs(distX) < 430 && closeY;
      if (nearPlayer) {
        desired = Math.sign(distX || 1) * enemy.speed * 1.08;
      } else {
        if (enemy.x <= enemy.minX) enemy.facing = 1;
        if (enemy.x + enemy.w >= enemy.maxX) enemy.facing = -1;
        desired = enemy.facing * enemy.speed * 0.68;
      }
      if (enemy.jumpCooldown <= 0 && Math.abs(desired) > 0.3) wantsHop = true;
      enemy.hopTime += dt * (Math.abs(desired) > 0.18 ? 1.5 : 0.9);
    } else {
      const closeToPlayer = Math.abs(distX) < 430 && closeY;
      if (closeToPlayer) {
        desired = Math.sign(distX || 1) * enemy.speed * 1.5;
      } else {
        if (enemy.x <= enemy.minX) enemy.facing = 1;
        if (enemy.x + enemy.w >= enemy.maxX) enemy.facing = -1;
        desired = enemy.facing * enemy.speed;
      }
      if (enemy.jumpCooldown <= 0 && Math.abs(desired) > 0.9 && Math.random() < 0.012 * dt) wantsHop = true;
    }

    enemy.jumpCooldown = Math.max(0, enemy.jumpCooldown - dt);
    if (enemy.onGround && wantsHop) {
      if (enemy.type === "wizard") {
        enemy.vy = -8.2;
        enemy.jumpCooldown = 48 + Math.random() * 34;
      } else if (enemy.type === "slime") {
        enemy.vy = -6.5 - Math.random() * 1.2;
        enemy.jumpCooldown = 26 + Math.random() * 18;
      } else {
        enemy.vy = -7.8;
        enemy.jumpCooldown = 40 + Math.random() * 24;
      }
      enemy.onGround = false;
    }

    enemy.vx += (desired - enemy.vx) * 0.11 * dt;
    enemy.vy = clamp(enemy.vy + ENEMY_GRAVITY * dt, -20, ENEMY_MAX_FALL);
    const solidsNear = nearbySolids(enemy.x - 180, enemy.x + enemy.w + 180);

    enemy.x += enemy.vx * dt;
    for (const solid of solidsNear) {
      if (!overlaps(enemy, solid)) continue;
      if (enemy.vx > 0) enemy.x = solid.x - enemy.w;
      if (enemy.vx < 0) enemy.x = solid.x + solid.w;
      enemy.vx = 0;
    }

    enemy.y += enemy.vy * dt;
    enemy.onGround = false;
    for (const solid of solidsNear) {
      if (!overlaps(enemy, solid)) continue;

      if (enemy.vy > 0) {
        enemy.y = solid.y - enemy.h;
        enemy.vy = 0;
        enemy.onGround = true;
      } else if (enemy.vy < 0) {
        enemy.y = solid.y + solid.h;
        enemy.vy = 0;
      }
    }

    if (enemy.x < enemy.minX) {
      enemy.x = enemy.minX;
      enemy.vx = Math.max(0, enemy.vx);
    }
    if (enemy.x + enemy.w > enemy.maxX) {
      enemy.x = enemy.maxX - enemy.w;
      enemy.vx = Math.min(0, enemy.vx);
    }

    if (enemy.y > WORLD_BOTTOM + 120) {
      const safeX = clamp(enemy.x + enemy.w * 0.5, 40, LEVEL_LENGTH - 40);
      const top = surfaceYAt(safeX, FLOOR_Y);
      enemy.y = top - enemy.h;
      enemy.vy = 0;
      enemy.onGround = true;
    }

    const desiredFacing = enemy.vx > 0.26
      ? 1
      : (enemy.vx < -0.26 ? -1 : enemy.facing);
    if (desiredFacing !== enemy.facing) {
      enemy.turnTimer += dt;
      const turnDelay = enemy.type === "slime" ? 8 : 16;
      if (enemy.turnTimer >= turnDelay) {
        enemy.facing = desiredFacing;
        enemy.turnTimer = 0;
      }
    } else {
      enemy.turnTimer = 0;
    }

    enemy.attackCooldown = Math.max(0, enemy.attackCooldown - dt);
    enemy.hitFlash = Math.max(0, enemy.hitFlash - dt);
    enemy.animTime += dt;

    if (overlaps(player, enemy) && enemy.attackCooldown <= 0) {
      enemy.attackCooldown = enemy.type === "slime" ? 24 : 34;
      const centerNow = enemy.x + enemy.w * 0.5;
      const frontRequired = enemy.type === "wizard" || enemy.type === "skeleton";
      if (!frontRequired || canDamagePlayerFromFront(centerNow)) {
        hurtPlayer(frontRequired ? centerNow : undefined);
      }
    }
  }
}

function updateBullets(dt) {
  for (let i = bullets.length - 1; i >= 0; i -= 1) {
    const bullet = bullets[i];
    bullet.x += bullet.vx * dt;
    bullet.y += (bullet.vy || 0) * dt;
    bullet.life -= dt;

    if (
      bullet.life <= 0 ||
      bullet.x < -200 ||
      bullet.x > LEVEL_LENGTH + 200 ||
      bullet.y < -140 ||
      bullet.y > WORLD_BOTTOM + 220
    ) {
      bullets.splice(i, 1);
      continue;
    }

    let destroyed = false;
    const solidsNear = nearbySolids(bullet.x - 110, bullet.x + 110);

    for (const solid of solidsNear) {
      if (overlaps(bullet, solid)) {
        bullets.splice(i, 1);
        destroyed = true;
        break;
      }
    }
    if (destroyed) continue;

    for (const enemy of enemies) {
      if (!enemy.alive) continue;
      if (!overlaps(bullet, enemy)) continue;

      damageEnemy(enemy, bullet.damage, Math.sign(bullet.vx) * 2.2);
      bullets.splice(i, 1);
      destroyed = true;
      break;
    }

    if (destroyed) continue;
  }
}

function updateEnemyProjectiles(dt) {
  for (let i = enemyProjectiles.length - 1; i >= 0; i -= 1) {
    const bolt = enemyProjectiles[i];
    bolt.x += bolt.vx * dt;
    bolt.y += bolt.vy * dt;
    bolt.life -= dt;

    if (
      bolt.life <= 0 ||
      bolt.x < -160 ||
      bolt.x > LEVEL_LENGTH + 160 ||
      bolt.y < -120 ||
      bolt.y > WORLD_BOTTOM + 220
    ) {
      enemyProjectiles.splice(i, 1);
      continue;
    }

    let destroyed = false;
    const near = nearbySolids(bolt.x - 100, bolt.x + 100);
    for (const solid of near) {
      if (overlaps(bolt, solid)) {
        enemyProjectiles.splice(i, 1);
        destroyed = true;
        break;
      }
    }
    if (destroyed) continue;

    if (overlaps(bolt, player)) {
      if (bolt.ownerType === "wizard" && !canDamagePlayerFromFront(bolt.x + bolt.w * 0.5)) {
        enemyProjectiles.splice(i, 1);
        continue;
      }
      enemyProjectiles.splice(i, 1);
      hurtPlayer(bolt.x + bolt.w * 0.5);
    }
  }
}

function applyMeleeHits() {
  const hitbox = getMeleeHitbox();
  if (!hitbox) return;

  for (const enemy of enemies) {
    if (!enemy.alive) continue;
    if (!overlaps(hitbox, enemy)) continue;

    damageEnemy(enemy, 34, player.facing * 3.4, player.meleeSwingId);
    addExplosion("blueGas", enemy.x + enemy.w * 0.5, enemy.y + enemy.h * 0.35, Math.max(enemy.w, enemy.h) * 3.3);
  }
}

function updateItems(dt) {
  for (let i = items.length - 1; i >= 0; i -= 1) {
    const item = items[i];
    item.bob += dt;

    if (!item.picked && overlaps(player, item)) {
      if (item.type === "weapon") {
        const weaponId = item.weaponId || "pistol";
        player.weapons[weaponId] = true;
        player.hasWeapon = true;
        if (player.ammo[weaponId] < WEAPON_STATS[weaponId].ammoMax) {
          player.ammo[weaponId] = WEAPON_STATS[weaponId].ammoMax;
        }
        if (!player.weapons[player.weaponType]) {
          player.weaponType = weaponId;
        }
      }
      item.picked = true;
    }

    if (item.picked) items.splice(i, 1);
  }
}

function updateWorldNpcs(dt) {
  for (const npc of worldNpcs) {
    npc.jumpCooldown = Math.max(0, npc.jumpCooldown - dt);
    npc.bob += dt;

    if (npc.x <= npc.minX + 2) npc.facing = 1;
    if (npc.x + npc.w >= npc.maxX - 2) npc.facing = -1;

    const desired = npc.facing * npc.speed;
    npc.vx += (desired - npc.vx) * 0.1 * dt;
    npc.vy = clamp(npc.vy + ENEMY_GRAVITY * dt, -20, ENEMY_MAX_FALL);

    const near = nearbySolids(npc.x - 120, npc.x + npc.w + 120);
    npc.x += npc.vx * dt;
    for (const solid of near) {
      if (!overlaps(npc, solid)) continue;
      if (npc.vx > 0) npc.x = solid.x - npc.w;
      if (npc.vx < 0) npc.x = solid.x + solid.w;
      npc.vx = 0;
    }

    npc.y += npc.vy * dt;
    npc.onGround = false;
    for (const solid of near) {
      if (!overlaps(npc, solid)) continue;
      if (npc.vy > 0) {
        npc.y = solid.y - npc.h;
        npc.vy = 0;
        npc.onGround = true;
      } else if (npc.vy < 0) {
        npc.y = solid.y + solid.h;
        npc.vy = 0;
      }
    }

    if (npc.onGround && npc.jumpCooldown <= 0 && Math.random() < 0.008 * dt) {
      npc.vy = -6.2 - Math.random() * 2.4;
      npc.jumpCooldown = 26 + Math.random() * 50;
    }
  }
}

function updateGoal(dt) {
  questGiver.bob += dt;
  for (const plant of ambientPlants) {
    const speed = plant.layer === "back" ? 0.62 : 1;
    plant.bob += dt * speed;
    plant.sway += dt * (0.55 + speed * 0.45);
  }
  for (const monster of rescueMonsters) {
    monster.bob += dt;
    monster.jumpTimer = Math.max(0, monster.jumpTimer - dt);
  }

  if (!game.win) {
    for (const monster of rescueMonsters) {
      if (monster.rescued) continue;

      const zone = {
        x: monster.x - 24,
        y: monster.y - 16,
        w: monster.w + 48,
        h: monster.h + 34
      };

      if (overlaps(player, zone)) {
        monster.rescued = true;
        monster.jumpTimer = 86;
        monster.rescueFxPlayed = true;
      }
    }

    if (rescuedCount() === rescueMonsters.length) {
      game.win = true;
    }
  }
}

function updateExplosions(dt) {
  for (let i = explosions.length - 1; i >= 0; i -= 1) {
    const fx = explosions[i];
    const frames = effectFrames[fx.type];
    if (!frames || frames.length === 0) continue;

    fx.tick += dt;
    if (fx.tick >= 2.2) {
      fx.tick = 0;
      fx.frame += 1;
    }

    if (fx.frame >= frames.length) {
      explosions.splice(i, 1);
    }
  }
}

function updateCamera() {
  const visibleWorldWidth = canvas.width / CAMERA_ZOOM;
  const target = player.x - visibleWorldWidth * CAMERA_LEAD;
  cameraX = clamp(target, 0, LEVEL_LENGTH - visibleWorldWidth);
}

function drawBackgroundFallback() {
  const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
  gradient.addColorStop(0, "#1c5468");
  gradient.addColorStop(0.52, "#12374f");
  gradient.addColorStop(1, "#0a1d2f");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let i = 0; i < 8; i += 1) {
    const px = ((i * 280 - cameraX * 0.2) % (canvas.width + 400)) - 180;
    const py = 120 + (i % 3) * 90;
    const radius = 180 + (i % 4) * 35;
    const glow = ctx.createRadialGradient(px, py, 10, px, py, radius);
    glow.addColorStop(0, "rgba(138, 255, 240, 0.17)");
    glow.addColorStop(1, "rgba(24, 72, 90, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(px, py, radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawBackground() {
  drawBackgroundFallback();

  if (assets.background) {
    const image = assets.background;
    const scale = Math.max(canvas.height / image.height, canvas.width / image.width);
    const drawW = image.width * scale;
    const drawH = image.height * scale;
    const y = canvas.height - drawH * 0.98;
    const offset = (cameraX * 0.08) % drawW;

    ctx.save();
    ctx.globalAlpha = 0.2;
    for (let i = -1; i < 3; i += 1) {
      ctx.drawImage(image, -offset + i * drawW, y, drawW, drawH);
    }
    ctx.restore();
  }

  if (assets.worldHills) {
    const image = assets.worldHills;
    const scale = Math.max(canvas.height / image.height, canvas.width / image.width) * 1.02;
    const drawW = image.width * scale;
    const drawH = image.height * scale;
    const y = canvas.height - drawH * 0.93;
    const offset = (cameraX * 0.12) % drawW;

    ctx.save();
    ctx.globalAlpha = 0.22;
    for (let i = -1; i < 3; i += 1) {
      ctx.drawImage(image, -offset + i * drawW, y, drawW, drawH);
    }
    ctx.restore();
  }

  if (assets.worldBackDecor) {
    const image = assets.worldBackDecor;
    const scale = Math.max(canvas.height / image.height, canvas.width / image.width) * 0.9;
    const drawW = image.width * scale;
    const drawH = image.height * scale;
    const y = canvas.height - drawH * 0.84;
    const offset = (cameraX * 0.17) % drawW;

    ctx.save();
    ctx.globalAlpha = 0.16;
    for (let i = -1; i < 3; i += 1) {
      ctx.drawImage(image, -offset + i * drawW, y, drawW, drawH);
    }
    ctx.restore();
  }

  for (let i = 0; i < 11; i += 1) {
    const px = ((i * 210 - cameraX * 0.17) % (canvas.width + 260)) - 120;
    const py = 110 + (i % 5) * 85;
    const glow = ctx.createRadialGradient(px, py, 1, px, py, 16);
    glow.addColorStop(0, "rgba(212, 255, 245, 0.85)");
    glow.addColorStop(1, "rgba(212, 255, 245, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(px, py, 16, 0, Math.PI * 2);
    ctx.fill();
  }

  const haze = ctx.createLinearGradient(0, 0, 0, canvas.height);
  haze.addColorStop(0, "rgba(157, 228, 255, 0.07)");
  haze.addColorStop(1, "rgba(0, 0, 0, 0.16)");
  ctx.fillStyle = haze;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function drawMossTop(x, y, w, thickness, rocky) {
  const image = assets.worldPlatforms;
  if (!image) return false;

  const source = rocky
    ? { x: 900, y: 96, w: 920, h: 108 }
    : { x: 700, y: 1530, w: 920, h: 108 };

  const tileWidth = Math.max(52, thickness * 4.6);
  for (let dx = x; dx < x + w - 0.5; dx += tileWidth - 4) {
    const remain = x + w - dx;
    const drawW = Math.min(tileWidth, remain + 3);
    ctx.drawImage(
      image,
      source.x,
      source.y,
      source.w,
      source.h,
      dx - 1,
      y - thickness * 0.78,
      drawW + 2,
      thickness * 1.35
    );
  }

  return true;
}

function drawMossBottom(x, y, w, thickness, rocky) {
  const image = assets.worldPlatforms;
  if (!image) return false;

  const source = rocky
    ? { x: 900, y: 96, w: 920, h: 108 }
    : { x: 700, y: 1530, w: 920, h: 108 };

  const tileWidth = Math.max(52, thickness * 4.6);
  for (let dx = x; dx < x + w - 0.5; dx += tileWidth - 4) {
    const remain = x + w - dx;
    const drawW = Math.min(tileWidth, remain + 3);

    ctx.save();
    ctx.translate(dx - 1, y + thickness * 0.7);
    ctx.scale(1, -1);
    ctx.drawImage(
      image,
      source.x,
      source.y,
      source.w,
      source.h,
      0,
      0,
      drawW + 2,
      thickness * 1.25
    );
    ctx.restore();
  }
  return true;
}

function drawMossSide(x, y, h, thickness, mirror) {
  const image = assets.worldPlatforms;
  const edgeW = Math.max(7, thickness * 0.52);

  const sideX = mirror
    ? x - edgeW * 0.1
    : x - edgeW * 0.9;

  const sideGrad = ctx.createLinearGradient(sideX, y, sideX + edgeW, y);
  sideGrad.addColorStop(0, "rgba(32, 74, 52, 0.84)");
  sideGrad.addColorStop(1, "rgba(16, 36, 26, 0.86)");
  ctx.fillStyle = sideGrad;
  ctx.fillRect(sideX, y, edgeW, h);

  if (!image) return true;

  const source = { x: 700, y: 1530, w: 920, h: 108 };
  const tileHeight = Math.max(60, edgeW * 5.2);
  ctx.save();
  ctx.globalAlpha = 0.55;

  for (let dy = y; dy < y + h - 0.5; dy += tileHeight - 4) {
    const remain = y + h - dy;
    const drawH = Math.min(tileHeight, remain + 2);
    ctx.drawImage(
      image,
      source.x,
      source.y,
      source.w,
      source.h,
      sideX - 1,
      dy - 1,
      edgeW + 2,
      drawH + 2
    );
  }
  ctx.restore();
  return true;
}

function drawMossBody(x, y, w, h, dense) {
  const core = ctx.createLinearGradient(0, y, 0, y + h);
  core.addColorStop(0, dense ? "#0d1412" : "#0a1110");
  core.addColorStop(0.5, dense ? "#080d0c" : "#070b0a");
  core.addColorStop(1, "#030506");
  ctx.fillStyle = core;
  ctx.fillRect(x, y, w, h);

  if (assets.worldPlatforms) {
    const sourceBase = dense
      ? { x: 437, y: 1094, w: 1562, h: 452 }
      : { x: 20, y: 1565, w: 2014, h: 452 };
    const seed = Math.abs(Math.floor((x + 17) * 0.37 + (y + 11) * 0.53));
    const sourceW = Math.max(640, Math.floor(sourceBase.w * 0.56));
    const sourceH = sourceBase.h;
    const sourceX = sourceBase.x + (seed % Math.max(1, sourceBase.w - sourceW));
    const sourceY = sourceBase.y;

    ctx.save();
    ctx.globalAlpha = dense ? 0.16 : 0.22;
    ctx.drawImage(
      assets.worldPlatforms,
      sourceX,
      sourceY,
      sourceW,
      sourceH,
      x - 1,
      y - 1,
      w + 2,
      h + 2
    );

    if (dense) {
      ctx.globalAlpha = 0.08;
      const altX = sourceBase.x + ((seed * 3) % Math.max(1, sourceBase.w - sourceW));
      ctx.drawImage(
        assets.worldPlatforms,
        altX,
        sourceY,
        sourceW,
        sourceH,
        x - 1,
        y - 1,
        w + 2,
        h + 2
      );
    }

    ctx.restore();
  }

  return true;
}

function drawSolid(solid) {
  const x = sx(solid.x);
  const y = sy(solid.y);
  const w = sw(solid.w);
  const h = sh(solid.h);

  if (x + w < -20 || x > canvas.width + 20) return;

  if (solid.kind === "ground") {
    drawMossBody(x, y, w, h, true);

    const topH = Math.max(16, Math.min(34, sh(22)));
    drawMossTop(x, y, w, topH, false);
    drawMossBottom(x, y + h, w, topH * 0.72, false);
    drawMossSide(x, y, h, topH * 0.76, false);
    drawMossSide(x + w - topH * 0.76, y, h, topH * 0.76, true);
    return;
  }

  if (solid.kind === "ceiling") {
    drawMossBody(x, y, w, h, false);

    const underside = Math.max(10, Math.min(20, sh(13)));
    drawMossTop(x, y + h - 2, w, underside, false);
    drawMossBottom(x, y + 2, w, underside * 0.68, false);
    drawMossSide(x, y, h, underside * 0.72, false);
    drawMossSide(x + w - underside * 0.72, y, h, underside * 0.72, true);
    return;
  }

  if (solid.kind === "stone") {
    drawMossBody(x, y, w, h, false);

    const topH = Math.max(12, Math.min(26, sh(18)));
    drawMossTop(x, y, w, topH, true);
    drawMossBottom(x, y + h, w, topH * 0.65, true);
    drawMossSide(x, y, h, topH * 0.72, false);
    drawMossSide(x + w - topH * 0.72, y, h, topH * 0.72, true);
    return;
  }

  drawMossBody(x, y, w, h, false);

  const topH = Math.max(10, Math.min(20, sh(14)));
  drawMossTop(x, y, w, topH, false);
  drawMossBottom(x, y + h, w, topH * 0.65, false);
  drawMossSide(x, y, h, topH * 0.72, false);
  drawMossSide(x + w - topH * 0.72, y, h, topH * 0.72, true);
}

function drawSheetSprite(image, world, facing, fps, animTime, alpha, frameWidth, forceFrame) {
  if (!image) return false;

  const frames = frameWidth
    ? frameCountByWidth(image, frameWidth)
    : sheetFrameCount(image);
  const frameW = frameWidth || image.width / frames;
  const frameH = image.height;
  const frame = forceFrame !== undefined
    ? clamp(forceFrame, 0, frames - 1)
    : (frames > 1 ? Math.floor(animTime * fps) % frames : 0);

  const dx = sx(world.x);
  const dy = sy(world.y);
  const dw = sw(world.w);
  const dh = sh(world.h);

  const previousSmooth = ctx.imageSmoothingEnabled;

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  if (alpha !== undefined) ctx.globalAlpha = alpha;

  if (facing < 0) {
    ctx.translate(dx + dw, dy);
    ctx.scale(-1, 1);
    ctx.drawImage(image, frame * frameW, 0, frameW, frameH, 0, 0, dw, dh);
  } else {
    ctx.drawImage(image, frame * frameW, 0, frameW, frameH, dx, dy, dw, dh);
  }

  ctx.restore();
  ctx.imageSmoothingEnabled = previousSmooth;
  return true;
}

function drawCroppedSprite(image, source, world, facing, alpha) {
  if (!image || !source) return false;

  const dx = sx(world.x);
  const dy = sy(world.y);
  const dw = sw(world.w);
  const dh = sh(world.h);

  const previousSmooth = ctx.imageSmoothingEnabled;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  if (alpha !== undefined) ctx.globalAlpha = alpha;

  if (facing < 0) {
    ctx.translate(dx + dw, dy);
    ctx.scale(-1, 1);
    ctx.drawImage(
      image,
      source.x,
      source.y,
      source.w,
      source.h,
      0,
      0,
      dw,
      dh
    );
  } else {
    ctx.drawImage(
      image,
      source.x,
      source.y,
      source.w,
      source.h,
      dx,
      dy,
      dw,
      dh
    );
  }

  ctx.restore();
  ctx.imageSmoothingEnabled = previousSmooth;
  return true;
}

function drawPlayer() {
  const rolling = player.rollTimer > 0;
  const moving = Math.abs(player.vx) > 0.22 && player.onGround;
  let selectedSprite;
  if (rolling) {
    selectedSprite = assets.pandaRoll || assets.pandaRun || assets.pandaIdle || assets.pandaDefault;
  } else if (player.meleeTimer > 0) {
    selectedSprite = assets.pandaMelee || assets.pandaRun || assets.pandaIdle || assets.pandaDefault;
  } else if (moving) {
    selectedSprite = assets.pandaRun || assets.pandaDefault || assets.pandaIdle;
  } else {
    selectedSprite = assets.pandaIdle || assets.pandaDefault || assets.pandaRun;
  }

  const spriteSize = Math.max(player.w, player.h) * PLAYER_DRAW_SCALE;
  const worldRect = {
    x: player.x + player.w / 2 - spriteSize / 2,
    y: player.y + player.h - spriteSize + (rolling ? 12 : 8),
    w: spriteSize,
    h: spriteSize
  };

  const alpha = player.invuln > 0 && Math.floor(player.invuln * 0.35) % 2 === 0 ? 0.5 : 1;

  if (selectedSprite) {
    const animFps = rolling
      ? 22
      : (player.meleeTimer > 0 ? 16 : (moving ? 10 : 5));
    const animTime = rolling
      ? (18 - player.rollTimer) * 0.44
      : (
        player.meleeTimer > 0
          ? (player.meleeSwingId * 0.42 + (9 - player.meleeTimer) * 0.18)
          : player.runTime * 0.06
      );
    drawSheetSprite(
      selectedSprite,
      worldRect,
      player.facing,
      animFps,
      animTime,
      alpha,
      64
    );
  } else {
    const x = sx(player.x);
    const y = sy(player.y);
    const w = sw(player.w);
    const h = sh(player.h);

    ctx.save();
    if (alpha < 1) ctx.globalAlpha = alpha;
    ctx.fillStyle = "#141414";
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = "#f0f0f0";
    ctx.fillRect(x + w * 0.14, y + h * 0.12, w * 0.72, h * 0.6);
    ctx.restore();
  }

  if (playerName) {
    const nameText = playerName;
    ctx.save();
    ctx.font = "bold 14px Trebuchet MS";
    const nameW = ctx.measureText(nameText).width;
    const tagX = sx(player.x + player.w / 2) - nameW * 0.5 - 8;
    const tagY = sy(player.y - 20);
    ctx.fillStyle = "rgba(8, 16, 24, 0.72)";
    ctx.fillRect(tagX, tagY - 14, nameW + 16, 18);
    ctx.fillStyle = "#e6f6ff";
    ctx.fillText(nameText, tagX + 8, tagY);
    ctx.restore();
  }

  if (!rolling && player.hasWeapon && player.weapons[player.weaponType]) {
    const weapon = WEAPON_STATS[player.weaponType];
    const shooting = player.shootFxTimer > 0;
    const weaponImage = shooting
      ? (assets[weapon.shootAsset] || assets[weapon.fullAsset])
      : (assets[weapon.fullAsset] || assets[weapon.shootAsset]);

    if (weaponImage) {
      const weaponRect = {
        x: player.x + player.w / 2 + (player.facing > 0 ? 8 : -(weapon.holdW + 8)),
        y: player.y + player.h * 0.42,
        w: weapon.holdW,
        h: weapon.holdH
      };

      drawSheetSprite(
        weaponImage,
        weaponRect,
        player.facing,
        shooting ? weapon.shootFps : 10,
        player.runTime * 0.08,
        1,
        shooting ? weapon.shootFrameWidth : weapon.fullFrameWidth,
        shooting ? undefined : 0
      );
    }
  }

  if (player.meleeTimer > 0) {
    const fistX = player.facing > 0
      ? sx(player.x + player.w + 8)
      : sx(player.x - 20);
    const fistY = sy(player.y + 28);

    ctx.fillStyle = "rgba(255, 228, 133, 0.75)";
    ctx.beginPath();
    ctx.arc(fistX, fistY, sw(11), 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawEnemy(enemy) {
  let worldRect;
  let drewSprite = false;

  if (enemy.type === "wizard") {
    const jump = Math.abs(Math.sin(enemy.hopTime * 0.2)) * 9;
    const spriteH = enemy.h * ENEMY_DRAW_SCALE * 0.76;
    const spriteW = spriteH * 0.66;
    worldRect = {
      x: enemy.x + enemy.w / 2 - spriteW / 2,
      y: enemy.y + enemy.h - spriteH + 12 - jump,
      w: spriteW,
      h: spriteH
    };

    const moving = Math.abs(enemy.vx) > 0.24;
    const sprite = moving
      ? (assets.wizardWalk || assets.wizardIdle)
      : (assets.wizardIdle || assets.wizardWalk);
    const source = moving
      ? { x: 178, y: 124, w: 154, h: 271 }
      : { x: 178, y: 124, w: 154, h: 278 };

    drewSprite = drawCroppedSprite(
      sprite,
      source,
      worldRect,
      enemy.facing,
      enemy.hitFlash > 0 ? 0.78 : 1
    );
  } else if (enemy.type === "slime") {
    const jump = Math.abs(Math.sin(enemy.hopTime * 0.22)) * 8;
    const spriteH = enemy.h * 1.5;
    const spriteW = spriteH * (enemy.variant === "orange" ? 1.58 : 1.45);
    worldRect = {
      x: enemy.x + enemy.w / 2 - spriteW / 2,
      y: enemy.y + enemy.h - spriteH + 9 - jump,
      w: spriteW,
      h: spriteH
    };

    const sprite = enemy.variant === "orange"
      ? assets.slimeOrange
      : assets.slimeGreen;
    const frameW = enemy.variant === "orange" ? 510 : 376;
    const fps = Math.abs(enemy.vx) > 0.25 ? 12 : 8;
    drewSprite = drawSheetSprite(
      sprite,
      worldRect,
      enemy.facing,
      fps,
      enemy.animTime * 0.04,
      enemy.hitFlash > 0 ? 0.78 : 1,
      frameW
    );
  } else {
    const spriteH = enemy.h * ENEMY_DRAW_SCALE;
    const spriteW = spriteH * 1.5;
    worldRect = {
      x: enemy.x + enemy.w / 2 - spriteW / 2,
      y: enemy.y + enemy.h - spriteH + 4,
      w: spriteW,
      h: spriteH
    };

    let sprite = assets.skeletonWalk || assets.skeletonIdle;
    let fps = 8;
    let animScale = 0.014;

    if (enemy.attackCooldown > 22 && assets.skeletonAttack) {
      sprite = assets.skeletonAttack;
      fps = 12;
      animScale = 0.022;
    } else if (Math.abs(enemy.vx) < 0.2 && assets.skeletonIdle) {
      sprite = assets.skeletonIdle;
      fps = 6;
      animScale = 0.012;
    } else {
      animScale = 0.017;
    }

    drewSprite = drawSheetSprite(
      sprite,
      worldRect,
      enemy.facing,
      fps,
      enemy.animTime * animScale,
      enemy.hitFlash > 0 ? 0.7 : 1,
      96
    );
  }

  if (!drewSprite) {
    ctx.fillStyle = enemy.hitFlash > 0
      ? "#ff99f0"
      : (
        enemy.type === "wizard"
          ? "#a9a3cc"
          : (enemy.type === "slime" ? "#84d77f" : "#d4d7de")
      );
    ctx.fillRect(sx(enemy.x), sy(enemy.y), sw(enemy.w), sh(enemy.h));
  }

  const barW = sw(enemy.w);
  const barH = Math.max(5, sh(6));
  const barX = sx(enemy.x);
  const barY = sy(enemy.y - 14);

  ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
  ctx.fillRect(barX, barY, barW, barH);

  ctx.fillStyle = enemy.type === "wizard"
    ? "#b36bff"
    : (enemy.type === "slime" ? "#63e182" : "#ff5766");
  ctx.fillRect(barX + 1, barY + 1, (barW - 2) * (enemy.hp / enemy.maxHp), barH - 2);
}

function drawItems() {
  for (const item of items) {
    const bob = Math.sin(item.bob * 0.18) * 4;
    const worldRect = {
      x: item.x,
      y: item.y + bob,
      w: item.w,
      h: item.h
    };

    if (item.type === "weapon") {
      const weapon = WEAPON_STATS[item.weaponId || "pistol"];
      const asset = assets[weapon.itemAsset];

      if (asset) {
        const frameWidth = weapon.itemFrameWidth || asset.height;
        drawSheetSprite(asset, worldRect, 1, 8, item.bob * 0.05, 1, frameWidth);
        continue;
      }

      ctx.fillStyle = "#ffd565";
      ctx.fillRect(sx(worldRect.x), sy(worldRect.y), sw(worldRect.w), sh(worldRect.h));
      continue;
    }

    ctx.fillStyle = "#ffd565";
    ctx.fillRect(sx(worldRect.x), sy(worldRect.y), sw(worldRect.w), sh(worldRect.h));
  }
}

function drawAmbientPlants() {
  for (const plant of ambientPlants) {
    if (plant.layer === "back") continue;
    const bob = Math.sin(plant.bob * 0.12) * 4;
    const sway = Math.sin(plant.sway * 0.08) * plant.swayAmp;
    const worldRect = {
      x: plant.x + sway,
      y: plant.y + bob,
      w: plant.w,
      h: plant.h
    };

    const frames = plant.animSet ? plantAnimFrames[plant.animSet] : null;
    const animImage = frames && frames.length > 0
      ? frames[Math.floor(plant.bob * plant.animRate) % frames.length]
      : null;
    const sprite = animImage || assets[plant.assetKey] || assets.forestMonster4;
    if (sprite && sprite.complete) {
      drawSheetSprite(sprite, worldRect, 1, 5, plant.bob * 0.05, 0.9);
      continue;
    }

    ctx.fillStyle = "rgba(93, 195, 133, 0.72)";
    ctx.fillRect(sx(worldRect.x), sy(worldRect.y), sw(worldRect.w), sh(worldRect.h));
  }
}

function drawBackgroundPlants() {
  for (const plant of ambientPlants) {
    if (plant.layer !== "back") continue;

    const frames = plant.animSet ? plantAnimFrames[plant.animSet] : null;
    const animImage = frames && frames.length > 0
      ? frames[Math.floor(plant.bob * plant.animRate) % frames.length]
      : null;
    const sprite = animImage || assets[plant.assetKey] || assets.forestMonster4;
    if (!sprite) continue;

    const bob = Math.sin(plant.bob * 0.1) * 7;
    const sway = Math.sin(plant.sway * 0.06) * (plant.swayAmp * 3.2);
    const parallaxX = (plant.x - cameraX * 0.58) * CAMERA_ZOOM + sway;
    const drawW = sw(plant.w * 1.72);
    const drawH = sh(plant.h * 1.72);
    const drawX = parallaxX - drawW * 0.26;
    const drawY = sy(plant.y + bob) - drawH * 0.08;

    ctx.save();
    ctx.globalAlpha = 0.32;
    const spriteFrames = sheetFrameCount(sprite);
    const frameW = sprite.width / spriteFrames;
    const frame = spriteFrames > 1
      ? Math.floor(plant.bob * 0.3) % spriteFrames
      : 0;
    ctx.drawImage(sprite, frame * frameW, 0, frameW, sprite.height, drawX, drawY, drawW, drawH);
    ctx.restore();
  }
}

function drawRockDecor(layer) {
  const sheet = assets.worldHazards;
  if (!sheet) return;

  for (const rock of rockDecor) {
    if (rock.layer !== layer) continue;
    const drawX = sx(rock.x);
    const drawW = sw(rock.w);
    if (drawX + drawW < -80 || drawX > canvas.width + 80) continue;

    const source = ROCK_SOURCES[rock.sourceIndex] || ROCK_SOURCES[0];
    const rect = {
      x: rock.x,
      y: rock.y,
      w: rock.w,
      h: rock.h
    };
    drawCroppedSprite(sheet, source, rect, 1, rock.alpha);
  }
}

function drawBullets() {
  for (const bullet of bullets) {
    const worldRect = {
      x: bullet.x,
      y: bullet.y,
      w: bullet.w,
      h: bullet.h
    };

    const dx = sx(worldRect.x);
    const dy = sy(worldRect.y);
    const dw = sw(worldRect.w);
    const dh = sh(worldRect.h);

    if (assets.bullet) {
      drawSheetSprite(assets.bullet, worldRect, bullet.vx >= 0 ? 1 : -1, 1, 0, 1, 16, 0);

      ctx.save();
      ctx.globalCompositeOperation = "source-atop";
      ctx.fillStyle = bullet.tint || "rgba(255, 215, 74, 0.96)";
      ctx.fillRect(dx, dy, dw, dh);
      ctx.restore();
    } else {
      ctx.fillStyle = bullet.tint || "#ffd44c";
      ctx.fillRect(dx, dy, dw, dh);
    }

    ctx.save();
    ctx.fillStyle = bullet.tint || "rgba(255, 220, 120, 0.55)";
    ctx.beginPath();
    ctx.arc(dx + dw / 2, dy + dh / 2, Math.max(3, dw * 0.58), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawEnemyProjectiles() {
  for (const bolt of enemyProjectiles) {
    const dx = sx(bolt.x);
    const dy = sy(bolt.y);
    const dw = sw(bolt.w);
    const dh = sh(bolt.h);

    const glow = ctx.createRadialGradient(
      dx + dw / 2,
      dy + dh / 2,
      1,
      dx + dw / 2,
      dy + dh / 2,
      Math.max(10, dw * 1.6)
    );
    glow.addColorStop(0, "rgba(233, 178, 255, 0.96)");
    glow.addColorStop(1, "rgba(134, 58, 214, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(dx + dw / 2, dy + dh / 2, Math.max(10, dw * 1.6), 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#d496ff";
    ctx.beginPath();
    ctx.arc(dx + dw / 2, dy + dh / 2, Math.max(3, dw * 0.42), 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawExplosions() {
  for (const fx of explosions) {
    const frames = effectFrames[fx.type];
    if (!frames || frames.length === 0) continue;

    const frameIndex = clamp(fx.frame, 0, frames.length - 1);
    const image = frames[frameIndex];
    if (!image || !image.complete) continue;

    const worldRect = {
      x: fx.x - fx.size * 0.5,
      y: fx.y - fx.size * 0.72,
      w: fx.size,
      h: fx.size
    };

    drawSheetSprite(image, worldRect, 1, 1, 0, 0.95, image.width, 0);
  }
}

function drawQuestGiver() {
  const bob = Math.sin(questGiver.bob * 0.12) * 2;
  const spriteH = questGiver.h * ENEMY_DRAW_SCALE;
  const spriteW = spriteH * 1.5;
  const worldRect = {
    x: questGiver.x + questGiver.w / 2 - spriteW / 2,
    y: questGiver.y + questGiver.h - spriteH + 4 + bob,
    w: spriteW,
    h: spriteH
  };

  if (!drawSheetSprite(assets.skeletonIdle, worldRect, -1, 5, questGiver.bob * 0.05, 0.95, 96)) {
    ctx.fillStyle = "#b5bdca";
    ctx.fillRect(sx(worldRect.x), sy(worldRect.y), sw(worldRect.w), sh(worldRect.h));
  }

  const messageX = sx(questGiver.x - 20);
  const messageY = sy(questGiver.y - 34);
  const messageW = 390;
  const messageH = 52;

  ctx.fillStyle = "rgba(10, 18, 28, 0.72)";
  ctx.fillRect(messageX, messageY, messageW, messageH);
  ctx.strokeStyle = "rgba(200, 230, 255, 0.46)";
  ctx.strokeRect(messageX, messageY, messageW, messageH);

  ctx.fillStyle = "#ffffff";
  ctx.font = "16px Trebuchet MS";
  ctx.fillText("Ramii Esqueleting: Anda y salva", messageX + 12, messageY + 22);
  ctx.fillText("a tus amigos del bosque magico.", messageX + 12, messageY + 42);
}

function drawRescueMonsters() {
  for (const monster of rescueMonsters) {
    const bob = monster.rescued ? Math.sin(monster.bob * 0.14) * 1.5 : 0;
    const jumpProgress = monster.rescued
      ? clamp(1 - monster.jumpTimer / 86, 0, 1)
      : 0;
    const jump = monster.rescued
      ? Math.sin(jumpProgress * Math.PI) * 22
      : 0;
    const rescuedScale = monster.rescued ? 0.74 : 1;
    const drawW = monster.w * rescuedScale;
    const drawH = monster.h * rescuedScale;
    const worldRect = {
      x: monster.x + (monster.w - drawW) * 0.5,
      y: monster.y + bob - jump + (monster.h - drawH),
      w: drawW,
      h: drawH
    };

    const cageRect = {
      x: monster.x - 12,
      y: monster.y - 18,
      w: monster.w + 24,
      h: monster.h + 24
    };

    if (!monster.rescued) {
      const cbx = sx(cageRect.x);
      const cby = sy(cageRect.y);
      const cbw = sw(cageRect.w);
      const cbh = sh(cageRect.h);

      ctx.fillStyle = "rgba(8, 11, 15, 0.55)";
      ctx.fillRect(cbx, cby, cbw, cbh);
      ctx.fillStyle = "rgba(132, 157, 175, 0.2)";
      ctx.fillRect(cbx, cby, cbw, sh(8));
    }

    const sprite = monster.rescued
      ? (assets.redSlime || assets[monster.assetKey] || assets.forestMonster4)
      : (assets[monster.assetKey] || assets.forestMonster4);
    if (sprite) {
      drawSheetSprite(sprite, worldRect, 1, monster.rescued ? 10 : 6, monster.bob * 0.05, 1);
    } else {
      ctx.fillStyle = monster.rescued ? "#78ff9c" : "#8cd57a";
      ctx.fillRect(sx(worldRect.x), sy(worldRect.y), sw(worldRect.w), sh(worldRect.h));
    }

    const dx = sx(worldRect.x);
    const dy = sy(worldRect.y);
    const dw = sw(worldRect.w);
    const dh = sh(worldRect.h);

    if (sprite) {
      ctx.save();
      ctx.globalCompositeOperation = "source-atop";
      ctx.fillStyle = monster.rescued
        ? "rgba(124, 255, 160, 0.32)"
        : "rgba(255, 236, 160, 0.22)";
      ctx.fillRect(dx, dy, dw, dh);
      ctx.restore();
    }

    if (!monster.rescued) {
      const cbx = sx(cageRect.x);
      const cby = sy(cageRect.y);
      const cbw = sw(cageRect.w);
      const cbh = sh(cageRect.h);
      const bars = 4;
      ctx.strokeStyle = "rgba(192, 222, 238, 0.55)";
      ctx.lineWidth = 2;
      ctx.strokeRect(cbx, cby, cbw, cbh);
      for (let i = 1; i <= bars; i += 1) {
        const bx = cbx + (cbw / (bars + 1)) * i;
        ctx.beginPath();
        ctx.moveTo(bx, cby + 2);
        ctx.lineTo(bx, cby + cbh - 2);
        ctx.stroke();
      }

      ctx.fillStyle = "#ffffff";
      ctx.font = "13px Trebuchet MS";
      ctx.fillText("Ayudame", cbx - 2, cby - 8);
    }
  }
}

function drawWorldNpcs() {
  for (const npc of worldNpcs) {
    const jumpLift = npc.onGround ? 0 : 6;
    const worldRect = {
      x: npc.x,
      y: npc.y - jumpLift,
      w: npc.w,
      h: npc.h
    };

    const sprite = assets[npc.assetKey] || assets.forestMonster4;
    if (sprite) {
      drawSheetSprite(sprite, worldRect, npc.facing, 6, npc.bob * 0.08, 0.9);
    } else {
      ctx.fillStyle = "rgba(124, 230, 170, 0.75)";
      ctx.fillRect(sx(worldRect.x), sy(worldRect.y), sw(worldRect.w), sh(worldRect.h));
    }
  }
}

function drawHeart(x, y, size, filled) {
  ctx.save();
  ctx.translate(x, y);
  const s = size / 20;
  ctx.scale(s, s);

  ctx.fillStyle = filled ? "#ef4e6d" : "rgba(239, 78, 109, 0.25)";
  ctx.strokeStyle = filled ? "#7d1731" : "rgba(125, 23, 49, 0.45)";
  ctx.lineWidth = 1.8;

  ctx.beginPath();
  ctx.moveTo(10, 18);
  ctx.bezierCurveTo(10, 18, 2, 12, 2, 7);
  ctx.bezierCurveTo(2, 3.4, 4.9, 1.5, 8.1, 1.5);
  ctx.bezierCurveTo(9.9, 1.5, 11.3, 2.2, 12.2, 3.4);
  ctx.bezierCurveTo(13.1, 2.2, 14.5, 1.5, 16.3, 1.5);
  ctx.bezierCurveTo(19.5, 1.5, 22.3, 3.4, 22.3, 7);
  ctx.bezierCurveTo(22.3, 12, 14.4, 18, 14.4, 18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function drawHud() {
  ctx.fillStyle = "rgba(8, 16, 24, 0.52)";
  ctx.fillRect(16, 14, 640, 118);
  ctx.fillRect(canvas.width - 360, 14, 344, 98);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 30px Trebuchet MS";
  ctx.fillText("Panda Typeeeshy", 28, 46);
  ctx.font = "bold 16px Trebuchet MS";
  ctx.fillStyle = "#cde9f5";
  ctx.fillText(`Jugador: ${playerName}`, 30, 66);

  const selected = WEAPON_STATS[player.weaponType];
  const weaponLabel = player.hasWeapon
    ? `Arma ${selected.label}: ${player.ammo[player.weaponType]}/${selected.ammoMax}`
    : "Arma: busca la pistola";
  ctx.font = "20px Trebuchet MS";
  ctx.fillStyle = "#ffffff";
  ctx.fillText(weaponLabel, 28, 88);
  ctx.font = "16px Trebuchet MS";
  ctx.fillText("N golpea | M dispara | S/Abajo + M dispara abajo | B cambia arma", 28, 110);

  for (let i = 0; i < MAX_LIVES; i += 1) {
    drawHeart(canvas.width - 340 + i * 56, 34, 36, i < game.lives);
  }

  ctx.fillStyle = "#ffffff";
  ctx.font = "19px Trebuchet MS";
  const aliveEnemies = enemies.filter((e) => e.alive).length;
  ctx.fillText(`Enemigos: ${aliveEnemies}`, canvas.width - 338, 84);
  ctx.fillText(`Rescatados: ${rescuedCount()}/${rescueMonsters.length}`, canvas.width - 338, 58);

  if (game.debug) {
    ctx.fillStyle = "#8dffbe";
    ctx.font = "18px Consolas";
    ctx.fillText("DEBUG ON (F3)", canvas.width - 178, 43);
  }
}

function drawDebug() {
  if (!game.debug) return;

  const melee = getMeleeHitbox();

  ctx.strokeStyle = "rgba(0, 245, 255, 0.8)";
  ctx.lineWidth = 1;
  ctx.strokeRect(sx(player.x), sy(player.y), sw(player.w), sh(player.h));

  if (melee) {
    ctx.strokeStyle = "rgba(255, 210, 0, 0.9)";
    ctx.strokeRect(sx(melee.x), sy(melee.y), sw(melee.w), sh(melee.h));
  }

  ctx.strokeStyle = "rgba(255, 80, 80, 0.7)";
  for (const enemy of enemies) {
    if (!enemy.alive) continue;
    ctx.strokeRect(sx(enemy.x), sy(enemy.y), sw(enemy.w), sh(enemy.h));
  }

  ctx.fillStyle = "#ffffff";
  ctx.font = "16px Consolas";
  const lines = [
    `fps: ${game.fps.toFixed(1)}`,
    `x: ${player.x.toFixed(1)} y: ${player.y.toFixed(1)}`,
    `vx: ${player.vx.toFixed(2)} vy: ${player.vy.toFixed(2)}`,
    `shots: ${bullets.length} magic: ${enemyProjectiles.length}`,
    `weapon: ${player.weaponType} ammo:${player.ammo[player.weaponType]} melee:${player.meleeTimer.toFixed(1)}`,
    `rescued: ${rescuedCount()}/${rescueMonsters.length}`
  ];

  for (let i = 0; i < lines.length; i += 1) {
    ctx.fillText(lines[i], 20, 142 + i * 20);
  }
}

function drawOverlay() {
  if (!game.gameOver && !game.win) return;

  ctx.fillStyle = "rgba(8, 14, 22, 0.62)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.textAlign = "center";
  ctx.fillStyle = "#ffffff";

  if (game.win) {
    ctx.font = "bold 60px Trebuchet MS";
    ctx.fillText("MISION COMPLETA", canvas.width / 2, canvas.height / 2 - 36);
    ctx.font = "bold 34px Trebuchet MS";
    ctx.fillText(`${playerName}, salvaste a los monstruos del bosque magico`, canvas.width / 2, canvas.height / 2 + 10);
    ctx.font = "26px Trebuchet MS";
    ctx.fillText("Presiona R para jugar de nuevo", canvas.width / 2, canvas.height / 2 + 62);
  } else {
    ctx.font = "bold 60px Trebuchet MS";
    ctx.fillText("GAME OVER", canvas.width / 2, canvas.height / 2 - 24);
    ctx.font = "26px Trebuchet MS";
    ctx.fillText("Presiona R para reiniciar", canvas.width / 2, canvas.height / 2 + 28);
  }

  ctx.textAlign = "left";
}

function drawWorld() {
  drawBackground();
  drawBackgroundPlants();
  drawRockDecor("back");

  for (const solid of solids) {
    drawSolid(solid);
  }

  drawRockDecor("front");
  drawAmbientPlants();
  drawQuestGiver();
  drawItems();
  drawRescueMonsters();
  drawWorldNpcs();

  for (const enemy of enemies) {
    drawEnemy(enemy);
  }

  drawBullets();
  drawEnemyProjectiles();
  drawExplosions();
  drawPlayer();
  drawHud();
  drawDebug();
  drawOverlay();
}

function restartLevel() {
  game.lives = MAX_LIVES;
  game.gameOver = false;
  game.win = false;
  game.kills = 0;

  player.x = 140;
  player.y = 430;
  player.vx = 0;
  player.vy = 0;
  player.onGround = false;
  player.jumpLock = false;
  player.facing = 1;
  player.runTime = 0;
  player.rollTimer = 0;
  player.airRollUsed = false;
  player.pendingAirRoll = false;
  player.lastJumpTap = 0;
  player.coyote = 0;
  player.jumpBuffer = 0;
  player.invuln = 0;
  player.damageStack = 0;
  player.hasWeapon = false;
  player.weapons.pistol = false;
  player.weapons.rifle = false;
  player.weapons.shotgun = false;
  player.weaponType = "pistol";
  player.ammo.pistol = 0;
  player.ammo.rifle = 0;
  player.ammo.shotgun = 0;
  player.meleeTimer = 0;
  player.meleeCooldown = 0;
  player.meleeSwingId = 0;
  player.shootCooldown = 0;
  player.shootFxTimer = 0;

  buildLevel();
  respawnPlayer();
  updateCamera();
}

function update(dt) {
  if (!game.gameOver && !game.win) {
    updatePlayer(dt);
    updateEnemies(dt);
    applyMeleeHits();
    updateBullets(dt);
    updateEnemyProjectiles(dt);
    updateItems(dt);
    updateGoal(dt);
    updateWorldNpcs(dt);
    updateExplosions(dt);
    updateCamera();
  } else {
    player.invuln = Math.max(0, player.invuln - dt);
    updateExplosions(dt);
  }
}

let lastTime = 0;
function tick(time) {
  const elapsed = Math.min(time - lastTime || 16.67, 33.34);
  lastTime = time;
  const dt = elapsed / 16.67;

  const instantFps = 1000 / elapsed;
  game.fps = game.fps * 0.9 + instantFps * 0.1;

  update(dt);
  drawWorld();
  requestAnimationFrame(tick);
}

setupInput();
setupTouchControls();
loadOptionalAssets();
loadEffectFrames();
loadPlantFrames();
askPlayerName();
restartLevel();
requestAnimationFrame(tick);
