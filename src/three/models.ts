import * as THREE from 'three';
import {
  getShopItem,
  isItemAvailableForAvatar,
  resolveShopItemForAvatar,
} from '../game/shop';
import {
  AvatarDef,
  BoostKind,
  DeliveryQuestKind,
  EquippedAccessories,
  LightPhase,
  RideVehicleKind,
  SignKind,
  VehicleKind,
} from '../game/types';

function createContactShadow(radius: number, opacity = 0.4): THREE.Mesh {
  const geo = new THREE.CircleGeometry(radius, 24);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({
    color: 0x0f172a,
    transparent: true,
    opacity,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = 0.015;
  mesh.renderOrder = 1;
  return mesh;
}

export interface KidRig {
  group: THREE.Group;
  bodyRoot: THREE.Group;
  upperBodyGroup: THREE.Group;
  backpackGroup: THREE.Group;
  headGroup: THREE.Group;
  ponytailGroup: THREE.Group;
  redPandaTailGroup: THREE.Group;
  redPandaLeftEar: THREE.Group;
  redPandaRightEar: THREE.Group;
  leftArm: THREE.Group;
  leftElbow: THREE.Group;
  rightArm: THREE.Group;
  rightElbow: THREE.Group;
  leftLeg: THREE.Group;
  leftKnee: THREE.Group;
  rightLeg: THREE.Group;
  rightKnee: THREE.Group;
  shadow: THREE.Mesh;
  vestGroup: THREE.Group;
  bikeHelmet: THREE.Mesh;
  scooterGroup: THREE.Group;
  scooterWheels: THREE.Mesh[];
  bicycleGroup: THREE.Group;
  bicycleWheels: THREE.Mesh[];
  skateboardGroup: THREE.Group;
  skateboardWheels: THREE.Mesh[];
  springShoesGroups: THREE.Group[];
  patrolPaddleGroup: THREE.Group;
  applyAvatar: (avatar: AvatarDef) => void;
  applyEquipment: (equipped: EquippedAccessories) => void;
  setHelmetOverride: (active: boolean) => void;
  setHelmetEquipped: (active: boolean) => void;
  setRideVehicle: (kind: RideVehicleKind) => void;
  setActiveBoost: (kind: BoostKind | null) => void;
  setPatrolDuty: (active: boolean, paddleRaised: boolean) => void;
  updateBlink: (dt: number) => void;
}

export function createCartoonKid(
  initialAvatar: AvatarDef,
  fabricBumpMap?: THREE.Texture,
  stopTex?: THREE.Texture
): KidRig {
  const group = new THREE.Group();
  const bodyRoot = new THREE.Group();
  group.add(bodyRoot);

  const shadow = createContactShadow(0.46, 0.3);
  group.add(shadow);

  let currentAvatar = initialAvatar;
  let currentEquipped: EquippedAccessories = {
    pet: null,
    hat: null,
    glasses: null,
    shirt: null,
    bottoms: null,
    coat: null,
    backpack: null,
    shoes: null,
  };
  let helmetOverride = false;
  let helmetEquipped = false;
  let activeBoostKind: BoostKind | null = null;

  const skinMat = new THREE.MeshPhysicalMaterial({
    color: initialAvatar.skinHex,
    roughness: 0.56,
    metalness: 0.0,
    sheen: 0.16,
    sheenRoughness: 0.72,
    sheenColor: new THREE.Color(0xffcbb8),
  });
  const cheekMat = new THREE.MeshStandardMaterial({
    color: 0xfb7185,
    roughness: 0.74,
    transparent: true,
    opacity: 0.32,
  });
  const hairMat = new THREE.MeshPhysicalMaterial({
    color: initialAvatar.hairHex,
    roughness: 0.62,
    sheen: 0.35,
    sheenRoughness: 0.55,
    sheenColor: new THREE.Color(0xfef3c7),
  });
  const scleraMat = new THREE.MeshPhysicalMaterial({
    color: 0xfafaf9,
    roughness: 0.1,
    metalness: 0.0,
    clearcoat: 0.9,
    clearcoatRoughness: 0.08,
  });
  const irisMat = new THREE.MeshStandardMaterial({ color: initialAvatar.eyeHex, roughness: 0.2 });
  const pupilMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.1 });
  const catchlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const mouthMat = new THREE.MeshStandardMaterial({ color: 0xbe123c, roughness: 0.48 });
  const lashMat = new THREE.MeshStandardMaterial({ color: 0x1e1b18, roughness: 0.65 });

  const shirtMat = new THREE.MeshPhysicalMaterial({
    color: initialAvatar.shirtHex,
    roughness: 0.74,
    sheen: 0.55,
    sheenRoughness: 0.68,
    sheenColor: new THREE.Color(0xffffff),
    bumpMap: fabricBumpMap ?? null,
    bumpScale: 0.012,
  });
  const collarMat = new THREE.MeshPhysicalMaterial({
    color: initialAvatar.collarHex,
    roughness: 0.62,
    sheen: 0.45,
    sheenRoughness: 0.6,
    bumpMap: fabricBumpMap ?? null,
    bumpScale: 0.01,
  });
  const shortsMat = new THREE.MeshPhysicalMaterial({
    color: initialAvatar.shortsHex,
    roughness: 0.82,
    sheen: 0.4,
    sheenRoughness: 0.72,
    bumpMap: fabricBumpMap ?? null,
    bumpScale: 0.014,
  });
  const shortsTrimMat = new THREE.MeshPhysicalMaterial({
    color: initialAvatar.collarHex,
    roughness: 0.66,
    sheen: 0.35,
    bumpMap: fabricBumpMap ?? null,
    bumpScale: 0.01,
  });
  const beltMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.42, metalness: 0.08 });
  const buckleMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.22, metalness: 0.82 });
  const shoeMat = new THREE.MeshPhysicalMaterial({
    color: initialAvatar.shoeHex,
    roughness: 0.42,
    clearcoat: 0.38,
    clearcoatRoughness: 0.25,
  });
  const soleMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.62 });
  const packMat = new THREE.MeshPhysicalMaterial({
    color: initialAvatar.backpackHex,
    roughness: 0.68,
    sheen: 0.45,
    sheenRoughness: 0.65,
    bumpMap: fabricBumpMap ?? null,
    bumpScale: 0.012,
  });
  const packTrimMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.38, metalness: 0.2 });
  const capMat = new THREE.MeshPhysicalMaterial({
    color: initialAvatar.capHex,
    roughness: 0.56,
    sheen: 0.42,
    bumpMap: fabricBumpMap ?? null,
    bumpScale: 0.01,
  });
  const coatMat = new THREE.MeshPhysicalMaterial({
    color: 0xfacc15,
    roughness: 0.44,
    clearcoat: 0.35,
    clearcoatRoughness: 0.3,
    bumpMap: fabricBumpMap ?? null,
    bumpScale: 0.008,
  });
  const coatTrimMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.42 });

  // Red Panda (Nova) Fur & Detail Materials
  const rpOrangeMat = new THREE.MeshPhysicalMaterial({
    color: 0xd9581b,
    roughness: 0.78,
    sheen: 0.45,
    sheenRoughness: 0.65,
    sheenColor: new THREE.Color(0xfb923c),
  });
  const rpDarkBrownMat = new THREE.MeshPhysicalMaterial({
    color: 0x4d2213,
    roughness: 0.76,
    sheen: 0.35,
    sheenRoughness: 0.7,
    sheenColor: new THREE.Color(0x7c2d12),
  });
  const rpCreamMat = new THREE.MeshPhysicalMaterial({
    color: 0xf8eedc,
    roughness: 0.74,
    sheen: 0.4,
    sheenRoughness: 0.65,
    sheenColor: new THREE.Color(0xffffff),
  });
  const rpNoseMat = new THREE.MeshPhysicalMaterial({
    color: 0x1c100b,
    roughness: 0.2,
    clearcoat: 0.7,
    clearcoatRoughness: 0.15,
  });
  const rpLanyardMat = new THREE.MeshStandardMaterial({ color: 0x4b8ab8, roughness: 0.55 });
  const rpClipMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.22, metalness: 0.78 });

  // Articulated Sculpted Legs: Contoured LatheGeometry thigh & calf + soft knee + multi-part sneaker
  const thighGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.088, -0.28),
      new THREE.Vector2(0.096, -0.19),
      new THREE.Vector2(0.112, -0.09),
      new THREE.Vector2(0.122, 0.0),
    ],
    18
  );
  const kneeCapGeo = new THREE.SphereGeometry(0.088, 14, 14);
  const shinGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.068, -0.22),
      new THREE.Vector2(0.075, -0.15),
      new THREE.Vector2(0.09, -0.07),
      new THREE.Vector2(0.085, 0.0),
    ],
    18
  );
  const pantShinGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.084, -0.22),
      new THREE.Vector2(0.09, -0.14),
      new THREE.Vector2(0.102, -0.06),
      new THREE.Vector2(0.096, 0.0),
    ],
    18
  );
  const sockGeo = new THREE.CylinderGeometry(0.078, 0.075, 0.065, 16);
  const bootCuffMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.58 });
  const turboStripeMat = new THREE.MeshStandardMaterial({
    color: 0x06b6d4,
    emissive: 0x22d3ee,
    emissiveIntensity: 0.75,
    roughness: 0.2,
  });
  const wingShoeMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.22,
    roughness: 0.25,
  });
  const springCoilMat = new THREE.MeshStandardMaterial({
    color: 0xa3e635,
    emissive: 0x65a30d,
    emissiveIntensity: 0.55,
    roughness: 0.22,
    metalness: 0.65,
  });
  const springPadMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xd97706,
    emissiveIntensity: 0.45,
    roughness: 0.3,
  });

  const bootCuffs: THREE.Mesh[] = [];
  const turboStripes: THREE.Mesh[] = [];
  const pantShins: THREE.Mesh[] = [];
  const cargoPockets: THREE.Mesh[] = [];
  const wingShoeMeshes: THREE.Mesh[] = [];
  const springShoesGroups: THREE.Group[] = [];
  const humanShoeParts: THREE.Object3D[] = [];
  const rpFootPawGroups: THREE.Group[] = [];

  const buildLeg = (sideX: number) => {
    const leg = new THREE.Group();
    leg.position.set(sideX, 0.62, 0);

    const shortsLeg = new THREE.Mesh(thighGeo, shortsMat);
    shortsLeg.castShadow = true;

    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.092, 0.015, 8, 18), shortsTrimMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.y = -0.265;

    const cargoPocket = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.12, 0.11), shortsTrimMat);
    cargoPocket.position.set(sideX < 0 ? -0.115 : 0.115, -0.15, 0);
    cargoPocket.visible = false;
    cargoPockets.push(cargoPocket);

    const knee = new THREE.Group();
    knee.position.set(0, -0.28, 0);

    const kneeCap = new THREE.Mesh(kneeCapGeo, skinMat);
    kneeCap.position.set(0, 0, -0.012);

    const shin = new THREE.Mesh(shinGeo, skinMat);
    shin.castShadow = true;

    const pantShin = new THREE.Mesh(pantShinGeo, shortsMat);
    pantShin.castShadow = true;
    pantShin.visible = false;
    pantShins.push(pantShin);

    const sock = new THREE.Mesh(sockGeo, soleMat);
    sock.position.y = -0.21;

    const bootCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.088, 0.14, 14), bootCuffMat);
    bootCuff.position.y = -0.17;
    bootCuff.visible = false;
    bootCuffs.push(bootCuff);

    // Sculpted animated-film sneaker: rounded midsole + heel cup + curved upper + toe cap + tongue + laces
    const sole = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.14, 6, 12), soleMat);
    sole.rotation.x = Math.PI / 2;
    sole.scale.set(1.06, 1.0, 0.36);
    sole.position.set(0, -0.305, -0.045);
    sole.castShadow = true;

    const shoeUpper = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.12, 6, 12), shoeMat);
    shoeUpper.rotation.x = Math.PI / 2;
    shoeUpper.scale.set(1.02, 1.0, 0.62);
    shoeUpper.position.set(0, -0.252, -0.025);
    shoeUpper.castShadow = true;

    const heelCup = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.094, 0.1, 14), soleMat);
    heelCup.position.set(0, -0.242, 0.068);

    const toeCap = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 12), soleMat);
    toeCap.scale.set(0.98, 0.52, 1.08);
    toeCap.position.set(0, -0.264, -0.148);

    const laces = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.024, 0.11), soleMat);
    laces.position.set(0, -0.198, -0.08);
    laces.rotation.x = 0.25;

    const tStripe = new THREE.Mesh(new THREE.BoxGeometry(0.215, 0.025, 0.26), turboStripeMat);
    tStripe.position.set(0, -0.27, -0.04);
    tStripe.visible = false;
    turboStripes.push(tStripe);

    const wingFin = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.11, 0.16), wingShoeMat);
    wingFin.position.set(sideX < 0 ? -0.115 : 0.115, -0.21, 0.06);
    wingFin.rotation.x = -0.35;
    wingFin.rotation.z = sideX < 0 ? 0.28 : -0.28;
    wingFin.visible = false;
    wingShoeMeshes.push(wingFin);

    const springCoilGroup = new THREE.Group();
    springCoilGroup.position.set(0, -0.355, -0.045);
    springCoilGroup.visible = false;
    for (let si = 0; si < 3; si++) {
      const coil = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.016, 8, 16), springCoilMat);
      coil.rotation.x = Math.PI / 2;
      coil.position.y = -si * 0.036;
      springCoilGroup.add(coil);
    }
    const springSolePad = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.03, 14), springPadMat);
    springSolePad.position.y = -0.115;
    springCoilGroup.add(springSolePad);
    springShoesGroups.push(springCoilGroup);

    humanShoeParts.push(sock, sole, shoeUpper, toeCap, laces);

    // Red Panda Dark-Brown Paw Foot (flush at y = 0)
    const rpFootPaw = new THREE.Group();
    rpFootPaw.visible = false;
    const pawAnkle = new THREE.Mesh(new THREE.SphereGeometry(0.088, 14, 12), rpDarkBrownMat);
    pawAnkle.position.set(0, -0.242, 0.015);
    pawAnkle.castShadow = true;
    const pawFootMain = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.125, 6, 12), rpDarkBrownMat);
    pawFootMain.rotation.x = Math.PI / 2;
    pawFootMain.scale.set(1.06, 1.0, 0.52);
    pawFootMain.position.set(0, -0.285, -0.048);
    pawFootMain.castShadow = true;
    rpFootPaw.add(pawAnkle, pawFootMain);
    for (const tx of [-0.052, 0, 0.052]) {
      const toe = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), rpDarkBrownMat);
      toe.scale.set(0.85, 0.72, 1.15);
      toe.position.set(tx, -0.304, -0.155 + Math.abs(tx) * 0.22);
      rpFootPaw.add(toe);
    }
    rpFootPawGroups.push(rpFootPaw);

    knee.add(
      kneeCap,
      shin,
      pantShin,
      sock,
      bootCuff,
      sole,
      shoeUpper,
      toeCap,
      laces,
      tStripe,
      wingFin,
      springCoilGroup,
      rpFootPaw
    );
    leg.add(shortsLeg, cuff, cargoPocket, knee);
    bodyRoot.add(leg);
    return { leg, knee };
  };

  const { leg: leftLeg, knee: leftKnee } = buildLeg(-0.155);
  const { leg: rightLeg, knee: rightKnee } = buildLeg(0.155);

  // Pelvis / Shorts Waistband connecting legs cleanly + Optional Pleated Skirt
  const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.255, 0.245, 0.16, 18), shortsMat);
  pelvis.position.set(0, 0.62, 0);
  pelvis.castShadow = true;
  bodyRoot.add(pelvis);

  const skirtGroup = new THREE.Group();
  skirtGroup.position.set(0, 0.52, 0);
  skirtGroup.visible = false;
  const skirtBody = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.355, 0.28, 18), shortsMat);
  skirtBody.castShadow = true;
  const skirtHem = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.022, 8, 22), shortsTrimMat);
  skirtHem.rotation.x = Math.PI / 2;
  skirtHem.position.y = -0.13;
  skirtGroup.add(skirtBody, skirtHem);
  bodyRoot.add(skirtGroup);

  // Upper Body Group (waist pivot at y = 0.62)
  const upperBodyGroup = new THREE.Group();
  upperBodyGroup.position.set(0, 0.62, 0);
  bodyRoot.add(upperBodyGroup);

  // Belt & Buckle (Human avatars)
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.262, 0.262, 0.06, 18), beltMat);
  belt.position.y = 0.04;
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.07, 0.04), buckleMat);
  buckle.position.set(0, 0.04, -0.255);
  upperBodyGroup.add(belt, buckle);

  // Contoured Torso Jacket / Shirt (organic LatheGeometry waist -> chest -> shoulder slope)
  const torsoGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.232, 0.02),
      new THREE.Vector2(0.222, 0.16),
      new THREE.Vector2(0.242, 0.32),
      new THREE.Vector2(0.278, 0.5),
      new THREE.Vector2(0.254, 0.64),
      new THREE.Vector2(0.145, 0.7),
    ],
    24
  );
  const torso = new THREE.Mesh(torsoGeo, shirtMat);
  torso.castShadow = true;
  upperBodyGroup.add(torso);

  // Sporty Hoodie Collar + Sleek Zipper + Welt Pockets
  const hoodCollar = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.05, 10, 20), collarMat);
  hoodCollar.rotation.x = Math.PI / 2 + 0.15;
  hoodCollar.position.set(0, 0.67, 0.02);
  const zipper = new THREE.Mesh(
    new THREE.BoxGeometry(0.018, 0.56, 0.02),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.28, metalness: 0.72 })
  );
  zipper.position.set(0, 0.37, -0.258);
  upperBodyGroup.add(hoodCollar, zipper);

  const humanTorsoDetails: THREE.Object3D[] = [belt, buckle, zipper];
  for (const px of [-0.145, 0.145]) {
    const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.045, 0.02), collarMat);
    pocket.position.set(px, 0.18, -0.244);
    pocket.rotation.z = px < 0 ? 0.14 : -0.14;
    upperBodyGroup.add(pocket);
    humanTorsoDetails.push(pocket);
  }

  // Red Panda (Nova) Hoodie Folded Hood, Kangaroo Pouch, Chest Lanyard + Whistle Clip & Striped Tail
  const rpHoodieExtrasGroup = new THREE.Group();
  rpHoodieExtrasGroup.visible = false;
  const rpNeckFur = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.155, 0.22, 16), rpOrangeMat);
  rpNeckFur.position.set(0, 0.77, 0);
  const rpFoldedHood = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 14), shirtMat);
  rpFoldedHood.scale.set(1.16, 0.56, 0.85);
  rpFoldedHood.position.set(0, 0.67, 0.15);
  const rpHoodRim = new THREE.Mesh(new THREE.TorusGeometry(0.215, 0.055, 10, 20), collarMat);
  rpHoodRim.rotation.x = Math.PI / 2 + 0.22;
  rpHoodRim.position.set(0, 0.68, 0.04);
  const rpKangarooPocket = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.18, 0.07), collarMat);
  rpKangarooPocket.position.set(0, 0.16, -0.235);
  const rpKangarooRim = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.024, 0.085), shirtMat);
  rpKangarooRim.position.set(0, 0.24, -0.232);
  for (const lx of [-1, 1]) {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.34, 8), rpLanyardMat);
    cord.position.set(lx * 0.07, 0.51, -0.268);
    cord.rotation.z = lx * 0.38;
    cord.rotation.x = 0.2;
    rpHoodieExtrasGroup.add(cord);
  }
  const rpWhistleClip = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.05, 6, 8), rpClipMat);
  rpWhistleClip.position.set(0, 0.365, -0.292);
  rpHoodieExtrasGroup.add(rpFoldedHood, rpHoodRim, rpKangarooPocket, rpKangarooRim, rpWhistleClip);
  upperBodyGroup.add(rpNeckFur, rpHoodieExtrasGroup);

  // Fluffy Striped Red Panda Tail attached to bodyRoot
  const redPandaTailGroup = new THREE.Group();
  redPandaTailGroup.position.set(0, 0.48, 0.23);
  redPandaTailGroup.visible = false;
  const tailStripeSpecs: Array<[number, number, number, number, number, boolean]> = [
    [0.0, -0.02, 0.07, 0.125, 0.15, false],
    [0.02, -0.05, 0.19, 0.145, 0.16, true],
    [0.05, -0.06, 0.31, 0.158, 0.16, false],
    [0.07, -0.04, 0.44, 0.162, 0.16, true],
    [0.08, 0.0, 0.56, 0.155, 0.15, false],
    [0.07, 0.05, 0.68, 0.142, 0.14, true],
    [0.05, 0.11, 0.78, 0.118, 0.12, true],
  ];
  for (const [tx, ty, tz, rx, ry, isDark] of tailStripeSpecs) {
    const seg = new THREE.Mesh(
      new THREE.SphereGeometry(rx, 16, 14),
      isDark ? rpDarkBrownMat : rpOrangeMat
    );
    seg.scale.set(1.0, ry / rx, 1.15);
    seg.position.set(tx, ty, tz);
    seg.castShadow = true;
    redPandaTailGroup.add(seg);
  }
  bodyRoot.add(redPandaTailGroup);

  // Shop Shirt Extras: Star Chest Emblem, Varsity Stripes, Rainbow Bands & Hero Capelet
  const starEmblem = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.11, 0),
    buckleMat
  );
  starEmblem.scale.set(1, 1, 0.35);
  starEmblem.position.set(0, 0.45, -0.285);
  starEmblem.visible = false;
  upperBodyGroup.add(starEmblem);

  const varsityStripeGroup = new THREE.Group();
  varsityStripeGroup.visible = false;
  const vBand1 = new THREE.Mesh(new THREE.CylinderGeometry(0.268, 0.262, 0.055, 18), collarMat);
  vBand1.position.y = 0.53;
  const vBand2 = new THREE.Mesh(new THREE.CylinderGeometry(0.252, 0.248, 0.045, 18), collarMat);
  vBand2.position.y = 0.12;
  varsityStripeGroup.add(vBand1, vBand2);
  upperBodyGroup.add(varsityStripeGroup);

  const rainbowBandGroup = new THREE.Group();
  rainbowBandGroup.visible = false;
  const rbColors = [0xf43f5e, 0xfbbf24, 0x34d399, 0x38bdf8];
  rbColors.forEach((hex, idx) => {
    const rb = new THREE.Mesh(
      new THREE.CylinderGeometry(0.273 - idx * 0.005, 0.268 - idx * 0.005, 0.06, 18),
      new THREE.MeshStandardMaterial({ color: hex, roughness: 0.5 })
    );
    rb.position.y = 0.52 - idx * 0.095;
    rainbowBandGroup.add(rb);
  });
  upperBodyGroup.add(rainbowBandGroup);

  const heroCape = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 0.64, 0.04),
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.55 })
  );
  heroCape.position.set(0, 0.34, 0.36);
  heroCape.rotation.x = 0.14;
  heroCape.visible = false;
  upperBodyGroup.add(heroCape);

  // Coat / Outerwear Layer ('coat-rain', 'coat-puffer') matching contoured silhouette
  const coatGroup = new THREE.Group();
  coatGroup.visible = false;
  const coatGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.266, 0.0),
      new THREE.Vector2(0.256, 0.16),
      new THREE.Vector2(0.274, 0.34),
      new THREE.Vector2(0.302, 0.51),
      new THREE.Vector2(0.276, 0.65),
      new THREE.Vector2(0.172, 0.71),
    ],
    24
  );
  const coatShell = new THREE.Mesh(coatGeo, coatMat);
  coatShell.castShadow = true;
  const coatCollar = new THREE.Mesh(new THREE.TorusGeometry(0.195, 0.055, 10, 20), coatTrimMat);
  coatCollar.rotation.x = Math.PI / 2 + 0.14;
  coatCollar.position.set(0, 0.68, 0.02);
  const coatPlacket = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.62, 0.03), coatTrimMat);
  coatPlacket.position.set(0, 0.35, -0.28);
  const rainHoodFold = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.16), coatTrimMat);
  rainHoodFold.position.set(0, 0.64, 0.22);
  rainHoodFold.visible = false;
  const pufferBandsGroup = new THREE.Group();
  pufferBandsGroup.visible = false;
  for (const py of [0.18, 0.34, 0.5]) {
    const pRing = new THREE.Mesh(new THREE.TorusGeometry(0.282, 0.024, 8, 20), coatTrimMat);
    pRing.rotation.x = Math.PI / 2;
    pRing.position.y = py;
    pufferBandsGroup.add(pRing);
  }
  coatGroup.add(coatShell, coatCollar, coatPlacket, rainHoodFold, pufferBandsGroup);
  upperBodyGroup.add(coatGroup);

  // Neck connecting Torso -> Head (hidden on Red Panda where orange fur collar connects cleanly)
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.125, 0.22, 16), skinMat);
  neck.position.set(0, 0.77, 0);
  neck.castShadow = true;
  upperBodyGroup.add(neck);
  humanTorsoDetails.push(neck);

  // High-visibility Reflective Vest + Flashlight attachment (toggled on pickup — sits cleanly outside coats!)
  const vestGroup = new THREE.Group();
  vestGroup.visible = false;
  const vestBodyMat = new THREE.MeshStandardMaterial({
    color: 0xd9f99d,
    emissive: 0xa3e635,
    emissiveIntensity: 0.75,
    roughness: 0.35,
  });
  const vestReflectMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xfef08a,
    emissiveIntensity: 1.0,
    roughness: 0.2,
  });
  const vestShell = new THREE.Mesh(new THREE.CylinderGeometry(0.322, 0.3, 0.56, 16), vestBodyMat);
  vestShell.position.y = 0.36;
  const vestBand1 = new THREE.Mesh(new THREE.CylinderGeometry(0.329, 0.329, 0.08, 16), vestReflectMat);
  vestBand1.position.y = 0.24;
  const vestBand2 = new THREE.Mesh(new THREE.CylinderGeometry(0.329, 0.329, 0.08, 16), vestReflectMat);
  vestBand2.position.y = 0.48;
  const torch = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.04, 0.22, 10),
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xfacc15,
      emissiveIntensity: 1.4,
    })
  );
  torch.rotation.x = Math.PI / 2;
  torch.position.set(0.38, 0.3, -0.25);
  vestGroup.add(vestShell, vestBand1, vestBand2, torch);
  upperBodyGroup.add(vestGroup);

  // Backpack Group + Shoulder Straps + Shop Backpack Editions
  const backpackGroup = new THREE.Group();
  backpackGroup.position.set(0, 0.36, 0.29);
  const backpack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.5, 0.24), packMat);
  backpack.castShadow = true;
  const packTopPocket = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.2, 0.08), packMat);
  packTopPocket.position.set(0, -0.1, 0.13);
  const packReflector = new THREE.Mesh(
    new THREE.BoxGeometry(0.26, 0.06, 0.04),
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xfacc15,
      emissiveIntensity: 0.55,
      roughness: 0.3,
    })
  );
  packReflector.position.set(0, 0.08, 0.13);

  const packStarBadge = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), packTrimMat);
  packStarBadge.scale.set(1, 1, 0.4);
  packStarBadge.position.set(0, -0.02, 0.17);
  packStarBadge.visible = false;

  const wingPackGroup = new THREE.Group();
  wingPackGroup.visible = false;
  const butterflyMat = new THREE.MeshStandardMaterial({
    color: 0xe879f9,
    emissive: 0xc026d3,
    emissiveIntensity: 0.25,
    transparent: true,
    opacity: 0.85,
    roughness: 0.22,
  });
  for (const sx of [-1, 1]) {
    const upperW = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.32, 0.04), butterflyMat);
    upperW.position.set(sx * 0.34, 0.14, 0.14);
    upperW.rotation.z = sx * 0.26;
    upperW.rotation.y = -sx * 0.32;
    const lowerW = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.04), packTrimMat);
    lowerW.position.set(sx * 0.28, -0.12, 0.14);
    lowerW.rotation.z = -sx * 0.2;
    lowerW.rotation.y = -sx * 0.32;
    wingPackGroup.add(upperW, lowerW);
  }

  const rocketPackGroup = new THREE.Group();
  rocketPackGroup.visible = false;
  const rocketFlameMat = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    emissive: 0xfacc15,
    emissiveIntensity: 1.1,
    roughness: 0.25,
  });
  for (const rx of [-0.14, 0.14]) {
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.48, 12), packMat);
    tube.position.set(rx, 0.04, 0.13);
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.14, 12), packTrimMat);
    nose.position.set(rx, 0.35, 0.13);
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.16, 10), rocketFlameMat);
    flame.rotation.x = Math.PI;
    flame.position.set(rx, -0.27, 0.13);
    rocketPackGroup.add(tube, nose, flame);
  }

  const rpBackpackExtras = new THREE.Group();
  rpBackpackExtras.visible = false;
  for (const sx of [-0.18, 0.18]) {
    const strap = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.036, 8, 16, Math.PI * 0.95), packMat);
    strap.rotation.y = Math.PI / 2;
    strap.position.set(sx, 0.16, -0.2);
    rpBackpackExtras.add(strap);
  }
  const notebookCover = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.2, 0.04),
    new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.65 })
  );
  notebookCover.position.set(0.11, 0.27, 0.03);
  notebookCover.rotation.z = -0.12;
  const notebookPages = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.19, 0.032),
    rpCreamMat
  );
  notebookPages.position.set(0.12, 0.28, 0.03);
  notebookPages.rotation.z = -0.12;
  const pencilMatY = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45 });
  const pencilMatG = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.45 });
  const pencil1 = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.28, 8), pencilMatY);
  pencil1.position.set(0.2, 0.3, 0.05);
  pencil1.rotation.z = -0.22;
  const pencil2 = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.24, 8), pencilMatG);
  pencil2.position.set(0.16, 0.28, -0.02);
  pencil2.rotation.z = -0.14;
  rpBackpackExtras.add(notebookCover, notebookPages, pencil1, pencil2);

  backpackGroup.add(
    backpack,
    packTopPocket,
    packReflector,
    packStarBadge,
    wingPackGroup,
    rocketPackGroup,
    rpBackpackExtras
  );
  upperBodyGroup.add(backpackGroup);

  // Articulated Arms with Tapered Sleeves, Soft Elbows & Sculpted Multi-Finger Hands
  const upperArmGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.072, -0.26),
      new THREE.Vector2(0.082, -0.14),
      new THREE.Vector2(0.094, -0.03),
      new THREE.Vector2(0.082, 0.02),
    ],
    16
  );
  const sleeveCuffGeo = new THREE.TorusGeometry(0.074, 0.014, 8, 16);
  const coatArmSleeveGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.086, -0.27),
      new THREE.Vector2(0.094, -0.14),
      new THREE.Vector2(0.104, -0.02),
      new THREE.Vector2(0.088, 0.02),
    ],
    16
  );
  const forearmGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.052, -0.23),
      new THREE.Vector2(0.064, -0.12),
      new THREE.Vector2(0.074, 0.0),
    ],
    16
  );
  const palmGeo = new THREE.CapsuleGeometry(0.056, 0.045, 6, 12);
  const fingersGeo = new THREE.CapsuleGeometry(0.044, 0.045, 6, 10);
  const thumbGeo = new THREE.CapsuleGeometry(0.024, 0.032, 4, 8);
  const coatArmSleeves: THREE.Mesh[] = [];
  const humanHandParts: THREE.Object3D[] = [];
  const rpPawGroups: THREE.Group[] = [];

  const buildArm = (sideX: number, thumbSign: number) => {
    const arm = new THREE.Group();
    arm.position.set(sideX, 0.6, 0);

    const shoulderCap = new THREE.Mesh(new THREE.SphereGeometry(0.096, 14, 14), shirtMat);
    const upperArm = new THREE.Mesh(upperArmGeo, shirtMat);
    upperArm.castShadow = true;
    const sleeveCuff = new THREE.Mesh(sleeveCuffGeo, collarMat);
    sleeveCuff.rotation.x = Math.PI / 2;
    sleeveCuff.position.y = -0.245;

    const coatArmSleeve = new THREE.Mesh(coatArmSleeveGeo, coatMat);
    coatArmSleeve.visible = false;
    coatArmSleeves.push(coatArmSleeve);

    const elbow = new THREE.Group();
    elbow.position.set(0, -0.26, 0);

    const elbowJoint = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 12), skinMat);
    const forearm = new THREE.Mesh(forearmGeo, skinMat);
    forearm.castShadow = true;

    const hand = new THREE.Mesh(palmGeo, skinMat);
    hand.scale.set(0.86, 1.0, 0.68);
    hand.position.y = -0.245;
    const fingers = new THREE.Mesh(fingersGeo, skinMat);
    fingers.scale.set(0.84, 0.85, 0.58);
    fingers.position.set(0, -0.3, -0.01);
    const thumb = new THREE.Mesh(thumbGeo, skinMat);
    thumb.position.set(thumbSign * 0.052, -0.24, -0.038);
    thumb.rotation.z = thumbSign * -0.45;
    humanHandParts.push(hand, fingers, thumb);

    const rpPawGroup = new THREE.Group();
    rpPawGroup.visible = false;
    const rpPawPalm = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 12), rpDarkBrownMat);
    rpPawPalm.scale.set(0.95, 1.08, 0.86);
    rpPawPalm.position.set(0, -0.245, -0.006);
    const rpPawThumb = new THREE.Mesh(new THREE.SphereGeometry(0.034, 8, 8), rpDarkBrownMat);
    rpPawThumb.position.set(thumbSign * 0.054, -0.232, -0.032);
    rpPawGroup.add(rpPawPalm, rpPawThumb);
    rpPawGroups.push(rpPawGroup);

    elbow.add(elbowJoint, forearm, hand, fingers, thumb, rpPawGroup);
    arm.add(shoulderCap, upperArm, sleeveCuff, coatArmSleeve, elbow);
    upperBodyGroup.add(arm);
    return { arm, elbow };
  };

  const { arm: leftArm, elbow: leftElbow } = buildArm(-0.345, 1);
  const { arm: rightArm, elbow: rightElbow } = buildArm(0.345, -1);

  // Handheld Road-Safety Patrol STOP Paddle attached to right hand/elbow
  const patrolPaddleGroup = new THREE.Group();
  patrolPaddleGroup.visible = false;
  patrolPaddleGroup.position.set(0, -0.26, -0.05);
  patrolPaddleGroup.rotation.x = Math.PI / 2;
  const paddleStick = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.022, 0.56, 10),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.65, roughness: 0.25 })
  );
  paddleStick.position.y = 0.28;
  const paddleDiscMat = stopTex
    ? new THREE.MeshStandardMaterial({
        map: stopTex,
        transparent: true,
        alphaTest: 0.25,
        side: THREE.DoubleSide,
        roughness: 0.35,
      })
    : new THREE.MeshStandardMaterial({
        color: 0xdc2626,
        side: THREE.DoubleSide,
        roughness: 0.35,
      });
  const paddleDisc = new THREE.Mesh(
    stopTex ? new THREE.PlaneGeometry(0.52, 0.52) : new THREE.CylinderGeometry(0.24, 0.24, 0.04, 8),
    paddleDiscMat
  );
  if (!stopTex) {
    paddleDisc.rotation.x = Math.PI / 2;
  }
  paddleDisc.position.y = 0.66;
  patrolPaddleGroup.add(paddleStick, paddleDisc);
  rightElbow.add(patrolPaddleGroup);

  // Head Group with Sculpted Animated-Film Facial Proportions, Organic Layered Hair & Lashes
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.86, 0);
  upperBodyGroup.add(headGroup);

  const humanHeadGroup = new THREE.Group();
  headGroup.add(humanHeadGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.3, 28, 24), skinMat);
  head.scale.set(0.95, 1.06, 0.97);
  head.position.y = 0.168;
  head.castShadow = true;
  humanHeadGroup.add(head);

  // Subtle Lower Cheek & Soft Chin Contour
  const chin = new THREE.Mesh(new THREE.SphereGeometry(0.185, 18, 14), skinMat);
  chin.scale.set(1.12, 0.72, 0.94);
  chin.position.set(0, 0.045, -0.065);
  humanHeadGroup.add(chin);

  // Sculpted Ears with Inner Conch Detail
  const earInnerMat = new THREE.MeshStandardMaterial({ color: 0xdfa27f, roughness: 0.7 });
  for (const ex of [-0.278, 0.278]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.066, 12, 12), skinMat);
    ear.scale.set(0.52, 1.15, 0.78);
    ear.position.set(ex, 0.16, 0.01);
    const conch = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), earInnerMat);
    conch.scale.set(0.42, 0.85, 0.6);
    conch.position.set(ex + (ex < 0 ? -0.015 : 0.015), 0.158, 0.005);
    humanHeadGroup.add(ear, conch);
  }

  // Sculpted Nose Bridge + Rounded Tip + Soft Blush + Warm Smile Lips
  const noseBridge = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.055, 4, 8), skinMat);
  noseBridge.position.set(0, 0.155, -0.285);
  noseBridge.rotation.x = 0.35;
  const noseTip = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 10), skinMat);
  noseTip.scale.set(1.05, 0.85, 1.05);
  noseTip.position.set(0, 0.128, -0.304);
  humanHeadGroup.add(noseBridge, noseTip);

  for (const cx of [-0.15, 0.15]) {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.056, 12, 10), cheekMat);
    cheek.scale.set(1.25, 0.72, 0.3);
    cheek.position.set(cx, 0.102, -0.264);
    humanHeadGroup.add(cheek);
  }

  const smile = new THREE.Mesh(
    new THREE.TorusGeometry(0.054, 0.011, 10, 18, Math.PI * 0.76),
    mouthMat
  );
  smile.position.set(0, 0.078, -0.278);
  smile.rotation.z = Math.PI * 1.12;
  const lowerLip = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.04, 4, 8), mouthMat);
  lowerLip.rotation.z = Math.PI / 2;
  lowerLip.position.set(0, 0.044, -0.286);
  humanHeadGroup.add(smile, lowerLip);

  // Realistic Multi-Layered Eyes (Sclera + Iris + Pupil + Dual Catchlights + Lashes + Eyelids + Eyebrows)
  const eyelids: THREE.Mesh[] = [];
  const shohamLashes: THREE.Mesh[] = [];
  for (const side of [-1, 1]) {
    const ex = side * 0.104;
    const eyePivot = new THREE.Group();
    eyePivot.position.set(ex, 0.185, -0.272);
    eyePivot.rotation.y = -side * 0.16;

    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.058, 18, 16), scleraMat);
    sclera.scale.set(1.06, 0.96, 0.56);
    eyePivot.add(sclera);

    const iris = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.014, 18), irisMat);
    iris.rotation.x = Math.PI / 2;
    iris.position.set(0, 0, -0.029);
    eyePivot.add(iris);

    const pupil = new THREE.Mesh(new THREE.CylinderGeometry(0.0185, 0.0185, 0.016, 16), pupilMat);
    pupil.rotation.x = Math.PI / 2;
    pupil.position.set(0, 0, -0.032);
    eyePivot.add(pupil);

    const catchMain = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 8), catchlightMat);
    catchMain.position.set(0.013, 0.013, -0.038);
    const catchSub = new THREE.Mesh(new THREE.SphereGeometry(0.0048, 8, 8), catchlightMat);
    catchSub.position.set(-0.011, -0.01, -0.037);
    eyePivot.add(catchMain, catchSub);

    // Subtle upper eyelash rim + winged outer lash for Shoham
    const upperLashRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.054, 0.006, 6, 14, Math.PI * 0.8),
      lashMat
    );
    upperLashRim.rotation.z = Math.PI * 0.1;
    upperLashRim.position.set(0, 0.008, -0.028);
    eyePivot.add(upperLashRim);

    const wingLash = new THREE.Mesh(new THREE.CapsuleGeometry(0.0045, 0.02, 4, 6), lashMat);
    wingLash.position.set(side * 0.052, 0.026, -0.024);
    wingLash.rotation.z = side * -0.55;
    eyePivot.add(wingLash);
    shohamLashes.push(wingLash);

    const lid = new THREE.Mesh(
      new THREE.SphereGeometry(0.062, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.52),
      skinMat
    );
    lid.scale.set(1.08, 1.0, 0.64);
    lid.rotation.x = 0.85;
    eyePivot.add(lid);
    eyelids.push(lid);

    // Curved sculpted eyebrow
    const browCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.046, -0.006, 0),
      new THREE.Vector3(0, 0.01, -0.006),
      new THREE.Vector3(0.046, -0.004, 0.006),
    ]);
    const brow = new THREE.Mesh(new THREE.TubeGeometry(browCurve, 8, 0.011, 6, false), hairMat);
    brow.position.set(ex, 0.264, -0.275);
    brow.rotation.y = -side * 0.16;

    humanHeadGroup.add(eyePivot, brow);
  }

  // Organic Sculpted Hair Volume: Short Layered Swoop (Ilai) vs Parted Curtain Locks + Flowing Wavy Ponytail (Shoham)
  const hairBack = new THREE.Mesh(
    new THREE.SphereGeometry(0.314, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.62),
    hairMat
  );
  hairBack.position.set(0, 0.21, 0.03);
  hairBack.rotation.x = 0.28;
  humanHeadGroup.add(hairBack);

  const shortHairGroup = new THREE.Group();
  const shortSweeps: Array<[number, number, number, number, number, number]> = [
    [-0.1, 0.34, -0.22, 0.38, 0.25, 0.068],
    [0.0, 0.355, -0.23, 0.3, -0.05, 0.075],
    [0.11, 0.335, -0.22, 0.36, -0.32, 0.068],
    [-0.04, 0.455, -0.08, -0.35, 0.18, 0.085],
    [0.06, 0.45, -0.05, -0.28, -0.22, 0.082],
    [-0.255, 0.22, -0.06, 0.12, 0.15, 0.05],
    [0.255, 0.22, -0.06, 0.12, -0.15, 0.05],
  ];
  for (const [lx, ly, lz, rx, rz, rad] of shortSweeps) {
    const lock = new THREE.Mesh(new THREE.CapsuleGeometry(rad, 0.14, 6, 12), hairMat);
    lock.position.set(lx, ly, lz);
    lock.rotation.set(rx, 0, rz);
    lock.castShadow = true;
    shortHairGroup.add(lock);
  }
  humanHeadGroup.add(shortHairGroup);

  const longHairGroup = new THREE.Group();
  for (const side of [-1, 1]) {
    const bangCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.35, -0.21),
      new THREE.Vector3(side * 0.14, 0.31, -0.25),
      new THREE.Vector3(side * 0.25, 0.19, -0.15),
      new THREE.Vector3(side * 0.27, 0.02, -0.04),
    ]);
    const bangMesh = new THREE.Mesh(new THREE.TubeGeometry(bangCurve, 14, 0.054, 8, false), hairMat);
    bangMesh.castShadow = true;

    const drapeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.23, 0.27, 0.02),
      new THREE.Vector3(side * 0.28, 0.12, 0.03),
      new THREE.Vector3(side * 0.26, -0.06, 0.04),
    ]);
    const drapeMesh = new THREE.Mesh(new THREE.TubeGeometry(drapeCurve, 10, 0.052, 8, false), hairMat);
    longHairGroup.add(bangMesh, drapeMesh);
  }
  const backDrape = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.22, 8, 14), hairMat);
  backDrape.scale.set(1.25, 1.0, 0.52);
  backDrape.position.set(0, 0.09, 0.23);
  longHairGroup.add(backDrape);
  humanHeadGroup.add(longHairGroup);

  const ponytailGroup = new THREE.Group();
  ponytailGroup.position.set(0, 0.22, 0.295);
  const hairTie = new THREE.Mesh(
    new THREE.TorusGeometry(0.074, 0.026, 10, 16),
    collarMat
  );
  hairTie.rotation.x = Math.PI / 2;
  ponytailGroup.add(hairTie);

  const tailOffsets: Array<[number, number, number]> = [
    [0, 0.072, 0],
    [-0.045, 0.058, 0.015],
    [0.045, 0.058, 0.015],
  ];
  for (const [ox, rad, xSpread] of tailOffsets) {
    const tailCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(ox, 0.0, 0.01),
      new THREE.Vector3(ox + xSpread, -0.09, 0.11),
      new THREE.Vector3(ox * 1.4, -0.24, 0.16),
      new THREE.Vector3(ox * 0.6, -0.38, 0.1),
    ]);
    const tailStrand = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 14, rad, 8, false), hairMat);
    tailStrand.castShadow = true;
    ponytailGroup.add(tailStrand);
  }
  humanHeadGroup.add(ponytailGroup);

  // Red Panda (Nova) Head Group: Wide plush orange cranium, cream cheeks/brows/muzzle, dark tear stripes, glossy nose & pointed ears
  const rpHeadGroup = new THREE.Group();
  rpHeadGroup.visible = false;
  headGroup.add(rpHeadGroup);

  const rpCranium = new THREE.Mesh(new THREE.SphereGeometry(0.33, 28, 24), rpOrangeMat);
  rpCranium.scale.set(1.14, 0.94, 0.99);
  rpCranium.position.set(0, 0.195, 0.0);
  rpCranium.castShadow = true;
  rpHeadGroup.add(rpCranium);

  const rpMuzzle = new THREE.Mesh(new THREE.SphereGeometry(0.145, 18, 14), rpCreamMat);
  rpMuzzle.scale.set(1.16, 0.88, 1.05);
  rpMuzzle.position.set(0, 0.105, -0.265);
  const rpLowerJaw = new THREE.Mesh(new THREE.SphereGeometry(0.105, 14, 10), rpCreamMat);
  rpLowerJaw.scale.set(1.12, 0.68, 0.95);
  rpLowerJaw.position.set(0, 0.056, -0.248);
  const rpNose = new THREE.Mesh(new THREE.SphereGeometry(0.038, 12, 10), rpNoseMat);
  rpNose.scale.set(1.22, 0.86, 0.95);
  rpNose.position.set(0, 0.145, -0.405);
  const rpSmile = new THREE.Mesh(
    new THREE.TorusGeometry(0.068, 0.011, 8, 16, Math.PI * 0.72),
    rpDarkBrownMat
  );
  rpSmile.position.set(0, 0.102, -0.372);
  rpSmile.rotation.z = Math.PI * 1.14;
  rpHeadGroup.add(rpMuzzle, rpLowerJaw, rpNose, rpSmile);

  const rpEarGroups: THREE.Group[] = [];
  for (const side of [-1, 1]) {
    // Cheek fur puffs (white inner + orange outer tufts)
    const rpCheekPatch = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 14), rpCreamMat);
    rpCheekPatch.scale.set(1.06, 0.86, 0.72);
    rpCheekPatch.position.set(side * 0.215, 0.112, -0.175);
    const rpSideTuft = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), rpOrangeMat);
    rpSideTuft.scale.set(0.92, 0.78, 0.82);
    rpSideTuft.position.set(side * 0.34, 0.125, -0.04);

    // Signature russet-brown tear stripe below eyes
    const rpTearMark = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.115, 6, 10), rpDarkBrownMat);
    rpTearMark.scale.set(1.05, 1.0, 0.52);
    rpTearMark.position.set(side * 0.145, 0.115, -0.295);
    rpTearMark.rotation.z = side * -0.42;
    rpTearMark.rotation.y = -side * 0.28;

    // White eyebrow spot
    const rpBrowSpot = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 10), rpCreamMat);
    rpBrowSpot.scale.set(1.12, 0.72, 0.45);
    rpBrowSpot.position.set(side * 0.112, 0.278, -0.288);
    rpBrowSpot.rotation.y = -side * 0.2;
    rpBrowSpot.rotation.z = side * -0.18;

    // Expressive eyes on Red Panda face + shared blinking eyelids
    const rpEyePivot = new THREE.Group();
    rpEyePivot.position.set(side * 0.122, 0.2, -0.285);
    rpEyePivot.rotation.y = -side * 0.22;

    const rpSclera = new THREE.Mesh(new THREE.SphereGeometry(0.058, 18, 16), scleraMat);
    rpSclera.scale.set(1.05, 0.98, 0.56);
    const rpIris = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.014, 18), irisMat);
    rpIris.rotation.x = Math.PI / 2;
    rpIris.position.set(0, 0, -0.029);
    const rpPupil = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.016, 16), pupilMat);
    rpPupil.rotation.x = Math.PI / 2;
    rpPupil.position.set(0, 0, -0.032);
    const rpCatch1 = new THREE.Mesh(new THREE.SphereGeometry(0.0095, 8, 8), catchlightMat);
    rpCatch1.position.set(0.014, 0.014, -0.038);
    const rpCatch2 = new THREE.Mesh(new THREE.SphereGeometry(0.005, 8, 8), catchlightMat);
    rpCatch2.position.set(-0.011, -0.01, -0.037);
    const rpLid = new THREE.Mesh(
      new THREE.SphereGeometry(0.062, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.52),
      rpOrangeMat
    );
    rpLid.scale.set(1.08, 1.0, 0.64);
    rpLid.rotation.x = 0.85;
    eyelids.push(rpLid);
    rpEyePivot.add(rpSclera, rpIris, rpPupil, rpCatch1, rpCatch2, rpLid);

    // Pointed Red Panda Ear (cream rim, dark chestnut cavity & back)
    const earGroup = new THREE.Group();
    earGroup.position.set(side * 0.245, 0.4, -0.01);
    earGroup.rotation.z = side * -0.44;
    earGroup.rotation.x = -0.08;
    const earOuter = new THREE.Mesh(new THREE.ConeGeometry(0.132, 0.24, 14), rpCreamMat);
    earOuter.scale.set(1.0, 1.0, 0.46);
    earOuter.position.y = 0.07;
    earOuter.castShadow = true;
    const earInner = new THREE.Mesh(new THREE.ConeGeometry(0.092, 0.17, 12), rpDarkBrownMat);
    earInner.scale.set(1.0, 1.0, 0.42);
    earInner.position.set(0, 0.055, -0.022);
    const earBack = new THREE.Mesh(new THREE.ConeGeometry(0.124, 0.215, 12), rpDarkBrownMat);
    earBack.scale.set(1.0, 1.0, 0.44);
    earBack.position.set(0, 0.058, 0.022);
    earGroup.add(earOuter, earInner, earBack);
    rpEarGroups.push(earGroup);

    rpHeadGroup.add(rpCheekPatch, rpSideTuft, rpTearMark, rpBrowSpot, rpEyePivot, earGroup);
  }
  const [redPandaLeftEar, redPandaRightEar] = rpEarGroups;

  // Glasses Accessories (worn independently over eyes!)
  const sunglassesGroup = new THREE.Group();
  sunglassesGroup.visible = false;
  const sunFrameMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.25, metalness: 0.4 });
  const sunLensMat = new THREE.MeshStandardMaterial({
    color: 0x0ea5e9,
    emissive: 0x0369a1,
    emissiveIntensity: 0.2,
    roughness: 0.08,
    metalness: 0.65,
  });
  for (const sx of [-0.105, 0.105]) {
    const rim = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.088, 0.03), sunFrameMat);
    rim.position.set(sx, 0.188, -0.322);
    const lens = new THREE.Mesh(new THREE.BoxGeometry(0.118, 0.065, 0.034), sunLensMat);
    lens.position.set(sx, 0.188, -0.324);
    const temple = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.024, 0.26), sunFrameMat);
    temple.position.set(sx * 2.55, 0.198, -0.19);
    sunglassesGroup.add(rim, lens, temple);
  }
  const sunBridge = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.024, 0.026), sunFrameMat);
  sunBridge.position.set(0, 0.2, -0.322);
  sunglassesGroup.add(sunBridge);
  headGroup.add(sunglassesGroup);

  const starGlassesGroup = new THREE.Group();
  starGlassesGroup.visible = false;
  const starFrameMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.2, metalness: 0.65 });
  const starLensMat = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    emissive: 0xe11d48,
    emissiveIntensity: 0.35,
    roughness: 0.1,
    metalness: 0.4,
  });
  for (const sx of [-0.105, 0.105]) {
    const starRim = new THREE.Mesh(new THREE.OctahedronGeometry(0.078, 0), starFrameMat);
    starRim.scale.set(1.05, 1.05, 0.26);
    starRim.position.set(sx, 0.188, -0.322);
    const starLens = new THREE.Mesh(new THREE.OctahedronGeometry(0.062, 0), starLensMat);
    starLens.scale.set(1, 1, 0.32);
    starLens.position.set(sx, 0.188, -0.326);
    const temple = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.024, 0.26), starFrameMat);
    temple.position.set(sx * 2.55, 0.198, -0.19);
    starGlassesGroup.add(starRim, starLens, temple);
  }
  const starBridge = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.024, 0.026), starFrameMat);
  starBridge.position.set(0, 0.2, -0.322);
  starGlassesGroup.add(starBridge);
  headGroup.add(starGlassesGroup);

  // Hat Options Container
  // 1) Default Safety Cap (raised cleanly above eyebrows & eyes)
  const defaultCapGroup = new THREE.Group();
  const capDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.326, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.48),
    capMat
  );
  capDome.position.y = 0.29;
  capDome.castShadow = true;
  const capVisor = new THREE.Mesh(
    new THREE.CylinderGeometry(0.285, 0.285, 0.036, 16, 1, false, -0.85, 1.7),
    capMat
  );
  capVisor.position.set(0, 0.318, -0.18);
  capVisor.rotation.y = Math.PI;
  capVisor.rotation.x = -0.1;
  defaultCapGroup.add(capDome, capVisor);
  headGroup.add(defaultCapGroup);

  // 2) Shop Hat: Pom-Pom Beanie ('hat-beanie')
  const beanieGroup = new THREE.Group();
  beanieGroup.visible = false;
  const beanieDomeMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.85 });
  const beanieTrimMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.8 });
  const beanieDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.335, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.48),
    beanieDomeMat
  );
  beanieDome.position.y = 0.295;
  const beanieRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.31, 0.05, 10, 22),
    beanieTrimMat
  );
  beanieRim.rotation.x = Math.PI / 2;
  beanieRim.position.y = 0.315;
  const pom = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 12, 12),
    beanieTrimMat
  );
  pom.position.y = 0.66;
  beanieGroup.add(beanieDome, beanieRim, pom);
  headGroup.add(beanieGroup);

  // 2b) Shop Hat (Shoham exclusive): Bow Beret ('hat-bow-beret')
  const bowBeretGroup = new THREE.Group();
  bowBeretGroup.visible = false;
  const beretMat = new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.68 });
  const beretBowMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.4 });
  const beretDome = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.3, 0.14, 18), beretMat);
  beretDome.position.set(0.03, 0.43, 0.02);
  beretDome.rotation.z = -0.14;
  const beretStem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.07, 8), beretMat);
  beretStem.position.set(0.04, 0.52, 0.02);
  const bowCenter = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 10), beretBowMat);
  bowCenter.position.set(-0.12, 0.39, -0.26);
  const bowL = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.1, 8), beretBowMat);
  bowL.rotation.z = -Math.PI / 2;
  bowL.position.set(-0.19, 0.39, -0.26);
  const bowR = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.1, 8), beretBowMat);
  bowR.rotation.z = Math.PI / 2;
  bowR.position.set(-0.05, 0.39, -0.26);
  bowBeretGroup.add(beretDome, beretStem, bowCenter, bowL, bowR);
  headGroup.add(bowBeretGroup);

  // 2c) Shop Hat (Ilai exclusive): Sport Visor ('hat-sport-visor')
  const sportVisorGroup = new THREE.Group();
  sportVisorGroup.visible = false;
  const visorBandMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.45 });
  const visorStripeMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.35 });
  const visorBand = new THREE.Mesh(new THREE.CylinderGeometry(0.325, 0.32, 0.11, 20, 1, true), visorBandMat);
  visorBand.position.y = 0.33;
  const visorBrim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.31, 0.31, 0.035, 16, 1, false, -0.9, 1.8),
    visorBandMat
  );
  visorBrim.position.set(0, 0.315, -0.19);
  visorBrim.rotation.y = Math.PI;
  visorBrim.rotation.x = -0.1;
  const visorTrim = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 0.04), visorStripeMat);
  visorTrim.position.set(0, 0.34, -0.325);
  sportVisorGroup.add(visorBand, visorBrim, visorTrim);
  headGroup.add(sportVisorGroup);

  // 3) Shop Hat: Golden Safety Crown ('hat-crown')
  const crownGroup = new THREE.Group();
  crownGroup.visible = false;
  const crownGoldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.22, metalness: 0.65 });
  const crownRing = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.14, 16, 1, true), crownGoldMat);
  crownRing.position.y = 0.5;
  crownGroup.add(crownRing);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.14, 6), crownGoldMat);
    spike.position.set(Math.cos(a) * 0.22, 0.62, Math.sin(a) * 0.22);
    crownGroup.add(spike);
  }
  const gem = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.055, 0),
    new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x2563eb, emissiveIntensity: 0.5, roughness: 0.15 })
  );
  gem.position.set(0, 0.51, -0.23);
  crownGroup.add(gem);
  headGroup.add(crownGroup);

  // 4) Shop Hat: Star Crown ('hat-star-crown')
  const starCrownGroup = new THREE.Group();
  starCrownGroup.visible = false;
  const starCrownBandMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.22, metalness: 0.55 });
  const starCrownGoldMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.45,
    roughness: 0.18,
    metalness: 0.72,
  });
  const scBand = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.24, 0.11, 18, 1, true), starCrownBandMat);
  scBand.position.y = 0.49;
  starCrownGroup.add(scBand);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.032, 0.14, 8), starCrownGoldMat);
    spire.position.set(Math.cos(a) * 0.23, 0.6, Math.sin(a) * 0.23);
    const tipStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.05, 0), starCrownGoldMat);
    tipStar.position.set(Math.cos(a) * 0.23, 0.69, Math.sin(a) * 0.23);
    starCrownGroup.add(spire, tipStar);
  }
  const frontStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), starCrownGoldMat);
  frontStar.scale.set(1, 1, 0.45);
  frontStar.position.set(0, 0.59, -0.255);
  starCrownGroup.add(frontStar);
  headGroup.add(starCrownGroup);

  // 5) Shop Hat: Space Explorer Helmet ('hat-space')
  const spaceHelmetGroup = new THREE.Group();
  spaceHelmetGroup.visible = false;
  const spaceShell = new THREE.Mesh(
    new THREE.SphereGeometry(0.41, 20, 16),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.22, metalness: 0.25 })
  );
  spaceShell.position.y = 0.18;
  const spaceVisorMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.25,
    transparent: true,
    opacity: 0.45,
    roughness: 0.1,
  });
  const spaceVisor = new THREE.Mesh(
    new THREE.SphereGeometry(0.415, 18, 12, Math.PI * 1.18, Math.PI * 0.64, Math.PI * 0.22, Math.PI * 0.48),
    spaceVisorMat
  );
  spaceVisor.position.y = 0.18;
  const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.22, 8), buckleMat);
  antenna.position.set(0.28, 0.56, 0);
  spaceHelmetGroup.add(spaceShell, spaceVisor, antenna);
  headGroup.add(spaceHelmetGroup);

  // Bike / Skateboard Safety Helmet
  const bikeHelmet = new THREE.Mesh(
    new THREE.SphereGeometry(0.38, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.62),
    new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      emissive: 0x0891b2,
      emissiveIntensity: 0.35,
      roughness: 0.25,
    })
  );
  bikeHelmet.position.y = 0.21;
  bikeHelmet.visible = false;
  headGroup.add(bikeHelmet);

  // Rideable Scooter (toggled during bike lane segment)
  const scooterGroup = new THREE.Group();
  scooterGroup.visible = false;
  const scootBodyMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.3 });
  const scootMetalMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3, metalness: 0.7 });
  const scootWheelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });

  const deck = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.09, 1.25), scootBodyMat);
  deck.position.set(0, 0.16, 0);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.92, 10), scootMetalMat);
  stem.position.set(0, 0.62, -0.48);
  stem.rotation.x = -0.15;
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.56, 10), scootWheelMat);
  bar.rotation.z = Math.PI / 2;
  bar.position.set(0, 1.05, -0.55);
  const scootLamp = new THREE.Mesh(
    new THREE.SphereGeometry(0.08, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 1.5 })
  );
  scootLamp.position.set(0, 0.88, -0.58);
  scooterGroup.add(deck, stem, bar, scootLamp);

  const scooterWheels: THREE.Mesh[] = [];
  const swGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.1, 14);
  swGeo.rotateZ(Math.PI / 2);
  for (const wz of [-0.52, 0.52]) {
    const w = new THREE.Mesh(swGeo, scootWheelMat);
    w.position.set(0, 0.16, wz);
    scooterGroup.add(w);
    scooterWheels.push(w);
  }
  bodyRoot.add(scooterGroup);

  // Rideable Bicycle (composite frame, fork, handlebars, basket, saddle, spoked wheels)
  const bicycleGroup = new THREE.Group();
  bicycleGroup.visible = false;
  const bikeFrameMat = new THREE.MeshStandardMaterial({
    color: 0x0ea5e9,
    roughness: 0.28,
    metalness: 0.35,
  });
  const bikeAccentMat = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    roughness: 0.32,
  });
  const bikeMetalMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.25,
    metalness: 0.8,
  });
  const bikeTireMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.85,
  });
  const bikeBasketMat = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    roughness: 0.68,
  });

  // Diamond frame tubes
  const downTube = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.72, 10), bikeFrameMat);
  downTube.position.set(0, 0.44, -0.04);
  downTube.rotation.x = 0.82;
  const topTube = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.62, 10), bikeFrameMat);
  topTube.position.set(0, 0.62, -0.02);
  topTube.rotation.x = Math.PI / 2 - 0.08;
  const seatTube = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.52, 10), bikeFrameMat);
  seatTube.position.set(0, 0.48, 0.26);
  seatTube.rotation.x = -0.2;
  const rearStay = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.46, 8), bikeFrameMat);
  rearStay.position.set(0, 0.36, 0.36);
  rearStay.rotation.x = -0.9;
  const frontFork = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.026, 0.66, 10), bikeMetalMat);
  frontFork.position.set(0, 0.54, -0.44);
  frontFork.rotation.x = -0.25;
  const handlebarStem = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.26, 10), bikeMetalMat);
  handlebarStem.position.set(0, 0.88, -0.48);
  const handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.64, 10), bikeMetalMat);
  handlebar.rotation.z = Math.PI / 2;
  handlebar.position.set(0, 0.99, -0.48);
  for (const gx of [-0.28, 0.28]) {
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.13, 10), bikeAccentMat);
    grip.rotation.z = Math.PI / 2;
    grip.position.set(gx, 0.99, -0.48);
    bicycleGroup.add(grip);
  }
  const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.07, 0.26), bikeTireMat);
  saddle.position.set(0, 0.74, 0.29);
  const basket = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 0.22), bikeBasketMat);
  basket.position.set(0, 0.84, -0.62);
  const bikeLamp = new THREE.Mesh(
    new THREE.SphereGeometry(0.065, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 1.4 })
  );
  bikeLamp.position.set(0, 0.75, -0.58);
  bicycleGroup.add(downTube, topTube, seatTube, rearStay, frontFork, handlebarStem, handlebar, saddle, basket, bikeLamp);

  const bicycleWheels: THREE.Mesh[] = [];
  const bwTireGeo = new THREE.TorusGeometry(0.24, 0.048, 10, 20);
  bwTireGeo.rotateY(Math.PI / 2);
  const bwHubGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.08, 10);
  bwHubGeo.rotateZ(Math.PI / 2);
  const bwSpokeGeo = new THREE.BoxGeometry(0.02, 0.44, 0.02);
  for (const wz of [-0.52, 0.48]) {
    const tire = new THREE.Mesh(bwTireGeo, bikeTireMat);
    tire.position.set(0, 0.27, wz);
    tire.castShadow = true;
    const hub = new THREE.Mesh(bwHubGeo, bikeMetalMat);
    const spokeA = new THREE.Mesh(bwSpokeGeo, bikeMetalMat);
    const spokeB = new THREE.Mesh(bwSpokeGeo, bikeMetalMat);
    spokeB.rotation.x = Math.PI / 2;
    tire.add(hub, spokeA, spokeB);
    bicycleGroup.add(tire);
    bicycleWheels.push(tire);
  }
  bodyRoot.add(bicycleGroup);

  // Rideable Skateboard (Open World boost pickup)
  const skateboardGroup = new THREE.Group();
  skateboardGroup.visible = false;
  const skateDeckMat = new THREE.MeshStandardMaterial({
    color: 0x0ea5e9,
    emissive: 0x0284c7,
    emissiveIntensity: 0.25,
    roughness: 0.35,
  });
  const skateGripMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9 });
  const skateStripeMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3 });
  const skateWheelMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x22d3ee,
    emissiveIntensity: 0.75,
    roughness: 0.2,
  });

  const skateDeck = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.055, 1.24), skateDeckMat);
  skateDeck.position.set(0, 0.14, 0);
  skateDeck.castShadow = true;
  const skateGrip = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.015, 1.14), skateGripMat);
  skateGrip.position.set(0, 0.172, 0);
  const skateStripe = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.018, 0.85), skateStripeMat);
  skateStripe.position.set(0, 0.174, 0);
  skateboardGroup.add(skateDeck, skateGrip, skateStripe);

  const skateboardWheels: THREE.Mesh[] = [];
  const skWheelGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.075, 12);
  skWheelGeo.rotateZ(Math.PI / 2);
  for (const wx of [-0.19, 0.19]) {
    for (const wz of [-0.42, 0.42]) {
      const w = new THREE.Mesh(skWheelGeo, skateWheelMat);
      w.position.set(wx, 0.08, wz);
      skateboardGroup.add(w);
      skateboardWheels.push(w);
    }
  }
  bodyRoot.add(skateboardGroup);

  const syncLook = () => {
    const avatarId = currentAvatar.id;
    const isRedPanda = currentAvatar.species === 'red_panda';

    skinMat.color.setHex(currentAvatar.skinHex);
    hairMat.color.setHex(currentAvatar.hairHex);
    irisMat.color.setHex(currentAvatar.eyeHex);
    capMat.color.setHex(currentAvatar.capHex);

    humanHeadGroup.visible = !isRedPanda;
    rpHeadGroup.visible = isRedPanda;
    rpNeckFur.visible = isRedPanda;
    rpHoodieExtrasGroup.visible = isRedPanda;
    redPandaTailGroup.visible = isRedPanda;
    for (const d of humanTorsoDetails) d.visible = !isRedPanda;
    for (const h of humanHandParts) h.visible = !isRedPanda;
    for (const p of rpPawGroups) p.visible = isRedPanda;

    // Resolve Shirt
    const rawShirt = getShopItem(currentEquipped.shirt);
    const shirtItem =
      rawShirt && isItemAvailableForAvatar(rawShirt, avatarId)
        ? resolveShopItemForAvatar(rawShirt, avatarId)
        : null;
    if (shirtItem) {
      shirtMat.color.setHex(shirtItem.primaryHex);
      collarMat.color.setHex(shirtItem.secondaryHex);
      starEmblem.visible = shirtItem.id === 'shirt-star';
      varsityStripeGroup.visible = shirtItem.id === 'shirt-varsity';
      rainbowBandGroup.visible = shirtItem.id === 'shirt-rainbow';
      heroCape.visible = shirtItem.id === 'shirt-hero';
    } else {
      shirtMat.color.setHex(currentAvatar.shirtHex);
      collarMat.color.setHex(currentAvatar.collarHex);
      starEmblem.visible = false;
      varsityStripeGroup.visible = false;
      rainbowBandGroup.visible = false;
      heroCape.visible = false;
    }

    // Resolve Coat (layers cleanly over shirt + hides shirt emblems tucked inside coat)
    const rawCoat = getShopItem(currentEquipped.coat);
    const coatItem =
      rawCoat && isItemAvailableForAvatar(rawCoat, avatarId)
        ? resolveShopItemForAvatar(rawCoat, avatarId)
        : null;
    if (coatItem) {
      coatMat.color.setHex(coatItem.primaryHex);
      coatTrimMat.color.setHex(coatItem.secondaryHex);
      coatGroup.visible = true;
      rainHoodFold.visible = coatItem.id === 'coat-rain';
      pufferBandsGroup.visible = coatItem.id === 'coat-puffer';
      for (const s of coatArmSleeves) s.visible = true;
      if (isRedPanda) {
        rpHoodieExtrasGroup.visible = false;
        rpNeckFur.visible = true;
      }
    } else {
      coatGroup.visible = false;
      rainHoodFold.visible = false;
      pufferBandsGroup.visible = false;
      for (const s of coatArmSleeves) s.visible = false;
    }

    // Resolve Bottoms (shorts, full pants, pleated skirt, or cargo pockets)
    const rawBottoms = getShopItem(currentEquipped.bottoms);
    const bottomsItem =
      rawBottoms && isItemAvailableForAvatar(rawBottoms, avatarId)
        ? resolveShopItemForAvatar(rawBottoms, avatarId)
        : null;
    if (bottomsItem) {
      shortsMat.color.setHex(bottomsItem.primaryHex);
      shortsTrimMat.color.setHex(bottomsItem.secondaryHex);
      const isLong = bottomsItem.styleVariant === 'long';
      const isSkirt = bottomsItem.id === 'bottoms-skirt';
      const isCargo = bottomsItem.id === 'bottoms-cargo';
      for (const ps of pantShins) ps.visible = isLong;
      for (const cp of cargoPockets) cp.visible = isCargo;
      skirtGroup.visible = isSkirt;
    } else {
      shortsMat.color.setHex(currentAvatar.shortsHex);
      shortsTrimMat.color.setHex(currentAvatar.collarHex);
      for (const ps of pantShins) ps.visible = false;
      for (const cp of cargoPockets) cp.visible = false;
      skirtGroup.visible = false;
    }

    // Resolve Backpack
    const rawPack = getShopItem(currentEquipped.backpack);
    const packItem =
      rawPack && isItemAvailableForAvatar(rawPack, avatarId)
        ? resolveShopItemForAvatar(rawPack, avatarId)
        : null;
    if (packItem) {
      packMat.color.setHex(packItem.primaryHex);
      packTrimMat.color.setHex(packItem.secondaryHex);
      packStarBadge.visible = packItem.id === 'pack-star';
      wingPackGroup.visible = packItem.id === 'pack-wings';
      rocketPackGroup.visible = packItem.id === 'pack-rocket';
      rpBackpackExtras.visible = isRedPanda && packItem.id === 'pack-star';
    } else {
      packMat.color.setHex(currentAvatar.backpackHex);
      packTrimMat.color.setHex(0xfacc15);
      packStarBadge.visible = false;
      wingPackGroup.visible = false;
      rocketPackGroup.visible = false;
      rpBackpackExtras.visible = isRedPanda;
      packReflector.visible = !isRedPanda;
    }
    if (packItem) {
      packReflector.visible = true;
    }

    // Resolve Shoes (Red Panda uses adorable paw feet unless shop shoes are equipped)
    const rawShoe = getShopItem(currentEquipped.shoes);
    const shoeItem =
      rawShoe && isItemAvailableForAvatar(rawShoe, avatarId)
        ? resolveShopItemForAvatar(rawShoe, avatarId)
        : null;
    const useRedPandaBarePaws = isRedPanda && !shoeItem;
    for (const hs of humanShoeParts) hs.visible = !useRedPandaBarePaws;
    for (const fp of rpFootPawGroups) fp.visible = useRedPandaBarePaws;
    if (shoeItem) {
      shoeMat.color.setHex(shoeItem.primaryHex);
      shoeMat.metalness = shoeItem.id === 'shoes-gold' ? 0.55 : 0.05;
      shoeMat.roughness = shoeItem.id === 'shoes-gold' ? 0.22 : 0.45;
      bootCuffMat.color.setHex(shoeItem.primaryHex);
      turboStripeMat.color.setHex(shoeItem.primaryHex);
      turboStripeMat.emissive.setHex(shoeItem.secondaryHex);
      wingShoeMat.color.setHex(shoeItem.secondaryHex);
      for (const c of bootCuffs) c.visible = shoeItem.id === 'shoes-boots';
      for (const ts of turboStripes) ts.visible = shoeItem.id === 'shoes-turbo';
      for (const wf of wingShoeMeshes) wf.visible = shoeItem.id === 'shoes-wings';
    } else {
      shoeMat.color.setHex(currentAvatar.shoeHex);
      shoeMat.metalness = 0.05;
      shoeMat.roughness = 0.45;
      for (const c of bootCuffs) c.visible = false;
      for (const ts of turboStripes) ts.visible = false;
      for (const wf of wingShoeMeshes) wf.visible = false;
    }

    // Hair style (Ilai short vs Shoham long + ponytail + winged lashes)
    const isPonytail = !isRedPanda && currentAvatar.hairStyle === 'ponytail';
    shortHairGroup.visible = !isRedPanda && !isPonytail;
    longHairGroup.visible = isPonytail;
    ponytailGroup.visible = isPonytail;
    for (const wl of shohamLashes) {
      wl.visible = isPonytail;
    }

    // Resolve Glasses
    const rawGlasses = getShopItem(currentEquipped.glasses);
    const glassesItem =
      rawGlasses && isItemAvailableForAvatar(rawGlasses, avatarId)
        ? resolveShopItemForAvatar(rawGlasses, avatarId)
        : null;
    sunglassesGroup.position.set(0, isRedPanda ? 0.015 : 0, isRedPanda ? -0.025 : 0);
    starGlassesGroup.position.set(0, isRedPanda ? 0.015 : 0, isRedPanda ? -0.025 : 0);
    if (glassesItem?.id === 'glasses-sun') {
      sunFrameMat.color.setHex(glassesItem.primaryHex);
      sunglassesGroup.visible = true;
      starGlassesGroup.visible = false;
    } else if (glassesItem?.id === 'glasses-star') {
      starFrameMat.color.setHex(glassesItem.primaryHex);
      starLensMat.color.setHex(glassesItem.secondaryHex);
      sunglassesGroup.visible = false;
      starGlassesGroup.visible = true;
    } else {
      sunglassesGroup.visible = false;
      starGlassesGroup.visible = false;
    }

    // Resolve Hats (hidden when riding with bike/skateboard safety helmet)
    const rawHat = getShopItem(currentEquipped.hat);
    const hatItem =
      rawHat && isItemAvailableForAvatar(rawHat, avatarId)
        ? resolveShopItemForAvatar(rawHat, avatarId)
        : null;
    if (hatItem?.id === 'hat-beanie') {
      beanieDomeMat.color.setHex(hatItem.primaryHex);
      beanieTrimMat.color.setHex(hatItem.secondaryHex);
    } else if (hatItem?.id === 'hat-star-crown') {
      starCrownBandMat.color.setHex(hatItem.secondaryHex);
    } else if (hatItem?.id === 'hat-space') {
      spaceVisorMat.color.setHex(hatItem.secondaryHex);
    }

    const showHelmet = helmetOverride || helmetEquipped || activeBoostKind === 'skateboard';
    bikeHelmet.visible = showHelmet;
    if (isRedPanda) {
      bikeHelmet.scale.set(1.14, 1.0, 1.02);
      bikeHelmet.position.y = 0.24;
    } else {
      bikeHelmet.scale.set(1, 1, 1);
      bikeHelmet.position.y = 0.21;
    }

    const hatId = hatItem?.id ?? null;
    defaultCapGroup.visible = !isRedPanda && !showHelmet && hatId === null;
    beanieGroup.visible = !showHelmet && hatId === 'hat-beanie';
    bowBeretGroup.visible = !showHelmet && hatId === 'hat-bow-beret';
    sportVisorGroup.visible = !showHelmet && hatId === 'hat-sport-visor';
    crownGroup.visible = !showHelmet && hatId === 'hat-crown';
    starCrownGroup.visible = !showHelmet && hatId === 'hat-star-crown';
    spaceHelmetGroup.visible = !showHelmet && hatId === 'hat-space';

    // Boost visuals
    skateboardGroup.visible = activeBoostKind === 'skateboard';
    for (const sg of springShoesGroups) {
      sg.visible = activeBoostKind === 'springs';
    }
  };

  const applyAvatar = (avatar: AvatarDef) => {
    currentAvatar = avatar;
    syncLook();
  };

  const applyEquipment = (equipped: EquippedAccessories) => {
    currentEquipped = equipped;
    syncLook();
  };

  const setHelmetOverride = (active: boolean) => {
    helmetOverride = active;
    syncLook();
  };

  const setHelmetEquipped = (active: boolean) => {
    helmetEquipped = active;
    syncLook();
  };

  const setRideVehicle = (kind: RideVehicleKind) => {
    bicycleGroup.visible = kind === 'bike';
    scooterGroup.visible = kind === 'scooter';
    syncLook();
  };

  const setActiveBoost = (kind: BoostKind | null) => {
    activeBoostKind = kind;
    syncLook();
  };

  const setPatrolDuty = (active: boolean, paddleRaised: boolean) => {
    patrolPaddleGroup.visible = active;
    patrolPaddleGroup.rotation.x = paddleRaised ? Math.PI * 0.42 : Math.PI * 0.58;
  };

  let blinkClock = 2.5;
  let blinkPhase = 0; // 0 = open, >0 = blinking down/up
  const updateBlink = (dt: number) => {
    blinkClock -= dt;
    if (blinkClock <= 0 && blinkPhase <= 0) {
      blinkPhase = 0.18;
      blinkClock = 2.8 + Math.random() * 2.2;
    }
    let lidRot = 0.85;
    if (blinkPhase > 0) {
      blinkPhase = Math.max(0, blinkPhase - dt);
      const wave = Math.sin((blinkPhase / 0.18) * Math.PI);
      lidRot = THREE.MathUtils.lerp(0.85, -0.14, wave);
    }
    for (const lid of eyelids) {
      lid.rotation.x = lidRot;
    }
  };

  syncLook();

  return {
    group,
    bodyRoot,
    upperBodyGroup,
    backpackGroup,
    headGroup,
    ponytailGroup,
    redPandaTailGroup,
    redPandaLeftEar,
    redPandaRightEar,
    leftArm,
    leftElbow,
    rightArm,
    rightElbow,
    leftLeg,
    leftKnee,
    rightLeg,
    rightKnee,
    shadow,
    vestGroup,
    bikeHelmet,
    scooterGroup,
    scooterWheels,
    bicycleGroup,
    bicycleWheels,
    skateboardGroup,
    skateboardWheels,
    springShoesGroups,
    patrolPaddleGroup,
    applyAvatar,
    applyEquipment,
    setHelmetOverride,
    setHelmetEquipped,
    setRideVehicle,
    setActiveBoost,
    setPatrolDuty,
    updateBlink,
  };
}

export interface VehicleRig {
  group: THREE.Group;
  wheels: THREE.Mesh[];
  headlightMat: THREE.MeshStandardMaterial;
  halfWidth: number;
  halfDepth: number;
}

export function createCartoonVehicle(kind: VehicleKind, colorHex: number): VehicleRig {
  const group = new THREE.Group();
  const wheels: THREE.Mesh[] = [];

  const bodyMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    roughness: 0.25,
    metalness: 0.15,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xbae6fd,
    roughness: 0.15,
    metalness: 0.25,
  });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3, metalness: 0.7 });
  const bumperMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.35, metalness: 0.5 });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xfef9c3,
    emissive: 0xfef08a,
    emissiveIntensity: 0.65,
    roughness: 0.2,
  });
  const taillightMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xdc2626,
    emissiveIntensity: 0.6,
    roughness: 0.3,
  });

  if (kind === 'scooter') {
    const shadow = createContactShadow(0.9, 0.35);
    group.add(shadow);

    const deck = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.14, 0.55), bodyMat);
    deck.position.y = 0.26;
    deck.castShadow = true;
    group.add(deck);

    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.22, 0.42), tireMat);
    seat.position.set(-0.2, 0.55, 0);
    group.add(seat);

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.88, 10), bumperMat);
    stem.position.set(0.45, 0.68, 0);
    stem.rotation.z = 0.2;
    group.add(stem);

    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.62, 10), tireMat);
    handle.rotation.x = Math.PI / 2;
    handle.position.set(0.36, 1.08, 0);
    group.add(handle);

    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), headlightMat);
    lamp.position.set(0.58, 0.92, 0);
    group.add(lamp);

    const riderBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.16, 0.6, 12),
      new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.7 })
    );
    riderBody.position.set(-0.1, 0.92, 0);
    const riderHelmet = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 14, 14),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 })
    );
    riderHelmet.position.set(-0.08, 1.38, 0);
    group.add(riderBody, riderHelmet);

    const wheelGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.14, 14);
    wheelGeo.rotateX(Math.PI / 2);
    for (const wx of [-0.52, 0.52]) {
      const w = new THREE.Mesh(wheelGeo, tireMat);
      w.position.set(wx, 0.22, 0);
      group.add(w);
      wheels.push(w);
    }

    return { group, wheels, headlightMat, halfWidth: 0.85, halfDepth: 0.45 };
  }

  const isBus = kind === 'bus';
  const isVan = kind === 'van';
  const length = isBus ? 5.0 : isVan ? 3.8 : 3.2;
  const depth = isBus ? 1.85 : 1.65;
  const hullHeight = isBus ? 1.35 : isVan ? 1.15 : 0.72;

  const shadow = createContactShadow(length * 0.52, 0.42);
  shadow.scale.set(1, 1, depth / length);
  group.add(shadow);

  const hull = new THREE.Mesh(new THREE.BoxGeometry(length, hullHeight, depth), bodyMat);
  hull.position.y = 0.36 + hullHeight / 2;
  hull.castShadow = true;
  hull.receiveShadow = true;
  group.add(hull);

  const cabinLength = isBus ? length * 0.92 : isVan ? length * 0.78 : length * 0.56;
  const cabinHeight = isBus ? 0.65 : isVan ? 0.6 : 0.58;
  const cabinOffsetX = isBus ? 0 : isVan ? -0.15 : -0.15;

  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(cabinLength, cabinHeight, depth * 0.88),
    glassMat
  );
  cabin.position.set(cabinOffsetX, 0.36 + hullHeight + cabinHeight / 2 - 0.04, 0);
  cabin.castShadow = true;
  group.add(cabin);

  const roof = new THREE.Mesh(
    new THREE.BoxGeometry(cabinLength * 0.96, 0.1, depth * 0.86),
    bodyMat
  );
  roof.position.set(cabinOffsetX, 0.36 + hullHeight + cabinHeight, 0);
  group.add(roof);

  const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.2, depth * 0.96), bumperMat);
  frontBumper.position.set(length / 2 + 0.04, 0.42, 0);
  const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.2, depth * 0.96), bumperMat);
  rearBumper.position.set(-length / 2 - 0.04, 0.42, 0);
  group.add(frontBumper, rearBumper);

  for (const lz of [-depth * 0.32, depth * 0.32]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.18, 0.26), headlightMat);
    hl.position.set(length / 2 + 0.01, 0.66, lz);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.24), taillightMat);
    tl.position.set(-length / 2 - 0.01, 0.66, lz);
    group.add(hl, tl);
  }

  const wheelGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.24, 16);
  wheelGeo.rotateX(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.26, 12);
  rimGeo.rotateX(Math.PI / 2);

  const wheelX = length * 0.31;
  const wheelZ = depth * 0.48;
  for (const wx of [-wheelX, wheelX]) {
    for (const wz of [-wheelZ, wheelZ]) {
      const wheel = new THREE.Mesh(wheelGeo, tireMat);
      wheel.position.set(wx, 0.34, wz);
      wheel.castShadow = true;
      const rim = new THREE.Mesh(rimGeo, rimMat);
      wheel.add(rim);
      group.add(wheel);
      wheels.push(wheel);
    }
  }

  return { group, wheels, headlightMat, halfWidth: length / 2, halfDepth: depth / 2 };
}

export interface TrafficLightRig {
  group: THREE.Group;
  updatePhase: (phase: LightPhase, elapsedSec: number) => void;
}

export function createTrafficLight(
  greenIconTex: THREE.CanvasTexture,
  redIconTex: THREE.CanvasTexture
): TrafficLightRig {
  const group = new THREE.Group();
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.6 });
  const boxMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45, metalness: 0.25 });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.4, 0.28, 16), poleMat);
  base.position.y = 0.14;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 4.4, 14), poleMat);
  pole.position.y = 2.2;
  pole.castShadow = true;
  group.add(base, pole);

  // Larger, unmistakable Pedestrian Signal Housing with glowing pedestrian icon lenses
  const pedBox = new THREE.Mesh(new THREE.BoxGeometry(0.82, 1.38, 0.46), boxMat);
  pedBox.position.set(0, 2.75, 0);
  pedBox.castShadow = true;
  group.add(pedBox);

  const pedRedMat = new THREE.MeshStandardMaterial({
    map: redIconTex,
    emissiveMap: redIconTex,
    emissive: 0xff2222,
    emissiveIntensity: 0.1,
    roughness: 0.2,
  });
  const pedGreenMat = new THREE.MeshStandardMaterial({
    map: greenIconTex,
    emissiveMap: greenIconTex,
    emissive: 0x22ff66,
    emissiveIntensity: 2.2,
    roughness: 0.2,
  });

  const pedLensGeo = new THREE.PlaneGeometry(0.56, 0.56);
  for (const side of [1, -1]) {
    const redLens = new THREE.Mesh(pedLensGeo, pedRedMat);
    redLens.position.set(0, 3.07, side * 0.24);
    if (side === -1) redLens.rotation.y = Math.PI;

    const greenLens = new THREE.Mesh(pedLensGeo, pedGreenMat);
    greenLens.position.set(0, 2.43, side * 0.24);
    if (side === -1) greenLens.rotation.y = Math.PI;

    group.add(redLens, greenLens);
  }

  // Prominent glowing top beacon orb + ground halo ring matching active pedestrian signal!
  const beaconMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
  const beaconOrb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 16), beaconMat);
  beaconOrb.position.set(0, 4.72, 0);
  group.add(beaconOrb);

  const glowHaloMat = new THREE.MeshBasicMaterial({
    color: 0x22c55e,
    transparent: true,
    opacity: 0.55,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const glowHalo = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.9, 24), glowHaloMat);
  glowHalo.rotation.x = -Math.PI / 2;
  glowHalo.position.y = 0.035;
  group.add(glowHalo);

  // Car Signal Box facing road traffic (+X / -X)
  const carBox = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.05, 0.52), boxMat);
  carBox.position.set(0, 4.05, 0);
  group.add(carBox);

  const carRedMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xff2222,
    emissiveIntensity: 1.8,
    roughness: 0.2,
  });
  const carGreenMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    emissive: 0x22ff66,
    emissiveIntensity: 0.02,
    roughness: 0.2,
  });

  const carLensGeo = new THREE.CircleGeometry(0.18, 16);
  for (const side of [1, -1]) {
    const cRed = new THREE.Mesh(carLensGeo, carRedMat);
    cRed.position.set(side * 0.24, 4.28, 0);
    cRed.rotation.y = side * (Math.PI / 2);
    const cGreen = new THREE.Mesh(carLensGeo, carGreenMat);
    cGreen.position.set(side * 0.24, 3.82, 0);
    cGreen.rotation.y = side * (Math.PI / 2);
    group.add(cRed, cGreen);
  }

  const updatePhase = (phase: LightPhase, elapsedSec: number) => {
    const blinkOn = Math.floor(elapsedSec * 5.5) % 2 === 0;
    if (phase === 'green') {
      pedGreenMat.color.setHex(0xffffff);
      pedGreenMat.emissiveIntensity = 2.8;
      pedRedMat.color.setHex(0x1f2430);
      pedRedMat.emissiveIntensity = 0.02;

      carRedMat.color.setHex(0xef4444);
      carRedMat.emissiveIntensity = 2.0;
      carGreenMat.color.setHex(0x1f2430);
      carGreenMat.emissiveIntensity = 0.02;

      beaconMat.color.setHex(0x4ade80);
      glowHaloMat.color.setHex(0x22c55e);
      glowHaloMat.opacity = 0.68;
    } else if (phase === 'blinking') {
      pedGreenMat.color.setHex(blinkOn ? 0xffffff : 0x1f2430);
      pedGreenMat.emissiveIntensity = blinkOn ? 2.8 : 0.04;
      pedRedMat.color.setHex(0x1f2430);
      pedRedMat.emissiveIntensity = 0.02;

      carRedMat.color.setHex(0xef4444);
      carRedMat.emissiveIntensity = 2.0;
      carGreenMat.color.setHex(0x1f2430);
      carGreenMat.emissiveIntensity = 0.02;

      beaconMat.color.setHex(blinkOn ? 0xfacc15 : 0x166534);
      glowHaloMat.color.setHex(0xfacc15);
      glowHaloMat.opacity = blinkOn ? 0.72 : 0.18;
    } else {
      pedGreenMat.color.setHex(0x1f2430);
      pedGreenMat.emissiveIntensity = 0.02;
      pedRedMat.color.setHex(0xffffff);
      pedRedMat.emissiveIntensity = 2.8;

      carRedMat.color.setHex(0x1f2430);
      carRedMat.emissiveIntensity = 0.02;
      carGreenMat.color.setHex(0x22c55e);
      carGreenMat.emissiveIntensity = 2.0;

      beaconMat.color.setHex(0xef4444);
      glowHaloMat.color.setHex(0xef4444);
      glowHaloMat.opacity = 0.68;
    }
  };

  return { group, updatePhase };
}

export function createRoadSign(
  _kind: SignKind,
  signTex: THREE.CanvasTexture
): { group: THREE.Group; ring: THREE.Mesh } {
  const group = new THREE.Group();
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.35, metalness: 0.7 });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.18, 12), metalMat);
  base.position.y = 0.09;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.6, 12), metalMat);
  pole.position.y = 1.3;
  pole.castShadow = true;
  group.add(base, pole);

  const plateMat = new THREE.MeshStandardMaterial({
    map: signTex,
    transparent: true,
    alphaTest: 0.25,
    roughness: 0.4,
    side: THREE.DoubleSide,
  });
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.15), plateMat);
  plate.position.set(0, 2.55, 0.07);
  plate.castShadow = true;
  group.add(plate);

  const backing = new THREE.Mesh(
    new THREE.CircleGeometry(0.52, 16),
    new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.5, metalness: 0.5 })
  );
  backing.position.set(0, 2.55, 0.04);
  backing.rotation.y = Math.PI;
  group.add(backing);

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(1.15, 1.45, 32),
    new THREE.MeshBasicMaterial({
      color: 0xfacc15,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.04;
  group.add(ring);

  return { group, ring };
}

export interface BuildingBuildOptions {
  wallBumpMap?: THREE.Texture;
  stoneMap?: THREE.CanvasTexture;
  stoneBumpMap?: THREE.Texture;
  roofMap?: THREE.CanvasTexture;
  roofBumpMap?: THREE.Texture;
  woodBumpMap?: THREE.Texture;
  shopSignTex?: THREE.CanvasTexture;
  roofStyle?: 'pitched' | 'modern';
  isCommercial?: boolean;
  isSchool?: boolean;
}

export function createBuilding(
  width: number,
  depth: number,
  height: number,
  facadeTex: THREE.CanvasTexture,
  roofColor: number,
  awningColor: number,
  options: BuildingBuildOptions = {}
): THREE.Group {
  const group = new THREE.Group();
  const isSchool = Boolean(options.isSchool);
  const isCommercial = Boolean(options.isCommercial ?? !isSchool);
  const roofStyle = options.roofStyle ?? (isSchool ? 'pitched' : 'modern');

  const wallMat = new THREE.MeshStandardMaterial({
    map: facadeTex,
    bumpMap: options.wallBumpMap,
    bumpScale: options.wallBumpMap ? 0.045 : 0,
    color: 0xffffff,
    roughness: 0.82,
    metalness: 0.02,
  });

  const stoneMat = new THREE.MeshStandardMaterial({
    map: options.stoneMap,
    bumpMap: options.stoneBumpMap,
    bumpScale: options.stoneBumpMap ? 0.06 : 0,
    color: options.stoneMap ? 0xffffff : 0xe2dcd0,
    roughness: 0.88,
  });

  const corniceMat = new THREE.MeshStandardMaterial({
    color: 0xf1ece1,
    roughness: 0.72,
  });

  const trimMat = new THREE.MeshStandardMaterial({
    color: roofColor,
    roughness: 0.5,
  });

  const shutterMat = new THREE.MeshStandardMaterial({
    color: awningColor,
    roughness: 0.58,
  });

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x1e3a5f,
    roughness: 0.08,
    metalness: 0.18,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    envMapIntensity: 1.85,
  });

  const interiorGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.35,
    roughness: 0.5,
  });

  const metalDarkMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.38,
    metalness: 0.65,
  });

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    roughness: 0.28,
    metalness: 0.8,
  });

  const plinthH = Math.min(2.85, height * 0.38);
  const upperH = Math.max(2.2, height - plinthH);

  // Dark granite base curb (tightly tucked so sidewalk footprint is unchanged)
  const baseCurb = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.08, 0.24, depth + 0.08),
    new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85 })
  );
  baseCurb.position.y = 0.12;
  baseCurb.receiveShadow = true;
  group.add(baseCurb);

  // Ground-floor ashlar stone plinth
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(width + 0.04, plinthH, depth + 0.04), stoneMat);
  plinth.position.y = plinthH / 2;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  group.add(plinth);

  // Stringcourse belt molding between ground stone & upper stucco
  const belt = new THREE.Mesh(new THREE.BoxGeometry(width + 0.18, 0.16, depth + 0.18), corniceMat);
  belt.position.y = plinthH + 0.06;
  belt.castShadow = true;
  group.add(belt);

  // Upper stucco/plaster facade
  const upperBody = new THREE.Mesh(new THREE.BoxGeometry(width, upperH, depth), wallMat);
  upperBody.position.y = plinthH + upperH / 2;
  upperBody.castShadow = true;
  upperBody.receiveShadow = true;
  group.add(upperBody);

  // Helper to stamp a 3D recessed framed window with sill & optional shutters
  const addWindowBay = (
    wx: number,
    wy: number,
    wz: number,
    rotY: number,
    wWin: number,
    hWin: number,
    withShutters: boolean,
    warmLit = false
  ) => {
    const winGroup = new THREE.Group();
    winGroup.position.set(wx, wy, wz);
    winGroup.rotation.y = rotY;

    const frameTop = new THREE.Mesh(new THREE.BoxGeometry(wWin + 0.24, 0.11, 0.14), corniceMat);
    frameTop.position.set(0, hWin / 2 + 0.055, 0.04);
    const frameBot = new THREE.Mesh(new THREE.BoxGeometry(wWin + 0.28, 0.12, 0.2), corniceMat);
    frameBot.position.set(0, -hWin / 2 - 0.06, 0.07);
    const sideGeo = new THREE.BoxGeometry(0.11, hWin, 0.13);
    const frameL = new THREE.Mesh(sideGeo, corniceMat);
    frameL.position.set(-wWin / 2 - 0.055, 0, 0.035);
    const frameR = new THREE.Mesh(sideGeo, corniceMat);
    frameR.position.set(wWin / 2 + 0.055, 0, 0.035);

    const backing = new THREE.Mesh(
      new THREE.PlaneGeometry(wWin, hWin),
      warmLit ? interiorGlowMat : metalDarkMat
    );
    backing.position.z = 0.012;

    const pane = new THREE.Mesh(new THREE.BoxGeometry(wWin, hWin, 0.04), glassMat);
    pane.position.z = 0.032;

    const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.05, hWin, 0.065), corniceMat);
    mullionV.position.z = 0.05;
    const mullionH = new THREE.Mesh(new THREE.BoxGeometry(wWin, 0.05, 0.065), corniceMat);
    mullionH.position.set(0, 0.08, 0.05);

    winGroup.add(frameTop, frameBot, frameL, frameR, backing, pane, mullionV, mullionH);

    if (withShutters) {
      const shGeo = new THREE.BoxGeometry(0.28, hWin - 0.04, 0.07);
      const shL = new THREE.Mesh(shGeo, shutterMat);
      shL.position.set(-wWin / 2 - 0.22, 0, 0.04);
      const shR = new THREE.Mesh(shGeo, shutterMat);
      shR.position.set(wWin / 2 + 0.22, 0, 0.04);
      winGroup.add(shL, shR);
    }

    group.add(winGroup);
  };

  // Floor layout above plinth
  const floorsAbove = height >= 9.6 ? 2 : 1;
  const frontCols = isSchool ? [-4.6, -2.2, 2.2, 4.6] : width >= 8.2 ? [-2.5, 0, 2.5] : [-1.85, 1.85];

  for (let f = 0; f < floorsAbove; f++) {
    const wy = plinthH + 1.55 + f * 2.75;
    if (wy + 0.9 > height) continue;
    for (const wx of frontCols) {
      addWindowBay(wx, wy, depth / 2, 0, isSchool ? 1.15 : 1.05, 1.35, !isSchool && f === floorsAbove - 1, (f + Math.round(wx)) % 2 === 0);
    }
    // Side windows along ±X
    const sideOffsets = depth >= 7 ? [-1.65, 1.65] : [0];
    for (const sz of sideOffsets) {
      addWindowBay(width / 2, wy, sz, Math.PI / 2, 1.0, 1.28, false);
      addWindowBay(-width / 2, wy, sz, -Math.PI / 2, 1.0, 1.28, false);
    }
  }

  // Projecting upper-floor balcony (above y = 3.1m so pedestrian space underneath is unobstructed)
  if (!isSchool && height >= 7.6) {
    const balcY = plinthH + 0.55;
    const balcW = Math.min(3.4, width * 0.48);
    const balcD = 0.58;
    const slab = new THREE.Mesh(new THREE.BoxGeometry(balcW, 0.14, balcD), corniceMat);
    slab.position.set(0, balcY, depth / 2 + balcD / 2);
    slab.castShadow = true;
    slab.receiveShadow = true;
    group.add(slab);

    const railY = balcY + 0.65;
    const railFront = new THREE.Mesh(new THREE.BoxGeometry(balcW, 0.055, 0.055), metalDarkMat);
    railFront.position.set(0, railY, depth / 2 + balcD - 0.04);
    const railSideGeo = new THREE.BoxGeometry(0.055, 0.055, balcD);
    const railL = new THREE.Mesh(railSideGeo, metalDarkMat);
    railL.position.set(-balcW / 2 + 0.03, railY, depth / 2 + balcD / 2);
    const railR = new THREE.Mesh(railSideGeo, metalDarkMat);
    railR.position.set(balcW / 2 - 0.03, railY, depth / 2 + balcD / 2);
    group.add(railFront, railL, railR);

    const balusterGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.62, 6);
    const postCount = 5;
    for (let p = 0; p < postCount; p++) {
      const px = -balcW / 2 + 0.1 + (p / (postCount - 1)) * (balcW - 0.2);
      const post = new THREE.Mesh(balusterGeo, metalDarkMat);
      post.position.set(px, balcY + 0.34, depth / 2 + balcD - 0.04);
      group.add(post);
    }

    // Balcony flower box
    const pot = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.2, 0.22),
      new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.78 })
    );
    pot.position.set(0, balcY + 0.74, depth / 2 + balcD - 0.04);
    const leaf = new THREE.Mesh(
      new THREE.BoxGeometry(0.88, 0.14, 0.18),
      new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.75 })
    );
    leaf.position.set(0, balcY + 0.87, depth / 2 + balcD - 0.04);
    group.add(pot, leaf);
    for (const fx of [-0.26, 0, 0.26]) {
      const bloom = new THREE.Mesh(
        new THREE.SphereGeometry(0.075, 7, 7),
        new THREE.MeshStandardMaterial({ color: roofColor, roughness: 0.45 })
      );
      bloom.position.set(fx, balcY + 0.96, depth / 2 + balcD - 0.04);
      group.add(bloom);
    }
  }

  // Ground-floor entrance: stone step, recessed vestibule & framed double glass doors
  const doorW = isSchool ? 2.2 : 1.55;
  const doorH = isSchool ? 2.35 : 2.15;
  const doorStep = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.55, 0.12, 0.34), stoneMat);
  doorStep.position.set(0, 0.06, depth / 2 + 0.12);
  doorStep.receiveShadow = true;

  const doorSurround = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.34, doorH + 0.2, 0.14), corniceMat);
  doorSurround.position.set(0, doorH / 2 + 0.1, depth / 2 + 0.04);

  const warmLobby = new THREE.Mesh(new THREE.PlaneGeometry(doorW, doorH), interiorGlowMat);
  warmLobby.position.set(0, doorH / 2 + 0.08, depth / 2 + 0.075);

  const glassDoor = new THREE.Mesh(new THREE.BoxGeometry(doorW - 0.08, doorH - 0.08, 0.05), glassMat);
  glassDoor.position.set(0, doorH / 2 + 0.08, depth / 2 + 0.095);

  const doorDivider = new THREE.Mesh(new THREE.BoxGeometry(0.06, doorH - 0.08, 0.07), metalDarkMat);
  doorDivider.position.set(0, doorH / 2 + 0.08, depth / 2 + 0.11);

  group.add(doorStep, doorSurround, warmLobby, glassDoor, doorDivider);

  for (const hx of [-0.14, 0.14]) {
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.32, 8), brassMat);
    handle.position.set(hx, 1.08, depth / 2 + 0.14);
    group.add(handle);
  }

  // Ground-floor shopfront side display windows when wide enough
  if (width >= 6.8 && !isSchool) {
    for (const sx of [-width * 0.31, width * 0.31]) {
      addWindowBay(sx, 1.42, depth / 2, 0, 1.45, 1.38, false, true);
    }
  } else if (isSchool) {
    for (const sx of [-4.6, -2.4, 2.4, 4.6]) {
      addWindowBay(sx, 1.5, depth / 2, 0, 1.2, 1.42, false, true);
    }
  }

  // Striped fabric awning (elevated above y = 2.55m, compact overhang <= 0.85m)
  const awningW = isSchool ? 4.4 : Math.min(width * 0.72, 4.6);
  const stripeCount = 5;
  const stripeW = awningW / stripeCount;
  const creamCanvasMat = new THREE.MeshPhysicalMaterial({
    color: 0xf8fafc,
    roughness: 0.78,
    sheen: 0.35,
    bumpMap: options.wallBumpMap,
    bumpScale: options.wallBumpMap ? 0.02 : 0,
  });
  const colorCanvasMat = new THREE.MeshPhysicalMaterial({
    color: awningColor,
    roughness: 0.72,
    sheen: 0.4,
    bumpMap: options.wallBumpMap,
    bumpScale: options.wallBumpMap ? 0.02 : 0,
  });

  const awningGroup = new THREE.Group();
  awningGroup.position.set(0, 2.56, depth / 2 + 0.42);
  awningGroup.rotation.x = 0.24;
  for (let i = 0; i < stripeCount; i++) {
    const slat = new THREE.Mesh(
      new THREE.BoxGeometry(stripeW + 0.01, 0.12, 0.84),
      i % 2 === 0 ? colorCanvasMat : creamCanvasMat
    );
    slat.position.x = -awningW / 2 + stripeW * (i + 0.5);
    slat.castShadow = true;
    awningGroup.add(slat);
  }
  const valance = new THREE.Mesh(new THREE.BoxGeometry(awningW, 0.16, 0.05), colorCanvasMat);
  valance.position.set(0, -0.08, 0.4);
  valance.rotation.x = -0.24;
  awningGroup.add(valance);
  group.add(awningGroup);

  // Hebrew storefront / school sign board mounted above awning
  if (options.shopSignTex && (isCommercial || isSchool)) {
    const signW = isSchool ? 4.8 : Math.min(width * 0.64, 4.0);
    const signH = isSchool ? 1.05 : 0.86;
    const signBoard = new THREE.Mesh(
      new THREE.BoxGeometry(signW, signH, 0.12),
      metalDarkMat
    );
    signBoard.position.set(0, 2.98, depth / 2 + 0.09);
    const signFace = new THREE.Mesh(
      new THREE.PlaneGeometry(signW - 0.12, signH - 0.12),
      new THREE.MeshStandardMaterial({
        map: options.shopSignTex,
        roughness: 0.35,
      })
    );
    signFace.position.set(0, 2.98, depth / 2 + 0.155);
    group.add(signBoard, signFace);
  }

  // Moulded Top Cornice
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(width + 0.36, 0.34, depth + 0.36), corniceMat);
  cornice.position.y = height + 0.14;
  cornice.castShadow = true;
  group.add(cornice);

  if (roofStyle === 'pitched') {
    // Terracotta / Slate hipped roof + brick chimney
    const roofMat = new THREE.MeshStandardMaterial({
      map: options.roofMap,
      bumpMap: options.roofBumpMap,
      bumpScale: options.roofBumpMap ? 0.08 : 0,
      color: options.roofMap ? 0xffffff : roofColor,
      roughness: 0.68,
    });
    const hipRoof = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.72, 1.95, 4), roofMat);
    hipRoof.rotation.y = Math.PI / 4;
    hipRoof.scale.set(width + 0.3, 1, depth + 0.3);
    hipRoof.position.y = height + 1.25;
    hipRoof.castShadow = true;
    hipRoof.receiveShadow = true;
    group.add(hipRoof);

    const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.35, 0.75), stoneMat);
    chimney.position.set(width * 0.28, height + 1.7, -depth * 0.18);
    chimney.castShadow = true;
    const chimneyCap = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.14, 0.92), corniceMat);
    chimneyCap.position.set(width * 0.28, height + 2.4, -depth * 0.18);
    group.add(chimney, chimneyCap);

    // Schoolhouse pediment clock
    if (isSchool) {
      const clockFrame = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.16, 20), corniceMat);
      clockFrame.rotation.x = Math.PI / 2;
      clockFrame.position.set(0, height + 0.75, depth / 2 + 0.14);
      const clockFace = new THREE.Mesh(
        new THREE.CircleGeometry(0.5, 20),
        new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.35 })
      );
      clockFace.position.set(0, height + 0.75, depth / 2 + 0.23);
      const handH = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.28, 0.02), metalDarkMat);
      handH.position.set(0, height + 0.86, depth / 2 + 0.24);
      const handM = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.045, 0.02), trimMat);
      handM.position.set(0.14, height + 0.75, depth / 2 + 0.24);
      group.add(clockFrame, clockFace, handH, handM);
    }
  } else {
    // Modern terraced parapet + penthouse access + solar water heater (דוד שמש)
    const parapetCap = new THREE.Mesh(new THREE.BoxGeometry(width + 0.24, 0.38, depth + 0.24), trimMat);
    parapetCap.position.y = height + 0.45;
    parapetCap.castShadow = true;
    group.add(parapetCap);

    const penthouse = new THREE.Mesh(new THREE.BoxGeometry(width * 0.34, 1.2, depth * 0.32), wallMat);
    penthouse.position.set(-width * 0.2, height + 0.95, -depth * 0.15);
    penthouse.castShadow = true;
    const pentRoof = new THREE.Mesh(new THREE.BoxGeometry(width * 0.38, 0.14, depth * 0.36), corniceMat);
    pentRoof.position.set(-width * 0.2, height + 1.6, -depth * 0.15);
    group.add(penthouse, pentRoof);

    // Solar water heater tank & angled collector
    const boilerTank = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.28, 1.15, 14),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35, metalness: 0.15 })
    );
    boilerTank.rotation.z = Math.PI / 2;
    boilerTank.position.set(width * 0.22, height + 1.05, -depth * 0.05);
    boilerTank.castShadow = true;

    const solarPanel = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 0.08, 0.85),
      new THREE.MeshPhysicalMaterial({
        color: 0x1e3a8a,
        roughness: 0.12,
        metalness: 0.4,
        clearcoat: 1.0,
      })
    );
    solarPanel.position.set(width * 0.22, height + 0.78, depth * 0.16);
    solarPanel.rotation.x = 0.45;
    group.add(boilerTank, solarPanel);
  }

  return group;
}

export type TreePalette = 'green' | 'lime' | 'pink' | 'purple';

export function createTree(scale = 1, palette: TreePalette = 'green'): THREE.Group {
  const group = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 });
  const leafColor =
    palette === 'pink'
      ? 0xf472b6
      : palette === 'purple'
        ? 0xa855f7
        : palette === 'lime'
          ? 0x84cc16
          : 0x22c55e;
  const leafTopColor =
    palette === 'pink'
      ? 0xfbcfe8
      : palette === 'purple'
        ? 0xd8b4fe
        : palette === 'lime'
          ? 0xbef264
          : 0x4ade80;

  const leafMat = new THREE.MeshStandardMaterial({ color: leafColor, roughness: 0.76 });
  const leafTopMat = new THREE.MeshStandardMaterial({ color: leafTopColor, roughness: 0.7 });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 1.8, 10), trunkMat);
  trunk.position.y = 0.9;
  trunk.castShadow = true;
  group.add(trunk);

  const canopy1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.25, 1), leafMat);
  canopy1.position.y = 2.4;
  canopy1.castShadow = true;
  const canopy2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95, 1), leafTopMat);
  canopy2.position.set(0.35, 3.25, 0.2);
  canopy2.castShadow = true;
  group.add(canopy1, canopy2);

  group.scale.setScalar(scale);
  return group;
}

export function createFlowerClusterMesh(accentHex = 0xf43f5e): THREE.Group {
  const group = new THREE.Group();
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.8 });
  const petalMat = new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.45 });
  const centerMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.2,
    roughness: 0.35,
  });

  const mound = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 0.14, 10), leafMat);
  mound.position.y = 0.07;
  mound.receiveShadow = true;
  group.add(mound);

  const spots: Array<[number, number, number]> = [
    [-0.22, 0.22, -0.14],
    [0.2, 0.25, -0.1],
    [0, 0.28, 0.2],
    [-0.08, 0.2, -0.32],
  ];
  for (const [fx, fy, fz] of spots) {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, fy, 6), leafMat);
    stem.position.set(fx, fy / 2 + 0.06, fz);
    const blossom = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 0), petalMat);
    blossom.position.set(fx, fy + 0.1, fz);
    const bud = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 6), centerMat);
    bud.position.set(fx, fy + 0.15, fz);
    group.add(stem, blossom, bud);
  }

  return group;
}

export function createGoalArch(
  bannerTex: THREE.CanvasTexture,
  pillarColor: number
): THREE.Group {
  const group = new THREE.Group();
  const pillarMat = new THREE.MeshStandardMaterial({ color: pillarColor, roughness: 0.45 });
  const baseMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.65 });

  for (const sx of [-4.2, 4.2]) {
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.4, 0.85), baseMat);
    base.position.set(sx, 0.2, 0);
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 4.5, 14), pillarMat);
    pillar.position.set(sx, 2.45, 0);
    pillar.castShadow = true;
    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(0.4, 14, 14),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35, metalness: 0.2 })
    );
    cap.position.set(sx, 4.8, 0);
    group.add(base, pillar, cap);
  }

  const banner = new THREE.Mesh(
    new THREE.BoxGeometry(9.0, 1.55, 0.32),
    new THREE.MeshStandardMaterial({ map: bannerTex, color: 0xffffff, roughness: 0.4 })
  );
  banner.position.set(0, 4.0, 0);
  banner.castShadow = true;
  group.add(banner);

  return group;
}

export function createStarPickupMesh(): THREE.Group {
  const group = new THREE.Group();
  const starShape = new THREE.Shape();
  const outer = 0.55;
  const inner = 0.25;
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) starShape.moveTo(x, y);
    else starShape.lineTo(x, y);
  }
  starShape.closePath();

  const geo = new THREE.ExtrudeGeometry(starShape, {
    depth: 0.16,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.05,
    bevelSegments: 2,
  });
  geo.center();

  const mat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.45,
    roughness: 0.2,
    metalness: 0.45,
  });
  const star = new THREE.Mesh(geo, mat);
  star.position.y = 1.05;
  star.castShadow = true;
  group.add(star);

  const shadow = createContactShadow(0.45, 0.32);
  group.add(shadow);

  return group;
}

export function createVestPickupMesh(): THREE.Group {
  const group = new THREE.Group();
  const vestMat = new THREE.MeshStandardMaterial({
    color: 0xd9f99d,
    emissive: 0xa3e635,
    emissiveIntensity: 0.9,
    roughness: 0.3,
  });
  const stripMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xfef08a,
    emissiveIntensity: 1.1,
  });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.38, 0.72, 14), vestMat);
  body.position.y = 1.05;
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.14, 14), stripMat);
  band.position.y = 1.05;
  const shadow = createContactShadow(0.55, 0.35);
  group.add(body, band, shadow);
  return group;
}

export function createHelmetStationMesh(isExit: boolean): THREE.Group {
  const group = new THREE.Group();
  const postMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.4 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.55, 0.15, 16), postMat);
  base.position.y = 0.075;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.3, 12), postMat);
  pole.position.y = 0.65;
  const cap = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.6),
    new THREE.MeshStandardMaterial({
      color: isExit ? 0x22c55e : 0x06b6d4,
      emissive: isExit ? 0x16a34a : 0x0891b2,
      emissiveIntensity: 0.6,
      roughness: 0.25,
    })
  );
  cap.position.y = 1.35;
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.9, 1.15, 24),
    new THREE.MeshBasicMaterial({
      color: isExit ? 0x4ade80 : 0x38bdf8,
      transparent: true,
      opacity: 0.75,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.035;
  group.add(base, pole, cap, ring);
  return group;
}

export function createCrossingGuard(
  stopTex: THREE.CanvasTexture,
  fabricBumpMap?: THREE.Texture
): {
  group: THREE.Group;
  paddleArm: THREE.Group;
} {
  const group = new THREE.Group();
  const shadow = createContactShadow(0.65, 0.4);
  group.add(shadow);

  const skinMat = new THREE.MeshPhysicalMaterial({
    color: 0xf4c29d,
    roughness: 0.62,
    sheen: 0.22,
    sheenColor: new THREE.Color(0xffe7d6),
  });
  const vestMat = new THREE.MeshPhysicalMaterial({
    color: 0xfacc15,
    emissive: 0xeab308,
    emissiveIntensity: 0.28,
    roughness: 0.55,
    sheen: 0.4,
    bumpMap: fabricBumpMap,
    bumpScale: fabricBumpMap ? 0.03 : 0,
  });
  const shirtMat = new THREE.MeshPhysicalMaterial({
    color: 0x1e40af,
    roughness: 0.68,
    sheen: 0.35,
    bumpMap: fabricBumpMap,
    bumpScale: fabricBumpMap ? 0.03 : 0,
  });
  const pantsMat = new THREE.MeshPhysicalMaterial({
    color: 0x1e293b,
    roughness: 0.76,
    sheen: 0.25,
    bumpMap: fabricBumpMap,
    bumpScale: fabricBumpMap ? 0.03 : 0,
  });
  const reflectiveMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    emissive: 0xfef08a,
    emissiveIntensity: 0.5,
    roughness: 0.2,
    metalness: 0.45,
  });
  const capMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.42 });
  const visorMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3 });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.38 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.72 });
  const scleraMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.14, clearcoat: 1.0 });
  const pupilMat = new THREE.MeshPhysicalMaterial({ color: 0x0f172a, roughness: 0.1, clearcoat: 1.0 });

  // Articulated legs + patrol boots
  for (const sx of [-0.14, 0.14]) {
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.46, 6, 12), pantsMat);
    leg.position.set(sx, 0.42, 0);
    leg.castShadow = true;
    const boot = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.14, 6, 10), bootMat);
    boot.rotation.x = Math.PI / 2;
    boot.position.set(sx, 0.085, -0.04);
    boot.castShadow = true;
    group.add(leg, boot);
  }

  // Contoured torso + collar + safety vest + belt
  const shirtBase = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.24, 0.68, 16), shirtMat);
  shirtBase.position.y = 1.08;
  shirtBase.castShadow = true;
  const vest = new THREE.Mesh(new THREE.CylinderGeometry(0.295, 0.27, 0.58, 16), vestMat);
  vest.position.y = 1.06;
  vest.castShadow = true;

  const stripLow = new THREE.Mesh(new THREE.CylinderGeometry(0.285, 0.278, 0.07, 16), reflectiveMat);
  stripLow.position.y = 0.88;
  const stripMid = new THREE.Mesh(new THREE.CylinderGeometry(0.298, 0.292, 0.07, 16), reflectiveMat);
  stripMid.position.y = 1.08;
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.255, 0.255, 0.08, 16), bootMat);
  belt.position.y = 0.75;
  const buckle = new THREE.Mesh(
    new THREE.BoxGeometry(0.09, 0.075, 0.05),
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.8, roughness: 0.25 })
  );
  buckle.position.set(0, 0.75, -0.25);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.11, 0.16, 12), skinMat);
  neck.position.y = 1.46;

  // Sculpted face & peaked cap facing -Z (toward approaching pedestrians)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.72, 0);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.26, 20, 18), skinMat);
  skull.scale.set(0.94, 1.04, 0.96);
  skull.castShadow = true;
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 10), skinMat);
  nose.scale.set(0.85, 1.1, 1.15);
  nose.position.set(0, -0.02, -0.245);
  const smileCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-0.07, -0.09, -0.23),
    new THREE.Vector3(0, -0.125, -0.25),
    new THREE.Vector3(0.07, -0.09, -0.23)
  );
  const smile = new THREE.Mesh(
    new THREE.TubeGeometry(smileCurve, 10, 0.014, 6, false),
    new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.45 })
  );
  headGroup.add(skull, nose, smile);

  for (const sx of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), skinMat);
    ear.scale.set(0.55, 1.05, 0.8);
    ear.position.set(sx * 0.24, -0.01, 0.01);
    const ew = new THREE.Mesh(new THREE.SphereGeometry(0.046, 12, 10), scleraMat);
    ew.scale.set(1.0, 1.15, 0.7);
    ew.position.set(sx * 0.095, 0.035, -0.22);
    const ep = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 10), pupilMat);
    ep.position.set(sx * 0.092, 0.035, -0.248);
    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.015, 0.065, 4, 8), hairMat);
    brow.rotation.z = Math.PI / 2 + sx * 0.1;
    brow.position.set(sx * 0.095, 0.105, -0.225);
    headGroup.add(ear, ew, ep, brow);
  }

  const hairBack = new THREE.Mesh(
    new THREE.SphereGeometry(0.265, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
    hairMat
  );
  hairBack.rotation.x = 0.35;
  hairBack.position.set(0, 0.03, 0.02);

  const capCrown = new THREE.Mesh(
    new THREE.CylinderGeometry(0.285, 0.265, 0.16, 18),
    capMat
  );
  capCrown.position.set(0, 0.16, 0.01);
  capCrown.castShadow = true;
  const capTop = new THREE.Mesh(new THREE.SphereGeometry(0.282, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.4), capMat);
  capTop.scale.y = 0.45;
  capTop.position.set(0, 0.22, 0.01);
  const capBand = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.055, 18), visorMat);
  capBand.position.set(0, 0.09, 0.01);
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 0.028, 16, 1, false, -Math.PI * 0.42, Math.PI * 0.84), visorMat);
  brim.rotation.y = Math.PI;
  brim.position.set(0, 0.08, -0.14);
  const badge = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.04, 0),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.75, roughness: 0.25 })
  );
  badge.scale.z = 0.35;
  badge.position.set(0, 0.165, -0.275);
  headGroup.add(hairBack, capCrown, capTop, capBand, brim, badge);

  // Relaxed right arm
  const rightArm = new THREE.Group();
  rightArm.position.set(0.35, 1.32, 0);
  const rUpper = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.22, 6, 10), shirtMat);
  rUpper.position.y = -0.15;
  const rFore = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.2, 6, 10), skinMat);
  rFore.position.set(0, -0.36, -0.04);
  rFore.rotation.x = 0.22;
  const rHand = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 10), skinMat);
  rHand.position.set(0, -0.49, -0.07);
  rightArm.add(rUpper, rFore, rHand);

  // Left arm holding double-sided STOP paddle
  const paddleArm = new THREE.Group();
  paddleArm.position.set(-0.36, 1.34, 0);
  const lUpper = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.24, 6, 10), vestMat);
  lUpper.position.y = 0.14;
  const lHand = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 10), skinMat);
  lHand.position.y = 0.32;
  const stick = new THREE.Mesh(
    new THREE.CylinderGeometry(0.028, 0.028, 0.72, 10),
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.7, roughness: 0.25 })
  );
  stick.position.y = 0.65;
  const paddleMat = new THREE.MeshStandardMaterial({
    map: stopTex,
    transparent: true,
    alphaTest: 0.25,
    side: THREE.DoubleSide,
    roughness: 0.35,
  });
  const paddle = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.7), paddleMat);
  paddle.position.y = 1.12;
  paddleArm.add(lUpper, lHand, stick, paddle);

  group.add(shirtBase, vest, stripLow, stripMid, belt, buckle, neck, headGroup, rightArm, paddleArm);
  return { group, paddleArm };
}

export function createPedestrianNpc(
  shirtHex: number,
  variantIndex = 0,
  fabricBumpMap?: THREE.Texture
): {
  group: THREE.Group;
  leftLeg: THREE.Object3D;
  rightLeg: THREE.Object3D;
  leftArm: THREE.Object3D;
  rightArm: THREE.Object3D;
} {
  const group = new THREE.Group();
  const shadow = createContactShadow(0.48, 0.34);
  group.add(shadow);

  const skinPalette = [0xfdcba6, 0xf2b98e, 0xd99b72, 0xffe0c4];
  const pantsPalette = [0x334155, 0x1e3a8a, 0x475569, 0x3f2e21];
  const hairPalette = [0x1e293b, 0x451a03, 0x92400e, 0x0f172a];

  const v = Math.abs(variantIndex);
  const skinMat = new THREE.MeshPhysicalMaterial({
    color: skinPalette[v % skinPalette.length],
    roughness: 0.62,
    sheen: 0.2,
    sheenColor: new THREE.Color(0xffe7d6),
  });
  const shirtMat = new THREE.MeshPhysicalMaterial({
    color: shirtHex,
    roughness: 0.66,
    sheen: 0.4,
    bumpMap: fabricBumpMap,
    bumpScale: fabricBumpMap ? 0.032 : 0,
  });
  const pantsMat = new THREE.MeshPhysicalMaterial({
    color: pantsPalette[v % pantsPalette.length],
    roughness: 0.76,
    sheen: 0.22,
    bumpMap: fabricBumpMap,
    bumpScale: fabricBumpMap ? 0.028 : 0,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: hairPalette[v % hairPalette.length],
    roughness: 0.72,
  });
  const shoeMat = new THREE.MeshPhysicalMaterial({
    color: v % 2 === 0 ? 0xf8fafc : 0x1e293b,
    roughness: 0.36,
    clearcoat: 0.35,
  });
  const scleraMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.14, clearcoat: 1.0 });
  const pupilMat = new THREE.MeshPhysicalMaterial({ color: 0x0f172a, roughness: 0.1, clearcoat: 1.0 });

  // Hip-pivoted articulated legs + sneakers
  const buildLeg = (xOff: number) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(xOff, 0.58, 0);
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.088, 0.34, 6, 10), pantsMat);
    thigh.position.y = -0.24;
    thigh.castShadow = true;
    const sneaker = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.11, 6, 10), shoeMat);
    sneaker.rotation.x = Math.PI / 2;
    sneaker.position.set(0, -0.5, -0.035);
    sneaker.castShadow = true;
    legPivot.add(thigh, sneaker);
    return legPivot;
  };
  const leftLeg = buildLeg(-0.125);
  const rightLeg = buildLeg(0.125);

  // Contoured torso + collar
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.195, 0.56, 16), shirtMat);
  torso.position.y = 0.88;
  torso.castShadow = true;
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.028, 8, 16), shirtMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 1.15;

  // Articulated arms with hands
  const buildArm = (xOff: number) => {
    const armPivot = new THREE.Group();
    armPivot.position.set(xOff, 1.1, 0);
    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.064, 0.18, 6, 10), shirtMat);
    sleeve.position.y = -0.11;
    sleeve.castShadow = true;
    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.17, 6, 10), skinMat);
    forearm.position.y = -0.29;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.058, 10, 10), skinMat);
    hand.position.y = -0.41;
    armPivot.add(sleeve, forearm, hand);
    return armPivot;
  };
  const leftArm = buildArm(-0.27);
  const rightArm = buildArm(0.27);

  // Neck + sculpted head
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.095, 0.13, 10), skinMat);
  neck.position.y = 1.2;

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.43, 0);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.225, 18, 16), skinMat);
  skull.scale.set(0.94, 1.04, 0.96);
  skull.castShadow = true;
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), skinMat);
  nose.position.set(0, -0.02, -0.215);
  const smileCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-0.06, -0.08, -0.2),
    new THREE.Vector3(0, -0.11, -0.22),
    new THREE.Vector3(0.06, -0.08, -0.2)
  );
  const smile = new THREE.Mesh(
    new THREE.TubeGeometry(smileCurve, 8, 0.012, 6, false),
    new THREE.MeshStandardMaterial({ color: 0xbe123c, roughness: 0.45 })
  );
  headGroup.add(skull, nose, smile);

  for (const sx of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), skinMat);
    ear.scale.set(0.55, 1.05, 0.8);
    ear.position.set(sx * 0.21, -0.01, 0.01);
    const ew = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 10), scleraMat);
    ew.scale.set(1.0, 1.15, 0.7);
    ew.position.set(sx * 0.08, 0.03, -0.19);
    const ep = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), pupilMat);
    ep.position.set(sx * 0.078, 0.03, -0.216);
    headGroup.add(ear, ew, ep);
  }

  // Hair variants: 0 = wavy bob/ponytail, 1 = short textured crop, 2 = baseball cap
  const hairVariant = v % 3;
  const hairDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.238, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hairMat
  );
  hairDome.rotation.x = 0.34;
  hairDome.position.set(0, 0.03, 0.015);
  hairDome.castShadow = true;
  headGroup.add(hairDome);

  if (hairVariant === 0) {
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 10), hairMat);
    bun.position.set(0, 0.08, 0.24);
    headGroup.add(bun);
  } else if (hairVariant === 2) {
    const capDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.248, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.48),
      new THREE.MeshStandardMaterial({ color: shirtHex, roughness: 0.48 })
    );
    capDome.position.set(0, 0.04, 0);
    const capBrim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.24, 0.024, 14, 1, false, -Math.PI * 0.4, Math.PI * 0.8),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 })
    );
    capBrim.rotation.y = Math.PI;
    capBrim.position.set(0, 0.05, -0.12);
    headGroup.add(capDome, capBrim);
  }

  group.add(leftLeg, rightLeg, torso, collar, leftArm, rightArm, neck, headGroup);
  return { group, leftLeg, rightLeg, leftArm, rightArm };
}

export function createStreetLamp(): {
  group: THREE.Group;
  bulbMat: THREE.MeshStandardMaterial;
} {
  const group = new THREE.Group();
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.65 });
  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xfef9c3,
    emissive: 0xfef08a,
    emissiveIntensity: 0.25,
    roughness: 0.2,
  });

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 4.8, 10), poleMat);
  pole.position.y = 2.4;
  pole.castShadow = true;
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.1, 0.1), poleMat);
  arm.position.set(0.45, 4.75, 0);
  const lampHead = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 12), bulbMat);
  lampHead.position.set(0.85, 4.6, 0);

  group.add(pole, arm, lampHead);
  return { group, bulbMat };
}

export function createParkedHazardVehicle(
  kind: 'van' | 'bus',
  colorHex: number
): { group: THREE.Group; hazardMat: THREE.MeshStandardMaterial } {
  const rig = createCartoonVehicle(kind, colorHex);
  const hazardMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.8,
    roughness: 0.25,
  });

  const halfL = rig.halfWidth;
  const halfD = rig.halfDepth;
  const blinkerGeo = new THREE.SphereGeometry(0.13, 10, 10);
  for (const bx of [-halfL - 0.04, halfL + 0.04]) {
    for (const bz of [-halfD * 0.78, halfD * 0.78]) {
      const b = new THREE.Mesh(blinkerGeo, hazardMat);
      b.position.set(bx, 0.85, bz);
      rig.group.add(b);
    }
  }

  return { group: rig.group, hazardMat };
}

export function createCoinMesh(): THREE.Group {
  const group = new THREE.Group();
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0xd97706,
    emissiveIntensity: 0.35,
    roughness: 0.22,
    metalness: 0.72,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    roughness: 0.18,
    metalness: 0.85,
  });

  const spinWrap = new THREE.Group();
  spinWrap.position.y = 1.05;

  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.1, 20), goldMat);
  disc.rotation.x = Math.PI / 2;
  disc.castShadow = true;

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.045, 10, 24), rimMat);
  const emblem = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), rimMat);
  emblem.scale.set(1, 1, 0.45);

  spinWrap.add(disc, rim, emblem);
  group.add(spinWrap);

  const shadow = createContactShadow(0.4, 0.32);
  group.add(shadow);

  return group;
}

export interface PetRig {
  group: THREE.Group;
  updateMotion: (dt: number, isMoving: boolean, elapsedSec: number) => void;
}

export function createCompanionPet(petId: string): PetRig {
  const group = new THREE.Group();
  const shadow = createContactShadow(0.35, 0.3);
  group.add(shadow);

  const isParrot = petId === 'pet-parrot';
  const isKitty = petId === 'pet-kitty';

  const bodyColor = isParrot ? 0x10b981 : isKitty ? 0x94a3b8 : 0xfbbf24;
  const accentColor = isParrot ? 0xfacc15 : isKitty ? 0xf472b6 : 0xef4444;

  const bodyMat = new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.6 });
  const accentMat = new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.45 });
  const scleraMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.15 });
  const pupilMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.15 });

  if (isParrot) {
    const birdRoot = new THREE.Group();
    birdRoot.position.y = 1.45;
    group.add(birdRoot);

    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 12), bodyMat);
    torso.scale.set(0.85, 1.25, 1.0);
    const belly = new THREE.Mesh(
      new THREE.SphereGeometry(0.17, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.55 })
    );
    belly.position.set(0, -0.02, -0.06);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), bodyMat);
    head.position.set(0, 0.24, -0.05);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.12, 8), accentMat);
    beak.rotation.x = -Math.PI / 2;
    beak.position.set(0, 0.22, -0.22);

    for (const sx of [-0.07, 0.07]) {
      const ew = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), scleraMat);
      ew.position.set(sx, 0.26, -0.17);
      const ep = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), pupilMat);
      ep.position.set(sx, 0.26, -0.195);
      birdRoot.add(ew, ep);
    }

    const wingGeo = new THREE.BoxGeometry(0.26, 0.04, 0.18);
    const leftWing = new THREE.Mesh(wingGeo, accentMat);
    leftWing.position.set(-0.22, 0.06, 0);
    const rightWing = new THREE.Mesh(wingGeo, accentMat);
    rightWing.position.set(0.22, 0.06, 0);

    birdRoot.add(torso, belly, head, beak, leftWing, rightWing);

    return {
      group,
      updateMotion: (_dt, isMoving, elapsedSec) => {
        const flap = Math.sin(elapsedSec * (isMoving ? 15 : 9)) * 0.55;
        leftWing.rotation.z = flap;
        rightWing.rotation.z = -flap;
        birdRoot.position.y = 1.45 + Math.sin(elapsedSec * 4.5) * 0.14;
      },
    };
  }

  // Quadruped Puppy or Kitty
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.52), bodyMat);
  body.position.set(0, 0.34, 0);
  body.castShadow = true;

  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.07, 12), accentMat);
  collar.position.set(0, 0.44, -0.22);
  collar.rotation.x = 0.25;

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 14), bodyMat);
  head.position.set(0, 0.55, -0.28);
  head.castShadow = true;

  const snout = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.1, 0.12),
    new THREE.MeshStandardMaterial({ color: isKitty ? 0xf8fafc : 0xfde68a, roughness: 0.7 })
  );
  snout.position.set(0, 0.5, -0.44);
  const nose = new THREE.Mesh(
    new THREE.SphereGeometry(0.032, 8, 8),
    isKitty ? accentMat : pupilMat
  );
  nose.position.set(0, 0.53, -0.5);

  for (const sx of [-0.08, 0.08]) {
    const ew = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 10), scleraMat);
    ew.position.set(sx, 0.58, -0.43);
    const ep = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), pupilMat);
    ep.position.set(sx, 0.58, -0.46);
    group.add(ew, ep);

    if (isKitty) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.14, 4), bodyMat);
      ear.position.set(sx * 1.4, 0.73, -0.26);
      group.add(ear);
    } else {
      const ear = new THREE.Mesh(
        new THREE.BoxGeometry(0.07, 0.17, 0.1),
        new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.75 })
      );
      ear.position.set(sx * 2.1, 0.55, -0.26);
      ear.rotation.z = sx > 0 ? -0.22 : 0.22;
      group.add(ear);
    }
  }

  const tail = new THREE.Group();
  tail.position.set(0, 0.44, 0.25);
  const tailMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.26, 8), bodyMat);
  tailMesh.position.set(0, 0.1, 0.08);
  tailMesh.rotation.x = 0.65;
  tail.add(tailMesh);

  const legGeo = new THREE.CylinderGeometry(0.045, 0.04, 0.22, 10);
  const legs: THREE.Mesh[] = [];
  for (const [lx, lz] of [
    [-0.1, -0.17],
    [0.1, -0.17],
    [-0.1, 0.17],
    [0.1, 0.17],
  ]) {
    const leg = new THREE.Mesh(legGeo, bodyMat);
    leg.position.set(lx, 0.11, lz);
    leg.castShadow = true;
    group.add(leg);
    legs.push(leg);
  }

  group.add(body, collar, head, snout, nose, tail);

  return {
    group,
    updateMotion: (_dt, isMoving, elapsedSec) => {
      tail.rotation.y = Math.sin(elapsedSec * 9) * 0.55;
      const trot = isMoving ? Math.sin(elapsedSec * 14) * 0.55 : 0;
      legs[0].rotation.x = trot;
      legs[1].rotation.x = -trot;
      legs[2].rotation.x = -trot;
      legs[3].rotation.x = trot;
    },
  };
}

export function createMagnetPickupMesh(): THREE.Group {
  const group = new THREE.Group();
  const spinWrap = new THREE.Group();
  spinWrap.position.y = 1.1;

  const redMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xdc2626,
    emissiveIntensity: 0.45,
    roughness: 0.25,
    metalness: 0.35,
  });
  const tipMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.45,
    roughness: 0.2,
    metalness: 0.75,
  });

  const arch = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.085, 12, 20, Math.PI), redMat);
  arch.position.y = 0.08;
  arch.castShadow = true;

  for (const sx of [-0.28, 0.28]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.24, 12), redMat);
    leg.position.set(sx, -0.04, 0);
    const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.088, 0.12, 12), tipMat);
    tip.position.set(sx, -0.2, 0);
    spinWrap.add(leg, tip);
  }
  spinWrap.add(arch);

  const aura = new THREE.Mesh(
    new THREE.RingGeometry(0.45, 0.62, 24),
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  aura.rotation.x = -Math.PI / 2;
  aura.position.y = 0.035;

  const shadow = createContactShadow(0.45, 0.3);
  group.add(spinWrap, aura, shadow);
  return group;
}

export interface FountainRig {
  group: THREE.Group;
  updateWater: (elapsedSec: number) => void;
}

export function createPlazaFountainMesh(outerRadius = 9.2, fountainRadius = 2.2): FountainRig {
  const group = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.78 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.65 });
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.3,
    roughness: 0.14,
    metalness: 0.25,
  });
  const dropletMat = new THREE.MeshStandardMaterial({
    color: 0xbae6fd,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.45,
    transparent: true,
    opacity: 0.88,
    roughness: 0.1,
  });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3, metalness: 0.65 });

  // Outer plaza cobblestone circle
  const plazaPad = new THREE.Mesh(new THREE.CylinderGeometry(outerRadius, outerRadius, 0.06, 36), rimMat);
  plazaPad.position.y = 0.015;
  plazaPad.receiveShadow = true;

  const innerRing = new THREE.Mesh(
    new THREE.RingGeometry(fountainRadius + 1.2, outerRadius - 1.1, 36),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.8 })
  );
  innerRing.rotation.x = -Math.PI / 2;
  innerRing.position.y = 0.05;
  innerRing.receiveShadow = true;

  // Fountain basin
  const basinWall = new THREE.Mesh(
    new THREE.CylinderGeometry(fountainRadius, fountainRadius + 0.2, 0.65, 24),
    stoneMat
  );
  basinWall.position.y = 0.325;
  basinWall.castShadow = true;
  basinWall.receiveShadow = true;

  const water = new THREE.Mesh(
    new THREE.CylinderGeometry(fountainRadius - 0.22, fountainRadius - 0.22, 0.56, 24),
    waterMat
  );
  water.position.y = 0.34;

  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 1.45, 16), stoneMat);
  spire.position.y = 0.9;
  spire.castShadow = true;

  const topBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.35, 0.25, 18), stoneMat);
  topBowl.position.y = 1.58;

  const topGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), goldMat);
  topGem.position.y = 2.05;

  // Central rising water plume
  const plume = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.95, 12), dropletMat);
  plume.position.y = 2.55;

  // 8 animated arcing water droplets + 2 expanding basin surface ripples
  const jetCount = 8;
  const jetDroplets: THREE.Mesh[] = [];
  const dropGeo = new THREE.SphereGeometry(0.085, 8, 8);
  for (let i = 0; i < jetCount; i++) {
    const drop = new THREE.Mesh(dropGeo, dropletMat);
    group.add(drop);
    jetDroplets.push(drop);
  }

  const rippleMats: THREE.MeshBasicMaterial[] = [];
  const ripples: THREE.Mesh[] = [];
  for (let r = 0; r < 2; r++) {
    const rMat = new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.65,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const rMesh = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.66, 24), rMat);
    rMesh.rotation.x = -Math.PI / 2;
    rMesh.position.y = 0.635;
    group.add(rMesh);
    ripples.push(rMesh);
    rippleMats.push(rMat);
  }

  group.add(plazaPad, innerRing, basinWall, water, spire, topBowl, topGem, plume);

  const updateWater = (elapsedSec: number) => {
    topGem.rotation.y = elapsedSec * 1.4;
    plume.scale.set(
      1 + Math.sin(elapsedSec * 7) * 0.14,
      0.95 + Math.cos(elapsedSec * 8) * 0.18,
      1 + Math.sin(elapsedSec * 7) * 0.14
    );

    for (let i = 0; i < jetCount; i++) {
      const a = (i / jetCount) * Math.PI * 2 + elapsedSec * 0.4;
      const phase = (elapsedSec * 1.15 + i / jetCount) % 1;
      const radial = 0.42 + phase * (fountainRadius - 0.85);
      const height = 1.68 + Math.sin(phase * Math.PI) * 1.15 - phase * 1.0;
      const s = 0.85 + Math.sin(phase * Math.PI) * 0.45;
      jetDroplets[i].position.set(Math.cos(a) * radial, height, Math.sin(a) * radial);
      jetDroplets[i].scale.setScalar(s);
    }

    for (let r = 0; r < 2; r++) {
      const rp = (elapsedSec * 0.85 + r * 0.5) % 1;
      const rs = 0.55 + rp * (fountainRadius * 1.15);
      ripples[r].scale.set(rs, rs, 1);
      rippleMats[r].opacity = (1 - rp) * 0.62;
    }
  };

  return { group, updateWater };
}

export function createBoostPadMesh(kind: BoostKind): THREE.Group {
  const group = new THREE.Group();
  const isSkate = kind === 'skateboard';
  const primaryColor = isSkate ? 0x0ea5e9 : 0x84cc16;
  const accentColor = isSkate ? 0xfacc15 : 0xf59e0b;

  const padMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.45,
  });
  const rimMat = new THREE.MeshBasicMaterial({
    color: primaryColor,
    transparent: true,
    opacity: 0.82,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 0.1, 24), padMat);
  base.position.y = 0.05;
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.95, 1.25, 28), rimMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.035;
  group.add(base, ring);

  const floatWrap = new THREE.Group();
  floatWrap.position.y = 1.05;
  group.add(floatWrap);

  if (isSkate) {
    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(0.38, 0.07, 1.15),
      new THREE.MeshStandardMaterial({
        color: primaryColor,
        emissive: 0x0284c7,
        emissiveIntensity: 0.4,
        roughness: 0.25,
      })
    );
    deck.rotation.z = 0.25;
    deck.castShadow = true;
    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.08, 0.88),
      new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.3 })
    );
    stripe.rotation.z = 0.25;
    floatWrap.add(deck, stripe);
    const wheelMat = new THREE.MeshStandardMaterial({
      color: accentColor,
      emissive: accentColor,
      emissiveIntensity: 0.45,
      roughness: 0.25,
    });
    const wheelGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.07, 10);
    wheelGeo.rotateZ(Math.PI / 2);
    for (const wx of [-0.16, 0.16]) {
      for (const wz of [-0.36, 0.36]) {
        const w = new THREE.Mesh(wheelGeo, wheelMat);
        w.position.set(wx, -0.07, wz);
        floatWrap.add(w);
      }
    }
  } else {
    const coilMat = new THREE.MeshStandardMaterial({
      color: primaryColor,
      emissive: 0x4d7c0f,
      emissiveIntensity: 0.5,
      roughness: 0.22,
      metalness: 0.6,
    });
    const bootMat = new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.35 });
    for (const sx of [-0.2, 0.2]) {
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.16, 0.32), bootMat);
      shoe.position.set(sx, 0.12, 0);
      shoe.castShadow = true;
      floatWrap.add(shoe);
      for (let c = 0; c < 3; c++) {
        const coil = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.018, 8, 14), coilMat);
        coil.rotation.x = Math.PI / 2;
        coil.position.set(sx, -0.02 - c * 0.05, 0);
        floatWrap.add(coil);
      }
    }
  }

  return group;
}

export function createParkGazeboMesh(woodBumpMap?: THREE.Texture): THREE.Group {
  const group = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x92400e,
    bumpMap: woodBumpMap,
    bumpScale: woodBumpMap ? 0.05 : 0,
    roughness: 0.76,
  });
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.68 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.52 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 });

  const step = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.45, 0.14, 6), creamMat);
  step.position.y = 0.07;
  step.receiveShadow = true;
  const floor = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 2.15, 0.2, 6), woodMat);
  floor.position.y = 0.22;
  floor.receiveShadow = true;
  group.add(step, floor);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const px = Math.cos(a) * 1.72;
    const pz = Math.sin(a) * 1.72;
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.28, 8), creamMat);
    plinth.position.set(px, 0.42, pz);
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.115, 2.35, 10), trimMat);
    pillar.position.set(px, 1.55, pz);
    pillar.castShadow = true;
    group.add(plinth, pillar);

    if (i !== 0) {
      const aNext = ((i + 1) / 6) * Math.PI * 2;
      const midX = (px + Math.cos(aNext) * 1.72) / 2;
      const midZ = (pz + Math.sin(aNext) * 1.72) / 2;
      const rail = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.09, 0.09), trimMat);
      rail.position.set(midX, 0.92, midZ);
      rail.rotation.y = -a - Math.PI / 6;
      group.add(rail);
    }
  }

  const roofRim = new THREE.Mesh(new THREE.CylinderGeometry(2.45, 2.58, 0.18, 6), trimMat);
  roofRim.position.y = 2.75;
  roofRim.castShadow = true;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.62, 1.4, 6), roofMat);
  roof.position.y = 3.5;
  roof.castShadow = true;
  const finial = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.7, roughness: 0.25 })
  );
  finial.position.y = 4.25;
  group.add(roofRim, roof, finial);

  return group;
}

export function createParkBenchMesh(woodBumpMap?: THREE.Texture): THREE.Group {
  const group = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({
    color: 0xb45309,
    bumpMap: woodBumpMap,
    bumpScale: woodBumpMap ? 0.045 : 0,
    roughness: 0.72,
  });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.42, metalness: 0.65 });

  for (const sz of [-0.16, 0, 0.16]) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.06, 0.13), woodMat);
    slat.position.set(0, 0.44, sz);
    slat.castShadow = true;
    group.add(slat);
  }
  for (const by of [0.64, 0.82]) {
    const backSlat = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.13, 0.06), woodMat);
    backSlat.position.set(0, by, 0.24 + (by - 0.64) * 0.12);
    backSlat.rotation.x = 0.12;
    backSlat.castShadow = true;
    group.add(backSlat);
  }

  for (const lx of [-0.72, 0.72]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.44, 0.48), ironMat);
    leg.position.set(lx, 0.22, 0);
    const armPost = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.22, 0.42), ironMat);
    armPost.position.set(lx, 0.56, 0.03);
    const backStrut = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.48, 0.07), ironMat);
    backStrut.position.set(lx, 0.68, 0.24);
    backStrut.rotation.x = 0.12;
    group.add(leg, armPost, backStrut);
  }
  return group;
}

export function createCurbRampMesh(width: number, depth = 0.72): THREE.Group {
  const group = new THREE.Group();
  const rampMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.72 });
  const tactileMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    roughness: 0.55,
  });

  // Sloped wedge: -Z rests flush with sidewalk edge (y = 0.008), +Z meets asphalt (y = -0.05)
  const shape = new THREE.Shape();
  shape.moveTo(-depth / 2, -0.055);
  shape.lineTo(depth / 2, -0.055);
  shape.lineTo(depth / 2, -0.032);
  shape.lineTo(-depth / 2, 0.01);
  shape.closePath();

  const wedgeGeo = new THREE.ExtrudeGeometry(shape, {
    depth: width,
    bevelEnabled: false,
  });
  wedgeGeo.rotateY(-Math.PI / 2);
  wedgeGeo.center();

  const wedge = new THREE.Mesh(wedgeGeo, rampMat);
  wedge.position.y = -0.022;
  wedge.receiveShadow = true;
  group.add(wedge);

  const tactileStrip = new THREE.Mesh(
    new THREE.BoxGeometry(width * 0.94, 0.016, 0.22),
    tactileMat
  );
  tactileStrip.position.set(0, 0.01, -depth * 0.32);
  tactileStrip.receiveShadow = true;
  group.add(tactileStrip);

  return group;
}

export function createBusTerminalMesh(
  woodBumpMap?: THREE.Texture,
  signTex?: THREE.CanvasTexture
): THREE.Group {
  const group = new THREE.Group();
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0xdbeafe, roughness: 0.8 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.38, metalness: 0.7 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.45,
    roughness: 0.08,
    metalness: 0.1,
    clearcoat: 1.0,
    envMapIntensity: 1.6,
  });
  const roofMat = new THREE.MeshPhysicalMaterial({
    color: 0x0284c7,
    roughness: 0.28,
    clearcoat: 0.6,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    bumpMap: woodBumpMap,
    bumpScale: woodBumpMap ? 0.04 : 0,
    roughness: 0.68,
  });
  const signMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.35,
    roughness: 0.3,
  });

  const pad = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.14, 2.8), concreteMat);
  pad.position.y = 0.07;
  pad.receiveShadow = true;
  group.add(pad);

  for (const px of [-2.4, -0.8, 0.8, 2.4]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.085, 2.6, 10), metalMat);
    post.position.set(px, 1.35, 0.95);
    post.castShadow = true;
    group.add(post);
  }

  const backGlass = new THREE.Mesh(new THREE.BoxGeometry(4.85, 2.0, 0.06), glassMat);
  backGlass.position.set(0, 1.32, 0.95);
  group.add(backGlass);

  // Side windbreak panel + timetable display
  const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.0, 1.55), glassMat);
  sideGlass.position.set(2.4, 1.32, 0.18);
  const frameBar = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.09, 0.09), metalMat);
  frameBar.position.set(0, 2.34, 0.95);
  group.add(sideGlass, frameBar);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(5.7, 0.15, 2.55), roofMat);
  roof.position.set(0, 2.72, 0.1);
  roof.rotation.x = 0.08;
  roof.castShadow = true;
  const roofTrim = new THREE.Mesh(new THREE.BoxGeometry(5.78, 0.08, 2.62), metalMat);
  roofTrim.position.set(0, 2.64, 0.1);
  roofTrim.rotation.x = 0.08;
  group.add(roof, roofTrim);

  if (signTex) {
    const fascia = new THREE.Mesh(
      new THREE.PlaneGeometry(3.4, 0.62),
      new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.35 })
    );
    fascia.position.set(0, 2.75, -1.19);
    fascia.rotation.y = Math.PI;
    group.add(fascia);
  }

  for (const bz of [0.3, 0.56]) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.08, 0.2), woodMat);
    slat.position.set(0, 0.52, bz);
    slat.castShadow = true;
    group.add(slat);
  }
  for (const bx of [-1.25, 1.25]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.42, 0.5), metalMat);
    leg.position.set(bx, 0.28, 0.43);
    group.add(leg);
  }

  const busPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.95, 10), metalMat);
  busPole.position.set(-2.75, 1.48, -0.95);
  const busBoard = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.65, 0.14), signMat);
  busBoard.position.set(-2.75, 2.78, -0.95);
  group.add(busPole, busBoard);

  return group;
}

export function createMarketStallMesh(
  stripeHex: number,
  woodBumpMap?: THREE.Texture,
  fabricBumpMap?: THREE.Texture
): THREE.Group {
  const group = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x92400e,
    bumpMap: woodBumpMap,
    bumpScale: woodBumpMap ? 0.05 : 0,
    roughness: 0.76,
  });
  const counterMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.62 });
  const awningMat = new THREE.MeshPhysicalMaterial({
    color: stripeHex,
    roughness: 0.65,
    sheen: 0.35,
    bumpMap: fabricBumpMap,
    bumpScale: fabricBumpMap ? 0.025 : 0,
  });
  const whiteMat = new THREE.MeshPhysicalMaterial({
    color: 0xf8fafc,
    roughness: 0.72,
    sheen: 0.3,
    bumpMap: fabricBumpMap,
    bumpScale: fabricBumpMap ? 0.025 : 0,
  });

  const counter = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.0, 2.2), woodMat);
  counter.position.set(0, 0.5, 0.25);
  counter.castShadow = true;
  counter.receiveShadow = true;
  const counterTop = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.12, 2.4), counterMat);
  counterTop.position.set(0, 1.05, 0.25);
  group.add(counter, counterTop);

  for (const px of [-2.45, 2.45]) {
    for (const pz of [-0.75, 1.2]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 2.65, 10), woodMat);
      post.position.set(px, 1.325, pz);
      post.castShadow = true;
      group.add(post);
    }
  }

  for (let i = 0; i < 6; i++) {
    const slat = new THREE.Mesh(
      new THREE.BoxGeometry(0.94, 0.12, 2.75),
      i % 2 === 0 ? awningMat : whiteMat
    );
    slat.position.set(-2.35 + i * 0.94, 2.65, 0.2);
    slat.rotation.x = 0.18;
    slat.castShadow = true;
    group.add(slat);
  }

  const crateColors = [0xef4444, 0x22c55e, 0xf97316, 0xfacc15];
  crateColors.forEach((hex, idx) => {
    const fruitMat = new THREE.MeshPhysicalMaterial({
      color: hex,
      roughness: 0.35,
      clearcoat: 0.4,
    });
    const crate = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.25, 0.85), woodMat);
    crate.position.set(-1.7 + idx * 1.15, 1.24, 0.05);
    group.add(crate);
    for (let f = -1; f <= 1; f++) {
      const item = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), fruitMat);
      item.position.set(-1.7 + idx * 1.15 + f * 0.24, 1.44, 0.05);
      group.add(item);
    }
  });

  return group;
}

export function createLibraryMesh(
  stoneMap?: THREE.CanvasTexture,
  stoneBumpMap?: THREE.Texture,
  signTex?: THREE.CanvasTexture
): THREE.Group {
  const group = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.74 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.46 });
  const stoneMat = new THREE.MeshStandardMaterial({
    map: stoneMap,
    bumpMap: stoneBumpMap,
    bumpScale: stoneBumpMap ? 0.055 : 0,
    color: stoneMap ? 0xffffff : 0xe2e8f0,
    roughness: 0.84,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x1e3a5f,
    roughness: 0.08,
    clearcoat: 1.0,
    envMapIntensity: 1.85,
  });
  const warmMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.42,
    roughness: 0.25,
  });

  const step1 = new THREE.Mesh(new THREE.BoxGeometry(8.9, 0.2, 6.9), stoneMat);
  step1.position.y = 0.1;
  step1.receiveShadow = true;
  const step2 = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.2, 6.5), stoneMat);
  step2.position.y = 0.28;
  step2.receiveShadow = true;

  const hall = new THREE.Mesh(new THREE.BoxGeometry(8.2, 5.4, 6.0), wallMat);
  hall.position.y = 3.05;
  hall.castShadow = true;
  hall.receiveShadow = true;

  const cornice = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.32, 6.4), stoneMat);
  cornice.position.y = 5.82;
  cornice.castShadow = true;

  const roof = new THREE.Mesh(new THREE.ConeGeometry(6.4, 2.4, 4), trimMat);
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 7.15;
  roof.castShadow = true;

  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(2.05, 2.65, 0.24), stoneMat);
  doorFrame.position.set(0, 1.65, 3.04);
  const doorGlass = new THREE.Mesh(new THREE.BoxGeometry(1.68, 2.35, 0.08), glassMat);
  doorGlass.position.set(0, 1.62, 3.16);
  const doorWarm = new THREE.Mesh(new THREE.PlaneGeometry(1.62, 2.3), warmMat);
  doorWarm.position.set(0, 1.62, 3.1);
  group.add(doorFrame, doorGlass, doorWarm);

  for (const cx of [-2.85, -1.45, 1.45, 2.85]) {
    const colBase = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.28, 0.55), stoneMat);
    colBase.position.set(cx, 0.52, 3.18);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 4.7, 14), stoneMat);
    col.position.set(cx, 2.95, 3.18);
    col.castShadow = true;
    const colCap = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.26, 0.56), stoneMat);
    colCap.position.set(cx, 5.42, 3.18);
    group.add(colBase, col, colCap);
  }

  for (const wx of [-2.18, 2.18]) {
    const wFrame = new THREE.Mesh(new THREE.BoxGeometry(1.36, 1.78, 0.16), stoneMat);
    wFrame.position.set(wx, 3.6, 3.03);
    const wWarm = new THREE.Mesh(new THREE.PlaneGeometry(1.14, 1.54), warmMat);
    wWarm.position.set(wx, 3.6, 3.09);
    const wGlass = new THREE.Mesh(new THREE.BoxGeometry(1.16, 1.56, 0.05), glassMat);
    wGlass.position.set(wx, 3.6, 3.12);
    group.add(wFrame, wWarm, wGlass);
  }

  const signPlate = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 0.92, 0.22),
    trimMat
  );
  signPlate.position.set(0, 5.05, 3.24);
  if (signTex) {
    const signFace = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 0.78),
      new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.35 })
    );
    signFace.position.set(0, 5.05, 3.36);
    group.add(signFace);
  }

  group.add(step1, step2, hall, cornice, roof, signPlate);
  return group;
}

export function createSportsCourtMesh(): THREE.Group {
  const group = new THREE.Group();
  const courtMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.8 });
  const keyMat = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.78 });
  const lineMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.4, metalness: 0.65 });

  const pad = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.04, 15.6), courtMat);
  pad.position.y = 0.015;
  pad.receiveShadow = true;
  group.add(pad);

  const centerCircle = new THREE.Mesh(new THREE.RingGeometry(1.6, 1.85, 28), lineMat);
  centerCircle.rotation.x = -Math.PI / 2;
  centerCircle.position.y = 0.04;
  group.add(centerCircle);

  const centerLine = new THREE.Mesh(new THREE.PlaneGeometry(11.0, 0.18), lineMat);
  centerLine.rotation.x = -Math.PI / 2;
  centerLine.position.y = 0.04;
  group.add(centerLine);

  for (const sz of [-1, 1]) {
    const keyPad = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 3.4), keyMat);
    keyPad.rotation.x = -Math.PI / 2;
    keyPad.position.set(0, 0.038, sz * 6.0);
    group.add(keyPad);

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 3.1, 10), metalMat);
    pole.position.set(0, 1.55, sz * 7.6);
    pole.castShadow = true;
    const board = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.0, 0.1), lineMat);
    board.position.set(0, 3.15, sz * 7.35);
    const hoop = new THREE.Mesh(
      new THREE.TorusGeometry(0.32, 0.045, 8, 18),
      new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.35 })
    );
    hoop.rotation.x = Math.PI / 2;
    hoop.position.set(0, 2.85, sz * 6.95);
    group.add(pole, board, hoop);
  }

  return group;
}

export function createPlaygroundMesh(): THREE.Group {
  const group = new THREE.Group();
  const matSurface = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.85 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.75 });
  const slideMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.32 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.45 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.4, metalness: 0.65 });

  const safetyPad = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.06, 5.8), matSurface);
  safetyPad.position.y = 0.025;
  safetyPad.receiveShadow = true;
  group.add(safetyPad);

  // Slide tower
  const deck = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.16, 1.8), woodMat);
  deck.position.set(-1.3, 1.65, -0.8);
  deck.castShadow = true;
  group.add(deck);

  for (const px of [-2.05, -0.55]) {
    for (const pz of [-1.55, -0.05]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.1, 10), woodMat);
      post.position.set(px, 1.55, pz);
      post.castShadow = true;
      group.add(post);
    }
  }

  const towerRoof = new THREE.Mesh(new THREE.ConeGeometry(1.5, 1.1, 4), roofMat);
  towerRoof.rotation.y = Math.PI / 4;
  towerRoof.position.set(-1.3, 3.6, -0.8);
  towerRoof.castShadow = true;
  group.add(towerRoof);

  const chute = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.14, 2.7), slideMat);
  chute.position.set(-1.3, 0.92, 1.1);
  chute.rotation.x = 0.56;
  chute.castShadow = true;
  group.add(chute);

  // Swing frame on right half
  const topBar = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.8, 10), metalMat);
  topBar.rotation.z = Math.PI / 2;
  topBar.position.set(1.4, 2.65, 0);
  group.add(topBar);
  for (const sx of [0.15, 2.65]) {
    for (const sz of [-0.7, 0.7]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.85, 8), metalMat);
      leg.position.set(sx, 1.35, sz * 0.5);
      leg.rotation.x = sz > 0 ? 0.24 : -0.24;
      group.add(leg);
    }
  }
  for (const swX of [0.95, 1.85]) {
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 0.3), roofMat);
    seat.position.set(swX, 0.85, 0);
    group.add(seat);
  }

  return group;
}

export interface QuestMarkerRig {
  group: THREE.Group;
  floatMesh: THREE.Group;
  ring: THREE.Mesh;
  beam: THREE.Mesh;
  setMode: (carrying: boolean) => void;
}

export function createQuestMarkerRig(kind: DeliveryQuestKind): QuestMarkerRig {
  const group = new THREE.Group();

  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.85,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.1, 1.48, 32), ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.045;
  group.add(ring);

  const beamMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.24,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 1.05, 5.2, 16, 1, true), beamMat);
  beam.position.y = 2.6;
  group.add(beam);

  const floatMesh = new THREE.Group();
  floatMesh.position.y = 1.35;
  group.add(floatMesh);

  if (kind === 'puppy') {
    const puppy = createCompanionPet('pet-dog');
    puppy.group.scale.setScalar(1.3);
    puppy.group.position.y = -0.35;
    floatMesh.add(puppy.group);
  } else if (kind === 'book') {
    const cover = new THREE.Mesh(
      new THREE.BoxGeometry(0.75, 0.92, 0.2),
      new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.35 })
    );
    const pages = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.84, 0.14),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.65 })
    );
    pages.position.x = 0.04;
    floatMesh.add(cover, pages);
  } else if (kind === 'friend') {
    const npc = createPedestrianNpc(0xf97316);
    npc.group.scale.setScalar(0.9);
    npc.group.position.y = -1.3;
    floatMesh.add(npc.group);
  } else {
    const ball = new THREE.Mesh(
      new THREE.SphereGeometry(0.45, 18, 16),
      new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.35 })
    );
    const band = new THREE.Mesh(
      new THREE.TorusGeometry(0.45, 0.04, 8, 24),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 })
    );
    floatMesh.add(ball, band);
  }

  const setMode = (carrying: boolean) => {
    const colorHex = carrying ? 0x22c55e : 0x38bdf8;
    ringMat.color.setHex(colorHex);
    beamMat.color.setHex(colorHex);
    floatMesh.visible = !carrying;
  };

  return { group, floatMesh, ring, beam, setMode };
}

export function createEscortCompanion(
  kind: 'puppy' | 'friend',
  fabricBumpMap?: THREE.Texture
): PetRig {
  if (kind === 'puppy') {
    return createCompanionPet('pet-dog');
  }
  const group = new THREE.Group();
  const shadow = createContactShadow(0.4, 0.3);
  group.add(shadow);

  const skinMat = new THREE.MeshPhysicalMaterial({
    color: 0xfdcba6,
    roughness: 0.62,
    sheen: 0.22,
    sheenColor: new THREE.Color(0xffe7d6),
  });
  const shirtMat = new THREE.MeshPhysicalMaterial({
    color: 0xf97316,
    roughness: 0.62,
    sheen: 0.4,
    bumpMap: fabricBumpMap,
    bumpScale: fabricBumpMap ? 0.03 : 0,
  });
  const pantsMat = new THREE.MeshPhysicalMaterial({
    color: 0x1e3a8a,
    roughness: 0.74,
    sheen: 0.25,
    bumpMap: fabricBumpMap,
    bumpScale: fabricBumpMap ? 0.028 : 0,
  });
  const packMat = new THREE.MeshPhysicalMaterial({
    color: 0x0ea5e9,
    roughness: 0.5,
    sheen: 0.3,
  });
  const shoeMat = new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, roughness: 0.35, clearcoat: 0.35 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.7 });
  const scleraMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.14, clearcoat: 1.0 });
  const pupilMat = new THREE.MeshPhysicalMaterial({ color: 0x0f172a, roughness: 0.1, clearcoat: 1.0 });

  const buildLeg = (xOff: number) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(xOff, 0.48, 0);
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.26, 6, 10), pantsMat);
    leg.position.y = -0.19;
    leg.castShadow = true;
    const shoe = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.1, 6, 10), shoeMat);
    shoe.rotation.x = Math.PI / 2;
    shoe.position.set(0, -0.4, -0.035);
    legPivot.add(leg, shoe);
    return legPivot;
  };
  const leftLeg = buildLeg(-0.11);
  const rightLeg = buildLeg(0.11);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.195, 0.175, 0.48, 14), shirtMat);
  torso.position.y = 0.74;
  torso.castShadow = true;

  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.16), packMat);
  pack.position.set(0, 0.74, 0.21);
  pack.castShadow = true;

  const buildArm = (xOff: number) => {
    const armPivot = new THREE.Group();
    armPivot.position.set(xOff, 0.94, 0);
    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.056, 0.15, 6, 8), shirtMat);
    sleeve.position.y = -0.09;
    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.046, 0.14, 6, 8), skinMat);
    forearm.position.y = -0.24;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), skinMat);
    hand.position.y = -0.34;
    armPivot.add(sleeve, forearm, hand);
    return armPivot;
  };
  const leftArm = buildArm(-0.24);
  const rightArm = buildArm(0.24);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.085, 0.12, 10), skinMat);
  neck.position.y = 1.0;

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.2, 0);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.215, 16, 14), skinMat);
  skull.scale.set(0.95, 1.03, 0.96);
  skull.castShadow = true;
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), skinMat);
  nose.position.set(0, -0.02, -0.205);
  const smileCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-0.055, -0.075, -0.19),
    new THREE.Vector3(0, -0.105, -0.21),
    new THREE.Vector3(0.055, -0.075, -0.19)
  );
  const smile = new THREE.Mesh(
    new THREE.TubeGeometry(smileCurve, 8, 0.011, 6, false),
    new THREE.MeshStandardMaterial({ color: 0xbe123c, roughness: 0.45 })
  );
  headGroup.add(skull, nose, smile);

  for (const sx of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.044, 8, 8), skinMat);
    ear.scale.set(0.55, 1.05, 0.8);
    ear.position.set(sx * 0.2, -0.01, 0.01);
    const ew = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 10), scleraMat);
    ew.scale.set(1.0, 1.15, 0.7);
    ew.position.set(sx * 0.075, 0.025, -0.185);
    const ep = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), pupilMat);
    ep.position.set(sx * 0.072, 0.025, -0.21);
    headGroup.add(ear, ew, ep);
  }

  const hairBack = new THREE.Mesh(
    new THREE.SphereGeometry(0.225, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52),
    hairMat
  );
  hairBack.rotation.x = 0.4;
  hairBack.position.set(0, 0.02, 0.015);
  const cap = new THREE.Mesh(
    new THREE.SphereGeometry(0.236, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.48),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.42 })
  );
  cap.position.set(0, 0.05, 0);
  const capBrim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.21, 0.23, 0.022, 14, 1, false, -Math.PI * 0.4, Math.PI * 0.8),
    new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.4 })
  );
  capBrim.rotation.y = Math.PI;
  capBrim.position.set(0, 0.05, -0.11);
  headGroup.add(hairBack, cap, capBrim);

  group.add(leftLeg, rightLeg, torso, pack, leftArm, rightArm, neck, headGroup);

  return {
    group,
    updateMotion: (_dt, isMoving, elapsedSec) => {
      const swing = isMoving ? Math.sin(elapsedSec * 11) * 0.55 : 0;
      leftLeg.rotation.x = swing;
      rightLeg.rotation.x = -swing;
      leftArm.rotation.x = -swing * 0.75;
      rightArm.rotation.x = swing * 0.75;
    },
  };
}

export interface PatrolStationRig {
  group: THREE.Group;
  ring: THREE.Mesh;
  ringMat: THREE.MeshBasicMaterial;
  badgeGroup: THREE.Group;
  setActive: (active: boolean, completed: boolean) => void;
}

export function createPatrolStationMesh(stopTex: THREE.Texture): PatrolStationRig {
  const group = new THREE.Group();

  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xfacc15,
    transparent: true,
    opacity: 0.78,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.1, 1.48, 28), ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.04;
  group.add(ring);

  const innerPad = new THREE.Mesh(
    new THREE.CircleGeometry(1.06, 24),
    new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.16,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  innerPad.rotation.x = -Math.PI / 2;
  innerPad.position.y = 0.032;
  group.add(innerPad);

  // Small safety patrol pylon at edge of duty circle
  const coneBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.06, 0.46),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6 })
  );
  coneBase.position.set(1.15, 0.03, 0);
  const coneBody = new THREE.Mesh(
    new THREE.ConeGeometry(0.18, 0.62, 12),
    new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.35 })
  );
  coneBody.position.set(1.15, 0.36, 0);
  coneBody.castShadow = true;
  const coneBand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.095, 0.135, 0.16, 12),
    new THREE.MeshStandardMaterial({
      color: 0xfef9c3,
      emissive: 0xfacc15,
      emissiveIntensity: 0.55,
      roughness: 0.25,
    })
  );
  coneBand.position.set(1.15, 0.36, 0);
  group.add(coneBase, coneBody, coneBand);

  // Floating STOP patrol emblem above the post
  const badgeGroup = new THREE.Group();
  badgeGroup.position.set(0, 2.25, 0);
  const signPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(0.86, 0.86),
    new THREE.MeshStandardMaterial({
      map: stopTex,
      transparent: true,
      alphaTest: 0.25,
      side: THREE.DoubleSide,
      roughness: 0.35,
    })
  );
  badgeGroup.add(signPlane);
  group.add(badgeGroup);

  const setActive = (active: boolean, completed: boolean) => {
    if (completed) {
      ringMat.color.setHex(0x22c55e);
      ringMat.opacity = 0.45;
      badgeGroup.visible = false;
    } else if (active) {
      ringMat.color.setHex(0xef4444);
      ringMat.opacity = 0.92;
      badgeGroup.visible = true;
    } else {
      ringMat.color.setHex(0xfacc15);
      ringMat.opacity = 0.78;
      badgeGroup.visible = true;
    }
  };

  return { group, ring, ringMat, badgeGroup, setActive };
}

export function createSoccerGoalMesh(): THREE.Group {
  const group = new THREE.Group();
  const postMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.28, metalness: 0.15 });
  const netMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.65,
    transparent: true,
    opacity: 0.42,
    side: THREE.DoubleSide,
  });

  const width = 3.6;
  const height = 1.95;
  const depth = 1.15;

  // Front posts & crossbar (goal opens toward -Z)
  for (const px of [-width / 2, width / 2]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, height, 12), postMat);
    post.position.set(px, height / 2, -depth / 2);
    post.castShadow = true;
    const backPost = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, height * 0.9, 10), postMat);
    backPost.position.set(px, (height * 0.9) / 2, depth / 2);
    const sideBar = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, depth, 10), postMat);
    sideBar.rotation.x = Math.PI / 2;
    sideBar.position.set(px, height * 0.92, 0);
    const groundBar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, depth, 10), postMat);
    groundBar.rotation.x = Math.PI / 2;
    groundBar.position.set(px, 0.04, 0);
    group.add(post, backPost, sideBar, groundBar);
  }

  const crossbar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, width + 0.12, 12), postMat);
  crossbar.rotation.z = Math.PI / 2;
  crossbar.position.set(0, height, -depth / 2);
  crossbar.castShadow = true;

  const backBar = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, width, 10), postMat);
  backBar.rotation.z = Math.PI / 2;
  backBar.position.set(0, 0.04, depth / 2);

  // Net panels (back, roof, sides)
  const backNet = new THREE.Mesh(new THREE.PlaneGeometry(width, height * 0.92), netMat);
  backNet.position.set(0, (height * 0.92) / 2, depth / 2);
  const topNet = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), netMat);
  topNet.rotation.x = Math.PI / 2;
  topNet.position.set(0, height * 0.93, 0);
  for (const sx of [-1, 1]) {
    const sideNet = new THREE.Mesh(new THREE.PlaneGeometry(depth, height * 0.92), netMat);
    sideNet.rotation.y = Math.PI / 2;
    sideNet.position.set((sx * width) / 2, (height * 0.92) / 2, 0);
    group.add(sideNet);
  }

  group.add(crossbar, backBar, backNet, topNet);
  return group;
}

export function createSportsStationRingMesh(kind: 'basketball' | 'soccer'): {
  group: THREE.Group;
  ring: THREE.Mesh;
  marker: THREE.Group;
} {
  const group = new THREE.Group();
  const colorHex = kind === 'basketball' ? 0xf97316 : 0x22c55e;
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.95, 1.25, 28),
    new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.045;
  group.add(ring);

  const marker = createSportsBallMesh(kind).mesh;
  marker.position.y = 1.25;
  marker.scale.setScalar(0.85);
  group.add(marker);

  return { group, ring, marker };
}

export function createSportsBallMesh(kind: 'basketball' | 'soccer'): {
  mesh: THREE.Group;
  shadow: THREE.Mesh;
} {
  const mesh = new THREE.Group();
  if (kind === 'basketball') {
    const ball = new THREE.Mesh(
      new THREE.SphereGeometry(0.19, 18, 16),
      new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.48 })
    );
    ball.castShadow = true;
    const bandA = new THREE.Mesh(
      new THREE.TorusGeometry(0.19, 0.014, 8, 22),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6 })
    );
    const bandB = bandA.clone();
    bandB.rotation.y = Math.PI / 2;
    mesh.add(ball, bandA, bandB);
  } else {
    const ball = new THREE.Mesh(
      new THREE.SphereGeometry(0.21, 18, 16),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 })
    );
    ball.castShadow = true;
    const patchMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 });
    for (const [px, py, pz] of [
      [0, 0.2, 0],
      [0, -0.2, 0],
      [0.2, 0, 0],
      [-0.2, 0, 0],
      [0, 0, 0.2],
      [0, 0, -0.2],
    ]) {
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), patchMat);
      p.position.set(px, py, pz);
      mesh.add(p);
    }
    mesh.add(ball);
  }
  const shadow = createContactShadow(0.28, 0.32);
  return { mesh, shadow };
}

export interface NeighborRig {
  group: THREE.Group;
  leftLeg: THREE.Object3D;
  rightLeg: THREE.Object3D;
  leftArm: THREE.Object3D;
  rightArm: THREE.Object3D;
  ring: THREE.Mesh;
  ringMat: THREE.MeshBasicMaterial;
  badgeGroup: THREE.Group;
  setState: (status: 'waiting' | 'escorting' | 'helped') => void;
}

export function createNeighborRig(
  shirtHex: number,
  variantIndex: number,
  giftKind: 'coins' | 'magnet' | 'springs',
  fabricBumpMap?: THREE.Texture
): NeighborRig {
  const npc = createPedestrianNpc(shirtHex, variantIndex, fabricBumpMap);
  const group = npc.group;

  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.85, 1.12, 24), ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.038;
  group.add(ring);

  const badgeGroup = new THREE.Group();
  badgeGroup.position.set(0, 2.15, 0);
  const gemColor = giftKind === 'coins' ? 0xfacc15 : giftKind === 'magnet' ? 0xf43f5e : 0xa3e635;
  const badgeOrb = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.2, 0),
    new THREE.MeshStandardMaterial({
      color: gemColor,
      emissive: gemColor,
      emissiveIntensity: 0.45,
      roughness: 0.2,
    })
  );
  badgeGroup.add(badgeOrb);
  group.add(badgeGroup);

  const setState = (status: 'waiting' | 'escorting' | 'helped') => {
    if (status === 'waiting') {
      ring.visible = true;
      ringMat.color.setHex(0x38bdf8);
      badgeGroup.visible = true;
    } else if (status === 'escorting') {
      ring.visible = false;
      badgeGroup.visible = true;
    } else {
      ring.visible = false;
      badgeGroup.visible = false;
    }
  };

  return {
    group,
    leftLeg: npc.leftLeg,
    rightLeg: npc.rightLeg,
    leftArm: npc.leftArm,
    rightArm: npc.rightArm,
    ring,
    ringMat,
    badgeGroup,
    setState,
  };
}

export interface BikeStationRig {
  group: THREE.Group;
  ring: THREE.Mesh;
  vehiclePreview: THREE.Group;
  helmetProp: THREE.Mesh;
}

export function createBikeStationMesh(kind: 'bike' | 'scooter'): BikeStationRig {
  const group = new THREE.Group();
  const accentHex = kind === 'bike' ? 0x0ea5e9 : 0x10b981;

  const padMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.65,
  });
  const metalMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.28,
    metalness: 0.78,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    emissive: accentHex,
    emissiveIntensity: 0.35,
    roughness: 0.3,
  });
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.85,
  });

  const basePad = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.08, 1.5), padMat);
  basePad.position.y = 0.04;
  basePad.receiveShadow = true;
  group.add(basePad);

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(1.35, 1.62, 28),
    new THREE.MeshBasicMaterial({
      color: accentHex,
      transparent: true,
      opacity: 0.75,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.032;
  group.add(ring);

  // Twin bike-rack arches
  for (const rx of [-0.55, 0.55]) {
    const arch = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.04, 8, 16, Math.PI), metalMat);
    arch.position.set(rx, 0.08, -0.35);
    arch.castShadow = true;
    group.add(arch);
  }

  // Helmet stand on side with visible cyan safety helmet
  const helmetPost = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.12, 10), metalMat);
  helmetPost.position.set(0.88, 0.56, 0.35);
  helmetPost.castShadow = true;
  const helmetProp = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62),
    new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      emissive: 0x0891b2,
      emissiveIntensity: 0.45,
      roughness: 0.25,
    })
  );
  helmetProp.position.set(0.88, 1.14, 0.35);
  helmetProp.castShadow = true;
  group.add(helmetPost, helmetProp);

  // Parked vehicle miniature preview
  const vehiclePreview = new THREE.Group();
  vehiclePreview.position.set(-0.15, 0.08, 0.15);
  vehiclePreview.rotation.y = Math.PI * 0.15;

  if (kind === 'bike') {
    const wheelGeo = new THREE.TorusGeometry(0.21, 0.04, 8, 16);
    wheelGeo.rotateY(Math.PI / 2);
    for (const wz of [-0.42, 0.42]) {
      const w = new THREE.Mesh(wheelGeo, tireMat);
      w.position.set(0, 0.23, wz);
      w.castShadow = true;
      vehiclePreview.add(w);
    }
    const frame = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.65, 8), accentMat);
    frame.position.set(0, 0.48, 0);
    frame.rotation.x = Math.PI / 2 - 0.12;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.62, 8), metalMat);
    stem.position.set(0, 0.55, -0.36);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.52, 8), metalMat);
    bar.rotation.z = Math.PI / 2;
    bar.position.set(0, 0.84, -0.36);
    vehiclePreview.add(frame, stem, bar);
  } else {
    const deck = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.95), accentMat);
    deck.position.set(0, 0.15, 0);
    deck.castShadow = true;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.032, 0.8, 8), metalMat);
    stem.position.set(0, 0.54, -0.36);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.46, 8), tireMat);
    bar.rotation.z = Math.PI / 2;
    bar.position.set(0, 0.93, -0.36);
    const wheelGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.07, 12);
    wheelGeo.rotateZ(Math.PI / 2);
    for (const wz of [-0.38, 0.38]) {
      const w = new THREE.Mesh(wheelGeo, tireMat);
      w.position.set(0, 0.13, wz);
      vehiclePreview.add(w);
    }
    vehiclePreview.add(deck, stem, bar);
  }

  group.add(vehiclePreview);
  return { group, ring, vehiclePreview, helmetProp };
}

export interface SecretStarRig {
  group: THREE.Group;
  starGroup: THREE.Group;
  ring: THREE.Mesh;
}

export function createSecretStarMesh(alreadyFound: boolean): SecretStarRig {
  const group = new THREE.Group();
  const starGroup = new THREE.Group();
  starGroup.position.y = 1.25;

  const starShape = new THREE.Shape();
  const outer = 0.62;
  const inner = 0.27;
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) starShape.moveTo(x, y);
    else starShape.lineTo(x, y);
  }
  starShape.closePath();

  const geo = new THREE.ExtrudeGeometry(starShape, {
    depth: 0.18,
    bevelEnabled: true,
    bevelThickness: 0.055,
    bevelSize: 0.055,
    bevelSegments: 2,
  });
  geo.center();

  const starMat = new THREE.MeshStandardMaterial({
    color: alreadyFound ? 0xcbd5e1 : 0xfde047,
    emissive: alreadyFound ? 0x64748b : 0xf59e0b,
    emissiveIntensity: alreadyFound ? 0.2 : 0.72,
    roughness: 0.18,
    metalness: 0.65,
    transparent: alreadyFound,
    opacity: alreadyFound ? 0.42 : 1,
  });
  const starMesh = new THREE.Mesh(geo, starMat);
  starMesh.castShadow = !alreadyFound;

  const haloMat = new THREE.MeshStandardMaterial({
    color: alreadyFound ? 0x94a3b8 : 0xfef08a,
    emissive: alreadyFound ? 0x475569 : 0xfbbf24,
    emissiveIntensity: alreadyFound ? 0.15 : 0.65,
    roughness: 0.25,
    metalness: 0.8,
    transparent: alreadyFound,
    opacity: alreadyFound ? 0.35 : 0.9,
  });
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.035, 8, 28), haloMat);
  halo.rotation.x = Math.PI * 0.35;

  starGroup.add(starMesh, halo);
  group.add(starGroup);

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.65, 0.88, 24),
    new THREE.MeshBasicMaterial({
      color: alreadyFound ? 0x94a3b8 : 0xfacc15,
      transparent: true,
      opacity: alreadyFound ? 0.22 : 0.68,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.032;
  group.add(ring);

  const shadow = createContactShadow(0.5, alreadyFound ? 0.18 : 0.34);
  group.add(shadow);

  return { group, starGroup, ring };
}

export function createRoundaboutMesh(
  innerRadius: number,
  outerRadius: number,
  asphaltTex: THREE.CanvasTexture,
  asphaltBumpMap: THREE.Texture,
  signTex?: THREE.CanvasTexture
): THREE.Group {
  const group = new THREE.Group();

  const asphaltMat = new THREE.MeshStandardMaterial({
    map: asphaltTex,
    bumpMap: asphaltBumpMap,
    bumpScale: 0.025,
    color: 0xffffff,
    roughness: 0.88,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  // Circular road apron
  const roadRing = new THREE.Mesh(
    new THREE.RingGeometry(innerRadius - 0.1, outerRadius, 48),
    asphaltMat
  );
  roadRing.rotation.x = -Math.PI / 2;
  roadRing.position.y = 0.012;
  roadRing.receiveShadow = true;
  group.add(roadRing);

  // Dashed circular white lane guide in the middle of the circulating lane
  const midR = (innerRadius + outerRadius) * 0.5;
  const dashMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 });
  const dashGeo = new THREE.PlaneGeometry(0.95, 0.22);
  dashGeo.rotateX(-Math.PI / 2);
  const dashCount = 20;
  for (let i = 0; i < dashCount; i++) {
    const angle = (i / dashCount) * Math.PI * 2;
    const dash = new THREE.Mesh(dashGeo, dashMat);
    dash.position.set(Math.cos(angle) * midR, 0.022, Math.sin(angle) * midR);
    dash.rotation.y = -angle + Math.PI / 2;
    group.add(dash);
  }

  // Yellow outer apron rim curb + inner raised concrete ring
  const curbMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.65 });
  const yellowCurbMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.5 });
  const innerCurb = new THREE.Mesh(
    new THREE.CylinderGeometry(innerRadius + 0.14, innerRadius + 0.2, 0.24, 32),
    yellowCurbMat
  );
  innerCurb.position.y = 0.12;
  innerCurb.castShadow = true;
  innerCurb.receiveShadow = true;
  group.add(innerCurb);

  const innerLip = new THREE.Mesh(
    new THREE.TorusGeometry(innerRadius + 0.05, 0.12, 8, 32),
    curbMat
  );
  innerLip.rotation.x = Math.PI / 2;
  innerLip.position.y = 0.22;
  group.add(innerLip);

  // Raised central green garden island
  const grassIsland = new THREE.Mesh(
    new THREE.CylinderGeometry(innerRadius - 0.08, innerRadius - 0.04, 0.28, 32),
    new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.85 })
  );
  grassIsland.position.y = 0.15;
  grassIsland.receiveShadow = true;
  group.add(grassIsland);

  const flowerAccentColors = [0xf43f5e, 0xfbbf24, 0x38bdf8, 0xa855f7];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const r = innerRadius * 0.58;
    const bush = new THREE.Mesh(
      new THREE.SphereGeometry(0.38, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.8 })
    );
    bush.position.set(Math.cos(a) * r, 0.42, Math.sin(a) * r);
    bush.castShadow = true;
    const bloom = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 8, 8),
      new THREE.MeshStandardMaterial({
        color: flowerAccentColors[i % flowerAccentColors.length],
        roughness: 0.45,
      })
    );
    bloom.position.set(Math.cos(a) * r, 0.68, Math.sin(a) * r);
    group.add(bush, bloom);
  }

  // Central roundabout column + blue roundabout sign
  const plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(0.6, 0.72, 0.55, 16),
    curbMat
  );
  plinth.position.y = 0.45;
  plinth.castShadow = true;
  group.add(plinth);

  if (signTex) {
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.38, metalness: 0.65 });
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.3, 10), poleMat);
    pole.position.y = 1.65;
    group.add(pole);
    const signMat = new THREE.MeshStandardMaterial({
      map: signTex,
      transparent: true,
      alphaTest: 0.25,
      side: THREE.DoubleSide,
    });
    const sign1 = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.15), signMat);
    sign1.position.set(0, 2.65, 0.05);
    const sign2 = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.15), signMat);
    sign2.position.set(0, 2.65, -0.05);
    sign2.rotation.y = Math.PI;
    group.add(sign1, sign2);
  }

  return group;
}

export interface ActiveBusStopRig {
  group: THREE.Group;
  statusMat: THREE.MeshStandardMaterial;
  waitRing: THREE.Mesh;
}

export function createActiveBusStopMesh(
  woodBumpMap?: THREE.Texture,
  bannerTex?: THREE.CanvasTexture,
  poleSignTex?: THREE.CanvasTexture
): ActiveBusStopRig {
  const group = new THREE.Group();
  const shelter = createBusTerminalMesh(woodBumpMap, bannerTex);
  group.add(shelter);

  // Yellow "Wait behind the line" curb safety strip in front of shelter (-Z edge)
  const yellowLine = new THREE.Mesh(
    new THREE.BoxGeometry(5.8, 0.035, 0.34),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 })
  );
  yellowLine.position.set(0, 0.025, -1.45);
  yellowLine.receiveShadow = true;
  group.add(yellowLine);

  // Pole sign icon facing both approaches
  if (poleSignTex) {
    const boardMat = new THREE.MeshStandardMaterial({ map: poleSignTex, roughness: 0.35 });
    const f1 = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.62), boardMat);
    f1.position.set(-2.75, 2.78, -0.87);
    const f2 = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.62), boardMat);
    f2.position.set(-2.75, 2.78, -1.03);
    f2.rotation.y = Math.PI;
    group.add(f1, f2);
  }

  // Animated arrival / boarding beacon orb atop bus stop pole
  const statusMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.5,
    roughness: 0.25,
  });
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 14), statusMat);
  beacon.position.set(-2.75, 3.25, -0.95);
  group.add(beacon);

  // Subtle green waiting-zone ring on sidewalk
  const waitRing = new THREE.Mesh(
    new THREE.RingGeometry(1.1, 1.35, 28),
    new THREE.MeshBasicMaterial({
      color: 0x22c55e,
      transparent: true,
      opacity: 0.65,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  waitRing.rotation.x = -Math.PI / 2;
  waitRing.position.set(0, 0.032, 0.25);
  group.add(waitRing);

  return { group, statusMat, waitRing };
}

export function createSafetyPosterBoardMesh(
  posterTex: THREE.CanvasTexture,
  accentHex: number,
  woodBumpMap?: THREE.Texture
): THREE.Group {
  const group = new THREE.Group();

  const postMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.42,
    metalness: 0.55,
  });
  const frameMat = new THREE.MeshStandardMaterial({
    color: 0x78350f,
    roughness: 0.72,
    bumpMap: woodBumpMap ?? null,
    bumpScale: 0.014,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    roughness: 0.35,
  });
  const posterMat = new THREE.MeshStandardMaterial({
    map: posterTex,
    roughness: 0.38,
  });

  // Two grounded posts
  for (const px of [-0.92, 0.92]) {
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 0.1, 10), postMat);
    foot.position.set(px, 0.05, 0);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 2.35, 10), postMat);
    post.position.set(px, 1.18, 0);
    post.castShadow = true;
    group.add(foot, post);
  }

  // Wooden backing board & decorative gable roof header
  const board = new THREE.Mesh(new THREE.BoxGeometry(2.15, 1.38, 0.14), frameMat);
  board.position.set(0, 1.72, 0);
  board.castShadow = true;
  board.receiveShadow = true;

  const cap = new THREE.Mesh(new THREE.BoxGeometry(2.34, 0.14, 0.24), accentMat);
  cap.position.set(0, 2.46, 0);
  cap.castShadow = true;

  // Front and back poster faces for double-sided readability
  const frontPoster = new THREE.Mesh(new THREE.PlaneGeometry(1.96, 1.2), posterMat);
  frontPoster.position.set(0, 1.72, 0.075);

  const backPoster = new THREE.Mesh(new THREE.PlaneGeometry(1.96, 1.2), posterMat);
  backPoster.position.set(0, 1.72, -0.075);
  backPoster.rotation.y = Math.PI;

  const shadow = createContactShadow(0.75, 0.26);
  group.add(board, cap, frontPoster, backPoster, shadow);

  return group;
}

export interface AmbientCyclistRig {
  group: THREE.Group;
  wheels: THREE.Mesh[];
  riderUpper: THREE.Group;
}

export function createAmbientCyclistMesh(
  vehicleKind: 'bike' | 'scooter',
  shirtHex: number,
  helmetHex: number
): AmbientCyclistRig {
  const group = new THREE.Group();
  const wheels: THREE.Mesh[] = [];

  const metalMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3, metalness: 0.72 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.85 });
  const frameMat = new THREE.MeshStandardMaterial({
    color: vehicleKind === 'bike' ? 0x0ea5e9 : 0x10b981,
    roughness: 0.32,
  });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf4c29f, roughness: 0.6 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtHex, roughness: 0.65 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.75 });
  const helmetMat = new THREE.MeshStandardMaterial({ color: helmetHex, roughness: 0.28 });

  if (vehicleKind === 'bike') {
    const wheelGeo = new THREE.TorusGeometry(0.22, 0.04, 8, 16);
    wheelGeo.rotateY(Math.PI / 2);
    for (const wz of [-0.46, 0.46]) {
      const w = new THREE.Mesh(wheelGeo, tireMat);
      w.position.set(0, 0.24, wz);
      w.castShadow = true;
      wheels.push(w);
      group.add(w);
    }
    const frameBar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.72), frameMat);
    frameBar.position.set(0, 0.46, 0);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, 0.56, 8), metalMat);
    stem.position.set(0, 0.54, -0.4);
    const handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.48, 8), tireMat);
    handlebar.rotation.z = Math.PI / 2;
    handlebar.position.set(0, 0.82, -0.4);
    group.add(frameBar, stem, handlebar);
  } else {
    const deck = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.05, 0.92), frameMat);
    deck.position.set(0, 0.16, 0);
    deck.castShadow = true;
    const wheelGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.06, 12);
    wheelGeo.rotateZ(Math.PI / 2);
    for (const wz of [-0.38, 0.38]) {
      const w = new THREE.Mesh(wheelGeo, tireMat);
      w.position.set(0, 0.12, wz);
      wheels.push(w);
      group.add(w);
    }
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.78, 8), metalMat);
    stem.position.set(0, 0.54, -0.36);
    const handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.44, 8), tireMat);
    handlebar.rotation.z = Math.PI / 2;
    handlebar.position.set(0, 0.92, -0.36);
    group.add(deck, stem, handlebar);
  }

  // Grounded rider with helmet
  const riderUpper = new THREE.Group();
  const baseY = vehicleKind === 'bike' ? 0.48 : 0.2;
  riderUpper.position.set(0, baseY, 0.04);

  const legs = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, 0.16), pantsMat);
  legs.position.set(0, 0.17, 0);
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 0.2), shirtMat);
  torso.position.set(0, 0.52, -0.02);
  torso.castShadow = true;

  for (const ax of [-0.19, 0.19]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.32, 0.09), shirtMat);
    arm.position.set(ax, 0.52, -0.22);
    arm.rotation.x = 0.85;
    riderUpper.add(arm);
  }

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), skinMat);
  head.position.set(0, 0.88, -0.04);
  head.castShadow = true;
  const helmet = new THREE.Mesh(
    new THREE.SphereGeometry(0.21, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62),
    helmetMat
  );
  helmet.position.set(0, 0.91, -0.04);
  helmet.castShadow = true;

  riderUpper.add(legs, torso, head, helmet);
  const shadow = createContactShadow(0.45, 0.28);
  group.add(riderUpper, shadow);

  return { group, wheels, riderUpper };
}



