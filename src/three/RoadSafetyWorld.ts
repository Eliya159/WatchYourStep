import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { soundEngine } from '../audio/soundEngine';
import { getAvatarDef, normalizeAvatarId } from '../game/avatars';
import { getLevelConfig, getOpenWorldLevelConfig } from '../game/levels';
import {
  checkVehicleCollision,
  checkVictoryReached,
  clampScore,
  computeRouteProgress,
  detectOpenWorldZone,
  evaluatePositionSafety,
  findNearbyCrosswalk,
  findNearbyParkedVehicle,
  getBestScore,
  getBusStopState,
  getCrossingComboMultiplier,
  getRouteCameraYaw,
  getTrafficLightPhase,
  getVehicleStopMargin,
  getWeatherVisibilityScoreBonus,
  isPointInRect,
  OpenWorldZoneId,
  resolveDecisionChoice,
  resolveWalkablePosition,
  saveBestScore,
  VehicleBox,
} from '../game/rules';
import {
  ActiveBusStopHud,
  ActiveQuestHud,
  ActiveWeather,
  AmbientCyclistDef,
  AvatarId,
  BikeStationDef,
  BoostKind,
  BusStopDef,
  BusStopPhase,
  ContextActionKind,
  DailyMissionDef,
  DailyMissionKind,
  DeliveryQuestDef,
  DifficultyId,
  EquippedAccessories,
  FeedbackBanner,
  GameMode,
  GameOutcome,
  GameState,
  HudSnapshot,
  LevelConfig,
  LightPhase,
  MissionStatus,
  NeighborDef,
  NeighborPromptHud,
  PatrolHudState,
  PatrolStationDef,
  RectZone,
  RideVehicleKind,
  RoadOrientation,
  RoadZone,
  RoundaboutDef,
  SecretStarDef,
  SignCheckpointDef,
  SportsHudState,
  SportsStationDef,
  WeatherMode,
} from '../game/types';
import {
  ActiveBusStopRig,
  AmbientCyclistRig,
  BikeStationRig,
  createActiveBusStopMesh,
  createAmbientCyclistMesh,
  createBikeStationMesh,
  createBoostPadMesh,
  createBuilding,
  createCartoonKid,
  createCartoonVehicle,
  createCoinMesh,
  createCompanionPet,
  createCrossingGuard,
  createCurbRampMesh,
  createEscortCompanion,
  createFlowerClusterMesh,
  createGoalArch,
  createHelmetStationMesh,
  createLibraryMesh,
  createMagnetPickupMesh,
  createMarketStallMesh,
  createNeighborRig,
  createParkBenchMesh,
  createParkedHazardVehicle,
  createParkGazeboMesh,
  createPatrolStationMesh,
  createPedestrianNpc,
  createPlaygroundMesh,
  createPlazaFountainMesh,
  createQuestMarkerRig,
  createRoadSign,
  createRoundaboutMesh,
  createSafetyPosterBoardMesh,
  createSecretStarMesh,
  createSoccerGoalMesh,
  createSportsBallMesh,
  createSportsCourtMesh,
  createSportsStationRingMesh,
  createStarPickupMesh,
  createStreetLamp,
  createTrafficLight,
  createTree,
  createVestPickupMesh,
  FountainRig,
  KidRig,
  NeighborRig,
  PatrolStationRig,
  PetRig,
  QuestMarkerRig,
  SecretStarRig,
  TrafficLightRig,
  TreePalette,
  VehicleRig,
} from './models';
import {
  createAsphaltBumpMap,
  createAsphaltTexture,
  createBannerTexture,
  createBikeLaneTexture,
  createBusStopSignTexture,
  createFabricWeaveBumpMap,
  createGrassTexture,
  createPedestrianSignalTexture,
  createRoadSignTexture,
  createRoofTileMaps,
  createSafetyPosterTexture,
  createShopSignTexture,
  createSidewalkArrowTexture,
  createSidewalkBumpMap,
  createSidewalkTexture,
  createStonePlinthMaps,
  createWallStuccoMaps,
  createWoodGrainBumpMap,
} from './textures';

interface ActiveVehicle {
  rig: VehicleRig;
  orientation: RoadOrientation;
  laneCoord: number; // Z if horizontal, X if vertical
  pos: number; // X if horizontal, Z if vertical
  direction: 1 | -1;
  baseSpeed: number;
  currentSpeed: number;
  roadId: string;
  cwMin: number;
  cwMax: number;
  worldHalfWidth: number;
  worldHalfDepth: number;
}

interface ActiveStar {
  id: string;
  labelHe: string;
  x: number;
  z: number;
  mesh: THREE.Group;
  collected: boolean;
}

interface ActiveCoin {
  id: string;
  origX: number;
  origZ: number;
  x: number;
  z: number;
  value: number;
  mesh: THREE.Group;
  collected: boolean;
  respawnTimer: number;
}

interface ActiveMagnet {
  id: string;
  x: number;
  z: number;
  mesh: THREE.Group;
  collected: boolean;
  respawnTimer: number;
}

interface ActiveCheckpoint {
  def: SignCheckpointDef;
  group: THREE.Group;
  ring: THREE.Mesh;
  resolved: boolean;
}

interface ActiveLight {
  roadId: string;
  rig: TrafficLightRig;
  lastPhase: LightPhase;
  centerX: number;
  centerZ: number;
}

interface ActiveNpc {
  group: THREE.Group;
  leftLeg: THREE.Object3D;
  rightLeg: THREE.Object3D;
  leftArm: THREE.Object3D;
  rightArm: THREE.Object3D;
  roadId: string;
  axis: 'x' | 'z';
  startCoord: number;
  endCoord: number;
  fixedCoord: number;
  dir: 1 | -1;
  progress: number; // 0..1 across crosswalk
  baseRotY: number;
}

interface ParticleSlot {
  active: boolean;
  life: number;
  maxLife: number;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  scale: number;
}

interface ActiveBoostPad {
  id: string;
  kind: BoostKind;
  x: number;
  z: number;
  durationSec: number;
  mesh: THREE.Group;
  collected: boolean;
  respawnTimer: number;
}

interface TrailSlot {
  active: boolean;
  life: number;
  maxLife: number;
  x: number;
  y: number;
  z: number;
  scale: number;
}

interface RainDropSlot {
  xOffset: number;
  y: number;
  zOffset: number;
  speed: number;
}

interface ActivePatrolStation {
  def: PatrolStationDef;
  rig: PatrolStationRig;
  completed: boolean;
}

interface ActivePatrolKid {
  group: THREE.Group;
  leftLeg: THREE.Object3D;
  rightLeg: THREE.Object3D;
  leftArm: THREE.Object3D;
  rightArm: THREE.Object3D;
  progress: number;
}

interface ActiveSportsStation {
  def: SportsStationDef;
  ringRig: { group: THREE.Group; ring: THREE.Mesh; marker: THREE.Group };
}

interface FlyingBall {
  kind: 'basketball' | 'soccer';
  mesh: THREE.Group;
  shadow: THREE.Mesh;
  startX: number;
  startY: number;
  startZ: number;
  endX: number;
  endY: number;
  endZ: number;
  arcHeight: number;
  t: number;
  duration: number;
  scored: boolean;
}

interface ActiveNeighbor {
  def: NeighborDef;
  rig: NeighborRig;
  status: 'waiting' | 'escorting' | 'helped';
  x: number;
  z: number;
  yaw: number;
}

const _vec3 = new THREE.Vector3();
const _mat4 = new THREE.Matrix4();
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3();
const _color = new THREE.Color();
const _targetSkyColor = new THREE.Color();
const _targetFogColor = new THREE.Color();
const _targetSunColor = new THREE.Color();
const _targetHemiSky = new THREE.Color();
const _targetHemiGround = new THREE.Color();

interface ActiveBikeStation {
  def: BikeStationDef;
  rig: BikeStationRig;
}

interface ActiveSecretStar {
  def: SecretStarDef;
  rig: SecretStarRig;
  found: boolean;
}

interface ActiveRoundaboutVehicle {
  def: RoundaboutDef;
  rig: VehicleRig;
  angle: number;
  angularSpeed: number;
}

interface ActiveBusStopState {
  def: BusStopDef;
  rig: ActiveBusStopRig;
  busRig: VehicleRig;
  phase: BusStopPhase;
  busX: number;
  busZ: number;
  visible: boolean;
  prevBusX: number;
  prevBusZ: number;
}

interface ActiveAmbientWalker {
  group: THREE.Group;
  leftLeg: THREE.Object3D;
  rightLeg: THREE.Object3D;
  leftArm: THREE.Object3D;
  rightArm: THREE.Object3D;
  waypoints: Array<{ x: number; z: number }>;
  segIndex: number;
  segT: number;
  speed: number;
  yaw: number;
}

interface ActiveAmbientPet {
  rig: PetRig;
  waypoints: Array<{ x: number; z: number }>;
  segIndex: number;
  segT: number;
  speed: number;
  yaw: number;
}

interface ActiveAmbientCyclist {
  def: AmbientCyclistDef;
  rig: AmbientCyclistRig;
  segIndex: number;
  segT: number;
  yaw: number;
}

export interface WorldCallbacks {
  onHudUpdate: (snapshot: HudSnapshot) => void;
  onGameStateChange: (state: GameState) => void;
  onCoinsDelta?: (delta: number) => void;
  onDailyProgress?: (kind: DailyMissionKind, amount?: number) => void;
  onCoinCollected?: () => void;
  onSafetyInfraction?: () => void;
  onRouteVictory?: (hasMistakes: boolean) => void;
  onOpenCrossing?: () => void;
  onLookCheck?: () => void;
  onZoneVisited?: (zoneId: OpenWorldZoneId) => void;
  onDeliveryCompleted?: () => void;
  onCrossingCombo?: (combo: number) => void;
  onPatrolShiftComplete?: () => void;
  onSportsGoalScored?: () => void;
  onNeighborHelped?: () => void;
  onSafetyXpDelta?: (delta: number) => void;
  onOpenWorldScoreUpdate?: (score: number) => void;
  onSecretStarFound?: (starId: string) => void;
  onSafeBikeRide?: () => void;
  onSafeDismount?: () => void;
}

export class RoadSafetyWorld {
  private container: HTMLElement;
  private callbacks: WorldCallbacks;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private isSoftwareGl: boolean;
  private maxAnisotropy: number;

  private levelGroup = new THREE.Group();
  private level: LevelConfig;
  private difficulty: DifficultyId = 'easy';
  private gameMode: GameMode = 'route';
  private avatarId: AvatarId = 'ilai';
  private weatherMode: WeatherMode = 'dynamic';
  private activeWeather: ActiveWeather = 'sunny';
  private gameState: GameState = 'title';
  private equipped: EquippedAccessories = {
    pet: null,
    hat: null,
    glasses: null,
    shirt: null,
    bottoms: null,
    coat: null,
    backpack: null,
    shoes: null,
  };
  private coinsSnapshot = 75;
  private coinStreakSnapshot = 0;
  private dailyMissionsSnapshot: DailyMissionDef[] = [];
  private wheelReadySnapshot = false;
  private wheelSpunTodaySnapshot = false;

  private hemiLight!: THREE.HemisphereLight;
  private sunLight!: THREE.DirectionalLight;
  private rimLight!: THREE.DirectionalLight;
  private vestGlowLight!: THREE.PointLight;

  private kid!: KidRig;
  private playerMagnetAura: THREE.Mesh | null = null;
  private petRig: PetRig | null = null;
  private currentPetId: string | null = null;
  private petX = 0.85;
  private petZ = 36.8;
  private petYaw = 0;
  private vehicles: ActiveVehicle[] = [];
  private stars: ActiveStar[] = [];
  private coinMeshes: ActiveCoin[] = [];
  private magnetMeshes: ActiveMagnet[] = [];
  private boostPadMeshes: ActiveBoostPad[] = [];
  private fountainRig: FountainRig | null = null;
  private checkpoints: ActiveCheckpoint[] = [];
  private trafficLights: ActiveLight[] = [];
  private npcs: ActiveNpc[] = [];
  private streetLampMats: THREE.MeshStandardMaterial[] = [];
  private parkedHazardMats: THREE.MeshStandardMaterial[] = [];
  private ambientWalkers: ActiveAmbientWalker[] = [];
  private ambientPets: ActiveAmbientPet[] = [];
  private ambientCyclists: ActiveAmbientCyclist[] = [];
  private guardRig: { group: THREE.Group; paddleArm: THREE.Group } | null = null;
  private vestPickupMesh: THREE.Group | null = null;
  private helmetEntryMesh: THREE.Group | null = null;
  private helmetExitMesh: THREE.Group | null = null;
  private goalBeacon!: THREE.Mesh;
  private fabricBumpMap: THREE.Texture | null = null;

  // Pooled burst particles
  private particleMesh!: THREE.InstancedMesh;
  private particles: ParticleSlot[] = [];
  private particleCursor = 0;

  // Pooled colorful footstep & boost trail
  private trailMesh!: THREE.InstancedMesh;
  private trailSlots: TrailSlot[] = [];
  private trailCursor = 0;
  private trailDistAccum = 0;

  // Pooled rain particles
  private rainMesh!: THREE.InstancedMesh;
  private rainDrops: RainDropSlot[] = [];

  // Player kinematic state
  private playerX = 0;
  private playerZ = 36;
  private playerY = 0;
  private playerVy = 0;
  private playerYaw = 0;
  private cameraYaw = 0;
  private lookAtX = 0;
  private lookAtZ = 29;
  private walkDistance = 0;
  private stepDistAccum = 0;
  private squashX = 1;
  private squashY = 1;
  private lookTimer = 0;
  private readonly lookDuration = 1.25;
  private hurtCooldown = 0;
  private warnCooldown = 0;
  private bikeWarnCooldown = 0;
  private hitstopTimer = 0;
  private shakeTrauma = 0;

  // Score, items & progression state
  private score = 0;
  private bestScore = 0;
  private lives = 4;
  private elapsedSec = 0;
  private hasVest = false;
  private isRidingBike = false;
  private bikeCompleted = false;
  private crossedRoads = new Set<string>();
  private lookedRoads = new Set<string>();
  private peekedParkedIds = new Set<string>();
  private lastRoadVisited: string | null = null;
  private lastRoadEntryCoord = 0;
  private lastMovedDist = 0;
  private openWorldYaw = 0;
  private openWorldLookCooldown = 0;
  private openWorldCrossCooldown = new Map<string, number>();
  private schoolBonusAwarded = false;
  private magnetTimer = 0;
  private activeBoost: { kind: BoostKind; timeLeft: number } | null = null;
  private skateLean = 0;
  private mistakeCount = 0;
  private crossingCombo = 0;
  private deliveriesCompleted = 0;
  private activeQuestIndex = 0;
  private questPhase: 'available' | 'carrying' = 'available';
  private questBonusTimer = 0;
  private questMarkerRig: QuestMarkerRig | null = null;
  private escortRig: PetRig | null = null;
  private escortX = 0;
  private escortZ = 0;
  private escortYaw = 0;
  private patrolStations: ActivePatrolStation[] = [];
  private activePatrol: {
    stationIndex: number;
    phase: 'halting' | 'escorting' | 'ready_to_release';
    timer: number;
    kids: ActivePatrolKid[];
  } | null = null;
  private patrolHaltedRoadId: string | null = null;
  private patrolShiftsDone = 0;
  private sportsStations: ActiveSportsStation[] = [];
  private flyingBalls: FlyingBall[] = [];
  private sportsAim: { stationIndex: number; power: number; dir: 1 | -1 } | null = null;
  private sportsGoalsDone = 0;
  private sportsCombo = 0;
  private activeNeighbors: ActiveNeighbor[] = [];
  private escortingNeighborIndex: number | null = null;
  private neighborsHelpedDone = 0;
  private safetyXpSnapshot = 0;
  private rideStations: ActiveBikeStation[] = [];
  private secretStars: ActiveSecretStar[] = [];
  private collectedSecretStarIds = new Set<string>();
  private rideMode: RideVehicleKind = 'none';
  private unlockedRideKind: 'bike' | 'scooter' | null = null;
  private hasHelmet = false;
  private helmetReminderCooldown = 0;
  private mountedCrosswalkCooldown = 0;
  private pendingSafeDismountRoadId: string | null = null;
  private bikeLaneRewardTimer = 0;
  private secretProximityTimer = 0;
  private nearestSecretStarDist: number | null = null;
  private roadById = new Map<string, RoadZone>();
  private combinedObstacles: RectZone[] = [];
  private vehicleBoxes: VehicleBox[] = [];
  private roundaboutVehicles: ActiveRoundaboutVehicle[] = [];
  private roundaboutBoxes: VehicleBox[] = [];
  private busStopsState: ActiveBusStopState[] = [];
  private busStopBoxes: VehicleBox[] = [];
  private busStopWarnCooldown = 0;
  private busStopRewardIds = new Set<string>();
  private lastShadowSnapX = 9999;
  private lastShadowSnapZ = 9999;
  private reportedZones = new Set<OpenWorldZoneId>();
  private dragActive = false;
  private dragLastX = 0;
  private activeCheckpoint: SignCheckpointDef | null = null;
  private banner: FeedbackBanner | null = null;
  private bannerTimer = 0;
  private bannerSeq = 1;
  private outcome: GameOutcome = null;
  private defeatReasonHe: string | null = null;

  // Input state
  private keysHeld = new Set<string>();
  private virtualMove = { x: 0, z: 0 };
  private jumpBuffered = 0;
  private coyoteTimer = 0.1;

  // Loop & resize
  private frameId = 0;
  private lastTime = 0;
  private hudThrottleTimer = 0;
  private resizeObserver: ResizeObserver;
  private disposed = false;

  // Textures cache for disposal
  private disposables: Array<{ dispose: () => void }> = [];

  constructor(
    container: HTMLElement,
    callbacks: WorldCallbacks,
    initialDifficulty: DifficultyId,
    initialAvatar: AvatarId = 'nova',
    initialWeather: WeatherMode = 'dynamic',
    initialMode: GameMode = 'route',
    initialEquipped: EquippedAccessories = {
      pet: null,
      hat: null,
      glasses: null,
      shirt: null,
      bottoms: null,
      coat: null,
      backpack: null,
      shoes: null,
    }
  ) {
    this.container = container;
    this.callbacks = callbacks;
    this.difficulty = initialDifficulty;
    this.gameMode = initialMode;
    this.avatarId = normalizeAvatarId(initialAvatar);
    this.weatherMode = initialWeather;
    this.equipped = { ...initialEquipped };
    this.activeWeather = initialWeather === 'dynamic' ? 'sunny' : initialWeather;
    this.level =
      initialMode === 'open_world'
        ? getOpenWorldLevelConfig(initialDifficulty)
        : getLevelConfig(initialDifficulty);

    this.isSoftwareGl = (() => {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) return true;
      const ext = probe.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
      const gpu = String(probe.getParameter(param));
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.tabIndex = 0;

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    this.renderer.setSize(width, height, false);
    container.appendChild(this.renderer.domElement);

    this.maxAnisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x8ed4ff);
    this.scene.fog = new THREE.Fog(0x9be0ff, 55, 130);

    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = envTex;
    this.disposables.push(envTex);
    pmremGenerator.dispose();

    const initialAspect = width / height;
    this.camera = new THREE.PerspectiveCamera(
      initialAspect < 0.75 ? 64 : 50,
      initialAspect,
      0.2,
      190
    );

    this.setupLighting();
    this.setupParticlePool();
    this.setupTrailPool();
    this.setupRainPool();
    this.scene.add(this.levelGroup);

    this.buildLevel(initialDifficulty);
    this.snapTitleCamera();
    this.applyWeatherImmediate(this.activeWeather);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }
    this.renderer.render(this.scene, this.camera);

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(this.container);

    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onWindowBlur);
    document.addEventListener('visibilitychange', this.onVisibilityChange);
    this.renderer.domElement.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);

    this.lastTime = performance.now();
    this.emitHud(true);
    this.scheduleNextTick();
  }

  private setupLighting(): void {
    this.hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x86efac, 0.72);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfffbeb, 1.48);
    this.sunLight.position.set(28, 46, 32);
    this.sunLight.castShadow = !this.isSoftwareGl;
    const shadowRes = this.isSoftwareGl ? 512 : 2048;
    this.sunLight.shadow.mapSize.width = shadowRes;
    this.sunLight.shadow.mapSize.height = shadowRes;
    this.sunLight.shadow.camera.near = 4;
    this.sunLight.shadow.camera.far = 115;
    this.sunLight.shadow.camera.left = -30;
    this.sunLight.shadow.camera.right = 30;
    this.sunLight.shadow.camera.top = 30;
    this.sunLight.shadow.camera.bottom = -30;
    this.sunLight.shadow.bias = -0.0004;
    this.sunLight.shadow.normalBias = 0.02;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    this.rimLight = new THREE.DirectionalLight(0x93c5fd, 0.45);
    this.rimLight.position.set(-22, 18, -30);
    this.scene.add(this.rimLight);

    this.vestGlowLight = new THREE.PointLight(0xfef08a, 0, 12, 1.6);
    this.vestGlowLight.position.set(0, 1.5, 36);
    this.scene.add(this.vestGlowLight);
  }

  private setupParticlePool(): void {
    const count = 48;
    const geo = new THREE.OctahedronGeometry(0.18, 0);
    const mat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    this.particleMesh = new THREE.InstancedMesh(geo, mat, count);
    this.particleMesh.frustumCulled = false;
    this.particleMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    for (let i = 0; i < count; i++) {
      this.particles.push({
        active: false,
        life: 0,
        maxLife: 0.6,
        x: 0,
        y: -50,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        scale: 0,
      });
      _mat4.makeScale(0, 0, 0);
      this.particleMesh.setMatrixAt(i, _mat4);
      this.particleMesh.setColorAt(i, _color.setHex(0xfacc15));
    }
    this.particleMesh.instanceMatrix.needsUpdate = true;
    if (this.particleMesh.instanceColor) {
      this.particleMesh.instanceColor.needsUpdate = true;
    }
    this.scene.add(this.particleMesh);
  }

  private setupTrailPool(): void {
    const count = 80;
    const geo = new THREE.SphereGeometry(0.14, 8, 6);
    const mat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    this.trailMesh = new THREE.InstancedMesh(geo, mat, count);
    this.trailMesh.frustumCulled = false;
    this.trailMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    for (let i = 0; i < count; i++) {
      this.trailSlots.push({
        active: false,
        life: 0,
        maxLife: 0.45,
        x: 0,
        y: -50,
        z: 0,
        scale: 0,
      });
      _mat4.makeScale(0, 0, 0);
      this.trailMesh.setMatrixAt(i, _mat4);
      this.trailMesh.setColorAt(i, _color.setHex(0xe2e8f0));
    }
    this.trailMesh.instanceMatrix.needsUpdate = true;
    if (this.trailMesh.instanceColor) {
      this.trailMesh.instanceColor.needsUpdate = true;
    }
    this.scene.add(this.trailMesh);
  }

  private spawnTrailPuff(x: number, y: number, z: number, colorHex: number, scale = 0.7): void {
    const idx = this.trailCursor;
    const slot = this.trailSlots[idx];
    this.trailCursor = (this.trailCursor + 1) % this.trailSlots.length;
    slot.active = true;
    slot.life = 0;
    slot.maxLife = 0.42;
    slot.x = x;
    slot.y = y;
    slot.z = z;
    slot.scale = scale;
    _color.setHex(colorHex);
    this.trailMesh.setColorAt(idx, _color);
    if (this.trailMesh.instanceColor) {
      this.trailMesh.instanceColor.needsUpdate = true;
    }
  }

  private setupRainPool(): void {
    const count = 160;
    const geo = new THREE.BoxGeometry(0.03, 0.78, 0.03);
    const mat = new THREE.MeshBasicMaterial({
      color: 0xdbeafe,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
    });
    this.rainMesh = new THREE.InstancedMesh(geo, mat, count);
    this.rainMesh.frustumCulled = false;
    this.rainMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.rainMesh.visible = false;

    for (let i = 0; i < count; i++) {
      this.rainDrops.push({
        xOffset: (Math.random() - 0.5) * 34,
        y: Math.random() * 14,
        zOffset: (Math.random() - 0.5) * 34,
        speed: 17 + Math.random() * 6,
      });
      _mat4.makeScale(0, 0, 0);
      this.rainMesh.setMatrixAt(i, _mat4);
    }
    this.rainMesh.instanceMatrix.needsUpdate = true;
    this.scene.add(this.rainMesh);
  }

  private spawnParticles(x: number, y: number, z: number, colorHex: number, count = 12): void {
    _color.setHex(colorHex);
    for (let i = 0; i < count; i++) {
      const idx = this.particleCursor;
      const slot = this.particles[idx];
      this.particleCursor = (this.particleCursor + 1) % this.particles.length;
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      const speed = 2.2 + Math.random() * 3.4;
      slot.active = true;
      slot.life = 0;
      slot.maxLife = 0.45 + Math.random() * 0.3;
      slot.x = x;
      slot.y = y;
      slot.z = z;
      slot.vx = Math.cos(angle) * speed;
      slot.vy = 2.8 + Math.random() * 3.6;
      slot.vz = Math.sin(angle) * speed;
      slot.scale = 0.8 + Math.random() * 0.6;
      this.particleMesh.setColorAt(idx, _color);
    }
    if (this.particleMesh.instanceColor) {
      this.particleMesh.instanceColor.needsUpdate = true;
    }
  }

  private clearLevelGroup(): void {
    while (this.levelGroup.children.length > 0) {
      this.levelGroup.remove(this.levelGroup.children[0]);
    }
    this.vehicles = [];
    this.stars = [];
    this.coinMeshes = [];
    this.magnetMeshes = [];
    this.boostPadMeshes = [];
    this.fountainRig = null;
    this.checkpoints = [];
    this.trafficLights = [];
    this.npcs = [];
    this.streetLampMats = [];
    this.parkedHazardMats = [];
    this.ambientWalkers = [];
    this.ambientPets = [];
    this.ambientCyclists = [];
    this.guardRig = null;
    this.vestPickupMesh = null;
    this.helmetEntryMesh = null;
    this.helmetExitMesh = null;
    this.playerMagnetAura = null;
    this.petRig = null;
    this.currentPetId = null;
    this.questMarkerRig = null;
    this.escortRig = null;
    this.patrolStations = [];
    this.activePatrol = null;
    this.patrolHaltedRoadId = null;
    this.sportsStations = [];
    this.flyingBalls = [];
    this.sportsAim = null;
    this.activeNeighbors = [];
    this.escortingNeighborIndex = null;
    this.rideStations = [];
    this.secretStars = [];
    this.roadById.clear();
    this.combinedObstacles = [];
    this.vehicleBoxes = [];
    this.roundaboutVehicles = [];
    this.roundaboutBoxes = [];
    this.busStopsState = [];
    this.busStopBoxes = [];
  }

  public buildLevel(difficulty: DifficultyId, mode: GameMode = this.gameMode): void {
    this.clearLevelGroup();
    this.difficulty = difficulty;
    this.gameMode = mode;
    this.level =
      mode === 'open_world' ? getOpenWorldLevelConfig(difficulty) : getLevelConfig(difficulty);

    for (const r of this.level.roads) {
      this.roadById.set(r.id, r);
    }
    this.combinedObstacles = [...this.level.obstacles, ...this.level.parkedVehicles];

    this.playerX = this.level.spawnX;
    this.playerZ = this.level.spawnZ;
    this.playerY = 0;
    this.playerVy = 0;
    const initialYaw =
      mode === 'open_world'
        ? 0
        : getRouteCameraYaw(this.playerX, this.playerZ, this.level.routeWaypoints);
    this.playerYaw = initialYaw;
    this.cameraYaw = initialYaw;
    this.openWorldYaw = 0;
    this.petX = this.playerX + 0.85;
    this.petZ = this.playerZ + 0.7;
    this.petYaw = initialYaw;
    this.lookAtX = this.playerX - Math.sin(initialYaw) * 6.5;
    this.lookAtZ = this.playerZ - Math.cos(initialYaw) * 6.5;
    this.walkDistance = 0;
    this.stepDistAccum = 0;
    this.trailDistAccum = 0;
    this.lastMovedDist = 0;
    this.squashX = 1;
    this.squashY = 1;
    this.lookTimer = 0;
    this.hurtCooldown = 0;
    this.warnCooldown = 0;
    this.bikeWarnCooldown = 0;
    this.busStopWarnCooldown = 0;
    this.busStopRewardIds.clear();
    this.openWorldLookCooldown = 0;
    this.openWorldCrossCooldown.clear();
    this.schoolBonusAwarded = false;
    this.magnetTimer = 0;
    this.activeBoost = null;
    this.skateLean = 0;
    this.mistakeCount = 0;
    this.crossingCombo = 0;
    this.deliveriesCompleted = 0;
    this.activeQuestIndex = 0;
    this.questPhase = 'available';
    this.questBonusTimer = 0;
    this.patrolShiftsDone = 0;
    this.sportsGoalsDone = 0;
    this.sportsCombo = 0;
    this.neighborsHelpedDone = 0;
    this.rideMode = 'none';
    this.unlockedRideKind = null;
    this.hasHelmet = false;
    this.helmetReminderCooldown = 0;
    this.mountedCrosswalkCooldown = 0;
    this.pendingSafeDismountRoadId = null;
    this.bikeLaneRewardTimer = 0;
    this.secretProximityTimer = 0;
    this.nearestSecretStarDist = null;
    this.reportedZones.clear();
    this.lastShadowSnapX = 9999;
    this.lastShadowSnapZ = 9999;
    this.hitstopTimer = 0;
    this.shakeTrauma = 0;

    for (let i = 0; i < this.trailSlots.length; i++) {
      this.trailSlots[i].active = false;
      _mat4.makeScale(0, 0, 0);
      this.trailMesh.setMatrixAt(i, _mat4);
    }
    this.trailMesh.instanceMatrix.needsUpdate = true;

    this.score = 0;
    this.bestScore = getBestScore(difficulty);
    this.lives = this.level.meta.maxLives;
    this.elapsedSec = 0;
    this.hasVest = false;
    this.isRidingBike = false;
    this.bikeCompleted = false;
    this.crossedRoads.clear();
    this.lookedRoads.clear();
    this.peekedParkedIds.clear();
    this.lastRoadVisited = null;
    this.lastRoadEntryCoord = 0;
    this.activeCheckpoint = null;
    this.banner = null;
    this.bannerTimer = 0;
    this.outcome = null;
    this.defeatReasonHe = null;
    this.activeWeather = this.weatherMode === 'dynamic' ? 'sunny' : this.weatherMode;

    // Shared procedural PBR material maps
    const fabricBumpMap = createFabricWeaveBumpMap(this.maxAnisotropy);
    const woodBumpMap = createWoodGrainBumpMap(this.maxAnisotropy);
    const stoneMaps = createStonePlinthMaps('#e5dfd3', this.maxAnisotropy);
    const terracottaRoofMaps = createRoofTileMaps('#c2410c', this.maxAnisotropy);
    const slateRoofMaps = createRoofTileMaps('#334155', this.maxAnisotropy);
    this.fabricBumpMap = fabricBumpMap;
    this.disposables.push(
      fabricBumpMap,
      woodBumpMap,
      stoneMaps.map,
      stoneMaps.bumpMap,
      terracottaRoofMaps.map,
      terracottaRoofMaps.bumpMap,
      slateRoofMaps.map,
      slateRoofMaps.bumpMap
    );

    // 1. Extended grass base
    const grassTex = createGrassTexture(this.maxAnisotropy);
    this.disposables.push(grassTex);
    const grassMat = new THREE.MeshStandardMaterial({
      map: grassTex,
      color: 0xffffff,
      roughness: 0.92,
    });
    const grass = new THREE.Mesh(new THREE.PlaneGeometry(440, 440), grassMat);
    grass.rotation.x = -Math.PI / 2;
    grass.position.set(10, -0.05, 0);
    grass.receiveShadow = true;
    this.levelGroup.add(grass);

    // 2. Multi-turn Sidewalk slabs + low accessible curbstones
    const sidewalkTex = createSidewalkTexture(this.maxAnisotropy);
    const sidewalkBumpMap = createSidewalkBumpMap(this.maxAnisotropy);
    this.disposables.push(sidewalkTex, sidewalkBumpMap);
    const sidewalkMat = new THREE.MeshStandardMaterial({
      map: sidewalkTex,
      bumpMap: sidewalkBumpMap,
      bumpScale: 0.032,
      color: 0xffffff,
      roughness: 0.85,
    });
    const curbMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.7 });

    for (const sw of this.level.sidewalks) {
      const w = sw.xMax - sw.xMin;
      const d = sw.zMax - sw.zMin;
      const cx = (sw.xMin + sw.xMax) / 2;
      const cz = (sw.zMin + sw.zMax) / 2;
      const slab = new THREE.Mesh(new THREE.BoxGeometry(w, 0.16, d), sidewalkMat);
      slab.position.set(cx, -0.075, cz);
      slab.receiveShadow = true;
      this.levelGroup.add(slab);
    }

    // Low outer curbs strictly from level.curbSegments (never across Open World sidewalk links)
    for (const seg of this.level.curbSegments ?? []) {
      const curb = new THREE.Mesh(new THREE.BoxGeometry(seg.width, 0.08, seg.depth), curbMat);
      curb.position.set(seg.x, 0.005, seg.z);
      curb.receiveShadow = true;
      this.levelGroup.add(curb);
    }

    // Guide Arrows painted on sidewalks at turns
    const arrowTex = createSidewalkArrowTexture(this.maxAnisotropy);
    this.disposables.push(arrowTex);
    const arrowMat = new THREE.MeshBasicMaterial({
      map: arrowTex,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
    });
    const arrowGeo = new THREE.PlaneGeometry(1.75, 1.75);
    arrowGeo.rotateX(-Math.PI / 2);
    for (const ga of this.level.guideArrows) {
      const arrowMesh = new THREE.Mesh(arrowGeo, arrowMat);
      arrowMesh.position.set(ga.x, 0.02, ga.z);
      arrowMesh.rotation.y = ga.rotationY;
      this.levelGroup.add(arrowMesh);
    }

    // 3. Bike / Scooter Safe Lane + Helmet Stations
    const bl = this.level.bikeLane;
    const blW = bl.xMax - bl.xMin;
    const blD = bl.zMax - bl.zMin;
    const bikeTex = createBikeLaneTexture(this.maxAnisotropy);
    this.disposables.push(bikeTex);
    const bikePlane = new THREE.Mesh(
      new THREE.PlaneGeometry(blW, blD),
      new THREE.MeshStandardMaterial({ map: bikeTex, roughness: 0.72 })
    );
    bikePlane.rotation.x = -Math.PI / 2;
    bikePlane.position.set((bl.xMin + bl.xMax) / 2, 0.018, (bl.zMin + bl.zMax) / 2);
    bikePlane.receiveShadow = true;
    this.levelGroup.add(bikePlane);

    this.helmetEntryMesh = createHelmetStationMesh(false);
    this.helmetEntryMesh.position.set(bl.entryX, 0, bl.entryZ);
    this.levelGroup.add(this.helmetEntryMesh);

    this.helmetExitMesh = createHelmetStationMesh(true);
    this.helmetExitMesh.position.set(bl.exitX, 0, bl.exitZ);
    this.levelGroup.add(this.helmetExitMesh);

    // 3b. Open World Extended Bike Lanes, Bike/Scooter Rental Stations & Secret Golden Stars
    for (const obl of this.level.openBikeLanes ?? []) {
      if (obl.id === bl.id) continue;
      const laneW = obl.xMax - obl.xMin;
      const laneD = obl.zMax - obl.zMin;
      const lanePlane = new THREE.Mesh(
        new THREE.PlaneGeometry(laneW, laneD),
        new THREE.MeshStandardMaterial({ map: bikeTex, roughness: 0.72 })
      );
      lanePlane.rotation.x = -Math.PI / 2;
      lanePlane.position.set((obl.xMin + obl.xMax) / 2, 0.018, (obl.zMin + obl.zMax) / 2);
      lanePlane.receiveShadow = true;
      this.levelGroup.add(lanePlane);
    }

    for (const bs of this.level.bikeStations ?? []) {
      const rig = createBikeStationMesh(bs.vehicleKind);
      rig.group.position.set(bs.x, 0, bs.z);
      this.levelGroup.add(rig.group);
      this.rideStations.push({ def: bs, rig });
    }

    for (const ss of this.level.secretStars ?? []) {
      const alreadyFound =
        this.gameMode === 'open_world' && this.collectedSecretStarIds.has(ss.id);
      const rig = createSecretStarMesh(alreadyFound);
      rig.group.position.set(ss.x, 0, ss.z);
      this.levelGroup.add(rig.group);
      this.secretStars.push({ def: ss, rig, found: alreadyFound });
    }

    // 4. Roads, Transverse Crosswalk Zebra Stripes, Prominent Signals & Vehicles
    const asphaltTex = createAsphaltTexture(this.maxAnisotropy);
    const asphaltBumpMap = createAsphaltBumpMap(this.maxAnisotropy);
    const greenIconTex = createPedestrianSignalTexture('green', this.maxAnisotropy);
    const redIconTex = createPedestrianSignalTexture('red', this.maxAnisotropy);
    this.disposables.push(asphaltTex, asphaltBumpMap, greenIconTex, redIconTex);

    const asphaltMat = new THREE.MeshStandardMaterial({
      map: asphaltTex,
      bumpMap: asphaltBumpMap,
      bumpScale: 0.028,
      color: 0xffffff,
      roughness: 0.88,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const stripeMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.55,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });

    const seenRoadBands = new Set<string>();
    for (const road of this.level.roads) {
      const roadSpan = road.crossMax - road.crossMin;
      const roadCenter = (road.crossMin + road.crossMax) / 2;
      const cwSpan = road.cwMax - road.cwMin;
      const cwCenter = (road.cwMin + road.cwMax) / 2;
      const bandKey = `${road.orientation}:${road.crossMin}:${road.crossMax}`;
      const isNewRoadBand = !seenRoadBands.has(bandKey);
      seenRoadBands.add(bandKey);

      if (road.orientation === 'horizontal') {
        if (isNewRoadBand) {
          const roadMesh = new THREE.Mesh(new THREE.BoxGeometry(210, 0.14, roadSpan), asphaltMat);
          roadMesh.position.set(8, -0.068, roadCenter);
          roadMesh.receiveShadow = true;
          this.levelGroup.add(roadMesh);
        }

        // Sloped accessible curb ramps at north and south ends of crosswalk
        const rampNorth = createCurbRampMesh(cwSpan * 0.92);
        rampNorth.position.set(cwCenter, 0, road.crossMin - 0.18);
        rampNorth.rotation.y = 0;
        const rampSouth = createCurbRampMesh(cwSpan * 0.92);
        rampSouth.position.set(cwCenter, 0, road.crossMax + 0.18);
        rampSouth.rotation.y = Math.PI;
        this.levelGroup.add(rampNorth, rampSouth);

        // TRANSVERSE Zebra Crosswalk Stripes (wide along X, thin along Z, stepped along Z)
        const rungCount = Math.max(5, Math.floor(roadSpan / 1.15));
        const rungStep = roadSpan / rungCount;
        const rungGeo = new THREE.PlaneGeometry(cwSpan * 0.84, 0.54);
        rungGeo.rotateX(-Math.PI / 2);

        for (let s = 0; s < rungCount; s++) {
          const sz = road.crossMin + rungStep * (s + 0.5);
          const rung = new THREE.Mesh(rungGeo, stripeMat);
          rung.position.set(cwCenter, 0.018, sz);
          rung.receiveShadow = true;
          this.levelGroup.add(rung);
        }

        // Traffic lights at both ends of horizontal crosswalk
        if (road.hasTrafficLight) {
          const lightPositions: Array<[number, number, number]> = [
            [road.cwMax + 0.8, road.crossMax + 0.55, 0],
            [road.cwMin - 0.8, road.crossMin - 0.55, Math.PI],
          ];
          for (const [lx, lz, rotY] of lightPositions) {
            const lightRig = createTrafficLight(greenIconTex, redIconTex);
            lightRig.group.position.set(lx, 0, lz);
            lightRig.group.rotation.y = rotY;
            this.levelGroup.add(lightRig.group);
            this.trafficLights.push({
              roadId: road.id,
              rig: lightRig,
              lastPhase: 'green',
              centerX: cwCenter,
              centerZ: roadCenter,
            });
          }
        }

        // Vehicles traveling along X
        for (const lane of road.trafficLanes) {
          const spacing = 170 / lane.vehicleCount;
          const laneZ = road.crossMin + lane.offsetFromMin;
          for (let v = 0; v < lane.vehicleCount; v++) {
            const colorHex = lane.colors[v % lane.colors.length];
            const rig = createCartoonVehicle(lane.vehicleKind, colorHex);
            const startX = -78 + v * spacing + (lane.direction > 0 ? 0 : 12);
            rig.group.position.set(startX, 0, laneZ);
            rig.group.rotation.y = lane.direction > 0 ? 0 : Math.PI;
            this.levelGroup.add(rig.group);
            this.vehicles.push({
              rig,
              orientation: 'horizontal',
              laneCoord: laneZ,
              pos: startX,
              direction: lane.direction,
              baseSpeed: lane.speed,
              currentSpeed: lane.speed,
              roadId: road.id,
              cwMin: road.cwMin,
              cwMax: road.cwMax,
              worldHalfWidth: rig.halfWidth,
              worldHalfDepth: rig.halfDepth,
            });
          }
        }
      } else {
        // VERTICAL ROAD: traffic flows along Z, pedestrian crosses along X
        if (isNewRoadBand) {
          const roadMesh = new THREE.Mesh(new THREE.BoxGeometry(180, 0.14, roadSpan), asphaltMat);
          roadMesh.rotation.y = Math.PI / 2;
          roadMesh.position.set(roadCenter, -0.068, 2);
          roadMesh.receiveShadow = true;
          this.levelGroup.add(roadMesh);
        }

        // Sloped accessible curb ramps at west and east ends of crosswalk
        const rampWest = createCurbRampMesh(cwSpan * 0.92);
        rampWest.position.set(road.crossMin - 0.18, 0, cwCenter);
        rampWest.rotation.y = Math.PI / 2;
        const rampEast = createCurbRampMesh(cwSpan * 0.92);
        rampEast.position.set(road.crossMax + 0.18, 0, cwCenter);
        rampEast.rotation.y = -Math.PI / 2;
        this.levelGroup.add(rampWest, rampEast);

        // TRANSVERSE Zebra Crosswalk Stripes (wide along Z, thin along X, stepped along X)
        const rungCount = Math.max(5, Math.floor(roadSpan / 1.15));
        const rungStep = roadSpan / rungCount;
        const rungGeo = new THREE.PlaneGeometry(0.54, cwSpan * 0.84);
        rungGeo.rotateX(-Math.PI / 2);

        for (let s = 0; s < rungCount; s++) {
          const sx = road.crossMin + rungStep * (s + 0.5);
          const rung = new THREE.Mesh(rungGeo, stripeMat);
          rung.position.set(sx, 0.018, cwCenter);
          rung.receiveShadow = true;
          this.levelGroup.add(rung);
        }

        // Traffic lights facing eastbound / westbound pedestrians
        if (road.hasTrafficLight) {
          const lightPositions: Array<[number, number, number]> = [
            [road.crossMin - 0.55, road.cwMax + 0.8, -Math.PI / 2],
            [road.crossMax + 0.55, road.cwMin - 0.8, Math.PI / 2],
          ];
          for (const [lx, lz, rotY] of lightPositions) {
            const lightRig = createTrafficLight(greenIconTex, redIconTex);
            lightRig.group.position.set(lx, 0, lz);
            lightRig.group.rotation.y = rotY;
            this.levelGroup.add(lightRig.group);
            this.trafficLights.push({
              roadId: road.id,
              rig: lightRig,
              lastPhase: 'green',
              centerX: roadCenter,
              centerZ: cwCenter,
            });
          }
        }

        // Vehicles traveling along Z (vehicle faces +X by default -> -PI/2 faces +Z, +PI/2 faces -Z)
        for (const lane of road.trafficLanes) {
          const spacing = 152 / lane.vehicleCount;
          const laneX = road.crossMin + lane.offsetFromMin;
          for (let v = 0; v < lane.vehicleCount; v++) {
            const colorHex = lane.colors[v % lane.colors.length];
            const rig = createCartoonVehicle(lane.vehicleKind, colorHex);
            const startZ = -72 + v * spacing + (lane.direction > 0 ? 0 : 14);
            rig.group.position.set(laneX, 0, startZ);
            rig.group.rotation.y = lane.direction > 0 ? -Math.PI / 2 : Math.PI / 2;
            this.levelGroup.add(rig.group);
            this.vehicles.push({
              rig,
              orientation: 'vertical',
              laneCoord: laneX,
              pos: startZ,
              direction: lane.direction,
              baseSpeed: lane.speed,
              currentSpeed: lane.speed,
              roadId: road.id,
              cwMin: road.cwMin,
              cwMax: road.cwMax,
              worldHalfWidth: rig.halfDepth,
              worldHalfDepth: rig.halfWidth,
            });
          }
        }
      }
    }
    this.vehicleBoxes = this.vehicles.map((v) => ({
      x: v.orientation === 'horizontal' ? v.pos : v.laneCoord,
      z: v.orientation === 'horizontal' ? v.laneCoord : v.pos,
      halfWidth: v.worldHalfWidth,
      halfDepth: v.worldHalfDepth,
    }));

    // 4b. Parked Sightline-Blocking Hazard Vehicles near Crosswalks
    for (const pv of this.level.parkedVehicles) {
      const { group, hazardMat } = createParkedHazardVehicle(pv.vehicleKind, pv.colorHex);
      group.position.set((pv.xMin + pv.xMax) / 2, 0, (pv.zMin + pv.zMax) / 2);
      group.rotation.y = pv.rotationY;
      this.levelGroup.add(group);
      this.parkedHazardMats.push(hazardMat);

      const peekCue = new THREE.Mesh(
        new THREE.RingGeometry(0.85, 1.15, 24),
        new THREE.MeshBasicMaterial({
          color: 0xf59e0b,
          transparent: true,
          opacity: 0.72,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      peekCue.rotation.x = -Math.PI / 2;
      peekCue.position.set(pv.peekX, 0.03, pv.peekZ);
      this.levelGroup.add(peekCue);
    }

    // 5. Planter Obstacles on Sidewalks
    const planterBoxMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.75 });
    const bushMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.8 });
    const flowerMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.5 });

    const customLandmarkIds = new Set([
      'plaza-fountain',
      'park-gazebo',
      'library-building',
      'bus-shelter',
      'bus-stop-shelter-park',
      'bus-stop-shelter-terminal',
      'bus-stop-shelter-east',
      'market-stall-1',
      'market-stall-2',
      'playground-slide',
      'playground-easy',
      'playground-med',
    ]);

    for (const obs of this.level.obstacles) {
      if (customLandmarkIds.has(obs.id)) {
        continue;
      }
      const w = obs.xMax - obs.xMin;
      const d = obs.zMax - obs.zMin;
      const cx = (obs.xMin + obs.xMax) / 2;
      const cz = (obs.zMin + obs.zMax) / 2;
      const planterGroup = new THREE.Group();
      planterGroup.position.set(cx, 0, cz);

      const box = new THREE.Mesh(new THREE.BoxGeometry(w, 0.55, d), planterBoxMat);
      box.position.y = 0.275;
      box.castShadow = true;
      box.receiveShadow = true;
      planterGroup.add(box);

      const bush = new THREE.Mesh(new THREE.BoxGeometry(w - 0.35, 0.55, d - 0.35), bushMat);
      bush.position.y = 0.72;
      bush.castShadow = true;
      planterGroup.add(bush);

      for (let f = -1; f <= 1; f++) {
        const flower = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), flowerMat);
        flower.position.set(f * 0.75, 1.05, 0);
        planterGroup.add(flower);
      }
      this.levelGroup.add(planterGroup);
    }

    // 5b. Parks, Gazebos, Playgrounds & Sidewalk Street Furniture
    if (this.level.parkZones && this.level.parkZones.length > 0) {
      const parkLawnMat = new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.9 });
      for (const pz of this.level.parkZones) {
        const pw = pz.xMax - pz.xMin;
        const pd = pz.zMax - pz.zMin;
        const lawn = new THREE.Mesh(new THREE.BoxGeometry(pw - 2.4, 0.04, pd - 2.4), parkLawnMat);
        lawn.position.set((pz.xMin + pz.xMax) / 2 - 0.5, 0.015, (pz.zMin + pz.zMax) / 2);
        lawn.receiveShadow = true;
        this.levelGroup.add(lawn);
      }
    }

    if (this.level.obstacles.some((o) => o.id === 'park-gazebo')) {
      const gazebo = createParkGazeboMesh(woodBumpMap);
      gazebo.position.set(-33, 0, -6);
      this.levelGroup.add(gazebo);
    }

    for (const b of this.level.benches ?? []) {
      const bench = createParkBenchMesh(woodBumpMap);
      bench.position.set(b.x, 0, b.z);
      bench.rotation.y = b.rotationY ?? 0;
      this.levelGroup.add(bench);
    }

    for (const pg of this.level.extraPlaygrounds ?? []) {
      const playground = createPlaygroundMesh();
      playground.position.set(pg.x, 0, pg.z);
      playground.rotation.y = pg.rotationY ?? 0;
      this.levelGroup.add(playground);
    }

    if (this.level.plaza) {
      this.fountainRig = createPlazaFountainMesh(
        this.level.plaza.outerRadius,
        this.level.plaza.fountainRadius
      );
      this.fountainRig.group.position.set(this.level.plaza.x, 0, this.level.plaza.z);
      this.levelGroup.add(this.fountainRig.group);
    }

    // 4c. Urban Circulating Roundabouts & Active Bus Stops
    if (this.level.roundabouts && this.level.roundabouts.length > 0) {
      const roundaboutTex = createRoadSignTexture('roundabout', this.maxAnisotropy);
      this.disposables.push(roundaboutTex);
      for (const rb of this.level.roundabouts) {
        const rbMesh = createRoundaboutMesh(
          rb.innerRadius,
          rb.outerRadius,
          asphaltTex,
          asphaltBumpMap,
          roundaboutTex
        );
        rbMesh.position.set(rb.centerX, 0, rb.centerZ);
        this.levelGroup.add(rbMesh);

        const angSpeed = rb.speed / rb.laneRadius;
        for (let v = 0; v < rb.vehicleCount; v++) {
          const angle = (v / rb.vehicleCount) * Math.PI * 2;
          const colorHex = rb.colors[v % rb.colors.length];
          const rig = createCartoonVehicle(v % 2 === 0 ? 'sedan' : 'van', colorHex);
          const vx = rb.centerX + Math.cos(angle) * rb.laneRadius;
          const vz = rb.centerZ + Math.sin(angle) * rb.laneRadius;
          rig.group.position.set(vx, 0, vz);
          rig.group.rotation.y = Math.PI / 2 - angle;
          this.levelGroup.add(rig.group);
          this.roundaboutVehicles.push({ def: rb, rig, angle, angularSpeed: angSpeed });
          this.roundaboutBoxes.push({
            x: vx,
            z: vz,
            halfWidth: rig.halfWidth,
            halfDepth: rig.halfDepth,
          });
        }
      }
    }

    if (this.level.busStops && this.level.busStops.length > 0) {
      const busPoleSignTex = createBusStopSignTexture(this.maxAnisotropy);
      this.disposables.push(busPoleSignTex);
      for (const bs of this.level.busStops) {
        const bsBannerTex = createShopSignTexture(
          bs.labelHe,
          'עֲמֹד מֵאֲחוֹרֵי הַפַּס הַצָּהֹב',
          '#0c4a6e',
          '#fde047',
          this.maxAnisotropy
        );
        this.disposables.push(bsBannerTex);

        const rig = createActiveBusStopMesh(woodBumpMap, bsBannerTex, busPoleSignTex);
        rig.group.position.set(bs.stopX, 0, bs.stopZ);
        const bayCenterX = (bs.bayXMin + bs.bayXMax) / 2;
        const bayCenterZ = (bs.bayZMin + bs.bayZMax) / 2;
        if (bs.roadOrientation === 'vertical') {
          rig.group.rotation.y = bayCenterX < bs.stopX ? Math.PI / 2 : -Math.PI / 2;
        } else {
          rig.group.rotation.y = bayCenterZ < bs.stopZ ? 0 : Math.PI;
        }
        this.levelGroup.add(rig.group);

        const bayW = bs.bayXMax - bs.bayXMin;
        const bayD = bs.bayZMax - bs.bayZMin;
        const bayPad = new THREE.Mesh(
          new THREE.PlaneGeometry(bayW, bayD),
          new THREE.MeshBasicMaterial({
            color: 0xfacc15,
            transparent: true,
            opacity: 0.14,
            depthWrite: false,
          })
        );
        bayPad.rotation.x = -Math.PI / 2;
        bayPad.position.set(bayCenterX, 0.017, bayCenterZ);
        this.levelGroup.add(bayPad);

        const busRig = createCartoonVehicle('bus', 0x0284c7);
        if (bs.roadOrientation === 'horizontal') {
          busRig.group.rotation.y = bs.busDirection > 0 ? 0 : Math.PI;
        } else {
          busRig.group.rotation.y = bs.busDirection > 0 ? -Math.PI / 2 : Math.PI / 2;
        }
        busRig.group.visible = false;
        this.levelGroup.add(busRig.group);

        const initState = getBusStopState(0, bs);
        this.busStopsState.push({
          def: bs,
          rig,
          busRig,
          phase: initState.phase,
          busX: initState.busX,
          busZ: initState.busZ,
          visible: initState.visible,
          prevBusX: initState.busX,
          prevBusZ: initState.busZ,
        });
        this.busStopBoxes.push({
          x: initState.visible ? initState.busX : 9999,
          z: initState.visible ? initState.busZ : 9999,
          halfWidth: bs.roadOrientation === 'horizontal' ? busRig.halfWidth : busRig.halfDepth,
          halfDepth: bs.roadOrientation === 'horizontal' ? busRig.halfDepth : busRig.halfWidth,
        });
      }
    }

    if (this.level.sidewalks.some((sw) => sw.id === 'sw-southeast-garden')) {
      // Community Garden lawn pad (Southeast)
      const gardenLawn = new THREE.Mesh(
        new THREE.BoxGeometry(15.5, 0.04, 21),
        new THREE.MeshStandardMaterial({ color: 0x86efac, roughness: 0.9 })
      );
      gardenLawn.position.set(32.5, 0.014, 30.5);
      gardenLawn.receiveShadow = true;
      this.levelGroup.add(gardenLawn);
    }

    for (const fl of this.level.flowerBeds ?? []) {
      const bed = createFlowerClusterMesh(fl.accentHex);
      bed.position.set(fl.x, 0.02, fl.z);
      this.levelGroup.add(bed);
    }

    if (this.gameMode === 'open_world' || this.level.includeLibraryLandmarks) {
      const librarySignTex = createShopSignTexture(
        'סִפְרִיָּה עִירוֹנִית',
        'סְפָרִים וּמִשְׂחָקִים',
        '#0f766e',
        '#fde047',
        this.maxAnisotropy
      );
      this.disposables.push(librarySignTex);

      const library = createLibraryMesh(stoneMaps.map, stoneMaps.bumpMap, librarySignTex);
      library.position.set(-38, 0, -55);
      this.levelGroup.add(library);
    }

    if (this.gameMode === 'open_world' || this.level.includeSportsLandmarks) {
      const sportsCourt = createSportsCourtMesh();
      sportsCourt.position.set(66, 0, -6);
      this.levelGroup.add(sportsCourt);

      const soccerGoal = createSoccerGoalMesh();
      soccerGoal.position.set(66, 0, 9.35);
      this.levelGroup.add(soccerGoal);

      const playground = createPlaygroundMesh();
      playground.position.set(65, 0, -44);
      this.levelGroup.add(playground);
    }

    if (this.gameMode === 'open_world' || this.level.includeMarketLandmarks) {
      const stall1 = createMarketStallMesh(0xef4444, woodBumpMap, fabricBumpMap);
      stall1.position.set(-41.75, 0, 59.95);
      stall1.rotation.y = Math.PI;
      this.levelGroup.add(stall1);

      const stall2 = createMarketStallMesh(0x16a34a, woodBumpMap, fabricBumpMap);
      stall2.position.set(31, 0, 58.75);
      stall2.rotation.y = Math.PI;
      this.levelGroup.add(stall2);
    }

    // 6. Rich Sunny Mediterranean City Buildings, Street Lamps & Blossoming Trees
    const stucco1 = createWallStuccoMaps('#fef3c7', this.maxAnisotropy);
    const stucco2 = createWallStuccoMaps('#dbeafe', this.maxAnisotropy);
    const stucco3 = createWallStuccoMaps('#fce7f3', this.maxAnisotropy);
    const stucco4 = createWallStuccoMaps('#d1fae5', this.maxAnisotropy);
    const stucco5 = createWallStuccoMaps('#ffedd5', this.maxAnisotropy);
    const stucco6 = createWallStuccoMaps('#ede9fe', this.maxAnisotropy);
    const shopSigns = [
      createShopSignTexture('מַאֲפִיַּת הַבֹּקֶר', 'לֶחֶם טָרִי וְעוּגוֹת', '#7c2d12', '#fde68a', this.maxAnisotropy),
      createShopSignTexture('חֲנוּת סְפָרִים', 'צִיּוּד לְבֵית הַסֵּפֶר', '#1e3a8a', '#bae6fd', this.maxAnisotropy),
      createShopSignTexture('קָפֶה הַשְּׁכוּנָה', 'מַאֲפִים וּמִיצִים', '#831843', '#fbcfe8', this.maxAnisotropy),
      createShopSignTexture('גְּלִידָרִיָּה', 'טְעָמִים מֵהַטֶּבַע', '#065f46', '#a7f3d0', this.maxAnisotropy),
      createShopSignTexture('פִּיצָה וּפָסְטָה', 'טָעִים וְחַם', '#9a3412', '#fed7aa', this.maxAnisotropy),
      createShopSignTexture('מַרְכּוֹל שְׁכוּנָתִי', 'פֵּרוֹת וִירָקוֹת', '#4c1d95', '#ddd6fe', this.maxAnisotropy),
    ];
    for (const st of [stucco1, stucco2, stucco3, stucco4, stucco5, stucco6]) {
      this.disposables.push(st.map, st.bumpMap);
    }
    this.disposables.push(...shopSigns);

    const stuccos = [stucco1, stucco2, stucco3, stucco4, stucco5, stucco6];
    const roofColors = [0xc2410c, 0x2563eb, 0x059669, 0xd97706, 0xdb2777, 0x7c3aed];

    const buildingSpecs: Array<[number, number, number, number, number, number, number]> = [
      [-11.5, 34, 7.2, 7.2, 8.2, Math.PI / 2, 0],
      [-11.5, 24, 7.2, 6.8, 9.6, Math.PI / 2, 3],
      [11.5, 34, 7.2, 7.2, 7.5, -Math.PI / 2, 2],
      [11.5, 24, 7.2, 6.8, 10.2, -Math.PI / 2, 4],
      [-11.5, 4, 7.2, 7.2, 8.6, Math.PI / 2, 1],
      [0, -7.2, 8.5, 6.8, 9.2, 0, 5],
      [9, -7.2, 7.2, 6.8, 7.8, 0, 0],
      [9, -17, 7.2, 7.2, 10.5, Math.PI / 2, 3],
      [40.5, 4, 7.4, 7.2, 8.4, -Math.PI / 2, 2],
      [40.5, -8, 7.4, 7.2, 10.0, -Math.PI / 2, 4],
      [40.5, -18, 7.4, 6.8, 8.8, -Math.PI / 2, 1],
      [40.5, -36, 7.4, 7.2, 9.5, -Math.PI / 2, 5],
      [17.5, -37, 7.2, 7.2, 8.2, Math.PI / 2, 0],
      // Open World outer skyline buildings framing the 6 districts
      [-16, -66, 9.0, 7.2, 10.2, 0, 3],
      [6, -66, 8.5, 7.2, 11.4, 0, 2],
      [-55, -66, 8.5, 7.2, 9.4, 0, 4],
      [86.5, 4, 7.8, 7.6, 9.2, -Math.PI / 2, 0],
      [86.5, -14, 7.8, 7.6, 10.8, -Math.PI / 2, 1],
      [86.5, -40, 7.8, 7.6, 9.6, -Math.PI / 2, 5],
      [86.5, 30, 7.8, 7.6, 8.6, -Math.PI / 2, 3],
      [-70.5, 28, 7.8, 7.6, 9.2, Math.PI / 2, 2],
      [-70.5, -8, 7.8, 7.6, 10.0, Math.PI / 2, 4],
      [-22, 70, 8.6, 7.2, 9.6, Math.PI, 0],
      [4, 70, 8.6, 7.2, 10.4, Math.PI, 3],
      [34, 70, 8.6, 7.2, 9.0, Math.PI, 5],
    ];

    buildingSpecs.forEach(([bx, bz, bw, bd, bh, rotY, fIdx], idx) => {
      const bxMin = bx - bw / 2 - 0.5;
      const bxMax = bx + bw / 2 + 0.5;
      const bzMin = bz - bd / 2 - 0.5;
      const bzMax = bz + bd / 2 + 0.5;
      const overlapsWalkable = this.level.walkableBounds.some(
        (wb) => bxMax > wb.xMin && bxMin < wb.xMax && bzMax > wb.zMin && bzMin < wb.zMax
      );
      if (overlapsWalkable) return;
      const st = stuccos[fIdx % stuccos.length];
      const usePitched = idx % 2 === 0;
      const roofSet = idx % 3 === 0 ? slateRoofMaps : terracottaRoofMaps;
      const b = createBuilding(
        bw,
        bd,
        bh,
        st.map,
        roofColors[idx % roofColors.length],
        roofColors[(idx + 2) % roofColors.length],
        {
          wallBumpMap: st.bumpMap,
          stoneMap: stoneMaps.map,
          stoneBumpMap: stoneMaps.bumpMap,
          roofMap: roofSet.map,
          roofBumpMap: roofSet.bumpMap,
          woodBumpMap,
          shopSignTex: shopSigns[idx % shopSigns.length],
          roofStyle: usePitched ? 'pitched' : 'modern',
          isCommercial: idx % 2 === 0,
        }
      );
      b.position.set(bx, 0, bz);
      b.rotation.y = rotY;
      this.levelGroup.add(b);
    });

    const baseTrees: Array<[number, number]> = [
      [-7.2, 38],
      [-7.2, 20],
      [7.2, 38],
      [7.2, 20],
      [-7.2, 9],
      [7.5, -3],
      [22.2, 9],
      [36.2, 8],
      [36.2, -2],
      [36.2, -13],
      [36.2, -32],
      [22.2, -33],
    ];
    const safeBaseTrees = baseTrees.filter(([tx, tz]) => {
      const inWalkable = this.level.walkableBounds.some((wb) => isPointInRect(tx, tz, wb, 1.0));
      const inRoad = this.level.roads.some((r) =>
        r.orientation === 'horizontal'
          ? tz >= r.crossMin - 1.2 && tz <= r.crossMax + 1.2
          : tx >= r.crossMin - 1.2 && tx <= r.crossMax + 1.2
      );
      return !inWalkable && !inRoad;
    });
    const extraTreeCoords: Array<[number, number]> = (this.level.extraTrees ?? []).map((t) => [
      t.x,
      t.z,
    ]);
    const treePalettes: TreePalette[] = ['green', 'lime', 'pink', 'purple', 'green'];
    [...safeBaseTrees, ...extraTreeCoords].forEach(([tx, tz], i) => {
      const t = createTree(0.9 + (i % 3) * 0.14, treePalettes[i % treePalettes.length]);
      t.position.set(tx, 0, tz);
      this.levelGroup.add(t);
    });

    const baseLamps: Array<[number, number, number]> = [
      [-5.6, 21, 0],
      [5.6, 30, Math.PI],
      [9.5, 9.2, Math.PI / 2],
      [23.5, -1.5, 0],
      [34.4, -19.5, Math.PI],
      [24.0, -31.5, 0],
    ];
    const safeBaseLamps = baseLamps.filter(([lx, lz]) => {
      const inRoad = this.level.roads.some((r) =>
        r.orientation === 'horizontal'
          ? lz >= r.crossMin - 0.5 && lz <= r.crossMax + 0.5
          : lx >= r.crossMin - 0.5 && lx <= r.crossMax + 0.5
      );
      return !inRoad;
    });
    const extraLampCoords: Array<[number, number, number]> = (this.level.extraLamps ?? []).map(
      (l) => [l.x, l.z, l.rotationY ?? 0]
    );
    for (const [lx, lz, rotY] of [...safeBaseLamps, ...extraLampCoords]) {
      const lamp = createStreetLamp();
      lamp.group.position.set(lx, 0, lz);
      lamp.group.rotation.y = rotY;
      this.levelGroup.add(lamp.group);
      this.streetLampMats.push(lamp.bulbMat);
    }

    // 6b. Safety Notice Posters & Living Ambient Neighborhood Actors
    for (const sp of this.level.safetyPosters ?? []) {
      const posterTex = createSafetyPosterTexture(
        sp.titleHe,
        sp.tipHe,
        sp.accentCss,
        sp.iconKind,
        this.maxAnisotropy
      );
      this.disposables.push(posterTex);
      const board = createSafetyPosterBoardMesh(posterTex, sp.accentHex, woodBumpMap);
      board.position.set(sp.x, 0, sp.z);
      board.rotation.y = sp.rotationY;
      this.levelGroup.add(board);
    }

    for (const aw of this.level.ambientWalkers ?? []) {
      if (aw.waypoints.length < 2) continue;
      const npc = createPedestrianNpc(aw.shirtHex, aw.variantIndex, fabricBumpMap);
      const p0 = aw.waypoints[0];
      const p1 = aw.waypoints[1];
      const yaw = Math.atan2(-(p1.x - p0.x), -(p1.z - p0.z));
      npc.group.position.set(p0.x, 0, p0.z);
      npc.group.rotation.y = yaw;
      this.levelGroup.add(npc.group);
      this.ambientWalkers.push({
        group: npc.group,
        leftLeg: npc.leftLeg,
        rightLeg: npc.rightLeg,
        leftArm: npc.leftArm,
        rightArm: npc.rightArm,
        waypoints: aw.waypoints,
        segIndex: 0,
        segT: 0,
        speed: aw.speed,
        yaw,
      });
    }

    for (const ap of this.level.ambientPets ?? []) {
      if (ap.waypoints.length < 2) continue;
      const rig = createCompanionPet(ap.kind === 'puppy' ? 'pet-puppy' : 'pet-cat');
      const p0 = ap.waypoints[0];
      const p1 = ap.waypoints[1];
      const yaw = Math.atan2(-(p1.x - p0.x), -(p1.z - p0.z));
      rig.group.position.set(p0.x, 0, p0.z);
      rig.group.rotation.y = yaw;
      this.levelGroup.add(rig.group);
      this.ambientPets.push({
        rig,
        waypoints: ap.waypoints,
        segIndex: 0,
        segT: 0,
        speed: ap.speed,
        yaw,
      });
    }

    for (const ac of this.level.ambientCyclists ?? []) {
      if (ac.waypoints.length < 2) continue;
      const rig = createAmbientCyclistMesh(ac.vehicleKind, ac.shirtHex, ac.helmetHex);
      const p0 = ac.waypoints[0];
      const p1 = ac.waypoints[1];
      const yaw = Math.atan2(-(p1.x - p0.x), -(p1.z - p0.z));
      rig.group.position.set(p0.x, 0, p0.z);
      rig.group.rotation.y = yaw;
      this.levelGroup.add(rig.group);
      this.ambientCyclists.push({
        def: ac,
        rig,
        segIndex: 0,
        segT: 0,
        yaw,
      });
    }

    // 7. Start Arch (Point A behind spawn) & Schoolhouse Goal Arch (Point B)
    const startTex = createBannerTexture(
      'נקודת א׳ · הבית',
      'צא לדרך בזהירות!',
      '#0284c7',
      '#bae6fd',
      this.maxAnisotropy
    );
    const goalTex = createBannerTexture(
      'נקודת ב׳ · בית הספר',
      'הגעת בשלום!',
      '#16a34a',
      '#fde047',
      this.maxAnisotropy
    );
    this.disposables.push(startTex, goalTex);

    const startArch = createGoalArch(startTex, 0x0ea5e9);
    const startFwdX = -Math.sin(initialYaw);
    const startFwdZ = -Math.cos(initialYaw);
    startArch.position.set(
      this.level.spawnX - startFwdX * 2.8,
      0,
      this.level.spawnZ - startFwdZ * 2.8
    );
    startArch.rotation.y = initialYaw;
    this.levelGroup.add(startArch);

    const goalArch = createGoalArch(goalTex, 0x22c55e);
    goalArch.position.set(this.level.goalX, 0, this.level.goalZ);
    this.levelGroup.add(goalArch);

    const schoolStucco = createWallStuccoMaps('#fef9c3', this.maxAnisotropy);
    const schoolSignTex = createShopSignTexture(
      'בֵּית הַסֵּפֶר הַשְּׁכוּנָתִי',
      'זְהִירוּת בַּדְּרָכִים · כִּתּוֹת א׳–ו׳',
      '#1e3a8a',
      '#fde047',
      this.maxAnisotropy
    );
    this.disposables.push(schoolStucco.map, schoolStucco.bumpMap, schoolSignTex);
    const schoolBuilding = createBuilding(14, 7, 9.5, schoolStucco.map, 0xdc2626, 0x2563eb, {
      wallBumpMap: schoolStucco.bumpMap,
      stoneMap: stoneMaps.map,
      stoneBumpMap: stoneMaps.bumpMap,
      roofMap: terracottaRoofMaps.map,
      roofBumpMap: terracottaRoofMaps.bumpMap,
      woodBumpMap,
      shopSignTex: schoolSignTex,
      roofStyle: 'pitched',
      isSchool: true,
    });
    schoolBuilding.position.set(this.level.goalX, 0, this.level.goalZ - 10.5);
    this.levelGroup.add(schoolBuilding);

    this.goalBeacon = new THREE.Mesh(
      new THREE.RingGeometry(2.1, 2.55, 32),
      new THREE.MeshBasicMaterial({
        color: 0x4ade80,
        transparent: true,
        opacity: 0.75,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    this.goalBeacon.rotation.x = -Math.PI / 2;
    this.goalBeacon.position.set(this.level.goalX, 0.05, this.level.goalZ);
    this.levelGroup.add(this.goalBeacon);

    // 8. Reflective Vest + Flashlight Pickup
    this.vestPickupMesh = createVestPickupMesh();
    this.vestPickupMesh.position.set(this.level.vestPickup.x, 0, this.level.vestPickup.z);
    this.levelGroup.add(this.vestPickupMesh);

    // 9. Crossing Guard at School Crosswalk + Neighbor Pedestrians
    const stopTex = createRoadSignTexture('stop', this.maxAnisotropy);
    this.disposables.push(stopTex);
    this.guardRig = createCrossingGuard(stopTex, fabricBumpMap);
    this.guardRig.group.position.set(
      this.level.crossingGuardPos.x,
      0,
      this.level.crossingGuardPos.z
    );
    this.guardRig.group.rotation.y = this.level.crossingGuardPos.rotationY;
    this.levelGroup.add(this.guardRig.group);

    const npcColors = [0xec4899, 0x3b82f6, 0x10b981];
    this.level.roads.slice(0, 3).forEach((r, idx) => {
      const cwMid = (r.cwMin + r.cwMax) / 2;
      const axis: 'x' | 'z' = r.orientation === 'horizontal' ? 'z' : 'x';
      const startCoord = r.crossMax + 1.0;
      const endCoord = r.crossMin - 1.0;
      const fixedCoord = cwMid + (idx === 1 ? -1.1 : 1.1);
      const rotY = axis === 'z' ? 0 : Math.PI / 2;
      const npc = createPedestrianNpc(npcColors[idx % npcColors.length], idx, fabricBumpMap);
      const px = axis === 'x' ? startCoord : fixedCoord;
      const pz = axis === 'z' ? startCoord : fixedCoord;
      npc.group.position.set(px, 0, pz);
      npc.group.rotation.y = rotY;
      this.levelGroup.add(npc.group);
      this.npcs.push({
        group: npc.group,
        leftLeg: npc.leftLeg,
        rightLeg: npc.rightLeg,
        leftArm: npc.leftArm,
        rightArm: npc.rightArm,
        roadId: r.id,
        axis,
        startCoord,
        endCoord,
        fixedCoord,
        dir: 1,
        progress: 0,
        baseRotY: rotY,
      });
    });

    // 10. Safety Stars
    for (const s of this.level.stars) {
      const starMesh = createStarPickupMesh();
      starMesh.position.set(s.x, 0, s.z);
      this.levelGroup.add(starMesh);
      this.stars.push({
        id: s.id,
        labelHe: s.labelHe,
        x: s.x,
        z: s.z,
        mesh: starMesh,
        collected: false,
      });
    }

    // 10b. Collectible Safety Coins
    for (const c of this.level.coins) {
      const coinMesh = createCoinMesh();
      coinMesh.position.set(c.x, 0, c.z);
      this.levelGroup.add(coinMesh);
      this.coinMeshes.push({
        id: c.id,
        origX: c.x,
        origZ: c.z,
        x: c.x,
        z: c.z,
        value: c.value,
        mesh: coinMesh,
        collected: false,
        respawnTimer: 0,
      });
    }

    // 10c. Coin Magnet Powerups (Open World)
    for (const m of this.level.magnets ?? []) {
      const magMesh = createMagnetPickupMesh();
      magMesh.position.set(m.x, 0, m.z);
      this.levelGroup.add(magMesh);
      this.magnetMeshes.push({
        id: m.id,
        x: m.x,
        z: m.z,
        mesh: magMesh,
        collected: false,
        respawnTimer: 0,
      });
    }

    // 10d. Skateboard & Spring Shoes Mobility Boost Stations (Open World)
    for (const bp of this.level.boostPads ?? []) {
      const padMesh = createBoostPadMesh(bp.kind);
      padMesh.position.set(bp.x, 0, bp.z);
      this.levelGroup.add(padMesh);
      this.boostPadMeshes.push({
        id: bp.id,
        kind: bp.kind,
        x: bp.x,
        z: bp.z,
        durationSec: bp.durationSec,
        mesh: padMesh,
        collected: false,
        respawnTimer: 0,
      });
    }

    // 11. Road Sign Decision Checkpoints (Route mode) & Decorative Signs (Open World)
    for (const cp of this.level.checkpoints) {
      const signTex = createRoadSignTexture(cp.signKind, this.maxAnisotropy);
      this.disposables.push(signTex);
      const { group, ring } = createRoadSign(cp.signKind, signTex);
      group.position.set(cp.x, 0, cp.z);
      group.rotation.y = cp.rotationY ?? 0;
      this.levelGroup.add(group);
      this.checkpoints.push({
        def: cp,
        group,
        ring,
        resolved: false,
      });
    }

    for (const ds of this.level.decorativeSigns ?? []) {
      const signTex = createRoadSignTexture(ds.signKind, this.maxAnisotropy);
      this.disposables.push(signTex);
      const { group, ring } = createRoadSign(ds.signKind, signTex);
      ring.visible = false;
      group.position.set(ds.x, 0, ds.z);
      group.rotation.y = ds.rotationY;
      this.levelGroup.add(group);
    }

    // 11b. Active Road-Safety Patrol Stations
    for (const ps of this.level.patrolStations ?? []) {
      const rig = createPatrolStationMesh(stopTex);
      rig.group.position.set(ps.x, 0, ps.z);
      this.levelGroup.add(rig.group);
      this.patrolStations.push({ def: ps, rig, completed: false });
    }

    // 11c. Interactive Sports Court Shooting Stations (Open World)
    for (const sp of this.level.sportsStations ?? []) {
      const ringRig = createSportsStationRingMesh(sp.kind);
      ringRig.group.position.set(sp.x, 0, sp.z);
      this.levelGroup.add(ringRig.group);
      this.sportsStations.push({ def: sp, ringRig });
    }

    // 11d. Interactive Neighbors Asking for Crossing Help (Open World)
    for (const nb of this.level.neighbors ?? []) {
      const rig = createNeighborRig(nb.shirtHex, nb.variantIndex, nb.giftKind, fabricBumpMap);
      const waitYaw = Math.atan2(-(nb.destX - nb.waitX), -(nb.destZ - nb.waitZ));
      rig.group.position.set(nb.waitX, 0, nb.waitZ);
      rig.group.rotation.y = waitYaw;
      this.levelGroup.add(rig.group);
      this.activeNeighbors.push({
        def: nb,
        rig,
        status: 'waiting',
        x: nb.waitX,
        z: nb.waitZ,
        yaw: waitYaw,
      });
    }

    // 12. Player Kid Character with Selected Avatar + Equipped Shop Gear + Companion Pet
    this.kid = createCartoonKid(getAvatarDef(this.avatarId), fabricBumpMap, stopTex);
    this.kid.applyEquipment(this.equipped);
    this.kid.group.position.set(this.playerX, 0, this.playerZ);
    this.kid.bodyRoot.rotation.y = this.playerYaw;

    this.playerMagnetAura = new THREE.Mesh(
      new THREE.RingGeometry(0.72, 0.92, 28),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.72,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    this.playerMagnetAura.rotation.x = -Math.PI / 2;
    this.playerMagnetAura.position.y = 0.04;
    this.playerMagnetAura.visible = false;
    this.kid.group.add(this.playerMagnetAura);

    this.levelGroup.add(this.kid.group);

    this.syncPetMesh();
    this.syncQuestVisuals();
    this.applyWeatherImmediate(this.activeWeather);
    if (this.gameState === 'title') {
      this.snapTitleCamera();
    }
  }

  private getCurrentQuest(): DeliveryQuestDef | null {
    const quests = this.level.deliveryQuests;
    if (!quests || quests.length === 0) return null;
    if (this.gameMode === 'open_world') {
      return quests[this.activeQuestIndex % quests.length];
    }
    if (this.activeQuestIndex >= quests.length) return null;
    return quests[this.activeQuestIndex];
  }

  private syncQuestVisuals(): void {
    if (this.questMarkerRig) {
      this.levelGroup.remove(this.questMarkerRig.group);
      this.questMarkerRig = null;
    }
    if (this.escortRig) {
      this.levelGroup.remove(this.escortRig.group);
      this.escortRig = null;
    }

    const q = this.getCurrentQuest();
    if (!q) return;

    const rig = createQuestMarkerRig(q.kind);
    const isCarrying = this.questPhase === 'carrying';
    rig.setMode(isCarrying);
    rig.group.position.set(
      isCarrying ? q.dropoffX : q.pickupX,
      0,
      isCarrying ? q.dropoffZ : q.pickupZ
    );
    this.levelGroup.add(rig.group);
    this.questMarkerRig = rig;

    if (isCarrying && q.isEscort) {
      this.escortRig = createEscortCompanion(
        q.kind === 'puppy' ? 'puppy' : 'friend',
        this.fabricBumpMap ?? undefined
      );
      this.escortX = this.playerX + 0.9;
      this.escortZ = this.playerZ + 0.7;
      this.escortYaw = this.playerYaw;
      this.escortRig.group.position.set(this.escortX, 0, this.escortZ);
      this.escortRig.group.rotation.y = this.escortYaw;
      this.levelGroup.add(this.escortRig.group);
    }
  }

  private syncPetMesh(): void {
    const wantPetId = this.equipped.pet;
    if (this.currentPetId === wantPetId && (wantPetId === null || this.petRig)) {
      return;
    }
    if (this.petRig) {
      this.levelGroup.remove(this.petRig.group);
      this.petRig = null;
    }
    this.currentPetId = wantPetId;
    if (!wantPetId) return;

    this.petRig = createCompanionPet(wantPetId);
    this.petX = this.playerX + 0.95;
    this.petZ = this.playerZ + 0.45;
    this.petYaw = this.playerYaw;
    this.petRig.group.position.set(this.petX, 0, this.petZ);
    this.petRig.group.rotation.y = this.petYaw;
    this.levelGroup.add(this.petRig.group);
  }

  public setDifficulty(diff: DifficultyId): void {
    if (this.difficulty !== diff) {
      this.buildLevel(diff, this.gameMode);
      this.emitHud(true);
    }
  }

  public setGameMode(mode: GameMode): void {
    if (this.gameMode !== mode) {
      this.gameMode = mode;
      if (this.gameState === 'title') {
        this.buildLevel(this.difficulty, mode);
      }
      this.emitHud(true);
    }
  }

  public setAvatar(avatarId: AvatarId): void {
    this.avatarId = normalizeAvatarId(avatarId);
    if (this.kid) {
      this.kid.applyAvatar(getAvatarDef(this.avatarId));
    }
  }

  public setEquipment(equipped: EquippedAccessories): void {
    this.equipped = { ...equipped };
    if (this.kid) {
      this.kid.applyEquipment(this.equipped);
    }
    this.syncPetMesh();
  }

  public syncEconomySnapshot(
    coins: number,
    dailyMissions: DailyMissionDef[],
    wheelReady: boolean,
    wheelSpunToday: boolean,
    coinStreak = this.coinStreakSnapshot
  ): void {
    this.coinsSnapshot = coins;
    this.dailyMissionsSnapshot = dailyMissions;
    this.wheelReadySnapshot = wheelReady;
    this.wheelSpunTodaySnapshot = wheelSpunToday;
    this.coinStreakSnapshot = coinStreak;
    this.emitHud(true);
  }

  public syncProgressionSnapshot(safetyXp: number): void {
    this.safetyXpSnapshot = safetyXp;
    this.emitHud(true);
  }

  public syncSecretStarsSnapshot(foundIds: string[]): void {
    this.collectedSecretStarIds = new Set(foundIds);
    if (this.gameMode === 'open_world') {
      for (const s of this.secretStars) {
        if (this.collectedSecretStarIds.has(s.def.id) && !s.found) {
          s.found = true;
          s.rig.group.visible = false;
        }
      }
    }
    this.emitHud(true);
  }

  private findNearbyBikeStation(): ActiveBikeStation | null {
    for (const bs of this.rideStations) {
      const dx = this.playerX - bs.def.x;
      const dz = this.playerZ - bs.def.z;
      if (dx * dx + dz * dz <= 2.35 * 2.35) {
        return bs;
      }
    }
    return null;
  }

  private isInsideAnyBikeLane(): boolean {
    if (isPointInRect(this.playerX, this.playerZ, this.level.bikeLane, 0.2)) {
      return true;
    }
    for (const obl of this.level.openBikeLanes ?? []) {
      if (isPointInRect(this.playerX, this.playerZ, obl, 0.2)) {
        return true;
      }
    }
    return false;
  }

  public toggleHelmet(): void {
    if (this.gameState !== 'playing' || this.gameMode !== 'open_world') return;
    this.hasHelmet = !this.hasHelmet;
    this.kid?.setHelmetEquipped(this.hasHelmet);
    soundEngine.playHelmetClick();
    if (this.hasHelmet) {
      this.spawnParticles(this.playerX, 1.85, this.playerZ, 0x06b6d4, 14);
      this.showBanner(
        'קַסְדָּה רְכוּסָה בְּבִטְחָה! עַכְשָׁו מֻתָּר לִרְכֹּב בִּמְהִירוּת מְלֵאָה',
        'good',
        3.0
      );
    } else {
      this.showBanner(
        'הַקַּסְדָּה הוּסְרָה — חָבוּשׁ אֶת הַקַּסְדָּה לִפְנֵי רְכִיבָה בְּאוֹפַנַּיִם אוֹ קוֹרְקִינֶט!',
        'warn',
        2.8
      );
    }
    this.emitHud(true);
  }

  public toggleFreeRide(): void {
    if (this.gameState !== 'playing' || this.gameMode !== 'open_world') return;

    if (this.rideMode !== 'none') {
      const prevKind = this.rideMode;
      this.rideMode = 'none';
      this.kid?.setRideVehicle('none');
      soundEngine.playStep();
      const nearCw = findNearbyCrosswalk(this.playerX, this.playerZ, this.level.roads, 4.4);
      const kindLabel = prevKind === 'bike' ? 'הָאוֹפַנַּיִם' : 'הַקּוֹרְקִינֶט';
      if (nearCw && this.hasHelmet) {
        this.pendingSafeDismountRoadId = nearCw.id;
        this.spawnParticles(this.playerX, 1.3, this.playerZ, 0x22c55e, 14);
        this.showBanner(
          `יָרַדְתָּ מֵ${kindLabel} לִפְנֵי הַמַּעֲבָר! חֲצֵה עַכְשָׁו בָּרֶגֶל לְבוֹנוּס בְּטִיחוּת`,
          'good',
          3.2
        );
      } else {
        this.showBanner(`יָרַדְתָּ מֵ${kindLabel} לַהֲלִיכָה בָּרֶגֶל`, 'info', 2.4);
      }
      this.emitHud(true);
      return;
    }

    const station = this.findNearbyBikeStation();
    if (station) {
      this.unlockedRideKind = station.def.vehicleKind;
    }
    const targetKind = station ? station.def.vehicleKind : this.unlockedRideKind;
    if (!targetKind) {
      this.showBanner(
        'גַּשׁ לְאַחַת מִתַּחֲנוֹת הָאוֹפַנַּיִם אוֹ הַקּוֹרְקִינֶט בַּשְּׁכוּנָה כְּדֵי לְהַתְחִיל לִרְכֹּב!',
        'info',
        3.2
      );
      return;
    }

    this.rideMode = targetKind;
    this.pendingSafeDismountRoadId = null;
    this.kid?.setRideVehicle(targetKind);
    soundEngine.playBikeBell();
    this.spawnParticles(this.playerX, 1.2, this.playerZ, 0x0ea5e9, 16);
    const vehicleLabel = targetKind === 'bike' ? 'הָאוֹפַנַּיִם' : 'הַקּוֹרְקִינֶט';
    if (!this.hasHelmet) {
      this.showBanner(
        `עָלִיתָ עַל ${vehicleLabel}! לְחַץ [H] לִרְכִיסַת קַסְדָּה — לֹא רוֹכְבִים בִּלְעָדֶיהָ!`,
        'warn',
        3.4
      );
    } else {
      this.showBanner(
        `רְכִיבָה בְּטוּחָה עַל ${vehicleLabel} עִם קַסְדָּה! זְכֹר לָרֶדֶת [B] לִפְנֵי מַעֲבַר חֲצִיָּה`,
        'good',
        3.2
      );
    }
    this.emitHud(true);
  }

  public setWeatherMode(mode: WeatherMode): void {
    this.weatherMode = mode;
    if (mode !== 'dynamic') {
      this.activeWeather = mode;
    } else if (this.gameState === 'title') {
      this.activeWeather = 'sunny';
    }
    if (this.gameState === 'title') {
      this.applyWeatherImmediate(this.activeWeather);
    } else {
      soundEngine.setRainAmbiance(this.activeWeather === 'rain' && this.gameState === 'playing');
    }
    this.emitHud(true);
  }

  public cycleWeatherInGame(): void {
    const order: ActiveWeather[] = ['sunny', 'rain', 'sunset'];
    const idx = order.indexOf(this.activeWeather);
    const next = order[(idx + 1) % order.length];
    this.weatherMode = next;
    this.activeWeather = next;
    soundEngine.setRainAmbiance(next === 'rain' && this.gameState === 'playing');
    const msg =
      next === 'rain'
        ? 'מֶזֶג אֲוִיר: גֶּשֶׁם! מֶרְחַק הַבְּלִימָה שֶׁל הָרְכָבִים אָרֹךְ יוֹתֵר.'
        : next === 'sunset'
          ? 'מֶזֶג אֲוִיר: שְׁקִיעָה! הָרְאוּת נְמוּכָה — אֵפוֹד זוֹהֵר עוֹזֵר מְאֹד!'
          : 'מֶזֶג אֲוִיר: שֶׁמֶשׁ נְעִימָה וּבְהִירָה.';
    this.showBanner(msg, 'info', 3.0);
    this.emitHud(true);
  }

  public startGame(difficulty?: DifficultyId, mode?: GameMode): void {
    soundEngine.unlock();
    const targetDiff = difficulty ?? this.difficulty;
    const targetMode = mode ?? this.gameMode;
    this.gameState = 'playing';
    this.buildLevel(targetDiff, targetMode);
    const initYaw =
      targetMode === 'open_world'
        ? 0
        : getRouteCameraYaw(this.playerX, this.playerZ, this.level.routeWaypoints);
    this.playerYaw = initYaw;
    this.cameraYaw = initYaw;
    this.kid.bodyRoot.rotation.y = initYaw;
    this.keysHeld.clear();
    this.virtualMove.x = 0;
    this.virtualMove.z = 0;
    document.body.dataset.state = 'playing';
    const fwdX = -Math.sin(initYaw);
    const fwdZ = -Math.cos(initYaw);
    this.camera.position.set(this.playerX - fwdX * 7.2, 6.2, this.playerZ - fwdZ * 7.2);
    this.lookAtX = this.playerX + fwdX * 6.5;
    this.lookAtZ = this.playerZ + fwdZ * 6.5;
    this.camera.lookAt(this.lookAtX, 1.35, this.lookAtZ);
    soundEngine.setMusicPlaying(true);
    soundEngine.setRainAmbiance(this.activeWeather === 'rain');
    this.showBanner(
      targetMode === 'open_world'
        ? 'עוֹלָם פָּתוּחַ! טַיְּלוּ בָּעִיר, הִשָּׁמְרוּ לַכְּלָלִים וְאִסְפוּ מַטְבְּעוֹת לַחֲנוּת!'
        : 'צֵא לַדֶּרֶךְ! עֲקֹב אַחַר הַחִצִּים עַל הַמִּדְרָכָה וַחֲצֵה רַק בַּפַּסִּים הָרָחְבִּיִּים',
      'info',
      4.2
    );
    this.callbacks.onGameStateChange('playing');
    this.emitHud(true);
    this.renderer.domElement.focus();
  }

  public pauseGame(): void {
    if (this.gameState !== 'playing') return;
    this.keysHeld.clear();
    this.virtualMove.x = 0;
    this.virtualMove.z = 0;
    this.gameState = 'paused';
    document.body.dataset.state = 'paused';
    soundEngine.setMusicPlaying(false);
    soundEngine.setRainAmbiance(false);
    this.callbacks.onGameStateChange('paused');
    this.emitHud(true);
  }

  public resumeGame(): void {
    if (this.gameState !== 'paused') return;
    this.keysHeld.clear();
    this.gameState = 'playing';
    document.body.dataset.state = 'playing';
    soundEngine.setMusicPlaying(true);
    soundEngine.setRainAmbiance(this.activeWeather === 'rain');
    this.callbacks.onGameStateChange('playing');
    this.emitHud(true);
    this.renderer.domElement.focus();
  }

  public returnToTitle(): void {
    this.keysHeld.clear();
    this.virtualMove.x = 0;
    this.virtualMove.z = 0;
    this.gameState = 'title';
    document.body.dataset.state = 'title';
    soundEngine.setMusicPlaying(false);
    soundEngine.setRainAmbiance(false);
    this.buildLevel(this.difficulty, this.gameMode);
    this.callbacks.onGameStateChange('title');
    this.emitHud(true);
  }

  public restartGame(): void {
    this.startGame(this.difficulty, this.gameMode);
  }

  public setVirtualMove(x: number, z: number): void {
    this.virtualMove.x = Math.max(-1, Math.min(1, x));
    this.virtualMove.z = Math.max(-1, Math.min(1, z));
  }

  private addScore(points: number): void {
    const prev = Math.round(this.score);
    this.score = clampScore(this.score + points);
    const next = Math.round(this.score);
    if (this.gameMode === 'open_world' && next > prev) {
      this.callbacks.onOpenWorldScoreUpdate?.(next);
    }
  }

  private awardSafetyXp(delta: number): void {
    if (delta <= 0) return;
    this.safetyXpSnapshot += delta;
    this.callbacks.onSafetyXpDelta?.(delta);
  }

  private findNearbyIdlePatrolIndex(): number {
    for (let i = 0; i < this.patrolStations.length; i++) {
      const st = this.patrolStations[i];
      if (st.completed) continue;
      const dx = this.playerX - st.def.x;
      const dz = this.playerZ - st.def.z;
      if (dx * dx + dz * dz <= 2.35 * 2.35) return i;
    }
    return -1;
  }

  private findNearbySportsIndex(): number {
    for (let i = 0; i < this.sportsStations.length; i++) {
      const sp = this.sportsStations[i];
      const dx = this.playerX - sp.def.x;
      const dz = this.playerZ - sp.def.z;
      if (dx * dx + dz * dz <= 2.2 * 2.2) return i;
    }
    return -1;
  }

  private findNearbyWaitingNeighborIndex(): number {
    for (let i = 0; i < this.activeNeighbors.length; i++) {
      const nb = this.activeNeighbors[i];
      if (nb.status !== 'waiting') continue;
      const dx = this.playerX - nb.x;
      const dz = this.playerZ - nb.z;
      if (dx * dx + dz * dz <= 2.6 * 2.6) return i;
    }
    return -1;
  }

  private startPatrolShift(stationIndex: number): void {
    const st = this.patrolStations[stationIndex];
    if (!st) return;
    const kids: ActivePatrolKid[] = [];
    const shirts = [0x0ea5e9, 0xec4899];
    for (let i = 0; i < 2; i++) {
      const npc = createPedestrianNpc(shirts[i], i + 1, this.fabricBumpMap ?? undefined);
      npc.group.scale.setScalar(0.84);
      const offsetX = (i === 0 ? -0.55 : 0.55) * (Math.abs(st.def.pedCrossEndX - st.def.pedWaitX) < 1 ? 1 : 0);
      const offsetZ = (i === 0 ? -0.55 : 0.55) * (Math.abs(st.def.pedCrossEndZ - st.def.pedWaitZ) < 1 ? 1 : 0);
      npc.group.position.set(st.def.pedWaitX + offsetX, 0, st.def.pedWaitZ + offsetZ);
      npc.group.rotation.y = Math.atan2(
        -(st.def.pedCrossEndX - st.def.pedWaitX),
        -(st.def.pedCrossEndZ - st.def.pedWaitZ)
      );
      this.levelGroup.add(npc.group);
      kids.push({
        group: npc.group,
        leftLeg: npc.leftLeg,
        rightLeg: npc.rightLeg,
        leftArm: npc.leftArm,
        rightArm: npc.rightArm,
        progress: 0,
      });
    }

    this.activePatrol = {
      stationIndex,
      phase: 'halting',
      timer: 1.0,
      kids,
    };
    this.patrolHaltedRoadId = st.def.roadId;
    st.rig.setActive(true, false);
    this.kid.vestGroup.visible = true;
    this.kid.setPatrolDuty(true, true);
    soundEngine.playPatrolWhistle();
    this.spawnParticles(st.def.x, 1.5, st.def.z, 0xfacc15, 16);
    this.showBanner(
      `${st.def.labelHe}! מְרִימִים אֶת תַּמְרוּר הָעֲצֹר — הָרְכָבִים עוֹצְרִים`,
      'info',
      3.2
    );
    this.emitHud(true);
  }

  private cancelPatrolShift(reasonHe: string): void {
    if (!this.activePatrol) return;
    const st = this.patrolStations[this.activePatrol.stationIndex];
    for (const k of this.activePatrol.kids) {
      this.levelGroup.remove(k.group);
    }
    this.activePatrol = null;
    this.patrolHaltedRoadId = null;
    st?.rig.setActive(false, false);
    this.kid.setPatrolDuty(false, false);
    this.kid.vestGroup.visible = this.hasVest;
    this.showBanner(reasonHe, 'warn', 2.6);
    this.emitHud(true);
  }

  private completePatrolShift(): void {
    if (!this.activePatrol) return;
    const st = this.patrolStations[this.activePatrol.stationIndex];
    for (const k of this.activePatrol.kids) {
      this.levelGroup.remove(k.group);
    }
    this.activePatrol = null;
    this.patrolHaltedRoadId = null;
    if (st) {
      st.completed = true;
      st.rig.setActive(false, true);
    }
    this.kid.setPatrolDuty(false, false);
    this.kid.vestGroup.visible = this.hasVest;

    this.patrolShiftsDone++;
    this.addScore(85);
    this.callbacks.onCoinsDelta?.(35);
    this.callbacks.onPatrolShiftComplete?.();
    this.awardSafetyXp(60);
    soundEngine.playQuestComplete();
    this.spawnParticles(this.playerX, 1.8, this.playerZ, 0x22c55e, 24);
    this.showBanner(
      'מִשְׁמֶרֶת זֶהָ"ב הֻשְׁלְמָה בְּהַצְלָחָה! (+85 נְקֻדּוֹת · +35 מַטְבְּעוֹת · +60 XP)',
      'good',
      3.6
    );
    this.emitHud(true);
  }

  private launchSportsShot(): void {
    if (!this.sportsAim) return;
    const st = this.sportsStations[this.sportsAim.stationIndex];
    const power = this.sportsAim.power;
    this.sportsAim = null;
    if (!st) return;

    const { def } = st;
    const scored = power >= 58 && power <= 88;
    const { mesh, shadow } = createSportsBallMesh(def.kind);
    const startX = this.playerX;
    const startY = def.kind === 'basketball' ? 1.4 : 0.24;
    const startZ = this.playerZ;
    mesh.position.set(startX, startY, startZ);
    shadow.position.set(startX, 0.03, startZ);
    this.levelGroup.add(mesh, shadow);

    let endX = def.targetX;
    let endY = def.targetY;
    let endZ = def.targetZ;
    if (!scored) {
      const missSide = power < 58 ? -1.4 : 1.5;
      endX += (power % 2 === 0 ? 1 : -1) * 1.15;
      endZ += missSide * (def.kind === 'basketball' ? -0.9 : 1.0);
      endY = 0.25;
    }

    this.flyingBalls.push({
      kind: def.kind,
      mesh,
      shadow,
      startX,
      startY,
      startZ,
      endX,
      endY,
      endZ,
      arcHeight: def.kind === 'basketball' ? 4.4 : 1.45,
      t: 0,
      duration: def.kind === 'basketball' ? 0.85 : 0.65,
      scored,
    });

    if (scored) {
      this.sportsCombo++;
      this.sportsGoalsDone++;
      const pts = 45 + Math.min(30, (this.sportsCombo - 1) * 15);
      const coins = 15 + Math.min(15, (this.sportsCombo - 1) * 5);
      this.addScore(pts);
      this.callbacks.onCoinsDelta?.(coins);
      this.callbacks.onSportsGoalScored?.();
      this.awardSafetyXp(35);
      if (def.kind === 'basketball') {
        soundEngine.playBasketballSwish();
      } else {
        soundEngine.playGoalCheer();
      }
      this.spawnParticles(def.targetX, Math.max(1.2, def.targetY), def.targetZ, 0xfacc15, 22);
      const comboMsg = this.sportsCombo >= 2 ? ` · רֶצֶף ${this.sportsCombo}!` : '';
      const hitLabel = def.kind === 'basketball' ? 'סַל מֻשְׁלָם!' : 'גּוֹל אַדִּיר!';
      this.showBanner(
        `${hitLabel} (+${pts} נְקֻדּוֹת · +${coins} מַטְבְּעוֹת · +35 XP)${comboMsg}`,
        'good',
        3.0
      );
    } else {
      this.sportsCombo = 0;
      soundEngine.playWarningAlert();
      this.showBanner('כִּמְעַט! כַּוְּנוּ לַלְּחִיצָה בָּאֵזוֹר הַיָּרֹק שֶׁל הַמַּד', 'warn', 2.4);
    }
    this.emitHud(true);
  }

  private startNeighborEscort(idx: number): void {
    const nb = this.activeNeighbors[idx];
    if (!nb || nb.status !== 'waiting') return;
    nb.status = 'escorting';
    nb.rig.setState('escorting');
    this.escortingNeighborIndex = idx;
    soundEngine.playQuestStart();
    this.spawnParticles(nb.x, 1.5, nb.z, 0x38bdf8, 16);
    this.showBanner(
      `מְלַוִּים אֶת ${nb.def.nameHe} לַצַּד הַשֵּׁנִי בַּפַּסִּים הָרָחְבִּיִּים!`,
      'info',
      3.4
    );
    this.emitHud(true);
  }

  public triggerAction(): void {
    if (this.gameState !== 'playing' || this.activeCheckpoint) return;

    // 1. Active Patrol release traffic step
    if (this.activePatrol && this.activePatrol.phase === 'ready_to_release') {
      this.completePatrolShift();
      return;
    }

    // 2. Release sports power shot
    if (this.sportsAim) {
      this.launchSportsShot();
      return;
    }

    // 3. Start idle patrol shift
    if (!this.activePatrol) {
      const patrolIdx = this.findNearbyIdlePatrolIndex();
      if (patrolIdx >= 0) {
        this.startPatrolShift(patrolIdx);
        return;
      }
    }

    // 4. Start sports aiming gauge
    const sportsIdx = this.findNearbySportsIndex();
    if (sportsIdx >= 0) {
      this.sportsAim = { stationIndex: sportsIdx, power: 15, dir: 1 };
      soundEngine.playPickup();
      this.emitHud(true);
      return;
    }

    // 5. Accept waiting neighbor crossing help
    if (this.escortingNeighborIndex === null) {
      const nbIdx = this.findNearbyWaitingNeighborIndex();
      if (nbIdx >= 0) {
        this.startNeighborEscort(nbIdx);
        return;
      }
    }

    // 5b. Open World Bike/Scooter contextual helmet & crosswalk dismount & station mount
    if (this.gameMode === 'open_world') {
      if (this.rideMode !== 'none' && !this.hasHelmet) {
        this.toggleHelmet();
        return;
      }
      const nearCwQuick = findNearbyCrosswalk(this.playerX, this.playerZ, this.level.roads, 4.2);
      if (this.rideMode !== 'none' && nearCwQuick) {
        this.toggleFreeRide();
        return;
      }
      if (this.rideMode === 'none' && this.findNearbyBikeStation()) {
        this.toggleFreeRide();
        return;
      }
    }

    // 6. Standard synchronized head + camera look-both-ways scan on Space / E
    this.lookTimer = this.lookDuration;
    soundEngine.playLookAround();

    const nearParked = findNearbyParkedVehicle(
      this.playerX,
      this.playerZ,
      this.level.parkedVehicles
    );
    if (nearParked && !this.peekedParkedIds.has(nearParked.id)) {
      this.peekedParkedIds.add(nearParked.id);
      const pts = 40 + getWeatherVisibilityScoreBonus(this.activeWeather, this.hasVest);
      this.score += pts;
      this.callbacks.onCoinsDelta?.(20);
      this.callbacks.onDailyProgress?.('look', 1);
      this.callbacks.onLookCheck?.();
      this.spawnParticles(this.playerX, 1.8, this.playerZ, 0xfbbf24, 14);
      this.showBanner(
        `הֲצָצָה זְהִירָה מֵעֵבֶר לָרֶכֶב הַחוֹנֶה! (+${pts} נְקֻדּוֹת · +20 מַטְבְּעוֹת)`,
        'good',
        3.0
      );
      this.emitHud(true);
      return;
    }

    const nearCw = findNearbyCrosswalk(this.playerX, this.playerZ, this.level.roads, 4.2);
    if (nearCw && !this.lookedRoads.has(nearCw.id)) {
      this.lookedRoads.add(nearCw.id);
      const bonus = getWeatherVisibilityScoreBonus(this.activeWeather, this.hasVest);
      const totalPts = 35 + bonus;
      this.score += totalPts;
      this.callbacks.onCoinsDelta?.(15);
      this.callbacks.onDailyProgress?.('look', 1);
      this.callbacks.onLookCheck?.();
      this.spawnParticles(this.playerX, 1.8, this.playerZ, 0x38bdf8, 12);
      const vestText = bonus > 0 ? ` (כּוֹלֵל +${bonus} בּוֹנוּס אֵפוֹד זוֹהֵר!)` : '';
      this.showBanner(
        `מְצֻיָּן! הִסְתַּכַּלְתָּ יָמִינָה וּשְׂמֹאלָה (+${totalPts} · +15 מַטְבְּעוֹת)${vestText}`,
        'good',
        2.8
      );
      this.emitHud(true);
      return;
    }

    if (this.gameMode === 'open_world' && this.openWorldLookCooldown <= 0) {
      this.openWorldLookCooldown = 3.0;
      this.callbacks.onDailyProgress?.('look', 1);
      this.callbacks.onCoinsDelta?.(5);
      this.callbacks.onLookCheck?.();
      this.spawnParticles(this.playerX, 1.8, this.playerZ, 0x38bdf8, 8);
      this.showBanner('מַבָּט בָּטוּחַ לַצְּדָדִים! (+5 מַטְבְּעוֹת)', 'good', 2.2);
      this.emitHud(true);
    }
  }

  public submitDecisionChoice(choiceIndex: number): void {
    if (!this.activeCheckpoint || this.gameState !== 'playing') return;
    const cp = this.activeCheckpoint;
    const res = resolveDecisionChoice(cp, choiceIndex);
    const entry = this.checkpoints.find((c) => c.def.id === cp.id);
    if (entry) {
      entry.resolved = true;
      entry.ring.visible = false;
    }

    this.score = clampScore(this.score + res.pointsDelta);
    if (res.livesDelta < 0) {
      this.mistakeCount++;
      this.crossingCombo = 0;
      this.callbacks.onSafetyInfraction?.();
      if (this.gameMode === 'open_world') {
        this.callbacks.onCoinsDelta?.(-10);
      } else {
        this.lives = Math.max(0, this.lives + res.livesDelta);
      }
      this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.55);
      soundEngine.playDecisionWrong();
      this.spawnParticles(this.playerX, 1.5, this.playerZ, 0xef4444, 16);
      this.showBanner(
        this.gameMode === 'open_world' ? `${res.feedbackHe} (-10 מַטְבְּעוֹת)` : res.feedbackHe,
        'danger',
        3.6
      );
    } else {
      soundEngine.playDecisionCorrect();
      this.callbacks.onCoinsDelta?.(25);
      this.awardSafetyXp(30);
      this.spawnParticles(this.playerX, 1.7, this.playerZ, 0x22c55e, 18);
      this.showBanner(`${res.feedbackHe} (+${res.pointsDelta} · +25 מַטְבְּעוֹת · +30 XP)`, 'good', 3.4);
    }

    this.activeCheckpoint = null;
    this.keysHeld.clear();

    if (this.gameMode !== 'open_world' && this.lives <= 0) {
      this.finishGame('defeat', 'נִגְמְרוּ מָגִנֵּי הַבְּטִיחוּת! נַסֵּה שׁוּב בְּיֶתֶר זְהִירוּת.');
      return;
    }
    this.emitHud(true);
    this.renderer.domElement.focus();
  }

  private showBanner(textHe: string, tone: FeedbackBanner['tone'], duration = 2.6): void {
    this.banner = { id: this.bannerSeq++, textHe, tone };
    this.bannerTimer = duration;
  }

  private finishGame(outcome: 'victory' | 'defeat', defeatReasonHe: string | null): void {
    this.outcome = outcome;
    this.defeatReasonHe = defeatReasonHe;
    if (outcome === 'victory') {
      const lifeBonus = this.lives * 25;
      this.addScore(100 + lifeBonus);
      soundEngine.playVictoryFanfare();
      this.spawnParticles(this.playerX, 2.2, this.playerZ, 0xfacc15, 28);
      this.callbacks.onRouteVictory?.(this.mistakeCount > 0);
      this.awardSafetyXp(80);
    } else {
      soundEngine.playDefeatTone();
    }
    this.bestScore = saveBestScore(this.difficulty, this.score);
    this.gameState = 'gameover';
    document.body.dataset.state = 'gameover';
    soundEngine.setMusicPlaying(false);
    soundEngine.setRainAmbiance(false);
    this.keysHeld.clear();
    this.callbacks.onGameStateChange('gameover');
    this.emitHud(true);
  }

  private onKeyDown = (e: KeyboardEvent): void => {
    const code = e.code;

    if (this.gameState === 'title') {
      if (code === 'Enter' || code === 'Space') {
        e.preventDefault();
        this.startGame();
      }
      return;
    }

    if (code === 'Escape' || code === 'KeyP') {
      if (this.gameState === 'playing') {
        e.preventDefault();
        this.pauseGame();
        return;
      } else if (this.gameState === 'paused') {
        e.preventDefault();
        this.resumeGame();
        return;
      }
    }

    if (this.gameState !== 'playing') return;

    if (this.activeCheckpoint) {
      if (code === 'Digit1') this.submitDecisionChoice(0);
      else if (code === 'Digit2') this.submitDecisionChoice(1);
      else if (code === 'Digit3') this.submitDecisionChoice(2);
      return;
    }

    if (code === 'Space' || code === 'KeyE') {
      if (!e.repeat) {
        e.preventDefault();
        this.triggerAction();
      }
      return;
    }

    if (code === 'KeyJ') {
      if (!e.repeat) {
        e.preventDefault();
        this.jumpBuffered = 0.14;
      }
      return;
    }

    if (code === 'KeyB' && this.gameMode === 'open_world') {
      if (!e.repeat) {
        e.preventDefault();
        this.toggleFreeRide();
      }
      return;
    }

    if (code === 'KeyH' && this.gameMode === 'open_world') {
      if (!e.repeat) {
        e.preventDefault();
        this.toggleHelmet();
      }
      return;
    }

    if (
      code === 'ArrowUp' ||
      code === 'ArrowDown' ||
      code === 'ArrowLeft' ||
      code === 'ArrowRight' ||
      code === 'KeyW' ||
      code === 'KeyA' ||
      code === 'KeyS' ||
      code === 'KeyD' ||
      code === 'KeyQ' ||
      code === 'KeyC'
    ) {
      e.preventDefault();
      this.keysHeld.add(code);
    }
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    this.keysHeld.delete(e.code);
    if (e.code === 'KeyJ' && this.playerVy > 0) {
      this.playerVy *= 0.45;
    }
  };

  private onPointerDown = (e: PointerEvent): void => {
    if (this.gameState !== 'playing' || this.gameMode !== 'open_world') return;
    this.dragActive = true;
    this.dragLastX = e.clientX;
  };

  private onPointerMove = (e: PointerEvent): void => {
    if (!this.dragActive || this.gameState !== 'playing' || this.gameMode !== 'open_world') return;
    const dx = e.clientX - this.dragLastX;
    this.dragLastX = e.clientX;
    this.openWorldYaw -= dx * 0.0065;
  };

  private onPointerUp = (): void => {
    this.dragActive = false;
  };

  private onWindowBlur = (): void => {
    this.keysHeld.clear();
    this.virtualMove.x = 0;
    this.virtualMove.z = 0;
    this.dragActive = false;
  };

  private onVisibilityChange = (): void => {
    if (document.hidden) {
      this.keysHeld.clear();
      this.virtualMove.x = 0;
      this.virtualMove.z = 0;
      this.dragActive = false;
    }
  };

  private handleResize(): void {
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    const aspect = w / h;
    this.camera.aspect = aspect;
    this.camera.fov = aspect < 0.75 ? 64 : 50;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
    this.renderer.render(this.scene, this.camera);
  }

  private scheduleNextTick(): void {
    if (this.disposed) return;
    if (this.isSoftwareGl) {
      this.afterDraw(() => this.tick());
    } else {
      this.frameId = requestAnimationFrame(() => this.tick());
    }
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || !gl.fenceSync) {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private getWeatherParams(w: ActiveWeather) {
    if (w === 'rain') {
      return {
        sky: 0x64748b,
        fog: 0x64748b,
        fogNear: 16,
        fogFar: 60,
        sun: 0xcbd5e1,
        sunInt: 0.78,
        hemiSky: 0x94a3b8,
        hemiGround: 0x475569,
        hemiInt: 0.65,
        lampEmissive: 2.2,
        headlightEmissive: 2.6,
      };
    }
    if (w === 'sunset') {
      return {
        sky: 0xf97316,
        fog: 0xfdba74,
        fogNear: 22,
        fogFar: 74,
        sun: 0xff9e5e,
        sunInt: 1.15,
        hemiSky: 0xfdba74,
        hemiGround: 0x7c2d12,
        hemiInt: 0.62,
        lampEmissive: 2.4,
        headlightEmissive: 2.8,
      };
    }
    return {
      sky: 0x8ed4ff,
      fog: 0x9be0ff,
      fogNear: 55,
      fogFar: 130,
      sun: 0xfffbeb,
      sunInt: 1.45,
      hemiSky: 0xdbeafe,
      hemiGround: 0x86efac,
      hemiInt: 0.72,
      lampEmissive: 0.15,
      headlightEmissive: 0.45,
    };
  }

  private applyWeatherImmediate(w: ActiveWeather): void {
    const p = this.getWeatherParams(w);
    (this.scene.background as THREE.Color).setHex(p.sky);
    const fog = this.scene.fog as THREE.Fog;
    fog.color.setHex(p.fog);
    fog.near = p.fogNear;
    fog.far = p.fogFar;
    this.sunLight.color.setHex(p.sun);
    this.sunLight.intensity = p.sunInt;
    this.hemiLight.color.setHex(p.hemiSky);
    this.hemiLight.groundColor.setHex(p.hemiGround);
    this.hemiLight.intensity = p.hemiInt;
    for (const mat of this.streetLampMats) {
      mat.emissiveIntensity = p.lampEmissive;
    }
    for (const v of this.vehicles) {
      v.rig.headlightMat.emissiveIntensity = p.headlightEmissive;
    }
    this.rainMesh.visible = w === 'rain';
  }

  private updateWeatherSystem(dt: number): void {
    if (this.gameState === 'playing' && this.weatherMode === 'dynamic') {
      let nextWeather: ActiveWeather = 'sunny';
      if (this.gameMode === 'open_world') {
        const cycle = this.elapsedSec % 105;
        nextWeather = cycle < 38 ? 'sunny' : cycle < 74 ? 'rain' : 'sunset';
      } else {
        const pct = computeRouteProgress(this.playerX, this.playerZ, this.level);
        nextWeather = pct < 33 ? 'sunny' : pct < 68 ? 'rain' : 'sunset';
      }
      if (nextWeather !== this.activeWeather) {
        this.activeWeather = nextWeather;
        soundEngine.setRainAmbiance(nextWeather === 'rain');
        if (nextWeather === 'rain') {
          this.showBanner('מַתְחִיל לָרֶדֶת גֶּשֶׁם! לִרְכָבִים לוֹקֵחַ יוֹתֵר זְמַן לַעֲצֹר', 'warn', 3.4);
        } else if (nextWeather === 'sunset') {
          this.showBanner('שְׁקִיעָה נְמוּכָה! אֵפוֹד זוֹהֵר וְעֵרָנוּת שׁוֹמְרִים עָלֵינוּ', 'info', 3.4);
        } else {
          this.showBanner('מֶזֶג אֲוִיר נָעִים וּבָהִיר חָזַר!', 'info', 2.8);
        }
        this.emitHud(true);
      }
    }

    const p = this.getWeatherParams(this.activeWeather);
    const k = 1 - Math.exp(-3.2 * dt);

    _targetSkyColor.setHex(p.sky);
    _targetFogColor.setHex(p.fog);
    _targetSunColor.setHex(p.sun);
    _targetHemiSky.setHex(p.hemiSky);
    _targetHemiGround.setHex(p.hemiGround);

    (this.scene.background as THREE.Color).lerp(_targetSkyColor, k);
    const fog = this.scene.fog as THREE.Fog;
    fog.color.lerp(_targetFogColor, k);
    fog.near = THREE.MathUtils.lerp(fog.near, p.fogNear, k);
    fog.far = THREE.MathUtils.lerp(fog.far, p.fogFar, k);
    this.sunLight.color.lerp(_targetSunColor, k);
    this.sunLight.intensity = THREE.MathUtils.lerp(this.sunLight.intensity, p.sunInt, k);
    this.hemiLight.color.lerp(_targetHemiSky, k);
    this.hemiLight.groundColor.lerp(_targetHemiGround, k);
    this.hemiLight.intensity = THREE.MathUtils.lerp(this.hemiLight.intensity, p.hemiInt, k);

    for (const mat of this.streetLampMats) {
      mat.emissiveIntensity = THREE.MathUtils.lerp(mat.emissiveIntensity, p.lampEmissive, k);
    }
    for (const v of this.vehicles) {
      v.rig.headlightMat.emissiveIntensity = THREE.MathUtils.lerp(
        v.rig.headlightMat.emissiveIntensity,
        p.headlightEmissive,
        k
      );
    }

    // Vest visibility spotlight glow in low visibility
    this.vestGlowLight.position.set(this.playerX, 1.8, this.playerZ);
    const wantGlow =
      this.hasVest && (this.activeWeather === 'rain' || this.activeWeather === 'sunset')
        ? 1.6
        : this.hasVest
          ? 0.45
          : 0;
    this.vestGlowLight.intensity = THREE.MathUtils.lerp(this.vestGlowLight.intensity, wantGlow, k);

    // Rain particle pool update
    const raining = this.activeWeather === 'rain';
    this.rainMesh.visible = raining;
    if (raining) {
      for (let i = 0; i < this.rainDrops.length; i++) {
        const drop = this.rainDrops[i];
        drop.y -= drop.speed * dt;
        if (drop.y < 0.1) {
          drop.y = 12 + Math.random() * 4;
        }
        _vec3.set(this.playerX + drop.xOffset, drop.y, this.playerZ + drop.zOffset);
        _quat.identity();
        _scale.set(1, 1, 1);
        _mat4.compose(_vec3, _quat, _scale);
        this.rainMesh.setMatrixAt(i, _mat4);
      }
      this.rainMesh.instanceMatrix.needsUpdate = true;
    }
  }

  private tick(): void {
    if (this.disposed) return;
    const now = performance.now();
    const rawDt = (now - this.lastTime) / 1000;
    this.lastTime = now;
    const totalDt = Math.min(Math.max(rawDt, 0.001), 0.14);
    const substeps = Math.max(1, Math.ceil(totalDt / 0.035));
    const dt = totalDt / substeps;

    for (let step = 0; step < substeps; step++) {
      if (this.hitstopTimer > 0) {
        this.hitstopTimer = Math.max(0, this.hitstopTimer - dt);
      } else if (this.gameState === 'title') {
        this.elapsedSec += dt;
        this.kid?.updateBlink(dt);
        this.updatePet(dt, false);
        this.updateTrafficLights();
        this.updateVehicles(dt);
        this.updateNpcs(dt);
        this.updateAmbientActors(dt);
        this.updateAnimatedPickups(dt);
        this.updateWeatherSystem(dt);
        this.updateTitleCamera(dt);
      } else if (this.gameState === 'playing') {
        if (!this.activeCheckpoint) {
          this.elapsedSec += dt;
          this.kid?.updateBlink(dt);
          this.updateTrafficLights();
          this.updateVehicles(dt);
          this.updateNpcs(dt);
          this.updateAmbientActors(dt);
          this.updatePlayer(dt);
          this.updatePet(dt, this.lastMovedDist > 0.002);
          this.updateQuestSystem(dt);
          this.updatePatrolSportsAndNeighbors(dt);
          this.updateInteractions(dt);
        }
        this.updateAnimatedPickups(dt);
        this.updateWeatherSystem(dt);
        this.updatePlayCamera(dt);
      }
      this.updateParticles(dt);
      this.updateTrailPool(dt);
    }

    if (this.bannerTimer > 0) {
      this.bannerTimer = Math.max(0, this.bannerTimer - totalDt);
      if (this.bannerTimer === 0) {
        this.banner = null;
        this.emitHud(true);
      }
    }

    this.hudThrottleTimer += totalDt;
    if (this.hudThrottleTimer >= 0.1) {
      this.hudThrottleTimer = 0;
      if (this.gameState === 'playing') {
        this.emitHud(false);
      }
    }

    this.renderer.render(this.scene, this.camera);
    this.scheduleNextTick();
  }

  private updateTrafficLights(): void {
    for (const light of this.trafficLights) {
      const road = this.roadById.get(light.roadId);
      if (!road) continue;
      const phase = getTrafficLightPhase(
        this.elapsedSec,
        road.lightCycleSec,
        road.lightGreenRatio,
        road.lightOffsetSec
      );
      if (phase === 'green' && light.lastPhase === 'red' && this.gameState === 'playing') {
        const dist = Math.hypot(this.playerX - light.centerX, this.playerZ - light.centerZ);
        if (dist < 11) {
          soundEngine.playGreenLightBeep();
        }
      }
      light.lastPhase = phase;
      light.rig.updatePhase(phase, this.elapsedSec);
    }

    if (this.guardRig) {
      const finalRoad = this.level.roads[this.level.roads.length - 1];
      const phaseFinal = finalRoad
        ? getTrafficLightPhase(
            this.elapsedSec,
            finalRoad.lightCycleSec,
            finalRoad.lightGreenRatio,
            finalRoad.lightOffsetSec
          )
        : 'red';
      const targetAngle = phaseFinal === 'green' ? 0.35 : -0.15;
      this.guardRig.paddleArm.rotation.z = targetAngle;
    }

    const hazardBlink = Math.floor(this.elapsedSec * 2.6) % 2 === 0 ? 2.4 : 0.2;
    for (const hMat of this.parkedHazardMats) {
      hMat.emissiveIntensity = hazardBlink;
    }
  }

  private updateVehicles(dt: number): void {
    const stopMargin = getVehicleStopMargin(this.activeWeather);
    const brakeLambda = this.activeWeather === 'rain' ? 4.2 : 9.0;

    for (const v of this.vehicles) {
      const road = this.roadById.get(v.roadId);
      const phase = road
        ? getTrafficLightPhase(
            this.elapsedSec,
            road.lightCycleSec,
            road.lightGreenRatio,
            road.lightOffsetSec
          )
        : 'red';

      let targetSpeed = v.baseSpeed;
      const halfAlongAxis = v.orientation === 'horizontal' ? v.worldHalfWidth : v.worldHalfDepth;
      const patrolStop = this.patrolHaltedRoadId === v.roadId;

      if (phase === 'green' || phase === 'blinking' || patrolStop) {
        if (v.direction > 0) {
          const stopLine = v.cwMin - stopMargin - halfAlongAxis;
          if (v.pos < stopLine + 0.6 && v.pos > stopLine - 12) {
            targetSpeed = 0;
          }
        } else {
          const stopLine = v.cwMax + stopMargin + halfAlongAxis;
          if (v.pos > stopLine - 0.6 && v.pos < stopLine + 12) {
            targetSpeed = 0;
          }
        }
      }

      const lambda = targetSpeed === 0 ? brakeLambda : 4.5;
      v.currentSpeed = THREE.MathUtils.damp(v.currentSpeed, targetSpeed, lambda, dt);
      v.pos += v.direction * v.currentSpeed * dt;

      if (v.orientation === 'horizontal') {
        if (v.pos > 95) v.pos = -88;
        if (v.pos < -88) v.pos = 95;
        v.rig.group.position.x = v.pos;
      } else {
        if (v.pos > 82) v.pos = -75;
        if (v.pos < -75) v.pos = 82;
        v.rig.group.position.z = v.pos;
      }

      for (const wheel of v.rig.wheels) {
        wheel.rotation.z -= v.currentSpeed * dt * 2.2;
      }
    }

    // Circulating Urban Roundabout Vehicles
    for (let i = 0; i < this.roundaboutVehicles.length; i++) {
      const rv = this.roundaboutVehicles[i];
      rv.angle -= rv.angularSpeed * dt;
      const vx = rv.def.centerX + Math.cos(rv.angle) * rv.def.laneRadius;
      const vz = rv.def.centerZ + Math.sin(rv.angle) * rv.def.laneRadius;
      rv.rig.group.position.set(vx, 0, vz);
      rv.rig.group.rotation.y = Math.PI / 2 - rv.angle;
      for (const wheel of rv.rig.wheels) {
        wheel.rotation.z -= rv.def.speed * dt * 2.2;
      }
      const box = this.roundaboutBoxes[i];
      if (box) {
        box.x = vx;
        box.z = vz;
        const c = Math.abs(Math.cos(rv.rig.group.rotation.y));
        const s = Math.abs(Math.sin(rv.rig.group.rotation.y));
        box.halfWidth = rv.rig.halfWidth * c + rv.rig.halfDepth * s;
        box.halfDepth = rv.rig.halfWidth * s + rv.rig.halfDepth * c;
      }
    }

    // Active Animated Bus Stops
    const blink = Math.floor(this.elapsedSec * 4) % 2 === 0;
    for (let i = 0; i < this.busStopsState.length; i++) {
      const bs = this.busStopsState[i];
      const st = getBusStopState(this.elapsedSec, bs.def);
      bs.prevBusX = bs.busX;
      bs.prevBusZ = bs.busZ;
      bs.phase = st.phase;
      bs.busX = st.busX;
      bs.busZ = st.busZ;
      bs.visible = st.visible;
      bs.busRig.group.visible = st.visible;
      bs.busRig.group.position.set(st.busX, 0, st.busZ);

      const moved = Math.hypot(st.busX - bs.prevBusX, st.busZ - bs.prevBusZ);
      if (st.visible && moved > 0.001) {
        for (const wheel of bs.busRig.wheels) {
          wheel.rotation.z -= moved * 2.2;
        }
      }

      if (st.phase === 'approaching') {
        bs.rig.statusMat.color.setHex(0xf59e0b);
        bs.rig.statusMat.emissive.setHex(0xd97706);
        bs.rig.statusMat.emissiveIntensity = blink ? 2.2 : 0.6;
      } else if (st.phase === 'boarding') {
        bs.rig.statusMat.color.setHex(0x22c55e);
        bs.rig.statusMat.emissive.setHex(0x16a34a);
        bs.rig.statusMat.emissiveIntensity = 1.6;
      } else if (st.phase === 'departing') {
        bs.rig.statusMat.color.setHex(0xf97316);
        bs.rig.statusMat.emissive.setHex(0xea580c);
        bs.rig.statusMat.emissiveIntensity = blink ? 1.8 : 0.4;
      } else {
        bs.rig.statusMat.color.setHex(0x38bdf8);
        bs.rig.statusMat.emissive.setHex(0x0284c7);
        bs.rig.statusMat.emissiveIntensity = 0.45;
      }

      const box = this.busStopBoxes[i];
      if (box) {
        box.x = st.visible ? st.busX : 9999;
        box.z = st.visible ? st.busZ : 9999;
      }
    }
  }

  private updateNpcs(dt: number): void {
    for (const npc of this.npcs) {
      const road = this.roadById.get(npc.roadId);
      const phase = road
        ? getTrafficLightPhase(
            this.elapsedSec,
            road.lightCycleSec,
            road.lightGreenRatio,
            road.lightOffsetSec
          )
        : 'red';

      const midRoad = npc.progress > 0.08 && npc.progress < 0.92;
      const canWalk = phase === 'green' || midRoad;

      if (canWalk) {
        npc.progress += npc.dir * dt * 0.28;
        if (npc.progress >= 1) {
          npc.progress = 1;
          npc.dir = -1;
        } else if (npc.progress <= 0) {
          npc.progress = 0;
          npc.dir = 1;
        }
        const coord = THREE.MathUtils.lerp(npc.startCoord, npc.endCoord, npc.progress);
        if (npc.axis === 'z') {
          npc.group.position.set(npc.fixedCoord, 0, coord);
        } else {
          npc.group.position.set(coord, 0, npc.fixedCoord);
        }
        npc.group.rotation.y = npc.dir > 0 ? npc.baseRotY : npc.baseRotY + Math.PI;
        const swing = Math.sin(this.elapsedSec * 7.5) * 0.52;
        npc.leftLeg.rotation.x = swing;
        npc.rightLeg.rotation.x = -swing;
        npc.leftArm.rotation.x = -swing * 0.72;
        npc.rightArm.rotation.x = swing * 0.72;
      } else {
        npc.leftLeg.rotation.x = THREE.MathUtils.damp(npc.leftLeg.rotation.x, 0, 10, dt);
        npc.rightLeg.rotation.x = THREE.MathUtils.damp(npc.rightLeg.rotation.x, 0, 10, dt);
        npc.leftArm.rotation.x = THREE.MathUtils.damp(npc.leftArm.rotation.x, 0, 10, dt);
        npc.rightArm.rotation.x = THREE.MathUtils.damp(npc.rightArm.rotation.x, 0, 10, dt);
      }
    }
  }

  private updateAnimatedPickups(dt: number): void {
    for (const s of this.stars) {
      if (s.collected) continue;
      s.mesh.children[0].rotation.y += dt * 2.2;
      s.mesh.children[0].position.y = 1.05 + Math.sin(this.elapsedSec * 3.5 + s.z) * 0.14;
    }
    if (this.gameState === 'playing' && this.magnetTimer > 0) {
      this.magnetTimer = Math.max(0, this.magnetTimer - dt);
    }
    if (this.playerMagnetAura) {
      this.playerMagnetAura.visible = this.gameState === 'playing' && this.magnetTimer > 0;
      if (this.playerMagnetAura.visible) {
        const ms = 1 + Math.sin(this.elapsedSec * 8) * 0.14;
        this.playerMagnetAura.scale.set(ms, ms, 1);
      }
    }
    for (const c of this.coinMeshes) {
      if (c.collected) {
        if (this.gameMode === 'open_world' && c.respawnTimer > 0) {
          c.respawnTimer = Math.max(0, c.respawnTimer - dt);
          if (c.respawnTimer === 0) {
            c.collected = false;
            c.x = c.origX;
            c.z = c.origZ;
            c.mesh.position.set(c.x, 0, c.z);
            c.mesh.visible = true;
          }
        }
        continue;
      }
      if (this.gameState === 'playing' && this.magnetTimer > 0) {
        const dx = this.playerX - c.x;
        const dz = this.playerZ - c.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.1 && dist <= 10.5) {
          const pull = Math.min(dist, 16.5 * dt);
          c.x += (dx / dist) * pull;
          c.z += (dz / dist) * pull;
          c.mesh.position.set(c.x, 0, c.z);
        }
      }
      c.mesh.children[0].rotation.y += dt * 3.1;
      c.mesh.children[0].position.y = 1.05 + Math.sin(this.elapsedSec * 4.2 + c.x) * 0.12;
    }
    for (const m of this.magnetMeshes) {
      if (m.collected) {
        if (this.gameMode === 'open_world' && m.respawnTimer > 0) {
          m.respawnTimer = Math.max(0, m.respawnTimer - dt);
          if (m.respawnTimer === 0) {
            m.collected = false;
            m.mesh.visible = true;
          }
        }
        continue;
      }
      m.mesh.children[0].rotation.y += dt * 2.5;
      m.mesh.children[0].position.y = 1.1 + Math.sin(this.elapsedSec * 3.8 + m.x) * 0.14;
    }

    if (this.gameState === 'playing' && this.activeBoost) {
      this.activeBoost.timeLeft = Math.max(0, this.activeBoost.timeLeft - dt);
      if (this.activeBoost.timeLeft === 0) {
        this.activeBoost = null;
        this.kid?.setActiveBoost(null);
        soundEngine.playBoostEnd();
        this.emitHud(true);
      }
    }

    for (const bp of this.boostPadMeshes) {
      if (bp.collected) {
        if (bp.respawnTimer > 0) {
          bp.respawnTimer = Math.max(0, bp.respawnTimer - dt);
          if (bp.respawnTimer === 0) {
            bp.collected = false;
            bp.mesh.visible = true;
          }
        }
        continue;
      }
      const floatChild = bp.mesh.children[2];
      if (floatChild) {
        floatChild.rotation.y += dt * 2.1;
        floatChild.position.y = 1.05 + Math.sin(this.elapsedSec * 3.6 + bp.z) * 0.14;
      }
    }

    this.fountainRig?.updateWater(this.elapsedSec);

    if (this.vestPickupMesh && this.vestPickupMesh.visible) {
      this.vestPickupMesh.rotation.y += dt * 1.8;
      this.vestPickupMesh.position.y = Math.sin(this.elapsedSec * 3) * 0.14;
    }
    for (const cp of this.checkpoints) {
      if (cp.resolved) continue;
      const pulse = 1 + Math.sin(this.elapsedSec * 4) * 0.08;
      cp.ring.scale.set(pulse, pulse, 1);
    }
    if (this.questMarkerRig) {
      this.questMarkerRig.floatMesh.rotation.y += dt * 2.1;
      this.questMarkerRig.floatMesh.position.y =
        1.35 + Math.sin(this.elapsedSec * 3.4) * 0.16;
      const qPulse = 1 + Math.sin(this.elapsedSec * 4.2) * 0.1;
      this.questMarkerRig.ring.scale.set(qPulse, qPulse, 1);
    }
    if (this.goalBeacon) {
      const s = 1 + Math.sin(this.elapsedSec * 3.2) * 0.07;
      this.goalBeacon.scale.set(s, s, 1);
    }

    for (const st of this.patrolStations) {
      if (st.completed) continue;
      st.rig.badgeGroup.rotation.y += dt * 1.4;
      st.rig.badgeGroup.position.y = 2.25 + Math.sin(this.elapsedSec * 3.1 + st.def.x) * 0.12;
      const pulse = 1 + Math.sin(this.elapsedSec * 3.8) * 0.07;
      st.rig.ring.scale.set(pulse, pulse, 1);
    }
    for (const sp of this.sportsStations) {
      sp.ringRig.marker.rotation.y += dt * 2.2;
      sp.ringRig.marker.position.y = 1.25 + Math.sin(this.elapsedSec * 3.4 + sp.def.x) * 0.14;
      const pulse = 1 + Math.sin(this.elapsedSec * 4.0) * 0.07;
      sp.ringRig.ring.scale.set(pulse, pulse, 1);
    }
    for (const nb of this.activeNeighbors) {
      if (nb.status === 'helped') continue;
      nb.rig.badgeGroup.rotation.y += dt * 2.1;
      nb.rig.badgeGroup.position.y = 2.15 + Math.sin(this.elapsedSec * 3.5 + nb.def.waitX) * 0.12;
      if (nb.status === 'waiting') {
        const pulse = 1 + Math.sin(this.elapsedSec * 3.6) * 0.08;
        nb.rig.ring.scale.set(pulse, pulse, 1);
      }
    }

    for (const bs of this.rideStations) {
      bs.rig.helmetProp.position.y = 1.14 + Math.sin(this.elapsedSec * 2.8 + bs.def.x) * 0.05;
      const pulse = 1 + Math.sin(this.elapsedSec * 3.5) * 0.06;
      bs.rig.ring.scale.set(pulse, pulse, 1);
    }

    for (const ss of this.secretStars) {
      if (ss.found) continue;
      ss.rig.starGroup.rotation.y += dt * 1.9;
      ss.rig.starGroup.position.y = 1.25 + Math.sin(this.elapsedSec * 3.2 + ss.def.x) * 0.16;
      const pulse = 1 + Math.sin(this.elapsedSec * 4.0) * 0.09;
      ss.rig.ring.scale.set(pulse, pulse, 1);
    }
  }

  private updatePatrolSportsAndNeighbors(dt: number): void {
    // 1. Active Patrol Shift Progression
    if (this.activePatrol) {
      const st = this.patrolStations[this.activePatrol.stationIndex];
      if (!st) {
        this.cancelPatrolShift('מִשְׁמֶרֶת הַזֶּהָ"ב הֻפְסְקָה');
      } else {
        const dist = Math.hypot(this.playerX - st.def.x, this.playerZ - st.def.z);
        if (dist > 5.5) {
          this.cancelPatrolShift('עָזַבְתָּ אֶת עֶמְדַּת הַמִּשְׁמֶרֶת — חֲזֹר כְּדֵי לְהַתְחִיל שׁוּב');
        } else {
          if (this.activePatrol.phase === 'halting') {
            this.activePatrol.timer -= dt;
            if (this.activePatrol.timer <= 0) {
              this.activePatrol.phase = 'escorting';
            }
          } else if (this.activePatrol.phase === 'escorting') {
            let allDone = true;
            for (let i = 0; i < this.activePatrol.kids.length; i++) {
              const kid = this.activePatrol.kids[i];
              kid.progress = Math.min(1, kid.progress + dt * 0.45);
              if (kid.progress < 1) allDone = false;

              const offsetX =
                (i === 0 ? -0.55 : 0.55) *
                (Math.abs(st.def.pedCrossEndX - st.def.pedWaitX) < 1 ? 1 : 0);
              const offsetZ =
                (i === 0 ? -0.55 : 0.55) *
                (Math.abs(st.def.pedCrossEndZ - st.def.pedWaitZ) < 1 ? 1 : 0);
              const kx = THREE.MathUtils.lerp(st.def.pedWaitX, st.def.pedCrossEndX, kid.progress) + offsetX;
              const kz = THREE.MathUtils.lerp(st.def.pedWaitZ, st.def.pedCrossEndZ, kid.progress) + offsetZ;
              kid.group.position.set(kx, 0, kz);
              const swing = kid.progress < 1 ? Math.sin(this.elapsedSec * 9.5 + i) * 0.55 : 0;
              kid.leftLeg.rotation.x = swing;
              kid.rightLeg.rotation.x = -swing;
              kid.leftArm.rotation.x = -swing * 0.7;
              kid.rightArm.rotation.x = swing * 0.7;
            }
            if (allDone) {
              this.activePatrol.phase = 'ready_to_release';
              soundEngine.playPickup();
              this.showBanner(
                'הַיְּלָדִים חָצוּ בְּשָׁלוֹם! לְחַץ עַל הַכַּפְתּוֹר לְשִׁחְרוּר הַתְּנוּעָה',
                'good',
                3.2
              );
              this.emitHud(true);
            }
          }
        }
      }
    }

    // 2. Sports Power Aim Oscillation & Flying Balls
    if (this.sportsAim) {
      const sp = this.sportsStations[this.sportsAim.stationIndex];
      if (!sp || Math.hypot(this.playerX - sp.def.x, this.playerZ - sp.def.z) > 3.2) {
        this.sportsAim = null;
        this.emitHud(true);
      } else {
        this.sportsAim.power += this.sportsAim.dir * 125 * dt;
        if (this.sportsAim.power >= 100) {
          this.sportsAim.power = 100;
          this.sportsAim.dir = -1;
        } else if (this.sportsAim.power <= 0) {
          this.sportsAim.power = 0;
          this.sportsAim.dir = 1;
        }
      }
    }

    for (let i = this.flyingBalls.length - 1; i >= 0; i--) {
      const b = this.flyingBalls[i];
      b.t += dt;
      const p = Math.min(1, b.t / b.duration);
      const bx = THREE.MathUtils.lerp(b.startX, b.endX, p);
      const bz = THREE.MathUtils.lerp(b.startZ, b.endZ, p);
      const baseY = THREE.MathUtils.lerp(b.startY, b.endY, p);
      const by = baseY + Math.sin(p * Math.PI) * b.arcHeight;
      b.mesh.position.set(bx, p >= 1 ? Math.max(0.2, b.endY * (1 - (b.t - b.duration) * 1.5)) : by, bz);
      b.mesh.rotation.x += dt * 11;
      b.mesh.rotation.z += dt * 6;
      b.shadow.position.set(bx, 0.03, bz);
      if (b.t >= b.duration + 0.55) {
        this.levelGroup.remove(b.mesh, b.shadow);
        this.flyingBalls.splice(i, 1);
      }
    }

    // 3. Interactive Neighbor Escort Following & Arrival
    if (this.escortingNeighborIndex !== null) {
      const nb = this.activeNeighbors[this.escortingNeighborIndex];
      if (!nb) {
        this.escortingNeighborIndex = null;
      } else {
        const yaw = this.playerYaw;
        const rightX = Math.cos(yaw);
        const rightZ = -Math.sin(yaw);
        const fwdX = -Math.sin(yaw);
        const fwdZ = -Math.cos(yaw);
        const targetX = this.playerX + rightX * 0.95 - fwdX * 0.72;
        const targetZ = this.playerZ + rightZ * 0.95 - fwdZ * 0.72;

        const k = 1 - Math.exp(-6.5 * dt);
        const prevX = nb.x;
        const prevZ = nb.z;
        nb.x = THREE.MathUtils.lerp(nb.x, targetX, k);
        nb.z = THREE.MathUtils.lerp(nb.z, targetZ, k);
        const step = Math.hypot(nb.x - prevX, nb.z - prevZ);
        const moving = this.lastMovedDist > 0.002 || step > 0.008;
        const targetYaw =
          step > 0.005 ? Math.atan2(-(nb.x - prevX), -(nb.z - prevZ)) : this.playerYaw;
        let yDiff = targetYaw - nb.yaw;
        while (yDiff > Math.PI) yDiff -= Math.PI * 2;
        while (yDiff < -Math.PI) yDiff += Math.PI * 2;
        nb.yaw += yDiff * (1 - Math.exp(-8 * dt));
        nb.rig.group.position.set(nb.x, 0, nb.z);
        nb.rig.group.rotation.y = nb.yaw;
        const swing = moving ? Math.sin(this.elapsedSec * 9.5) * 0.52 : 0;
        nb.rig.leftLeg.rotation.x = swing;
        nb.rig.rightLeg.rotation.x = -swing;
        nb.rig.leftArm.rotation.x = -swing * 0.7;
        nb.rig.rightArm.rotation.x = swing * 0.7;

        const dxDest = this.playerX - nb.def.destX;
        const dzDest = this.playerZ - nb.def.destZ;
        if (dxDest * dxDest + dzDest * dzDest <= 2.6 * 2.6) {
          nb.status = 'helped';
          nb.rig.setState('helped');
          nb.x = nb.def.destX;
          nb.z = nb.def.destZ;
          nb.rig.group.position.set(nb.x, 0, nb.z);
          nb.rig.leftLeg.rotation.x = 0;
          nb.rig.rightLeg.rotation.x = 0;
          nb.rig.leftArm.rotation.x = 0;
          nb.rig.rightArm.rotation.x = 0;
          this.escortingNeighborIndex = null;
          this.neighborsHelpedDone++;

          let giftMsg = '+45 מַטְבְּעוֹת';
          if (nb.def.giftKind === 'coins') {
            this.callbacks.onCoinsDelta?.(45);
          } else if (nb.def.giftKind === 'magnet') {
            this.magnetTimer = Math.max(this.magnetTimer, 12);
            this.callbacks.onCoinsDelta?.(20);
            giftMsg = 'מַגְנֵט מַטְבְּעוֹת לְ-12 שְׁנִיּוֹת + 20 מַטְבְּעוֹת';
          } else {
            this.activeBoost = { kind: 'springs', timeLeft: 12 };
            this.kid.setActiveBoost('springs');
            this.callbacks.onCoinsDelta?.(20);
            giftMsg = 'נַעֲלֵי קְפִיץ לְ-12 שְׁנִיּוֹת + 20 מַטְבְּעוֹת';
          }
          this.addScore(80);
          this.callbacks.onNeighborHelped?.();
          this.awardSafetyXp(50);
          soundEngine.playNeighborGift();
          this.spawnParticles(nb.x, 1.8, nb.z, 0xfacc15, 24);
          this.showBanner(
            `${nb.def.thanksHe} (${giftMsg} · +80 נְקֻדּוֹת · +50 XP)`,
            'good',
            3.8
          );
          this.emitHud(true);
        }
      }
    }
  }

  private updateQuestSystem(dt: number): void {
    const q = this.getCurrentQuest();
    if (!q) return;

    if (this.questPhase === 'available') {
      const dx = this.playerX - q.pickupX;
      const dz = this.playerZ - q.pickupZ;
      if (dx * dx + dz * dz < 1.9 * 1.9) {
        this.questPhase = 'carrying';
        this.questBonusTimer = q.bonusTimeSec;
        this.syncQuestVisuals();
        soundEngine.playQuestStart();
        this.spawnParticles(this.playerX, 1.5, this.playerZ, 0x38bdf8, 18);
        this.showBanner(
          `שְׁלִיחוּת הִתְחִילָה: ${q.titleHe}! הָבֵא לַסִּמּוּן הַיָּרֹק`,
          'info',
          3.4
        );
        this.emitHud(true);
      }
      return;
    }

    if (this.questBonusTimer > 0) {
      this.questBonusTimer = Math.max(0, this.questBonusTimer - dt);
    }

    if (this.escortRig) {
      const yaw = this.playerYaw;
      const rightX = Math.cos(yaw);
      const rightZ = -Math.sin(yaw);
      const fwdX = -Math.sin(yaw);
      const fwdZ = -Math.cos(yaw);
      const targetX = this.playerX + rightX * 0.92 - fwdX * 0.72;
      const targetZ = this.playerZ + rightZ * 0.92 - fwdZ * 0.72;

      const k = 1 - Math.exp(-6.8 * dt);
      const prevX = this.escortX;
      const prevZ = this.escortZ;
      this.escortX = THREE.MathUtils.lerp(this.escortX, targetX, k);
      this.escortZ = THREE.MathUtils.lerp(this.escortZ, targetZ, k);

      const step = Math.hypot(this.escortX - prevX, this.escortZ - prevZ);
      const moving = this.lastMovedDist > 0.002 || step > 0.008;
      const targetYaw =
        step > 0.005
          ? Math.atan2(-(this.escortX - prevX), -(this.escortZ - prevZ))
          : this.playerYaw;
      let yDiff = targetYaw - this.escortYaw;
      while (yDiff > Math.PI) yDiff -= Math.PI * 2;
      while (yDiff < -Math.PI) yDiff += Math.PI * 2;
      this.escortYaw += yDiff * (1 - Math.exp(-8 * dt));

      this.escortRig.group.position.set(this.escortX, 0, this.escortZ);
      this.escortRig.group.rotation.y = this.escortYaw;
      this.escortRig.updateMotion(dt, moving, this.elapsedSec);
    }

    const dxDrop = this.playerX - q.dropoffX;
    const dzDrop = this.playerZ - q.dropoffZ;
    if (dxDrop * dxDrop + dzDrop * dzDrop < 2.0 * 2.0) {
      const speedBonus = this.questBonusTimer > 0 ? 15 : 0;
      const mult = getCrossingComboMultiplier(this.crossingCombo);
      const coinsEarned = Math.round((q.rewardCoins + speedBonus) * mult);
      const ptsEarned = Math.round((q.rewardScore + speedBonus * 2) * mult);

      this.deliveriesCompleted++;
      this.addScore(ptsEarned);
      this.activeQuestIndex++;
      this.questPhase = 'available';
      this.questBonusTimer = 0;
      this.syncQuestVisuals();

      this.callbacks.onCoinsDelta?.(coinsEarned);
      this.callbacks.onDeliveryCompleted?.();
      this.awardSafetyXp(45);
      soundEngine.playQuestComplete();
      this.spawnParticles(this.playerX, 1.8, this.playerZ, 0x22c55e, 24);
      const speedText = speedBonus > 0 ? ' (כּוֹלֵל בּוֹנוּס מְהִירוּת!)' : '';
      this.showBanner(
        `שְׁלִיחוּת הֻשְׁלְמָה! +${ptsEarned} נְקֻדּוֹת · +${coinsEarned} מַטְבְּעוֹת${speedText}`,
        'good',
        3.4
      );
      this.emitHud(true);
    }
  }

  private updatePet(dt: number, isMoving: boolean): void {
    if (!this.petRig) return;

    const sideSign = this.gameState === 'title' ? 1 : -1;
    const yaw = this.gameState === 'title' ? this.kid?.bodyRoot.rotation.y ?? 0 : this.playerYaw;
    const rightX = Math.cos(yaw);
    const rightZ = -Math.sin(yaw);
    const fwdX = -Math.sin(yaw);
    const fwdZ = -Math.cos(yaw);

    const targetX =
      this.gameState === 'title'
        ? this.playerX + 0.92 * sideSign
        : this.playerX - rightX * 0.88 - fwdX * 0.65;
    const targetZ =
      this.gameState === 'title'
        ? this.playerZ + 0.35
        : this.playerZ - rightZ * 0.88 - fwdZ * 0.65;

    const k = 1 - Math.exp(-6.5 * dt);
    const prevX = this.petX;
    const prevZ = this.petZ;
    this.petX = THREE.MathUtils.lerp(this.petX, targetX, k);
    this.petZ = THREE.MathUtils.lerp(this.petZ, targetZ, k);

    const petStep = Math.hypot(this.petX - prevX, this.petZ - prevZ);
    const petMoving = isMoving || petStep > 0.008;

    const targetYaw =
      this.gameState === 'title'
        ? 0.22
        : petStep > 0.005
          ? Math.atan2(-(this.petX - prevX), -(this.petZ - prevZ))
          : this.playerYaw;
    let yDiff = targetYaw - this.petYaw;
    while (yDiff > Math.PI) yDiff -= Math.PI * 2;
    while (yDiff < -Math.PI) yDiff += Math.PI * 2;
    this.petYaw += yDiff * (1 - Math.exp(-8 * dt));

    this.petRig.group.position.set(this.petX, 0, this.petZ);
    this.petRig.group.rotation.y = this.petYaw;
    this.petRig.updateMotion(dt, petMoving, this.elapsedSec);
  }

  private updatePlayer(dt: number): void {
    let moveRight = this.virtualMove.x;
    let moveBack = this.virtualMove.z;

    if (this.keysHeld.has('ArrowLeft') || this.keysHeld.has('KeyA')) moveRight -= 1;
    if (this.keysHeld.has('ArrowRight') || this.keysHeld.has('KeyD')) moveRight += 1;
    if (this.keysHeld.has('ArrowUp') || this.keysHeld.has('KeyW')) moveBack -= 1;
    if (this.keysHeld.has('ArrowDown') || this.keysHeld.has('KeyS')) moveBack += 1;

    if (this.gameMode === 'open_world') {
      if (this.keysHeld.has('KeyQ')) this.openWorldYaw += 2.1 * dt;
      if (this.keysHeld.has('KeyC')) this.openWorldYaw -= 2.1 * dt;
    }

    const len = Math.hypot(moveRight, moveBack);
    if (len > 1) {
      moveRight /= len;
      moveBack /= len;
    }

    // Camera-relative movement so Forward always walks along the street direction
    const inputFwd = -moveBack;
    const fwdX = -Math.sin(this.cameraYaw);
    const fwdZ = -Math.cos(this.cameraYaw);
    const rightX = Math.cos(this.cameraYaw);
    const rightZ = -Math.sin(this.cameraYaw);

    const worldDirX = rightX * moveRight + fwdX * inputFwd;
    const worldDirZ = rightZ * moveRight + fwdZ * inputFwd;

    const isMounted = this.isRidingBike || this.rideMode !== 'none';
    const boostMult = this.isRidingBike
      ? 1.38
      : this.rideMode === 'bike'
        ? this.hasHelmet
          ? 1.52
          : 0.72
        : this.rideMode === 'scooter'
          ? this.hasHelmet
            ? 1.42
            : 0.7
          : this.activeBoost?.kind === 'skateboard'
            ? 1.45
            : this.activeBoost?.kind === 'springs'
              ? 1.28
              : 1;
    const speed = this.level.meta.playerSpeed * boostMult;
    const dx = worldDirX * speed * dt;
    const dz = worldDirZ * speed * dt;

    const pushed = resolveWalkablePosition(
      this.playerX,
      this.playerZ,
      this.playerX + dx,
      this.playerZ + dz,
      0.55,
      this.level.walkableBounds,
      this.combinedObstacles
    );

    const movedDist = Math.hypot(pushed.x - this.playerX, pushed.z - this.playerZ);
    this.lastMovedDist = movedDist;
    this.playerX = pushed.x;
    this.playerZ = pushed.z;

    let yawDelta = 0;
    if (movedDist > 0.002) {
      const targetYaw = Math.atan2(-worldDirX, -worldDirZ);
      let diff = targetYaw - this.playerYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      yawDelta = diff;
      this.playerYaw += diff * (1 - Math.exp(-14 * dt));

      this.walkDistance += movedDist;
      this.stepDistAccum += movedDist;
      this.trailDistAccum += movedDist;

      if (
        this.stepDistAccum >= 0.85 &&
        this.playerY <= 0.02 &&
        !isMounted &&
        this.activeBoost?.kind !== 'skateboard'
      ) {
        this.stepDistAccum = 0;
        soundEngine.playStep();
      }

      if (this.trailDistAccum >= (this.activeBoost ? 0.16 : 0.34) && this.playerY <= 0.2) {
        this.trailDistAccum = 0;
        let trailHex = 0xe2e8f0;
        let trailScale = 0.58;
        if (this.activeBoost?.kind === 'skateboard') {
          trailHex = Math.random() > 0.45 ? 0x38bdf8 : 0xfacc15;
          trailScale = 0.85;
        } else if (this.activeBoost?.kind === 'springs') {
          trailHex = Math.random() > 0.45 ? 0xa3e635 : 0xf59e0b;
          trailScale = 0.8;
        } else if (this.equipped.shoes === 'shoes-gold') {
          trailHex = 0xfacc15;
          trailScale = 0.72;
        } else if (this.equipped.shoes === 'shoes-turbo') {
          trailHex =
            this.avatarId === 'shoham'
              ? 0xf472b6
              : this.avatarId === 'nova'
                ? 0xf97316
                : 0x22d3ee;
          trailScale = 0.72;
        } else if (this.equipped.shoes === 'shoes-wings') {
          trailHex = 0xbae6fd;
          trailScale = 0.72;
        }
        this.spawnTrailPuff(
          this.playerX + (Math.random() - 0.5) * 0.24,
          0.08,
          this.playerZ + (Math.random() - 0.5) * 0.24,
          trailHex,
          trailScale
        );
      }

      if (this.rideMode === 'bike') {
        for (const w of this.kid.bicycleWheels) {
          w.rotation.x -= movedDist * 3.4;
        }
      } else if (this.isRidingBike || this.rideMode === 'scooter') {
        for (const w of this.kid.scooterWheels) {
          w.rotation.x -= movedDist * 3.8;
        }
      } else if (this.activeBoost?.kind === 'skateboard') {
        for (const w of this.kid.skateboardWheels) {
          w.rotation.x -= movedDist * 5.2;
        }
      }
    }

    // Jump & gravity with coyote time + input buffer (boosted by Spring Shoes!)
    if (this.playerY <= 0.001) {
      this.coyoteTimer = 0.1;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }
    if (this.jumpBuffered > 0) {
      this.jumpBuffered = Math.max(0, this.jumpBuffered - dt);
      if (this.coyoteTimer > 0) {
        const isSprings = this.activeBoost?.kind === 'springs';
        this.playerVy = isSprings ? 9.6 : 6.8;
        this.coyoteTimer = 0;
        this.jumpBuffered = 0;
        this.squashX = 0.85;
        this.squashY = 1.18;
        if (isSprings) {
          soundEngine.playSpringBounce();
          this.spawnParticles(this.playerX, 0.2, this.playerZ, 0xa3e635, 10);
        } else {
          soundEngine.playJump();
        }
      }
    }

    if (this.playerY > 0 || this.playerVy > 0) {
      this.playerVy -= 19.5 * dt;
      this.playerY += this.playerVy * dt;
      if (this.playerY <= 0) {
        this.playerY = 0;
        this.playerVy = 0;
        this.squashX = 1.2;
        this.squashY = 0.8;
      }
    }

    this.squashX = THREE.MathUtils.damp(this.squashX, 1, 14, dt);
    this.squashY = THREE.MathUtils.damp(this.squashY, 1, 14, dt);

    const targetLean =
      (this.activeBoost?.kind === 'skateboard' || isMounted) && movedDist > 0.002
        ? THREE.MathUtils.clamp(-yawDelta * 0.22, -0.18, 0.18)
        : 0;
    this.skateLean = THREE.MathUtils.damp(this.skateLean, targetLean, 10, dt);

    const boostHeightOffset =
      this.rideMode === 'bike'
        ? 0.24
        : this.isRidingBike || this.rideMode === 'scooter'
          ? 0.2
          : this.activeBoost?.kind === 'skateboard'
            ? 0.17
            : this.activeBoost?.kind === 'springs'
              ? 0.14
              : 0;

    this.kid.group.position.set(this.playerX, 0, this.playerZ);
    this.kid.bodyRoot.position.y = this.playerY + boostHeightOffset;
    this.kid.bodyRoot.rotation.y = this.playerYaw;
    this.kid.bodyRoot.rotation.z = this.skateLean;
    this.kid.bodyRoot.scale.set(this.squashX, this.squashY, this.squashX);

    const safetyNow = evaluatePositionSafety(
      this.playerX,
      this.playerZ,
      this.level.roads,
      this.elapsedSec
    );
    const inRoad = safetyNow.status !== 'sidewalk';
    const nearCwNow = findNearbyCrosswalk(this.playerX, this.playerZ, this.level.roads, 4.2);
    const nearParkedNow = findNearbyParkedVehicle(
      this.playerX,
      this.playerZ,
      this.level.parkedVehicles
    );
    const isCautiousStop = movedDist <= 0.002 && !inRoad && Boolean(nearCwNow || nearParkedNow);

    if (isMounted) {
      const pedalSwing =
        this.rideMode === 'bike' && movedDist > 0.002 ? Math.sin(this.walkDistance * 5.0) * 0.35 : 0;
      this.kid.leftLeg.rotation.x = THREE.MathUtils.damp(this.kid.leftLeg.rotation.x, 0.08 + pedalSwing, 12, dt);
      this.kid.rightLeg.rotation.x = THREE.MathUtils.damp(this.kid.rightLeg.rotation.x, -0.08 - pedalSwing, 12, dt);
      this.kid.leftKnee.rotation.x = THREE.MathUtils.damp(this.kid.leftKnee.rotation.x, -0.18, 12, dt);
      this.kid.rightKnee.rotation.x = THREE.MathUtils.damp(this.kid.rightKnee.rotation.x, -0.18, 12, dt);
      this.kid.leftArm.rotation.x = THREE.MathUtils.damp(this.kid.leftArm.rotation.x, 0.72, 12, dt);
      this.kid.rightArm.rotation.x = THREE.MathUtils.damp(this.kid.rightArm.rotation.x, 0.72, 12, dt);
      this.kid.rightArm.rotation.z = THREE.MathUtils.damp(this.kid.rightArm.rotation.z, 0, 12, dt);
      this.kid.leftElbow.rotation.x = THREE.MathUtils.damp(this.kid.leftElbow.rotation.x, 0.35, 12, dt);
      this.kid.rightElbow.rotation.x = THREE.MathUtils.damp(this.kid.rightElbow.rotation.x, 0.35, 12, dt);
      this.kid.upperBodyGroup.rotation.x = THREE.MathUtils.damp(this.kid.upperBodyGroup.rotation.x, -0.12, 10, dt);
      this.kid.backpackGroup.position.y = THREE.MathUtils.damp(this.kid.backpackGroup.position.y, 0.36, 12, dt);
    } else if (this.activeBoost?.kind === 'skateboard') {
      this.kid.leftLeg.rotation.x = THREE.MathUtils.damp(this.kid.leftLeg.rotation.x, 0.14, 12, dt);
      this.kid.rightLeg.rotation.x = THREE.MathUtils.damp(this.kid.rightLeg.rotation.x, -0.14, 12, dt);
      this.kid.leftKnee.rotation.x = THREE.MathUtils.damp(this.kid.leftKnee.rotation.x, -0.22, 12, dt);
      this.kid.rightKnee.rotation.x = THREE.MathUtils.damp(this.kid.rightKnee.rotation.x, -0.22, 12, dt);
      this.kid.leftArm.rotation.z = THREE.MathUtils.damp(this.kid.leftArm.rotation.z, 0.48, 12, dt);
      this.kid.leftArm.rotation.x = THREE.MathUtils.damp(this.kid.leftArm.rotation.x, 0.15, 12, dt);
      this.kid.leftElbow.rotation.x = THREE.MathUtils.damp(this.kid.leftElbow.rotation.x, 0.25, 12, dt);
      if (inRoad) {
        this.kid.rightArm.rotation.x = THREE.MathUtils.damp(
          this.kid.rightArm.rotation.x,
          2.65 + Math.sin(this.elapsedSec * 5.5) * 0.1,
          14,
          dt
        );
        this.kid.rightArm.rotation.z = THREE.MathUtils.damp(this.kid.rightArm.rotation.z, -0.18, 14, dt);
      } else {
        this.kid.rightArm.rotation.z = THREE.MathUtils.damp(this.kid.rightArm.rotation.z, -0.48, 12, dt);
        this.kid.rightArm.rotation.x = THREE.MathUtils.damp(this.kid.rightArm.rotation.x, -0.1, 12, dt);
      }
      this.kid.rightElbow.rotation.x = THREE.MathUtils.damp(this.kid.rightElbow.rotation.x, 0.25, 12, dt);
      this.kid.upperBodyGroup.rotation.x = THREE.MathUtils.damp(this.kid.upperBodyGroup.rotation.x, -0.15, 10, dt);
      this.kid.backpackGroup.position.y = THREE.MathUtils.damp(this.kid.backpackGroup.position.y, 0.36, 12, dt);
    } else if (movedDist > 0.002) {
      this.kid.leftArm.rotation.z = THREE.MathUtils.damp(this.kid.leftArm.rotation.z, 0, 14, dt);
      const phase = this.walkDistance * 4.5;
      const swing = Math.sin(phase) * 0.68;
      const leftKneeBend = -Math.max(0, Math.sin(phase)) * 0.78 - 0.08;
      const rightKneeBend = -Math.max(0, -Math.sin(phase)) * 0.78 - 0.08;

      this.kid.leftLeg.rotation.x = THREE.MathUtils.damp(this.kid.leftLeg.rotation.x, swing, 16, dt);
      this.kid.rightLeg.rotation.x = THREE.MathUtils.damp(this.kid.rightLeg.rotation.x, -swing, 16, dt);
      this.kid.leftKnee.rotation.x = THREE.MathUtils.damp(this.kid.leftKnee.rotation.x, leftKneeBend, 16, dt);
      this.kid.rightKnee.rotation.x = THREE.MathUtils.damp(this.kid.rightKnee.rotation.x, rightKneeBend, 16, dt);

      this.kid.leftArm.rotation.x = THREE.MathUtils.damp(this.kid.leftArm.rotation.x, -swing * 0.85, 16, dt);
      this.kid.leftElbow.rotation.x = THREE.MathUtils.damp(
        this.kid.leftElbow.rotation.x,
        0.38 + Math.max(0, -swing) * 0.45,
        16,
        dt
      );

      // Forward torso lean + rhythmic backpack & ponytail bounce
      this.kid.upperBodyGroup.rotation.x = THREE.MathUtils.damp(this.kid.upperBodyGroup.rotation.x, -0.09, 12, dt);
      this.kid.ponytailGroup.rotation.z = Math.sin(phase) * 0.14;
      this.kid.ponytailGroup.rotation.x = 0.12 + Math.abs(Math.sin(phase)) * 0.12;
      this.kid.backpackGroup.position.y = THREE.MathUtils.damp(
        this.kid.backpackGroup.position.y,
        0.36 + Math.abs(Math.sin(phase)) * 0.045,
        16,
        dt
      );

      if (this.activePatrol) {
        this.kid.rightArm.rotation.x = THREE.MathUtils.damp(this.kid.rightArm.rotation.x, 2.05, 14, dt);
        this.kid.rightArm.rotation.z = THREE.MathUtils.damp(this.kid.rightArm.rotation.z, -0.15, 14, dt);
        this.kid.rightElbow.rotation.x = THREE.MathUtils.damp(this.kid.rightElbow.rotation.x, 0.25, 14, dt);
      } else if (inRoad) {
        // Raised right hand clearly visible to oncoming drivers while crossing!
        this.kid.rightArm.rotation.x = THREE.MathUtils.damp(
          this.kid.rightArm.rotation.x,
          2.65 + Math.sin(this.elapsedSec * 5.5) * 0.1,
          14,
          dt
        );
        this.kid.rightArm.rotation.z = THREE.MathUtils.damp(this.kid.rightArm.rotation.z, -0.18, 14, dt);
        this.kid.rightElbow.rotation.x = THREE.MathUtils.damp(this.kid.rightElbow.rotation.x, 0.2, 14, dt);
      } else {
        this.kid.rightArm.rotation.x = THREE.MathUtils.damp(this.kid.rightArm.rotation.x, swing * 0.85, 16, dt);
        this.kid.rightArm.rotation.z = THREE.MathUtils.damp(this.kid.rightArm.rotation.z, 0, 14, dt);
        this.kid.rightElbow.rotation.x = THREE.MathUtils.damp(
          this.kid.rightElbow.rotation.x,
          0.38 + Math.max(0, swing) * 0.45,
          16,
          dt
        );
      }
    } else {
      // Idle or Cautious Curb-Stop Stance
      this.kid.leftArm.rotation.z = THREE.MathUtils.damp(this.kid.leftArm.rotation.z, 0, 14, dt);
      const targetKnee = isCautiousStop ? -0.18 : 0;
      const targetTorsoPitch = isCautiousStop ? -0.07 : 0;
      const targetElbow = isCautiousStop ? 0.46 : 0.18;

      this.kid.leftLeg.rotation.x = THREE.MathUtils.damp(this.kid.leftLeg.rotation.x, isCautiousStop ? 0.1 : 0, 14, dt);
      this.kid.rightLeg.rotation.x = THREE.MathUtils.damp(this.kid.rightLeg.rotation.x, isCautiousStop ? -0.08 : 0, 14, dt);
      this.kid.leftKnee.rotation.x = THREE.MathUtils.damp(this.kid.leftKnee.rotation.x, targetKnee, 14, dt);
      this.kid.rightKnee.rotation.x = THREE.MathUtils.damp(this.kid.rightKnee.rotation.x, targetKnee, 14, dt);
      this.kid.leftArm.rotation.x = THREE.MathUtils.damp(this.kid.leftArm.rotation.x, 0, 14, dt);
      this.kid.leftElbow.rotation.x = THREE.MathUtils.damp(this.kid.leftElbow.rotation.x, targetElbow, 14, dt);
      this.kid.upperBodyGroup.rotation.x = THREE.MathUtils.damp(this.kid.upperBodyGroup.rotation.x, targetTorsoPitch, 12, dt);
      this.kid.backpackGroup.position.y = THREE.MathUtils.damp(this.kid.backpackGroup.position.y, 0.36, 12, dt);

      if (this.activePatrol) {
        this.kid.rightArm.rotation.x = THREE.MathUtils.damp(this.kid.rightArm.rotation.x, 2.05, 14, dt);
        this.kid.rightArm.rotation.z = THREE.MathUtils.damp(this.kid.rightArm.rotation.z, -0.15, 14, dt);
        this.kid.rightElbow.rotation.x = THREE.MathUtils.damp(this.kid.rightElbow.rotation.x, 0.25, 14, dt);
      } else if (inRoad) {
        this.kid.rightArm.rotation.x = THREE.MathUtils.damp(
          this.kid.rightArm.rotation.x,
          2.65 + Math.sin(this.elapsedSec * 5.5) * 0.1,
          14,
          dt
        );
        this.kid.rightArm.rotation.z = THREE.MathUtils.damp(this.kid.rightArm.rotation.z, -0.18, 14, dt);
        this.kid.rightElbow.rotation.x = THREE.MathUtils.damp(this.kid.rightElbow.rotation.x, 0.2, 14, dt);
      } else {
        this.kid.rightArm.rotation.x = THREE.MathUtils.damp(this.kid.rightArm.rotation.x, 0, 14, dt);
        this.kid.rightArm.rotation.z = THREE.MathUtils.damp(this.kid.rightArm.rotation.z, 0, 14, dt);
        this.kid.rightElbow.rotation.x = THREE.MathUtils.damp(this.kid.rightElbow.rotation.x, targetElbow, 14, dt);
      }
    }

    // Synchronized Spacebar Head + Upper Torso Look Scan (Left -> Right -> Center)
    if (this.lookTimer > 0) {
      this.lookTimer = Math.max(0, this.lookTimer - dt);
      const t = 1 - this.lookTimer / this.lookDuration;
      const scan = Math.sin(t * Math.PI * 2);
      this.kid.headGroup.rotation.y = scan * 1.15;
      this.kid.upperBodyGroup.rotation.y = scan * 0.28;
      this.kid.upperBodyGroup.rotation.z = scan * 0.05;
    } else {
      this.kid.headGroup.rotation.y = THREE.MathUtils.damp(this.kid.headGroup.rotation.y, 0, 12, dt);
      this.kid.upperBodyGroup.rotation.y = THREE.MathUtils.damp(this.kid.upperBodyGroup.rotation.y, 0, 12, dt);
      this.kid.upperBodyGroup.rotation.z = THREE.MathUtils.damp(this.kid.upperBodyGroup.rotation.z, 0, 12, dt);
    }

    // Playful Red Panda striped tail & ear animation (walk wag, joyful jump lift, cautious crouch)
    const isMovingNow = movedDist > 0.002;
    const isAirborneNow = this.playerY > 0.05;
    const tailWagFreq = isAirborneNow ? 12.0 : isMovingNow ? 8.5 : 2.6;
    const tailWagAmp = isAirborneNow ? 0.34 : isMovingNow ? 0.28 : 0.14;
    const targetTailPitch = isAirborneNow
      ? 0.42
      : isCautiousStop
        ? -0.22
        : isMovingNow
          ? 0.16 + Math.abs(Math.sin(this.walkDistance * 4.5)) * 0.12
          : 0.06;
    this.kid.redPandaTailGroup.rotation.y = Math.sin(this.elapsedSec * tailWagFreq) * tailWagAmp;
    this.kid.redPandaTailGroup.rotation.x = THREE.MathUtils.damp(
      this.kid.redPandaTailGroup.rotation.x,
      targetTailPitch,
      10,
      dt
    );
    const earPerk = isAirborneNow ? 0.14 : isCautiousStop ? 0.1 : Math.sin(this.elapsedSec * 3.2) * 0.04;
    this.kid.redPandaLeftEar.rotation.z = THREE.MathUtils.damp(
      this.kid.redPandaLeftEar.rotation.z,
      0.44 + earPerk,
      10,
      dt
    );
    this.kid.redPandaRightEar.rotation.z = THREE.MathUtils.damp(
      this.kid.redPandaRightEar.rotation.z,
      -0.44 - earPerk,
      10,
      dt
    );

    if (this.hurtCooldown > 0) {
      this.hurtCooldown = Math.max(0, this.hurtCooldown - dt);
      this.kid.bodyRoot.visible = Math.floor(this.hurtCooldown * 14) % 2 === 0;
    } else {
      this.kid.bodyRoot.visible = true;
    }
    this.warnCooldown = Math.max(0, this.warnCooldown - dt);
    this.bikeWarnCooldown = Math.max(0, this.bikeWarnCooldown - dt);
    this.helmetReminderCooldown = Math.max(0, this.helmetReminderCooldown - dt);
    this.mountedCrosswalkCooldown = Math.max(0, this.mountedCrosswalkCooldown - dt);
    this.openWorldLookCooldown = Math.max(0, this.openWorldLookCooldown - dt);
    for (const [rId, cd] of this.openWorldCrossCooldown.entries()) {
      if (cd - dt <= 0) this.openWorldCrossCooldown.delete(rId);
      else this.openWorldCrossCooldown.set(rId, cd - dt);
    }
  }

  private updateInteractions(dt: number): void {
    // 1. Road safety & crossing check
    const safety = evaluatePositionSafety(
      this.playerX,
      this.playerZ,
      this.level.roads,
      this.elapsedSec
    );

    if (safety.status === 'jaywalking' && this.warnCooldown <= 0) {
      this.warnCooldown = 2.4;
      this.mistakeCount++;
      this.crossingCombo = 0;
      this.callbacks.onSafetyInfraction?.();
      this.score = clampScore(this.score - 10);
      if (this.gameMode === 'open_world') {
        this.callbacks.onCoinsDelta?.(-10);
      }
      soundEngine.playWarningAlert();
      this.showBanner(
        this.gameMode === 'open_world'
          ? 'הִזָּהֵר! חוֹצִים רַק בַּפַּסִּים הָרָחְבִּיִּים (-10 מַטְבְּעוֹת)'
          : 'הִזָּהֵר! חוֹצִים אֶת הַכְּבִישׁ רַק בַּפַּסִּים הָרָחְבִּיִּים!',
        'warn',
        2.4
      );
      this.emitHud(true);
    } else if (safety.status === 'red_light_crosswalk' && this.warnCooldown <= 0) {
      this.warnCooldown = 2.2;
      this.mistakeCount++;
      this.crossingCombo = 0;
      this.callbacks.onSafetyInfraction?.();
      this.score = clampScore(this.score - 15);
      if (this.gameMode === 'open_world') {
        this.callbacks.onCoinsDelta?.(-10);
      }
      soundEngine.playWarningAlert();
      this.showBanner(
        this.gameMode === 'open_world'
          ? 'עֲצֹר! הָרַמְזוֹר אָדֹם! (-10 מַטְבְּעוֹת)'
          : 'עֲצֹר! הָרַמְזוֹר אָדֹם! חַכֵּה לְאוֹר יָרֹק.',
        'danger',
        2.4
      );
      this.emitHud(true);
    } else if (safety.status === 'safe_crosswalk' && safety.road) {
      const nearParkedWarn = findNearbyParkedVehicle(
        this.playerX,
        this.playerZ,
        this.level.parkedVehicles
      );
      if (
        nearParkedWarn &&
        !this.peekedParkedIds.has(nearParkedWarn.id) &&
        this.warnCooldown <= 0
      ) {
        this.warnCooldown = 2.4;
        soundEngine.playWarningAlert();
        this.showBanner(
          'זְהִירוּת! הָרֶכֶב הַחוֹנֶה חוֹסֵם שְׂדֵה רְאִיָּה — הָצֵץ בְּרוֹוַח לִפְנֵי שֶׁיּוֹרְדִים!',
          'warn',
          2.6
        );
        this.emitHud(true);
      }
      if (this.lastRoadVisited !== safety.road.id) {
        this.lastRoadVisited = safety.road.id;
        this.lastRoadEntryCoord =
          safety.road.orientation === 'horizontal' ? this.playerZ : this.playerX;
      }
    } else if (safety.status === 'sidewalk' && this.lastRoadVisited) {
      const prevRoad = this.roadById.get(this.lastRoadVisited);
      if (prevRoad) {
        const roadMid = (prevRoad.crossMin + prevRoad.crossMax) / 2;
        const exitCoord = prevRoad.orientation === 'horizontal' ? this.playerZ : this.playerX;
        const enteredFromHigh = this.lastRoadEntryCoord > roadMid;
        const exitedOpposite = enteredFromHigh
          ? exitCoord < prevRoad.crossMin
          : exitCoord > prevRoad.crossMax;
        const canAwardInRoute = !this.crossedRoads.has(this.lastRoadVisited);
        const canAwardInOpenWorld =
          this.gameMode === 'open_world' && !this.openWorldCrossCooldown.has(this.lastRoadVisited);

        if (exitedOpposite && (canAwardInRoute || canAwardInOpenWorld)) {
          this.crossedRoads.add(this.lastRoadVisited);
          if (this.gameMode === 'open_world') {
            this.openWorldCrossCooldown.set(this.lastRoadVisited, 8.0);
            this.callbacks.onOpenCrossing?.();
          }
          this.crossingCombo++;
          const mult = getCrossingComboMultiplier(this.crossingCombo);
          this.callbacks.onCrossingCombo?.(this.crossingCombo);

          const vestBonus = getWeatherVisibilityScoreBonus(this.activeWeather, this.hasVest);
          const pts = Math.round((40 + vestBonus) * mult);
          const coinsAwarded = Math.round(20 * mult);
          this.addScore(pts);
          this.callbacks.onCoinsDelta?.(coinsAwarded);
          this.callbacks.onDailyProgress?.('crossings', 1);
          this.awardSafetyXp(25);
          if (this.crossingCombo >= 2) {
            soundEngine.playComboUp();
          } else {
            soundEngine.playPickup();
          }
          const comboText =
            mult > 1 ? ` · רֶצֶף ${this.crossingCombo} (×${mult})!` : '';
          this.showBanner(
            `חֲצִיָּה בְּטוּחָה מֻצְלַחַת! (+${pts} נְקֻדּוֹת · +${coinsAwarded} מַטְבְּעוֹת · +25 XP${comboText})`,
            'good',
            2.8
          );
          if (
            this.gameMode === 'open_world' &&
            this.rideMode === 'none' &&
            this.pendingSafeDismountRoadId === prevRoad.id
          ) {
            this.pendingSafeDismountRoadId = null;
            this.addScore(25);
            this.callbacks.onCoinsDelta?.(15);
            this.awardSafetyXp(25);
            this.callbacks.onSafeDismount?.();
            this.showBanner(
              'כָּל הַכָּבוֹד! יָרַדְתָּ מֵהַכְּלִי וְחָצִיתָ בְּבִטְחָה בָּרֶגֶל! (+25 XP · +15 מַטְבְּעוֹת)',
              'good',
              3.2
            );
          }
          this.emitHud(true);
        }
      }
      this.lastRoadVisited = null;
    }

    // 1b. Open World Free-Ride Rules (Helmet-First, Crosswalk Dismount, Bike-Lane Mastery)
    if (this.gameMode === 'open_world' && this.rideMode !== 'none') {
      if (!this.hasHelmet && this.lastMovedDist > 0.012 && this.helmetReminderCooldown <= 0) {
        this.helmetReminderCooldown = 3.2;
        soundEngine.playWarningAlert();
        this.showBanner(
          'אֵין לִרְכֹּב בְּלִי קַסְדָּה! לְחַץ [H] כְּדֵי לַחְבֹּשׁ וְלִרְכֹּס קַסְדָּה',
          'warn',
          2.8
        );
        this.emitHud(true);
      }

      if (
        (safety.status === 'safe_crosswalk' ||
          safety.status === 'red_light_crosswalk' ||
          safety.status === 'blinking_crosswalk') &&
        this.mountedCrosswalkCooldown <= 0
      ) {
        this.mountedCrosswalkCooldown = 2.6;
        this.mistakeCount++;
        this.crossingCombo = 0;
        this.score = clampScore(this.score - 15);
        this.callbacks.onSafetyInfraction?.();
        this.callbacks.onCoinsDelta?.(-10);
        soundEngine.playWarningAlert();
        this.showBanner(
          'חוֹצִים מַעֲבַר חֲצִיָּה בָּרֶגֶל בִּלְבַד! לְחַץ [B] כְּדֵי לָרֶדֶת מֵהַכְּלִי (-10 מַטְבְּעוֹת)',
          'danger',
          3.0
        );
        this.emitHud(true);
      }

      if (this.hasHelmet && this.isInsideAnyBikeLane() && this.lastMovedDist > 0.01) {
        this.bikeLaneRewardTimer += dt;
        if (this.bikeLaneRewardTimer >= 3.8) {
          this.bikeLaneRewardTimer = 0;
          this.addScore(15);
          this.callbacks.onCoinsDelta?.(5);
          this.awardSafetyXp(10);
          this.callbacks.onSafeBikeRide?.();
          soundEngine.playCoin();
          this.spawnParticles(this.playerX, 1.3, this.playerZ, 0x06b6d4, 10);
          this.showBanner(
            'רְכִיבָה בְּטוּחָה בִּשְׁבִיל הָאוֹפַנַּיִם עִם קַסְדָּה! (+15 נְקֻדּוֹת · +10 XP)',
            'good',
            2.4
          );
          this.emitHud(true);
        }
      } else {
        this.bikeLaneRewardTimer = Math.max(0, this.bikeLaneRewardTimer - dt * 0.5);
      }
    }

    // 2. Reflective Vest + Flashlight Pickup
    if (!this.hasVest && this.vestPickupMesh) {
      const dx = this.playerX - this.level.vestPickup.x;
      const dz = this.playerZ - this.level.vestPickup.z;
      if (dx * dx + dz * dz < 1.5 * 1.5) {
        this.hasVest = true;
        this.vestPickupMesh.visible = false;
        this.kid.vestGroup.visible = true;
        this.score += 45;
        this.callbacks.onCoinsDelta?.(25);
        soundEngine.playVestPickup();
        this.spawnParticles(this.playerX, 1.4, this.playerZ, 0xa3e635, 18);
        this.showBanner(
          'אֵפוֹד זוֹהֵר וּפָנָס נֶאֶסְפוּ! (+45 נְקֻדּוֹת · +25 מַטְבְּעוֹת)',
          'good',
          3.4
        );
        this.emitHud(true);
      }
    }

    // 3. Safe Bike/Scooter Mini-Segment (Helmet Mount & Dismount)
    const bl = this.level.bikeLane;
    if (!this.bikeCompleted && !this.isRidingBike) {
      const dx = this.playerX - bl.entryX;
      const dz = this.playerZ - bl.entryZ;
      if (dx * dx + dz * dz < 1.6 * 1.6) {
        this.isRidingBike = true;
        this.kid.setHelmetOverride(true);
        this.kid.scooterGroup.visible = true;
        if (this.helmetEntryMesh) this.helmetEntryMesh.visible = false;
        soundEngine.playBikeBell();
        this.spawnParticles(this.playerX, 1.6, this.playerZ, 0x38bdf8, 16);
        this.showBanner('קַסְדָּה וְקוֹרְקִינֶט מוּכָנִים! סַע בְּתוֹךְ הַשְּׁבִיל הַכָּחֹל עַד לַתַּחֲנָה', 'good', 3.4);
        this.emitHud(true);
      }
    } else if (this.isRidingBike) {
      const dxExit = this.playerX - bl.exitX;
      const dzExit = this.playerZ - bl.exitZ;
      if (dxExit * dxExit + dzExit * dzExit < 1.8 * 1.8 || this.playerZ < bl.zMin - 0.6) {
        this.isRidingBike = false;
        this.bikeCompleted = true;
        this.kid.setHelmetOverride(false);
        this.kid.scooterGroup.visible = false;
        if (this.helmetExitMesh) this.helmetExitMesh.visible = false;
        this.score += 50;
        this.callbacks.onCoinsDelta?.(25);
        soundEngine.playPickup();
        this.spawnParticles(this.playerX, 1.6, this.playerZ, 0x22c55e, 18);
        this.showBanner(
          'יָרַדְתָּ בִּזְהִירוּת לִפְנֵי מַעֲבַר הַחֲצִיָּה! (+50 נְקֻדּוֹת · +25 מַטְבְּעוֹת)',
          'good',
          3.2
        );
        this.emitHud(true);
      } else if (!isPointInRect(this.playerX, this.playerZ, bl, 0.7) && this.bikeWarnCooldown <= 0) {
        this.bikeWarnCooldown = 2.2;
        this.score = clampScore(this.score - 10);
        soundEngine.playWarningAlert();
        this.showBanner('הִשָּׁאֵר בְּתוֹךְ שְׁבִיל הָאוֹפַנַּיִם הַכָּחֹל!', 'warn', 2.2);
        this.emitHud(true);
      }
    }

    // 3b. Active Bus Stop Safety Rules (stay behind yellow line on arrival; bonus when waiting safely)
    this.busStopWarnCooldown = Math.max(0, this.busStopWarnCooldown - dt);
    for (const bs of this.busStopsState) {
      const inBay =
        this.playerX >= bs.def.bayXMin &&
        this.playerX <= bs.def.bayXMax &&
        this.playerZ >= bs.def.bayZMin &&
        this.playerZ <= bs.def.bayZMax;
      if (inBay && (bs.phase === 'approaching' || bs.phase === 'boarding') && this.busStopWarnCooldown <= 0) {
        this.busStopWarnCooldown = 2.6;
        this.mistakeCount++;
        this.score = clampScore(this.score - 15);
        this.callbacks.onSafetyInfraction?.();
        if (this.gameMode === 'open_world') {
          this.callbacks.onCoinsDelta?.(-10);
        }
        soundEngine.playWarningAlert();
        this.showBanner(
          'הִזָּהֵר! מַמְתִּינִים מֵאֲחוֹרֵי הַפַּס הַצָּהֹב כְּשֶׁאוֹטוֹבּוּס נִכְנָס לַתַּחֲנָה!',
          'warn',
          3.0
        );
        this.emitHud(true);
      }

      const distWait = Math.hypot(this.playerX - bs.def.waitX, this.playerZ - bs.def.waitZ);
      if (
        bs.phase === 'boarding' &&
        distWait <= 2.4 &&
        !inBay &&
        !this.busStopRewardIds.has(bs.def.id)
      ) {
        this.busStopRewardIds.add(bs.def.id);
        this.addScore(25);
        this.callbacks.onCoinsDelta?.(10);
        this.awardSafetyXp(20);
        soundEngine.playPickup();
        this.spawnParticles(bs.def.waitX, 1.4, bs.def.waitZ, 0x22c55e, 14);
        this.showBanner(
          `עֲמִידָה בְּטוּחָה בְּ${bs.def.labelHe}! (+25 נְקֻדּוֹת · +10 מַטְבְּעוֹת)`,
          'good',
          3.0
        );
        this.emitHud(true);
      }
    }

    // 4. Vehicle collision check (road lanes + circulating roundabouts + active stop buses)
    if (this.hurtCooldown <= 0) {
      for (let i = 0; i < this.vehicles.length; i++) {
        const v = this.vehicles[i];
        const box = this.vehicleBoxes[i];
        if (box) {
          box.x = v.orientation === 'horizontal' ? v.pos : v.laneCoord;
          box.z = v.orientation === 'horizontal' ? v.laneCoord : v.pos;
        }
      }
      const allVehicleBoxes =
        this.roundaboutBoxes.length > 0 || this.busStopBoxes.length > 0
          ? [...this.vehicleBoxes, ...this.roundaboutBoxes, ...this.busStopBoxes]
          : this.vehicleBoxes;
      if (checkVehicleCollision(this.playerX, this.playerZ, 0.52, allVehicleBoxes)) {
        this.hurtCooldown = 2.0;
        this.hitstopTimer = 0.03;
        this.shakeTrauma = 0.85;
        this.mistakeCount++;
        this.crossingCombo = 0;
        this.callbacks.onSafetyInfraction?.();
        if (this.gameMode === 'open_world') {
          this.callbacks.onCoinsDelta?.(-15);
        } else {
          this.lives = Math.max(0, this.lives - 1);
        }
        this.score = clampScore(this.score - 25);
        soundEngine.playCarHorn();
        this.spawnParticles(this.playerX, 1.2, this.playerZ, 0xef4444, 18);

        // Push gently back toward nearest safe curb & clamp inside walkable bounds
        const curRoad = this.level.roads.find((r) =>
          r.orientation === 'horizontal'
            ? this.playerZ >= r.crossMin - 0.5 && this.playerZ <= r.crossMax + 0.5
            : this.playerX >= r.crossMin - 0.5 && this.playerX <= r.crossMax + 0.5
        );
        if (curRoad) {
          const knockX = curRoad.orientation === 'vertical' ? curRoad.crossMin - 1.4 : this.playerX;
          const knockZ = curRoad.orientation === 'horizontal' ? curRoad.crossMax + 1.4 : this.playerZ;
          const safeKnock = resolveWalkablePosition(
            this.playerX,
            this.playerZ,
            knockX,
            knockZ,
            0.55,
            this.level.walkableBounds,
            this.combinedObstacles
          );
          this.playerX = safeKnock.x;
          this.playerZ = safeKnock.z;
        }

        if (this.gameMode !== 'open_world' && this.lives <= 0) {
          this.finishGame('defeat', 'לֹא נִשְׁאֲרוּ מָגִנֵּי בְּטִיחוּת! בּוֹא נְנַסֶּה שׁוּב וְנַחֲצֶה רַק בְּיָרֹק.');
          return;
        }
        this.showBanner(
          this.gameMode === 'open_world'
            ? 'אוֹי! הִתְקָרַבְתָּ לְרֶכֶב! בּוֹדְקִים רַמְזוֹר וּמִסְתַּכְּלִים לִשְׁנֵי הַצְּדָדִים (-15 מַטְבְּעוֹת)'
            : 'אוֹי! הִתְקָרַבְתָּ לְרֶכֶב! בּוֹדְקִים רַמְזוֹר וּמִסְתַּכְּלִים לִשְׁנֵי הַצְּדָדִים.',
          'danger',
          3.0
        );
        this.emitHud(true);
      }
    }

    // 5. Collect Safety Stars
    for (const s of this.stars) {
      if (s.collected) continue;
      const dx = this.playerX - s.x;
      const dz = this.playerZ - s.z;
      if (dx * dx + dz * dz < 1.35 * 1.35) {
        s.collected = true;
        s.mesh.visible = false;
        this.score += 30;
        this.callbacks.onCoinsDelta?.(15);
        soundEngine.playPickup();
        this.spawnParticles(s.x, 1.2, s.z, 0xfacc15, 14);
        this.showBanner(`${s.labelHe} (+30 נְקֻדּוֹת · +15 מַטְבְּעוֹת)`, 'good', 2.4);
        this.emitHud(true);
      }
    }

    // 5b. Collect Safety Coins
    for (const c of this.coinMeshes) {
      if (c.collected) continue;
      const dx = this.playerX - c.x;
      const dz = this.playerZ - c.z;
      if (dx * dx + dz * dz < 1.45 * 1.45) {
        c.collected = true;
        c.mesh.visible = false;
        if (this.gameMode === 'open_world') {
          c.respawnTimer = 16;
        }
        const mult = getCrossingComboMultiplier(this.crossingCombo);
        const coinValue = Math.round(c.value * mult);
        const ptsValue = Math.round(15 * mult);
        this.score += ptsValue;
        this.callbacks.onCoinsDelta?.(coinValue);
        this.callbacks.onDailyProgress?.('coins', 1);
        this.callbacks.onCoinCollected?.();
        soundEngine.playCoin();
        this.spawnParticles(c.x, 1.15, c.z, 0xfbbf24, 12);
        const multSuffix = mult > 1 ? ` (×${mult})` : '';
        this.showBanner(`אִסַּפְתָּ +${coinValue} מַטְבְּעוֹת זְהִירוּת!${multSuffix}`, 'good', 2.0);
        this.emitHud(true);
      }
    }

    // 5c. Collect Coin Magnet Powerups
    for (const m of this.magnetMeshes) {
      if (m.collected) continue;
      const dx = this.playerX - m.x;
      const dz = this.playerZ - m.z;
      if (dx * dx + dz * dz < 1.5 * 1.5) {
        m.collected = true;
        m.mesh.visible = false;
        if (this.gameMode === 'open_world') {
          m.respawnTimer = 22;
        }
        this.magnetTimer = 12;
        soundEngine.playMagnetPickup();
        this.spawnParticles(m.x, 1.3, m.z, 0x38bdf8, 18);
        this.showBanner('מַגְנֵט מַטְבְּעוֹת פָּעִיל לְ-12 שְׁנִיּוֹת! מַטְבְּעוֹת נִמְשָׁכִים אֵלֶיךָ', 'good', 3.0);
        this.emitHud(true);
      }
    }

    // 5c2. Skateboard & Spring Shoes Boost Stations (Open World)
    for (const bp of this.boostPadMeshes) {
      if (bp.collected) continue;
      const dx = this.playerX - bp.x;
      const dz = this.playerZ - bp.z;
      if (dx * dx + dz * dz < 1.55 * 1.55) {
        bp.collected = true;
        bp.mesh.visible = false;
        bp.respawnTimer = 24;
        this.activeBoost = { kind: bp.kind, timeLeft: bp.durationSec };
        this.kid.setActiveBoost(bp.kind);
        if (bp.kind === 'skateboard') {
          soundEngine.playSkateboardMount();
          this.spawnParticles(bp.x, 1.1, bp.z, 0x38bdf8, 20);
          this.showBanner(
            `סְקֵייטְבּוֹרְד וְקַסְדָּה פְּעִילִים לְ-${bp.durationSec} שְׁנִיּוֹת! גְּלִישָׁה מְהִירָה בַּשְּׁכוּנָה`,
            'good',
            3.2
          );
        } else {
          soundEngine.playSpringBounce();
          this.spawnParticles(bp.x, 1.1, bp.z, 0xa3e635, 20);
          this.showBanner(
            `נַעֲלֵי קְפִיץ פְּעִילוֹת לְ-${bp.durationSec} שְׁנִיּוֹת! לְחַץ J לִקְפִיצַת־עַל`,
            'good',
            3.2
          );
        }
        this.emitHud(true);
      }
    }

    // 5d. Explorer Zone Tracking & Secret Hidden Golden Stars (Open World & Route Side Exploration)
    if (this.gameMode === 'open_world') {
      const zone = detectOpenWorldZone(this.playerX, this.playerZ);
      if (zone && !this.reportedZones.has(zone)) {
        this.reportedZones.add(zone);
        this.callbacks.onZoneVisited?.(zone);
      }
    }

    if (this.secretStars.length > 0) {
      let minStarDist = Infinity;
      let nearestStar: ActiveSecretStar | null = null;
      for (const ss of this.secretStars) {
        if (ss.found) continue;
        const dx = this.playerX - ss.def.x;
        const dz = this.playerZ - ss.def.z;
        const dist = Math.hypot(dx, dz);
        if (dist < minStarDist) {
          minStarDist = dist;
          nearestStar = ss;
        }
        if (dist < 1.55) {
          ss.found = true;
          ss.rig.group.visible = false;
          if (this.gameMode === 'open_world') {
            this.collectedSecretStarIds.add(ss.def.id);
            this.addScore(100);
            this.callbacks.onCoinsDelta?.(40);
            this.awardSafetyXp(50);
            this.callbacks.onSecretStarFound?.(ss.def.id);
            this.showBanner(
              `גִּלִּיתָ כּוֹכָב נִסְתָּר: ${ss.def.titleHe}! (+40 מַטְבְּעוֹת · +50 XP)`,
              'good',
              3.8
            );
          } else {
            this.addScore(80);
            this.callbacks.onCoinsDelta?.(35);
            this.awardSafetyXp(35);
            this.showBanner(
              `כּוֹכָב נִסְתָּר בַּמַּסְלוּל: ${ss.def.titleHe}! (+80 נְקֻדּוֹת · +35 מַטְבְּעוֹת)`,
              'good',
              3.6
            );
          }
          soundEngine.playSecretStarFound();
          this.spawnParticles(ss.def.x, 1.5, ss.def.z, 0xfde047, 26);
          this.emitHud(true);
        }
      }

      if (nearestStar && !nearestStar.found && minStarDist <= 10.5) {
        this.nearestSecretStarDist = Math.max(1, Math.round(minStarDist));
        if (minStarDist <= 8.5) {
          this.secretProximityTimer -= dt;
          if (this.secretProximityTimer <= 0) {
            this.secretProximityTimer = 1.45;
            this.spawnParticles(nearestStar.def.x, 1.5, nearestStar.def.z, 0xfef08a, 5);
            soundEngine.playSecretProximityChime();
          }
        }
      } else {
        this.nearestSecretStarDist = null;
      }
    } else {
      this.nearestSecretStarDist = null;
    }

    // 6. Trigger Road Sign Decision Checkpoints (Route mode only — Open World is free play without quizzes)
    if (this.gameMode !== 'open_world') {
      for (const cp of this.checkpoints) {
        if (cp.resolved) continue;
        const dx = this.playerX - cp.def.x;
        const dz = this.playerZ - cp.def.z;
        if (dx * dx + dz * dz <= cp.def.triggerRadius * cp.def.triggerRadius) {
          this.activeCheckpoint = cp.def;
          this.keysHeld.clear();
          this.virtualMove.x = 0;
          this.virtualMove.z = 0;
          soundEngine.playLookAround();
          this.emitHud(true);
          break;
        }
      }
    }

    // 7. Check School Arch (Victory in Route mode, bonus coins in Open World mode)
    if (checkVictoryReached(this.playerX, this.playerZ, this.level)) {
      if (this.gameMode === 'open_world') {
        if (!this.schoolBonusAwarded) {
          this.schoolBonusAwarded = true;
          this.callbacks.onCoinsDelta?.(25);
          soundEngine.playVictoryFanfare();
          this.spawnParticles(this.playerX, 2.0, this.playerZ, 0x22c55e, 24);
          this.showBanner('הִגַּעְתָּ לְבֵית הַסֵּפֶר! (+25 מַטְבְּעוֹת) הַמְשֵׁךְ לְטַיֵּל בָּעוֹלָם הַפָּתוּחַ', 'good', 3.4);
          this.emitHud(true);
        }
      } else {
        this.finishGame('victory', null);
      }
    }
  }

  private updateParticles(dt: number): void {
    let anyActive = false;
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      anyActive = true;
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        _mat4.makeScale(0, 0, 0);
        this.particleMesh.setMatrixAt(i, _mat4);
        continue;
      }
      p.vy -= 11 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      const s = p.scale * (1 - p.life / p.maxLife);
      _quat.setFromAxisAngle(_vec3.set(0, 1, 0), p.life * 8);
      _vec3.set(p.x, Math.max(0.05, p.y), p.z);
      _scale.set(s, s, s);
      _mat4.compose(_vec3, _quat, _scale);
      this.particleMesh.setMatrixAt(i, _mat4);
    }
    if (anyActive) {
      this.particleMesh.instanceMatrix.needsUpdate = true;
    }
  }

  private updateTrailPool(dt: number): void {
    let anyActive = false;
    for (let i = 0; i < this.trailSlots.length; i++) {
      const slot = this.trailSlots[i];
      if (!slot.active) continue;
      anyActive = true;
      slot.life += dt;
      if (slot.life >= slot.maxLife) {
        slot.active = false;
        _mat4.makeScale(0, 0, 0);
        this.trailMesh.setMatrixAt(i, _mat4);
        continue;
      }
      const s = slot.scale * (1 - slot.life / slot.maxLife);
      _quat.identity();
      _vec3.set(slot.x, slot.y + slot.life * 0.28, slot.z);
      _scale.set(s, s * 0.65, s);
      _mat4.compose(_vec3, _quat, _scale);
      this.trailMesh.setMatrixAt(i, _mat4);
    }
    if (anyActive) {
      this.trailMesh.instanceMatrix.needsUpdate = true;
    }
  }

  private snapTitleCamera(): void {
    const isDesktop = this.camera.aspect >= 1.1;
    const baseOffsetX = isDesktop ? -1.15 : 0.2;
    const lookOffsetX = isDesktop ? -1.65 : 0;
    this.camera.position.set(this.playerX + baseOffsetX, 2.45, this.playerZ - 6.1);
    this.camera.lookAt(this.playerX + lookOffsetX, 1.65, this.playerZ + 0.2);

    this.lastShadowSnapX = Math.round(this.playerX / 4) * 4;
    this.lastShadowSnapZ = Math.round(this.playerZ / 4) * 4;
    this.sunLight.target.position.set(this.lastShadowSnapX, 0, this.lastShadowSnapZ);
    this.sunLight.position.set(this.lastShadowSnapX + 28, 46, this.lastShadowSnapZ + 32);
    this.sunLight.target.updateMatrixWorld();
    this.vestGlowLight.position.set(this.playerX, 1.5, this.playerZ);

    if (this.kid) {
      this.kid.bodyRoot.rotation.y = 0;
    }
  }

  private updateAmbientActors(dt: number): void {
    for (const w of this.ambientWalkers) {
      const pA = w.waypoints[w.segIndex];
      const pB = w.waypoints[(w.segIndex + 1) % w.waypoints.length];
      const dx = pB.x - pA.x;
      const dz = pB.z - pA.z;
      const segLen = Math.max(0.2, Math.hypot(dx, dz));
      w.segT += (w.speed * dt) / segLen;
      if (w.segT >= 1) {
        w.segT -= 1;
        w.segIndex = (w.segIndex + 1) % w.waypoints.length;
      }
      const curA = w.waypoints[w.segIndex];
      const curB = w.waypoints[(w.segIndex + 1) % w.waypoints.length];
      const cx = curA.x + (curB.x - curA.x) * w.segT;
      const cz = curA.z + (curB.z - curA.z) * w.segT;
      w.group.position.set(cx, 0, cz);
      const targetYaw = Math.atan2(-(curB.x - curA.x), -(curB.z - curA.z));
      let yDiff = targetYaw - w.yaw;
      while (yDiff > Math.PI) yDiff -= Math.PI * 2;
      while (yDiff < -Math.PI) yDiff += Math.PI * 2;
      w.yaw += yDiff * (1 - Math.exp(-8 * dt));
      w.group.rotation.y = w.yaw;

      const swing = Math.sin(this.elapsedSec * 6.5 + w.segIndex) * 0.48;
      w.leftLeg.rotation.x = swing;
      w.rightLeg.rotation.x = -swing;
      w.leftArm.rotation.x = -swing * 0.7;
      w.rightArm.rotation.x = swing * 0.7;
    }

    for (const ap of this.ambientPets) {
      const pA = ap.waypoints[ap.segIndex];
      const pB = ap.waypoints[(ap.segIndex + 1) % ap.waypoints.length];
      const segLen = Math.max(0.2, Math.hypot(pB.x - pA.x, pB.z - pA.z));
      ap.segT += (ap.speed * dt) / segLen;
      if (ap.segT >= 1) {
        ap.segT -= 1;
        ap.segIndex = (ap.segIndex + 1) % ap.waypoints.length;
      }
      const curA = ap.waypoints[ap.segIndex];
      const curB = ap.waypoints[(ap.segIndex + 1) % ap.waypoints.length];
      const cx = curA.x + (curB.x - curA.x) * ap.segT;
      const cz = curA.z + (curB.z - curA.z) * ap.segT;
      ap.rig.group.position.set(cx, 0, cz);
      const targetYaw = Math.atan2(-(curB.x - curA.x), -(curB.z - curA.z));
      let yDiff = targetYaw - ap.yaw;
      while (yDiff > Math.PI) yDiff -= Math.PI * 2;
      while (yDiff < -Math.PI) yDiff += Math.PI * 2;
      ap.yaw += yDiff * (1 - Math.exp(-9 * dt));
      ap.rig.group.rotation.y = ap.yaw;
      ap.rig.updateMotion(dt, true, this.elapsedSec);
    }

    for (const ac of this.ambientCyclists) {
      const wps = ac.def.waypoints;
      const pA = wps[ac.segIndex];
      const pB = wps[(ac.segIndex + 1) % wps.length];
      const segLen = Math.max(0.2, Math.hypot(pB.x - pA.x, pB.z - pA.z));
      ac.segT += (ac.def.speed * dt) / segLen;
      if (ac.segT >= 1) {
        ac.segT -= 1;
        ac.segIndex = (ac.segIndex + 1) % wps.length;
      }
      const curA = wps[ac.segIndex];
      const curB = wps[(ac.segIndex + 1) % wps.length];
      const cx = curA.x + (curB.x - curA.x) * ac.segT;
      const cz = curA.z + (curB.z - curA.z) * ac.segT;
      ac.rig.group.position.set(cx, 0, cz);
      const targetYaw = Math.atan2(-(curB.x - curA.x), -(curB.z - curA.z));
      let yDiff = targetYaw - ac.yaw;
      while (yDiff > Math.PI) yDiff -= Math.PI * 2;
      while (yDiff < -Math.PI) yDiff += Math.PI * 2;
      ac.yaw += yDiff * (1 - Math.exp(-10 * dt));
      ac.rig.group.rotation.y = ac.yaw;
      ac.rig.riderUpper.rotation.z = THREE.MathUtils.clamp(-yDiff * 0.25, -0.14, 0.14);
      for (const wheel of ac.rig.wheels) {
        wheel.rotation.x -= ac.def.speed * dt * 3.4;
      }
    }
  }

  private updateTitleCamera(dt: number): void {
    // Frame the kid avatar clearly around the current difficulty's spawn alongside the right-side home menu
    const t = this.elapsedSec * 0.45;
    const isDesktop = this.camera.aspect >= 1.1;
    const baseCamX = isDesktop ? -1.15 : 0.2;
    const lookX = isDesktop ? -1.65 : 0;
    const targetX = this.playerX + baseCamX + Math.sin(t) * 0.85;
    const targetY = 2.45 + Math.cos(t * 0.8) * 0.18;
    const targetZ = this.playerZ - 6.1 + Math.cos(t * 0.6) * 0.6;
    const k = 1 - Math.exp(-3.5 * dt);

    this.camera.position.x = THREE.MathUtils.lerp(this.camera.position.x, targetX, k);
    this.camera.position.y = THREE.MathUtils.lerp(this.camera.position.y, targetY, k);
    this.camera.position.z = THREE.MathUtils.lerp(this.camera.position.z, targetZ, k);
    this.camera.lookAt(this.playerX + lookX, 1.65, this.playerZ + 0.2);

    // Subtle articulated idle showcase facing camera (-Z)
    if (this.kid) {
      this.kid.bodyRoot.position.y = Math.sin(this.elapsedSec * 3.0) * 0.035;
      this.kid.bodyRoot.rotation.y = Math.sin(this.elapsedSec * 0.65) * 0.22;
      this.kid.upperBodyGroup.rotation.x = 0;
      this.kid.upperBodyGroup.rotation.y = 0;
      this.kid.headGroup.rotation.y = Math.sin(this.elapsedSec * 0.9) * 0.22;
      this.kid.leftElbow.rotation.x = 0.22;
      this.kid.rightElbow.rotation.x = 0.25;
      this.kid.rightArm.rotation.x = 0.15 + Math.sin(this.elapsedSec * 1.4) * 0.08;
      this.kid.redPandaTailGroup.rotation.y = Math.sin(this.elapsedSec * 3.2) * 0.24;
      this.kid.redPandaTailGroup.rotation.x = 0.1 + Math.sin(this.elapsedSec * 1.8) * 0.05;
      const earTwitch = Math.sin(this.elapsedSec * 2.4) * 0.05;
      this.kid.redPandaLeftEar.rotation.z = 0.44 + earTwitch;
      this.kid.redPandaRightEar.rotation.z = -0.44 - earTwitch;
    }
  }

  private updatePlayCamera(dt: number): void {
    const desiredYaw =
      this.gameMode === 'open_world'
        ? this.openWorldYaw
        : getRouteCameraYaw(this.playerX, this.playerZ, this.level.routeWaypoints);
    let yawDiff = desiredYaw - this.cameraYaw;
    while (yawDiff > Math.PI) yawDiff -= Math.PI * 2;
    while (yawDiff < -Math.PI) yawDiff += Math.PI * 2;
    this.cameraYaw += yawDiff * (1 - Math.exp((this.gameMode === 'open_world' ? -10 : -4.8) * dt));

    // Synchronized Spacebar Look Scan rotates camera yaw & peeks along the street with the kid's head
    let lookScan = 0;
    if (this.lookTimer > 0) {
      const t = 1 - this.lookTimer / this.lookDuration;
      lookScan = Math.sin(t * Math.PI * 2);
    }

    const effectiveYaw = this.cameraYaw + lookScan * 0.58;
    const fwdX = -Math.sin(effectiveYaw);
    const fwdZ = -Math.cos(effectiveYaw);
    const rightX = Math.cos(this.cameraYaw);
    const rightZ = -Math.sin(this.cameraYaw);

    const lookPeek = lookScan * 1.85;
    const desiredCamX = this.playerX - fwdX * 7.2 + rightX * lookPeek;
    const desiredCamY = 6.0 + this.playerY * 0.4;
    const desiredCamZ = this.playerZ - fwdZ * 7.2 + rightZ * lookPeek;

    const k = 1 - Math.exp(-9.0 * dt);
    this.camera.position.x = THREE.MathUtils.lerp(this.camera.position.x, desiredCamX, k);
    this.camera.position.y = THREE.MathUtils.lerp(this.camera.position.y, desiredCamY, k);
    this.camera.position.z = THREE.MathUtils.lerp(this.camera.position.z, desiredCamZ, k);

    const targetLookX = this.playerX + fwdX * 6.5 + rightX * lookPeek * 0.6;
    const targetLookZ = this.playerZ + fwdZ * 6.5 + rightZ * lookPeek * 0.6;
    this.lookAtX = THREE.MathUtils.lerp(this.lookAtX, targetLookX, k);
    this.lookAtZ = THREE.MathUtils.lerp(this.lookAtZ, targetLookZ, k);

    this.camera.lookAt(this.lookAtX, 1.45, this.lookAtZ);

    // Keep crisp sun shadow frustum centered around player on a 4m texel-aligned grid
    const snapX = Math.round(this.playerX / 4) * 4;
    const snapZ = Math.round(this.playerZ / 4) * 4;
    if (snapX !== this.lastShadowSnapX || snapZ !== this.lastShadowSnapZ) {
      this.lastShadowSnapX = snapX;
      this.lastShadowSnapZ = snapZ;
      this.sunLight.target.position.set(snapX, 0, snapZ);
      this.sunLight.position.set(snapX + 28, 46, snapZ + 32);
      this.sunLight.target.updateMatrixWorld();
    }

    if (this.shakeTrauma > 0) {
      this.shakeTrauma = Math.max(0, this.shakeTrauma - dt * 1.9);
      const shake = this.shakeTrauma * this.shakeTrauma;
      this.camera.rotation.z += (Math.random() - 0.5) * 0.08 * shake;
      this.camera.rotation.x += (Math.random() - 0.5) * 0.05 * shake;
    }
  }

  private buildMissions(): MissionStatus[] {
    const starsGot = this.stars.filter((s) => s.collected).length;
    const cpDone = this.checkpoints.filter((c) => c.resolved).length;
    const cwDone = this.crossedRoads.size;
    return [
      {
        id: 'm-stars',
        labelHe: 'אִסּוּף כּוֹכְבֵי זְהִירוּת',
        completed: starsGot >= this.stars.length,
        current: starsGot,
        target: this.stars.length,
      },
      {
        id: 'm-cross',
        labelHe: 'חֲצִיַּת מַעֲבָרִים בְּיָרֹק',
        completed: cwDone >= this.level.roads.length,
        current: cwDone,
        target: this.level.roads.length,
      },
      {
        id: 'm-signs',
        labelHe: 'הַחְלָטוֹת בְּתַמְרוּרִים',
        completed: cpDone >= this.checkpoints.length,
        current: cpDone,
        target: this.checkpoints.length,
      },
    ];
  }

  private emitHud(force: boolean): void {
    if (!force && this.gameState !== 'playing') return;

    const nearCw = findNearbyCrosswalk(this.playerX, this.playerZ, this.level.roads, 4.2);
    const nearLight = nearCw
      ? getTrafficLightPhase(
          this.elapsedSec,
          nearCw.lightCycleSec,
          nearCw.lightGreenRatio,
          nearCw.lightOffsetSec
        )
      : null;
    const nearParked = findNearbyParkedVehicle(
      this.playerX,
      this.playerZ,
      this.level.parkedVehicles
    );

    const currentQuest = this.getCurrentQuest();
    let activeQuest: ActiveQuestHud | null = null;
    if (currentQuest) {
      const targetX =
        this.questPhase === 'carrying' ? currentQuest.dropoffX : currentQuest.pickupX;
      const targetZ =
        this.questPhase === 'carrying' ? currentQuest.dropoffZ : currentQuest.pickupZ;
      activeQuest = {
        id: currentQuest.id,
        kind: currentQuest.kind,
        isEscort: currentQuest.isEscort,
        phase: this.questPhase,
        titleHe: currentQuest.titleHe,
        targetLabelHe:
          this.questPhase === 'carrying'
            ? currentQuest.dropoffLabelHe
            : currentQuest.pickupLabelHe,
        targetX,
        targetZ,
        distanceMeters: Math.round(Math.hypot(targetX - this.playerX, targetZ - this.playerZ)),
        bonusTimeLeft: Math.ceil(this.questBonusTimer),
      };
    }

    let contextAction: ContextActionKind = 'look';
    let patrolHud: PatrolHudState | null = null;
    if (this.activePatrol) {
      const st = this.patrolStations[this.activePatrol.stationIndex];
      if (st) {
        const patrolPhase =
          this.activePatrol.phase === 'escorting'
            ? 'crossing'
            : this.activePatrol.phase === 'ready_to_release'
              ? 'ready_release'
              : 'halting';
        patrolHud = {
          stationId: st.def.id,
          labelHe: st.def.labelHe,
          phase: patrolPhase,
          paddleRaised: patrolPhase !== 'ready_release',
          waitingCount: this.activePatrol.kids.filter((k) => k.progress < 1).length,
        };
        contextAction = this.activePatrol.phase === 'ready_to_release' ? 'patrol_release' : 'patrol_start';
      }
    } else if (this.findNearbyIdlePatrolIndex() >= 0) {
      contextAction = 'patrol_start';
    }

    let sportsHud: SportsHudState | null = null;
    if (this.sportsAim) {
      const sp = this.sportsStations[this.sportsAim.stationIndex];
      if (sp) {
        sportsHud = {
          stationId: sp.def.id,
          kind: sp.def.kind,
          labelHe: sp.def.labelHe,
          phase: 'charging',
          meterValue: Math.round(this.sportsAim.power),
          sweetMin: 58,
          sweetMax: 88,
          comboCount: this.sportsCombo,
        };
        contextAction = 'sports_shoot';
      }
    } else {
      const nearSportsIdx = this.findNearbySportsIndex();
      if (nearSportsIdx >= 0) {
        const sp = this.sportsStations[nearSportsIdx];
        sportsHud = {
          stationId: sp.def.id,
          kind: sp.def.kind,
          labelHe: sp.def.labelHe,
          phase: 'ready',
          meterValue: 0,
          sweetMin: 58,
          sweetMax: 88,
          comboCount: this.sportsCombo,
        };
        if (contextAction === 'look') {
          contextAction = 'sports_charge';
        }
      }
    }

    let neighborHud: NeighborPromptHud | null = null;
    if (this.escortingNeighborIndex !== null) {
      const nb = this.activeNeighbors[this.escortingNeighborIndex];
      if (nb) {
        neighborHud = {
          neighborId: nb.def.id,
          nameHe: nb.def.nameHe,
          textHe: `מְלַוִּים אֶת ${nb.def.nameHe} בִּבְטִיחוּת לַצַּד הַשֵּׁנִי`,
          phase: 'escorting',
          distanceMeters: Math.round(Math.hypot(nb.def.destX - this.playerX, nb.def.destZ - this.playerZ)),
        };
      }
    } else {
      const nearNbIdx = this.findNearbyWaitingNeighborIndex();
      if (nearNbIdx >= 0) {
        const nb = this.activeNeighbors[nearNbIdx];
        neighborHud = {
          neighborId: nb.def.id,
          nameHe: nb.def.nameHe,
          textHe: nb.def.requestHe,
          phase: 'waiting',
          distanceMeters: Math.round(Math.hypot(nb.def.destX - nb.def.waitX, nb.def.destZ - nb.def.waitZ)),
        };
        if (contextAction === 'look') {
          contextAction = 'neighbor_help';
        }
      }
    }

    const nearBikeStationObj =
      this.gameMode === 'open_world' ? this.findNearbyBikeStation() : null;
    if (this.gameMode === 'open_world' && contextAction === 'look') {
      if (this.rideMode !== 'none' && !this.hasHelmet) {
        contextAction = 'helmet_fasten';
      } else if (this.rideMode !== 'none' && nearCw) {
        contextAction = 'bike_dismount';
      } else if (this.rideMode === 'none' && nearBikeStationObj) {
        contextAction = 'bike_mount';
      }
    }

      const activeBusStops: ActiveBusStopHud[] = this.busStopsState.map((bs) => ({
        id: bs.def.id,
        labelHe: bs.def.labelHe,
        stopX: bs.def.stopX,
        stopZ: bs.def.stopZ,
        phase: bs.phase,
        isNearStop: Math.hypot(this.playerX - bs.def.waitX, this.playerZ - bs.def.waitZ) <= 7.5,
      }));

      this.callbacks.onHudUpdate({
      mode: this.gameMode,
      score: Math.round(this.score),
      bestScore: Math.round(this.bestScore),
      coins: this.coinsSnapshot,
      coinStreak: this.coinStreakSnapshot,
      crossingCombo: this.crossingCombo,
      comboMultiplier: getCrossingComboMultiplier(this.crossingCombo),
      magnetTimeLeft: Math.ceil(this.magnetTimer),
      boostKind: this.activeBoost?.kind ?? null,
      boostTimeLeft: this.activeBoost ? Math.ceil(this.activeBoost.timeLeft) : 0,
      lives: this.lives,
      maxLives: this.level.meta.maxLives,
      starsCollected: this.stars.filter((s) => s.collected).length,
      totalStars: this.stars.length,
      crossingsCompleted: this.crossedRoads.size,
      totalCrossings: this.level.roads.length,
      checkpointsCompleted: this.checkpoints.filter((c) => c.resolved).length,
      totalCheckpoints: this.checkpoints.length,
      lookChecksCompleted: this.lookedRoads.size,
      progressPct: computeRouteProgress(this.playerX, this.playerZ, this.level),
      nearCrosswalkId: nearCw ? nearCw.id : null,
      nearCrosswalkLight: nearLight,
      nearCrosswalkLooked: nearCw ? this.lookedRoads.has(nearCw.id) : false,
      canLookNow: Boolean(nearCw && !this.lookedRoads.has(nearCw.id)),
      nearParkedVehicleId: nearParked ? nearParked.id : null,
      canPeekParked: Boolean(nearParked && !this.peekedParkedIds.has(nearParked.id)),
      contextAction,
      patrolHud,
      sportsHud,
      neighborHud,
      patrolShiftsDone: this.patrolShiftsDone,
      sportsGoalsDone: this.sportsGoalsDone,
      neighborsHelpedDone: this.neighborsHelpedDone,
      safetyXp: this.safetyXpSnapshot,
      weatherMode: this.weatherMode,
      activeWeather: this.activeWeather,
      hasVest: this.hasVest,
      isRidingBike: this.isRidingBike,
      bikeCompleted: this.bikeCompleted,
      rideMode: this.rideMode,
      hasHelmet: this.hasHelmet,
      inBikeLane: this.rideMode !== 'none' && this.isInsideAnyBikeLane(),
      nearBikeStation: nearBikeStationObj
        ? {
            stationId: nearBikeStationObj.def.id,
            vehicleKind: nearBikeStationObj.def.vehicleKind,
            labelHe: nearBikeStationObj.def.labelHe,
          }
        : null,
      secretStarsFoundCount:
        this.gameMode === 'open_world'
          ? this.collectedSecretStarIds.size
          : this.secretStars.filter((s) => s.found).length,
      secretStarsTotal: this.secretStars.length,
      nearSecretStarDist: this.nearestSecretStarDist,
      activeCheckpoint: this.activeCheckpoint,
      banner: this.banner,
      missions: this.buildMissions(),
      dailyMissions: this.dailyMissionsSnapshot,
      wheelReady: this.wheelReadySnapshot,
      wheelSpunToday: this.wheelSpunTodaySnapshot,
      activeQuest,
      deliveriesCompleted: this.deliveriesCompleted,
      routeNameHe: this.level.routeNameHe,
      playerX: this.playerX,
      playerZ: this.playerZ,
      playerYaw: this.playerYaw,
      activeCoins: this.coinMeshes.filter((c) => !c.collected).map((c) => ({ x: c.x, z: c.z })),
      activeMagnets: this.magnetMeshes.filter((m) => !m.collected).map((m) => ({ x: m.x, z: m.z })),
      activeSecretStars: this.secretStars
        .filter((s) => !s.found)
        .map((s) => ({ x: s.def.x, z: s.def.z })),
      activeNeighbors: this.activeNeighbors
        .filter((n) => n.status === 'waiting')
        .map((n) => ({ x: n.x, z: n.z })),
      routePath: this.level.routeWaypoints ?? [],
      routeCheckpoints: this.checkpoints
        .filter((c) => !c.resolved)
        .map((c) => ({ x: c.def.x, z: c.def.z })),
      activeBusStops,
      goalPos: { x: this.level.goalX, z: this.level.goalZ },
      elapsedSec: Math.round(this.elapsedSec),
      outcome: this.outcome,
      defeatReasonHe: this.defeatReasonHe,
    });
  }

  public dispose(): void {
    this.disposed = true;
    soundEngine.setMusicPlaying(false);
    soundEngine.setRainAmbiance(false);
    if (this.isSoftwareGl) {
      window.clearTimeout(this.frameId);
    } else {
      cancelAnimationFrame(this.frameId);
    }
    this.resizeObserver.disconnect();
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onWindowBlur);
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
    this.renderer.domElement.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);

    for (const d of this.disposables) {
      d.dispose();
    }
    this.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.geometry?.dispose();
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        for (const m of mats) {
          m?.dispose();
        }
      }
    });
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode) {
      this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
    }
  }
}
