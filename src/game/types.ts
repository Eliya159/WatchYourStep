export type DifficultyId = 'easy' | 'medium' | 'hard';

export type GameMode = 'route' | 'open_world';

export type GameState = 'title' | 'playing' | 'paused' | 'gameover';

export type GameOutcome = 'victory' | 'defeat' | null;

export type LightPhase = 'green' | 'blinking' | 'red';

export type WeatherMode = 'dynamic' | 'sunny' | 'rain' | 'sunset';

export type ActiveWeather = 'sunny' | 'rain' | 'sunset';

export type AvatarId = 'nova' | 'ilai' | 'shoham';

export interface AvatarDef {
  id: AvatarId;
  nameHe: string;
  gender: 'boy' | 'girl';
  species?: 'human' | 'red_panda';
  hairStyle: 'short' | 'ponytail';
  skinHex: number;
  hairHex: number;
  eyeHex: number;
  shirtHex: number;
  collarHex: number;
  shortsHex: number;
  shoeHex: number;
  capHex: number;
  backpackHex: number;
  accentCss: string;
}

export type ShopCategory =
  | 'pet'
  | 'hat'
  | 'glasses'
  | 'shirt'
  | 'bottoms'
  | 'coat'
  | 'backpack'
  | 'shoes';

export interface AvatarItemVariant {
  nameHe?: string;
  descHe?: string;
  primaryHex?: number;
  secondaryHex?: number;
  badgeEmoji?: string;
  styleVariant?: string;
}

export interface ShopItemDef {
  id: string;
  category: ShopCategory;
  nameHe: string;
  descHe: string;
  price: number;
  primaryHex: number;
  secondaryHex: number;
  badgeEmoji: string;
  styleVariant?: string;
  exclusiveFor?: AvatarId;
  avatarVariants?: Partial<Record<AvatarId, AvatarItemVariant>>;
}

export interface EquippedAccessories {
  pet: string | null;
  hat: string | null;
  glasses: string | null;
  shirt: string | null;
  bottoms: string | null;
  coat: string | null;
  backpack: string | null;
  shoes: string | null;
}

export interface PlayerInventoryState {
  coins: number;
  ownedIds: string[];
  equipped: EquippedAccessories;
}

export type DailyMissionKind = 'crossings' | 'look' | 'coins';

export interface DailyMissionDef {
  id: string;
  kind: DailyMissionKind;
  labelHe: string;
  target: number;
  current: number;
  completed: boolean;
}

export interface DailyMissionsState {
  dateKey: string;
  missions: DailyMissionDef[];
  wheelSpunToday: boolean;
  lastPrizeLabelHe: string | null;
}

export interface WheelPrizeDef {
  id: string;
  labelHe: string;
  colorHex: string;
  textHex: string;
  coinsAward: number;
  unlockRandomItem?: boolean;
}

export type AchievementId =
  | 'ach-perfect-route'
  | 'ach-coin-streak-6'
  | 'ach-open-champion'
  | 'ach-look-master'
  | 'ach-explorer'
  | 'ach-collector'
  | 'ach-delivery-hero'
  | 'ach-combo-master'
  | 'ach-patrol-leader'
  | 'ach-sports-star'
  | 'ach-good-neighbor'
  | 'ach-rank-officer'
  | 'ach-safe-cyclist'
  | 'ach-star-seeker'
  | 'ach-star-master';

export type AchievementIconKind =
  | 'shield'
  | 'coins'
  | 'crown'
  | 'eyes'
  | 'compass'
  | 'bag'
  | 'package'
  | 'flame'
  | 'patrol'
  | 'trophy_ball'
  | 'heart'
  | 'medal'
  | 'bike'
  | 'star';

export interface AchievementDef {
  id: AchievementId;
  titleHe: string;
  descHe: string;
  target: number;
  trophyColorHex: string;
  iconKind: AchievementIconKind;
}

export interface AchievementStats {
  perfectRoutes: number;
  currentCoinStreak: number;
  bestCoinStreak: number;
  openSafeCrossings: number;
  totalLooks: number;
  visitedZones: string[];
  ownedItemsCount: number;
  deliveriesCompleted: number;
  bestCrossingCombo: number;
  patrolShiftsCompleted: number;
  sportsGoalsScored: number;
  neighborsHelped: number;
  safetyXp: number;
  safeBikeRides: number;
  crosswalkDismounts: number;
  secretStarsCount: number;
}

export interface AchievementProgressState {
  unlockedAt: Record<string, string>;
  stats: AchievementStats;
}

export interface AchievementToast {
  id: AchievementId;
  titleHe: string;
  descHe: string;
}

export type SafetyRankId =
  | 'rank-trainee'
  | 'rank-scout'
  | 'rank-commander'
  | 'rank-officer'
  | 'rank-champion';

export interface SafetyRankDef {
  id: SafetyRankId;
  titleHe: string;
  subtitleHe: string;
  minXp: number;
  accentHex: string;
  badgeIcon: string;
}

export interface NeighborhoodProgressionState {
  xp: number;
  patrolShiftsCompleted: number;
  sportsGoalsScored: number;
  neighborsHelped: number;
  bestOpenWorldScore: number;
  secretStarsFound: string[];
  safeBikeRides: number;
  safeDismounts: number;
}

export interface LeaderboardEntry {
  id: string;
  nameHe: string;
  rankTitleHe: string;
  rankAccentHex: string;
  totalPoints: number;
  patrolShifts: number;
  sportsGoals: number;
  neighborsHelped: number;
  isPlayer: boolean;
}

export type SignKind =
  | 'crosswalk'
  | 'stop'
  | 'school'
  | 'no_pedestrians'
  | 'bike_lane'
  | 'roundabout';

export type VehicleKind = 'sedan' | 'bus' | 'van' | 'scooter';

export type RoadOrientation = 'horizontal' | 'vertical';

export interface TrafficLaneConfig {
  id: string;
  offsetFromMin: number; // position along road depth (Z for horizontal, X for vertical)
  direction: 1 | -1; // +1 along +X (horizontal) or +Z (vertical)
  speed: number;
  vehicleCount: number;
  vehicleKind: VehicleKind;
  colors: number[];
}

export interface RoadZone {
  id: string;
  nameHe: string;
  orientation: RoadOrientation;
  crossMin: number;
  crossMax: number;
  cwMin: number;
  cwMax: number;
  hasTrafficLight: boolean;
  lightCycleSec: number;
  lightGreenRatio: number;
  lightOffsetSec: number;
  trafficLanes: TrafficLaneConfig[];
}

export interface RectZone {
  id: string;
  xMin: number;
  xMax: number;
  zMin: number;
  zMax: number;
}

export interface BikeLaneZone extends RectZone {
  entryX: number;
  entryZ: number;
  exitX: number;
  exitZ: number;
}

export interface RouteWaypoint {
  x: number;
  z: number;
}

export interface RoundaboutDef {
  id: string;
  centerX: number;
  centerZ: number;
  innerRadius: number;
  outerRadius: number;
  laneRadius: number;
  vehicleCount: number;
  speed: number;
  colors: number[];
}

export type BusStopPhase = 'away' | 'approaching' | 'boarding' | 'departing';

export interface BusStopDef {
  id: string;
  labelHe: string;
  stopX: number;
  stopZ: number;
  bayXMin: number;
  bayXMax: number;
  bayZMin: number;
  bayZMax: number;
  waitX: number;
  waitZ: number;
  roadOrientation: RoadOrientation;
  busDirection: 1 | -1;
  cycleSec: number;
  offsetSec: number;
}

export interface ActiveBusStopHud {
  id: string;
  labelHe: string;
  stopX: number;
  stopZ: number;
  phase: BusStopPhase;
  isNearStop: boolean;
}

export type RideVehicleKind = 'none' | 'bike' | 'scooter';

export interface BikeStationDef {
  id: string;
  x: number;
  z: number;
  vehicleKind: 'bike' | 'scooter';
  labelHe: string;
}

export type SecretStarZoneId =
  | 'park'
  | 'plaza'
  | 'school_central'
  | 'east_ave'
  | 'sports'
  | 'south_terminal';

export interface SecretStarDef {
  id: string;
  zoneId: SecretStarZoneId;
  x: number;
  z: number;
  titleHe: string;
  clueHe: string;
}

export interface StarPickupDef {
  id: string;
  x: number;
  z: number;
  labelHe: string;
}

export interface CoinPickupDef {
  id: string;
  x: number;
  z: number;
  value: number;
}

export interface MagnetPickupDef {
  id: string;
  x: number;
  z: number;
}

export type BoostKind = 'skateboard' | 'springs';

export interface BoostPadDef {
  id: string;
  kind: BoostKind;
  x: number;
  z: number;
  durationSec: number;
}

export interface OpenWorldPlazaDef {
  x: number;
  z: number;
  outerRadius: number;
  fountainRadius: number;
}

export interface DecorativeSignDef {
  x: number;
  z: number;
  rotationY: number;
  signKind: SignKind;
}

export interface DecisionChoice {
  textHe: string;
  isCorrect: boolean;
  feedbackHe: string;
  pointsDelta: number;
}

export interface SignCheckpointDef {
  id: string;
  x: number;
  z: number;
  rotationY?: number;
  signKind: SignKind;
  titleHe: string;
  questionHe: string;
  choices: DecisionChoice[];
  triggerRadius: number;
}

export interface GuideArrowDef {
  x: number;
  z: number;
  rotationY: number; // 0 = -Z, -PI/2 = +X
}

export interface DifficultyMeta {
  id: DifficultyId;
  labelHe: string;
  gradesHe: string;
  subtitleHe: string;
  accentHex: string;
  maxLives: number;
  playerSpeed: number;
}

export interface ParkedVehicleDef extends RectZone {
  vehicleKind: 'van' | 'bus';
  colorHex: number;
  rotationY: number;
  peekX: number;
  peekZ: number;
  peekRadius: number;
}

export interface CurbSegmentDef {
  x: number;
  z: number;
  width: number;
  depth: number;
}

export type DeliveryQuestKind = 'puppy' | 'book' | 'friend' | 'ball';

export interface DeliveryQuestDef {
  id: string;
  kind: DeliveryQuestKind;
  isEscort: boolean;
  titleHe: string;
  pickupLabelHe: string;
  dropoffLabelHe: string;
  pickupX: number;
  pickupZ: number;
  dropoffX: number;
  dropoffZ: number;
  bonusTimeSec: number;
  rewardCoins: number;
  rewardScore: number;
}

export interface ActiveQuestHud {
  id: string;
  kind: DeliveryQuestKind;
  isEscort: boolean;
  phase: 'available' | 'carrying';
  titleHe: string;
  targetLabelHe: string;
  targetX: number;
  targetZ: number;
  distanceMeters: number;
  bonusTimeLeft: number;
}

export interface PatrolStationDef {
  id: string;
  roadId: string;
  labelHe: string;
  x: number;
  z: number;
  pedWaitX: number;
  pedWaitZ: number;
  pedCrossEndX: number;
  pedCrossEndZ: number;
}

export type SportsStationKind = 'basketball' | 'soccer';

export interface SportsStationDef {
  id: string;
  kind: SportsStationKind;
  labelHe: string;
  x: number;
  z: number;
  targetX: number;
  targetY: number;
  targetZ: number;
}

export type NeighborGiftKind = 'coins' | 'magnet' | 'springs';

export interface NeighborDef {
  id: string;
  nameHe: string;
  requestHe: string;
  thanksHe: string;
  waitX: number;
  waitZ: number;
  destX: number;
  destZ: number;
  shirtHex: number;
  variantIndex: number;
  giftKind: NeighborGiftKind;
}

export type ContextActionKind =
  | 'patrol_start'
  | 'patrol_halt'
  | 'patrol_release'
  | 'sports_charge'
  | 'sports_shoot'
  | 'neighbor_help'
  | 'bike_mount'
  | 'bike_dismount'
  | 'helmet_fasten'
  | 'peek_parked'
  | 'look'
  | null;

export interface PatrolHudState {
  stationId: string;
  labelHe: string;
  phase: 'idle' | 'halting' | 'crossing' | 'ready_release';
  paddleRaised: boolean;
  waitingCount: number;
}

export interface SportsHudState {
  stationId: string;
  kind: SportsStationKind;
  labelHe: string;
  phase: 'ready' | 'charging' | 'flying';
  meterValue: number; // 0..100
  sweetMin: number;
  sweetMax: number;
  comboCount: number;
}

export interface NeighborPromptHud {
  neighborId: string;
  nameHe: string;
  textHe: string;
  phase: 'waiting' | 'escorting';
  distanceMeters: number;
}

export interface SafetyPosterDef {
  id: string;
  x: number;
  z: number;
  rotationY: number;
  titleHe: string;
  tipHe: string;
  accentCss: string;
  accentHex: number;
  iconKind: 'crosswalk' | 'peek' | 'helmet' | 'vest' | 'bus' | 'roundabout';
}

export interface AmbientWalkerDef {
  id: string;
  waypoints: RouteWaypoint[];
  shirtHex: number;
  variantIndex: number;
  speed: number;
}

export interface AmbientPetDef {
  id: string;
  kind: 'puppy' | 'cat';
  waypoints: RouteWaypoint[];
  speed: number;
}

export interface AmbientCyclistDef {
  id: string;
  vehicleKind: 'bike' | 'scooter';
  waypoints: RouteWaypoint[];
  shirtHex: number;
  helmetHex: number;
  speed: number;
}

export interface LevelPropSpot {
  x: number;
  z: number;
  rotationY?: number;
  accentHex?: number;
}

export interface LevelConfig {
  mode: GameMode;
  difficulty: DifficultyId;
  meta: DifficultyMeta;
  routeNameHe?: string;
  routeWaypoints?: RouteWaypoint[];
  spawnX: number;
  spawnZ: number;
  goalX: number;
  goalZ: number;
  goalRadius: number;
  sidewalks: RectZone[];
  walkableBounds: RectZone[];
  curbSegments?: CurbSegmentDef[];
  roads: RoadZone[];
  roundabouts?: RoundaboutDef[];
  busStops?: BusStopDef[];
  parkedVehicles: ParkedVehicleDef[];
  bikeLane: BikeLaneZone;
  openBikeLanes?: BikeLaneZone[];
  bikeStations?: BikeStationDef[];
  secretStars?: SecretStarDef[];
  vestPickup: { x: number; z: number };
  crossingGuardPos: { x: number; z: number; rotationY: number };
  patrolStations?: PatrolStationDef[];
  sportsStations?: SportsStationDef[];
  neighbors?: NeighborDef[];
  stars: StarPickupDef[];
  coins: CoinPickupDef[];
  magnets?: MagnetPickupDef[];
  boostPads?: BoostPadDef[];
  plaza?: OpenWorldPlazaDef;
  parkZones?: RectZone[];
  includeLibraryLandmarks?: boolean;
  includeSportsLandmarks?: boolean;
  includeMarketLandmarks?: boolean;
  extraPlaygrounds?: Array<{ x: number; z: number; rotationY?: number }>;
  benches?: LevelPropSpot[];
  flowerBeds?: LevelPropSpot[];
  extraTrees?: LevelPropSpot[];
  extraLamps?: LevelPropSpot[];
  safetyPosters?: SafetyPosterDef[];
  ambientWalkers?: AmbientWalkerDef[];
  ambientPets?: AmbientPetDef[];
  ambientCyclists?: AmbientCyclistDef[];
  decorativeSigns?: DecorativeSignDef[];
  deliveryQuests?: DeliveryQuestDef[];
  checkpoints: SignCheckpointDef[];
  obstacles: RectZone[];
  guideArrows: GuideArrowDef[];
}

export interface MissionStatus {
  id: string;
  labelHe: string;
  completed: boolean;
  current: number;
  target: number;
}

export interface FeedbackBanner {
  id: number;
  textHe: string;
  tone: 'good' | 'warn' | 'danger' | 'info';
}

export interface MinimapEntity {
  x: number;
  z: number;
}

export interface HudSnapshot {
  mode: GameMode;
  routeNameHe?: string;
  score: number;
  bestScore: number;
  coins: number;
  coinStreak: number;
  crossingCombo: number;
  comboMultiplier: number;
  magnetTimeLeft: number;
  boostKind: BoostKind | null;
  boostTimeLeft: number;
  lives: number;
  maxLives: number;
  starsCollected: number;
  totalStars: number;
  crossingsCompleted: number;
  totalCrossings: number;
  checkpointsCompleted: number;
  totalCheckpoints: number;
  lookChecksCompleted: number;
  progressPct: number;
  nearCrosswalkId: string | null;
  nearCrosswalkLight: LightPhase | null;
  nearCrosswalkLooked: boolean;
  canLookNow: boolean;
  nearParkedVehicleId: string | null;
  canPeekParked: boolean;
  contextAction: ContextActionKind;
  patrolHud: PatrolHudState | null;
  sportsHud: SportsHudState | null;
  neighborHud: NeighborPromptHud | null;
  patrolShiftsDone: number;
  sportsGoalsDone: number;
  neighborsHelpedDone: number;
  safetyXp: number;
  weatherMode: WeatherMode;
  activeWeather: ActiveWeather;
  hasVest: boolean;
  isRidingBike: boolean;
  bikeCompleted: boolean;
  rideMode: RideVehicleKind;
  hasHelmet: boolean;
  inBikeLane: boolean;
  nearBikeStation: { stationId: string; vehicleKind: 'bike' | 'scooter'; labelHe: string } | null;
  secretStarsFoundCount: number;
  secretStarsTotal: number;
  nearSecretStarDist: number | null;
  activeCheckpoint: SignCheckpointDef | null;
  activeQuest: ActiveQuestHud | null;
  deliveriesCompleted: number;
  banner: FeedbackBanner | null;
  missions: MissionStatus[];
  dailyMissions: DailyMissionDef[];
  wheelReady: boolean;
  wheelSpunToday: boolean;
  playerX: number;
  playerZ: number;
  playerYaw: number;
  activeCoins: MinimapEntity[];
  activeMagnets: MinimapEntity[];
  activeSecretStars: MinimapEntity[];
  activeNeighbors: MinimapEntity[];
  routePath: RouteWaypoint[];
  routeCheckpoints: MinimapEntity[];
  activeBusStops: ActiveBusStopHud[];
  goalPos: MinimapEntity | null;
  elapsedSec: number;
  outcome: GameOutcome;
  defeatReasonHe: string | null;
}
