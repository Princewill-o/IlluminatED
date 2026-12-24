"use client";

import { useEffect, useRef, useState } from "react";

import { Camera } from "lucide-react";
import * as THREE from "three";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";

import { removeCrayonColliders } from "./imported-pack";
import { placeRealisticCar } from "./realistic-car3d";
import { type Character3D, buildCharacter, npcLook } from "../char3d";
import type { TechEvent } from "../event-ads";
import { ambientLife } from "./ambient-life";
import { BENCH_SEAT, GARAGE, LIFT_CABIN, OFFICE_WORK, BUS_ROUTE_CODES, CAMERA_VIEW, WEATHER_NOW, type CameraMode, CAR_PAINT, JOB_CLIENTS, JOB_STATIONS, PET, DELIVERY_SCENE, COURIER, NPC_SPOTS, PLAYER, SHOVE, POLICE_CAR, COURT, LAW_STATUS, PANIC, PATROL, PLAYER_VEHICLE, PLAYER_WORK, RESCUES, TRAFFIC_BOXES, TUTOR, VISITOR, WORLD_RULES, cityRoadPaint, citySignalPosts, type VisitorKind } from "./art";
import { atmosphereShader, createAtmosphere } from "./atmosphere";
import { buildingVisibility } from "./building-visibility";
import { addCarParks3D } from "./car-parks3d";
import { cinematicRenderer } from "./cinematic-renderer";
import { batchCity } from "./city-batches";
import { CityBroadcast, useCityNews } from "./city-broadcast";
import { dressCity } from "./city-dressing";
import { cityGround } from "./city-ground";
import { CITY_LIGHT, aimSightline, cutawayShader, createCityMaterial } from "./city-material";
import { contactPool, sunShadows } from "./city-shadows";
import { coachModel } from "./coach3d";
import { play, soundOn } from "../sound";
import { type Door, type DoorSpot, doorSpot, exitSpot, makeDoor, tubeEntrance } from "./door3d";
import { driftingLeaves } from "./drifting-leaves";
import { createEmergencyVehicle } from "./emergency-vehicle3d";
import { createEmoteFx } from "./emote-fx";
import { weatherLighting } from "./environment-palette";
import { ukPhase } from "./fx";
import { homeFurniture, kitFurnitureAsset, kitFurnitureFor } from "./home-furniture";
import { HudSlot } from "./hud";
import { illustratedLightShader, updateIllustratedLight } from "./illustrated-light";
import { impactEffects } from "./impact-fx";
import { buildRoom } from "./interiors";
import { roomShader } from "./interiors/kit";
import { londonEye } from "./london-eye3d";
import { addMeadow } from "./meadow3d";
import { makeNameplate } from "./nameplate";
import { createNavigationTrail } from "./navigation-trail";
import { type Pet3D, makePet } from "./pet3d";
import { presentSceneFrame } from "./present-frame";
import { registerSceneCapture } from "./scene-continuity";
import { createLighting, createRenderer, skyColours } from "./scene-setup";
import { curvedView, sceneryCulling } from "./scenery-culling";
import { setShadowTaps, shadowTaps, softSunShadowsChunk } from "./soft-sun-shadows";
import { attachWorldBatch, mergeSolidScenery, mergeStaticScenery, registerSolidSceneryMaterial, solidScenerySignature, staticScenerySignature } from "./static-scenery-batches";
import { createStaticShadowBatch, staticShadowEligible } from "./static-shadow-batches";
import { foldVehicle, streetVehicle } from "./street-vehicles";
import { addStreetscape } from "./streetscape3d";
import { addMountainRing } from "./terrain3d";
import { RIDE, TRAIN_CALL } from "./train-state";
import { addUKGateways, addUKScenery, regionalTrafficClearance } from "./uk-scenery";
import { universityLandmark } from "./university3d";
import { animateVehicle, disposeVehicle, rigVehicle } from "./vehicle-animation";
import { seatRows, seatedPerson, seeThrough } from "./vehicle-xray";
import { riverGeometry, riverSurface } from "./water-style3d";
import { createWeatherFx, isRain, isSnow, surfaceWeatherShader } from "./weather-fx";

import { hospitalAsset, freeCityAsset, hospitalBeds } from "@/game/core/additional-world-assets";
import type { WorldAffiliation } from "@/game/core/affiliation";
import { paintedCar } from "@/game/core/cars";
import { characterSpeed, locomotionClip, type LocomotionClip } from "@/game/core/character-locomotion";
import { residentIdentity } from "@/game/core/city-social";
import { cityWorkers, type CityWorker } from "@/game/core/city-workers";
import { COACHES, COACH_LENGTH, COACH_WIDTH } from "@/game/core/coaches";
import { COMPANIES, type Company } from "@/game/core/companies";
import type { Avatar } from "@/game/core/cosmetics";
import { look } from "@/game/core/cosmetics";
import { crayonBuildingAsset } from "@/game/core/crayon-vegetation";
import { type Emote, emoteById, emoteClip, emoteLength } from "@/game/core/emotes";
import { displayFrames } from "@/game/core/frame-budget";
import { furnitureById, type HomeAction } from "@/game/core/homes";
import { assetSeed, cityBuildingAsset, highlandBuildingAsset, interiorAsset, interiorPropLayout, interiorFloor, kaykitAsset, kaykitTool, platformTile } from "@/game/core/kaykit-world-assets";
import { counterKitAsset, roomKitDetails, mountainKitPlan, roofKitDetail, type KitDetail } from "@/game/core/kit-dressing";
import { highlandNatureDetail, studyKitDetails } from "@/game/core/kit-learning-landscape";
import { PRISON_LOOK } from "@/game/core/law";
import { liveRescueFrame, pathPoint } from "@/game/core/live-rescue";
import { residentActivity, residentMotionSeconds } from "@/game/core/living-world";
import { logoFor } from "@/game/core/logos";
import { buildLondon, cityCarParks } from "@/game/core/london";
import type { WorldNavigation } from "@/game/core/navigation";
import { weatherAt } from "@/game/core/needs";
import { crowdName } from "@/game/core/npc-talk";
import { type PetAction, parsePetTag } from "@/game/core/pets";
import { type Pursuit, prisonGuardPositions } from "@/game/core/pursuit";
import { PAINT_MATERIALS } from "@/game/core/realistic-cars";
import { buildHighlands } from "@/game/core/regions";
import { rescueFrame } from "@/game/core/rescue";
import { commuterPhase, residentPaths, residentPose } from "@/game/core/residents";
import { ROLE_UNIFORMS } from "@/game/core/roles";
import { DEFAULT_ROOM, type RoomStyle, type WallPattern } from "@/game/core/room-designs";
import { STREET_CUSTODY } from "@/game/core/street-custody";
import { T as DISPUTE_T, disputeAt, disputeFrame, disputeSpots } from "@/game/core/street-disputes";
import { SCAFFOLD_LEVELS, streetWorks } from "@/game/core/street-works";
import { DOWNTOWN_LANDMARKS, LOWPOLY_LANDMARKS, downtownAsset, downtownBuildingAsset, lowpolyCityBuilding, suppliedCityBuilding, voxelOfficeAsset, voxelOfficePalette } from "@/game/core/supplied-building-assets";
import { trafficAdvance } from "@/game/core/traffic-flow";
import { crossingPedestrianPoses, signalAt, trafficMoveDistance, type TrafficVehicle } from "@/game/core/traffic-rules";
import { arriveFrame, departFrame, trainFrame, trainStop } from "@/game/core/train";
import { ukTrafficRoutes, ukTrafficOffset, ukAmbientPeople, ukTrafficCount } from "@/game/core/uk-traffic";
import { buildUKScene, UK_GATEWAYS } from "@/game/core/uk-world";
import { universityById } from "@/game/core/universities";
import { BUS_LENGTH, BUS_WIDTH, CAR_LENGTH, CAR_WIDTH, ROAD_LANE_OFFSET } from "@/game/core/vehicles";
import { frameMapCamera, followPlayerCamera, roofInTheWay, streetCamera } from "@/game/core/view-framing";
import { adaptivePixelRatio, curvedVertexShader, immersiveMotion, lowerTier, physicalSurface, populationBudget, visualProfile, type GraphicsTier } from "@/game/core/visual-quality";
import { ROLE_TOP, workforceFor } from "@/game/core/workforce";
import { STATION_PLATFORM_Y } from "@/game/core/world";
import { TILE, blocked, elevationAt, policeBuilding, type Portal, type WorldMap } from "@/game/core/world";

export { NPC_SPOTS } from "./art";

/**
 * The live 3D world (three.js), viewed like Animal Crossing: a tilted camera that
 * follows you and a "rolling log" world that curves away towards the horizon.
 * Same layout and collisions as the 2D game (london.ts / regions.ts); 1 unit = 1 tile.
 * Scenery combines the supplied KayKit, Atomic Realm and city packs with
 * existing landmarks and transit models; source licences live beside each pack.
 */

export interface Mover3D {
  pet?: string | null;
  badge?: string | null;
  username?: string;
  affiliation?: WorldAffiliation | null;
  id: string;
  x: number;
  y: number;
  walking: boolean;
  /** 1 when on a mezzanine or upper floor. */
  level?: number;
  avatar: Avatar;
  car?: string | null;
  heading?: number;
  /** Speech bubble text (emotes, phrases and chat), shown above the nameplate. */
  chat?: string | null;
  /** What they're doing (emote, jump or flip) and when it was heard. */
  emote?: { id: string; at: number } | null;
}

// ── Rolling-log curvature: every material bends the world down away from the camera focus ──
const FOCUS = { value: new THREE.Vector3() };
/** Curvature (z, x): strong outdoors, off indoors. */
const BEND = { value: new THREE.Vector2(0.0055, 0.0012) };
/** ?weather= on the local showcase route, for screenshots of every kind. */
const PREVIEW_WEATHER: Record<string, string> = { clear: "Sunny", sunny: "Sunny", cloudy: "Cloudy", windy: "Windy", fog: "Fog", drizzle: "Drizzle", rain: "Light rain", "heavy-rain": "Heavy rain", storm: "Thunderstorm", snow: "Snow", "heavy-snow": "Heavy snow" };
/** Longest wait behind the loading screen before showing whatever has arrived. */
const PATIENCE_MS = 9000;
/** How long the arrival shot takes to settle. */
const ARRIVAL_MS = 2600;
/** A hundred residents carry thousands of bones. While someone is out of sight, skip theirs. */
function restBones(figure: THREE.Object3D, root: THREE.Object3D) {
  if (figure.userData.rests) return;
  figure.userData.rests = true;
  const update = figure.updateMatrixWorld;
  figure.updateMatrixWorld = function (force) { if (this.visible && root.visible) update.call(this, force); };
}
/** Name tags move by transform alone, so following someone never makes the page re-lay itself out. */
function moveLabel(label: HTMLElement, x: number, y: number) {
  const next = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
  if (label.dataset.at !== next) { label.dataset.at = next; label.style.left = label.style.top = "0"; label.style.transform = next; }
}
const VIEWS: CameraMode[] = ["follow", "wide", "overhead", "behind", "first"];
const VIEW_NAMES: Record<CameraMode, string> = { follow: "Follow", wide: "Wide", overhead: "Top-down", behind: "Behind", first: "First person" };
const VIEW_HINTS: Record<CameraMode, string> = { follow: "The usual angled view", wide: "Further out, see more around you", overhead: "Look straight down on the streets", behind: "Over your shoulder, steer by looking", first: "Through your own eyes" };
/** Where a point appears once the world's curve is applied (labels must follow the bent ground). */
function bentPoint(target: THREE.Vector3, x: number, y: number, z: number) {
  const dz = z - FOCUS.value.z, dx = x - FOCUS.value.x;
  return target.set(x, y - dz * dz * BEND.value.x - dx * dx * BEND.value.y, z);
}
function bend(m: THREE.Material) {
  if (m.userData.bent) return;
  m.userData.bent = true;
  // Low-poly look: flat-shaded facets instead of smoothed curves.
  if ((m instanceof THREE.MeshStandardMaterial || m instanceof THREE.MeshLambertMaterial) && !m.userData.smooth) m.flatShading = true;
  const prepare = m.onBeforeCompile;
  const programKey = m.customProgramCacheKey();
  m.userData.ownProgram = programKey;
  m.onBeforeCompile = (sh, renderer) => {
    prepare.call(m, sh, renderer);
    sh.uniforms.uFocus = FOCUS;
    sh.uniforms.uBend = BEND;
    if (m instanceof THREE.MeshStandardMaterial || m instanceof THREE.MeshLambertMaterial) {
      illustratedLightShader(sh);
      // Snow settles and rain wets every lit surface (people stay as they are).
      if (m.userData.weatherProof) sh.defines = { ...(sh.defines ?? {}), WEATHER_PROOF: "" };
      surfaceWeatherShader(sh);
    }
    atmosphereShader(sh);
    sh.vertexShader = curvedVertexShader(sh.vertexShader)
      // Slimmed models ship without normals (facets come from the shader): give the shadow offset one.
      .replace("#include <beginnormal_vertex>", "#include <beginnormal_vertex>\nif ( dot( objectNormal, objectNormal ) < 0.01 ) objectNormal = vec3( 0.0, 1.0, 0.0 );")
      // Shadows are drawn and looked up in the flat world, before the curve. That keeps the map valid
      // while you walk, so it doesn't have to be redrawn on every frame.
      .replace("#include <shadowmap_vertex>", `#if defined( USE_SHADOWMAP )
        worldPosition.y += curveZ * curveZ * uBend.x + curveX * curveX * uBend.y;
      #endif
      #include <shadowmap_vertex>`);
    sh.fragmentShader = sh.fragmentShader.replace("#include <shadowmap_pars_fragment>", softSunShadowsChunk());
    // Low-poly facets: each flat face takes a slightly different tone, like hand-cut paper.
    sh.fragmentShader = sh.fragmentShader.replace("#include <normal_fragment_begin>", `#include <normal_fragment_begin>
      #ifdef FLAT_SHADED
      // Sliver triangles give a zero-length face normal (NaN), which bloom smears into a dark halo.
      if (!(dot(normal, normal) > 0.25)) normal = vec3(0.0, 0.0, 1.0);
      diffuseColor.rgb *= 0.94 + 0.12 * fract(sin(dot(floor(normal * 6.0 + 0.5), vec3(12.9898, 78.233, 37.719))) * 43758.5453);
      #endif`);
  };
  m.customProgramCacheKey = () => `${programKey}:rolling-world-atmosphere-v8:s${shadowTaps()}${m.userData.weatherProof ? ":dry" : ""}`;
  m.needsUpdate = true;
}
/** The shadow map is drawn in the flat world (see bend). */
const FLAT_DEPTH = new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});
/** Every solid, flat-coloured thing in the city shares these two. */
roomShader(cutawayShader);
const CITY = createCityMaterial(bend), CITY_DOUBLE = createCityMaterial(bend, THREE.DoubleSide);
const bendAll = (o: THREE.Object3D) =>
  o.traverse((c) => {
    const mesh = c as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.castShadow = !(Array.isArray(mesh.material)?mesh.material:[mesh.material]).some(m=>m.transparent||m instanceof THREE.MeshBasicMaterial);
    if (!mesh.customDepthMaterial) mesh.customDepthMaterial = FLAT_DEPTH;
    mesh.receiveShadow = !mesh.userData.foliage;
    (Array.isArray(mesh.material) ? mesh.material : [mesh.material]).forEach(bend);
  });

let speechTextures: THREE.CanvasTexture[] | null = null;
function speechMark() {
  if (!speechTextures) {
    speechTextures = [0, 1, 2].map(frame => {
      const canvas = document.createElement("canvas");
      canvas.width = 128; canvas.height = 88;
      const ctx = canvas.getContext("2d")!;
      ctx.fillStyle = "rgba(12, 26, 45, .16)";
      ctx.beginPath(); ctx.roundRect(13, 7, 102, 61, 23); ctx.fill();
      ctx.fillStyle = "#fffdf7";
      ctx.beginPath(); ctx.roundRect(10, 4, 102, 61, 23); ctx.fill();
      ctx.beginPath(); ctx.moveTo(34, 59); ctx.lineTo(28, 77); ctx.lineTo(51, 63); ctx.closePath(); ctx.fill();
      for (let dot = 0; dot < 3; dot++) {
        const x = 38 + dot * 23, y = 35 + (frame === dot ? -2 : 0);
        ctx.fillStyle = frame === dot ? "#4389dc" : "#92a1b4";
        ctx.beginPath(); ctx.arc(x, y, frame === dot ? 6.5 : 5.5, 0, Math.PI * 2); ctx.fill();
      }
      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      return texture;
    });
  }
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: speechTextures[0], transparent: true, depthWrite: false, toneMapped: false }));
  sprite.scale.set(0.88, 0.6, 1);
  sprite.position.set(0, 1.85, 0);
  sprite.visible = false;
  return sprite;
}

// ── Shared materials (soft, matte, Animal Crossing-ish) ──
const MATS = new Map<string, THREE.MeshStandardMaterial>();
const mat = (c: string) => {
  let m = MATS.get(c);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color: c, ...physicalSurface(c) });
    bend(m);
    registerSolidSceneryMaterial(m, FOCUS);
    MATS.set(c, m);
  }
  return m;
};
const BOX = new THREE.BoxGeometry(1, 1, 1);
function box(g: THREE.Group, colour: string, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) {
  // x right, y up, z south (tile y). Coordinates are min/max corners.
  const m = new THREE.Mesh(BOX, mat(colour));
  m.scale.set(Math.max(0.001, x1 - x0), Math.max(0.001, y1 - y0), Math.max(0.001, z1 - z0));
  m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  m.castShadow = true;
  m.receiveShadow = true;
  g.add(m);
  return m;
}

/** A canvas wallpaper, tiled across a wall. */
function wallpaper(pattern: WallPattern, base: string, repeatX: number) {
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const x = c.getContext("2d")!;
  x.fillStyle = base; x.fillRect(0, 0, 128, 128);
  const tone = new THREE.Color(base), light = tone.clone().lerp(new THREE.Color("#ffffff"), .28).getStyle(), dark = tone.clone().lerp(new THREE.Color("#000000"), .22).getStyle();
  if (pattern === "leaf") {
    for (let i = 0; i < 14; i++) {
      const px = (i * 47) % 128, py = (i * 83) % 128, a = (i * 1.3) % Math.PI;
      x.save(); x.translate(px, py); x.rotate(a); x.fillStyle = i % 2 ? light : dark;
      x.beginPath(); x.ellipse(0, 0, 26, 9, 0, 0, Math.PI * 2); x.fill();
      x.strokeStyle = dark; x.lineWidth = 1.5; x.beginPath(); x.moveTo(-24, 0); x.lineTo(24, 0); x.stroke(); x.restore();
    }
  } else if (pattern === "stripe") { x.fillStyle = light; for (let i = 0; i < 128; i += 32) x.fillRect(i, 0, 14, 128); }
  else if (pattern === "panel") { x.strokeStyle = dark; x.lineWidth = 3; x.strokeRect(10, 10, 108, 108); x.strokeStyle = light; x.strokeRect(14, 14, 100, 100); }
  else if (pattern === "check") { x.fillStyle = light; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) x.fillRect(i * 32, j * 32, 32, 32); }
  else if (pattern === "grid") { x.strokeStyle = light; x.globalAlpha = .45; x.lineWidth = 2; for (let i = 0; i <= 128; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 128); x.moveTo(0, i); x.lineTo(128, i); x.stroke(); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeatX, 2.2);
  const m = new THREE.MeshStandardMaterial({ map: t, roughness: .9, metalness: 0 }); bend(m);
  return m;
}
/** The cosy cutaway room: two walls, panelling, floorboards, string lights and an optional brick base. */
function buildRoomShell(world: THREE.Group, room: RoomStyle) {
  const backWall = box(world, room.wall, 1, 0.25, 1.92, 19, 3.1, 2.0);
  const sideWall = box(world, room.side ?? room.wall, 0.92, 0.25, 2, 1.0, 3.1, 13);
  if (room.pattern !== "plain") {
    backWall.material = wallpaper(room.pattern, room.wall, 9);
    sideWall.material = wallpaper(room.pattern, room.side ?? room.wall, 5.5);
  }
  if (room.wainscot) {
    box(world, room.wainscot, 1, 0.02, 2.0, 19, 1.15, 2.05);
    box(world, room.wainscot, 1.0, 0.02, 2, 1.05, 1.15, 13);
    box(world, room.trim, 1, 1.15, 2.0, 19, 1.2, 2.07);
    box(world, room.trim, 1.0, 1.15, 2, 1.07, 1.2, 13);
  }
  // Skirting and cornice.
  box(world, room.trim, 1, 0.02, 2.0, 19, 0.16, 2.08);
  box(world, room.trim, 1.0, 0.02, 2, 1.08, 0.16, 13);
  box(world, room.trim, 1, 2.98, 1.96, 19, 3.1, 2.08);
  box(world, room.trim, 0.92, 2.98, 2, 1.08, 3.1, 13);
  // Floorboards.
  const floor = new THREE.Color(room.floor);
  for (let z = 2; z < 13; z += 0.5) {
    const shade = floor.clone().offsetHSL(0, 0, ((z * 7) % 3 - 1) * 0.018).getStyle();
    box(world, shade, 1, 0.005, z + 0.01, 19, 0.03, z + 0.49);
  }
  if (room.plinth) {
    box(world, "#8a5446", 0.9, -0.7, 13, 19.1, 0.03, 13.25);
    box(world, "#8a5446", 19, -0.7, 1.9, 19.25, 0.03, 13.25);
    box(world, "#f1ece4", 0.9, 0.0, 13.0, 19.1, 0.06, 13.3);
    for (let x = 1; x < 19; x += 0.6) for (const [y, off] of [[-0.25, 0], [-0.5, 0.3]] as const) box(world, "#6f4237", x + off, y, 13.25, x + off + 0.02, y + 0.2, 13.26);
  }
  if (room.lights !== "none") {
    const colour = room.lights === "neon" ? "#7ff7ff" : "#ffe7a3";
    const bulb = new THREE.MeshStandardMaterial({ color: colour, emissive: colour, emissiveIntensity: room.lights === "neon" ? 1.6 : 1.1 }); bend(bulb);
    if (room.lights === "neon") {
      const strip = new THREE.Mesh(BOX, bulb); strip.scale.set(18, 0.05, 0.05); strip.position.set(10, 2.85, 2.06); world.add(strip);
      const side = new THREE.Mesh(BOX, bulb); side.scale.set(0.05, 0.05, 11); side.position.set(1.06, 2.85, 7.5); world.add(side);
    } else {
      const shape = room.lights === "stars" ? new THREE.OctahedronGeometry(0.07) : new THREE.SphereGeometry(0.045, 8, 6);
      const count = 52, mesh = new THREE.InstancedMesh(shape, bulb, count), m4 = new THREE.Matrix4();
      for (let i = 0; i < count; i++) {
        const back = i < 34, t = back ? i / 33 : (i - 34) / 17;
        const sag = Math.sin((t * (back ? 6 : 3)) % 1 * Math.PI) * 0.22;
        m4.makeTranslation(back ? 1.3 + t * 17.4 : 1.08, 2.8 - sag, back ? 2.1 : 2.4 + t * 10);
        mesh.setMatrixAt(i, m4);
      }
      world.add(mesh);
    }
  }
}
function cyl(g: THREE.Group, colour: string, x: number, z: number, y0: number, y1: number, r: number, seg = 16, r2?: number) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r2 ?? r, r, y1 - y0, seg), mat(colour));
  m.position.set(x, (y0 + y1) / 2, z);
  m.castShadow = true;
  g.add(m);
  return m;
}
function roof(g: THREE.Group, colour: string, x0: number, z0: number, x1: number, z1: number, y: number, h: number) {
  // A pitched roof, ridge along x.
  const shape = new THREE.Shape();
  const d = z1 - z0;
  shape.moveTo(0, 0);
  shape.lineTo(d, 0);
  shape.lineTo(d / 2, h);
  shape.lineTo(0, 0);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: x1 - x0, bevelEnabled: false });
  const m = new THREE.Mesh(geo, mat(colour));
  m.rotation.y = Math.PI / 2;
  m.position.set(x0, y, z1);
  m.castShadow = true;
  g.add(m);
}

// ── Signs: crisp canvas-text panels (station names, shop fronts, cartoon company badges) ──
function sign(text: string, o: { bg: string; fg: string; w: number; h: number; font?: string; logo?: string | null; badge?: boolean }) {
  const H = 128;
  const W = Math.round((o.w / o.h) * H);
  const c = document.createElement("canvas");
  // 96px tall is as sharp as a board gets on screen; double-size canvases cost megabytes per shop.
  const K = Math.min(1536 / W, Math.max(0.5, Math.min(0.75, 0.5 + o.h * 0.4)));
  c.width = Math.round(W * K);
  c.height = Math.round(H * K);
  const ctx = c.getContext("2d")!;
  ctx.scale(K, K);
  ctx.fillStyle = o.bg;
  ctx.fillRect(0, 0, W, H);
  let x = H * 0.18;
  const logo = o.logo ? logoFor(o.logo) : null;
  if (logo) {
    const s = H * 0.76;
    ctx.save();
    ctx.translate(x, (H - s) / 2);
    ctx.scale(s / 64, s / 64);
    ctx.fillStyle = logo.bg;
    ctx.beginPath();
    ctx.roundRect(0, 0, 64, 64, 14);
    ctx.fill();
    for (const sh of logo.shapes) {
      ctx.fillStyle = sh.fill;
      ctx.fill(new Path2D(sh.d));
    }
    ctx.restore();
    x += s + H * 0.14;
  }
  if (o.badge) {
    // Our own hexagon Underground badge (not the real roundel).
    const r2 = H * 0.36;
    const cx = x + r2;
    const cy = H / 2;
    ctx.fillStyle = "#2b5fd9";
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 6;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i + Math.PI / 6;
      ctx[i ? "lineTo" : "moveTo"](cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(cx - r2 * 1.1, cy - 8, r2 * 2.2, 16);
    x += r2 * 2 + H * 0.16;
  }
  ctx.fillStyle = o.fg;
  ctx.font = o.font ?? `800 ${Math.round(H * 0.46)}px system-ui, sans-serif`;
  ctx.textBaseline = "middle";
  let size = Math.round(H * 0.46);
  while (ctx.measureText(text).width > W - x - H * 0.15 && size > 16) {
    size -= 4;
    ctx.font = o.font ? o.font.replace(/\d+px/, `${size}px`) : `800 ${size}px system-ui, sans-serif`;
  }
  ctx.fillText(text, logo || o.badge ? x : Math.max(x, (W - ctx.measureText(text).width) / 2), H / 2 + 2);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const m = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
  bend(m);
  const board = new THREE.Mesh(new THREE.PlaneGeometry(o.w, o.h), m);
  board.userData.sign = JSON.stringify([text, o]);
  return board;
}

// ── Kenney models ──
const loader = new GLTFLoader();
const CACHE = new Map<string, Promise<GLTF>>();
const load = (url: string) => {
  let p = CACHE.get(url);
  if (!p) {
    // Some slimmed kits ship without normals (the city shades flat); give them some so lighting still works.
    p = loader.loadAsync(url).then((gltf) => { gltf.scene.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return; if ((m.material as THREE.Material).name === "city-flat") m.material = CITY; else if (!m.geometry.attributes.normal) m.geometry.computeVertexNormals(); }); return gltf; });
    CACHE.set(url, p);
  }
  return p;
};
/** Places a model fitted into a footprint (x, z, w, d in tiles), standing on y. */
async function place(g: THREE.Group, url: string, x: number, z: number, w: number, d: number, y = 0, rot = 0) {
  const gltf = await load(url);
  const o = gltf.scene.clone(true);
  if(url.startsWith('/world3d/crayon-city/'))removeCrayonColliders(o);
  o.rotation.y = rot;
  const bb = new THREE.Box3().setFromObject(o);
  const size = bb.getSize(new THREE.Vector3());
  const s = Math.min(w / size.x, d / size.z);
  o.scale.setScalar(s);
  const bb2 = new THREE.Box3().setFromObject(o);
  const c = bb2.getCenter(new THREE.Vector3());
  o.position.set(x + w / 2 - c.x, y - bb2.min.y, z + d / 2 - c.z);
  o.userData.importedAsset=url;
  if(url.startsWith("/world3d/kaykit/"))o.userData.kaykitAsset=url;
  bendAll(o);
  // Alpha-cutout cards receive light but must not cast solid rectangular helper shadows.
  if(url.startsWith('/world3d/pixel-vegetation/'))o.traverse(c=>{const m=c as THREE.Mesh;if(m.isMesh&&(Array.isArray(m.material)?m.material:[m.material]).some(v=>(v as THREE.MeshStandardMaterial).alphaTest>0))m.castShadow=false;});
  g.add(o);
  return o;
}

/** The university's Blender model (blender/universities), fitted to its plot and facing the street.
 *  Falls back to the code-built landmark if the model can't load. */
async function placeUniversity(g: THREE.Group, id: string, t: { x: number; y: number; w: number; h: number; height?: number }) {
  try {
    const o = await place(g, `/world3d/universities/${id}.glb`, t.x + 0.1, t.y + 0.1, t.w - 0.2, t.h - 0.2, 0, Math.PI);
    o.traverse((c) => { const m = c as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
    return o;
  } catch {
    return universityLandmark(g, id, t, box, mat);
  }
}

/** IlluminatED's own Blender London kit (art/blender/london_kit.py). */
const LONDON_KIT = "/world3d/london/";
/** Places a kit model in a footprint, turned in quarter turns (0 = facing south). */
async function placeTurned(g: THREE.Group, url: string, x: number, z: number, w: number, d: number, y = 0, turn = 0) {
  const gltf = await load(url);
  const inner = gltf.scene.clone(true);
  inner.rotation.y = (turn * Math.PI) / 2;
  const o = new THREE.Group();
  o.add(inner);
  const size = new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3());
  // Kit models are authored 1 unit = 1 tile: fit them into the footprint, but never blow a
  // small piece (a stool, a lamp) up to fill it; it sits centred at its real size instead.
  const sx = Math.min(1, w / size.x), sz = Math.min(1, d / size.z);
  o.scale.set(sx, Math.min(sx, sz), sz);
  const bb = new THREE.Box3().setFromObject(o);
  const c = bb.getCenter(new THREE.Vector3());
  o.position.set(x + w / 2 - c.x, y - bb.min.y, z + d / 2 - c.z);
  bendAll(o);
  g.add(o);
  return o;
}

/** Sparkling droplets that rise from the fountain's top jet and fall into the tiers. */
function fountainSpray(cx: number, cz: number, top: number) {
  const count = 160;
  const pos = new Float32Array(count * 3);
  const seeds = Array.from({ length: count }, (_, i) => ({ a: (i * 2.399) % (Math.PI * 2), v: 0.6 + ((i * 37) % 17) / 40, t: (i * 0.137) % 1 }));
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: "#d9f3ff", size: 0.07, transparent: true, opacity: 0.85, depthWrite: false }));
  bend(pts.material as THREE.PointsMaterial);
  pts.frustumCulled = false;
  pts.userData.spin = true;
  let clock = 0;
  pts.userData.update = (secs: number) => {
    clock = secs;
    for (let i = 0; i < count; i++) {
      const s = seeds[i];
      const k = (clock * 0.55 * s.v + s.t) % 1;
      const r = k * 0.55 * s.v;
      pos[i * 3] = cx + Math.cos(s.a) * r;
      pos[i * 3 + 1] = top + 0.45 * Math.sin(k * Math.PI) * s.v - k * 0.6;
      pos[i * 3 + 2] = cz + Math.sin(s.a) * r;
    }
    geo.attributes.position.needsUpdate = true;
  };
  pts.userData.update(0);
  pts.userData.dispose = () => { geo.dispose(); (pts.material as THREE.Material).dispose(); };
  return pts;
}

/** The kit's compact cars need a shared real footprint, including their mirrors. */
async function placeCar(g: THREE.Group, car: string) {
  const { id: model, paint } = paintedCar(car);
  const fitted=await placeRealisticCar(g, model, load, bendAll);
  if(g.userData.vehicleRemoved){fitted.removeFromParent();return g;}
  if (paint) repaint(fitted, paint);
  g.userData.vehicleRig=rigVehicle(fitted,1);
  return fitted;
}

/** The same car folded into one mesh, for traffic and parked vans. */
const streetCar = (car: string) => streetVehicle(car, CITY, FLAT_DEPTH, async () => {
  const root = new THREE.Group();
  await placeCar(root, car);
  return { root, done: () => disposeVehicle(root) };
});

/** Respray a car's body panels (the materials named in PAINT_MATERIALS), leaving glass, tyres and lights alone. */
function repaint(car: THREE.Object3D, hex: string) {
  const done = new Map<THREE.Material, THREE.Material>();
  car.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const swap = (m: THREE.Material) => {
      if (!PAINT_MATERIALS.has(m.name)) return m;
      let fresh = done.get(m);
      if (!fresh) { const c = m.clone() as THREE.MeshStandardMaterial; c.map = null; c.color?.set(hex); c.needsUpdate = true; fresh = c; done.set(m, fresh); }
      return fresh;
    };
    mesh.material = Array.isArray(mesh.material) ? mesh.material.map(swap) : swap(mesh.material);
  });
}

/** London traffic, in order: three per round (one on each road loop). Buses lead each loop. */
const LONDON_TRAFFIC = [
  "bus", "bus", "bus",
  "taxi", "box-van@#f4f4f0", "sedan",
  "pickup@#f2a31b", "taxi", "box-van@#2b6fe0",
  "hatchback", "box-van@#c8322d", "suv",
  "taxi", "ev-hatch", "box-van@#2fa865",
];
const GROUND: Record<string, [string, number]> = {
  g: ["#8fd16f", 0.05],
  f: ["#88cc69", 0.05],
  T: ["#8fd16f", 0.05],
  "-": ["#e9e1d0", 0.12],
  _: ["#ecd8a4", 0.08],
  "=": ["#586171", 0],
  ":": ["#586171", 0],
  "|": ["#cbbfa8", 0.3],
  X: ["#e9e1d0", 0.12],
  L: ["#e9e1d0", 0.12],
  B: ["#ecd8a4", 0.08],
  k: ["#8fd16f", 0.05],
  // Car parks: aisle, empty bay, bay with a parked car.
  P: ["#5b6270", 0.015],
  U: ["#5b6270", 0.015],
  Q: ["#5b6270", 0.015],
};

function groundMesh(tiles: string[], highland: boolean, holes = new Set<string>()) {
  const pos: number[] = [];
  const col: number[] = [];
  const c = new THREE.Color();
  const quad = (x0: number, z0: number, x1: number, z1: number, y: number, hex: string) => {
    c.set(hex);
    pos.push(x0, y, z0, x0, y, z1, x1, y, z1, x0, y, z0, x1, y, z1, x1, y, z0);
    for (let i = 0; i < 6; i++) col.push(c.r, c.g, c.b);
  };
  const wall = (x0: number, z0: number, x1: number, z1: number, ya: number, yb: number, hex: string) => {
    c.set(hex);
    pos.push(x0, yb, z0, x0, ya, z0, x1, ya, z1, x0, yb, z0, x1, ya, z1, x1, yb, z1);
    for (let i = 0; i < 6; i++) col.push(c.r, c.g, c.b);
  };
  tiles.forEach((row, y) =>
    [...row].forEach((ch, x) => {
      if (ch === "w" || holes.has(`${x},${y}`)) return;
      const [hex0, h] = GROUND[ch] ?? (highland ? GROUND.g : ["#e9e1d0", 0.12]);
      let hex = hex0;
      // A soft checker on grass and paving, like hand-laid tiles.
      if ((x + y) % 2 && (ch === "-" || ch === "X" || ch === "L")) hex = "#e2d9c6";
      if ((x * 7 + y * 3) % 5 === 0 && (ch === "g" || ch === "T" || ch === "k")) hex = "#93d473";
      quad(x, y, x + 1, y + 1, h, hex);
      if (!highland && ["-", "X", "L"].includes(ch)) {
        // Staggered sandstone flags, baked into the existing ground mesh.
        const joint = "#c6bba7";
        quad(x, y + 0.49, x + 1, y + 0.51, h + 0.002, joint);
        const seam = x + (y % 2 ? 0.3 : 0.7);
        quad(seam, y, seam + 0.018, y + 0.49, h + 0.002, joint);
        quad(x + 0.49, y + 0.51, x + 0.51, y + 1, h + 0.002, joint);
      }
      // Kerb on the south edge where paving meets road.
      const below = tiles[y + 1]?.[x];
      if (below && (GROUND[below]?.[1] ?? 0.12) < h) wall(x, y + 1, x + 1, y + 1, (GROUND[below]?.[1] ?? 0), h, "#c7bda8");
      if (row[x + 1] === "w" || row[x - 1] === "w" || tiles[y + 1]?.[x] === "w" || tiles[y - 1]?.[x] === "w") {
        if (tiles[y + 1]?.[x] === "w") wall(x, y + 1, x + 1, y + 1, -0.35, h, highland ? "#b9ad8f" : "#cfc6b6");
      }
    }),
  );
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  geo.computeVertexNormals();
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.94 });
  bend(m);
  const mesh = new THREE.Mesh(geo, m);
  mesh.receiveShadow = true;
  return mesh;
}

/** Split the merged ground (six vertices per quad) into square chunks that share its
 * material, so the camera only draws the part of the city it can see. */
function chunkGround(mesh: THREE.Mesh, size = 32) {
  const g = mesh.geometry, pos = g.getAttribute("position");
  const names = Object.keys(g.attributes);
  const buckets = new Map<string, number[]>();
  for (let start = 0; start < pos.count; start += 6) {
    let x = Infinity, z = Infinity;
    for (let i = start; i < Math.min(start + 6, pos.count); i++) { x = Math.min(x, pos.getX(i)); z = Math.min(z, pos.getZ(i)); }
    const key = `${Math.floor(x / size)},${Math.floor(z / size)}`;
    const list = buckets.get(key) ?? [];
    list.push(start);
    buckets.set(key, list);
  }
  const group = new THREE.Group();
  group.name = "ground";
  for (const starts of buckets.values()) {
    const chunk = new THREE.BufferGeometry();
    for (const name of names) {
      const src = g.getAttribute(name) as THREE.BufferAttribute, n = src.itemSize;
      const out = new Float32Array(starts.length * 6 * n);
      let o = 0;
      for (const start of starts) {
        const end = Math.min(start + 6, src.count);
        out.set((src.array as Float32Array).subarray(start * n, end * n), o);
        o += (end - start) * n;
      }
      chunk.setAttribute(name, new THREE.BufferAttribute(o === out.length ? out : out.slice(0, o), n));
    }
    chunk.computeBoundingBox(); chunk.computeBoundingSphere();
    const part = new THREE.Mesh(chunk, mesh.material);
    part.receiveShadow = mesh.receiveShadow;
    // The curved-world culler decides visibility; three's flat frustum test would clip the bend.
    part.frustumCulled = false;
    group.add(part);
  }
  g.dispose();
  return group;
}

/** Current lane markings, zebras and stop lines use the same world positions
 * as the canvas fallback and traffic-rule collision checks. */
function roadMarkings(map: WorldMap) {
  const position: number[] = [], colour: number[] = [];
  const c = new THREE.Color();
  for (const paint of cityRoadPaint(map)) {
    const x = paint.x, z = paint.y, x1 = x + paint.w, z1 = z + paint.h;
    position.push(x, .018, z, x, .018, z1, x1, .018, z1, x, .018, z, x1, .018, z1, x1, .018, z);
    c.set(paint.colour);
    for (let i = 0; i < 6; i++) colour.push(c.r, c.g, c.b);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colour, 3));
  geometry.computeVertexNormals();
  const material = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
  bend(material);
  return new THREE.Mesh(geometry, material);
}

type Signal3D = { posts: ReturnType<typeof citySignalPosts>; lights: THREE.InstancedMesh; phases: string[] };
/** Traffic lights: the posts join the city batches, and every bulb in town is one instanced mesh. */
function streetSignals(world: THREE.Group): Signal3D {
  const posts = citySignalPosts();
  const material = new THREE.MeshBasicMaterial({ toneMapped: false });
  // The lamps melt away with their post when it stands between you and the camera.
  material.onBeforeCompile = cutawayShader;
  material.customProgramCacheKey = () => "signal-lamps";
  bend(material);
  // Three lamps, then the walking figure's head and body.
  const bulbs: [number, number, number, number, number][] = [[0, 2.82, .25, .12, .12], [0, 2.47, .25, .12, .12], [0, 2.12, .25, .12, .12], [0, 1.4, .24, .065, .065], [0, 1.22, .22, .06, .12]];
  const lights = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), material, Math.max(1, posts.length * bulbs.length));
  lights.name = "Traffic lamps"; lights.frustumCulled = false; lights.userData.keep = true;
  const holder = new THREE.Object3D(), bulb = new THREE.Object3D();
  holder.add(bulb);
  posts.forEach((post, p) => {
    const g = new THREE.Group(); g.position.set(post.x, 0, post.y);
    // Each head faces the driver approaching its stop line. Opposite and
    // perpendicular signals show their housing backs/sides, not another lane's green.
    g.rotation.y = post.approach === "north" ? 0 : post.approach === "south" ? Math.PI : post.approach === "east" ? -Math.PI / 2 : Math.PI / 2;
    world.add(g);
    cyl(g, "#3d4c58", 0, 0, .12, 2.85, .055, 8);
    box(g, "#5d6e7b", -.33, 1.88, -.15, .33, 3.06, .21);
    box(g, "#26343e", -.29, 1.92, -.17, .29, 3.02, .235);
    box(g, "#26343e", -.22, .95, -.13, .22, 1.54, .21);
    holder.position.copy(g.position); holder.rotation.copy(g.rotation);
    bulbs.forEach(([x, y, z, wide, tall], i) => {
      bulb.position.set(x, y, z); bulb.scale.set(wide, tall, wide * .6);
      holder.updateMatrixWorld(true);
      lights.setMatrixAt(p * bulbs.length + i, bulb.matrixWorld);
      lights.setColorAt(p * bulbs.length + i, SIGNAL_TINT.set("#53272c"));
    });
  });
  world.add(lights);
  return { posts, lights, phases: posts.map(() => "") };
}
const SIGNAL_TINT = new THREE.Color();
const SIGNAL_ON = ["#ff4b52", "#ffd04a", "#46f09c"], SIGNAL_OFF = ["#53272c", "#54472c", "#244736"];
function updateStreetSignals(signals: Signal3D | null, now: number) {
  if (!signals) return;
  let changed = false;
  signals.posts.forEach((post, p) => {
    const state = signalAt(post.junction, now), colour = state[post.axis], phase = `${colour}-${state.pedestrian}`;
    if (signals.phases[p] === phase) return;
    signals.phases[p] = phase; changed = true;
    for (let i = 0; i < 3; i++) signals.lights.setColorAt(p * 5 + i, SIGNAL_TINT.set(["red", "amber", "green"][i] === colour ? SIGNAL_ON[i] : SIGNAL_OFF[i]));
    // The walking figure glows green only during all-red.
    SIGNAL_TINT.set(state.pedestrian === "walk" ? SIGNAL_ON[2] : SIGNAL_ON[0]);
    signals.lights.setColorAt(p * 5 + 3, SIGNAL_TINT); signals.lights.setColorAt(p * 5 + 4, SIGNAL_TINT);
  });
  if (changed && signals.lights.instanceColor) signals.lights.instanceColor.needsUpdate = true;
}

/** Swap a small prop's parts for one mesh in the shared city material. */
function foldProp(g: THREE.Group) {
  g.updateMatrixWorld(true);
  const mesh = new THREE.Mesh(foldVehicle(g), CITY);
  mesh.customDepthMaterial = FLAT_DEPTH; mesh.castShadow = mesh.receiveShadow = true;
  g.clear(); g.add(mesh);
  return g;
}

// ── Buildings ──
const COMMERCIAL = "/world3d/commercial/";
const MIDRISE = "abcdefghijklmn".split("").map((c) => `${COMMERCIAL}building-${c}.glb`);
const TOWERS = "abcde".split("").map((c) => `${COMMERCIAL}building-skyscraper-${c}.glb`);

const ARCH = { stone: "#f6f2ea", ink: "#263950", glass: "#95cddd", brass: "#dfb968", slate: "#4c6078" };

// Three shared, small mural textures keep street art inexpensive to draw.
const MURALS = new Map<number, THREE.MeshBasicMaterial>();
function muralMaterial(variant: number) {
  const cached = MURALS.get(variant);
  if (cached) return cached;
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 384;
  const ctx = canvas.getContext("2d")!;
  const palette = [["#143d3a", "#a5f0cb", "#ffbd82"], ["#30264c", "#d2b7ff", "#ff876c"], ["#18364e", "#83d8ec", "#f6d88e"]][variant];
  ctx.fillStyle = palette[0];
  ctx.fillRect(0, 0, 768, 384);
  // Brick seams, flowing spray strokes, and deterministic paint flecks.
  ctx.strokeStyle = "#ffffff12";
  ctx.lineWidth = 2;
  for (let y = 0; y < 384; y += 32) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(768, y); ctx.stroke();
    for (let x = (y / 32 % 2) * 48; x < 768; x += 96) {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 32); ctx.stroke();
    }
  }
  ctx.lineCap = "round";
  for (let i = 0; i < 7; i++) {
    ctx.strokeStyle = i % 2 ? palette[1] : palette[2];
    ctx.globalAlpha = 0.24;
    ctx.lineWidth = 12 + i * 3;
    ctx.beginPath();
    ctx.moveTo(-30, 70 + i * 44);
    ctx.bezierCurveTo(220, -90 + i * 45, 480, 490 - i * 48, 800, 60 + i * 30);
    ctx.stroke();
  }
  ctx.globalAlpha = 0.55;
  for (let i = 0; i < 160; i++) {
    ctx.fillStyle = i % 2 ? palette[1] : palette[2];
    ctx.beginPath(); ctx.arc((i * 173 + variant * 37) % 768, (i * 97) % 384, 1 + i % 4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.save(); ctx.translate(384, 207); ctx.rotate(-0.055);
  ctx.textAlign = "center";
  ctx.font = "italic 900 104px system-ui, sans-serif";
  ctx.lineJoin = "round";
  ctx.lineWidth = 17; ctx.strokeStyle = "#101c2b";
  const word = ["STAY CURIOUS", "CREATE MORE", "DREAM BIG"][variant];
  ctx.strokeText(word, 0, 0, 670);
  ctx.fillStyle = palette[1]; ctx.fillText(word, 0, 0, 670);
  ctx.font = "700 20px system-ui, sans-serif";
  ctx.fillStyle = "#fff4df";
  ctx.fillText("ILLUMINATED  /  THE CITY IS YOUR CANVAS", 0, 57);
  ctx.restore();
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.MeshBasicMaterial({ map: texture, toneMapped: false });
  bend(material);
  MURALS.set(variant, material);
  return material;
}

/** Flush art panels and bronze edging stay inside existing building footprints. */
function artFrontage(g: THREE.Group, x: number, z: number, width: number, variant: number) {
  const w = Math.min(3.5, width * 0.32);
  if (w < 1.2) return;
  const cx = x + width - w / 2 - 0.25;
  box(g, ARCH.ink, cx - w / 2 - 0.08, 0.38, z - 0.06, cx + w / 2 + 0.08, 2.28, z + 0.035);
  box(g, ARCH.brass, cx - w / 2 - 0.09, 0.34, z, cx + w / 2 + 0.09, 0.4, z + 0.07);
  const mural = new THREE.Mesh(new THREE.PlaneGeometry(w, 1.75), muralMaterial(variant % 3));
  mural.position.set(cx, 1.32, z + 0.045);
  g.add(mural);
}

function architecturalPlanter(g: THREE.Group, x: number, z: number) {
  box(g, "#324b47", x - 0.35, 0.14, z - 0.22, x + 0.35, 0.55, z + 0.22);
  box(g, ARCH.brass, x - 0.36, 0.5, z - 0.23, x + 0.36, 0.56, z + 0.23);
  box(g, "#476f59", x - 0.28, 0.56, z - 0.17, x + 0.28, 0.86, z + 0.17);
  box(g, "#719579", x - 0.2, 0.86, z - 0.13, x + 0.2, 1.02, z + 0.13);
}

let telephoneHeader: THREE.Mesh | null = null;
const TELEPHONE_ROOF = new THREE.SphereGeometry(1, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2);
/** Classic red street kiosk. Opaque glazing avoids costly transparent layers. */
function telephoneBox(g: THREE.Group, x: number, z: number) {
  const red = "#d52b32", trim = "#a71824", glass = "#344d51";
  const kiosk = new THREE.Group();
  kiosk.position.set(x, 0, z);
  g.add(kiosk);
  box(kiosk, "#676a65", 0.1, 0.02, 0.1, 0.9, 0.15, 0.9);
  box(kiosk, red, 0.14, 0.15, 0.14, 0.86, 0.43, 0.86);
  // Dark interior, with recessed window panes on the front and both sides.
  box(kiosk, glass, 0.17, 0.43, 0.17, 0.83, 1.94, 0.83);
  for (const side of [0.14, 0.8]) {
    box(kiosk, red, side, 0.15, 0.14, side + 0.06, 2.15, 0.2);
    box(kiosk, red, side, 0.15, 0.8, side + 0.06, 2.15, 0.86);
  }
  // Six rows and three columns of narrow red glazing bars.
  for (let row = 0; row <= 6; row++) {
    const y = 0.43 + row * 0.25;
    box(kiosk, red, 0.18, y, 0.835, 0.82, y + 0.025, 0.86);
    for (const side of [0.14, 0.835]) box(kiosk, red, side, y, 0.18, side + 0.025, y + 0.025, 0.82);
  }
  for (let column = 1; column < 3; column++) {
    const p = 0.18 + column * 0.64 / 3;
    box(kiosk, red, p, 0.43, 0.835, p + 0.022, 1.96, 0.86);
    for (const side of [0.14, 0.835]) box(kiosk, red, side, 0.43, p, side + 0.025, 1.96, p + 0.022);
  }
  box(kiosk, trim, 0.12, 1.98, 0.12, 0.88, 2.22, 0.88);
  box(kiosk, red, 0.1, 2.22, 0.1, 0.9, 2.28, 0.9);
  const roof = new THREE.Mesh(TELEPHONE_ROOF, mat(red));
  roof.position.set(0.5, 2.28, 0.5); roof.scale.set(0.4, 0.2, 0.4);
  kiosk.add(roof);
  telephoneHeader ??= sign("TELEPHONE", { bg: "#f5ead0", fg: "#332c29", w: 0.61, h: 0.14, font: "700 42px Georgia, serif" });
  for (const side of [0, -1, 1]) {
    const header = telephoneHeader.clone();
    header.position.set(side === 0 ? 0.5 : side < 0 ? 0.115 : 0.885, 2.11, side === 0 ? 0.885 : 0.5);
    header.rotation.y = side * Math.PI / 2;
    kiosk.add(header);
  }
  // Brass latch, little crest, and a visible phone silhouette behind the glass.
  box(kiosk, ARCH.brass, 0.74, 0.99, 0.867, 0.77, 1.16, 0.9);
  box(kiosk, ARCH.brass, 0.47, 2.3, 0.855, 0.53, 2.37, 0.88);
  box(kiosk, "#b7bab2", 0.28, 1.04, 0.84, 0.44, 1.4, 0.845);
  box(kiosk, "#172328", 0.3, 1.16, 0.846, 0.34, 1.37, 0.855);
}

/** Framed glazing reads clearly from the street without transparent materials. */
function facadeWindow(g: THREE.Group, x: number, y: number, z: number, w: number, h: number, side = false) {
  const pane = (colour: string, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) =>
    side ? box(g, colour, z0, y0, x0, z1, y1, x1) : box(g, colour, x0, y0, z0, x1, y1, z1);
  pane(ARCH.stone, x - 0.055, y - 0.055, z, x + w + 0.055, y + h + 0.055, z + 0.055);
  pane(ARCH.glass, x, y, z + 0.056, x + w, y + h, z + 0.075);
  pane(ARCH.stone, x + w / 2 - 0.025, y, z + 0.076, x + w / 2 + 0.025, y + h, z + 0.09);
  pane(ARCH.ink, x - 0.08, y - 0.08, z - 0.03, x + w + 0.08, y - 0.02, z + 0.12);
}

type CityBuilding = Extract<ReturnType<typeof buildLondon>["things"][number], { kind: "building" }>;
/**
 * High-street and office exteriors in a London style: a brick supermarket with a white arched
 * canopy and glass doors, a bronze-framed glass shopfront, a grey rendered local store, and a
 * white office block with ribbon glazing. Signs carry the game's own names, never real logos.
 */
function streetExterior(g: THREE.Group, t: CityBuilding, kind: "supermarket" | "glass" | "local" | "office") {
  const x0 = t.x + 0.06, z0 = t.y + 0.06, w = t.w - 0.12, d = t.h - 0.12, front = z0 + d, cx = x0 + w / 2;
  const accent = t.accent ?? "#c8322d";
  const label = (text: string, y: number, bg: string, fg: string, width = w - 0.5, h = 0.42) => { const s = sign(text, { bg, fg, w: width, h }); s.position.set(cx, y, front + 0.14); g.add(s); };
  if (kind === "supermarket") {
    const brick = "#8a4b3a", mortar = "#a8624f";
    box(g, brick, x0, 0, z0, x0 + w, 4.2, front);
    for (let y = 0.3; y < 4.2; y += 0.3) box(g, mortar, x0 - 0.01, y, front - 0.01, x0 + w + 0.01, y + 0.025, front + 0.01);
    // White canopy with a soft arch, glass doors and windows underneath.
    box(g, "#f4f3ef", x0 + 0.25, 2.05, front, x0 + w - 0.25, 2.75, front + 0.55);
    for (let i = 0; i < 9; i++) { const a = (i / 8) * Math.PI, ax = cx + Math.cos(a) * (w / 2 - 0.55), ay = 2.05 - Math.sin(a) * 0.28; box(g, "#f4f3ef", ax - 0.16, ay, front + 0.36, ax + 0.16, 2.06, front + 0.55); }
    box(g, "#d9dde3", x0 + 0.4, 0, front + 0.02, x0 + w - 0.4, 1.95, front + 0.05);
    for (let x = x0 + 0.45; x < x0 + w - 0.5; x += 0.62) box(g, "#a8d4e6", x, 0.08, front + 0.06, x + 0.54, 1.85, front + 0.08);
    box(g, "#3d434d", cx - 0.5, 0, front + 0.085, cx + 0.5, 1.75, front + 0.1);
    box(g, "#c9e8f2", cx - 0.46, 0.04, front + 0.1, cx - 0.02, 1.7, front + 0.11); box(g, "#c9e8f2", cx + 0.02, 0.04, front + 0.1, cx + 0.46, 1.7, front + 0.11);
    // White piers either side and a dark roof line.
    for (const px of [x0, x0 + w - 0.3]) box(g, "#efede7", px, 1.6, front - 0.02, px + 0.3, 2.8, front + 0.35);
    box(g, "#3a2a24", x0 - 0.05, 4.2, z0 - 0.05, x0 + w + 0.05, 4.35, front + 0.05);
    label(t.label ?? "Supermarket", 3.35, "#8a4b3a", "#e8322b", w - 0.4, 0.6);
    box(g, "#2b5fd9", x0 + w - 0.2, 0, front - 0.6, x0 + w + 0.02, 1.9, front + 0.02); // side info board
    return;
  }
  if (kind === "glass") {
    const bronze = "#5b4636";
    box(g, "#cfd3d6", x0, 0, z0, x0 + w, 3.6, front - 0.1);
    box(g, bronze, x0, 0, front - 0.1, x0 + w, 3.6, front);
    box(g, "#8fbcd0", x0 + 0.12, 0.25, front + 0.005, x0 + w - 0.12, 2.75, front + 0.02);
    for (let x = x0 + 0.12; x <= x0 + w - 0.1; x += (w - 0.24) / 3) box(g, bronze, x - 0.04, 0.25, front + 0.02, x + 0.04, 2.75, front + 0.06);
    box(g, bronze, x0, 2.75, front - 0.02, x0 + w, 2.9, front + 0.06);
    box(g, "#a4d65e", x0 + 0.12, 1.0, front + 0.025, x0 + w - 0.12, 1.12, front + 0.04); // a bright band across the glass
    box(g, "#3a2f27", cx + 0.2, 0, front + 0.02, cx + 0.95, 2.2, front + 0.05);
    for (let y = 3.0; y < 3.55; y += 0.12) box(g, "#6b5545", x0 + 0.1, y, front + 0.01, x0 + w - 0.1, y + 0.05, front + 0.04);
    label(t.label ?? "Market", 2.05, "#8fbcd0", "#a4d65e", Math.min(2.4, w - 0.6), 0.42);
    return;
  }
  if (kind === "local") {
    const grey = "#8c8f9a", dark = "#4a4c55";
    box(g, grey, x0, 0, z0, x0 + w, 3.4, front);
    box(g, grey, x0 - 0.05, 2.85, front, x0 + w + 0.05, 3.4, front + 0.45); // deep overhang
    box(g, dark, x0 + 0.15, 2.25, front + 0.01, x0 + w - 0.15, 2.8, front + 0.04);
    for (let x = x0 + 0.15; x < x0 + w - 0.2; x += 1.0) {
      box(g, "#2f3138", x, 0.05, front + 0.01, x + 0.92, 2.2, front + 0.03);
      box(g, "#a9c8d6", x + 0.05, 0.1, front + 0.03, x + 0.87, 2.15, front + 0.045);
    }
    box(g, "#e98a1f", x0 + 0.25, 0.1, front + 0.045, x0 + 0.95, 1.95, front + 0.05); // the open door, warm inside
    label(t.label ?? "Local", 2.52, dark, "#f2a541", Math.min(2.6, w - 0.4), 0.4);
    return;
  }
  // A white office block with dark ribbon windows and a coloured sign high on the front.
  const white = "#f3f3f1";
  const floors = 5;
  box(g, "#3d4752", x0 + 0.1, 0, z0 + 0.1, x0 + w - 0.1, 1.2, front - 0.1);
  box(g, "#8fc1d6", x0 + 0.12, 0.05, front - 0.1, x0 + w - 0.12, 1.15, front - 0.08);
  for (let f = 0; f < floors; f++) {
    const y = 1.2 + f * 0.95;
    box(g, white, x0, y, z0, x0 + w, y + 0.32, front);
    box(g, "#2c3e50", x0 + 0.04, y + 0.32, z0 + 0.04, x0 + w - 0.04, y + 0.95, front - 0.04);
    for (let x = x0 + 0.3; x < x0 + w - 0.2; x += 0.55) box(g, "#7fa6bd", x, y + 0.36, front - 0.035, x + 0.42, y + 0.9, front - 0.02);
  }
  const top = 1.2 + floors * 0.95;
  box(g, white, x0, top, z0, x0 + w, top + 0.35, front);
  box(g, white, x0 - 0.04, 0, front - 0.6, x0 + 0.3, top + 0.35, front + 0.02); // a white fin at the corner
  const s = sign(t.label ?? "Offices", { bg: white, fg: accent, w: Math.min(2.6, w - 0.2), h: 0.5 });
  s.position.set(cx + 0.1, top - 0.45, front + 0.05); g.add(s);
}

function entrance(g: THREE.Group, cx: number, front: number, accent: string, width = 0.9) {
  box(g, ARCH.stone, cx - width / 2 - 0.1, 0.14, front - 0.04, cx + width / 2 + 0.1, 1.35, front + 0.06);
  box(g, ARCH.ink, cx - width / 2, 0.15, front + 0.065, cx + width / 2, 1.27, front + 0.09);
  box(g, "#b5dce2", cx - width / 2 + 0.06, 0.46, front + 0.095, cx + width / 2 - 0.06, 1.18, front + 0.11);
  box(g, ARCH.stone, cx - 0.025, 0.16, front + 0.115, cx + 0.025, 1.26, front + 0.13);
  box(g, ARCH.brass, cx + 0.09, 0.62, front + 0.14, cx + 0.13, 0.86, front + 0.17);
  box(g, accent, cx - width / 2 - 0.22, 1.34, front - 0.08, cx + width / 2 + 0.22, 1.44, front + 0.37);
}

/** Each employer has its own architecture, so a workplace is recognisable before its sign. */
function headquarters(g: THREE.Group, t: Extract<ReturnType<typeof buildLondon>["things"][number], { kind: "building" }>, co: Company) {
  const w = t.w - 0.16;
  const d = t.h - 0.16;
  const cx = w / 2;
  const a = co.accent;
  const f = d - 0.12;
  const b = new THREE.Group();
  b.position.set(t.x + 0.08, 0, t.y + 0.08);
  g.add(b);
  const body = (colour: string, top: number, inset = 0) => box(b, colour, inset, 0.14, 0.12 + inset, w - inset, top, f - inset);
  const cornice = (y: number, inset = 0, colour = ARCH.stone) => box(b, colour, inset - 0.04, y, 0.08 + inset, w - inset + 0.04, y + 0.12, f - inset + 0.06);
  const windows = (top: number, cols = 2, start = 2.15, inset = 0) => {
    const pitch = (w - inset * 2) / cols;
    for (let y = start; y + 0.56 < top; y += 1.0)
      for (let col = 0; col < cols; col++) facadeWindow(b, inset + col * pitch + pitch * 0.2, y, f - inset, pitch * 0.6, 0.56);
    for (let z = 0.7 + inset; z < f - 0.5; z += 1.25)
      for (let y = start; y + 0.56 < top; y += 1.0) facadeWindow(b, z, y, w - inset, 0.64, 0.56, true);
  };

  switch (co.building) {
    case "tower": {
      body(ARCH.ink, 2.1);
      box(b, "#92b9ce", 0.26, 2.1, 0.4, w - 0.26, 5.85, f - 0.26);
      for (const y of [2.2, 3.2, 4.2, 5.2, 5.85]) cornice(y, 0.23, ARCH.slate);
      for (const x of [0.42, cx, w - 0.42]) box(b, ARCH.stone, x - 0.04, 2.2, f - 0.25, x + 0.04, 5.85, f - 0.18);
      box(b, a, 0.58, 5.98, 1.0, w - 0.58, 6.3, f - 0.8);
      cyl(b, ARCH.brass, cx, d / 2, 6.3, 7.05, 0.035, 8);
      break;
    }
    case "dome":
    case "courthouse": {
      body("#ded2bc", 3.45);
      box(b, ARCH.ink, 0.16, 0.25, f - 0.22, w - 0.16, 2.8, f + 0.02);
      for (const x of [0.24, 0.78, w - 0.78, w - 0.24]) {
        cyl(b, ARCH.stone, x, f + 0.12, 0.3, 2.72, 0.1, 10);
        box(b, ARCH.stone, x - 0.16, 2.67, f - 0.03, x + 0.16, 2.81, f + 0.27);
        box(b, ARCH.stone, x - 0.16, 0.2, f - 0.03, x + 0.16, 0.34, f + 0.27);
      }
      box(b, ARCH.stone, -0.02, 2.81, f - 0.15, w + 0.02, 3.04, f + 0.32);
      roof(b, ARCH.slate, -0.04, f - 0.25, w + 0.04, f + 0.4, 3.04, 0.65);
      cornice(3.45);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(w * 0.37, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat(co.building === "dome" ? "#7aa39a" : ARCH.slate));
      dome.position.set(cx, 3.62, d * 0.43);
      b.add(dome);
      cyl(b, ARCH.brass, cx, d * 0.43, 3.62 + w * 0.37, 4.92, 0.055, 8);
      break;
    }
    case "barn":
    case "nursery": {
      const nursery = co.building === "nursery";
      body(nursery ? "#f2dbb8" : "#c96657", 2.9);
      roof(b, nursery ? "#78988a" : ARCH.slate, -0.03, 0.06, w + 0.03, f + 0.05, 2.9, 1.05);
      cornice(2.82);
      windows(2.9, 2, 2.05);
      if (nursery) for (let i = 0; i < 5; i++) box(b, [a, "#ffd166", "#6bc6ff", "#5fd3a5", a][i], 0.18 + i * (w - 0.36) / 5, 0.2, f + 0.025, 0.18 + (i + 0.7) * (w - 0.36) / 5, 0.9, f + 0.06);
      else {
        box(b, ARCH.stone, cx - 0.44, 3.06, f * 0.54, cx + 0.44, 3.68, f * 0.54 + 0.04);
        box(b, a, cx - 0.37, 3.13, f * 0.54 + 0.045, cx + 0.37, 3.61, f * 0.54 + 0.065);
      }
      break;
    }
    case "hospital": {
      body(ARCH.stone, 4.5);
      box(b, "#dce7e9", 0.16, 4.5, 0.35, w - 0.16, 4.8, f - 0.3);
      windows(4.5);
      for (const x of [0.08, w - 0.22]) box(b, a, x, 0.2, f - 0.015, x + 0.14, 4.46, f + 0.05);
      box(b, a, cx - 0.46, 4.85, d * 0.48, cx + 0.46, 5.74, d * 0.48 + 0.14);
      box(b, ARCH.stone, cx - 0.08, 4.99, d * 0.48 + 0.15, cx + 0.08, 5.6, d * 0.48 + 0.18);
      box(b, ARCH.stone, cx - 0.3, 5.21, d * 0.48 + 0.15, cx + 0.3, 5.37, d * 0.48 + 0.18);
      break;
    }
    case "factory": {
      body(co.id === "tesler" ? "#e4e9e8" : "#a7c3c4", 3.05);
      for (let z = 0.15; z < f - 0.5; z += 1.4) {
        roof(b, ARCH.slate, 0, z, w, Math.min(z + 1.35, f), 3.05, 0.64);
        box(b, ARCH.glass, 0.15, 3.12, z + 1.28, w - 0.15, 3.45, z + 1.31);
      }
      windows(3.05);
      box(b, a, w - 0.5, 3.05, 0.5, w - 0.2, 4.65, 0.88);
      box(b, ARCH.slate, w - 0.56, 4.65, 0.45, w - 0.14, 4.8, 0.93);
      break;
    }
    case "cinema": {
      body("#655d80", 3.65);
      for (const x of [0.16, w - 0.38]) box(b, a, x, 0.2, f, x + 0.22, 4.25, f + 0.08);
      box(b, ARCH.stone, 0.35, 3.3, f - 0.04, w - 0.35, 3.84, f + 0.09);
      box(b, a, 0.55, 3.38, f + 0.1, w - 0.55, 3.76, f + 0.13);
      box(b, a, -0.05, 1.38, f - 0.15, w + 0.05, 1.99, f + 0.49);
      for (let x = 0.12; x < w; x += 0.32) box(b, "#fff0be", x, 2.02, f + 0.38, x + 0.09, 2.12, f + 0.48);
      break;
    }
    case "bakery": {
      body("#eac9a1", 3.08);
      roof(b, "#6a7d8f", -0.03, 0.06, w + 0.03, f + 0.04, 3.08, 0.82);
      windows(3.08);
      const stripes = 8;
      for (let i = 0; i < stripes; i++) box(b, i % 2 ? ARCH.stone : a, i * w / stripes, 1.26, f - 0.05, (i + 1) * w / stripes, 1.39, f + 0.45);
      break;
    }
    case "crane": {
      body("#c49a7c", 3.45);
      windows(3.45);
      for (const y of [2.0, 3.45]) cornice(y, 0, ARCH.slate);
      const mast = w - 0.33;
      box(b, a, mast - 0.1, 0.2, 0.45, mast + 0.1, 5.35, 0.65);
      box(b, a, 0.15, 5.2, 0.36, w + 0.03, 5.4, 0.72);
      for (let y = 0.7; y < 5.1; y += 0.55) box(b, ARCH.slate, mast - 0.13, y, 0.42, mast + 0.13, y + 0.055, 0.68);
      cyl(b, ARCH.ink, 0.45, 0.54, 3.9, 5.2, 0.022, 6);
      box(b, a, 0.3, 3.7, 0.39, 0.6, 3.95, 0.69);
      break;
    }
    case "stadium": {
      body("#d9e4dc", 2.35);
      box(b, "#5c927b", 0.22, 2.36, 0.42, w - 0.22, 2.42, f - 0.4);
      for (const x of [0.08, w - 0.25]) box(b, ARCH.stone, x, 2.35, 0.12, x + 0.17, 3.12, f);
      for (const z of [0.3, f - 0.3]) {
        box(b, ARCH.slate, 0.14, 2.45, z, w - 0.14, 2.73, z + 0.2);
        for (const x of [0.25, w - 0.25]) {
          cyl(b, ARCH.slate, x, z + 0.1, 2.7, 4.3, 0.035, 6);
          box(b, "#fff0be", x - 0.18, 4.25, z, x + 0.18, 4.43, z + 0.18);
        }
      }
      break;
    }
    case "globe": {
      body("#b6ccdd", 3.3);
      windows(3.3);
      cornice(3.3);
      cyl(b, ARCH.brass, cx, d * 0.48, 3.42, 3.8, 0.1, 10);
      const globe = new THREE.Mesh(new THREE.SphereGeometry(0.77, 20, 12), mat(a));
      globe.position.set(cx, 4.45, d * 0.48);
      b.add(globe);
      for (const rotation of [0, Math.PI / 2]) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.79, 0.035, 5, 28), mat(ARCH.stone));
        ring.position.copy(globe.position);
        ring.rotation.y = rotation;
        b.add(ring);
      }
      break;
    }
  }
  // A shared street-level language: pale plinth, shaded double doors and a crisp fascia.
  box(b, ARCH.slate, 0, 0.14, f - 0.03, w, 0.27, f + 0.06);
  if (co.building !== "cinema") box(b, a, 0.02, 1.48, f - 0.03, w - 0.02, 1.98, f + 0.11);
  entrance(b, cx, f + 0.03, co.building === "bakery" ? ARCH.slate : a);
  ensureBuildingHeight(b,4.5);
}

/** A glazed learning pavilion and a sawtooth-roof workshop anchor the Study Quarter. */
function studyQuarterBuilding(g: THREE.Group, t: Extract<ReturnType<typeof buildLondon>["things"][number], { kind: "building" }>) {
  const w = t.w - 0.16;
  const d = t.h - 0.16;
  const maker = t.id === "makerspace";
  const accent = maker ? "#2c7f86" : "#755ab5";
  const b = new THREE.Group();
  b.position.set(t.x + 0.08, 0, t.y + 0.08);
  g.add(b);
  box(b, maker ? "#c58365" : "#e2dbef", 0, 0.15, 0, w, 4.45, d - 0.12);
  box(b, ARCH.stone, -0.04, 0.15, -0.04, w + 0.04, 0.32, d);
  box(b, ARCH.stone, -0.04, 4.4, -0.04, w + 0.04, 4.58, d);
  // A tall transparent-looking study frontage, in warm pale frames.
  for (let x = 0.35; x < w - 1; x += 1.35) facadeWindow(b, x, 0.7, d - 0.1, 0.96, 1.65);
  for (let z = 0.5; z < d - 0.7; z += 1.3) facadeWindow(b, z, 0.8, w, 0.88, 1.5, true);
  box(b, accent, 0.12, 3.74, d - 0.04, w - 0.12, 4.26, d + 0.08);
  entrance(b, w / 2, d - 0.02, accent, 1.1);
  if (maker) {
    for (let z = 0.12; z < d - 1; z += 1.5) {
      roof(b, ARCH.slate, 0, z, w, z + 1.4, 4.58, 0.75);
      box(b, ARCH.glass, 0.2, 4.67, z + 1.32, w - 0.2, 5.03, z + 1.36);
    }
    for (const x of [0.25, w - 0.4]) box(b, accent, x, 0.3, d - 0.04, x + 0.15, 3.2, d + 0.04);
  } else {
    // Roof garden and timber pergola remain inside the existing building footprint.
    box(b, "#8fb794", 0.35, 4.58, 0.35, w - 0.35, 4.71, d - 0.35);
    for (const x of [0.45, w - 0.55]) for (const z of [0.45, d - 0.55]) box(b, "#b7946b", x, 4.7, z, x + 0.1, 5.4, z + 0.1);
    for (let x = 0.4; x < w - 0.3; x += 0.55) box(b, "#c9aa7e", x, 5.36, 0.4, x + 0.12, 5.48, d - 0.35);
    for (const x of [0.5, w - 1.4]) {
      box(b, ARCH.stone, x, 4.71, 0.6, x + 0.85, 4.97, 1.35);
      box(b, "#6eaa7d", x + 0.08, 4.97, 0.68, x + 0.77, 5.2, 1.27);
    }
  }
  const plaque = sign(maker ? "MAKERSPACE" : "STUDY QUARTER", { bg: accent, fg: "#ffffff", w: w - 0.8, h: 0.4 });
  plaque.position.set(w / 2, 3.98, d + 0.1);
  b.add(plaque);
  ensureBuildingHeight(b,4.5);
}

/** Visual wayfinding follows the lobby's existing walkable interaction areas. */
function learningLobby(g: THREE.Group, map: WorldMap) {
  const welcome = sign(map.sign?.text ?? "Study Quarter · learn, work, grow", { bg: "#2b5fd9", fg: "#ffffff", w: 7, h: 0.65 });
  welcome.position.set(13, 2.2, 5.8);
  g.add(welcome);

  // The cabinet sits just behind the awards portal; the approach remains open.
  box(g, ARCH.ink, 3.85, 0.15, 4.05, 6.15, 0.65, 4.94);
  box(g, "#e6d2a5", 3.85, 0.65, 4.05, 6.15, 0.73, 4.94);
  box(g, "#46616c", 3.95, 0.73, 4.06, 6.05, 1.86, 4.14);
  for (const x of [3.85, 6.04]) box(g, ARCH.brass, x, 0.73, 4.05, x + 0.11, 1.92, 4.94);
  box(g, ARCH.ink, 3.8, 1.9, 4.01, 6.2, 2.03, 4.98);
  // A sculpted cup with handles, stem and a dark engraved plinth.
  box(g, ARCH.ink, 4.66, 0.74, 4.33, 5.34, 0.88, 4.8);
  cyl(g, ARCH.brass, 5, 4.56, 0.88, 1.1, 0.09, 12);
  cyl(g, "#e8c36d", 5, 4.56, 1.1, 1.59, 0.14, 16, 0.35);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.035, 6, 20), mat("#ffe2a0"));
  rim.position.set(5, 1.59, 4.56);
  rim.rotation.x = Math.PI / 2;
  g.add(rim);
  for (const x of [4.67, 5.33]) {
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.045, 6, 16), mat(ARCH.brass));
    handle.position.set(x, 1.35, 4.56);
    g.add(handle);
  }
  const awards = sign("YOUR AWARDS", { bg: ARCH.ink, fg: "#ffe2a0", w: 2.5, h: 0.38 });
  awards.position.set(5, 2.25, 4.96);
  g.add(awards);

  for (const desk of [
    { x: 2, cx: 4, accent: "#2b5fd9", rug: "#d8e5ee", title: "STUDY DESKS", subtitle: "Choose a subject · earn XP" },
    { x: 20, cx: 22, accent: "#247b69", rug: "#dce9de", title: "CAREERS DESK", subtitle: "Simulated work experience" },
  ]) {
    box(g, desk.rug, desk.x + 0.1, 0.03, 17.1, desk.x + 3.9, 0.045, 18.9);
    for (const x of [desk.x + 0.1, desk.x + 3.8]) box(g, "#b8a184", x, 0.15, 16.05, x + 0.1, 2.2, 16.15);
    box(g, desk.accent, desk.x + 0.1, 1.82, 16.03, desk.x + 3.9, 2.3, 16.19);
    const title = sign(desk.title, { bg: desk.accent, fg: "#ffffff", w: 3.5, h: 0.36 });
    title.position.set(desk.cx, 2.07, 16.21);
    g.add(title);
    const subtitle = sign(desk.subtitle, { bg: "#f6f2ea", fg: ARCH.ink, w: 3.5, h: 0.28 });
    subtitle.position.set(desk.cx, 1.65, 16.21);
    g.add(subtitle);
    // Small coloured books on the existing table connect each sign to its desk.
    for (let i = 0; i < 3; i++) box(g, [desk.accent, ARCH.brass, "#ce8b77"][i], desk.x + 0.3, 0.84 + i * 0.08, 16.28, desk.x + 0.86, 0.91 + i * 0.08, 16.65);
  }
}

function terrace(g: THREE.Group, t: { x: number; y: number; w: number; h: number; id: string; height?: number }, highland: boolean) {
  const seed = t.x * 7 + t.y * 13;
  const x0 = t.x + 0.08;
  const z0 = t.y + 0.08;
  const w = t.w - 0.16;
  const d = t.h - 0.16;
  const wall = highland ? ["#f2ead8", "#e6dcc6", "#efe6d4"][seed % 3] : ["#b9634a", "#a65840", "#d8be92", "#ead9bd", "#c26b4f"][seed % 5];
  const roofC = highland || seed % 3 ? "#4d5862" : "#65534f";
  const floors = Math.max(5, Math.ceil((t.height ?? 4.5) / .95));
  const top = 0.15 + floors * 0.95;
  box(g, wall, x0, 0, z0 + 0.25, x0 + w, top, z0 + d);
  box(g, "#877e77", x0, 0.12, z0 + d - 0.03, x0 + w, 0.27, z0 + d + 0.04);
  box(g, "#f6f2ea", x0 - 0.04, top - 0.12, z0 + d - 0.06, x0 + w + 0.04, top, z0 + d + 0.04);
  if (!highland) {
    for (let floor = 1; floor < floors; floor++) box(g, "#e8d5ba", x0, 0.11 + floor * 0.95, z0 + d - 0.02, x0 + w, 0.18 + floor * 0.95, z0 + d + 0.04);
    for (const x of [x0, x0 + w - 0.12])
      for (let y = 0.28; y < top - 0.2; y += 0.35) box(g, "#e8d5ba", x, y, z0 + d - 0.015, x + 0.12, y + 0.2, z0 + d + 0.045);
  }
  roof(g, roofC, x0 - 0.05, z0 + 0.2, x0 + w + 0.05, z0 + d + 0.05, top, 0.48);
  // Clear definition from the close camera: each house in the row gets its own
  // facade colour, divided by pale pilasters, with a white fascia and a dark
  // gutter under the eaves and a dark plinth line at the base.
  {
    const units = Math.max(1, Math.round(w / 2.6));
    const uw = w / units;
    const palette = highland ? ["#f2ead8", "#e8dfcb", "#efe5d2"] : ["#b9634a", "#d8be92", "#ead9bd", "#c26b4f", "#9fb3a6", "#e3c6b0", "#a65840"];
    for (let u = 0; u < units; u++) {
      const ux = x0 + u * uw;
      box(g, palette[(seed + u * 3) % palette.length], ux + 0.02, 0.27, z0 + d - 0.005, ux + uw - 0.02, top - 0.12, z0 + d + 0.012);
      if (u > 0) box(g, "#efe4cf", ux - 0.05, 0.2, z0 + d - 0.01, ux + 0.05, top - 0.08, z0 + d + 0.06);
    }
    box(g, "#fbf8f2", x0 - 0.07, top - 0.06, z0 + d + 0.02, x0 + w + 0.07, top + 0.05, z0 + d + 0.11);
    box(g, "#2e3338", x0 - 0.07, top - 0.1, z0 + d + 0.09, x0 + w + 0.07, top - 0.04, z0 + d + 0.15);
    box(g, "#3d3530", x0, 0.24, z0 + d + 0.035, x0 + w, 0.29, z0 + d + 0.055);
    // Ridge capping along the roof top.
    box(g, "#2f3439", x0 - 0.05, top + 0.46, z0 + 0.2 + (d - 0.2) / 2 - 0.05, x0 + w + 0.05, top + 0.52, z0 + 0.2 + (d - 0.2) / 2 + 0.05);
  }
  // Slate courses break up the broad, flat roof surface from the game camera.
  for (let course=1;course<5;course++) {
    const z=z0+d/2+(d/2)*course/5;
    const height=top+0.48*(1-course/5);
    box(g,"#778087",x0,height,z,x0+w,height+0.018,z+0.025);
  }
  const bays = Math.max(2, Math.round(w / 1.3));
  const bw = w / bays;
  const door = ["#1b3a6b", "#2d6a4f", "#2a2730", "#c8322d"][seed % 4];
  for (let b = 0; b < bays; b++) {
    if (b % 2 === 0) {
      const cx = x0 + b * bw + 0.15;
      box(g, highland ? "#c9bfaa" : "#8c4433", cx, top + 0.3, z0 + d * 0.45, cx + 0.35, top + 1.2, z0 + d * 0.45 + 0.3);
      box(g, "#d8cbb6", cx - 0.035, top + 1.16, z0 + d * 0.45 - 0.035, cx + 0.385, top + 1.27, z0 + d * 0.45 + 0.335);
    }
    for (let f = 0; f < floors; f++) {
      const y0 = 0.15 + f * 0.95;
      const wx0 = x0 + b * bw + bw * 0.28;
      const wx1 = x0 + b * bw + bw * 0.72;
      const zf = z0 + d;
      if (f === 0 && b === Math.floor(bays / 2)) {
        box(g, door, wx0, y0, zf - 0.02, wx1, y0 + 0.72, zf + 0.03);
        box(g, "#f6f2ea", wx0 - 0.05, y0 + 0.72, zf - 0.02, wx1 + 0.05, y0 + 0.8, zf + 0.04);
        box(g, "#f6f2ea", wx0 - 0.05, y0, zf, wx0, y0 + 0.72, zf + 0.05);
        box(g, "#f6f2ea", wx1, y0, zf, wx1 + 0.05, y0 + 0.72, zf + 0.05);
        box(g, ARCH.brass, wx1 - 0.07, y0 + 0.31, zf + 0.035, wx1 - 0.035, y0 + 0.37, zf + 0.065);
        box(g, "#c9bba2", wx0 - 0.09, 0.12, zf, wx1 + 0.09, 0.18, zf + 0.19);
        continue;
      }
      // Bay windows on alternate ground floors; a dark reveal around every frame.
      if (!highland && f === 0 && seed % 2 === 0) {
        box(g, "#efe4cf", wx0 - 0.12, 0.2, zf, wx1 + 0.12, y0 + 0.86, zf + 0.26);
        box(g, "#3b4652", wx0 - 0.05, y0 + 0.22, zf + 0.25, wx1 + 0.05, y0 + 0.74, zf + 0.29);
        box(g, "#f6f2ea", (wx0 + wx1) / 2 - 0.02, y0 + 0.22, zf + 0.28, (wx0 + wx1) / 2 + 0.02, y0 + 0.74, zf + 0.31);
        box(g, roofC, wx0 - 0.15, y0 + 0.86, zf - 0.02, wx1 + 0.15, y0 + 0.93, zf + 0.32);
        continue;
      }
      box(g, "#2a2622", wx0 - 0.09, y0 + 0.14, zf - 0.025, wx1 + 0.09, y0 + 0.82, zf + 0.017);
      box(g, "#f6f2ea", wx0 - 0.05, y0 + 0.18, zf - 0.02, wx1 + 0.05, y0 + 0.78, zf + 0.02);
      box(g, (seed+b+f)%3===0?"#c4b284":"#465967", wx0, y0 + 0.23, zf - 0.01, wx1, y0 + 0.73, zf + 0.03);
      box(g, "#f6f2ea", wx0, y0 + 0.47, zf - 0.01, wx1, y0 + 0.49, zf + 0.04);
      box(g, "#f6f2ea", (wx0 + wx1) / 2 - 0.015, y0 + 0.23, zf + 0.025, (wx0 + wx1) / 2 + 0.015, y0 + 0.73, zf + 0.045);
      box(g, "#d4c5ac", wx0 - 0.08, y0 + 0.14, zf - 0.02, wx1 + 0.08, y0 + 0.2, zf + 0.12);
      if (!highland && f===1) {
        box(g,"#4b6254",wx0-0.04,y0+0.09,zf+0.04,wx1+0.04,y0+0.23,zf+0.2);
        box(g,"#79916a",wx0,y0+0.23,zf+0.06,wx1,y0+0.31,zf+0.17);
      }
    }
  }
}

function ensureBuildingHeight(object:THREE.Object3D,minHeight=4.5){
  const bounds=new THREE.Box3().setFromObject(object),height=bounds.max.y-bounds.min.y;
  if(height>=minHeight)return;
  object.scale.y*=minHeight/Math.max(.01,height);object.updateMatrixWorld(true);
  const resized=new THREE.Box3().setFromObject(object);object.position.y+=.13-resized.min.y;
}

/** Familiar high-street places get their own frontage rather than a generic office. */
function restaurantShop(g: THREE.Group, t: Extract<ReturnType<typeof buildLondon>["things"][number], { kind: "building" }>) {
  const identity = `${t.id} ${t.label ?? ""}`.toLowerCase();
  const coffee = identity.includes("starbucks"), chicken = identity.includes("kfc"), burgers = identity.includes("mcdonald");
  if (!coffee && !chicken && !burgers) return false;
  const x = t.x + 0.12, z = t.y + 0.12, w = t.w - 0.24, d = t.h - 0.24;
  const accent = coffee ? "#006241" : chicken ? "#b72025" : "#c92627";
  const trim = burgers ? "#ffc72c" : "#fff7e9";
  const name = coffee ? "HEARTH & BEAN" : chicken ? "CLUCK & CO." : "BIG BUN";
  const h = 4.5;
  box(g, coffee ? "#e7d8bc" : "#e9e2d8", x, 0.12, z, x + w, h, z + d);
  box(g, "#302e30", x - 0.06, h, z - 0.06, x + w + 0.06, h + 0.18, z + d + 0.06);
  // Deep glazing, solid mullions and a separate entrance give the frontage depth.
  for (let i = 0; i < 3; i++) {
    const x0 = x + 0.18 + i * w / 3;
    const x1 = Math.min(x + w - 0.18, x0 + w / 3 - 0.2);
    box(g, "#344e55", x0, 0.35, z + d - 0.06, x1, 1.85, z + d + 0.03);
    box(g, "#9ec6c9", x0 + 0.06, 0.42, z + d + 0.035, x1 - 0.06, 1.77, z + d + 0.045);
    box(g, "#edf3e8", x0, 1.02, z + d + 0.05, x1, 1.07, z + d + 0.08);
  }
  const doorX = x + w / 2;
  box(g, "#233e42", doorX - 0.32, 0.14, z + d + 0.05, doorX + 0.32, 1.88, z + d + 0.1);
  box(g, "#bbd9d6", doorX - 0.25, 0.27, z + d + 0.105, doorX + 0.25, 1.75, z + d + 0.12);
  box(g, "#f2e9ce", doorX + 0.13, 0.8, z + d + 0.12, doorX + 0.18, 1.1, z + d + 0.16);
  box(g, accent, x - 0.04, 3.18, z + d - 0.05, x + w + 0.04, 3.8, z + d + 0.18);
  const board = sign(name, { bg: accent, fg: trim, w: Math.max(1.8, w - 0.4), h: 0.43 });
  board.position.set(x + w / 2, 3.48, z + d + 0.19);
  g.add(board);
  box(g, accent, x - 0.05, 3.04, z + d + 0.06, x + w + 0.05, 3.16, z + d + 0.55);
  if (chicken) {
    // Red and cream awning stripes and a bold bucket-shaped roof sign.
    for (let i = 0; i < 8; i++) box(g, i % 2 ? "#fff7e9" : accent, x + i * w / 8, 3.05, z + d + 0.1, x + (i + 1) * w / 8, 3.18, z + d + 0.56);
    cyl(g, "#fff7e9", x + w * 0.75, z + d * 0.45, h + 0.18, h + 0.9, 0.46, 20, 0.6);
    const bucket = sign("C&Co", { bg: accent, fg: "#ffffff", w: 0.76, h: 0.34 });
    bucket.position.set(x + w * 0.75, h + 0.58, z + d * 0.45 + 0.55);
    g.add(bucket);
  } else if (burgers) {
    // A big round bun badge on the roof reads clearly from across the street.
    const arches = sign("BUN", { bg: accent, fg: "#ffd166", w: 1.3, h: 1.05, font: "900 76px system-ui, sans-serif" });
    arches.position.set(x + w * 0.23, h + 0.72, z + d * 0.6);
    g.add(arches);
    box(g, "#ffd166", x, 0.13, z + d + 0.08, x + w, 0.25, z + d + 0.22);
  } else {
    roof(g, "#344d3e", x - 0.04, z - 0.04, x + w + 0.04, z + d * 0.7, h + 0.18, 0.65);
    for (const xx of [x + 0.22, x + w - 0.22]) cyl(g, "#3c6e45", xx, z + d + 0.18, 0.1, 0.56, 0.19, 12);
  }
  return true;
}

async function kaykitBuilding(g:THREE.Group,t:{id:string;x:number;y:number;w:number;h:number},url:string,scale=1,minHeight=4.5){
  const w=(t.w-.16)*scale,d=(t.h-.16)*scale;
  const object=await place(g,url,t.x+(t.w-w)/2,t.y+(t.h-d)/2,w,d,.13);
  const bounds=new THREE.Box3().setFromObject(object);
  // Give every city building a clear skyline above the player.
  // Preserve its footprint and ground contact while scaling only its height.
  const currentHeight=bounds.max.y-bounds.min.y;
  if(currentHeight<minHeight){object.scale.y*=minHeight/Math.max(.01,currentHeight);object.updateMatrixWorld(true);const tallBounds=new THREE.Box3().setFromObject(object);object.position.y+=.13-tallBounds.min.y;}
  object.position.z+=t.y+t.h-.08-bounds.max.z;
  if(url.startsWith('/world3d/kaykit/city/')&&assetSeed(t.id)%3===0){
    object.updateMatrixWorld(true);
    const roof=new THREE.Box3().setFromObject(object),detail=roofKitDetail(t.id);
    // Optional dressing must not make the building fall back to a second, overlapping mesh.
    await placeKitDetail(g,{...detail,x:roof.min.x+.18,z:roof.min.z+.18,y:roof.max.y+.02}).catch(()=>{});
  }
  return object;
}
async function kaykitPlatform(g:THREE.Group,x:number,z:number,mapId:string){
  const object=await place(g,platformTile(mapId),x+.015,z+.015,.97,.97,0);
  // Keep the top flush with the existing walkable surface; movement uses the same tile grid.
  object.position.y+=.025-new THREE.Box3().setFromObject(object).max.y;
  return object;
}

/** A readable, full-size hospital with its entrance centred on the real portal. */
function hospitalExterior(g: THREE.Group,t: Extract<ReturnType<typeof buildLondon>["things"][number],{kind:"building"}>) {
  const x=t.x+.12,z=t.y+.12,w=t.w-.24,d=t.h-.24,front=z+d,cx=t.x+t.w/2;
  const teal="#287a78",stone="#e5eee8",glass="#628f9a",top=Math.max(8,t.height);
  box(g,stone,x,.13,z,x+w,top,front);
  box(g,"#c0d5d2",x,top,z,x+w,top+.22,front);
  for(const edge of [x+.12,x+w-.52])box(g,teal,edge,.15,z+.12,edge+.4,top,front+.03);
  for(let floor=0;floor<4;floor++) {
    const base=.65+floor*1.75;
    box(g,"#b1c8c7",x+.15,base+1.38,front-.03,x+w-.15,base+1.48,front+.04);
    for(let bay=0;bay<6;bay++) {
      if(floor===0&&(bay===2||bay===3))continue;
      const px=x+.5+bay*1.48;
      facadeWindow(g,px,base,front+.045,1.04,1.18);
    }
  }
  box(g,glass,cx-1.15,.15,front-.025,cx+1.15,2.55,front+.06);
  box(g,"#dcecea",cx-.04,.16,front+.061,cx+.04,2.5,front+.09);
  box(g,teal,cx-2.4,2.65,front-.15,cx+2.4,2.9,front+.55);
  const title=sign("ST THOMAS' HOSPITAL",{bg:teal,fg:"#ffffff",w:6.4,h:.65});title.position.set(cx,3.35,front+.08);g.add(title);
  const sub=sign("RECEPTION  ·  CARE & RECOVERY",{bg:stone,fg:teal,w:5.5,h:.32});sub.position.set(cx,2.33,front+.12);g.add(sub);
  // A teal medical plus, distinct from protected Red Cross branding.
  box(g,teal,cx-.3,top+.25,z+d*.5,cx+.3,top+2.05,z+d*.5+.28);
  box(g,teal,cx-.9,top+.85,z+d*.5,cx+.9,top+1.45,z+d*.5+.28);
  for(const edge of [x+.85,x+w-.85])architecturalPlanter(g,edge,front-.32);
  const entranceMarker=sign("HOSPITAL",{bg:teal,fg:"#ffffff",w:2.1,h:.4});entranceMarker.position.set(x+1.45,4.75,front+.08);g.add(entranceMarker);
}

async function building(g: THREE.Group, t: Extract<ReturnType<typeof buildLondon>["things"][number], { kind: "building" }>) {
  const x0 = t.x + 0.08;
  const z0 = t.y + 0.08;
  const w = t.w - 0.16;
  const d = t.h - 0.16;
  const seed = t.x * 7 + t.y * 13;
  box(g, "#e9e1d0", x0 - 0.05, 0, z0 - 0.05, x0 + w + 0.05, 0.13, z0 + d + 0.05);
  if (t.id === "city-hospital") { hospitalExterior(g,t); return; }
  // London high-street and office fronts, modelled on the real thing.
  const street = t.companyId === "tescow" ? "supermarket" : ["macrosoft", "goggle", "netflics", "barklays", "lawz", "atlas"].includes(t.companyId ?? "") ? "office"
    : t.style === "shop" && !t.label ? (["glass", "local", "supermarket"] as const)[t.x % 3] : null;
  if (street) return streetExterior(g, t, street);
  const selected = suppliedCityBuilding(t);
  const crayon=selected||DOWNTOWN_LANDMARKS[t.id]||LOWPOLY_LANDMARKS[t.id] ? null : crayonBuildingAsset(t);
  const lowpoly=selected ? null : lowpolyCityBuilding(t, crayon!==null);
  if(lowpoly){
    try{
      const block=await kaykitBuilding(g,t,lowpoly,1,3);
      if(t.label){
        // The kit's own sign says what it is ("BANK", "HOTEL"); this board carries the place's name.
        const front=new THREE.Box3().setFromObject(block).max.z;
        const board=sign(t.label,{bg:t.accent??"#205743",fg:"#fff2b5",w:Math.min(t.w-.3,6),h:.5});
        board.position.set(t.x+t.w/2,1.72,front+.08);g.add(board);
      }
      return;
    }catch{ /* Fall back to the other kits below. */ }
  }
  const downtown=selected||crayon ? null : downtownBuildingAsset(t);
  if(downtown){
    try{
      const block=await kaykitBuilding(g,t,downtown,1,3.2);
      // Planters either side of the door, from the same kit.
      const front=new THREE.Box3().setFromObject(block).max.z;
      for(const side of [-1,1])await place(g,downtownAsset("planter"),t.x+t.w/2+side*(t.w*.34)-.22,front+.02,.44,.44,.13).catch(()=>{});
      if(t.label){
        const board=sign(t.label,{bg:t.accent??"#205743",fg:"#fff2b5",w:Math.min(t.w-.3,7),h:.6});
        board.position.set(t.x+t.w/2,2.3,front+.06);g.add(board);
      }
      return;
    }catch{ /* Fall back to the kit terrace below. */ }
  }
  if(crayon){
    try{
      await kaykitBuilding(g,t,crayon,1,t.id === "my-house" ? 6 : 4.5);
      if(t.label&&!t.companyId){
        const board=sign(t.label,{bg:t.accent??'#426e65',fg:'#f7f0d9',w:Math.min(t.w-.3,6),h:.35});
        board.position.set(t.x+t.w/2,1.6,t.y+t.h+.04);g.add(board);
      }
      return;
    }catch{ /* Existing model builders remain available if the supplied asset cannot load. */ }
  }
  if (t.id.startsWith("hotel-")) {
    const front = z0 + d - 0.65;
    const accent = t.accent ?? "#315b50";
    const top = Math.max(4.5,t.height);
    box(g, "#aa715a", x0, 0.15, z0, x0+w, top, front);
    for (const edge of [x0, x0+w-0.22]) box(g, "#dbc8a8", edge, 0.15, z0, edge+0.22, top, front+0.04);
    for (let level = 0; level < 5; level++) {
      const height = 0.65+level*0.95;
      box(g, "#dccbac", x0-0.04, height-0.25, front, x0+w+0.04, height-0.16, front+0.13);
      for (let bay = 0; bay < 4; bay++) {
        if (level===0 && (bay===1 || bay===2)) continue;
        facadeWindow(g,x0+0.38+bay*1.3,height,front+0.05,0.75,0.85);
      }
    }
    box(g, "#e3d3b7", x0-0.08, top, z0-0.04, x0+w+0.08, top+0.18, front+0.12);
    roof(g,"#46535b",x0-0.1,z0-0.1,x0+w+0.1,front+0.1,top+0.18,0.8);
    entrance(g,x0+w/2,front+0.07,accent,1.4);
    // Shallow, ascending stone treads sit within the reserved building plot.
    for(let step=0;step<4;step++) box(g,"#cfbba0",x0+w/2-1,0.03,front+0.13+step*0.12,x0+w/2+1,0.19-step*0.035,front+0.25+step*0.12);
    const board=sign(t.label ?? "Hotel",{bg:accent,fg:"#f8e6b4",w:w-0.6,h:0.55});
    board.position.set(x0+w/2,4.1,front+0.16);g.add(board);
    for(const edge of [x0+0.28,x0+w-0.28]) architecturalPlanter(g,edge,front+0.1);
    return;
  }
  if (selected) {
    try {
      await kaykitBuilding(g,t,`/world3d/selected-city/${selected}.glb`);
      if (t.label && !t.companyId) {
        const board = sign(t.label,{bg:t.id === "mcdonalds" ? "#bd2525" : t.accent ?? "#205743",fg:"#fff2b5",w:Math.min(t.w-.3,8),h:.65});
        board.position.set(t.x+t.w/2,2.5,t.y+t.h+.05);g.add(board);
      }
      return;
    } catch { /* Keep the existing venue if its replacement cannot be loaded. */ }
  }
  if (restaurantShop(g, t)) return;
  if (t.style === "terrace") {
    try{return await kaykitBuilding(g,t,cityBuildingAsset(t.id));}catch{return terrace(g,t,false);}
  }
  const co = t.companyId ? COMPANIES.find((c) => c.id === t.companyId) : null;
  if (co) {
    try{return await kaykitBuilding(g,t,cityBuildingAsset(co.id));}catch{return headquarters(g,t,co);}
  }
  if(t.style==='office'&&(t.x+t.y)%3===0){
    try{return await kaykitBuilding(g,t,freeCityAsset('building3'));}catch{return terrace(g,t,false);}
  }
  if (t.id === "makerspace" || t.id === "study-club") return studyQuarterBuilding(g, t);
  const jobs: Promise<unknown>[] = [];
  if (t.style === "office" || t.style === "stone" || t.style === "company" || t.style === "glass") {
    const lib = t.style === "glass" || t.style === "company" ? TOWERS : MIDRISE;
    const cols = Math.max(1, Math.round(w / 3.2));
    const rows = Math.max(1, Math.round(d / 3.6));
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) jobs.push(place(g, lib[(seed + r * 3 + c) % lib.length], x0 + (c * w) / cols, z0 + (r * d) / rows, w / cols, d / rows, 0.13).then(o=>ensureBuildingHeight(o)));
    if (t.style === "company") box(g, t.accent ?? "#c8322d", x0 + 0.1, 0.12, z0 + d - 0.12, x0 + w - 0.1, 0.9, z0 + d + 0.02);
  } else {
    const cols = Math.max(1, Math.round(w / 2.2));
    for (let c = 0; c < cols; c++) jobs.push(place(g, MIDRISE[(seed + c * 5) % MIDRISE.length], x0 + (c * w) / cols, z0, w / cols, d, 0.13).then(o=>ensureBuildingHeight(o)));
    if (t.style === "shop") box(g, ["#2d6a4f", "#c8322d", "#1b3a6b", "#1f5f8b"][t.x % 4], x0 + 0.1, 1.05, z0 + d - 0.02, x0 + w - 0.1, 1.18, z0 + d + 0.55);
  }
  await Promise.all(jobs);
}

function landmark(g: THREE.Group, t: Extract<ReturnType<typeof buildLondon>["things"][number], { kind: "landmark" }>) {
  const { x, y: z, w, h: d, name } = t;
  const GOLDEN = "#d9b45a";
  const cx = x + w / 2;
  const cz = z + d / 2;
  switch (name) {
    case "big-ben": {
      // Elizabeth Tower: stepped Portland-stone shaft, ornate clock stage,
      // open belfry, slate roof and gold corner pinnacles.
      const x0 = x + 0.25;
      const z0 = z + 0.25;
      const x1 = x + w - 0.25;
      const z1 = z + d - 0.25;
      const stone = "#c6b59a", paleStone = "#e0d2b7", shadow = "#958671", gilt = "#c6a460";
      const side = x1 - x0;
      box(g, shadow, x0 - 0.12, 0, z0 - 0.12, x1 + 0.12, 0.32, z1 + 0.12);
      box(g, paleStone, x0 - 0.06, 0.32, z0 - 0.06, x1 + 0.06, 0.48, z1 + 0.06);
      box(g, stone, x0, 0.48, z0, x1, 6.3, z1);
      // Vertical corner piers and narrow inset panels break up the plain shaft.
      for (const [px, pz] of [[x0, z0], [x1 - 0.14, z0], [x0, z1 - 0.14], [x1 - 0.14, z1 - 0.14]]) {
        box(g, paleStone, px, 0.52, pz, px + 0.14, 6.22, pz + 0.14);
        box(g, shadow, px + 0.045, 0.72, pz + 0.045, px + 0.095, 5.96, pz + 0.095);
      }
      for (const yy of [1.55, 3.08, 4.61, 6.18]) {
        box(g, paleStone, x0 - 0.06, yy, z0 - 0.06, x1 + 0.06, yy + 0.13, z1 + 0.06);
        box(g, shadow, x0 + 0.15, yy - 0.1, z1 + 0.015, x1 - 0.15, yy - 0.055, z1 + 0.045);
      }
      // Tall louvred windows repeat up the tower on each visible face.
      for (const yy of [0.9, 2.4, 3.93, 5.18]) {
        for (const [px, pz, ry] of [[cx, z1 + 0.03, 0], [cx, z0 - 0.03, Math.PI], [x1 + 0.03, cz, Math.PI / 2], [x0 - 0.03, cz, -Math.PI / 2]] as const) {
          const window = box(g, "#344653", px - 0.16, yy, pz - 0.015, px + 0.16, yy + 0.48, pz + 0.015);
          window.rotation.y = ry;
          const lintel = box(g, paleStone, px - 0.21, yy + 0.48, pz - 0.04, px + 0.21, yy + 0.55, pz + 0.04);
          lintel.rotation.y = ry;
        }
      }
      // Clock stage has a deep moulded surround and a readable ivory dial.
      box(g, shadow, x0 - 0.13, 6.32, z0 - 0.13, x1 + 0.13, 8.16, z1 + 0.13);
      box(g, paleStone, x0 - 0.07, 6.38, z0 - 0.07, x1 + 0.07, 8.1, z1 + 0.07);
      box(g, gilt, x0 - 0.035, 6.48, z0 - 0.035, x1 + 0.035, 8.02, z1 + 0.035);
      const r = Math.max(0.32, side * 0.34);
      const face = (px: number, pz: number, ry: number) => {
        const f = new THREE.Group();
        f.position.set(px, 7.3, pz);
        f.rotation.y = ry;
        const outer = new THREE.Mesh(new THREE.CircleGeometry(r * 1.12, 32), mat("#263b3f"));
        f.add(outer);
        const ring = new THREE.Mesh(new THREE.RingGeometry(r * 1.02, r * 1.12, 32), mat("#d7bd7d"));
        ring.position.z = 0.015;
        f.add(ring);
        const disc = new THREE.Mesh(new THREE.CircleGeometry(r, 32), mat("#f2e8cc"));
        disc.position.z = 0.025;
        f.add(disc);
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          const tick = box(f, "#27353b", Math.cos(a) * r * 0.82 - 0.025, Math.sin(a) * r * 0.82 - 0.04, 0.04, Math.cos(a) * r * 0.82 + 0.025, Math.sin(a) * r * 0.82 + 0.04, 0.055);
          tick.rotation.z = a;
        }
        const hand1 = new THREE.Mesh(new THREE.PlaneGeometry(r * 0.08, r * 0.75), mat("#1b1622"));
        hand1.position.set(0, r * 0.32, 0.065);
        f.add(hand1);
        const hand2 = new THREE.Mesh(new THREE.PlaneGeometry(r * 0.55, r * 0.08), mat("#1b1622"));
        hand2.position.set(r * 0.25, 0, 0.07);
        f.add(hand2);
        const pin = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), mat("#c6a460"));
        pin.position.z = 0.08;
        f.add(pin);
        g.add(f);
      };
      face(cx, z1 + 0.095, 0);
      face(cx, z0 - 0.095, Math.PI);
      face(x1 + 0.095, cz, Math.PI / 2);
      face(x0 - 0.095, cz, -Math.PI / 2);
      // Belfry: a pierced arcade, louvres, roof cornice and steep slate spire.
      box(g, paleStone, x0 - 0.1, 8.16, z0 - 0.1, x1 + 0.1, 8.35, z1 + 0.1);
      box(g, "#3d4542", x0 + 0.1, 8.42, z0 + 0.1, x1 - 0.1, 9.2, z1 - 0.1);
      for (const [px, pz, ry] of [[cx, z1 + 0.13, 0], [cx, z0 - 0.13, Math.PI], [x1 + 0.13, cz, Math.PI / 2], [x0 - 0.13, cz, -Math.PI / 2]] as const) {
        const face = new THREE.Group(); face.position.set(px, 8.48, pz); face.rotation.y = ry; g.add(face);
        box(face, "#b9aa8c", -0.32, 0, -0.035, -0.22, 0.56, 0.035);
        box(face, "#b9aa8c", 0.22, 0, -0.035, 0.32, 0.56, 0.035);
        box(face, "#b9aa8c", -0.32, 0.52, -0.035, 0.32, 0.62, 0.035);
        for (const px2 of [-0.24, -0.08, 0.08, 0.24]) box(face, "#d5c9ad", px2, 0.06, -0.04, px2 + 0.035, 0.48, 0.04);
      }
      box(g, gilt, x0 - 0.18, 9.2, z0 - 0.18, x1 + 0.18, 9.38, z1 + 0.18);
      const sp = cyl(g, "#3e4a60", cx, cz, 9.38, 12.05, 0.01, 4, side * 0.7);
      sp.rotation.y = Math.PI / 4;
      for (const [px, pz] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) {
        cyl(g, gilt, px, pz, 8.14, 9.72, 0.015, 6, 0.1);
        const finial = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), mat("#d9b45a"));
        finial.position.set(px, 9.78, pz); g.add(finial);
      }
      cyl(g, "#ffd166", cx, cz, 12.05, 12.55, 0.01, 8, 0.055);
      const weatherVane = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.4, 6), mat("#d9b45a"));
      weatherVane.position.set(cx, 12.72, cz); g.add(weatherVane);
      break;
    }
    case "parliament": {
      const stone = "#c8b99f", trim = "#e2d3b5", roofColor = "#46515a";
      box(g, stone, x, 0, z, x + w, 2.8, z + d);
      box(g, trim, x - 0.12, 2.75, z - 0.12, x + w + 0.12, 2.9, z + d + 0.12);
      for (let i = 0; i <= w; i += 1) {
        const px = x + i;
        box(g, trim, px - 0.035, 0.3, z + d - 0.08, px + 0.035, 2.78, z + d + 0.03);
        if (i % 2 === 1) {
          box(g, "#34434b", px - 0.25, 1.25, z + d + 0.02, px + 0.25, 2.38, z + d + 0.035);
          box(g, trim, px - 0.3, 2.37, z + d - 0.04, px + 0.3, 2.47, z + d + 0.05);
        }
      }
      // Repeated gables and slate roof give the riverfront a readable Gothic silhouette.
      for (let px = x + 0.5; px < x + w; px += 2.2) {
        const gable = new THREE.Mesh(new THREE.ConeGeometry(0.9, 1.05, 4), mat(trim));
        gable.position.set(px, 3.38, z + d - 0.02); gable.rotation.y = Math.PI / 4; g.add(gable);
      }
      roof(g, roofColor, x - 0.08, z - 0.08, x + w + 0.08, z + d + 0.08, 2.9, 0.65);
      for (const px of [x + 0.25, x + w - 0.65]) {
        box(g, stone, px, 0, z + 0.25, px + 0.65, 5.2, z + d - 0.25);
        for (let yy = 0.55; yy < 4.9; yy += 0.8) box(g, "#34434b", px + 0.2, yy, z + d + 0.025, px + 0.45, yy + 0.5, z + d + 0.04);
        box(g, trim, px - 0.12, 5.1, z + 0.12, px + 0.77, 5.3, z + d - 0.12);
        const pinnacle = new THREE.Mesh(new THREE.ConeGeometry(0.48, 1.1, 4), mat(roofColor));
        pinnacle.position.set(px + 0.32, 5.82, z + d / 2); pinnacle.rotation.y = Math.PI / 4; g.add(pinnacle);
      }
      break;
    }
    case "eye": {
      const eye = londonEye(x, z, w, d);
      bendAll(eye);
      g.add(eye);
      break;
    }
    case "st-pauls": {
      const limestone = "#d6c9b0", domeColor = "#617b76";
      box(g, limestone, x + 0.9, 0, z + 1.5, x + w - 0.9, 2.3, z + d - 1.4);
      box(g, "#eee4d0", x + 0.55, 0.15, z + d - 1.25, x + w - 0.55, 0.4, z + d - 0.85);
      // West portico with a full pediment and a proper colonnade.
      box(g, limestone, x + 1.6, 2.3, z + d - 1.5, x + w - 1.6, 3.1, z + d - 0.65);
      for (let px = x + 1.9; px <= x + w - 1.9; px += 0.72) cyl(g, "#e5dac5", px, z + d - 0.82, 0.4, 2.72, 0.18, 12);
      const pediment = new THREE.Mesh(new THREE.ConeGeometry(2.55, 1.1, 4), mat(limestone));
      pediment.position.set(cx, 3.62, z + d - 0.72); pediment.rotation.y = Math.PI / 4; pediment.scale.z = 0.32; g.add(pediment);
      // Broad lead-clad dome, segmented ribs and lantern drum.
      cyl(g, limestone, cx, cz, 2.3, 3.35, 2.45, 24);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(2.35, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2), mat(domeColor));
      dome.position.set(cx, 3.35, cz); dome.castShadow = true; g.add(dome);
      for (let i = 0; i < 12; i++) {
        const angle = i * Math.PI / 6;
        const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.055, 2.0, 6), mat("#aabbb0"));
        rib.position.set(cx + Math.cos(angle) * 1.65, 4.28, cz + Math.sin(angle) * 1.65);
        rib.rotation.z = -Math.cos(angle) * 0.48; rib.rotation.x = Math.sin(angle) * 0.48; g.add(rib);
      }
      cyl(g, limestone, cx, cz, 5.55, 6.45, 0.75, 16);
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4;
        box(g, "#34434b", cx + Math.cos(a) * 0.58 - 0.05, 5.72, cz + Math.sin(a) * 0.58 - 0.04, cx + Math.cos(a) * 0.58 + 0.05, 6.25, cz + Math.sin(a) * 0.58 + 0.04);
      }
      cyl(g, GOLDEN, cx, cz, 6.45, 6.75, 0.01, 8, 0.23);
      const cross = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.65, 6), mat(GOLDEN));
      cross.position.set(cx, 7.1, cz); g.add(cross);
      break;
    }
    case "shard": {
      // Faceted, tapering glass profile with a distinct crown and pale vertical mullions.
      const profile = new THREE.LatheGeometry([
        new THREE.Vector2(1.9, 0), new THREE.Vector2(1.65, 2.2), new THREE.Vector2(1.28, 5.1),
        new THREE.Vector2(0.92, 8.1), new THREE.Vector2(0.52, 10.8), new THREE.Vector2(0.14, 13.8), new THREE.Vector2(0.025, 15.2),
      ], 8);
      const glass = new THREE.Mesh(profile, mat("#78a8ba")); glass.position.set(cx, 0, cz); glass.rotation.y = Math.PI / 8; glass.castShadow = true; g.add(glass);
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4;
        const mullion = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.09, 14.8, 5), mat("#c7d8d8"));
        mullion.position.set(cx + Math.cos(a) * 0.92, 7.4, cz + Math.sin(a) * 0.92);
        mullion.scale.set(0.55, 1, 0.55); g.add(mullion);
      }
      cyl(g, "#c8a869", cx, cz, 0, 0.5, 1.95, 8, 1.85);
      break;
    }
    case "gherkin": {
      const profile = new THREE.LatheGeometry([
        new THREE.Vector2(0.48, 0), new THREE.Vector2(0.9, 0.65), new THREE.Vector2(1.25, 1.7),
        new THREE.Vector2(1.5, 3.1), new THREE.Vector2(1.42, 4.25), new THREE.Vector2(1.05, 5.3), new THREE.Vector2(0.44, 6.1), new THREE.Vector2(0.08, 6.6),
      ], 24);
      const gk = new THREE.Mesh(profile, mat("#55839a")); gk.position.set(cx, 0, cz); gk.scale.set(1, 1, 0.86); gk.castShadow = true; g.add(gk);
      for (let level = 1; level < 8; level++) {
        const y = level * 0.73;
        const radius = Math.min(1.48, 0.6 + Math.sin((y / 6.6) * Math.PI) * 0.86);
        const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.025, 5, 32), mat("#b6c8c6"));
        ring.rotation.x = Math.PI / 2; ring.position.set(cx, y, cz); ring.scale.z = 0.86; g.add(ring);
      }
      for (let i = 0; i < 6; i++) {
        const fin = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.035, 6.4, 5), mat("#bfd0cd"));
        const a = i * Math.PI / 3; fin.position.set(cx + Math.cos(a) * 0.72, 3.2, cz + Math.sin(a) * 0.62); g.add(fin);
      }
      break;
    }
    case "tower-bridge": {
      const stone = "#c9b99c", slate = "#52616b", waterBlue = "#7197a0";
      // Twin Gothic towers frame the road and keep the central span open.
      for (const zz of [z + 1, z + d - 1]) {
        box(g, stone, cx - 1.18, 0, zz - 0.58, cx + 1.18, 5.05, zz + 0.58);
        box(g, "#293a42", cx - 0.66, 0.1, zz + 0.59, cx + 0.66, 3.05, zz + 0.63);
        box(g, stone, cx - 0.82, 0, zz + 0.62, cx - 0.7, 3.2, zz + 0.69);
        box(g, stone, cx + 0.7, 0, zz + 0.62, cx + 0.82, 3.2, zz + 0.69);
        box(g, "#e0d3bc", cx - 1.3, 4.9, zz - 0.7, cx + 1.3, 5.15, zz + 0.7);
        box(g, slate, cx - 1.06, 5.15, zz - 0.62, cx + 1.06, 5.45, zz + 0.62);
        for (const px of [cx - 0.86, cx + 0.86]) {
          box(g, stone, px - 0.17, 5.35, zz - 0.16, px + 0.17, 6.2, zz + 0.16);
          const turret = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.62, 4), mat(slate));
          turret.position.set(px, 6.55, zz); turret.rotation.y = Math.PI / 4; g.add(turret);
        }
        for (const yy of [3.45, 4.05]) box(g, "#34434b", cx - 0.25, yy, zz + 0.62, cx + 0.25, yy + 0.38, zz + 0.68);
        box(g, "#e6d8bd", cx - 0.12, 0.5, zz + 0.65, cx + 0.12, 2.7, zz + 0.7);
      }
      box(g, slate, cx - 1.25, 4.52, z + 0.7, cx + 1.25, 4.86, z + d - 0.7);
      box(g, waterBlue, cx - 0.95, 4.22, z + 0.9, cx + 0.95, 4.42, z + d - 0.9);
      // Suspended approach beams and paired cables join the bridge towers.
      for (const side of [-1, 1]) {
        const rail = box(g, "#344d50", side < 0 ? x + 0.35 : x + w - 0.55, 3.4, z + 0.8, side < 0 ? x + 0.55 : x + w - 0.35, 3.55, z + d - 0.8);
        rail.rotation.x = 0;
        for (let zz = z + 1.2; zz < z + d - 0.8; zz += 0.7) box(g, "#687a78", side < 0 ? x + 0.4 : x + w - 0.5, 3.05, zz, side < 0 ? x + 0.48 : x + w - 0.42, 3.45, zz + 0.06);
      }
      break;
    }
    case "tower": {
      const stone = "#b49d7d", trim = "#ddc9a7";
      box(g, stone, x + 0.5, 0, z + 0.5, x + w - 0.5, 4.4, z + d - 0.5);
      for (const [dx, dz] of [[0.8, 0.8], [w - 0.8, 0.8], [0.8, d - 0.8], [w - 0.8, d - 0.8]]) {
        cyl(g, trim, x + dx, z + dz, 0, 4.75, 0.46, 12, 0.38);
        box(g, "#3a3431", x + dx - 0.14, 1.5, z + dz + 0.37, x + dx + 0.14, 2.55, z + dz + 0.42);
        box(g, "#3a3431", x + dx - 0.14, 3.1, z + dz + 0.37, x + dx + 0.14, 4.0, z + dz + 0.42);
      }
      for (const yy of [0.85, 2, 3.2, 4.45]) box(g, trim, x + 0.25, yy, z + 0.22, x + w - 0.25, yy + 0.12, z + d - 0.22);
      box(g, "#594d3d", x + 0.6, 4.55, z + 0.6, x + w - 0.6, 4.85, z + d - 0.6);
      for (let px = x + 0.65; px < x + w - 0.4; px += 0.55) box(g, trim, px, 4.8, z + 0.65, px + 0.16, 5.35, z + d - 0.65);
      break;
    }
    case "battersea": {
      box(g, "#a95e4b", x + 0.55, 0, z + 0.65, x + w - 0.55, 4.0, z + d - 0.65);
      box(g, "#d3b49b", x + 0.35, 0.25, z + 0.4, x + w - 0.35, 0.45, z + d - 0.4);
      for (const [dx, dz] of [[1, 1], [w - 1, 1], [1, d - 1], [w - 1, d - 1]]) {
        cyl(g, "#e6dfcf", x + dx, z + dz, 0, 7.2, 0.45, 16, 0.35);
        cyl(g, "#a95e4b", x + dx, z + dz, 6.75, 7.15, 0.48, 16, 0.38);
        cyl(g, "#69777a", x + dx, z + dz, 7.15, 7.45, 0.38, 12, 0.08);
        for (let yy = 1; yy < 4; yy += 0.8) box(g, "#34434b", x + dx - 0.16, yy, z + dz + 0.35, x + dx + 0.16, yy + 0.48, z + dz + 0.39);
      }
      for (const yy of [0.9, 2.1, 3.3]) box(g, "#d49b7e", x + 0.5, yy, z + d - 0.4, x + w - 0.5, yy + 0.09, z + d - 0.28);
      break;
    }
    case "tate": {
      box(g, "#8c4a3a", x, 0, z, x + w, 3.8, z + d);
      box(g, "#aa6652", x - 0.12, 3.75, z - 0.1, x + w + 0.12, 4.05, z + d + 0.1);
      for (let px = x + 0.5; px < x + w; px += 0.85) {
        box(g, "#34434b", px, 0.7, z + d + 0.015, px + 0.42, 1.6, z + d + 0.03);
        box(g, "#d6c7ae", px - 0.08, 1.62, z + d - 0.04, px + 0.5, 1.71, z + d + 0.05);
      }
      box(g, "#8c4a3a", cx - 0.65, 4.05, cz - 0.65, cx + 0.65, 8.2, cz + 0.65);
      box(g, "#34434b", cx - 0.25, 5, cz + 0.66, cx + 0.25, 6.2, cz + 0.7);
      box(g, "#aa6652", cx - 0.85, 8.1, cz - 0.85, cx + 0.85, 8.35, cz + 0.85);
      break;
    }
    case "palace": {
      const facade = "#e4d9c7", dark = "#34434b", trim = "#c5aa7d";
      box(g, facade, x + 0.5, 0, z + 0.7, x + w - 0.5, 3.3, z + d - 0.7);
      box(g, "#d3c5ae", x, 0, z + d - 0.75, x + w, 0.75, z + d);
      box(g, trim, x + 0.25, 0.52, z + d + 0.015, x + w - 0.25, 0.67, z + d + 0.05);
      for (let px = x + 0.65; px < x + w - 0.3; px += 0.8) {
        box(g, dark, px, 1.1, z + d + 0.025, px + 0.34, 2.25, z + d + 0.04);
        box(g, trim, px - 0.08, 2.23, z + d - 0.04, px + 0.42, 2.34, z + d + 0.05);
        box(g, "#e9e1d0", px + 0.15, 1.1, z + d + 0.045, px + 0.19, 2.25, z + d + 0.06);
      }
      box(g, "#b73236", cx - 0.35, 0.05, z + d + 0.035, cx + 0.35, 1.1, z + d + 0.05);
      box(g, trim, x + 0.25, 3.25, z + 0.45, x + w - 0.25, 3.45, z + d - 0.45);
      for (let px = x + 0.6; px < x + w - 0.4; px += 0.8) {
        const finial = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), mat(trim));
        finial.position.set(px, 3.67, cz); g.add(finial);
      }
      break;
    }
    case "canary":
      for (let i = 0; i < 3; i++) {
        const xx = x + 1 + i * (w / 3);
        box(g, "#b8c6d6", xx, 0, z + 1, xx + w / 3 - 1, 7 + i * 2, z + d - 1);
        cyl(g, "#dfe6ee", xx + (w / 3 - 1) / 2, z + d / 2, 7 + i * 2, 8.5 + i * 2, 0.01, 4, 0.8);
      }
      break;
  }
}

/** A Lyme-style e-bike: white step-through frame, green fork, bars and basket, black rear cover. Faces +x. */
export function lymeBike(green = "#4cd137") {
  const g = new THREE.Group();
  const wheel = (x: number) => {
    const w = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.045, 8, 22), mat("#1b1622"));
    w.position.set(x, 0.24, 0);
    w.userData.bikeWheel = true;
    w.castShadow = true;
    g.add(w);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.06, 10), mat("#8d93a0"));
    hub.rotation.x = Math.PI / 2;
    hub.position.set(x, 0.24, 0);
    g.add(hub);
  };
  wheel(-0.42);
  wheel(0.42);
  // Frame: low step-through tube, seat post, rear cover.
  const tube = (x0: number, y0: number, x1: number, y1: number, c: string, r = 0.035) => {
    const len = Math.hypot(x1 - x0, y1 - y0);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 10), mat(c));
    m.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0);
    m.rotation.z = Math.atan2(y1 - y0, x1 - x0) - Math.PI / 2;
    m.castShadow = true;
    g.add(m);
  };
  tube(-0.12, 0.24, 0.26, 0.26, "#f3f6fb", 0.05);
  tube(0.26, 0.26, 0.34, 0.66, "#f3f6fb", 0.045);
  tube(-0.12, 0.24, -0.2, 0.62, "#f3f6fb", 0.04);
  box(g, "#2a2733", -0.52, 0.2, -0.08, -0.06, 0.42, 0.08);
  box(g, "#1b1622", -0.3, 0.62, -0.07, -0.08, 0.68, 0.07);
  // Green fork, stem, handlebars and basket.
  tube(0.42, 0.24, 0.36, 0.76, green, 0.035);
  tube(0.36, 0.76, 0.36, 0.86, green, 0.03);
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.46, 8), mat("#1b1622"));
  bar.rotation.x = Math.PI / 2;
  bar.position.set(0.34, 0.88, 0);
  g.add(bar);
  box(g, green, 0.46, 0.5, -0.15, 0.72, 0.72, 0.15);
  box(g, "#3aa82b", 0.47, 0.71, -0.14, 0.71, 0.73, 0.14);
  return g;
}

/** The garage at home: concrete floor, painted bays with the cars you own, your bike on its stand,
 * a tool wall and the up-and-over door. */
function garageScene(world: THREE.Group, map: WorldMap) {
  const W = map.cols, H = map.rows;
  box(world, "#8c8f96", 1, 0, 2, W - 1, 0.02, H - 1);
  box(world, "#b9b2c7", 0.9, 0, 1.9, W - 0.9, 2.9, 2);
  // Purple bay lines and numbers.
  for (const x of [1.6, 5.5, 9.5]) box(world, "#7a3cf0", x - 0.05, 0.021, 2.6, x + 0.05, 0.025, 8.6);
  // Tool wall: pegboard, shelves and a workbench.
  box(world, "#c99c5b", 10.5, 0.9, 2.05, 14.6, 2.3, 2.12);
  for (let i = 0; i < 6; i++) box(world, ["#d4241f", "#2b5fd9", "#f2b705", "#13203a"][i % 4], 10.8 + i * 0.6, 1.4 + (i % 2) * 0.35, 2.12, 11 + i * 0.6, 1.75 + (i % 2) * 0.35, 2.16);
  box(world, "#6e4b2a", 10.5, 0.75, 2.1, 14.6, 0.85, 2.9);
  for (const x of [10.6, 14.4]) box(world, "#4a3826", x, 0, 2.2, x + 0.1, 0.75, 2.8);
  box(world, "#5d6070", 11, 0.85, 2.3, 11.6, 1.15, 2.7);
  // The up-and-over door (closed) and the light strip above the bays.
  box(world, "#f3f6fb", 9, 0, H - 1.02, 14, 2.4, H - 0.98);
  for (let y = 0.3; y < 2.4; y += 0.4) box(world, "#d7dbe3", 9, y, H - 1.04, 14, y + 0.04, H - 1.02);
  box(world, "#fff6d8", 2, 2.8, 4.5, 13, 2.84, 4.7);
  const label = sign("Your garage", { bg: "#13203a", fg: "#ffffff", w: 3, h: 0.5, badge: true });
  label.position.set(W / 2, 2.4, 2.06);
  world.add(label);
  garageVehicles(world);
}
/** What's yours in the garage, whatever the room looks like. */
function garageVehicles(world: THREE.Group) {
  const bays = [3.5, 7.5];
  // The cars you own, nose to the door. Up to two bays; the rest wait on AutoHub.
  const paint = (c: string) => (CAR_PAINT.colours[c] ? `${c}@${CAR_PAINT.colours[c]}` : c);
  GARAGE.cars.slice(0, 2).forEach((car, i) => {
    const holder = new THREE.Group();
    holder.position.set(bays[i], 0.02, 5.6);
    holder.rotation.y = -Math.PI / 2;
    world.add(holder);
    void placeCar(holder, car === "cab" ? "taxi" : paint(car)).catch(() => {});
  });
  if (!GARAGE.cars.length) {
    const empty = sign("Bay free: buy a car on AutoHub", { bg: "#f3f6fb", fg: "#13203a", w: 3.4, h: 0.4 });
    empty.rotation.x = -Math.PI / 2; empty.position.set(bays[0], 0.04, 5.6); world.add(empty);
  }
  // Your bike on a stand by the house door.
  if (GARAGE.bike) {
    const b = rideableBike(GARAGE.bike);
    bendAll(b);
    b.position.set(12.4, 0, 6.4);
    b.rotation.y = -Math.PI / 2;
    world.add(b);
    box(world, "#5d6070", 11.9, 0, 6.3, 12.9, 0.12, 6.5);
  }
}

/** Your own bike from the garage. `look` is "frame:#colour" (see core/bikes bikeLook); anything else is a hire bike colour. Faces +x. */
export function rideableBike(look?: string) {
  const [frame, colour] = look?.includes(":") ? look.split(":") : [null, look];
  if (!frame || !colour) return lymeBike(colour ?? undefined);
  const g = new THREE.Group();
  const bmx = frame === "bmx", road = frame === "road", ebike = frame === "ebike";
  const r = bmx ? 0.17 : road ? 0.23 : 0.21, axle = r + 0.04, base = bmx ? 0.34 : 0.4;
  const wheel = (x: number) => {
    const w = new THREE.Mesh(new THREE.TorusGeometry(r, road ? 0.025 : bmx ? 0.05 : 0.04, 8, 24), mat("#1b1622"));
    w.position.set(x, axle, 0); w.userData.bikeWheel = true; w.castShadow = true; g.add(w);
    for (let k = 0; k < 3; k++) { const spoke = new THREE.Mesh(new THREE.BoxGeometry(r * 1.9, 0.012, 0.012), mat("#c9ced8")); spoke.position.set(x, axle, 0); spoke.rotation.z = (k * Math.PI) / 3; spoke.userData.bikeWheel = true; g.add(spoke); }
  };
  wheel(-base); wheel(base);
  const tube = (x0: number, y0: number, x1: number, y1: number, c: string, rad = 0.032) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, Math.hypot(x1 - x0, y1 - y0), 10), mat(c));
    m.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0); m.rotation.z = Math.atan2(y1 - y0, x1 - x0) - Math.PI / 2; m.castShadow = true; g.add(m);
  };
  const crank = { x: -0.04, y: axle + 0.02 }, seat = { x: -0.17, y: bmx ? 0.62 : 0.72 }, head = { x: base - 0.08, y: bmx ? 0.6 : 0.7 };
  // Diamond frame in your paint: down tube, top tube, seat tube, stays and fork.
  tube(crank.x, crank.y, head.x, head.y - 0.08, colour, ebike ? 0.055 : 0.034);
  tube(seat.x + 0.02, seat.y - 0.06, head.x, head.y - (road ? 0.02 : 0.06), colour);
  tube(crank.x, crank.y, seat.x, seat.y, colour);
  tube(crank.x, crank.y, -base, axle, colour, 0.025);
  tube(seat.x + 0.01, seat.y - 0.08, -base, axle, colour, 0.022);
  tube(head.x, head.y, base, axle, colour, 0.03);
  // Saddle, chainring, bars.
  box(g, "#1b1622", seat.x - 0.13, seat.y, -0.06, seat.x + 0.09, seat.y + 0.05, 0.06);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.015, 6, 18), mat("#8d93a0")); ring.position.set(crank.x, crank.y, 0.05); g.add(ring);
  tube(head.x, head.y, head.x - 0.02, head.y + 0.12, "#2a2733", 0.025);
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, bmx ? 0.56 : 0.46, 8), mat("#1b1622"));
  bar.rotation.x = Math.PI / 2; bar.position.set(head.x - 0.02, head.y + 0.13, 0); g.add(bar);
  if (road) for (const z of [-0.2, 0.2]) { const drop = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.02, 6, 10, Math.PI), mat("#1b1622")); drop.position.set(head.x + 0.04, head.y + 0.07, z); drop.rotation.z = -Math.PI / 2; g.add(drop); }
  if (frame === "city") {
    box(g, colour, base + 0.05, 0.55, -0.14, base + 0.3, 0.74, 0.14);
    for (const x of [-base, base]) { const guard = new THREE.Mesh(new THREE.TorusGeometry(r + 0.05, 0.02, 4, 12, Math.PI * 0.8), mat(colour)); guard.position.set(x, axle, 0); guard.rotation.z = Math.PI * 0.1; g.add(guard); }
  }
  if (ebike) box(g, "#2a2733", (crank.x + head.x) / 2 - 0.12, (crank.y + head.y) / 2 - 0.12, -0.07, (crank.x + head.x) / 2 + 0.12, (crank.y + head.y) / 2 + 0.02, 0.07);
  return g;
}

/** London double-decker, modelled in Blender (art/blender/bus.py); route blinds drawn here. */
let BUS_KIT: Promise<THREE.Object3D> | null = null;
/** `ride`: a bus you can board, with clear windows, seats and passengers. Street buses skip the inside. */
function busModel(route: string, ride = true) {
  const g = new THREE.Group();
  BUS_KIT ??= new GLTFLoader().loadAsync("/world3d/bus.glb").then((m) => m.scene);
  g.userData.ready = BUS_KIT.then((kit) => {
    if (g.userData.vehicleRemoved) return;
    const body = kit.clone(true);
    g.userData.vehicleRig = rigVehicle(body, g.scale.y, "x");
    bendAll(body);
    body.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
    // Windows: only the glass is clear, so the decks and people show through it.
    if (ride) seeThrough(body, 0.2);
    g.add(body);
  });
  // Model units: 2.8 long (front at +x), 0.66 wide, 1.14 tall.
  const blind = sign(`${route}  CITY`, { bg: "#101923", fg: "#ffd176", w: 0.36, h: 0.065, font: "bold 56px monospace" });
  blind.position.set(1.415, 0.63, 0); blind.rotation.y = Math.PI / 2; g.add(blind);
  const rear = sign(route, { bg: "#101923", fg: "#ffffff", w: 0.12, h: 0.07, font: "bold 64px sans-serif" });
  rear.position.set(-1.415, 0.66, -0.06); rear.rotation.y = -Math.PI / 2; g.add(rear);
  for (const side of [-1, 1]) {
    const s = sign(`${route}  LONDON`, { bg: "#101923", fg: "#ffd176", w: 0.42, h: 0.05, font: "bold 46px monospace" });
    s.position.set(0.7, 0.995, side * 0.337); s.rotation.y = side > 0 ? 0 : Math.PI; g.add(s);
  }
  g.scale.set(BUS_LENGTH / 2.8, 2.4, BUS_WIDTH / 0.66);
  if (!ride) return g;
  // The inside, in tiles (undo the body's stretch): two decks of seats, the stairs, the driver and passengers.
  const inside = new THREE.Group();
  inside.scale.set(1 / g.scale.x, 1 / g.scale.y, 1 / g.scale.z);
  const seed = Array.from(route).reduce((n, c) => n * 31 + c.charCodeAt(0), 7) >>> 0;
  const floor = (y: number, colour: string) => { const m = new THREE.Mesh(BOX, mat(colour)); m.scale.set(BUS_LENGTH - 0.4, 0.06, BUS_WIDTH - 0.2); m.position.set(0, y, 0); inside.add(m); };
  floor(0.42, "#5b6270"); floor(1.6, "#5b6270");
  const stairs = new THREE.Mesh(BOX, mat("#3b4a5c")); stairs.scale.set(0.9, 1.15, 0.5); stairs.position.set(-0.4, 1.0, -0.5); inside.add(stairs);
  inside.add(seatRows({ x0: -2.3, x1: 1.4, y: 0.42, sides: [-0.45, 0.45], seatColour: "#2b4fa8", seed, fill: 0.45, onReady: bendAll, skip: (x, z) => z < 0 && (Math.abs(x + 0.4) < 0.6 || Math.abs(x + 1.55) < 0.1) }));
  // Your seat (kept free for you when you ride).
  const mine = new THREE.Mesh(BOX, mat("#2b4fa8")); mine.scale.set(0.42, 0.12, 0.42); mine.position.set(-1.55, 0.84, -0.45); inside.add(mine);
  inside.add(seatRows({ x0: -2.4, x1: 2.1, y: 1.6, sides: [-0.45, 0.45], seatColour: "#2b4fa8", seed: seed + 9, fill: 0.5, onReady: bendAll }));
  const driver = seatedPerson(seed + 3, "top-blocky-business-navy", bendAll); driver.position.set(2.25, 0.9, 0.42); inside.add(driver);
  bendAll(inside);
  g.add(inside);
  g.userData.busSeat = { x: -1.55 / g.scale.x, y: 0.42, z: -0.45 };
  return g;
}

// ── Indoors: rooms built from the tile map (walls, floors, furniture), cut away at the front ──
const TILE_MODEL: Record<string, string> = { d: "desk", c: "chairDesk", t: "table", o: "table", s: "loungeSofa", v: "kitchenFridgeLarge", k: "kitchenCabinet", F: "kitchenFridge", A: "desk", r: "kitchenBar", b: "bookcaseOpen", p: "plantSmall2", L: "lampSquareFloor" };
const KIT_TILE: Record<string, string[]> = { s: ["couch_pillows", "couch"], b: ["shelf_A_big"], p: ["cactus_medium_A", "cactus_medium_B", "cactus_small_A"], L: ["lamp_standing"], t: ["table_medium", "table_small"], o: ["table_small"] };
const FLOOR: Record<string, string> = { ".": "#ead9bb", m: "#dfe7f2", l: "#8e7ae0", ",": "#f2f1ee", e: "#b9ad96", X: "#ead9bb", "-": "#e9e1d0", _: "#ecd8a4" };

/** Compact office props share box geometry and are instanced with the scenery. */
function officeDesk(g: THREE.Group, x: number, z: number, width: number, accent: string) {
  box(g, "#eeeae0", x, 0.86, z, x + width, 0.98, z + 0.9);
  for (const leg of [x + 0.1, x + width - 0.18]) box(g, "#d2d7d8", leg, 0.08, z + 0.08, leg + 0.08, 0.86, z + 0.8);
  box(g, "#bdc6c7", x + 0.12, 0.1, z + 0.1, x + 0.65, 0.83, z + 0.77);
  for (const h of [0.35, 0.62]) box(g, "#687776", x + 0.3, h, z + 0.775, x + 0.48, h + 0.025, z + 0.795);
  const cx = x + width * 0.57;
  box(g, "#353e49", cx - 0.13, 0.98, z + 0.25, cx + 0.13, 1.02, z + 0.49);
  box(g, "#353e49", cx - 0.04, 1.02, z + 0.3, cx + 0.04, 1.25, z + 0.36);
  box(g, "#263441", cx - 0.38, 1.18, z + 0.27, cx + 0.38, 1.72, z + 0.35);
  box(g, "#8ac6d4", cx - 0.34, 1.22, z + 0.355, cx + 0.34, 1.68, z + 0.365);
  box(g, "#edf3ea", cx - 0.27, 1.28, z + 0.37, cx + 0.1, 1.58, z + 0.38);
  box(g, accent, cx - 0.27, 1.52, z + 0.385, cx + 0.1, 1.58, z + 0.39);
  box(g, "#35414b", cx - 0.3, 0.985, z + 0.58, cx + 0.3, 1.02, z + 0.77);
  box(g, "#35414b", x + width - 0.37, 0.98, z + 0.08, x + width - 0.13, 1.52, z + 0.51);
  // Notebook and a ceramic mug keep the desk recognisably lived in.
  box(g, accent, x + width * 0.25, 0.98, z + 0.55, x + width * 0.25 + 0.22, 1.025, z + 0.78);
  box(g, "#faf5e7", x + width * 0.25 + 0.01, 1.025, z + 0.56, x + width * 0.25 + 0.21, 1.035, z + 0.77);
  cyl(g, "#d6aa70", x + width - 0.18, z + 0.7, 0.98, 1.16, 0.075, 8);
}

function officeCabinet(g: THREE.Group, x: number, z: number) {
  box(g, "#99a9ad", x + 0.06, 0.08, z + 0.08, x + 0.94, 2.2, z + 0.86);
  box(g, "#becacc", x + 0.11, 0.18, z + 0.87, x + 0.89, 2.12, z + 0.91);
  for (const h of [1.68, 1.78, 1.88]) box(g, "#7b8d92", x + 0.24, h, z + 0.915, x + 0.76, h + 0.025, z + 0.925);
  box(g, "#e9e8d9", x + 0.4, 1.43, z + 0.915, x + 0.62, 1.55, z + 0.93);
  box(g, "#506369", x + 0.7, 0.9, z + 0.92, x + 0.74, 1.17, z + 0.96);
}

/** Materials of the mezzanine and everything on it: they fade while you're underneath. */
const DECK_FADE: THREE.Material[] = [];
function fadeWithDeck(o: THREE.Object3D) {
  o.traverse((c) => {
    const mesh = c as THREE.Mesh;
    if (!mesh.isMesh) return;
    const own = (Array.isArray(mesh.material) ? mesh.material : [mesh.material]).map((m) => {
      const copy = m.clone();
      copy.userData = { ...copy.userData, bent: false };
      copy.transparent = true;
      bend(copy);
      DECK_FADE.push(copy);
      return copy;
    });
    mesh.material = Array.isArray(mesh.material) ? own : own[0];
    mesh.userData.deck = true;
  });
  return o;
}
function deckMaterial(colour: string) {
  const m = new THREE.MeshStandardMaterial({ color: colour, roughness: 0.7, transparent: true });
  bend(m);
  DECK_FADE.push(m);
  return m;
}
/** The raised floor: slab, fascia, columns, glass balustrades, and the staircase up to it. */
function buildDeck(g: THREE.Group, map: WorldMap, jobs: Promise<unknown>[]) {
  const deck = map.deck!;
  const { height: h, ramp, tiles } = deck;
  const floor = map.theme?.floor ?? ["#8a6446", "#7f5c40"];
  const top = [deckMaterial(floor[0]), deckMaterial(floor[1])];
  const fascia = deckMaterial(map.accent);
  const rail = deckMaterial("#2b2b2e");
  const glass = new THREE.MeshStandardMaterial({ color: "#cfe7ef", transparent: true, opacity: 0.35, roughness: 0.1 });
  bend(glass);
  const add = (material: THREE.Material, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => {
    const m = new THREE.Mesh(BOX, material);
    m.scale.set(x1 - x0, y1 - y0, z1 - z0);
    m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    m.castShadow = m.receiveShadow = true;
    m.userData.deck = true;
    g.add(m);
  };
  const inRamp = (x: number, y: number) => x >= ramp.x && x < ramp.x + ramp.w && y >= ramp.y && y < ramp.y + ramp.h;
  const onDeck = (x: number, y: number) => tiles[y]?.[x] !== undefined && tiles[y][x] !== "#" && !inRamp(x, y);
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (let y = 0; y < tiles.length; y++)
    for (let x = 0; x < tiles[0].length; x++) {
      if (!onDeck(x, y)) continue;
      add(top[(x + y) % 2], x, h - 0.16, y, x + 1, h, y + 1);
      minX = Math.min(minX, x); maxX = Math.max(maxX, x + 1); minY = Math.min(minY, y); maxY = Math.max(maxY, y + 1);
      // Open edges (not walls, not the top of the stairs) get a fascia and a glass balustrade.
      const wall = (cx: number, cy: number) => ["#", "W", "G"].includes(map.tiles[cy]?.[cx] ?? "#");
      for (const [nx, ny, x0, z0, x1, z1] of [[x, y + 1, x, y + 0.96, x + 1, y + 1.0], [x - 1, y, x, y, x + 0.04, y + 1], [x + 1, y, x + 0.96, y, x + 1, y + 1]] as const) {
        if (onDeck(nx, ny) || inRamp(nx, ny) || wall(nx, ny)) continue;
        add(fascia, x0, h - 0.34, z0, x1, h - 0.14, z1);
        add(rail, x0, h + 0.9, z0, x1, h + 0.96, z1);
        add(glass, x0 + 0.01, h, z0 + 0.01, x1 - 0.01, h + 0.9, z1 - 0.01);
      }
    }
  // Columns hold the deck up along its open front.
  for (let x = minX + 1; x < maxX; x += 3) add(rail, x - 0.07, 0, maxY - 0.2, x + 0.07, h - 0.16, maxY - 0.06);
  add(rail, maxX - 0.2, 0, maxY - 0.2, maxX - 0.06, h - 0.16, maxY - 0.06);
  // The staircase, scaled to the deck height, and the cupboard under its top.
  jobs.push(load("/world3d/interiors/stairs.glb").then((gltf) => {
    const o = gltf.scene.clone(true);
    const size = new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3());
    o.scale.set(ramp.w / size.x, h / size.y, ramp.h / size.z);
    const bb = new THREE.Box3().setFromObject(o);
    const c = bb.getCenter(new THREE.Vector3());
    o.position.set(ramp.x + ramp.w / 2 - c.x, -bb.min.y, ramp.y + ramp.h / 2 - c.z);
    bendAll(o);
    g.add(o);
  }));
  box(g, map.theme?.wall ?? "#d9cbb3", ramp.x, 0, ramp.y - 1, ramp.x + ramp.w, h - 0.16, ramp.y - 0.02);
  for (const x of [ramp.x - 1, ramp.x + ramp.w]) box(g, "#2b2b2e", x + 0.42, 0, ramp.y, x + 0.58, 0.95, ramp.y + ramp.h);
}

/** Small kit props retain their horizontal proportions and stand on a known furniture surface. */
async function placeKitDetail(g:THREE.Group,detail:KitDetail){
  const object=await place(g,detail.asset,detail.x,detail.z,detail.w,detail.d,detail.y);
  const size=new THREE.Box3().setFromObject(object).getSize(new THREE.Vector3());
  object.scale.y*=detail.height/Math.max(.001,size.y);
  object.updateMatrixWorld(true);
  object.position.y+=detail.y-new THREE.Box3().setFromObject(object).min.y;
  object.userData.kitDressing=true;
  return object;
}

async function kaykitInteriorProp(g:THREE.Group,url:string,x:number,z:number,w:number,height:number,stretch=false,rot=0,base=.03,depth=1){
  const object=await place(g,url,x+.06,z+.06,w-.12,depth-.12,base,rot);
  const size=new THREE.Box3().setFromObject(object).getSize(new THREE.Vector3());
  object.scale.y*=height/Math.max(.001,size.y);
  if(stretch){object.scale.x*=(w-.12)/Math.max(.001,size.x);object.scale.z*=.88/Math.max(.001,size.z);}
  object.updateMatrixWorld(true);
  const bounds=new THREE.Box3().setFromObject(object),center=bounds.getCenter(new THREE.Vector3());
  object.position.x+=x+w/2-center.x;object.position.z+=z+depth/2-center.z;object.position.y+=base-bounds.min.y;
  return object;
}

function interior(world: THREE.Group, map: WorldMap, jobs: Promise<unknown>[], station: boolean) {
  const g = new THREE.Group();
  world.add(g);
  const rows = map.tiles;
  const H = rows.length;
  const Wd = rows[0].length;
  const furn = "dctosvkFArbpLO";
  const home = map.kind === "home";
  const office = map.kind === "office";
  const hotel = map.id.startsWith("hotel-") && map.kind !== "home";
  const deskOffice = office && !["workplace-pizzazz", "workplace-tescow"].includes(map.id);
  // Designed rooms (interiors/) bring their own floor, walls and furniture in one mesh.
  const room = buildRoom(map, sign);
  if (room) { g.add(room.root); room.root.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.Material | undefined; if (m) bend(m); }); g.userData.room = room.update; }
  if (!room) for (let y = 0; y < H; y++)
    for (let x = 0; x < Wd; x++) {
      const ch = rows[y][x];
      if (ch === "G" && (map.kind === "prison" || map.id === "police-station")) {
        // Cell bars.
        for (let k = 0; k < 4; k++) {
          const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.4, 8), mat("#5d6070"));
          bar.position.set(x + 0.12 + k * 0.25, 1.2, y + 0.5);
          bar.castShadow = true;
          g.add(bar);
        }
        box(g, "#5d6070", x, 2.35, y + 0.42, x + 1, 2.45, y + 0.58);
        box(g, "#c9c4b8", x, -0.05, y, x + 1, 0.01, y + 1);
        continue;
      }
      if (map.id === "supermarket" && ch === "#" && x > 1 && x < Wd-2 && y > 1 && y < H-2) {
        box(g,"#e2e8ef",x,0,y,x+1,1.5,y+1);
        for(const shelf of [0.35,0.85,1.35]) {
          box(g,"#ffffff",x-0.02,shelf,y-0.03,x+1.02,shelf+0.06,y+1.03);
          for(let item=0;item<3;item++)box(g,["#e99a3b","#6ca962","#c94f58","#8e77bc"][(x+y+item)%4],x+0.08+item*0.3,shelf+0.07,y+0.06,x+0.29+item*0.3,shelf+0.3,y+0.32);
        }
        continue;
      }
      if (ch === "#" || ch === "W" || ch === "G") {
        // Back and side walls full height; the front wall is cut low so you can see in.
        const front = y >= H - 1 || (y > H / 2 && rows[y - 1]?.[x] !== "#" && rows[y + 1]?.[x] === undefined);
        const h = front ? 0.35 : ch === "G" ? 2.4 : 3;
        box(g, ch === "G" ? "#bfe0ef" : map.theme ? map.theme.wall : home ? "#f3e7d3" : station ? "#f6f2e8" : office ? (map.design?.wall ?? "#e9e5dc") : "#eef0f4", x, 0, y, x + 1, h, y + 1);
        if (ch === "W") box(g, "#9fd2ef", x + 0.15, 1.1, y + 0.98, x + 0.85, 2.3, y + 1.02);
        if (!front) box(g, map.theme ? map.theme.skirting : home ? "#d9c7a6" : "#c9ced8", x, 0, y + 0.98, x + 1, 0.25, y + 1.03);
        if (office && !front) {
          box(g, "#b4b2a9", x, 2.72, y + 0.98, x + 1, 2.8, y + 1.035);
          if (x % 3 === 0) box(g, "#c4c0b5", x + 0.04, 0.25, y + 0.99, x + 0.1, 2.72, y + 1.04);
        }
        continue;
      }
      if (station && y >= STATION_PLATFORM_Y + 3 && ch === "X") continue; // track pit
      // The stair opening on an upper floor has no floor: you look down the stairs.
      if (map.stairs?.down && x >= map.stairs.x && x < map.stairs.x + 2 && y >= map.stairs.y && y < map.stairs.y + 4) continue;
      if(map.theme){const zone=map.theme.zones?.find(z=>x>=z.x&&x<z.x+z.w&&y>=z.y&&y<z.y+z.h);const [a,b]=zone?.floor??map.theme.floor;box(g,(x+y)%2?a:b,x,-.05,y,x+1,.01,y+1);continue;
      } else if((map.id==='venture-hub'||map.id==='study-lobby')&&ch==='m'){
        jobs.push(kaykitPlatform(g,x,y,map.id).catch(()=>{box(g,map.design?.floor??'#c7d3cb',x,-.05,y,x+1,.025,y+1);}));
        continue;
      }
      const homeFloor = x < 5 && y >= 7 && y <= 10 ? ((x + y) % 2 ? "#a6b9b3" : "#c8d4ca") : x >= 14 && y < 6 ? "#d5d1c3" : x % 2 ? "#c5a37c" : "#b99772";
      box(g, interiorFloor(map.id,x,y) ?? (home ? homeFloor : hotel ? (x>=8&&x<=12?"#95715b":(x+y)%2?"#d1c0a4":"#d9cbb5") : office ? (ch === "m" ? (map.design?.trim ?? "#78958c") : ch === "l" ? (map.design?.alternate ?? "#c2baa6") : ch === "," ? ((x+y)%2?"#f3ead6":"#e6d8bc") : (x+y)%2 ? (map.design?.floor ?? "#d6ddd6") : (map.design?.alternate ?? "#c7d3cb")) : FLOOR[ch] ?? ((x + y) % 2 ? "#ead9bb" : "#e3d1b0")), x, -0.05, y, x + 1, (x + y) % 2 && !home ? 0.02 : 0.01, y + 1);
    }
  // Venues: Blender furniture, and the mezzanine deck with its stairs.
  if (map.props) {
    DECK_FADE.length = 0;
    const deck = map.deck;
    for (const p of map.props) {
      const job = placeTurned(g, `/world3d/interiors/${p.model}.glb`, p.x, p.y, p.w, p.d, p.lift ?? 0, p.turn ?? 0);
      // Furniture up on the deck fades with it when you walk underneath.
      if (deck && (p.lift ?? 0) >= deck.height - 0.01) jobs.push(job.then((o) => fadeWithDeck(o)));
      else jobs.push(job);
    }
    if (deck) buildDeck(g, map, jobs);
  }
  // Office / station furniture from tile runs.
  // (Offices with an upper floor have both: Blender props in the wing and tile furniture elsewhere.)
  if (!room && !home && (!map.props || map.design))
    for (let y = 0; y < H; y++) {
      let x = 0;
      while (x < Wd) {
        const ch = rows[y][x];
        if (!furn.includes(ch)) {
          x++;
          continue;
        }
        let w = 1;
        while (rows[y][x + w] === ch) w++;
        if(map.id==='study-lobby'){
          if(ch==='p'){x+=w;continue;}
          if(ch==='t'){
            if(y>=15)officeDesk(g,x+.05,y+.05,w-.1,y<12?'#467768':x<10?'#4b748b':'#947146');
            else jobs.push(kaykitInteriorProp(g,kaykitAsset('restaurant','kitchentable_A_large'),x,y,w,.86,true));
            x+=w;continue;
          }
          if(ch==='s'){
            for(let i=0;i<w;i+=2)jobs.push(kaykitInteriorProp(g,kaykitAsset('city','bench'),x+i,y,Math.min(2,w-i),.78));
            x+=w;continue;
          }
        }
        if(map.id==='venture-hub'&&ch==='k'&&y>=15){
          // Repair benches have tools and materials rather than café appliances.
          box(g,'#956d46',x+.05,.82,y+.04,x+w-.05,.94,y+.96);
          for(const edge of [x+.12,x+w-.25])box(g,'#3c544b',edge,.04,y+.12,edge+.13,.82,y+.86);
          for(let i=0;i<w;i+=2){
            box(g,'#3d5b52',x+i+.2,.945,y+.18,x+Math.min(w,i+1.6),.96,y+.8);
            // Benches alternate between a parts pile and laid-out tools (KayKit RPG Tools Bits).
            if((i/2)%2===0)jobs.push(place(g,kaykitAsset('resources','Parts_Pile_Small'),x+i+.25,y+.22,Math.min(1.1,w-i-.35),.5,.97));
            else{
              const tools=[['wrench_A','hammer'],['saw','handdrill'],['screwdriver_A_long_color','blueprint']][(x+i+y)%3];
              tools.forEach((tool,k)=>jobs.push(place(g,kaykitTool(tool),x+i+.25+k*.6,y+.3,.5,.4,.97).catch(()=>g)));
            }
          }
          x+=w;continue;
        }
        if(map.id==='venture-hub'&&ch==='v'){
          for(let i=0;i<w;i++)jobs.push(place(g,'/world3d/furniture/bookcaseOpen.glb',x+i+.06,y+.08,.88,.82));
          x+=w;continue;
        }
        const importedProp=interiorAsset(map.id,map.design?.theme,ch);
        if(importedProp){
          const spec=interiorPropLayout(ch,w);
          for(let i=0;i<w;i+=spec.span){
            const width=Math.min(spec.span,w-i), at=x+i;
            let rot=0;
            if(ch==='c'){
              let nearest=Infinity;
              for(let yy=Math.max(0,y-3);yy<Math.min(H,y+4);yy++)for(let xx=Math.max(0,at-4);xx<Math.min(Wd,at+5);xx++)if('to'.includes(rows[yy][xx])){const d=Math.hypot(xx-at,yy-y);if(d<nearest){nearest=d;rot=Math.atan2(xx-at,yy-y);}}
            }
            const fixture=ch==='k'?counterKitAsset(map.id,map.design?.theme,at,y):importedProp;
            jobs.push(kaykitInteriorProp(g,fixture,at,y,width,spec.height,spec.stretch,rot).then(()=>{
              if(ch==='t')return place(g,kaykitAsset('restaurant','menu'),at+width/2-.12,y+.34,.24,.3,.83);
            }));
            if(ch==='O')jobs.push(place(g,kaykitAsset('restaurant','extractorhood'),at+.1,y+.1,width-.2,.7,1.8));
          }
          x+=w;continue;
        }
        if (deskOffice && ch === "t") {
          jobs.push(kaykitInteriorProp(g,voxelOfficePalette(map.id,map.design?.theme).meeting,x,y,w,.83,true));
        } else if (deskOffice && ch === "o") {
          for(let i=0;i<w;i+=2)jobs.push(kaykitInteriorProp(g,voxelOfficePalette(map.id,map.design?.theme).coffee,x+i,y,Math.min(2,w-i),.6,true));
        } else if (ch === "O") {
          for(let i=0;i<w;i+=3){
            const width=Math.min(3,w-i)-.1;
            box(g,"#a75438",x+i+.05,.05,y+.05,x+i+width,1.8,y+.95);
            box(g,"#353936",x+i+.2,.8,y+.94,x+i+width-.15,1.4,y+1.02);
            box(g,"#eaa34a",x+i+.35,.85,y+1.025,x+i+width-.3,1.05,y+1.04);
            box(g,"#f0e4ca",x+i+.02,1.8,y+.02,x+i+width+.03,1.9,y+.98);
          }
        } else if (hotel && map.id.endsWith("floor-1") && ch === "d" && x < 8) {
          jobs.push(place(g,"/world3d/furniture/bedDouble.glb",x+0.05,y+0.05,w-0.1,1.9));
        } else if (deskOffice && ch === "d") {
          for (let i = 0; i < w; i += 3) {
            const span = Math.min(3, w-i), palette = voxelOfficePalette(map.id,map.design?.theme);
            jobs.push(kaykitInteriorProp(g,palette.desk,x+i,y,span,.96,true));
            jobs.push(kaykitInteriorProp(g,palette.computer,x+i+span*.4,y+.08,Math.min(.9,span*.52),.65,false,0,.98,.65));
            const display = sign("TRAINING DESK", { bg: "#142a43", fg: "#a4f5de", w: Math.min(.78, span * .6), h: .36 });
            display.position.set(x + i + span / 2, 1.37, y + .73);
            g.add(display);
            if(map.design?.theme==="creative") {
              box(g,"#e7b485",x+i+.1,1,y+.1,x+i+.55,1.04,y+.5);
              for(let j=0;j<3;j++)box(g,["#c97770","#6b9a9a","#dfb864"][j],x+i+.17+j*.1,1.04,y+.18,x+i+.23+j*.1,1.08,y+.4);
            } else if(map.design?.theme==="finance")box(g,"#345950",x+i+.1,1,y+.13,x+i+.45,1.4,y+.21);
            else if(map.design?.theme==="logistics")box(g,"#b38c5e",x+i+.12,1,y+.1,x+i+.6,1.4,y+.55);
          }
        } else if (deskOffice && map.id.startsWith("workplace-") && ch === "v") {
          officeCabinet(g, x, y);
        } else if (deskOffice && ch === "F") {
          box(g, "#e5e5db", x + 0.15, 0.08, y + 0.12, x + 0.85, 1.4, y + 0.85);
          box(g, "#56626c", x + 0.29, 0.65, y + 0.855, x + 0.71, 1.13, y + 0.87);
          cyl(g, "#78b8d2", x + 0.5, y + 0.46, 1.4, 1.98, 0.25, 12);
          box(g, "#bc5954", x + 0.34, 1.1, y + 0.87, x + 0.42, 1.19, y + 0.94);
          box(g, "#598daf", x + 0.58, 1.1, y + 0.87, x + 0.66, 1.19, y + 0.94);
        } else if (deskOffice && ch === "k") {
          box(g, "#b8c3c3", x + 0.06, 0.1, y + 0.1, x + 0.94, 0.85, y + 0.88);
          box(g, "#eeeae0", x + 0.02, 0.85, y + 0.08, x + 0.98, 1.25, y + 0.92);
          box(g, "#35414a", x + 0.15, 1.08, y + 0.925, x + 0.85, 1.17, y + 0.94);
          box(g, "#59666e", x + 0.1, 1.25, y + 0.15, x + 0.9, 1.3, y + 0.8);
          box(g, "#faf8ee", x + 0.23, 1.3, y + 0.27, x + 0.77, 1.34, y + 0.7);
        } else if (deskOffice && ch === "c") {
          for (let i = 0; i < w; i++) {
            jobs.push(kaykitInteriorProp(g, voxelOfficePalette(map.id,map.design?.theme).chair, x + i + .06, y + .06, .88, .94, false, Math.PI, .02, .88));
          }
        } else if (deskOffice && ch === "s") {
          box(g, "#40685f", x + 0.04, 0.3, y + 0.12, x + w - 0.04, 0.72, y + 0.86);
          box(g, "#32574f", x + 0.04, 0.65, y + 0.74, x + w - 0.04, 1.25, y + 0.94);
          for (const edge of [x + 0.04, x + w - 0.2]) box(g, "#32574f", edge, 0.6, y + 0.12, edge + 0.16, 1, y + 0.9);
          for (let i = 0; i < w; i++) box(g, "#6c9383", x + i + 0.22, 0.72, y + 0.19, x + i + 0.8, 0.78, y + 0.7);
        } else if (deskOffice && ch === "L") {
          box(g, "#6b746c", x + 0.25, 0.05, y + 0.25, x + 0.75, 0.12, y + 0.75);
          box(g, "#a28a63", x + 0.47, 0.12, y + 0.47, x + 0.53, 1.65, y + 0.53);
          box(g, "#e6d9ba", x + 0.2, 1.65, y + 0.2, x + 0.8, 2.08, y + 0.8);
        } else if (map.kind === "hospital" && ch === "r") {
          box(g,"#287a78",x,.1,y,x+w,.98,y+.8);
          box(g,"#e4ece7",x-.02,.98,y-.02,x+w+.02,1.08,y+.85);
          jobs.push(kaykitInteriorProp(g,voxelOfficeAsset("computer-a"),x+w*.65,y+.08,.75,.6,false,0,1.08,.6));
          const board=sign("RECEPTION",{bg:"#287a78",fg:"#ffffff",w:3.1,h:.34});board.position.set(x+w/2,.67,y+.82);g.add(board);
        } else if (map.kind === "hospital" && ch === "d") {
          // Full two-row bays are furnished once below.
        } else if(map.kind==='hospital'&&ch==='b'){
          for(let i=0;i<w;i+=2){
            jobs.push(kaykitInteriorProp(g,hospitalAsset('cupboard_bottom'),x+i,y,Math.min(2,w-i),.9));
            jobs.push(kaykitInteriorProp(g,hospitalAsset('cupboard_top'),x+i,y,Math.min(2,w-i),.75,false,0,.95));
          }
        } else if (map.kind === "prison" && ch === "b") {
          jobs.push(place(g, "/world3d/furniture/bedBunk.glb", x - 0.3, y - 1.5, 1.6, 2.4));
        } else if (deskOffice && ch === "b") {
          for (let i = 0; i < w; i++) {
            box(g, "#8a9b9e", x + i + 0.06, 0.08, y + 0.1, x + i + 0.94, 2.1, y + 0.83);
            for (const shelf of [0.55, 1.25]) {
              box(g, "#34474c", x + i + 0.13, shelf, y + 0.83, x + i + 0.87, shelf + 0.59, y + 0.84);
              for (let binder = 0; binder < 5; binder++) box(g, ["#749d91", "#d8bb7d", "#9699bb", "#c78572", "#c7cdb6"][binder], x + i + 0.17 + binder * 0.13, shelf + 0.04, y + 0.84, x + i + 0.27 + binder * 0.13, shelf + 0.52, y + 0.9);
            }
          }
        } else if (station && ch === "r") {
          for (let i = 0; i < w; i++) box(g, "#c9ced8", x + i, 0, y + 0.3, x + i + 1, 0.9, y + 0.7);
        } else if (station && ch === "v") {
          for (let i = 0; i < w; i++) {
            box(g, "#2b5fd9", x + i + 0.1, 0, y + 0.3, x + i + 0.9, 1.6, y + 0.9);
            box(g, "#bfe3ff", x + i + 0.2, 1.0, y + 0.9, x + i + 0.8, 1.4, y + 0.92);
          }
        } else if (station && ch === "s") {
          box(g, "#4a4fb8", x + 0.05, 0.35, y + 0.3, x + w - 0.05, 0.5, y + 0.8);
          box(g, "#4a4fb8", x + 0.05, 0.5, y + 0.7, x + w - 0.05, 1.0, y + 0.8);
        } else {
          const model = TILE_MODEL[ch];
          // Long runs (desk rows, counters) get one model per two tiles.
          const step = w > 2 ? 2 : w;
          for (let i = 0; i < w; i += step) {
            // Sofas, shelves, lamps, plants and tables use KayKit Furniture Bits; a few vary by position.
            const kit = KIT_TILE[ch]?.[(x + i + y) % KIT_TILE[ch].length];
            jobs.push(place(g, kit ? kitFurnitureAsset(kit) : `/world3d/furniture/${model}.glb`, x + i + 0.05, y + 0.05, Math.min(step, w - i) - 0.1, 0.9));
          }
        }
        x += w;
      }
    }
  if(!room)for(const detail of [...roomKitDetails(map),...studyKitDetails(map)])jobs.push(placeKitDetail(g,detail));
  if(!room&&map.kind==='hospital'){
    hospitalBeds(rows).forEach((bay,index)=>{
      jobs.push(kaykitInteriorProp(g,hospitalAsset(['bed_1','bed_2','bed_4'][index%3]),bay.x,bay.y,1.55,.95,false,0,.03,bay.h));
      jobs.push(kaykitInteriorProp(g,hospitalAsset(index%2?'machine_2':'machine_1'),bay.x+1.8,bay.y,.8,1.15));
      jobs.push(kaykitInteriorProp(g,hospitalAsset('tray_1'),bay.x+1.8,bay.y+1,.8,.7));
      jobs.push(place(g,hospitalAsset('overhead_light'),bay.x+.25,bay.y+.3,1.1,1.2,2.35));
      box(g,'#91b4af',bay.x+.03,.03,bay.y+.02,bay.x+.12,1.55,bay.y+bay.h-.04);
      const bayLabel=sign(`BAY ${index+1}`,{bg:'#287a78',fg:'#ffffff',w:.8,h:.2});bayLabel.position.set(bay.x+.8,1.75,bay.y+.06);g.add(bayLabel);
    });
    for(let x=1;x<Wd-2;x+=4)jobs.push(kaykitInteriorProp(g,hospitalAsset('wall_window'),x,0,3.8,2.8,false,0,0,.96));
    for(let x=10;x<16;x++)for(let y=8;y<11;y++)jobs.push(kaykitInteriorProp(g,hospitalAsset('floor_1'),x,y,1,.025,false,0,.022,1));
    for(let x=1;x<Wd-1;x++)box(g,'#397f79',x,.05,.97,x+1,.85,1.025);
    const board=sign('ST THOMAS  ·  CARE & RECOVERY',{bg:'#276b67',fg:'#e9f4e9',w:8,h:.6});board.position.set(Wd/2,2.1,1.04);g.add(board);
  }
  if(!room&&map.id==='study-lobby'){
    for(let x=1;x<Wd-1;x++){
      box(g,'#416e70',x,.05,.97,x+1,.85,1.025);
      box(g,'#c7ab74',x,.85,.98,x+1,.9,1.03);
    }
    const title=sign('STUDY QUARTER',{bg:'#416e70',fg:'#f6efd9',w:8,h:.65});
    title.position.set(Wd/2,2.1,1.05);g.add(title);
    const subtitle=sign('LEARN  ·  MAKE  ·  EXPLORE CAREERS',{bg:'#416e70',fg:'#f6efd9',w:7,h:.3});
    subtitle.position.set(Wd/2,1.62,1.05);g.add(subtitle);
  }
  if(!room&&office&&map.design&&map.id!=='workplace-pizzazz'&&map.id!=='venture-hub'){
    const accent=map.design.trim;
    for(let x=1;x<Wd-1;x++){
      box(g,accent,x,.05,.97,x+1,.76,1.025);
      box(g,'#c4aa7a',x,.76,.98,x+1,.81,1.03);
    }
    for(let y=1;y<H-1;y++)for(const x of [.97,Wd-1.025])box(g,accent,x,.05,y,x+.055,.76,y+1);
    const board=sign(map.name,{bg:accent,fg:'#f6efdc',w:Math.min(10,Wd*.3),h:.65,logo:map.id.startsWith('workplace-')?map.id.slice(10):null});
    board.position.set(Wd/2,2.2,1.05);g.add(board);
    const caption=sign(map.design.room.toUpperCase(),{bg:accent,fg:'#f6efdc',w:6,h:.3});
    caption.position.set(Wd/2,1.68,1.05);g.add(caption);
  }
  if(!room&&(map.id==='workplace-pizzazz'||map.id==='venture-hub')){
    const trim=map.id==='workplace-pizzazz'?'#335a4c':'#385e57';
    // Joinery follows the existing boundary walls; nothing projects into a walkable route.
    for(let x=1;x<Wd-1;x++){
      box(g,trim,x,.05,.96,x+1,.92,1.02);
      box(g,'#c8a66c',x,.92,.97,x+1,.97,1.035);
    }
    for(let y=1;y<H-1;y++)for(const x of [.96,Wd-1.02]){
      box(g,trim,x,.05,y,x+.06,.92,y+1);
      box(g,'#c8a66c',x,.92,y,x+.07,.97,y+1);
    }
    const board=sign(map.id==='workplace-pizzazz'?'PIZZA KITCHEN  ·  DELIVERY':'VENTURE YARD  ·  BUILD SOMETHING',{bg:trim,fg:'#f5e7c9',w:8,h:.7});
    board.position.set(Wd/2,2.15,1.06);g.add(board);
    // Flat inlay marks the main route from the front door to the service area.
    for(let y=H-4;y>H-8;y--)box(g,'#6b816c',Wd/2-.32,.026,y,Wd/2+.32,.032,y+.72);
  }
  // Station gates: steel posts with red paddles.
  if (station)
    for (let x = 0; x < Wd; x++)
      if (rows[7]?.[x] === "e") {
        box(g, "#c9ced8", x, 0, 7.3, x + 0.18, 1, 7.7);
        box(g, "#d72a22", x + 0.18, 0.55, 7.45, x + 0.55, 0.75, 7.55);
      }
  // Your furniture at home, as real 3D pieces.
  if (home && map.layout)
    for (const p of map.layout) {
      const f = furnitureById(p.item);
      if (!f) continue;
      const furniture = homeFurniture(p, Number(map.art?.split("-")[1] ?? 0));
      bendAll(furniture);
      g.add(furniture);
      const model = f.design ?? f.id;
      const kit = kitFurnitureFor(p.item);
      if (kit) {
        jobs.push(place(g, kit, p.x + .05, p.y + .05, f.w - .1, f.h - .1).then(() => { g.remove(furniture); }).catch(() => {}));
      } else if (["sofa", "bed", "desk", "table"].includes(model)) {
        jobs.push(place(g, `/world3d/realism/${model}.glb`, p.x + .05, p.y + .05, f.w - .1, f.h - .1).then(() => { g.remove(furniture); }).catch(() => {}));
      }
    }
  if (hotel) {
    // Guest-room doors along the gallery's back wall, up at gallery height, with key-card readers.
    const h=map.deck?.height ?? 0;
    for (const portal of map.portals.filter(p=>p.id.startsWith("room-"))) {
      const x=portal.rect.x/TILE, z=1;
      box(g,"#e9dcc2",x-0.12,h,z,x+1.12,h+2.35,z+0.05);
      box(g,map.accent,x+0.04,h,z+0.05,x+0.96,h+2.15,z+0.1);
      box(g,"#d9b45a",x+0.78,h+1.0,z+0.1,x+0.86,h+1.08,z+0.13);
      box(g,"#1d2430",x+0.08,h+1.05,z+0.1,x+0.2,h+1.3,z+0.13);
      box(g,"#5fe08a",x+0.11,h+1.24,z+0.13,x+0.17,h+1.27,z+0.14);
      const plate=sign(portal.id.slice(5),{bg:"#13203a",fg:"#ffd166",w:0.6,h:0.26});
      plate.position.set(x+0.5,h+2.3,z+0.12);g.add(plate);
    }
    for (const portal of map.portals.filter(p=>p.id.startsWith("stairs-"))) {
      const x=portal.rect.x/TILE, z=portal.rect.y/TILE;
      for(let step=0;step<6;step++) box(g,"#c7b69a",x,0.03,z-2+step/3,x+2,1.05-step*0.15,z-2+(step+1)/3);
      for(const edge of [x,x+1.95]) {
        for(let step=0;step<6;step++) box(g,"#354b46",edge,0.1,z-2+step/3,edge+0.05,1.75-step*0.15,z-1.95+step/3);
      }
      const board=sign(portal.label,{bg:map.accent,fg:"#f6ead0",w:2.3,h:0.32});
      board.position.set(x+1,2.1,z-1.8);g.add(board);
    }
  }
  {
    const h=map.deck?.height ?? 0;
    // The lift shaft through both floors, with doors and a floor display on each.
    const shaft=map.deck ? map.portals.find(p=>p.id==="lift") : undefined;
    if (shaft) {
      const x=shaft.rect.x/TILE, w=shaft.rect.w/TILE, top=shaft.rect.y/TILE-2;
      box(g,"#8d949d",x,0,top,x+w,h+2.9,top+2);
      for (const [y0,face,dir] of [[0,top+2,1],[h,top,-1]] as const) {
        box(g,"#c9ced6",x+0.08,y0,face+dir*0.02,x+w/2-0.02,y0+2.2,face+dir*0.08);
        box(g,"#c9ced6",x+w/2+0.02,y0,face+dir*0.02,x+w-0.08,y0+2.2,face+dir*0.08);
        box(g,"#141020",x+w/2-0.3,y0+2.3,face+dir*0.02,x+w/2+0.3,y0+2.5,face+dir*0.09);
        box(g,"#ff9f43",x+w/2-0.12,y0+2.35,face+dir*0.09,x+w/2+0.12,y0+2.45,face+dir*0.1);
        box(g,"#e6e9ee",x+w+0.02,y0+1.0,face+dir*0.02,x+w+0.16,y0+1.35,face+dir*0.08);
      }
    }
  }
  return g;
}

/**
 * A walk-through tube train, cut away like a doll's house so you can see in from above:
 * a full wall with sliding doors on the platform side, a low window sill on the far side,
 * moquette seats, grab poles and lights. You walk on and ride it to the next station.
 */
/** See-through glazing for vehicles you can look (and walk) into. */
const VEHICLE_GLASS = (() => {
  const m = new THREE.MeshStandardMaterial({ color: "#cfe9f5", transparent: true, opacity: 0.2, roughness: 0.05, metalness: 0.1, depthWrite: false });
  bend(m);
  return m;
})();
function glassPanel(g: THREE.Group, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) {
  const m = new THREE.Mesh(BOX, VEHICLE_GLASS);
  m.scale.set(Math.max(0.001, x1 - x0), Math.max(0.001, y1 - y0), Math.max(0.001, z1 - z0));
  m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  m.renderOrder = 2;
  m.userData.glass = true;
  g.add(m);
  return m;
}

function tubeTrain() {
  const g = new THREE.Group();
  const N = -1.3, S = 1.3; // platform side, far side (z, relative to the track centre)
  for (let c = 0; c < 4; c++) {
    const x0 = c * 6.2;
    // Floor and underframe.
    box(g, "#2a2733", x0, 0.0, N + 0.1, x0 + 6, 0.12, S - 0.1);
    box(g, "#9aa1ad", x0 + 0.05, 0.12, N + 0.15, x0 + 5.95, 0.16, S - 0.15);
    box(g, "#c8b23a", x0 + 2.45, 0.161, N + 0.15, x0 + 3.55, 0.17, N + 0.45);
    // Platform-side wall: white body, blue band, windows, and a doorway with sliding doors.
    // See-through: a solid skirt and blue band, glass above, white pillars and cant rail.
    for (const [a, b] of [[x0, x0 + 2.45], [x0 + 3.55, x0 + 6]]) {
      box(g, "#eef0f4", a, 0.12, N, b, 0.45, N + 0.12);
      box(g, "#1f3fa8", a, 0.45, N - 0.02, b, 0.85, N + 0.14);
      glassPanel(g, a, 0.85, N + 0.02, b, 2.25, N + 0.1);
      box(g, "#eef0f4", a, 2.25, N, b, 2.4, N + 0.12);
      for (const px of [a, b - 0.08]) box(g, "#eef0f4", px, 0.85, N, px + 0.08, 2.25, N + 0.12);
    }
    box(g, "#eef0f4", x0 + 2.45, 2.25, N, x0 + 3.55, 2.4, N + 0.12);
    for (const direction of [-1, 1]) {
      const door = new THREE.Group();
      door.position.x = x0 + 3 + direction * 0.27;
      door.userData = { slidingDoor: true, restX: door.position.x, direction };
      box(door, "#e63b38", -0.27, 0.16, N - 0.04, 0.27, 0.85, N + 0.04);
      glassPanel(door, -0.22, 0.85, N - 0.02, 0.22, 2.2, N + 0.02);
      for (const [fx0, fx1] of [[-0.27, -0.22], [0.22, 0.27]]) box(door, "#e63b38", fx0, 0.85, N - 0.04, fx1, 2.25, N + 0.04);
      g.add(door);
    }
    // Far side: a low sill, then glass all the way up, so the camera sees in.
    box(g, "#eef0f4", x0, 0.12, S - 0.12, x0 + 6, 0.75, S);
    box(g, "#1f3fa8", x0, 0.45, S - 0.14, x0 + 6, 0.7, S + 0.02);
    glassPanel(g, x0, 0.75, S - 0.1, x0 + 6, 2.25, S - 0.02);
    box(g, "#eef0f4", x0, 2.25, S - 0.12, x0 + 6, 2.4, S);
    for (const px of [x0, x0 + 2.95, x0 + 5.92]) box(g, "#eef0f4", px, 0.75, S - 0.12, px + 0.08, 2.25, S);
    // A glass roof: the shape of a carriage, still see-through from above.
    glassPanel(g, x0, 2.4, N, x0 + 6, 2.45, S);
    // Carriage ends with gangway.
    for (const ex of [x0, x0 + 5.88]) { box(g, "#dfe3ea", ex, 0.12, N, ex + 0.12, 2.4, N + 0.8); box(g, "#dfe3ea", ex, 0.12, S - 0.8, ex + 0.12, 0.75, S); }
    // Moquette benches along the far side, leaving the door bay clear, and facing seats.
    for (const [a, b] of [[x0 + 0.25, x0 + 2.3], [x0 + 3.7, x0 + 5.75]]) {
      box(g, "#24305a", a, 0.16, S - 0.62, b, 0.5, S - 0.14);
      box(g, "#c8322d", a + 0.05, 0.5, S - 0.6, b - 0.05, 0.56, S - 0.16);
      box(g, "#24305a", a, 0.5, S - 0.24, b, 0.95, S - 0.14);
      // Grab rail over the seats.
      box(g, "#d7dbe2", a, 1.85, S - 0.45, b, 1.89, S - 0.41);
    }
    // Grab poles in the door bay.
    for (const z of [-0.3, 0.35]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.2, 8), mat("#ffd400"));
      pole.position.set(x0 + 3, 1.26, z);
      g.add(pole);
    }
    // Ceiling light strip along the top of the platform wall.
    box(g, "#fff8d8", x0 + 0.2, 2.3, N + 0.12, x0 + 5.8, 2.36, N + 0.3);
    for (const axle of [1, 5]) for (const side of [-1, 1]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.12, 12), mat("#293449"));
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(x0 + axle, 0.05, side * 1.0);
      g.add(wheel);
    }
  }
  // The driver's cab at the front.
  box(g, "#d72a22", 24.2, 0.12, N, 25.4, 2.4, S);
  box(g, "#1c2430", 25.2, 1.2, N + 0.3, 25.42, 2.1, S - 0.3);
  for (const z of [-0.8, 0.8]) box(g, "#fff5c4", 25.4, 0.6, z - 0.12, 25.46, 0.85, z + 0.12);
  return g;
}

/** Tunnels beyond both ends of the platform, so a train you're riding has somewhere to go. */
function tubeTunnels(world: THREE.Group, cols: number, ty: number) {
  for (const [from, to] of [[-210, 1.4], [cols - 1.4, cols + 210]] as const) {
    for (let x = from; x < to; x += 6) {
      const x1 = Math.min(to, x + 6);
      box(world, "#24222b", x, -0.45, ty - 0.6, x1, -0.05, ty + 3.6);
      box(world, "#3a3742", x, -0.05, ty - 0.6, x1, 2.9, ty - 0.2);
      box(world, "#3a3742", x, -0.05, ty + 3.2, x1, 0.6, ty + 3.6);
      box(world, "#6d6a74", x, 0.0, ty + 0.85, x1, 0.06, ty + 0.95);
      box(world, "#6d6a74", x, 0.0, ty + 2.05, x1, 0.06, ty + 2.15);
      // Cables and a lamp every few metres: they stream past the windows as you ride.
      box(world, "#15141a", x, 1.6, ty - 0.22, x1, 1.68, ty - 0.18);
      box(world, "#15141a", x, 1.8, ty - 0.22, x1, 1.86, ty - 0.18);
      box(world, "#ffe6a3", x + 2.6, 2.3, ty - 0.24, x + 3.2, 2.4, ty - 0.16);
    }
  }
}

export function World3D({
  map,
  getMe,
  getOthers,
  avatar,
  badge = null,
  username = "player",
  affiliation = null,
  car,
  bike = null,
  ads = [],
  nearPortal,
  getPolice,
  onGround,
  onUnavailable,
  onReady,
  getHomeAction,
  overview = false,
  immersive = false,
  navigation = null,
  graphics = "high",
  onSlow,
}: {
  /** Rendering tier (see visual-quality.ts). Changing it rebuilds the scene. */
  graphics?: GraphicsTier;
  /** Called once when frames stay slow at the lowest render resolution. */
  onSlow?: (next: GraphicsTier) => void;
  navigation?: WorldNavigation | null;
  map: WorldMap;
  getMe: () => { x: number; y: number; walking: boolean; heading?: number; speed?: number };
  getOthers: () => Mover3D[];
  avatar: Avatar;
  badge?: string | null;
  username?: string;
  affiliation?: WorldAffiliation | null;
  car: string | null;
  /** Colour of the hire bike you're riding, if any. */
  bike?: string | null;
  /** Real hackathons and tech events for the billboards. */
  ads?: TechEvent[];
  onUnavailable?:()=>void;
  onReady?:()=>void;
  getHomeAction?: () => HomeAction | null;
  overview?: boolean;
  immersive?: boolean;
  getPolice?: () => Pursuit | null;
  nearPortal: () => Portal | null;
  onGround?: (x: number, y: number) => void;
}) {
  const readyCallback=useRef(onReady);readyCallback.current=onReady;
  const slowCallback=useRef(onSlow);slowCallback.current=onSlow;
  const host = useRef<HTMLDivElement>(null);
  const navigationRef=useRef(navigation);navigationRef.current=navigation;
  const news = useCityNews();
  const newsRef = useRef(news.headlines);
  newsRef.current = news.headlines;
  const [zoom, setZoom] = useState(1);
  const [view,setView]=useState<CameraMode>(()=>{try{const v=localStorage.getItem("world-camera-view");return (VIEWS as string[]).includes(v??"")?v as CameraMode:"follow";}catch{return "follow";}});
  const viewRef=useRef(view);viewRef.current=view;CAMERA_VIEW.mode=view;
  const [viewMenu,setViewMenu]=useState(false);
  const [viewHint,setViewHint]=useState(false);
  const [coarse,setCoarse]=useState(false);
  useEffect(()=>{setCoarse(window.matchMedia?.("(pointer: coarse)").matches??false);},[]);
  useEffect(()=>{if(view!=="first"&&view!=="behind"){setViewHint(false);return;}setViewHint(true);const t=window.setTimeout(()=>setViewHint(false),6000);return()=>window.clearTimeout(t);},[view]);
  useEffect(()=>{try{localStorage.setItem("world-camera-view",view);}catch{/* private mode */}},[view]);
  // V cycles the camera, like F5 in Minecraft.
  useEffect(()=>{
    const key=(e:KeyboardEvent)=>{
      if(e.key.toLowerCase()!=="v"||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;
      if(e.target instanceof HTMLElement&&e.target.closest("input, textarea, select, [contenteditable=true]"))return;
      setView(v=>VIEWS[(VIEWS.indexOf(v)+1)%VIEWS.length]);
    };
    window.addEventListener("keydown",key);
    return()=>window.removeEventListener("keydown",key);
  },[]);
  const zoomRef = useRef(1);
  zoomRef.current = zoom;
  const sceneRef = useRef<THREE.Scene | null>(null);
  const carRef = useRef(car);
  carRef.current = car;
  const bikeRef = useRef(bike);
  bikeRef.current = bike;
  const avatarKey = JSON.stringify(avatar);
  const avatarRef = useRef(avatarKey);
  /** Changes your outfit in the running world; null until it's built. */
  const redress = useRef<((a: Avatar) => void) | null>(null);
  useEffect(() => {
    if (avatarRef.current === avatarKey) return;
    avatarRef.current = avatarKey;
    redress.current?.(JSON.parse(avatarKey) as Avatar);
  }, [avatarKey]);
  const identityKey = JSON.stringify({ badge, username, affiliation });

  const immersiveRef = useRef(immersive);
  immersiveRef.current = immersive;
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const highland = map.art === "highlands";
    const visibility = buildingVisibility();
    const sightlineBuildings: THREE.Group[] = [];
    let sightlinesReady = false;
    const sightlineTarget = new THREE.Vector3();
    const london = map.art === "london";
    const ukScene = buildUKScene(map.id);
    const indoors = !london && !highland && !ukScene && map.kind !== "campus";
    const station = map.kind === "station";
    BEND.value.set(indoors ? 0 : 0.0055, indoors ? 0 : 0.0012);
    let renderer: THREE.WebGLRenderer;
    const mobile = window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768;
    // Keep high-DPI Windows screens from multiplying the GPU workload by four.
    const budget = populationBudget(graphics, indoors);
    const visual = visualProfile(window.devicePixelRatio||1,mobile,graphics);
    // Filming only: a recorder can trade one effect for speed without changing the tiers players get.
    if (process.env.NODE_ENV === "development") try { Object.assign(visual, JSON.parse(localStorage.getItem("film-profile") ?? "{}")); } catch { /* Optional. */ }
    setShadowTaps(visual.shadowTaps);
    const culling=!indoors&&!ukScene?sceneryCulling():null;
    const cullingRoots:THREE.Object3D[]=[];
    const batchedMaterials = new Set<THREE.Material>();
    const shadowBatches:Array<()=>void>=[];
    const bodyView=curvedView(), bodyBounds=new THREE.Box3();
    let nextCull=0;
    const parkView=curvedView();
    // MSAA, sRGB output and soft PCF shadow maps (scene-setup.ts).
    try{renderer = createRenderer(visual);}catch{onUnavailable?.();return;}
    const contextLost=(e:Event)=>{e.preventDefault();onUnavailable?.();};
    renderer.domElement.addEventListener("webglcontextlost",contextLost);
    el.appendChild(renderer.domElement);
    renderer.domElement.style.display = "block";

    const scene = new THREE.Scene();
    sceneRef.current = scene;
    const debugGraphics = {renderer,scene};
    if(process.env.NODE_ENV === "development") (window as unknown as {__worldGraphics?:unknown}).__worldGraphics=debugGraphics;
    // Development only: lets capture scripts aim the behind/first-person camera for menu stills.
    if(process.env.NODE_ENV === "development") (window as unknown as {__cameraView?:unknown}).__cameraView=CAMERA_VIEW;
    const navigationTrail=createNavigationTrail(scene,bend);
    let firstPaint = true;
    const releaseCapture = registerSceneCapture(()=>null);
    const sky = highland ? "#c8e2ef" : "#dce6df";
    scene.background = new THREE.Color(sky);
    scene.fog = new THREE.Fog(sky, 36, 74);
    // Outdoor fog is fully opaque by 70 units; don't draw hidden city blocks
    // out to 200 units behind it. Interiors have no fog and retain more range.
    const camera = new THREE.PerspectiveCamera(30, 1, 0.5, indoors ? 120 : 80);

    // ?time=day|dusk|night previews the lighting; otherwise it follows UK time.
    const previewQuery = new URLSearchParams(window.location.search);
    const forced = previewQuery.get("time");
    const previewWeather = process.env.NODE_ENV === "development" && window.location.pathname === "/games/city-showcase" ? previewQuery.get("weather") : null;
    const pickPhase = () => WORLD_RULES.time !== "auto" ? WORLD_RULES.time : forced === "day" || forced === "dusk" || forced === "night" ? forced : ukPhase();
    let phase = pickPhase();
    updateIllustratedLight(phase, indoors);
    // Ambient + sky fill + a shadow-casting sun (scene-setup.ts).
    const { ambient, hemi, sun } = createLighting(scene, { phase, indoors, visual });
    if (phase !== "day" && !indoors) {
      const atmosphere=skyColours(phase).fog;
      scene.background = new THREE.Color(atmosphere);
      scene.fog = new THREE.Fog(atmosphere, 36, 74);
    }
    if (indoors) {
      scene.background = new THREE.Color(map.kind === "home" ? "#e7dfd0" : "#1d1a2b");
      scene.fog = null;
      // Electric indoor lighting stays warm and legible after sunset.
      hemi.color.set(map.kind==='hospital'?"#f3fcff":"#fff8ec");
      hemi.groundColor.set("#b8b5ab");
      sun.color.set("#fff5df");
      hemi.intensity = 1.15;
      sun.intensity = 1.35;
    }
    const atmosphere = !indoors ? createAtmosphere(scene,phase) : null;
    const shadows = sunShadows(renderer, sun, visual.liveShadows, culling ? () => culling.reveal() : undefined);
    const contacts = contactPool(bend);
    scene.add(contacts.mesh);

    let presentation: ReturnType<typeof cinematicRenderer>;
    try { presentation=cinematicRenderer(renderer,scene,camera,visual,phase); }
    catch { presentation={render:()=>renderer.render(scene,camera),resize:()=>{},setAtmosphere:()=>{},dispose:()=>{}}; }

    // ── Build the world ──
    const world = new THREE.Group();
    const retiredSceneryGeometry = new Set<THREE.BufferGeometry>();
    scene.add(world);
    const tiles = map.tiles;
    let disposeGroundStyle=()=>{};
    let groundSurface: THREE.MeshStandardMaterial | null = null;
    let updateUKScenery: (x:number,z:number,overview?:boolean)=>void = () => {};
    const stationHoles=new Set<string>();
    if(london) for(const thing of buildLondon().things) if(thing.kind==="station")
      for(let y=thing.y;y<thing.y+thing.h;y++) for(let x=thing.x;x<thing.x+thing.w;x++) stationHoles.add(`${x},${y}`);
    if (!indoors) {
      if(london){
        const ground=cityGround(map,stationHoles,bend);
        disposeGroundStyle=ground.dispose;
        world.add(ground.group);cullingRoots.push(...ground.group.children);
      } else {
      const ground=groundMesh(tiles, highland,stationHoles);
      if(ground.material instanceof THREE.MeshStandardMaterial) groundSurface=ground.material;
      disposeGroundStyle=()=>ground.material.dispose();
      // Big outdoor maps: draw only the chunks in view.
      if(tiles.length*(tiles[0]?.length??0)>4096){const chunks=chunkGround(ground);world.add(chunks);cullingRoots.push(...chunks.children);}
      else world.add(ground);
      }
    }
    const signals = london ? streetSignals(world) : null;
    if (!indoors && !ukScene && !london) {
      // A landscaped apron keeps the following camera above scenery at the edge.
      box(world, "#63765b", -40, -0.7, -40, map.cols + 40, -0.35, map.rows + 40);
      // Align the low perimeter wall with the existing impassable world bounds.
      const edges = [[-0.18, -0.18, map.cols + 0.18, 0], [-0.18, map.rows, map.cols + 0.18, map.rows + 0.18], [-0.18, 0, 0, map.rows], [map.cols, 0, map.cols + 0.18, map.rows]];
      for (const [x0, z0, x1, z1] of edges) {
        box(world, "#776b60", x0, 0, z0, x1, 0.65, z1);
        box(world, "#c9bea5", x0 - 0.03, 0.65, z0 - 0.03, x1 + 0.03, 0.74, z1 + 0.03);
      }
    }
    // Lane paint and water, cut into chunks so only the streets in view are drawn.
    const chunked = (mesh: THREE.Mesh, name: string) => { const g = chunkGround(mesh); g.name = name; g.userData.keep = true; cullingRoots.push(...g.children); world.add(g); return g; };
    if (london) chunked(roadMarkings(map), "road paint");
    updateStreetSignals(signals, Date.now());
    const river=riverSurface(phase,map.cols,map.rows);
    bend(river.material);
    const water = chunked(new THREE.Mesh(riverGeometry(tiles), river.material), "water");
    water.position.set(0, -0.3, 0);

    const spinners: THREE.Object3D[] = [];
    const lamps: THREE.Vector3[] = [];
    const jobs: Promise<unknown>[] = [];
    // Mountains all round, with a tunnel mouth over every road that leaves the map.
    let cullParked:((visible:(b:THREE.Box3)=>boolean)=>void)|null=null;
    if (london && map.id === "city") jobs.push(addCarParks3D(world, cityCarParks(), map.tiles, { load, bend, sign }).then(cull=>{cullParked=cull??null;}).catch(() => null));
    if (!indoors && map.id !== "rotherhithe") jobs.push(addMountainRing(world, map, { load, bend, material: CITY }).then(({ring})=>{for(const part of ring.children)if((part as THREE.Mesh).geometry?.boundingSphere)cullingRoots.push(part);}).catch(() => null));
    const registerLamp = (model: Promise<THREE.Object3D>, position: THREE.Vector3) => {
      lamps.push(position);
      jobs.push(model.then(object => {
        object.updateMatrixWorld(true);
        const glass = new THREE.Box3();
        object.traverse(child => {
          if(!(child instanceof THREE.Mesh)) return;
          const materials=Array.isArray(child.material)?child.material:[child.material];
          if(materials.some(material=>material.name==="lit")) glass.union(new THREE.Box3().setFromObject(child));
        });
        if(glass.isEmpty()){const whole=new THREE.Box3().setFromObject(object);whole.getCenter(position);position.y=whole.max.y-.32;return;}
        // Use the modelled bulb, rather than an assumed height at the pole's base.
        if(!glass.isEmpty()) glass.getCenter(position);
      }));
    };
    let updateRoom: ((t: number, dt: number, x: number, z: number) => void) | null = null;
    if (indoors) {
      const inside = interior(world, map, jobs, station);
      updateRoom = inside.userData.room ?? null;
      if (map.id === "garage") { if (updateRoom) garageVehicles(world); else garageScene(world, map); }
      else if (map.kind === "home") {
        buildRoomShell(world, map.room ?? DEFAULT_ROOM);
        for (const x of [3, 16]) {
          box(world, "#29444a", x, 1.2, 2.03, x + 2, 2.65, 2.1);
          box(world, "#a9cfce", x + 0.08, 1.28, 2.1, x + 1.92, 2.57, 2.12);
          box(world, "#f2e6d0", x + 0.97, 1.2, 2.13, x + 1.03, 2.65, 2.17);
          box(world, "#f2e6d0", x, 1.88, 2.13, x + 2, 1.94, 2.17);
        }
      }
      if (station) {
        const ty = STATION_PLATFORM_Y + 3;
        box(world, "#2a2733", 1, -0.45, ty, map.cols - 1, -0.05, map.rows - 1);
        box(world, "#b8bcc8", 1, -0.05, ty + 0.9, map.cols - 1, 0, ty + 1.0);
        box(world, "#b8bcc8", 1, -0.05, ty + 2.0, map.cols - 1, 0, ty + 2.1);
        box(world, "#ffd400", 1, 0.02, ty - 0.35, map.cols - 1, 0.04, ty - 0.2);
        const board = sign("1 Revision line", { bg: "#141418", fg: "#ffd400", w: 3, h: 0.4, font: "bold 64px monospace" });
        board.position.set(map.cols - 5, 3.4, 8.2);
        world.add(board);
        const name = sign(map.name.replace(/ station$/, ""), { bg: "#ffffff", fg: "#13203a", w: 5, h: 0.7, badge: true });
        name.position.set(map.cols / 2, 2.3, 1.02);
        world.add(name);
        // You've just stepped off: start with the train standing at the platform.
        if (TRAIN_CALL.at < 0) TRAIN_CALL.at = performance.now() - 6500;
        const train = tubeTrain();
        // The train only shows inside the station: it comes out of one tunnel and leaves by the other.
        const clip = [new THREE.Plane(new THREE.Vector3(1, 0, 0), -1.6), new THREE.Plane(new THREE.Vector3(-1, 0, 0), map.cols - 1.6)];
        train.traverse((o) => {
          const m = o as THREE.Mesh;
          if (m.isMesh) {
            m.material = (m.material as THREE.Material).clone();
            (m.material as THREE.Material).clippingPlanes = clip;
          }
        });
        renderer.localClippingEnabled = true;
        // Tunnel mouths at both ends of the platform.
        for (const tx of [1, map.cols - 2.6]) {
          box(world, "#4a4552", tx, -0.45, ty - 0.1, tx + 1.6, 2.8, ty + 0.1);
          box(world, "#d9d2c3", tx - 0.1, 2.6, ty - 0.15, tx + 1.7, 2.9, ty + 0.15);
        }
        train.position.set(-30, -0.05, ty + 1.45);
        tubeTunnels(world, map.cols, ty);
        train.userData.train = true;
        world.add(train);
        spinners.push(train);
      }
    } else if (map.kind === "campus") {
      for (let y = 0; y < map.rows; y++)
        for (let x = 0; x < map.cols; x++) {
          const ch = map.tiles[y][x];
          const g = new THREE.Group();
          world.add(g);
          if (ch === "T") jobs.push(place(g, `/world3d/suburban/${(x + y) % 3 === 1 ? "tree-small" : "tree-large"}.glb`, x - 0.4, y - 0.4, 1.8, 1.8));
          else if (ch === "L") jobs.push(place(g, "/world3d/roads/light-square.glb", x, y, 1, 1, 0.12));
        }
      for (const [index, st] of map.structures.entries()) {
        const g = new THREE.Group();
        world.add(g);
        const front = st.y + st.h;
        const stone = ["#e8dfcc", "#d4ddd7", "#ddd5c9"][index % 3];
        box(g, stone, st.x, 0, st.y, st.x + st.w, 4.5, front);
        box(g, ARCH.ink, st.x, 0.12, front - 0.05, st.x + st.w, 0.38, front + 0.03);
        box(g, "#253e3c", st.x - 0.05, 4.2, front - 0.05, st.x + st.w + 0.05, 4.6, front + 0.05);
        box(g, ARCH.brass, st.x - 0.06, 4.15, front, st.x + st.w + 0.06, 4.22, front + 0.08);
        box(g, ARCH.stone, st.x - 0.08, 4.6, st.y - 0.08, st.x + st.w + 0.08, 4.76, front + 0.08);
        box(g, st.accent, st.x + 0.3, 4.77, front - 0.18, st.x + 2.1, 4.85, front + 0.04);
        for (let i = 0; i < st.w - 1; i += 1.5) for(const y of [1.0,2.35,3.7]) facadeWindow(g, st.x + 0.4 + i, y, front, 0.7, 0.95);
        entrance(g, st.x + st.w / 2, front + 0.04, "#253e3c", 1.3);
        architecturalPlanter(g, st.x + 0.55, front - 0.25);
        if (index % 2 === 0) artFrontage(g, st.x, front + 0.09, st.w, index % 3);
        const sg = sign(st.label, { bg: "#253e3c", fg: "#fff3d8", w: Math.min(st.w - 0.4, 5), h: 0.55, logo: st.companyId ?? null });
        sg.position.set(st.x + st.w / 2, 4.42, st.y + st.h + 0.07);
        g.add(sg);
      }
      if(map.id === "universities") {
        for(const st of map.structures)for(let i=0;i<4;i++) {
          const column=new THREE.Mesh(new THREE.CylinderGeometry(0.18,0.2,2.3,12),mat("#f7f1e6"));
          column.position.set(st.x+1.4+i*2.8,1.15,st.y+st.h-0.3);world.add(column);
        }
      }
    } else if (highland) {
      const H = buildHighlands();
      for (const t of H.things) {
        const g = new THREE.Group();
        world.add(g);
        cullingRoots.push(g);
        culling?.register(g,new THREE.Box3(new THREE.Vector3(t.x-3,-2,t.y-3),new THREE.Vector3(t.x+("w" in t?t.w:3)+3,("height" in t?t.height:12)+4,t.y+("h" in t?t.h:3)+3)));
        if (t.kind === "building" || t.kind === "station") sightlineBuildings.push(g);
        if (t.kind === "mountain") {
          const fallback=()=>{
          const geo = new THREE.BoxGeometry(1, 1, 1);
          const cx = t.x + t.w / 2;
          const cz = t.y + t.h / 2;
          for (let yy = t.y; yy < t.y + t.h; yy++)
            for (let xx = t.x; xx < t.x + t.w; xx++) {
              const dd = Math.hypot((xx + 0.5 - cx) / (t.w / 2), (yy + 0.5 - cz) / (t.h / 2));
              if (dd > 1) continue;
              const n = Math.sin(xx * 0.9 + t.x) * 0.35 + Math.cos(yy * 1.3 + t.y) * 0.35;
              const hh = Math.max(0.4, Math.round((t.peak * (1 - dd ** 1.25) + n) * 2) / 2);
              const f = hh / t.peak;
              const m = new THREE.Mesh(geo, mat(f > 0.72 ? "#f4f6fa" : f > 0.42 ? "#a19fa9" : f > 0.3 ? "#8c8a93" : (xx + yy) % 3 ? "#86c062" : "#79b457"));
              m.scale.set(1, hh, 1);
              m.position.set(xx + 0.5, hh / 2, yy + 0.5);
              m.castShadow = m.receiveShadow = true;
              g.add(m);
            }
          };
          const detail=mountainKitPlan(t);
          jobs.push(kaykitInteriorProp(g,detail.asset,detail.x,detail.z,detail.w,detail.height,false,0,0,detail.d).catch(fallback));
        } else if(t.kind==='pine'||t.kind==='rock'){
          const detail=highlandNatureDetail(t,map);
          if(detail)jobs.push(placeKitDetail(g,detail));
        }
        else if (t.kind === "flower") jobs.push(place(g, `/world3d/nature/${["flower_redA", "flower_yellowB", "flower_purpleA"][(t.x + t.y) % 3]}.glb`, t.x + 0.3, t.y + 0.3, 0.4, 0.4));
        else if (t.kind === "tent") jobs.push(place(g, "/world3d/nature/tent_detailedOpen.glb", t.x + 0.1, t.y + 0.1, 1.8, 1.8));
        else if (t.kind === "campfire") jobs.push(place(g, "/world3d/nature/campfire_stones.glb", t.x + 0.1, t.y + 0.1, 0.8, 0.8));
        else if (t.kind === "building") {
          jobs.push(kaykitBuilding(g,t,highlandBuildingAsset(t.id,t.label),1,t.height).catch(()=>{terrace(g,t,true);}));
          if (t.label) {
            const sg = sign(t.label, { bg: t.label.includes("Cafe") ? "#2d6a4f" : "#7a4f32", fg: "#ffffff", w: 2.6, h: 0.45 });
            sg.position.set(t.x + t.w / 2, 1.05, t.y + t.h + 0.04);
            g.add(sg);
          }
        }
        else if (t.kind === "station") {
          jobs.push(kaykitInteriorProp(g,kaykitAsset('medieval','buildings/blue/building_tavern_blue'),t.x,t.y,t.w,5.5,false,0,.13,t.h));
          const nm = sign(t.name, { bg: "#ffffff", fg: "#13203a", w: t.w + 0.4, h: 0.5, badge: true });
          nm.position.set(t.x + t.w / 2, 4.8, t.y + t.h + 0.04);
          g.add(nm);
        } else if (t.kind === "lamp") {
          registerLamp(place(g, "/world3d/roads/light-square.glb", t.x, t.y, 1, 1, 0.1),new THREE.Vector3(t.x+.5,2,t.y+.5));
        } else if(t.kind==='bench'){
          const detail=highlandNatureDetail(t,map);
          if(detail)jobs.push(placeKitDetail(g,detail));
        }
      }
    } else if (ukScene) {
      const regional = addUKScenery(world,map,ukScene,{box,roof,sign,mat,landmark:(g,id,t)=>{jobs.push(placeUniversity(g,id,t));}});
      sightlineBuildings.push(...regional.buildings);
      lamps.push(...regional.lamps);
      updateUKScenery=regional.update;
    } else {
      const L = buildLondon();
      const policeId = policeBuilding()?.id;
      const trainingSigns = new Map(map.portals.flatMap(portal =>
        portal.id.startsWith("training-door-") && portal.to.kind === "map"
          ? [[portal.to.label, portal.id.slice("training-door-".length)] as const]
          : []));
      for (const t of L.things) {
        const g = new THREE.Group();
        world.add(g);
        cullingRoots.push(g);
        culling?.register(g,new THREE.Box3(new THREE.Vector3(t.x-3,-2,t.y-3),new THREE.Vector3(t.x+("w" in t?t.w:3)+3,("height" in t?t.height:12)+4,t.y+("h" in t?t.h:3)+3)));
        if (t.kind === "building" || t.kind === "station" || t.kind === "landmark") sightlineBuildings.push(g);
        if (t.kind === "building") {
          if (t.id.startsWith("university-site-")) {
            jobs.push(placeUniversity(g, t.id.slice(16), t));
            const uni = universityById(t.id.slice(16));
            if (uni) { const sg = sign(uni.fullName, { bg: uni.colour, fg: "#ffffff", w: Math.min(t.w - 0.4, 6), h: 0.45 }); sg.position.set(t.x + t.w / 2, 0.9, t.y + t.h + 0.6); g.add(sg); }
          } else
          jobs.push(building(g, t));
          if (t.id === policeId) {
            const ps = sign("POLICE", { bg: "#1f3f8a", fg: "#ffffff", w: Math.min(t.w - 0.6, 4), h: 0.55 });
            ps.position.set(t.x + t.w / 2, 2.3, t.y + t.h + 0.06); g.add(ps);
            const lamp = box(g, "#2b6fe0", t.x + t.w / 2 - 0.2, 2.75, t.y + t.h + 0.02, t.x + t.w / 2 + 0.2, 3.05, t.y + t.h + 0.25);
            lamp.material = (lamp.material as THREE.MeshStandardMaterial).clone(); (lamp.material as THREE.MeshStandardMaterial).emissive?.set("#2b6fe0");
          }
          const training = t.label && trainingSigns.get(t.label);
          if (t.label && training) {
            const label = sign(t.label, { bg: t.accent ?? "#283661", fg: "#fff", w: Math.min(t.w - 0.3, 7), h: 0.55, logo: training });
            label.position.set(t.x + t.w / 2, 2.15, t.y + t.h + 0.09);
            g.add(label);
          }
          if (!t.companyId && !t.id.startsWith("hotel-") && t.style !== "terrace" && t.w >= 5 && (t.x + t.y) % 3 === 0) {
            artFrontage(g, t.x, t.y + t.h + 0.1, t.w, Math.floor((t.x + t.y) / 3) % 3);
          }
          const co = t.companyId ? COMPANIES.find((c) => c.id === t.companyId) : null;
          if (co) {
            const sg = sign(co.name, { bg: co.accent, fg: "#13203a", w: Math.min(t.w - 0.4, 4), h: 0.4, logo: co.id });
            sg.position.set(t.x + t.w / 2, 1.73, t.y + t.h + (co.building === "cinema" ? 0.3 : 0.04));
            g.add(sg);
          }
        }
        else if (t.kind === "landmark" && t.name === "town-hall") {
          jobs.push(place(g, `${LONDON_KIT}townhall.glb`, t.x, t.y, t.w, t.h));
          for (const lx of [t.x + 7.6, t.x + 10.4]) lamps.push(new THREE.Vector3(lx, 2.2, t.y + t.h));
        } else if (t.kind === "landmark" && t.name === "fountain") {
          jobs.push(place(g, `${LONDON_KIT}fountain.glb`, t.x, t.y, t.w, t.h));
          const spray = fountainSpray(t.x + t.w / 2, t.y + t.h / 2, 3.0);
          g.add(spray);
          spinners.push(spray);
        } else if (t.kind === "landmark") {
          landmark(g, t);
          g.traverse((c) => c.userData.spin && spinners.push(c));
        } else if (t.kind === "tree" || t.kind === "blossom") {
          // Trees are planted all together by the streetscape below.
        }
        else if (t.kind === "lamp") {
          if((t.x+t.y)%8===0)jobs.push(kaykitInteriorProp(g,freeCityAsset('streetLight'),t.x,t.y,1,2.9,false,0,.13));
          else registerLamp(place(g, `${LONDON_KIT}lamp.glb`, t.x-.15,t.y-.15,1.3,1.3,.12),new THREE.Vector3(t.x+.5,2,t.y+.5));
          if((t.x+t.y)%13===0)jobs.push(kaykitInteriorProp(g,freeCityAsset('garbageBin'),t.x+.05,t.y+.52,.4,.6,false,0,.13,.4));
          if((t.x+t.y)%19===0)jobs.push(kaykitInteriorProp(g,freeCityAsset('fireHydrant'),t.x+.58,t.y+.58,.35,.55,false,0,.13,.35));
          lamps.push(new THREE.Vector3(t.x+.5,2,t.y+.5));
        } else if (t.kind === "kiosk") {
          jobs.push(place(g, `/world3d/lowpoly-city/${t.model}.glb`, t.x + .05, t.y + .05, t.w - .1, t.h - .1, .12));
        } else if (t.kind === "phonebox") {
          telephoneBox(g, t.x, t.y);
        } else if (t.kind === "postbox") cyl(g, "#c8322d", t.x + 0.5, t.y + 0.5, 0.1, 1.15, 0.24, 14);
        else if (t.kind === "bench") {
          jobs.push(kaykitInteriorProp(g,freeCityAsset('bench2'),t.x,t.y,1,.65,false,0,.13));
        } else if (t.kind === "busstop") {
          box(g, "#263e3b", t.x - 0.1, 1.9, t.y + 0.25, t.x + 1.1, 2, t.y + 0.75);
          box(g, ARCH.brass, t.x - 0.1, 1.86, t.y + 0.73, t.x + 1.1, 1.91, t.y + 0.77);
          box(g, "#cfe6ef", t.x - 0.05, 0.4, t.y + 0.25, t.x + 1.05, 1.8, t.y + 0.3);
          box(g, "#2a2730", t.x - 0.1, 0.1, t.y + 0.25, t.x - 0.05, 1.9, t.y + 0.75);
          box(g, "#2a2730", t.x + 1.05, 0.1, t.y + 0.25, t.x + 1.1, 1.9, t.y + 0.75);
        } else if (t.kind === "station") {
          box(g,"#273735",t.x+0.12,-1.4,t.y+0.12,t.x+t.w-0.12,-1.2,t.y+t.h);
          for(let tread=0;tread<8;tread++) {
            const z=t.y+0.18+tread*(t.h-0.18)/8;
            const top=-1.1+tread*0.17;
            box(g,tread%2?"#c8bca5":"#d4c7af",t.x+0.35,-1.35,z,t.x+t.w-0.35,top,z+(t.h-0.18)/8);
            box(g,"#e6d9bf",t.x+0.35,top-0.035,z+(t.h-0.18)/8-0.035,t.x+t.w-0.35,top,z+(t.h-0.18)/8);
          }
          for(const side of [t.x+0.05,t.x+t.w-0.25]) box(g,"#b6a68a",side,-1.4,t.y,side+0.2,0.2,t.y+t.h);
          box(g,"#b6a68a",t.x,-1.4,t.y,t.x+t.w,0.2,t.y+0.2);
          const st = L.stations.find((x) => x.id === t.id);
          const nm = sign(st?.name ?? t.name, { bg: "#ffffff", fg: "#13203a", w: t.w + 0.4, h: 0.5, badge: true });
          nm.position.set(t.x + t.w / 2, 1.15, t.y + 0.22);
          g.add(nm);
          const hex = cyl(g, "#2b5fd9", t.x + t.w + 0.35, t.y + t.h + 0.3, 2.6, 2.66, 0.42, 6);
          hex.rotation.x = Math.PI / 2;
          cyl(g, "#2a2730", t.x + t.w + 0.35, t.y + t.h + 0.3, 0.1, 2.6, 0.05, 8);
          // Stone piers and iron railings frame the existing walk-in entrance.
          // Everything stays inside the station footprint, away from the portal.
          for (const edge of [t.x + 0.15, t.x + t.w - 0.35]) {
            box(g, "#d6c9af", edge - 0.09, 0.1, t.y + 0.3, edge + 0.29, 0.32, t.y + t.h - 0.08);
            for (let dz = 0.5; dz < t.h - 0.1; dz += 0.4) box(g, "#293d3c", edge + 0.06, 0.3, t.y + dz, edge + 0.12, 1.12, t.y + dz + 0.06);
            box(g, "#293d3c", edge + 0.03, 1.08, t.y + 0.3, edge + 0.15, 1.17, t.y + t.h - 0.08);
          }
        }
      }
    }
    if(london)addUKGateways(world,UK_GATEWAYS,{box,roof,sign,mat});
    const newsroom = london ? buildLondon().things.find(t => t.kind === "building" && !t.companyId && t.w >= 6 && t.height >= 3) : null;
    const broadcastCanvas = document.createElement("canvas");
    broadcastCanvas.width = 768; broadcastCanvas.height = 384;
    const broadcastTexture = new THREE.CanvasTexture(broadcastCanvas);
    broadcastTexture.colorSpace = THREE.SRGBColorSpace;
    const broadcastMaterial = new THREE.MeshBasicMaterial({ map: broadcastTexture, toneMapped: false });
    if (newsroom && newsroom.kind === "building") {
      const screen = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(6, newsroom.w - 0.4), 3), broadcastMaterial);
      screen.position.set(newsroom.x + newsroom.w / 2, 3.2, newsroom.y + newsroom.h + 0.12);
      bend(broadcastMaterial); world.add(screen);
    }
    let nextBroadcast = 0;
    let nextWeather = 0;
    const weatherFx = createWeatherFx(scene, { tier: graphics, focus: FOCUS, bend: BEND });
    if (indoors && WEATHER_NOW.outdoors) { WEATHER_NOW.outdoors = false; window.dispatchEvent(new Event("illumed:weather")); }
    let weatherKind = "Sunny";
    const streetscape=london?addStreetscape(world,map,CITY):null;
    if(streetscape) bendAll(streetscape);
    const dressing=london?dressCity(world,map,{material:CITY,cloth:CITY_DOUBLE,sign}):null;
    const meadow = !indoors ? addMeadow(world, map, mobile) : null;
    if (meadow) {
      bendAll(meadow);
      meadow.traverse(object => { object.castShadow = false; });
    }
    const leafDrift = london ? driftingLeaves(world, map, mobile) : null;
    if (leafDrift) { bendAll(leafDrift.object); leafDrift.object.castShadow = false; }
    // Shop fronts with names over the door.
    if (!highland && map.art === "london")
      for (const p of map.portals) {
        const name = p.id === "pizzazz" ? "Pizza Restaurant" : p.id === "dealer" ? "Motor Mile Cars" : p.id === "venture-yard" ? "Venture Yard" : null;
        if (!name) continue;
        const sg = sign(name, { bg: p.id === "pizzazz" ? "#c8322d" : "#13203a", fg: "#ffffff", w: 3, h: 0.5 });
        sg.position.set((p.rect.x + p.rect.w / 2) / TILE, 1.9, p.rect.y / TILE - 0.02);
        world.add(sg);
      }
    // A fixed pool lights nearby lamps without adding a shader light for every
    // street in the city. The visible lamp models remain in the scenery.
    const lampLights = lamps.slice(0, budget.lights).map(() => {
      const light = new THREE.PointLight("#ffcc88", phase === "night" ? 12 : 2, 7, 1.6);
      scene.add(light);
      return light;
    });
    const ambience = !indoors ? ambientLife(world,lamps,mobile) : null;
    if(ambience) { bendAll(ambience.group); bend(ambience.motes.material); }
    let nextLampUpdate = 0;

    if (map.id === "study-lobby" && !updateRoom) learningLobby(world, map);

    // Portal markers: doors at entrances, soft glowing rings elsewhere.
    const rings: THREE.Mesh[] = [];
    const doorSpots: DoorSpot[] = [];
    // Doors only on the fronts of real buildings outdoors (never stations, trains or interiors).
    const doorBuildings = indoors ? [] : (london ? buildLondon().things : ukScene?.things ?? []).flatMap((t) => t.kind === "building" ? [{ x: t.x, y: t.y, w: t.w, h: t.h }] : []);
    const doors = new Map<string, Door>(), doorPeople: { x: number; z: number }[] = [];
    const doorAccents = ["#2f6b5a", "#7b2d3b", "#22408a", "#8a5a1f", "#3d5360", "#5b3a8a"];
    const ringMat = new THREE.MeshBasicMaterial({ color: "#f2d9a6", transparent: true, opacity: 0.55 });
    bend(ringMat);
    for (const p of map.portals) {
      if (p.to.kind === "bus") continue;
      if (p.to.kind === "bike") {
        const b = lymeBike();
        b.position.set((p.rect.x + p.rect.w / 2) / TILE, 0.12, (p.rect.y + p.rect.h / 2) / TILE);
        b.rotation.y = ((p.rect.x / TILE) % 2) * 0.4 + Math.PI / 2;
        b.scale.setScalar(0.95);
        bendAll(b);
        world.add(b);
      }
      // Building entrances get a real door (opens as you approach); open-ground spots keep a soft light pool.
      const spot = indoors ? exitSpot(map, p) : doorBuildings.length ? doorSpot(map, p, doorBuildings) : null;
      if (spot) { doorSpots.push(spot); continue; }
      // Tube entrances are stairwells going down, not rings.
      if (p.id.startsWith("tube-") && !indoors) {
        const stair = tubeEntrance(p.label.replace(/ ?(station|underground|tube).*$/i, "").slice(0, 18) || "Underground", (p.rect.x + p.rect.w / 2) / TILE, (p.rect.y + p.rect.h / 2) / TILE, bend, sign);
        stair.traverse((o) => { const mesh = o as THREE.Mesh; if (mesh.isMesh) { mesh.castShadow = false; mesh.receiveShadow = true; } });
        world.add(stair);
        continue;
      }
      const r = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.42, 28), ringMat);
      r.rotation.x = -Math.PI / 2;
      r.position.set((p.rect.x + p.rect.w / 2) / TILE, 0.2, (p.rect.y + p.rect.h / 2) / TILE);
      r.userData.portal = p.id;
      world.add(r);
      rings.push(r);
    }

    // ── Characters ──
    let ambientBuilds: Promise<void> = Promise.resolve();
    const bodies = new Set<Body>();
    interface Body {
      root: THREE.Group;
      ambient: boolean;
      char: Character3D | null;
      walking: boolean;
      locomotion?: LocomotionClip;
      motion?: { x: number; z: number; heading: number; speed: number };
      shadow?: THREE.Mesh;
      /** Rides inside a moving group (a train): animated by its own loop. */
      aboard?: boolean;
      /** Swaps the outfit on the spot, without rebuilding the world. */
      wear: (a: Avatar) => Promise<boolean>;
      /** Height and speed of a hop, in tiles. */
      hop: { y: number; v: number; flipped: boolean } | null;
      dispose: () => void;
    }
    // Feet on the actual surface: pavement, road, grass, indoor floor, deck or stairs.
    const surfaceTop = (x: number, z: number) => {
      if (indoors) return 0.01;
      if (ukScene) return 0.12;
      const ch = map.tiles[Math.floor(z)]?.[Math.floor(x)];
      return ch === undefined ? 0.12 : (GROUND[ch]?.[1] ?? (highland ? GROUND.g[1] : 0.12));
    };
    const groundBodies = () => {
      const deck = map.deck;
      for (const b of bodies) {
        const r = b.root;
        if (!b.char || !r.visible || r.parent !== scene) continue;
        const y = r.position.y;
        let lift: number;
        if (y < 0.03) lift = surfaceTop(r.position.x, r.position.z);
        else if (deck && y <= deck.height + 0.05 && deck.tiles[Math.floor(r.position.z)]?.[Math.floor(r.position.x)] !== undefined) lift = 0.01;
        else lift = 0.12; // seats, vehicles and poses tuned for the old fixed offset
        b.char.object.position.y = lift;
        if (b.shadow) b.shadow.position.y = lift + 0.015;
      }
    };
    const makeBody = (a: Avatar, logo: string | null = null, ambient = false): Body => {
      const root = new THREE.Group();
      let removed = false;
      let outfit = 0;
      const b: Body = { root, ambient, char: null, walking: false, hop: null, wear: (next) => { a = next; return loadBody(); }, dispose: () => {
        if (removed) return;
        removed = true;
        bodies.delete(b);
        root.removeFromParent();
        if (b.char) { b.char.dispose(); b.char = null; }
        shadow.geometry.dispose(); shadow.material.dispose(); root.clear();
      } };
    const playerHeight=ambient?1.08:1.22;
    const shadow = new THREE.Mesh(new THREE.CircleGeometry(ambient?0.3:0.34, 24), new THREE.MeshBasicMaterial({ color: "#000", transparent: true, opacity: 0.18 }));
      bend(shadow.material);
      shadow.rotation.x = -Math.PI / 2;
      shadow.position.y = 0.14;
      root.add(shadow);
      b.shadow = shadow;
      bodies.add(b);
      const loadBody = async () => {
        if (disposed || removed) return false;
        const turn = ++outfit;
        const c = await buildCharacter(a, playerHeight, logo, { outfit: !ambient || budget.outfits, scene: "world" });
        // Several quick changes: only the last one is worn.
        if (disposed || removed || turn !== outfit) { c.dispose(); return false; }
        c.object.traverse(node => { const mm = (node as THREE.Mesh).material; if (mm) (Array.isArray(mm) ? mm : [mm]).forEach(x => { x.userData.weatherProof = true; }); });
        bendAll(c.object);
        if(ambient)c.object.traverse(node=>{if((node as THREE.Mesh).isMesh)node.castShadow=false;});
        c.object.position.y = 0.12;
        b.char?.dispose();
        root.add(c.object);
        b.char = c;
        c.play(b.walking ? "walk" : "idle");
        return true;
      };
      // Player/remote models load immediately. Decorative residents build one
      // at a time between input/paint opportunities instead of freezing one frame.
      if (ambient) ambientBuilds = ambientBuilds.then(() => new Promise<void>(resolve => setTimeout(resolve, 8))).then(loadBody).then(() => {}).catch(() => {});
      else void loadBody().catch(() => { /* Keep the shadow if an asset fails. */ });
      return b;
    };
    const setWalking = (b: Body, on: boolean) => {
      if (b.walking === on) return;
      b.walking = on;
      b.char?.play(on ? "walk" : "idle");
    };

    let disposed = false;
    const me = makeBody(JSON.parse(avatarRef.current) as Avatar, badge);
    // ── Emotes and moves: a clip on the character plus drawn effects on its beats ──
    const emoteFx = createEmoteFx(bend);
    scene.add(emoteFx.root);
    const emoting = new Map<Body, { emote: Emote; at: number; fired: number; x: number; z: number }>();
    const startEmote = (body: Body, id: string) => {
      const emote = emoteById(id);
      if (!emote || !body.char) return false;
      body.char.play(emoteClip(id));
      emoting.set(body, { emote, at: performance.now(), fired: 0, x: body.root.position.x, z: body.root.position.z });
      return true;
    };
    const stopEmote = (body: Body) => { if (emoting.delete(body)) body.char?.play(body.walking ? "walk" : "idle"); };
    const updateEmotes = (now: number, dt: number) => {
      for (const [body, e] of emoting) {
        const t = (now - e.at) / 1000, length = emoteLength(e.emote), { x, y, z } = body.root.position;
        // Walking off ends it, and so does leaving.
        if (!bodies.has(body) || !body.root.visible || Math.hypot(x - e.x, z - e.z) > (e.emote.id === "flip" ? 9 : 0.12) || (!e.emote.loop && t > length)) { if (bodies.has(body)) stopEmote(body); else emoting.delete(body); continue; }
        const beats = e.emote.fx;
        while (beats.length && (e.emote.loop || e.fired < beats.length)) {
          const [when, kind, height] = beats[e.fired % beats.length];
          if (t < when + Math.floor(e.fired / beats.length) * length) break;
          e.fired++;
          if (!reduce || kind !== "rays") emoteFx.play(kind, x, y, z, height);
        }
      }
      emoteFx.update(dt, camera);
    };
    /** Springy hops for anyone; landing kicks up a puff of dust. */
    const updateHop = (body: Body, dt: number) => {
      const h = body.hop;
      if (!h) return 0;
      h.v -= 17.6 * dt; h.y += h.v * dt;
      if (h.y > 0 || h.v > 0) return Math.max(0, h.y);
      body.hop = null;
      if (!reduce) { emoteFx.play("dust", body.root.position.x, body.root.position.y, body.root.position.z, 0.1); if (h.flipped) emoteFx.play("ring", body.root.position.x, body.root.position.y, body.root.position.z, 0.05); }
      return 0;
    };
    const didMove = (id: string) => window.dispatchEvent(new CustomEvent("illumed:did", { detail: { id } }));
    if (process.env.NODE_ENV === "development") Object.assign(debugGraphics, { me, bend: BEND, focus: FOCUS, fx: emoteFx, emote: startEmote, spawn: (look: Partial<Avatar>, x: number, z: number, turn: number, clip: string) => {
      const extra = makeBody({ ...(JSON.parse(avatarRef.current) as Avatar), ...look }, null);
      extra.root.position.set(x, 0, z); extra.root.rotation.y = turn; scene.add(extra.root);
      const wait = setInterval(() => { if (extra.char) { clearInterval(wait); if (!startEmote(extra, clip)) extra.char.play(clip); } }, 50);
      return extra;
    }, mouth: async (look: Partial<Avatar>, mouth: string) => { const c = await buildCharacter({ ...(JSON.parse(avatarRef.current) as Avatar), ...look, mouth } as Avatar, 1.22, null, { scene: "world" }); return (c.object.getObjectByName("person") as THREE.SkinnedMesh).geometry; }, bodies, emergency: async (kind: "police" | "ambulance") => { const rig = await createEmergencyVehicle(kind, load, bendAll); scene.add(rig.root); return rig; },
      car: async (kind: string) => { const group = new THREE.Group(); await placeRealisticCar(group, kind, load, bendAll); scene.add(group); return group; } });
    redress.current = (a) => { void me.wear(a).then((worn) => { if (worn && !reduce) { const { x, y, z } = me.root.position; emoteFx.play("sparkle", x, y, z, 1.1); emoteFx.play("sparkle", x, y, z, 0.5); emoteFx.play("ring", x, y, z, 0.05); } }).catch(() => {}); };
    // Keep your character recognisable in crowds and behind tall buildings.
    const playerRing = new THREE.Mesh(new THREE.RingGeometry(0.39, 0.48, 36), new THREE.MeshBasicMaterial({ color: "#62e5ff", transparent: true, opacity: 0.88, depthWrite: false }));
    playerRing.rotation.x = -Math.PI / 2;
    playerRing.renderOrder = 1000;
    const playerLabel = makeNameplate(username, affiliation, true);
    el.appendChild(playerLabel);
    scene.add(playerRing);
    scene.add(me.root);
    // A soft fill light that travels with you, so your own character always reads clearly
    // against the street (stronger after dark).
    const headPoint = new THREE.Vector3();
    const playerGlow = new THREE.PointLight("#fff2de", 0, 3.4, 1.6);
    playerGlow.position.set(0.25, 1.9, 1.1);
    // Every real light is paid for by every pixel: only the high tier keeps this one.
    if (graphics === "high") me.root.add(playerGlow);
    const pizzaParcel = new THREE.Group();
    box(pizzaParcel, "#f1dcc0", -0.32, 0.8, 0.28, 0.32, 0.92, 0.92);
    box(pizzaParcel, "#cb4c36", -0.33, 0.92, 0.27, 0.33, 0.95, 0.93);
    const pizzaStamp = sign("PIZZA", {bg:"#cb4c36",fg:"#fff8e7",w:0.48,h:0.14});
    pizzaStamp.position.set(0, 0.85, 0.94); pizzaParcel.add(pizzaStamp);
    me.root.add(pizzaParcel); pizzaParcel.visible = false;
    const deliveryCustomer = makeBody(npcLook(33), null, true);
    const deliverySign = sign("Pizza delivery", {bg:"#fff4dc",fg:"#315446",w:2.4,h:0.35});
    deliverySign.position.set(0,2.6,0); deliveryCustomer.root.add(deliverySign);
    deliveryCustomer.root.visible = false; scene.add(deliveryCustomer.root);
    const pickupStack = new THREE.Group();
    for(let i=0;i<4;i++) {
      box(pickupStack,"#f1dcc0",-.42,.2+i*.14,-.4,.42,.31+i*.14,.4);
      box(pickupStack,"#cb4c36",-.43,.31+i*.14,-.41,.43,.34+i*.14,.41);
    }
    const pickupLabel=sign("COLLECT PIZZAS",{bg:"#cb4c36",fg:"#fff8e7",w:2.4,h:.35});
    pickupLabel.position.set(0,1.5,0);pickupStack.add(pickupLabel);pickupStack.visible=false;scene.add(pickupStack);
    const ventureCharacters=(map.characters??[]).map((person,i)=>{
      const body=makeBody({...npcLook(70+i),top:i===0?"top-apron":i===1?"top-polo":"top-hoodie"},null,true);
      body.root.position.set(person.x+.5,.12,person.y+.5);
      const label=sign(person.name,{bg:map.accent,fg:"#fff8e7",w:2.6,h:.35});
      label.position.set(0,2.55,0);body.root.add(label);
      scene.add(body.root);
      return {person,body};
    });
    // People who work here: the judge in court, guards in prison, a doctor at the hospital.
    const staff: [Avatar, number, number, number][] =
      map.kind === "court"
        ? []
        : map.kind === "prison"
          ? [
              [look({ top: "top-suit", topColor: "topcol-navy", bottom: "bottom-smart", bottomColor: "botcol-navy", hat: "hat-cap", hair: "hair-buzz", skin: "skin-6" }), 8, 9.4, 0.3],
              [look({ top: "top-suit", topColor: "topcol-navy", bottom: "bottom-smart", bottomColor: "botcol-navy", hat: "hat-cap", hair: "hair-bob", skin: "skin-2" }), 16, 9.4, -0.3],
            ]
          : map.kind === "hospital"
            ? [[look({ top: "top-labcoat", hair: "hair-ponytail", skin: "skin-5" }), 13, 10.6, 0]]
            : [];
    for (const [a, x, z, ry] of staff) {
      const b = makeBody(a);
      b.root.position.set(x, 0, z);
      b.root.rotation.y = ry;
      scene.add(b.root);
    }
    // Your car (when driving): a Kenney model swapped in for your character.
    const carHolder = new THREE.Group();
    scene.add(carHolder);
    const cabinVisual = new THREE.Group();
    const cabinDoors: THREE.Mesh[] = [];
    const shaftLights: THREE.Mesh[] = [];
    if (map.id.startsWith("lift-cabin")) {
      scene.add(cabinVisual);
      box(cabinVisual,"#323844",2,.01,1,7,.12,5);
      box(cabinVisual,"#b6a181",2,.12,1,7,.18,5);
      box(cabinVisual,"#c5ccd1",1.8,.1,1,2,2.6,5);
      box(cabinVisual,"#c5ccd1",7,.1,1,7.2,2.6,5);
      box(cabinVisual,"#878f9a",2,.1,.9,7,2.6,1.1);
      for (const x of [3,4.5]) cabinDoors.push(box(cabinVisual,"#aab5c0",x,.1,4.95,x+1.5,2.5,5.08));
      for (let i=0;i<6;i++) shaftLights.push(box(cabinVisual,"#ffe3a0",7.21,i*.6,2,7.25,i*.6+.1,4));
    }

    // Collision graphics for anything that hits something.
    const impacts = impactEffects(scene);
    const onImpact = (e: Event) => { const d = (e as CustomEvent<{ x: number; y: number; strength?: number; soft?: boolean }>).detail; if (d && Number.isFinite(d.x) && Number.isFinite(d.y)) impacts.spawn(d.x, d.y, d.strength ?? 0.6, !!d.soft); };
    window.addEventListener("illumed:impact", onImpact);
    // Look around in the behind and first-person views: click to grab the mouse (Esc lets go),
    // or drag with a finger on touch screens.
    const canvasEl = renderer.domElement;
    const looking = () => (viewRef.current === "behind" || viewRef.current === "first") && !overview;
    const turnBy = (mx: number, my: number) => {
      CAMERA_VIEW.yaw -= mx * 0.0026;
      CAMERA_VIEW.pitch = Math.max(-1.1, Math.min(0.85, CAMERA_VIEW.pitch - my * 0.0022));
    };
    let dragId: number | null = null, dragX = 0, dragY = 0;
    const onLookDown = (e: PointerEvent) => {
      if (!looking() || e.target !== canvasEl) return;
      if (e.pointerType === "mouse") { if (e.button === 0 && document.pointerLockElement !== canvasEl) void Promise.resolve(canvasEl.requestPointerLock?.()).catch(() => {}); return; }
      dragId = e.pointerId; dragX = e.clientX; dragY = e.clientY;
    };
    const onLookMove = (e: PointerEvent) => {
      if (!looking()) return;
      if (document.pointerLockElement === canvasEl) { turnBy(e.movementX, e.movementY); return; }
      if (dragId === e.pointerId) { turnBy((e.clientX - dragX) * 1.6, (e.clientY - dragY) * 1.6); dragX = e.clientX; dragY = e.clientY; }
    };
    const onLookUp = (e: PointerEvent) => { if (dragId === e.pointerId) dragId = null; };
    window.addEventListener("pointerdown", onLookDown);
    window.addEventListener("pointermove", onLookMove);
    window.addEventListener("pointerup", onLookUp);
    window.addEventListener("pointercancel", onLookUp);
    let carLoaded: string | null = null;
    let busSeated = false;
    let rideBike: THREE.Group | null = null;

    const others = new Map<string, Body & { x: number; z: number; lookKey: string; emoteAt?: number; label: HTMLDivElement; avatarRef: Avatar; badgeRef: string | null; affiliationRef: Mover3D["affiliation"] }>();
    const homeScreens: THREE.Mesh[] = [];
    world.traverse(object => { if (object.userData.homeScreen) homeScreens.push(object as THREE.Mesh); });
    const homeProps = new THREE.Group();
    scene.add(homeProps);
    const held = box(homeProps, "#e2c598", -0.12, 0.75, 0.3, 0.12, 0.86, 0.54);
    const droplets = Array.from({ length: 12 }, () => {
      const drop = new THREE.Mesh(new THREE.SphereGeometry(0.035, 5, 4), mat("#93d1e0"));
      homeProps.add(drop); return drop;
    });
    homeProps.visible = false;
    const otherCars = new Map<string, { model: string; root: THREE.Group }>();

    // Traffic: buses and Kenney cars driving the road loops on the left.
    const L = london ? buildLondon() : ukScene;
    const traffic: { obj: THREE.Group; route: number; at: number; distance: number; speed: number; velocity?: number; commuter?: { body: Body; offset: number } }[] = [];
    if (L) {
      const regionalCount=ukTrafficCount(map.id);
      // London: buses on every loop, black cabs, and plenty of working vans and pickups.
      const kinds = london ? LONDON_TRAFFIC.slice(0, budget.residents >= 40 ? LONDON_TRAFFIC.length : 9) : Array.from({length:regionalCount},(_,i)=>["sedan","suv","taxi","sports","hatchback"][i%5]);
      kinds.forEach((k, i) => {
        const route = i % (ukScene ? ((map.id==="m25"||map.id.startsWith("road-"))?L.routes.length:L.routes.length*2) : 3);
        const g = new THREE.Group();
        if (k === "bus") {
          const code = BUS_ROUTE_CODES[route], signs = busModel(code, false);
          g.userData.label = code;
          void streetVehicle(`bus:${code}`, CITY, FLAT_DEPTH, async () => { const root = busModel(code, false); await root.userData.ready; const holder = new THREE.Group(); holder.add(root); return { root: holder, done: () => disposeVehicle(holder) }; }).then((mesh) => {
            // The destination blinds stay real boards on the folded body.
            for (const o of [...signs.children]) if (!o.userData.sign) o.removeFromParent();
            signs.userData.vehicleRemoved = true;
            g.add(mesh, signs);
          }).catch(() => {});
        } else void streetCar(k).then((mesh) => { g.add(mesh); }).catch(() => {});
        scene.add(g);
        traffic.push({ obj: g, route, at: ukScene ? Math.floor(i/((map.id==="m25"||map.id.startsWith("road-"))?L.routes.length:2))/(kinds.length/((map.id==="m25"||map.id.startsWith("road-"))?L.routes.length:2)) : (Math.floor(i / 3) / Math.ceil(kinds.length / 3) + route * 0.11) % 1, distance: 0, speed: ukScene ? ((map.id==="m25"||map.id.startsWith("road-"))||map.id.startsWith("road-")?15+(i%5)*1.5:map.id==="rotherhithe"?5:3.6) : [2.6, 2.8, 2.5][route] });
      });
      for (const coach of london ? COACHES.slice(0, 1) : []) {
        // One touring coach on the ring.
        const obj=coachModel(coach.id);bendAll(obj);
        // Fold the bodywork; the livery logos keep their own pictures.
        const logos=obj.children.filter(o=>((o as THREE.Mesh).material as THREE.MeshBasicMaterial)?.map);logos.forEach(o=>o.removeFromParent());foldProp(obj);if(logos.length)obj.add(...logos);scene.add(obj);
        traffic.push({obj,route:coach.route,at:coach.at,distance:0,speed:2.4});
      }
    }
    const regionalRoutes=ukScene ? ukTrafficRoutes(map.id,ukScene.routes) : L?.routes;
    const paths = regionalRoutes ? regionalRoutes.map(route => { const first = route[0], last = route[route.length - 1]; return first[0] === last[0] && first[1] === last[1] ? route : [...route, first]; }) : [];
    const lengths = paths.map((pts) => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0));
    const pointAt = (pi: number, dist: number) => {
      const pts = paths[pi];
      let t = ((dist % lengths[pi]) + lengths[pi]) % lengths[pi];
      for (let i = 1; i < pts.length; i++) {
        const seg = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
        if (t <= seg) {
          const k = seg ? t / seg : 0;
          return { x: pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, z: pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k, dx: pts[i][0] - pts[i - 1][0], dz: pts[i][1] - pts[i - 1][1] };
        }
        t -= seg;
      }
      return { x: pts[0][0], z: pts[0][1], dx: 1, dz: 0 };
    };

    // Local ambient residents: not connected players. Keep the city lively, not crowded.
    // Interiors are small: a handful of residents reads as busy; dozens cost
    // hundreds of draw calls and crowd the player out of the room.
    const residentLimit = ukAmbientPeople(map.id, map.kind === "home" ? 0 : map.kind === "station" || map.id === "study-lobby" ? Math.max(budget.residents, 12) : budget.residents);
    const npcs = residentPaths(map, residentLimit).filter(path=>map.kind !== "prison" || path.x0<25&&path.x1<25).map((path, i) => {
      const body = makeBody(map.kind === "prison" ? {...npcLook(i),...PRISON_LOOK} : {...npcLook(i),held:i%5===0?"held-phone":i%5===1?"held-book":"held-none"}, null, true);
      const speech = speechMark(); body.root.add(speech);
      const initial=residentPose(path,window.matchMedia("(prefers-reduced-motion: reduce)").matches?0:residentMotionSeconds(i,Date.now()),i*3.71);body.root.position.set(initial.x,0,initial.z);
      scene.add(body.root);
      return {
        body,
        activity: "walk",
        activityPoint: new THREE.Vector3(),
        speech,
        identity: residentIdentity(map.id, path),
        path,
        offset: i * 3.71,
        knockedUntil: 0,
        defendUntil: 0,
        strikeAt: 0,
        greetUntil: 0,
        nextGreeting: 10_000 + ((i * 7919) % 24_000),
        greetingPoint: new THREE.Vector3(),
        greeting: false,
        talkUntil: 0,
        nextConversation: 8_000 + ((i * 6073) % 18_000),
        talkPoint: new THREE.Vector3(),
        talkTarget: new THREE.Vector3(),
        talkingAnimation: false,
      };
    });
    const officeWorkers: Body[] = [];
    if (map.kind === "office") {
      for (let y = 1; y < map.rows - 1 && officeWorkers.length < budget.workers; y++) for (let x = 1; x < map.cols - 1 && officeWorkers.length < budget.workers; x++) {
        if (map.tiles[y]?.[x] !== "c" || !"dkt".includes(map.tiles[y - 1]?.[x] ?? "")) continue;
        const body = makeBody({...npcLook(130 + officeWorkers.length), top:"top-suit", held:"held-none"}, null, true);
        body.root.position.set(x + .5, 0.1, y + .5); body.root.rotation.y = Math.PI;
        scene.add(body.root); officeWorkers.push(body);
      }
    }
    // Office workers alternate desktops and laptops.
    officeWorkers.forEach((body, i) => { if (i % 3 === 1) { body.root.userData.work = "laptop"; const lap = new THREE.Group(); box(lap, "#3b4250", -0.22, 0.86, 0.12, 0.22, 0.89, 0.42); const scr = box(lap, "#9fd3ff", -0.22, 0.89, 0.4, 0.22, 1.16, 0.43); scr.material = (scr.material as THREE.MeshStandardMaterial).clone(); (scr.material as THREE.MeshStandardMaterial).emissive?.set("#4a90d9"); body.root.add(lap); } });
    // The people who keep the place running: nurses, chefs, cleaners, road crews (core/workforce).
    const workforce = workforceFor(map, london ? buildLondon().things : ukScene?.things ?? []).slice(0, indoors ? 16 : 26);
    const own = <T extends THREE.Mesh>(m: T) => { m.material = (m.material as THREE.MeshStandardMaterial).clone(); return m; };
    const workers = workforce.map((spot, i) => {
      const body = makeBody({ ...npcLook(150 + i), top: ROLE_TOP[spot.role], topColor: "topcol-auto", hat: spot.role === "roadworker" || spot.role === "marshal" ? "hat-cap" : "hat-none", held: "held-none" }, null, true);
      body.root.position.set(spot.x, spot.seatY ?? 0, spot.z);
      body.root.rotation.y = spot.heading;
      if (spot.activity === "lie") { body.root.rotation.set(-Math.PI / 2, 0, 0); body.root.position.z += 0.5; }
      scene.add(body.root);
      const props = new THREE.Group();
      world.add(props);
      const x = spot.x, z = spot.z;
      if (spot.prop === "laptop" || spot.prop === "plate") {
        const dz = Math.cos(spot.heading) * 0.35, dx = Math.sin(spot.heading) * 0.35;
        if (spot.prop === "laptop") { box(props, "#3b4250", x + dx - 0.2, 0.86, z + dz - 0.14, x + dx + 0.2, 0.89, z + dz + 0.14); box(props, "#9fd3ff", x + dx - 0.2, 0.89, z + dz + 0.12, x + dx + 0.2, 1.12, z + dz + 0.15); }
        else { cyl(props, "#f4f1ea", x + dx, z + dz, 0.84, 0.87, 0.2, 10); cyl(props, "#d9822b", x + dx, z + dz, 0.87, 0.93, 0.12, 8); }
      } else if (spot.prop === "grill") {
        box(props, "#c8452f", x - 0.75, 0.05, z + 0.25, x + 0.75, 0.92, z + 0.95);
        box(props, "#2b2b30", x - 0.65, 0.92, z + 0.3, x + 0.65, 0.98, z + 0.9);
        const glow = own(box(props, "#ff9a3c", x - 0.5, 0.98, z + 0.4, x + 0.5, 1.0, z + 0.8));
        (glow.material as THREE.MeshStandardMaterial).emissive?.set("#ff7a1a");
        cyl(props, "#5d6670", x + 0.7, z + 0.6, 0.9, 2.3, 0.04, 6);
        cyl(props, "#f2d36b", x + 0.7, z + 0.6, 2.2, 2.65, 0.02, 8, 1.05);
        const lbl = sign("Street food", { bg: "#c8452f", fg: "#ffffff", w: 1.4, h: 0.28 });
        lbl.position.set(x, 0.6, z + 0.96); props.add(lbl);
        for (let k = 0; k < 3; k++) { const steam = own(cyl(props, "#ffffff", x - 0.3 + k * 0.3, z + 0.6, 1.15, 1.3, 0.06, 6)); steam.userData.steam = k; (steam.material as THREE.Material).transparent = true; }
      } else if (spot.prop === "cones") {
        for (const [ox, oz] of [[-1.6, -0.2], [-0.4, 0.75], [1.2, 0.75], [2.4, -0.2]]) { cyl(props, "#ff6a13", x + ox, z + oz, 0, 0.55, 0.02, 8, 0.16); cyl(props, "#ffffff", x + ox, z + oz, 0.28, 0.36, 0.1, 8, 0.12); }
        box(props, "#f7c948", x - 1.4, 0.35, z + 0.85, x + 2.2, 0.45, z + 0.9);
        box(props, "#4a4f57", x - 0.4, 0.0, z - 0.35, x + 0.6, 0.06, z + 0.35);
      } else if (spot.prop === "van") {
        box(props, "#f1f2ee", x - 3.6, 0.15, z - 0.55, x - 1.2, 1.55, z + 0.55);
        box(props, "#ff7a1a", x - 3.6, 0.7, z - 0.56, x - 1.2, 0.85, z + 0.56);
        box(props, "#9fc7e6", x - 1.25, 0.85, z - 0.45, x - 1.15, 1.35, z + 0.45);
        for (const wx of [x - 3.1, x - 1.7]) for (const wz of [z - 0.55, z + 0.55]) cyl(props, "#1e1f24", wx, wz, 0, 0.36, 0.18, 10);
        const beacon = own(box(props, "#ffb21a", x - 2.5, 1.55, z - 0.12, x - 2.2, 1.7, z + 0.12));
        (beacon.material as THREE.MeshStandardMaterial).emissive?.set("#ff9a00");
      }
      if (spot.prop === "broom") { const broom = new THREE.Group(); box(broom, "#8b6a43", -0.03, 0.1, 0.3, 0.03, 1.2, 0.36); box(broom, "#d8c27a", -0.2, 0.02, 0.32, 0.2, 0.14, 0.48); body.root.add(broom); }
      bendAll(props);
      return { spot, body, props, t: (i * 0.37) % 1 };
    });
    const crossingNpcs = london ? crossingPedestrianPoses(Date.now()).map((pose, i) => {
      const body = makeBody(npcLook(90 + i), null, true); scene.add(body.root);
      return { id: pose.id, body };
    }) : [];
    // The first riders are at work: pizza delivery riders with a hot box, then parcel couriers.
    const RIDER_JOBS = [
      { look: ROLE_UNIFORMS["pizza-chef"], bike: "#d6452a", box: "#d6452a", stripe: "#ffffff" },
      { look: ROLE_UNIFORMS["delivery-driver"], bike: "#2b5fd9", box: "#b98b55", stripe: "#e0c08c" },
      { look: ROLE_UNIFORMS["pizza-chef"], bike: "#d6452a", box: "#d6452a", stripe: "#ffffff" },
      { look: ROLE_UNIFORMS["delivery-driver"], bike: "#2b5fd9", box: "#b98b55", stripe: "#e0c08c" },
    ];
    const cyclists = london ? Array.from({ length: Math.max(budget.cyclists, 4) }, (_, i) => {
      const job = RIDER_JOBS[i];
      const body = makeBody(job ? { ...npcLook(i + 30), ...(job.look as Partial<Avatar>), hat: "hat-cap" } : npcLook(i + 30), null, true);
      const bike = lymeBike(job?.bike ?? ["#4cd137", "#2b5fd9", "#a65cdb", "#ed8b3b"][i % 4]);
      if (job) {
        // A delivery box on the rear rack.
        const box = new THREE.Mesh(BOX, mat(job.box)); box.scale.set(0.38, 0.32, 0.4); box.position.set(-0.5, 0.78, 0); box.castShadow = true; bike.add(box);
        const band = new THREE.Mesh(BOX, mat(job.stripe)); band.scale.set(0.39, 0.06, 0.41); band.position.set(-0.5, 0.8, 0); bike.add(band);
        const rack = new THREE.Mesh(BOX, mat("#2b2b2e")); rack.scale.set(0.42, 0.03, 0.3); rack.position.set(-0.5, 0.61, 0); bike.add(rack);
      }
      foldProp(bike);
      scene.add(body.root, bike);
      return { body, bike, route: i % paths.length, at: i * 0.217, distance: 0, moving: false };
    }) : [];
    // People working outside their workplaces, each with the tool of the job.
    const crewProp = (pose: string, role: string) => {
      const g = new THREE.Group();
      if (pose === "sweep") {
        const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.1, 6), mat("#8a5a3a")); handle.position.set(0.22, 0.55, 0.32); handle.rotation.x = 0.5; g.add(handle);
        const head = new THREE.Mesh(BOX, mat(role === "gardener" ? "#2e7d32" : "#f2c14e")); head.scale.set(0.34, 0.08, 0.1); head.position.set(0.22, 0.06, 0.58); g.add(head);
      } else if (pose === "carry") {
        const box = new THREE.Mesh(BOX, mat(role === "builder" ? "#c0603a" : role === "firefighter" ? "#c8322d" : "#b98b55")); box.scale.set(0.42, 0.32, 0.32); box.position.set(0, 0.78, 0.34); g.add(box);
      } else if (pose === "clipboard") {
        const board = new THREE.Mesh(BOX, mat("#f4efe6")); board.scale.set(0.22, 0.28, 0.03); board.position.set(0.12, 0.92, 0.3); board.rotation.x = -0.5; g.add(board);
      } else if (pose === "serve") {
        const stall = new THREE.Mesh(BOX, mat(role === "fisher" ? "#2b5fd9" : "#d6452a")); stall.scale.set(1.2, 0.8, 0.5); stall.position.set(0, 0.4, 0.7); g.add(stall);
        const top = new THREE.Mesh(BOX, mat("#f4efe6")); top.scale.set(1.25, 0.05, 0.55); top.position.set(0, 0.82, 0.7); g.add(top);
      }
      return g.children.length ? foldProp(g) : g;
    };
    const cityCrew: { spot: CityWorker & { y?: number }; body: Body; phase: number; working: string }[] = london && !ukScene ? cityWorkers(map, budget.residents >= 40 ? 24 : 12).map((spot, i) => {
      const body = makeBody({ ...npcLook(120 + i), ...(ROLE_UNIFORMS[spot.role] as Partial<Avatar> | undefined) }, null, true);
      body.root.add(crewProp(spot.pose, spot.role));
      body.root.position.set(spot.x, 0, spot.z);
      body.root.rotation.y = spot.facing;
      scene.add(body.root);
      return { spot, body, phase: (i * 2.3) % 9, working: "" };
    }) : [];
    // Street works: building sites with scaffolding and builders up on the boards, and delivery
    // vans at the kerb with drivers carrying parcels to the door (core/street-works).
    const works = london && !ukScene ? streetWorks(map, buildLondon().things, budget.residents >= 40 ? { sites: 4, deliveries: 5 } : { sites: 2, deliveries: 3 }) : [];
    const worksProps = new THREE.Group();
    for (const work of works) {
      if (work.kind === "scaffold") {
        const top = SCAFFOLD_LEVELS[SCAFFOLD_LEVELS.length - 1] + 1;
        const zIn = work.front + 0.04, zOut = work.front + 0.58;
        for (let x = work.x0; x <= work.x1 + 0.01; x += Math.max(0.8, (work.x1 - work.x0) / Math.ceil((work.x1 - work.x0) / 1.1))) {
          for (const z of [zIn, zOut]) cyl(worksProps, "#9aa3ad", x, z, 0, top, 0.035, 6);
        }
        for (const level of SCAFFOLD_LEVELS) {
          // Boards, a guard rail and a toe board on the outside of each lift.
          box(worksProps, "#c99a5b", work.x0 - 0.05, level - 0.05, zIn - 0.02, work.x1 + 0.05, level, zOut + 0.02);
          box(worksProps, "#d8dde2", work.x0, level + 0.88, zOut - 0.02, work.x1, level + 0.92, zOut + 0.02);
          box(worksProps, "#f2c14e", work.x0, level, zOut - 0.03, work.x1, level + 0.12, zOut);
        }
        // Debris netting on the top lift, and the builder's board.
        const net = box(worksProps, "#2f9e5b", work.x0, SCAFFOLD_LEVELS[2] + 0.12, zOut + 0.01, work.x1, top - 0.05, zOut + 0.02);
        net.material = (net.material as THREE.MeshStandardMaterial).clone();
        Object.assign(net.material, { transparent: true, opacity: 0.55 });
        const board = sign("Construction Site", { bg: "#f2c14e", fg: "#1d1640", w: Math.min(2.4, work.x1 - work.x0), h: 0.36 });
        board.position.set((work.x0 + work.x1) / 2, SCAFFOLD_LEVELS[0] + 0.5, zOut + 0.04); worksProps.add(board);
        // Cones round the back of the pickup.
        if (work.vehicle) for (const dx of [-2.3, 2.3]) { cyl(worksProps, "#ff6a13", work.vehicle.x + dx, work.vehicle.z, 0, 0.5, 0.02, 8, 0.15); cyl(worksProps, "#ffffff", work.vehicle.x + dx, work.vehicle.z, 0.24, 0.32, 0.11, 8, 0.12); }
      }
      if (work.vehicle) {
        const v = work.vehicle, g = new THREE.Group();
        g.position.set(v.x, 0, v.z); g.rotation.y = v.heading;
        jobs.push(streetCar(v.kind).then((mesh) => { g.add(mesh); }).catch(() => {}));
        worksProps.add(g);
      }
    }
    bendAll(worksProps);
    world.add(worksProps);
    const streetCrew = works.flatMap((work) => work.workers).map((w, i) => {
      const body = makeBody({ ...npcLook(500 + i), ...(ROLE_UNIFORMS[w.role] as Partial<Avatar> | undefined) }, null, true);
      body.root.add(crewProp(w.pose, w.role));
      body.root.position.set(w.x, w.y, w.z);
      body.root.rotation.y = w.facing;
      scene.add(body.root);
      return { spot: { ...w, pose: w.pose as CityWorker["pose"] }, body, phase: (i * 3.1) % 11, working: "" };
    });
    cityCrew.push(...streetCrew);
    const updateCrew = (secs: number) => {
      for (const c of cityCrew) {
        const { spot, body } = c;
        let x = spot.x, z = spot.z, heading = spot.facing, walking = false;
        if (spot.beat) {
          const walk = Math.hypot(spot.beat.x - spot.x, spot.beat.z - spot.z) / 0.8, work = 4;
          const cycle = 2 * (walk + work), t = (secs + c.phase) % cycle;
          const leg = (k: number, from: { x: number; z: number }, to: { x: number; z: number }) => {
            x = from.x + (to.x - from.x) * k; z = from.z + (to.z - from.z) * k;
            heading = Math.atan2(to.x - from.x, to.z - from.z); walking = true;
          };
          if (t < work) { x = spot.x; z = spot.z; }
          else if (t < work + walk) leg((t - work) / walk, spot, spot.beat);
          else if (t < 2 * work + walk) { x = spot.beat.x; z = spot.beat.z; }
          else leg((t - 2 * work - walk) / walk, spot.beat, spot);
        }
        body.root.position.set(x, spot.y ?? 0, z);
        body.root.rotation.y = heading;
        // Carriers keep the parcel while walking; everyone else downs tools to walk.
        const want = walking ? (spot.pose === "carry" ? "carry-walk" : "walk") : spot.pose;
        if (c.working !== want && body.char) {
          c.working = want;
          body.walking = walking;
          body.char.play(want);
          const charObject = body.char.object;
          const prop = body.root.children.find((o) => o.type === "Group" && o !== charObject);
          if (prop) prop.visible = !walking || spot.pose === "carry";
        }
      }
    };
    // Street disagreements: two residents fall out, a community officer calms it down, they
    // shake hands and go. Everyone sees the same one (it runs off the real clock). You can step in.
    const disputeSpotList = london && !ukScene ? disputeSpots(map) : [];
    const disputeCast = disputeSpotList.length ? (["a", "b", "officer"] as const).map((who, i) => {
      const look = who === "officer"
        ? { ...npcLook(400), ...(ROLE_UNIFORMS.police as Partial<Avatar> | undefined), hat: "hat-cap" }
        : npcLook(410 + i * 7);
      const body = makeBody(look as Avatar, null, true);
      body.root.visible = false;
      scene.add(body.root);
      return { who, body, pose: "", say: "", bubble: null as THREE.Mesh | null };
    }) : [];
    let disputeHelped = -1, disputeHelpAt = 0, disputeNear = "";
    const onDisputeHelp = (e: Event) => {
      const d = (e as CustomEvent<{ index: number }>).detail;
      if (d && d.index >= 0) { disputeHelped = d.index; disputeHelpAt = performance.now() / 1000; }
    };
    window.addEventListener("illumed:dispute-help", onDisputeHelp);
    const updateDisputes = () => {
      if (!disputeCast.length) return;
      const now = Date.now() / 1000;
      const on = disputeAt(now, disputeSpotList);
      let t = on.t;
      const helped = disputeHelped === on.index;
      // Calmed down by you: skip straight to the officer arriving to thank you.
      if (helped) t = Math.max(t, DISPUTE_T.mediate - 1 + (performance.now() / 1000 - disputeHelpAt));
      const frame = disputeFrame(t, on.spot, on.dispute, helped);
      for (const c of disputeCast) {
        const f = frame[c.who];
        const { body } = c;
        body.root.visible = f.visible;
        if (!f.visible) continue;
        body.root.position.set(f.x, 0, f.z);
        body.root.rotation.y = f.heading;
        const want = f.walking ? "walk" : f.pose;
        if (c.pose !== want && body.char) { c.pose = want; body.walking = f.walking; body.char.play(want); }
        if (c.say !== f.say) {
          if (c.bubble) { c.bubble.removeFromParent(); const m = c.bubble.material as THREE.MeshBasicMaterial; m.map?.dispose(); m.dispose(); c.bubble.geometry.dispose(); c.bubble = null; }
          c.say = f.say;
          if (f.say) {
            const label = f.say.length > 52 ? `${f.say.slice(0, 50)}…` : f.say;
            c.bubble = sign(label, { bg: frame.phase === "argue" ? "#ffe1dc" : c.who === "officer" ? "#e3ecff" : "#dff5e3", fg: "#13203a", w: Math.min(4.6, 0.6 + label.length * 0.085), h: 0.42 });
            c.bubble.position.set(0, 2.25, 0);
            // Always readable, even with a shop sign or tree in the way.
            (c.bubble.material as THREE.MeshBasicMaterial).depthTest = false;
            c.bubble.renderOrder = 999;
            body.root.add(c.bubble);
          }
        }
        c.bubble?.lookAt(camera.position);
      }
      // Tell the HUD when you're close enough to step in while it's still heated.
      const close = frame.phase === "argue" && !helped && Math.hypot(me.root.position.x - on.spot.x, me.root.position.z - on.spot.z) < 3.5;
      const key = close ? `${on.index}` : "";
      if (key !== disputeNear) {
        disputeNear = key;
        window.dispatchEvent(new CustomEvent("illumed:dispute", { detail: close ? { index: on.index, id: on.dispute.id } : null }));
      }
    };
    // Passengers riding the train: seated on the benches, standing by the poles, and a few
    // walking up and down the carriages. They ride inside the train, so they move with it.
    const trainGroup = spinners.find((o) => o.userData.train);
    const STOPS = ["Westminster", "Bank", "Waterloo", "London Bridge", "Canary Wharf", "Brixton", "Tower Hill", "Oxford Circus", "Study Quarter"];
    const passengers = trainGroup ? Array.from({ length: budget.residents >= 40 ? 12 : 7 }, (_, i) => {
      const car = i % 4, x0 = car * 6.2, kind = i % 4 === 3 ? "walk" : i % 4 === 2 ? "stand" : "sit";
      const bench = i % 8 < 4 ? [x0 + 0.6, x0 + 2.0] : [x0 + 4.0, x0 + 5.4];
      const x = kind === "sit" ? bench[0] + ((i * 0.37) % 1) * (bench[1] - bench[0]) : x0 + 2.75 + (i % 3) * 0.25;
      const z = kind === "sit" ? 0.92 : kind === "stand" ? -0.05 : 0.15;
      const body = makeBody({ ...npcLook(200 + i), held: kind === "sit" && i % 3 === 0 ? "held-phone" : "held-none" }, null, true);
      body.aboard = true;
      body.root.position.set(x, 0.04, z);
      body.root.rotation.y = kind === "sit" ? Math.PI : i % 2 ? Math.PI / 2 : -Math.PI / 2;
      trainGroup.add(body.root);
      const pose = kind === "sit" ? (i % 3 === 0 ? "phone" : i % 3 === 1 ? "sit-read" : "sit") : kind === "stand" ? "idle" : "walk";
      return { body, kind, pose, x0, x, z, phase: i * 1.7, id: `revision-line:resident:p${i}`, name: crowdName(200 + i), heading: STOPS.filter((st) => !map.name.startsWith(st))[(i * 5) % (STOPS.length - 1)], played: "" };
    }) : [];
    const updatePassengers = (dt: number, secs: number) => {
      if (!trainGroup?.visible) return;
      for (const p of passengers) {
        const r = p.body.root;
        if (p.kind === "walk" && !reduce) {
          // Up and down the aisle of their carriage.
          const span = 4.6, t = ((secs * 0.55 + p.phase) % (2 * span));
          const forward = t < span;
          r.position.x = p.x0 + 0.7 + (forward ? t : 2 * span - t);
          r.rotation.y = forward ? Math.PI / 2 : -Math.PI / 2;
        }
        // Like the train itself, passengers only show inside the station unless you're aboard.
        const wx = trainGroup.position.x + r.position.x;
        r.visible = RIDE.active || (wx > 1.6 && wx < map.cols - 1.6);
        if (p.body.char && p.played !== p.pose) { p.played = p.pose; p.body.char.play(p.pose); }
        p.body.char?.update(dt, reduce);
      }
    };
    if (london) for (let i = 0; i < 2; i++) {
      const obj = new THREE.Group();
      void streetCar(["sedan", "suv", "taxi"][i]).then((mesh) => { obj.add(mesh); }).catch(() => {});
      const body = makeBody(npcLook(40 + i), null, true);
      scene.add(obj, body.root);
      traffic.push({ obj, route: i, at: 0.12 + i * 0.19, distance: 0, speed: 2.1, commuter: { body, offset: i * 13 } });
    }

    const trafficPose = (v: typeof traffic[number]) => {
      const q = pointAt(v.route, v.distance), length = Math.hypot(q.dx, q.dz) || 1;
      return { ...q, x: q.x + q.dz / length * (ukScene?ukTrafficOffset(map.id):ROAD_LANE_OFFSET), z: q.z - q.dx / length * (ukScene?ukTrafficOffset(map.id):ROAD_LANE_OFFSET) };
    };
    const cyclistPose = (c: typeof cyclists[number]) => {
      const q = pointAt(c.route, c.distance), length = Math.hypot(q.dx, q.dz) || 1;
      return { ...q, x: q.x + q.dz / length * (ukScene?ukTrafficOffset(map.id):ROAD_LANE_OFFSET), z: q.z - q.dx / length * (ukScene?ukTrafficOffset(map.id):ROAD_LANE_OFFSET) };
    };
    const bicycleLength = 1.7, bicycleWidth = .65;
    const parked: TrafficVehicle[] = [];
    traffic.forEach((v, i) => {
      v.distance = v.at * lengths[v.route];
      for (let attempt = 0; attempt < 100; attempt++) {
        const q = trafficPose(v), length = v.obj.userData.coach ? COACH_LENGTH : v.obj.userData.label ? BUS_LENGTH : CAR_LENGTH;
        if (!parked.some(other => Math.hypot(other.x - q.x, other.y - q.z) < (length + (other.length ?? CAR_LENGTH)) / 2 + .8)) {
          parked.push({ id: `ambient-${i}`, x: q.x, y: q.z, heading: Math.atan2(q.dz, q.dx), length }); break;
        }
        v.distance += .9;
      }
    });

    cyclists.forEach((c, i) => {
      c.distance = c.at * lengths[c.route];
      for (let attempt = 0; attempt < 100; attempt++) {
        const q = cyclistPose(c);
        if (!parked.some(other => Math.hypot(other.x - q.x, other.y - q.z) < (bicycleLength + (other.length ?? CAR_LENGTH)) / 2 + .8)) {
          parked.push({ id: `cyclist-${i}`, x: q.x, y: q.z, heading: Math.atan2(q.dz, q.dx), length: bicycleLength, width: bicycleWidth }); break;
        }
        c.distance += .9;
      }
    });

    const partyLights:THREE.PointLight[]=[];
    const disco=map.id.startsWith("party-")?new THREE.Mesh(new THREE.IcosahedronGeometry(.65,1),new THREE.MeshStandardMaterial({color:"#d0d9ed",metalness:.85,roughness:.2})):null;
    if(disco){
      disco.position.set(18,4.4,12);scene.add(disco);
      for(const [index,colour] of ["#c74cff","#48cce6"].entries()){const light=new THREE.PointLight(colour,9,20,2);light.position.set(index?24:12,3.5,11);scene.add(light);partyLights.push(light);}
      for(let x=11;x<26;x+=3)for(let z=6;z<18;z+=3){const tile=new THREE.Mesh(new THREE.PlaneGeometry(2.7,2.7),new THREE.MeshStandardMaterial({color:(x+z)%2?"#6b57b7":"#278baf",emissive:(x+z)%2?"#38295e":"#153d52",roughness:.7}));tile.rotation.x=-Math.PI/2;tile.position.set(x,.03,z);scene.add(tile);}
    }
    const sparksGeometry=new THREE.BufferGeometry(),sparkPositions=new Float32Array(24*3);
    sparksGeometry.setAttribute("position",new THREE.BufferAttribute(sparkPositions,3));
    const sparks=new THREE.Points(sparksGeometry,new THREE.PointsMaterial({color:"#ffd88d",size:.12,transparent:true,depthWrite:false}));sparks.visible=false;scene.add(sparks);
    let crashedAt=-Infinity;const crashOrigin=new THREE.Vector3();
    const onCrash=(event:Event)=>{if(((event as CustomEvent).detail?.speed??0)<70)return;crashedAt=performance.now();crashOrigin.set(PLAYER.x/TILE,.45,PLAYER.y/TILE);};
    window.addEventListener("illuminated:vehicle-crash",onCrash);
    // ── Shoves: a push and a stumble, nobody goes down. The person shoved reacts in their own way:
    // shoves you back, tells you off and walks away, or calls the police. Consequences still follow
    // through the street-encounter case (core/civilian-conflict). ──
    let swingUntil = 0;
    const stumbles: { body: Body; start: number; length: number; lean: number; dx: number; dz: number; done: number }[] = [];
    const stumble = (body: Body, lean: number, length: number, dx = 0, dz = 0) => {
      for (let i = stumbles.length - 1; i >= 0; i--) if (stumbles[i].body === body) stumbles.splice(i, 1);
      stumbles.push({ body, start: performance.now(), length, lean, dx, dz, done: 0 });
    };
    const updateStumbles = (now: number) => {
      for (let i = stumbles.length - 1; i >= 0; i--) {
        const s = stumbles[i], t = Math.min(1, (now - s.start) / s.length), lean = s.body.char?.object;
        if (lean) lean.rotation.x = t >= 1 ? 0 : s.lean * Math.sin(Math.PI * t);
        // NPCs slide back with the push; the player is moved by the world view (SHOVE).
        if (s.dx || s.dz) {
          const eased = 1 - (1 - Math.min(1, t * 1.6)) ** 3, step = eased - s.done;
          const pos = s.body.root.position, x = pos.x + s.dx * step, z = pos.z + s.dz * step;
          if (!blocked(map, x * TILE, z * TILE, 6)) pos.set(x, pos.y, z);
          s.done = eased;
        }
        if (t >= 1) stumbles.splice(i, 1);
      }
    };
    /** Someone shoves the player: they lean in, you stagger back about a tile. */
    const shovePlayer = (from: THREE.Vector3, by: Body) => {
      const now = performance.now(), dx = me.root.position.x - from.x, dz = me.root.position.z - from.z, d = Math.hypot(dx, dz) || 1;
      by.root.rotation.y = Math.atan2(dx, dz);
      stumble(by, 0.32, 380);
      stumble(me, -0.42, 760);
      SHOVE.x += (dx / d) * 0.95 * TILE; SHOVE.y += (dz / d) * 0.95 * TILE;
      PLAYER.knockedUntil = now + 650;
      window.dispatchEvent(new CustomEvent("illumed:shoved"));
    };
    let shoveCount = 0;
    const onFight = (event: Event) => {
      const now = performance.now();
      if (now < swingUntil || PLAYER.knockedUntil > now || PLAYER_VEHICLE.active) return;
      swingUntil = now + 700;
      const p = getMe();
      const wanted = (event as CustomEvent).detail?.npcId, defensive = Boolean((event as CustomEvent).detail?.defensive);
      let best: (typeof npcs)[number] | null = null;
      let bd = 2.2;
      for (const n of npcs) {
        if (!n.body.root.visible || (wanted && n.identity.id !== wanted)) continue;
        const d = Math.hypot(n.body.root.position.x - p.x / TILE, n.body.root.position.z - p.y / TILE);
        if (d < bd) [best, bd] = [n, d];
      }
      // A push with nobody in reach is just a lunge.
      stumble(me, 0.3, 360);
      if (!best) return;
      const pos = best.body.root.position, dx = pos.x - me.root.position.x, dz = pos.z - me.root.position.z, d = Math.hypot(dx, dz) || 1;
      me.root.rotation.y = Math.atan2(dx, dz);
      best.body.root.rotation.y = Math.atan2(-dx, -dz);
      stumble(best.body, -0.45, 800, (dx / d) * 0.9, (dz / d) * 0.9);
      best.body.char?.play("land");
      best.knockedUntil = now + 900;
      window.dispatchEvent(new CustomEvent("illuminated:street-hit",{detail:{npcId:best.identity.id,npcName:best.identity.name,defensive}}));
      // How they react. Shoving back reuses the residents' squaring-up behaviour below.
      const roll = (assetSeed(best.identity.id) + shoveCount++ * 37) % 100;
      const reaction = defensive ? "backs-off" : roll < 45 ? "shoves-back" : roll < 78 ? "walks-off" : "calls-police";
      if (reaction === "shoves-back") { best.defendUntil = now + 7000; best.strikeAt = now + 1200; }
      else best.defendUntil = 0;
      window.dispatchEvent(new CustomEvent("illumed:shove-reaction", { detail: { name: best.identity.name ?? "Someone", reaction } }));
    };
    const onCivilianAttack = (event:Event) => {
      const id=(event as CustomEvent).detail?.npcId,n=npcs.find(n=>n.identity.id===id);
      if(n&&!PLAYER_VEHICLE.active&&n.body.root.position.distanceTo(me.root.position)<2.2)shovePlayer(n.body.root.position,n.body);
    };
    window.addEventListener("illuminated:civilian-attack",onCivilianAttack);
    window.addEventListener("illuminated:fight", onFight);
    const canEmote = () => !PLAYER_VEHICLE.active && !carRef.current && !bikeRef.current && !BENCH_SEAT.seat && !PLAYER_WORK.activity && !getHomeAction?.() && PLAYER.knockedUntil <= performance.now() && !me.hop;
    const onEmote = (event: Event) => {
      const id = String((event as CustomEvent).detail?.id ?? ""), emote = emoteById(id);
      if (!emote || !canEmote() || !startEmote(me, id)) return;
      swingUntil = emote.loop ? Infinity : performance.now() + emoteLength(emote) * 1000;
      // Turn to the camera, so you (and everyone watching from the same side) see your own face.
      if (viewRef.current === "follow" || viewRef.current === "wide") me.root.rotation.y = 0.25;
      didMove(id);
    };
    window.addEventListener("illumed:emote", onEmote);
    // ── Jumping: Space (or the on-screen jump button) for a springy hop ──
    let jumpAt = 0, heelDust = 0;
    const onJump = () => {
      const now = performance.now();
      if (bikeRef.current || carRef.current) return;
      if (me.hop) {
        // Again in the air: a flip.
        if (me.hop.flipped || now - jumpAt < 120) return;
        me.hop.flipped = true; me.hop.v = 4.6;
        startEmote(me, "flip");
        swingUntil = now + 620;
        if (!reduce) emoteFx.play("burst", me.root.position.x, me.root.position.y, me.root.position.z, 0.2);
        didMove("flip");
        return;
      }
      if (now - jumpAt < 560) return;
      stopEmote(me);
      jumpAt = now;
      me.hop = { y: 0, v: 4.4, flipped: false };
      swingUntil = now + 520;
      me.char?.play("jump");
      didMove("jump");
    };
    const onJumpKey = (e: KeyboardEvent) => {
      if (e.code !== "Space" || e.repeat) return;
      const t = e.target as HTMLElement | null;
      if (t?.closest("input, textarea, select, button, [contenteditable], [role=dialog]")) return;
      e.preventDefault();
      onJump();
    };
    window.addEventListener("keydown", onJumpKey);
    window.addEventListener("illuminated:jump", onJump);

    // A responding car and its officers are tied to the actual pursuit simulation.
    const responseCar = new THREE.Group();
    let callPolice = () => {};
    let policeRig: Awaited<ReturnType<typeof createEmergencyVehicle>> | null = null;
    let wasTased = false;
    const responders = [makeBody({...npcLook(51),head:"head-blocky-hero",top:"top-blocky-police-navy",topColor:"topcol-auto",hat:"hat-cap"}),makeBody({...npcLook(52),head:"head-blocky-classic-hero",top:"top-blocky-police-navy",topColor:"topcol-auto",hat:"hat-cap"})];
    if (london || highland || ukScene && map.id !== "m25" && map.id !== "rotherhithe") {
      // Only fetched the first time the police are after you.
      callPolice=()=>{callPolice=()=>{};void createEmergencyVehicle("police",load,bendAll).then(rig=>{if(disposed){rig.dispose();return;}policeRig=rig;responseCar.add(rig.root);}).catch(()=>{});};
      scene.add(responseCar);
    }
    scene.add(...responders.map(body=>body.root));
    // Live ambulance rescues (yours and other players'): an ambulance and two paramedics each.
    const ambulances = new Map<string, { rig: Awaited<ReturnType<typeof createEmergencyVehicle>> | null; root: THREE.Group; medics: Body[]; heading: number | null }>();
    let rescueCam: { x: number; z: number } | null = null;
    // Pets: yours follows you; other players' pets follow them.
    type PetState = { tag: string; pet: Pet3D; x: number; z: number; heading: number };
    const pets = new Map<string, PetState>();
    const petFor = (id: string, tag: string | null, ox: number, oz: number) => {
      let p = pets.get(id);
      if (p && p.tag !== tag) { p.pet.dispose(); pets.delete(id); p = undefined; }
      if (!tag) return null;
      if (!p) {
        const info = parsePetTag(tag);
        if (!info) return null;
        const pet = makePet(info.kind, info.colour, info.accessory, bend);
        scene.add(pet.root);
        p = { tag, pet, x: ox - 1, z: oz + 1, heading: 0 };
        pets.set(id, p);
      }
      return p;
    };
    /** Walk the pet to a spot a little behind its owner, round walls, and animate it. */
    const followPet = (p: PetState, ox: number, oz: number, ownerHeading: number, action: string | null, actionAt: number, dt: number, secs: number) => {
      const tx = ox - Math.sin(ownerHeading) * 1.1 + Math.cos(ownerHeading) * 0.5, tz = oz - Math.cos(ownerHeading) * 1.1 - Math.sin(ownerHeading) * 0.5;
      const dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz);
      let speed = 0;
      if (action) { /* stay put for care */ }
      else if (d > 12) { p.x = tx; p.z = tz; }
      else if (d > 0.35) {
        const step = Math.min(d, dt * (d > 3 ? 5.5 : 3.2));
        const nx = p.x + (dx / d) * step, nz = p.z + (dz / d) * step;
        if (!blocked(map, nx * TILE, nz * TILE, 6)) { p.x = nx; p.z = nz; }
        else if (!blocked(map, nx * TILE, p.z * TILE, 6)) p.x = nx;
        else if (!blocked(map, p.x * TILE, nz * TILE, 6)) p.z = nz;
        speed = Math.min(1, step / (dt * 3.2));
        const want = Math.atan2(dx, dz);
        let turn = want - p.heading; turn = Math.atan2(Math.sin(turn), Math.cos(turn));
        p.heading += turn * Math.min(1, dt * 8);
      }
      p.pet.root.position.set(p.x, 0.02 + (indoors ? 0 : 0.1), p.z);
      p.pet.root.rotation.y = p.heading;
      p.pet.update(secs, speed, action as PetAction | null, actionAt);
    };
    // Wrecked cars left at crash scenes, with smoke rising.
    const wrecks = new Map<string, THREE.Group>();
    const smokeMat = new THREE.MeshStandardMaterial({ color: "#8a8f98", transparent: true, opacity: 0.55, roughness: 1, flatShading: true });
    const smokeGeo = new THREE.IcosahedronGeometry(0.35, 0);
    const wreckFor = (id: string, car: string, x: number, z: number, heading: number, exact = false) => {
      let w = wrecks.get(id);
      if (w) return w;
      w = new THREE.Group();
      w.position.set(x, 0.004, z);
      w.rotation.y = heading + (exact ? 0 : 0.5);
      const body = new THREE.Group();
      body.rotation.z = 0.06; body.rotation.x = -0.05; // knocked askew
      w.add(body);
      if (car === "bike") { const b = lymeBike(); b.rotation.z = Math.PI / 2; b.position.y = 0.25; bendAll(b); body.add(b); }
      else void placeCar(body, car).catch(() => {});
      const puffs: THREE.Mesh[] = [];
      for (let i = 0; i < 7; i++) { const p = new THREE.Mesh(smokeGeo, smokeMat); p.userData.seed = i / 7; w.add(p); puffs.push(p); }
      w.userData.puffs = puffs;
      scene.add(w);
      wrecks.set(id, w);
      return w;
    };
    const rescueCrew = (id: string, vehicle: "ambulance" | "police" = "ambulance") => {
      let crew = ambulances.get(id);
      if (crew) return crew;
      const root = new THREE.Group(); root.visible = false; scene.add(root);
      // Paramedics in green, or two officers for an arrest.
      const medics = (vehicle === "police" ? [55, 56] : [62, 63]).map((seed) => makeBody(vehicle === "police"
        ? { ...npcLook(seed), top: "top-blocky-police-navy", topColor: "topcol-auto", hat: "hat-cap" }
        : { ...npcLook(seed), top: "top-blocky-paramedic-emerald", topColor: "topcol-auto", hat: "hat-none" }, null, true));
      medics.forEach((m) => { m.root.visible = false; scene.add(m.root); });
      crew = { rig: null, root, medics, heading: null };
      const made = crew;
      void createEmergencyVehicle(vehicle, load, bendAll).then((rig) => { if (disposed) { rig.dispose(); return; } made.rig = rig; root.add(rig.root); }).catch(() => {});
      ambulances.set(id, crew);
      return crew;
    };
    const carLast = new THREE.Vector3();
    // Delivery courier (home only): hi-vis, cap, carrying a parcel.
    const courier = map.kind === "home" ? makeBody({ ...npcLook(61), hat: "hat-cap", topColor: "topcol-orange" }) : null;
    if (courier) {
      const parcel = new THREE.Group();
      box(parcel, "#b98a57", -0.28, 0.55, 0.18, 0.28, 0.95, 0.62);
      box(parcel, "#e8dcc0", -0.29, 0.73, 0.17, 0.29, 0.77, 0.63);
      box(parcel, "#e8dcc0", -0.03, 0.55, 0.17, 0.03, 0.96, 0.63);
      courier.root.add(parcel);
      courier.root.userData.parcel = parcel;
      courier.root.visible = false;
      scene.add(courier.root);
    }
    // Job clients (yours and other players') and the glowing work stations for your job.
    const clientBodies = new Map<string, { body: ReturnType<typeof makeBody>; bubble: THREE.Mesh; text: string; seed: number }>();
    const stationGroup = new THREE.Group(); scene.add(stationGroup);
    let stationKey = "";
    const syncJobs = (secs: number) => {
      for (const [id, c] of JOB_CLIENTS) {
        let e = clientBodies.get(id);
        if (e && e.seed !== c.seed) { scene.remove(e.body.root); clientBodies.delete(id); e = undefined; }
        if (!e) { const body = makeBody({ ...npcLook(c.seed), held: "held-none" }); scene.add(body.root); e = { body, bubble: new THREE.Mesh(), text: "", seed: c.seed }; clientBodies.set(id, e); }
        if (e.text !== c.bubble) {
          e.body.root.remove(e.bubble);
          const label = c.bubble.length > 46 ? `${c.bubble.slice(0, 44)}…` : c.bubble;
          e.bubble = sign(label, { bg: c.mood === "unhappy" ? "#ffe1dc" : c.mood === "happy" ? "#dff5e3" : "#ffffff", fg: "#13203a", w: Math.min(4.2, 0.6 + label.length * 0.085), h: 0.42 });
          e.bubble.position.set(0, 2.25, 0); e.body.root.add(e.bubble); e.text = c.bubble;
        }
        const x = c.x / TILE, z = c.y / TILE;
        e.body.root.visible = c.mood !== "riding";
        e.body.root.position.set(x, c.mood === "happy" ? Math.abs(Math.sin(secs * 6)) * 0.15 : 0, z);
        e.body.root.rotation.y = Math.atan2(PLAYER.x / TILE - x, PLAYER.y / TILE - z);
        e.bubble.lookAt(camera.position);
        setWalking(e.body, false);
      }
      for (const [id, e] of clientBodies) if (!JOB_CLIENTS.has(id)) { scene.remove(e.body.root); clientBodies.delete(id); }
      const key = JOB_STATIONS.map((st) => `${st.id}${st.needed ? 1 : 0}${st.done ? 1 : 0}`).join("|");
      if (key !== stationKey) {
        stationKey = key;
        for (const ch of [...stationGroup.children]) { stationGroup.remove(ch); ch.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) m.geometry.dispose(); }); }
        for (const st of JOB_STATIONS) {
          const ring = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.56, 24), new THREE.MeshBasicMaterial({ color: st.done ? "#5fe08a" : st.needed ? "#ffd166" : "#ffffff", transparent: true, opacity: st.needed ? 0.95 : 0.45, side: THREE.DoubleSide, depthWrite: false }));
          ring.rotation.x = -Math.PI / 2; ring.position.set(st.x / TILE, 0.04, st.y / TILE); ring.userData.pulse = st.needed;
          stationGroup.add(ring);
          const tag = sign(st.label, { bg: st.needed ? "#ffd166" : "#13203a", fg: st.needed ? "#13203a" : "#ffffff", w: Math.min(3.4, 0.5 + st.label.length * 0.07), h: 0.32 });
          tag.position.set(st.x / TILE, 1.55, st.y / TILE); tag.userData.face = true;
          stationGroup.add(tag);
        }
      }
      for (const ch of stationGroup.children) {
        if (ch.userData.pulse) ch.scale.setScalar(1 + Math.sin(secs * 5) * 0.12);
        if (ch.userData.face) ch.lookAt(camera.position);
      }
    };
    const guardBodies = map.kind === "prison" ? [makeBody({...npcLook(53),top:"top-blocky-police-navy",topColor:"topcol-auto",hat:"hat-cap"}),makeBody({...npcLook(54),top:"top-blocky-police-navy",topColor:"topcol-auto",hat:"hat-cap"})] : [];
    guardBodies.forEach(b=>scene.add(b.root));
    // Flight School: Ava walks ahead and the player follows her.
    // People who walk up to you outdoors: a classmate, a coworker and a mentor (one at a time).
    const visitors: Partial<Record<VisitorKind, Body>> = {};
    if (!indoors && map.kind !== "home") {
      const looks: [VisitorKind, Avatar, string, string][] = [
        ["classmate", { ...npcLook(70), top: "top-blocky-student-navy", topColor: "topcol-auto", hat: "hat-none" }, "Classmate", "#2b5fd9"],
        ["coworker", { ...npcLook(71), top: "top-blocky-chef-sand", topColor: "topcol-auto", hat: "hat-cap" }, "Coworker", "#d97a2b"],
        ["mentor", { ...npcLook(72), top: "top-blocky-business-navy", topColor: "topcol-auto", hat: "hat-none" }, "Mentor", "#7a5ce6"],
      ];
      for (const [kind, look, label, colour] of looks) {
        const body = makeBody(look, null, false);
        const caption = sign(label, { bg: colour, fg: "#ffffff", w: 1.4, h: 0.32 });
        caption.position.set(0, 2.05, 0); body.root.add(caption); body.root.userData.caption = caption;
        body.root.visible = false; scene.add(body.root); visitors[kind] = body;
      }
    }
    let visitorId = -1, visitorLeftAt = 0;
    let meWorking = false;
    let suspect: Body | null = null, suspectId = -1, fleeFrom = 0;
    // Handcuffs, shown behind the player's back while under arrest.
    const cuffs = new THREE.Group();
    for (const side of [-0.09, 0.09]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.022, 6, 12), mat("#c9ced6"));
      ring.position.set(side, 0.62, -0.2); ring.rotation.y = Math.PI / 2;
      cuffs.add(ring);
    }
    const chain = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.02, 0.02), mat("#9aa0a8"));
    chain.position.set(0, 0.62, -0.2); cuffs.add(chain);
    cuffs.visible = false; bendAll(cuffs); me.root.add(cuffs);
    // In-world Promotion Panic: coloured answer pads, with coworkers racing you to them.
    const panicRoot = new THREE.Group(); panicRoot.visible = false; scene.add(panicRoot);
    let panicVersion = -1;
    let panicPads: { disc: THREE.Mesh; ring: THREE.Mesh; label: THREE.Object3D; x: number; z: number }[] = [];
    const panicBots = ([[90, "top-blocky-chef-sand"], [91, "top-blocky-student-navy"], [92, "top-blocky-business-navy"]] as const).map(([seed, top]) => {
      const body = makeBody({ ...npcLook(seed), top, topColor: "topcol-auto", hat: "hat-none" }, null, true);
      body.root.visible = false; scene.add(body.root);
      return { body, pad: 0, wait: 0, ox: 0, oz: 0 };
    });
    const tutor = map.id === "tutorial" ? makeBody({...npcLook(80),top:"top-suit",topColor:"topcol-navy",hat:"hat-cap"}, null, true) : null;
    const tutorCaption = tutor ? sign("Ava · your guide",{bg:"#2b5fd9",fg:"#ffffff",w:2.2,h:0.36}) : null;
    if (tutor && tutorCaption) { tutorCaption.position.set(0,2.05,0); tutor.root.add(tutorCaption); tutor.root.position.set(TUTOR.x/TILE,0,TUTOR.y/TILE); scene.add(tutor.root); }
    if(map.kind === "prison") for(const portal of map.portals.filter(p=>p.to.kind === "prison"&&p.to.action === "talk")) {
      const person=makeBody({...npcLook(portal.id === "inmate-sam"?57:58),...PRISON_LOOK});
      person.root.position.set(portal.rect.x/TILE+0.5,0,portal.rect.y/TILE+0.5);
      scene.add(person.root);
    }

    for(const [i,portal] of map.portals.filter(p=>p.to.kind === "university").entries()) {
      const body=makeBody(npcLook(60+i));
      const x=(portal.rect.x+portal.rect.w/2)/TILE,z=portal.rect.y/TILE-0.5;
      body.root.position.set(x,0,z);scene.add(body.root);
      const caption=sign(["Subject guide","Events ambassador","Networking mentor"][i%3],{bg:"#ffffff",fg:"#13203a",w:2.5,h:0.35});
      caption.position.set(x,1.9,z);world.add(caption);
      if (!updateRoom) box(world,["#b7d8f1","#d8c7f2","#bce0bd"][i%3],x-1,0,z-1.3,x+1,0.65,z-0.7);
    }
    let guideIndex = 0;
    for (const portal of map.portals) {
      if (portal.to.kind !== "guide" && portal.to.kind !== "bank") continue;
      const role = portal.to.kind === "bank" ? "Bank adviser" : portal.to.guide === "careers" ? "Careers adviser" : portal.to.guide === "study" ? "Study mentor" : "Station staff";
      const body = makeBody(npcLook(72 + guideIndex), null, true);
      const x = (portal.rect.x + portal.rect.w / 2) / TILE;
      const z = portal.rect.y / TILE - 0.65;
      body.root.position.set(x, 0, z);
      body.char?.play("wave");
      scene.add(body.root);
      const caption = sign(role, { bg: "#f8f2e5", fg: "#17233a", w: 2.25, h: 0.34 });
      caption.position.set(x, 1.95, z);
      world.add(caption);
      guideIndex++;
    }
    if(map.id === "city") {
      const gate=map.portals.find(p=>p.id === "universities");
      if(gate){const x=gate.rect.x/TILE,z=gate.rect.y/TILE;for(const dx of [-0.3,2.3])box(world,"#d6c8b3",x+dx,0,z-0.5,x+dx+0.2,2.6,z);
      const board=sign("University Quarter",{bg:"#7153b9",fg:"#ffffff",w:3.1,h:0.45});board.position.set(x+1.1,2.5,z);world.add(board);}
    }
    // Ground selection belongs only to the furniture editor overview.
    const ray = new THREE.Raycaster();
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.1);
    const onClick = (e: MouseEvent) => {
      if (!overview || !onGround) return;
      const r = renderer.domElement.getBoundingClientRect();
      ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera);
      const hit = new THREE.Vector3();
      if (ray.ray.intersectPlane(plane, hit) && hit.x >= 0 && hit.z >= 0 && hit.x <= map.cols && hit.z <= map.rows) onGround(hit.x * TILE, hit.z * TILE);
    };
    renderer.domElement.addEventListener("click", onClick);
    const onWheel = (event:WheelEvent) => {
      if(overview) return;
      // Chrome sends trackpad pinch gestures as Ctrl+wheel. Keep browser-page
      // zoom from shrinking the HUD; pinch and wheel both zoom only the scene.
      event.preventDefault();
      setZoom(value=>Math.max(0.75,Math.min(1.65,value*Math.exp(-Math.max(-100,Math.min(100,event.deltaY))*0.0018))));
    };
    renderer.domElement.addEventListener("wheel",onWheel,{passive:false});
    // Phones and tablets: pinch with two fingers to zoom the scene.
    let pinch = 0;
    const touchDistance = (t: TouchList) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    const onTouchStart = (e: TouchEvent) => { if (e.touches.length === 2) pinch = touchDistance(e.touches); };
    const onTouchMove = (e: TouchEvent) => {
      if (overview || e.touches.length !== 2 || !pinch) return;
      e.preventDefault();
      const d = touchDistance(e.touches);
      setZoom(value => Math.max(0.75, Math.min(1.65, value * d / pinch)));
      pinch = d;
    };
    const onTouchEnd = (e: TouchEvent) => { if (e.touches.length < 2) pinch = 0; };
    renderer.domElement.addEventListener("touchstart", onTouchStart, { passive: true });
    renderer.domElement.addEventListener("touchmove", onTouchMove, { passive: false });
    renderer.domElement.addEventListener("touchend", onTouchEnd);

    let viewportWidth = el.clientWidth, viewportHeight = el.clientHeight;
    shadows.setMoving(() => [...Array.from(bodies, (b) => b.root), ...traffic.map((v) => v.obj), ...Array.from(otherCars.values(), (v) => v.root), carHolder, responseCar]);
    // Roof heights by tile, so the camera can rise over a building you walk behind.
    const roofs = london ? new Float32Array(map.cols * map.rows) : null;
    if (roofs) for (const t of buildLondon().things) if (t.kind === "building" || (t.kind === "landmark" && t.name !== "fountain"))
      for (let z = t.y; z < t.y + t.h; z++) for (let x = t.x; x < t.x + t.w; x++) roofs[z * map.cols + x] = t.kind === "building" ? Math.max(4.8, t.height) : 9;
    const fit = () => {
      const w = viewportWidth = el.clientWidth;
      const h = viewportHeight = el.clientHeight;
      renderer.setSize(w, h, false);
      presentation.resize(w,h);
      atmosphere?.resize(w*renderer.getPixelRatio(),h*renderer.getPixelRatio());
      renderer.domElement.style.width = `${w}px`;
      renderer.domElement.style.height = `${h}px`;
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);

    const focus = new THREE.Vector3();
    let meZ = 0;
    const lastMe = new THREE.Vector3();
    const projectedPoint = new THREE.Vector3();
    const lightingColour = new THREE.Color();
    const weatherTint = new THREE.Color();
    let ambientBase = ambient.intensity, hemiBase = hemi.intensity;
    let first = true;
    let streetFov = 30, arrivedAt = Infinity, raise = 0;
    const lean = new THREE.Vector2();
    let lastView: CameraMode = viewRef.current;
    let cameraZoom = zoomRef.current;
    let raf = 0;
    let last = performance.now();
    const start = last;
    let monitorAt = start, monitorFrames = 0, monitorUpdate = 0, monitorRender = 0;
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduce = motionPreference.matches;
    const motionChanged = () => {reduce=motionPreference.matches;};
    motionPreference.addEventListener("change",motionChanged);
    const renderDue = displayFrames;
    let shadowSweep = 0;
    // Films step the clock by hand, which looks like a slow device: keep the picture at full quality.
    const filming = process.env.NODE_ENV === "development" && localStorage.getItem("film-quality") === "1";
    const adaptResolution = filming ? () => visual.pixelRatio : adaptivePixelRatio(visual.pixelRatio);
    // Auto graphics: if frames stay slow even at the lowest resolution, ask the
    // host to step down one tier (once per scene).
    let slowWarmAt = 0, slowWindowAt = 0, slowFrames = 0, slowWindows = 0, slowReported = false;
    const watchSlow = (now: number) => {
      if (slowReported || firstPaint || !slowCallback.current) return;
      // Give the city a few seconds to finish streaming in and compiling before judging speed.
      slowWarmAt ||= now;
      if (now - slowWarmAt < 6000) return;
      if (!slowWindowAt) { slowWindowAt = now; slowFrames = 0; return; }
      slowFrames++;
      if (now - slowWindowAt < 2000) return;
      const fps = slowFrames * 1000 / (now - slowWindowAt);
      slowWindowAt = now; slowFrames = 0;
      // Under 40 fps for two windows in a row (about four seconds): lighter effects help far more
      // than a blurrier picture, so step down a tier rather than waiting for the lowest resolution.
      slowWindows = fps < 40 ? slowWindows + 1 : 0;
      if (slowWindows >= 2 && !filming) { slowReported = true; const next = lowerTier(graphics); if (next) slowCallback.current(next); }
    };
    const frame = (now: number) => {
      if (document.hidden) {
        adaptResolution(now, false);
        monitorAt = now; monitorFrames = 0;monitorUpdate=0;monitorRender=0;
        last = now;
        raf = requestAnimationFrame(frame);
        return;
      }
      if (!renderDue(now)) { raf = requestAnimationFrame(frame); return; }
      const workStarted = process.env.NODE_ENV === "development" ? performance.now() : 0;
      // Never step backwards: a frame stamped before the last one would push eased lights negative.
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
      last = Math.max(last, now);
      const secs = (now - start) / 1000;
      navigationTrail.update(navigationRef.current,secs,reduce);
      { const wl = weatherLighting(weatherKind); updateIllustratedLight(phase, indoors, { gloom: wl.overcast ? Math.min(1, (1 - wl.sun) * 1.6) : 0, snow: weatherFx.snowCover, flash: weatherFx.flash }); }
      river.update(reduce ? 0 : secs, reduce ? 0 : weatherLighting(weatherKind).rain);
      CITY_LIGHT.time.value = reduce ? 0 : secs;
      dressing?.update(reduce ? 12 : secs, dt, PLAYER.x / TILE, PLAYER.y / TILE);
      meadow?.userData.animate?.(reduce ? 0 : secs);
      if (newsroom && now >= nextBroadcast) {
        nextBroadcast = now + (reduce ? 8_000 : 250);
        const ctx = broadcastCanvas.getContext("2d")!;
        ctx.fillStyle = "#11283a"; ctx.fillRect(0, 0, 768, 384);
        ctx.fillStyle = "#be343e"; ctx.fillRect(0, 0, 768, 68);
        ctx.fillStyle = "#ffffff"; ctx.font = "bold 30px sans-serif";
        ctx.fillText("ILLUMINATED CITY · NEWSROOM", 24, 45);
        const headlines = newsRef.current;
        const headline = headlines[Math.floor(now / 12_000) % Math.max(1, headlines.length)];
        ctx.font = "bold 29px sans-serif";
        const words = (headline?.title ?? "Welcome to IlluminatED City. Explore offices, learn skills and meet other players.").split(" ");
        let line = "", y = 125;
        for (const word of words) {
          if (ctx.measureText(`${line} ${word}`).width > 710) { ctx.fillText(line, 24, y); y += 42; line = word; } else line += `${line ? " " : ""}${word}`;
        }
        ctx.fillText(line, 24, y);
        ctx.fillStyle = "#f2d9a6"; ctx.font = "22px sans-serif";
        ctx.fillText(headline ? "Source: GOV.UK · Open city broadcast for full story" : "CITY ANNOUNCEMENT", 24, 330);
        ctx.fillStyle = "#55c3a2";
        ctx.fillRect(0, 372, reduce ? 768 : (now % 12_000) / 12_000 * 768, 12);
        broadcastTexture.needsUpdate = true;
      }
      const p = getMe();
      const mx = p.x / TILE;
      const mz = p.y / TILE;
      meadow?.userData.update(mx, mz);
      leafDrift?.update(secs, mx, mz, reduce);
      if (!indoors) {
        phase = pickPhase();
        const blend = 1 - Math.exp(-dt * 1.5);
        const night = phase === "night";
        playerGlow.intensity += ((night ? 2.6 : phase === "dusk" ? 1.6 : 0.9) - playerGlow.intensity) * blend;
        const weather = weatherLighting(weatherKind);
        const tone = skyColours(phase);
        CITY_LIGHT.night.value += (tone.glow - CITY_LIGHT.night.value) * (blend || 1);
        atmosphere?.update(phase,weather.haze,dt,isSnow(weatherKind)?{colour:phase==="night"?"#3a4566":"#e6ecf3",amount:.55}:weather.overcast&&!weather.haze?{colour:phase==="night"?"#1d2333":"#b9c0ca",amount:(1-weather.sun)*.8}:weatherKind==="Fog"?{colour:phase==="night"?"#2a3044":"#d3d8dc",amount:.6}:undefined);
        atmosphere?.resize(viewportWidth*renderer.getPixelRatio(),viewportHeight*renderer.getPixelRatio());
        presentation.setAtmosphere(phase,weather.overcast);
        if (scene.environment) scene.environmentIntensity += (tone.environment - scene.environmentIntensity) * blend;
        // Lightning lifts the fill light for a moment on top of the eased base level.
        const lightning = weatherFx.flash;
        ambientBase += (tone.ambient * weather.fill - ambientBase) * blend;
        hemiBase += (tone.hemisphere * weather.fill - hemiBase) * blend;
        ambient.intensity = ambientBase + lightning * .9;
        hemi.intensity = hemiBase + lightning * 1.4;
        // Grey days and storms wash the colour out of the sky light; snow makes it bright and cool.
        hemi.color.lerp(lightingColour.set(tone.sky).lerp(weatherTint.set(isSnow(weatherKind) ? "#e4ecf7" : "#a5adba"), isSnow(weatherKind) ? .45 : weather.overcast ? (1 - weather.sun) * .9 : 0), blend);
        hemi.groundColor.lerp(lightingColour.set(tone.ground), blend);
        sun.color.lerp(lightingColour.set(tone.sun), blend);
        const strength = tone.sunPower * (night ? 1 : weather.sun);
        sun.intensity += (strength - sun.intensity) * blend;
        // Lamps glow brighter on wet or snowy evenings (light bouncing off puddles and snow).
        lampLights.forEach(light => { light.intensity = Math.max(0, light.intensity + (tone.glow * (weather.rain || isSnow(weatherKind) ? 15 : 12) - light.intensity) * blend); });
        ambience?.update(secs,mx,mz,camera,tone.glow,reduce,dt);
        if(groundSurface) groundSurface.roughness += ((weather.wetness>.5?.3:.86)-groundSurface.roughness)*blend;
        river.material.color.lerp(lightingColour.set(night ? "#5f86c8" : phase === "dusk" ? "#9fc3ea" : "#7fd3e6"), blend);
      }
      if (!indoors && now >= nextWeather) {
        nextWeather = now + 10_000;
        // Scope capture overrides to the offline development route. WorldApp
        // refreshes the global world rules after mounting, so a parent mutation
        // cannot reliably select weather for screenshots.
        const rule = WORLD_RULES.weather;
        const live = weatherAt(new Date());
        const RULE_KIND: Record<string, string> = { clear: "Sunny", rain: "Light rain", snow: "Snow", storm: "Thunderstorm", fog: "Fog" };
        weatherKind = (previewWeather && PREVIEW_WEATHER[previewWeather]) || RULE_KIND[rule] || live.kind;
        // A chosen weather brings its own temperature (a sunny world isn't freezing because the live forecast is snow).
        const temp = weatherKind === live.kind ? live.temp : isSnow(weatherKind) ? Math.min(1, live.temp) : isRain(weatherKind) ? Math.min(Math.max(live.temp, 7), 12) : Math.max(live.temp, isSnow(live.kind) ? 9 : live.temp);
        if (WEATHER_NOW.kind !== weatherKind || WEATHER_NOW.temp !== temp || !WEATHER_NOW.outdoors) {
          Object.assign(WEATHER_NOW, { kind: weatherKind, temp, outdoors: true });
          window.dispatchEvent(new Event("illumed:weather"));
        }
      }
      weatherFx.update({ kind: weatherKind, camera, x: mx, z: mz, dt, secs, night: phase === "night" ? 1 : phase === "dusk" ? .35 : 0, reduced: reduce, pixelRatio: renderer.getPixelRatio() * viewportHeight / 720, indoors });
      if (lampLights.length && now >= nextLampUpdate) {
        nextLampUpdate = now + 500;
        const nearest = [...lamps].sort((a, b) =>
          (a.x - mx) ** 2 + (a.z - mz) ** 2 - ((b.x - mx) ** 2 + (b.z - mz) ** 2));
        lampLights.forEach((light, i) => light.position.copy(nearest[i]));
      }
      // Face the way you're going.
      const dx = mx - lastMe.x;
      const dz = mz - lastMe.z;
      const lookMode = (viewRef.current === "behind" || viewRef.current === "first") && !overview;
      if (lookMode && !carRef.current && !busSeated) {
        // Behind / first person: you face where you're looking.
        const difference = Math.atan2(Math.sin(CAMERA_VIEW.yaw - me.root.rotation.y), Math.cos(CAMERA_VIEW.yaw - me.root.rotation.y));
        me.root.rotation.y += difference * (1 - Math.exp(-dt * 20));
      } else if (Math.hypot(dx, dz) > 0.002) {
        const ang = Math.atan2(dx, dz);
        const difference = Math.atan2(Math.sin(ang - me.root.rotation.y), Math.cos(ang - me.root.rotation.y));
        me.root.rotation.y += difference * (1 - Math.exp(-dt * 18));
      }
      // Heading belongs to the car, so reversing never makes its body flip around.
      if (p.heading !== undefined) carHolder.rotation.y = -p.heading;
      else if (Math.hypot(dx, dz) > 0.002) carHolder.rotation.y = Math.atan2(-dz, dx);
      lastMe.set(mx, 0, mz);
      const hop = updateHop(me, dt);
      if (emoting.has(me) && p.walking && !me.hop) { stopEmote(me); swingUntil = 1; }
      // Dust off your heels at a sprint.
      if (!reduce && !me.hop && p.walking && !bikeRef.current && !carRef.current && (me.motion?.speed ?? 0) > 4.2 && (heelDust += dt) > 0.13) { heelDust = 0; emoteFx.play("heel", me.root.position.x, me.root.position.y, me.root.position.z, 0.1); }
      // Up the stairs and on the deck: you're raised, and the camera rises with you.
      meZ += (PLAYER.z - meZ) * Math.min(1, dt * 14);
      me.root.position.set(mx, meZ + hop, mz);
      if (DECK_FADE.length && map.deck) {
        const under = PLAYER.level === 0 && map.deck.tiles[Math.floor(mz)]?.[Math.floor(mx)] !== "#" && PLAYER.z < 0.2;
        const want = under ? 0.16 : 1;
        for (const m of DECK_FADE) m.opacity += (want - m.opacity) * Math.min(1, dt * 8);
      }
      me.root.rotation.x = 0;
      carHolder.position.set(mx, 0.004, mz);
      if (performance.now() > swingUntil) {
        if (swingUntil) {
          swingUntil = 0;
          me.walking = !p.walking;
        }
        setWalking(me, p.walking && !bikeRef.current);
      }
      // Swap your character for your car when driving.
      const base = carRef.current;
      const want = base && !base.startsWith("bus:") && CAR_PAINT.colours[base] ? `${base}@${CAR_PAINT.colours[base]}` : base;
      if (want !== carLoaded) {
        carLoaded = want;
        disposeVehicle(carHolder);
        carHolder.clear();
        if (want) {
          if (want.startsWith("bus:")) carHolder.add(busModel(want.slice(4)));
          else {
            const model = new THREE.Group();
            carHolder.add(model);
            // Your own car is see-through, so you can see yourself at the wheel.
            void placeCar(model, want === "cab" ? "taxi" : want).then(() => seeThrough(model, 0.24)).catch(() => {});
          }
        }
      }
      // On a bus you're a passenger: seen through the glass, sitting on the lower deck.
      busSeated = !!want;
      let vehicleSeatY: number | null = null;
      me.root.visible = true;
      if (busSeated) {
        // Bus: lower-deck seat. Car: the driver's seat (on the right, UK style).
        const bus = want!.startsWith("bus:");
        const seat = bus ? (carHolder.children[0]?.userData.busSeat as { x: number; y: number; z: number } | undefined) ?? { x: -1.55 / (BUS_LENGTH / 2.8), y: 0.42, z: -0.45 } :
          (carHolder.children[0]?.userData.driverSeat as { x: number; y: number; z: number } | undefined) ?? { x: 0.2, y: 0.55, z: 0.38 };
        const yaw = carHolder.rotation.y, c = Math.cos(yaw), sn = Math.sin(yaw);
        const sx = bus ? seat.x * (BUS_LENGTH / 2.8) : seat.x;
        if (!bus) vehicleSeatY = carHolder.position.y + seat.y;
        me.root.position.set(carHolder.position.x + sx * c + seat.z * sn, seat.y - 0.12, carHolder.position.z - sx * sn + seat.z * c);
        me.root.rotation.y = yaw + Math.PI / 2;
        if (me.char) me.char.play(bus ? "sit" : "drive");
      }
      // Riding a hire bike: the bike appears under you and you sit up on it.
      const riding = !want && bikeRef.current;
      if (rideBike && rideBike.userData.look !== bikeRef.current) { scene.remove(rideBike); rideBike = null; }
      if (riding && !rideBike) {
        rideBike = rideableBike(bikeRef.current ?? undefined);
        rideBike.userData.look = bikeRef.current;
        bendAll(rideBike);
        scene.add(rideBike);
      }
      if (!riding && rideBike) {
        scene.remove(rideBike);
        rideBike = null;
      }
      if (rideBike) {
        rideBike.position.set(mx, 0.004, mz);
        rideBike.rotation.y = me.root.rotation.y - Math.PI / 2;
        me.root.position.y = 0.42;
      }

      // Sitting on a street bench: settle onto the seat; walking off stands you up.
      if (BENCH_SEAT.seat && (busSeated || rideBike || p.walking)) {
        BENCH_SEAT.seat = null;
        window.dispatchEvent(new Event("illumed:bench-up"));
      }
      if (BENCH_SEAT.seat) {
        me.root.position.set(BENCH_SEAT.seat.x, 0.3, BENCH_SEAT.seat.z);
        me.root.rotation.y = BENCH_SEAT.seat.yaw;
      }

      // Keep outdoor gameplay centred on the player, including at map edges.
      // During your own ambulance ride the camera rides with the ambulance.
      const camX = rescueCam?.x ?? mx, camZ = rescueCam?.z ?? mz;
      if (first || Math.hypot(camX-focus.x,camZ-focus.z)>24) {
        // Edge-road loops must not sweep the camera through the entire city.
        focus.set(camX, 0, camZ);
        first = false;
      }
      const followed = followPlayerCamera(focus, { x: camX, z: camZ }, dt);
      focus.set(followed.x, 0, followed.z);
      const onTrain = RIDE.active && map.kind === "station";
      if (onTrain) focus.set(camX, 0, camZ);
      cameraZoom += (zoomRef.current-cameraZoom)*(1-Math.exp(-dt*10));
      // The prison is a large walkable block: keep the camera on the player there, as outdoors.
      // Rooms: follow you too, leaning towards the middle of the room (more so in a small one).
      const pull = !indoors || onTrain || map.kind === "prison" ? 0 : Math.min(0.6, Math.max(0.12, 1 - Math.max(map.cols, map.rows) / 34));
      const lookX = focus.x + (map.cols / 2 - focus.x) * pull, lookZ = focus.z + (map.rows / 2 - focus.z) * pull;
      const framing = frameMapCamera(lookX, lookZ, map.cols, map.rows, camera.aspect, false, { x: pull ? lookX : camX, z: pull ? lookZ : camZ }, map.kind === "hospital" ? cameraZoom * 0.9 : busSeated && carLoaded?.startsWith("bus:") ? cameraZoom * 0.6 : cameraZoom, true, map.kind === "hospital");
      FOCUS.value.set(framing.x, 0, framing.z);
      const view=viewRef.current;
      if (indoors) {
        // Follow sits a little closer than before so your character is easy to pick out.
        camera.position.set(framing.x, framing.height*(view==="overhead"?1.7:view==="wide"?1.2:.84) + meZ, framing.z + framing.distance*(view==="overhead"?.25:view==="wide"?1.3:.84));
        camera.lookAt(framing.x, framing.target + meZ, framing.z);
        streetFov = 30;
      } else {
        const blockedBy = roofs ? roofInTheWay(roofs, map.cols, mx, mz) : 0;
        raise += ((blockedBy > (raise > 0.5 ? 0.12 : 0.3) ? 1 : 0) - raise) * (dt > 0 ? 1 - Math.exp(-dt * 3.2) : 0);
        const shot = streetCamera(view === "overhead" || view === "wide" ? view : "follow", camera.aspect, busSeated && carLoaded?.startsWith("bus:") ? cameraZoom * 0.75 : cameraZoom, raise);
        // Lean a little the way you're heading, so there is always more street in front than behind.
        const pace = dt > 0 && !reduce ? Math.min(1, dt * 1.6) : 1;
        const vx = dt > 0 ? THREE.MathUtils.clamp(dx / dt, -9, 9) : 0, vz = dt > 0 ? THREE.MathUtils.clamp(dz / dt, -9, 9) : 0;
        lean.x += ((reduce ? 0 : vx * 0.24) - lean.x) * pace;
        lean.y += ((reduce ? 0 : vz * 0.26) - lean.y) * pace;
        // Arrival: drop in from above the rooftops and settle behind you.
        const arrive = reduce || overview || firstPaint ? 0 : Math.max(0, 1 - (now - arrivedAt) / ARRIVAL_MS);
        const high = arrive * arrive * (3 - 2 * arrive);
        camera.position.set(
          framing.x + lean.x * 0.55 - high * 5,
          shot.height + meZ + high * 11,
          framing.z + lean.y * 0.4 + shot.back + high * 13,
        );
        camera.lookAt(framing.x + lean.x, shot.look + meZ + high * 2.2, framing.z + lean.y - shot.ahead - high * 7);
        streetFov = shot.fov;
      }
      const motion=immersiveMotion(secs,p.walking,p.speed??0,immersiveRef.current&&!overview,reduce);
      const looking=(view==="behind"||view==="first")&&!overview;
      if(looking&&lastView!==view&&lastView!=="behind"&&lastView!=="first")CAMERA_VIEW.yaw=me.root.rotation.y;
      lastView=view;
      if(looking){
        // In a vehicle the view swings round with it.
        if(want&&p.heading!==undefined){const target=Math.atan2(Math.cos(p.heading),Math.sin(p.heading));CAMERA_VIEW.yaw+=Math.atan2(Math.sin(target-CAMERA_VIEW.yaw),Math.cos(target-CAMERA_VIEW.yaw))*(1-Math.exp(-dt*5));}
        const yaw=CAMERA_VIEW.yaw,pitch=CAMERA_VIEW.pitch,fx=Math.sin(yaw),fz=Math.cos(yaw);
        const base=(rideBike||busSeated?me.root.position.y:0)+meZ;
        if(view==="first"){
          // Seated in a vehicle: sit up a little so the seat in front doesn't fill the view.
          const eye=base+(busSeated?1.3:1.02)+(rideBike?0.35:0),lean=busSeated?0.45:0.12;
          camera.position.set(mx+fx*lean,eye+motion.rise*0.6,mz+fz*lean);
          camera.lookAt(mx+fx*Math.cos(pitch)*10,eye+Math.sin(pitch)*10,mz+fz*Math.cos(pitch)*10);
        }else{
          // Over the shoulder: a little behind and above, looking past you.
          const back=(want?(want.startsWith("bus:")?7.5:4.6):indoors?2.3:3.2)/Math.max(0.75,cameraZoom),up=(want?2.4:1.75)-pitch*2.2;
          camera.position.set(mx-fx*back,base+up,mz-fz*back);
          camera.lookAt(mx+fx*2,base+1.05+Math.sin(pitch)*3,mz+fz*2);
        }
        const fov=view==="first"?72:58,near=view==="first"?0.08:0.2;
        if(camera.fov!==fov||camera.near!==near){camera.fov=fov;camera.near=near;camera.updateProjectionMatrix();}
        FOCUS.value.set(mx,0,mz);
        if(me.char)me.char.object.visible=view!=="first";
      }else{
        if(document.pointerLockElement===renderer.domElement)document.exitPointerLock();
        if(camera.fov!==streetFov&&!overview||camera.near!==0.5){camera.fov=streetFov;camera.near=0.5;camera.updateProjectionMatrix();}
        if(me.char&&!me.char.object.visible)me.char.object.visible=true;
        camera.position.y+=motion.rise;camera.rotation.z+=motion.bank;
      }
      // The curved-world bend suits the angled views; on the ground it would tip the horizon.
      const bendX=looking||indoors?0:0.0055,bendY=looking||indoors?0:0.0012;
      if(BEND.value.x!==bendX||BEND.value.y!==bendY)BEND.value.set(bendX,bendY);
      if (overview) {
        const fit = Math.max(1, 1.25 / camera.aspect);
        camera.fov = 35;
        camera.updateProjectionMatrix();
        camera.position.set(map.cols / 2 + 8 * fit, 22 * fit, map.rows / 2 + 20 * fit);
        camera.lookAt(map.cols / 2, 0, map.rows / 2);
        me.root.visible = !!getHomeAction?.();
        playerRing.visible = false;
        rings.forEach(ring => { ring.visible = false; });
      }
      // Development only: capture scripts take over the camera for trailers.
      if (process.env.NODE_ENV === "development") (window as unknown as { __film?: (c: THREE.PerspectiveCamera, seconds: number) => void }).__film?.(camera, secs);
      playerRing.position.set(mx, 0.18 + meZ, mz);
      if (process.env.NODE_ENV === "development" && (window as unknown as { __film?: unknown }).__film) playerRing.visible = false;
      playerRing.scale.setScalar(want ? 1.7 : 1);
      camera.updateMatrixWorld();
      // Anchor the name tag just above the real head (bone position, bent like the world), so it
      // sits right in every camera view.
      const headBone = me.char?.object.getObjectByName("Head");
      if (headBone) { headBone.getWorldPosition(headPoint); bentPoint(projectedPoint, headPoint.x, headPoint.y + (want ? 0.9 : 0.56), headPoint.z); }
      else bentPoint(projectedPoint, mx, (want ? 1.5 : 1.3) + meZ, mz);
      const screen = projectedPoint.project(camera);
      const sx = (screen.x + 1) * viewportWidth / 2;
      const sy = (1 - screen.y) * viewportHeight / 2;
      moveLabel(playerLabel, Math.max(42, Math.min(viewportWidth - 42, sx)), Math.max(120, Math.min(viewportHeight - 170, sy)));
      // The nameplate's own classes already centre it above the point (no second translate).
      playerLabel.style.visibility = overview || getHomeAction?.() || viewRef.current === "first" ? "hidden" : "visible";
      shadows.update(focus);
      aimSightline(camera, mx, bentPoint(projectedPoint, mx, meZ + 0.8, mz).y, mz, indoors || overview || looking ? 0 : Math.max(0.002, THREE.MathUtils.smoothstep(raise, 0.15, 0.6)));

      // Other players.
      const seen = new Set<string>();
      for (const o of getOthers()) {
        seen.add(o.id);
        let b = others.get(o.id);
        // Serialising every player on every frame adds up in a full room: only when their record changes.
        const lookKey = b && b.avatarRef === o.avatar && b.badgeRef === (o.badge ?? null) && b.affiliationRef === o.affiliation ? b.lookKey : JSON.stringify([o.avatar,o.badge,o.username,o.affiliation]);
        if (b && b.lookKey !== lookKey) { b.dispose(); b.label.remove(); others.delete(o.id); b = undefined; }
        if (!b) {
          const label = makeNameplate(o.username ?? "player", o.affiliation);
          el.appendChild(label);
          b = Object.assign(makeBody(o.avatar, o.badge ?? null), { x: o.x / TILE, z: o.y / TILE, lookKey, label, avatarRef: o.avatar, badgeRef: o.badge ?? null, affiliationRef: o.affiliation });
          others.set(o.id, b);
          scene.add(b.root);
        }
        // Already smoothed (world-network's trail), so they are drawn exactly there and only turn gradually.
        const ddx = o.x / TILE - b.x;
        const ddz = o.y / TILE - b.z;
        if (o.walking && Math.hypot(ddx, ddz) > 0.002) {
          const turn = Math.atan2(ddx, ddz) - b.root.rotation.y;
          b.root.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-dt * 14));
        }
        b.x += ddx;
        b.z += ddz;
        b.root.position.set(b.x, (map.deck ? elevationAt(map, b.x * TILE, b.z * TILE, o.level ?? 0).z : 0) + updateHop(b, dt), b.z);
        b.root.visible = !o.car;
        const otherHead = b.char?.object.getObjectByName("Head");
        if (otherHead) { otherHead.getWorldPosition(headPoint); bentPoint(projectedPoint, headPoint.x, headPoint.y + 0.56, headPoint.z); }
        else bentPoint(projectedPoint, b.x, 1.3 + b.root.position.y, b.z);
        const labelPoint = projectedPoint.project(camera);
        const labelX = (labelPoint.x + 1) * viewportWidth / 2;
        const labelY = (1 - labelPoint.y) * viewportHeight / 2;
        moveLabel(b.label, labelX, labelY);
        let bubble = b.label.querySelector<HTMLElement>("[data-chat]");
        if (o.chat) {
          if (!bubble) {
            bubble = document.createElement("div");
            bubble.dataset.chat = "";
            bubble.className = "absolute bottom-full left-1/2 mb-1 w-max max-w-[220px] whitespace-normal -translate-x-1/2 rounded-2xl rounded-bl-md bg-white px-3 py-1.5 text-[12px] leading-snug font-semibold text-[#13203a] shadow-lg";
            b.label.appendChild(bubble);
          }
          if (bubble.textContent !== o.chat) bubble.textContent = o.chat;
        } else bubble?.remove();
        b.label.style.visibility = labelPoint.z < 1 && labelX > 0 && labelX < viewportWidth && labelY > 0 && labelY < viewportHeight && !overview && !getHomeAction?.() ? "visible" : "hidden";
        let vehicle = otherCars.get(o.id);
        if (vehicle && vehicle.model !== o.car) {
          disposeVehicle(vehicle.root);
          scene.remove(vehicle.root);
          otherCars.delete(o.id);
          vehicle = undefined;
        }
        if (o.car && !vehicle) {
          const root = new THREE.Group();
          vehicle = { model: o.car, root };
          otherCars.set(o.id, vehicle);
          scene.add(root);
          if (o.car.startsWith("bus:")) root.add(busModel(o.car.slice(4)));
          else void placeCar(root, o.car.startsWith("cab") ? o.car.replace(/^cab/, "taxi") : o.car).catch(() => {});
        }
        if (vehicle) {
          vehicle.root.position.set(b.x, 0.004, b.z);
          vehicle.root.rotation.y = -(o.heading ?? 0);
        }
        if (o.emote && b.emoteAt !== o.emote.at) {
          const { id, at } = o.emote, late = b.emoteAt === undefined && Date.now() - at > 2500;
          b.emoteAt = at;
          if (o.car || late) { /* Over before they came into view. */ }
          else if (id === "jump") { stopEmote(b); b.hop = { y: 0, v: 4.4, flipped: false }; b.char?.play("jump"); }
          else if (id === "flip") { b.hop = { y: b.hop?.y ?? 0, v: 4.6, flipped: true }; startEmote(b, "flip"); }
          else startEmote(b, id);
        }
        if (emoting.has(b) && o.walking && !b.hop) stopEmote(b);
        setWalking(b, o.walking);
        // WANTED / POLICE tags over other players, from the room's law broadcasts.
        const law = LAW_STATUS.get(o.id);
        const lawKey = law ? (law.stars >= 3 ? `w${law.stars}` : law.police ? "p" : "") : "";
        if (b.root.userData.lawKey !== lawKey) {
          const old = b.root.userData.lawTag as THREE.Object3D | undefined;
          if (old) b.root.remove(old);
          b.root.userData.lawKey = lawKey;
          b.root.userData.lawTag = undefined;
          if (lawKey) {
            const tag = sign(lawKey === "p" ? "POLICE" : `WANTED ${"★".repeat(law!.stars)}`, { bg: lawKey === "p" ? "#1f3f8a" : "#c8322d", fg: "#ffffff", w: 1.7, h: 0.32 });
            tag.position.set(0, 2.5, 0);
            b.root.add(tag);
            b.root.userData.lawTag = tag;
          }
        }
        const lawTag = b.root.userData.lawTag as THREE.Object3D | undefined;
        if (lawTag) lawTag.rotation.y = -b.root.rotation.y;
      }
      for (const [id, b] of others)
        if (!seen.has(id)) {
          b.dispose();
          b.label.remove();
          const vehicle = otherCars.get(id);
          if (vehicle) scene.remove(vehicle.root);
          if (vehicle) disposeVehicle(vehicle.root);
          otherCars.delete(id);
          others.delete(id);
        }

      const pursuit = getPolice?.();
      const tased = pursuit?.stage === "tased";
      if (tased && !wasTased) me.char?.play("die");
      if (!tased && wasTased) me.char?.play("idle");
      wasTased = Boolean(tased);
      if (pursuit) callPolice();
      policeRig?.update(secs,!!pursuit);
      // While the arrest plays live, the chasing car becomes the transport car (drawn by the rescue crew).
      responseCar.visible = !!pursuit && (london || highland || !!ukScene) && RESCUES.get("me")?.vehicle !== "police";
      if (pursuit) { POLICE_CAR.x = pursuit.car.x; POLICE_CAR.y = pursuit.car.y; POLICE_CAR.map = map.id; POLICE_CAR.at = performance.now(); }
      if (pursuit && (london || highland || !!ukScene)) {
        const cx=pursuit.car.x/TILE, cz=pursuit.car.y/TILE;
        if(Math.hypot(cx-carLast.x,cz-carLast.z)>0.01)responseCar.rotation.y=Math.atan2(-(cz-carLast.z),cx-carLast.x);
        responseCar.position.set(cx,0.004,cz); carLast.set(cx,0,cz);
      }
      responders.forEach((body,i)=>{
        const officer=pursuit?.officers[i];
        body.root.visible=!!officer;
        if(officer){
          const ox=officer.x/TILE,oz=officer.y/TILE;
          body.root.rotation.y=Math.atan2(mx-ox,mz-oz);
          body.root.position.set(ox,0,oz);
          setWalking(body,pursuit?.stage === "chasing");
        }
      });
      for (const [kind, body] of Object.entries(visitors) as [VisitorKind, Body][]) {
        const mine = VISITOR.active && VISITOR.kind === kind;
        body.root.visible = mine;
        if (!mine) continue;
        const p = body.root.position;
        if (visitorId !== VISITOR.id) { visitorId = VISITOR.id; p.set(VISITOR.startX / TILE, 0, VISITOR.startY / TILE); visitorLeftAt = 0; }
        const dx = mx - p.x, dz = mz - p.z, d = Math.hypot(dx, dz) || 1;
        if (VISITOR.leaving) {
          // Walk away from the player, then disappear.
          visitorLeftAt ||= secs;
          const step = Math.min(0.08, dt * 3.2);
          p.x -= dx / d * step; p.z -= dz / d * step;
          body.root.rotation.y = Math.atan2(-dx, -dz);
          setWalking(body, !reduce);
          if (secs - visitorLeftAt > 3.5) { VISITOR.active = false; VISITOR.leaving = false; }
        } else if (d > 1.2) {
          // Walk up to the player at a brisk pace.
          const step = Math.min(d - 1.2, dt * 3.4);
          p.x += dx / d * step; p.z += dz / d * step;
          body.root.rotation.y = Math.atan2(dx, dz);
          setWalking(body, !reduce);
        } else {
          VISITOR.arrived = true;
          body.root.rotation.y = Math.atan2(dx, dz);
          setWalking(body, false);
        }
        // Keep the name tag facing the camera whichever way they walk.
        const tag = body.root.userData.caption as THREE.Object3D | undefined;
        if (tag) tag.rotation.y = -body.root.rotation.y;
      }
      if (PANIC.version !== panicVersion) {
        panicVersion = PANIC.version;
        for (const p of panicPads) { panicRoot.remove(p.disc, p.ring, p.label); p.disc.geometry.dispose(); }
        panicPads = PANIC.pads.map((pad) => {
          const x = pad.x / TILE, z = pad.y / TILE;
          const m = new THREE.MeshStandardMaterial({ color: pad.colour, emissive: pad.colour, emissiveIntensity: 0.35, roughness: 0.6, transparent: true, opacity: 0.92, flatShading: true });
          bend(m);
          const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.35, 0.12, 8), m);
          disc.position.set(x, 0.06, z); disc.receiveShadow = true;
          const rm = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.8 });
          bend(rm);
          const ring = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.06, 4, 8), rm);
          ring.rotation.x = Math.PI / 2; ring.position.set(x, 0.14, z);
          const label = sign(pad.label, { bg: pad.colour, fg: "#ffffff", w: 2.6, h: 0.38 });
          label.position.set(x, 2.3, z);
          panicRoot.add(disc, ring, label);
          return { disc, ring, label, x, z };
        });
        // Coworkers scramble from where you stand; most head for the right answer, some guess.
        panicBots.forEach((b, i) => {
          const pick = Math.random() < 0.55 && PANIC.answer >= 0 ? PANIC.answer : Math.floor(Math.random() * Math.max(1, PANIC.pads.length));
          b.pad = pick; b.wait = secs + 0.6 + Math.random() * 4.5;
          const a = Math.random() * Math.PI * 2; b.ox = Math.cos(a) * 0.6; b.oz = Math.sin(a) * 0.6;
          b.body.root.position.set(mx + (i - 1) * 0.9, 0, mz + 0.9);
        });
      }
      panicRoot.visible = PANIC.active;
      panicPads.forEach((p, i) => {
        const right = i === PANIC.answer;
        const m = p.disc.material as THREE.MeshStandardMaterial;
        const on = Math.hypot(mx - p.x, mz - p.z) < 1.35;
        m.emissiveIntensity = PANIC.reveal ? (right ? 0.9 + 0.3 * Math.sin(secs * 8) : 0.05) : on ? 0.75 : 0.3 + 0.12 * Math.sin(secs * 4 + i);
        m.opacity = PANIC.reveal && !right ? 0.35 : 0.92;
        p.ring.scale.setScalar(PANIC.reveal && right ? 1 + 0.08 * Math.sin(secs * 10) : on ? 1.08 : 1);
        p.ring.rotation.z = secs * (on ? 2 : 0.6);
        p.label.quaternion.copy(camera.quaternion);
        p.label.position.y = 1.7 + 0.08 * Math.sin(secs * 2 + i);
      });
      for (const b of panicBots) {
        b.body.root.visible = PANIC.active && panicPads.length > 0;
        if (!b.body.root.visible) continue;
        const pad = panicPads[b.pad];
        if (!pad || secs < b.wait) { setWalking(b.body, false); b.body.root.rotation.y = Math.atan2(mx - b.body.root.position.x, mz - b.body.root.position.z); continue; }
        const p = b.body.root.position, tx = pad.x + b.ox, tz = pad.z + b.oz;
        const dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz);
        if (d > 0.08) { const step = Math.min(d, dt * 3.6); p.x += dx / d * step; p.z += dz / d * step; b.body.root.rotation.y = Math.atan2(dx, dz); }
        setWalking(b.body, d > 0.08 && !reduce);
      }
      // A patrol suspect: waits at the incident, runs from you, tires, then gets cuffed.
      const sus = PATROL.suspect;
      if (sus && !sus.gone && PATROL.active) {
        if (!suspect || suspectId !== sus.id) {
          suspect?.dispose();
          suspect = makeBody({ ...npcLook(200 + (sus.id % 17)), top: "top-blocky-hoodie-slate", topColor: "topcol-auto", hat: "hat-none", held: "held-none" }, null, true);
          scene.add(suspect.root);
          suspect.root.position.set(sus.x / TILE, 0, sus.y / TILE);
          suspectId = sus.id; fleeFrom = 0;
        }
        const p = suspect.root.position;
        suspect.root.visible = true;
        if (sus.cuffed) {
          setWalking(suspect, false);
          suspect.char?.play("cuffed");
          suspect.root.rotation.y = Math.atan2(mx - p.x, mz - p.z) + Math.PI;
        } else if (sus.fleeing) {
          fleeFrom ||= secs;
          const tired = secs - fleeFrom > 7;
          const speed = (tired ? 1.7 : 3.2) * Math.min(dt, 0.1);
          const away = Math.atan2(p.x - mx, p.z - mz);
          for (const turn of [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.4, -2.4]) {
            const a = away + turn, nx = p.x + Math.sin(a) * speed, nz = p.z + Math.cos(a) * speed;
            if (blocked(map, nx * TILE, nz * TILE)) continue;
            p.x = nx; p.z = nz; suspect.root.rotation.y = a; break;
          }
          setWalking(suspect, true);
        } else { setWalking(suspect, false); suspect.root.rotation.y = Math.atan2(mx - p.x, mz - p.z); }
        sus.x = p.x * TILE; sus.y = p.z * TILE;
      } else if (suspect) suspect.root.visible = false;
      for (const [id, crew] of ambulances) if (!RESCUES.has(id)) { crew.root.visible = false; crew.medics.forEach((m) => { m.root.visible = false; }); }
      {
        const mine = PET.tag && !carRef.current ? petFor("me", PET.tag, me.root.position.x, me.root.position.z) : petFor("me", null, 0, 0);
        if (mine) {
          if (PET.action && performance.now() - PET.actionAt > 4500) PET.action = null;
          followPet(mine, me.root.position.x, me.root.position.z, me.root.rotation.y, PET.action, PET.actionAt / 1000, dt, performance.now() / 1000);
        }
        const seenPets = new Set(["me"]);
        for (const o of getOthers()) {
          const b = others.get(o.id);
          if (!b || o.car) { petFor(o.id, null, 0, 0); continue; }
          const p = petFor(o.id, o.pet ?? null, b.x, b.z);
          if (p) { seenPets.add(o.id); followPet(p, b.x, b.z, b.root.rotation.y, null, 0, dt, performance.now() / 1000); }
        }
        for (const [id, p] of pets) if (!seenPets.has(id)) { p.pet.dispose(); pets.delete(id); }
      }
      rescueCam = null;
      for (const [id, w] of wrecks) if (!RESCUES.has(id)) { scene.remove(w); disposeVehicle(w); wrecks.delete(id); }
      for (const [id, live] of RESCUES) {
        const pathed = Boolean(live.inPath && live.outPath);
        const police = live.vehicle === "police";
        const f = pathed ? liveRescueFrame(performance.now() - live.startedAt) : rescueFrame(performance.now() - live.startedAt);
        const crew = rescueCrew(id, police ? "police" : "ambulance");
        const sx = live.stopX / TILE, sz = live.stopY / TILE;
        let ax = live.axisX, az = live.axisY, cx: number, cz: number;
        if (pathed) {
          const moving = f.phase === "departing" || f.phase === "arrived" ? "out" : "in";
          const path = moving === "out" ? live.outPath! : live.inPath!;
          const t = moving === "out" ? f.depart : f.phase === "downed" ? 0 : f.approach;
          const here = pathPoint(path, t);
          // Look a little ahead so corners turn smoothly instead of snapping.
          const ahead = pathPoint(path, Math.min(1, t + 0.04));
          const dx = ahead.x - here.x, dz = ahead.y - here.y, len = Math.hypot(dx, dz);
          if (len > 0.05) { ax = dx / len; az = dz / len; } else { ax = here.dx; az = here.dy; }
          // Keep left while driving; pull in to the kerb at the stop.
          const cruising = f.phase === "approaching" ? 1 - Math.max(0, (f.approach - 0.85) / 0.15) : f.phase === "departing" ? Math.min(1, f.depart * 8) : 0;
          cx = here.x + az * 0.7 * cruising; cz = here.y - ax * 0.7 * cruising;
          if (f.phase === "loading") { const end = pathPoint(live.inPath!, 1); ax = end.dx; az = end.dy; }
        } else {
          const along = f.phase === "downed" ? -14 : f.phase === "approaching" ? -14 + f.approach * 14 : f.depart * 18;
          cx = sx + ax * along; cz = sz + az * along;
        }
        const want = -Math.atan2(az, ax);
        if (crew.heading === null) crew.heading = want;
        let turn = want - crew.heading; turn = Math.atan2(Math.sin(turn), Math.cos(turn));
        crew.heading += turn * Math.min(1, dt * 5);
        crew.root.visible = f.phase !== "downed" && !f.complete;
        crew.root.position.set(cx, 0.004, cz);
        crew.root.rotation.y = crew.heading;
        crew.rig?.update(secs, f.phase !== "loading" || police);
        crew.rig?.openRearDoors(f.doors);
        if (id === "me" && pathed) {
          // Frame you and the vehicle together as it arrives; once you're aboard, ride with it.
          const aboard = f.phase === "departing" || f.playerInAmbulance;
          const near = Math.hypot(cx - me.root.position.x, cz - me.root.position.z) < 22;
          if (aboard) rescueCam = { x: cx, z: cz };
          else if (f.phase !== "downed" && near) rescueCam = { x: (cx + me.root.position.x) / 2, z: (cz + me.root.position.z) / 2 };
        }
        const patient = id === "me" ? me : others.get(id);
        const end = pathed ? pathPoint(live.inPath!, 1) : { dx: ax, dy: az };
        const rearX = sx - end.dx * 1.9, rearZ = sz - end.dy * 1.9;
        // A crashed car stays where it was, smoking, until the ambulance has gone.
        if (live.wreck && patient) {
          // The wreck stays exactly where the vehicle stopped, facing the way it was going.
          const exact = Number.isFinite(live.wreckX) && Number.isFinite(live.wreckY);
          const w = wreckFor(id, live.wreck, exact ? live.wreckX! / TILE : patient.root.position.x, exact ? live.wreckY! / TILE : patient.root.position.z,
            Number.isFinite(live.wreckHeading) ? -live.wreckHeading! : -Math.atan2(end.dy, end.dx), Number.isFinite(live.wreckHeading));
          (w.userData.puffs as THREE.Mesh[]).forEach((p, i) => {
            p.visible = live.wreck !== "bike";
            const t = (secs * 0.35 + p.userData.seed) % 1;
            p.position.set(0.9 + Math.sin(i * 2.1 + secs) * 0.25 * t, 0.9 + t * 2.6, Math.cos(i * 1.7) * 0.3 * t);
            p.scale.setScalar(0.5 + t * 1.6);
          });
        }
        if (patient) {
          const px = patient.root.position.x, pz = patient.root.position.z;
          // Hurt people lie still until the paramedics reach them; then they get up and are helped
          // to the doors on foot. Arrested people stand, cuffed, and are walked to the car.
          const lying = !police && f.playerOnGround;
          patient.root.rotation.z = lying ? Math.PI / 2 : 0;
          patient.root.position.y = lying ? 0.28 : 0;
          patient.root.visible = !f.playerInAmbulance;
          if (id === "me") cuffs.visible = police && !f.playerInAmbulance;
          const walking = !f.playerOnGround && !f.playerInAmbulance;
          if (walking) {
            patient.root.position.x = px + (rearX - px) * f.loading;
            patient.root.position.z = pz + (rearZ - pz) * f.loading;
            patient.root.rotation.y = Math.atan2(rearX - px, rearZ - pz);
            setWalking(patient, f.loading > 0.02 && f.loading < 0.98);
          }
          crew.medics.forEach((m, i) => {
            m.root.visible = f.crewVisible;
            if (!f.crewVisible) return;
            const side = i ? 0.55 : -0.55;
            // Walk from the vehicle to the patient, then walk beside them back to the doors.
            const reach = Math.min(1, f.stretcherApproach);
            const bx = walking ? patient.root.position.x : rearX + (px - rearX) * reach, bz = walking ? patient.root.position.z : rearZ + (pz - rearZ) * reach;
            const tx = bx + end.dy * side, tz = bz - end.dx * side;
            m.root.position.set(tx, 0, tz);
            m.root.rotation.y = walking ? patient.root.rotation.y : Math.atan2(px - tx, pz - tz);
            setWalking(m, (reach > 0 && reach < 1) || (walking && f.loading > 0.02 && f.loading < 0.98));
          });
        }
        if (f.complete) { RESCUES.delete(id); ambulances.get(id)?.medics.forEach((m) => { m.root.visible = false; }); if (patient) { patient.root.rotation.z = 0; patient.root.position.y = 0; patient.root.visible = true; } if (id === "me") cuffs.visible = false; }
      }
      if (tutor) {
        const tx=TUTOR.x/TILE, tz=TUTOR.y/TILE, p=tutor.root.position;
        const dx=tx-p.x, dz=tz-p.z, d=Math.hypot(dx,dz);
        const moving=d>0.05;
        if (moving) { const step=Math.min(d,0.05); p.x+=dx/d*step; p.z+=dz/d*step; tutor.root.rotation.y=Math.atan2(dx,dz); }
        else tutor.root.rotation.y=Math.atan2(mx-p.x,mz-p.z);
        tutor.root.visible=TUTOR.active;
        setWalking(tutor,moving&&!reduce);
      }
      syncJobs(performance.now() / 1000);
      if (courier) {
        // The courier comes in from the front door, waits by you to be signed for, then leaves.
        const door = { x: 10, z: 13.4 };
        const t = (performance.now() - COURIER.since) / 1000;
        const by = { x: mx + (mx < 10 ? 1.1 : -1.1), z: mz + 0.6 };
        courier.root.visible = COURIER.active;
        if (COURIER.active) {
          const k = COURIER.phase === "arriving" ? Math.min(1, t / 2.8) : COURIER.phase === "leaving" ? 1 - Math.min(1, t / 2.4) : 1;
          const x = door.x + (by.x - door.x) * k, z = door.z + (by.z - door.z) * k;
          const moving = COURIER.phase !== "waiting" && k > 0 && k < 1;
          courier.root.rotation.y = moving ? Math.atan2(COURIER.phase === "leaving" ? door.x - by.x : by.x - door.x, COURIER.phase === "leaving" ? door.z - by.z : by.z - door.z) : Math.atan2(mx - x, mz - z);
          courier.root.position.set(x, 0, z);
          (courier.root.userData.parcel as THREE.Object3D).visible = COURIER.phase !== "leaving";
          setWalking(courier, moving && !reduce);
          if (COURIER.phase === "leaving" && t > 2.4) COURIER.active = false;
        }
      }
      const patrols=prisonGuardPositions(Date.now()/1000);
      guardBodies.forEach((body,i)=>{const p=patrols[i];body.root.position.set(p.x/TILE,0,p.y/TILE);body.root.rotation.y=p.angle;setWalking(body,!reduce);});

      // Traffic obeys the visible signal phase and queues behind cars and
      // crossing pedestrians. Accumulated distance prevents post-red jumps.
      const roadTime = Date.now();
      updateStreetSignals(signals, roadTime);
      const crossingWalkers = london ? crossingPedestrianPoses(roadTime) : [];
      const currentTraffic: TrafficVehicle[] = traffic.map((v, i) => {
        const q = trafficPose(v);
        return { id: `ambient-${i}`, x: q.x, y: q.z, heading: Math.atan2(q.dz, q.dx), length: v.obj.userData.coach ? COACH_LENGTH : v.obj.userData.label ? BUS_LENGTH : CAR_LENGTH, width: v.obj.userData.coach ? COACH_WIDTH : v.obj.userData.label ? BUS_WIDTH : CAR_WIDTH };
      });
      cyclists.forEach((c, i) => {
        const q = cyclistPose(c);
        currentTraffic.push({ id: `cyclist-${i}`, x: q.x, y: q.z, heading: Math.atan2(q.dz, q.dx), length: bicycleLength, width: bicycleWidth });
      });
      if (PLAYER_VEHICLE.active) currentTraffic.push({ id: "player", x: PLAYER_VEHICLE.x / TILE, y: PLAYER_VEHICLE.y / TILE, heading: PLAYER_VEHICLE.heading, speed: PLAYER_VEHICLE.speed / TILE, length: PLAYER_VEHICLE.length, width: PLAYER_VEHICLE.width });
      // Every vehicle is solid: the police car and other players' cars and buses
      // join the traffic picture, so nothing drives through them.
      const solidVehicles: TrafficVehicle[] = [];
      if (responseCar.visible) solidVehicles.push({ id: "police", x: responseCar.position.x, y: responseCar.position.z, heading: -responseCar.rotation.y, length: CAR_LENGTH, width: CAR_WIDTH });
      for (const [id, vehicle] of otherCars) {
        const bus = vehicle.model.startsWith("bus:");
        solidVehicles.push({ id: `remote-${id}`, x: vehicle.root.position.x, y: vehicle.root.position.z, heading: -vehicle.root.rotation.y, length: bus ? BUS_LENGTH : CAR_LENGTH, width: bus ? BUS_WIDTH : CAR_WIDTH });
      }
      currentTraffic.push(...solidVehicles);
      const pedestrians = [...NPC_SPOTS.map(p => ({ x: p.x / TILE, y: p.y / TILE })), ...crossingWalkers.map(p => ({ x: p.x, y: p.y }))];
      if (!PLAYER_VEHICLE.active) pedestrians.push({ x: PLAYER.x / TILE, y: PLAYER.y / TILE });
      let ti = 0;
      for (const [i, v] of traffic.entries()) {
        const commuter = v.commuter ? commuterPhase(reduce ? 0 : secs, v.commuter.offset) : null;
        const own = currentTraffic[i];
        const step = reduce || commuter?.out ? 0 : ukScene ? regionalTrafficClearance(own,dt*v.speed,currentTraffic,pedestrians) : trafficMoveDistance(own, dt * v.speed, roadTime, currentTraffic, pedestrians);
        const advance=trafficAdvance(v.velocity??0,v.speed,dt,step);
        v.velocity=advance.speed;
        v.distance += advance.distance;
        const q = trafficPose(v), len = Math.hypot(q.dx, q.dz) || 1;
        v.obj.position.set(q.x, .004, q.z);
        v.obj.visible = Math.hypot(q.x-mx,q.z-mz)<44;
        own.x = q.x; own.y = q.z; own.heading = Math.atan2(q.dz, q.dx);
        if (v.commuter && commuter) {
          const driver = v.commuter.body;
          const kerb = .65 + commuter.stroll * .65;
          const x = q.x + q.dz / len * kerb, z = q.z - q.dx / len * kerb;
          driver.root.visible = commuter.out && !blocked(map, x * TILE, z * TILE);
          driver.root.position.set(x, .12, z);
          driver.root.rotation.y = Math.atan2(q.dz, -q.dx) + (commuter.stroll > 0 && !commuter.walking ? Math.PI / 2 : 0);
          setWalking(driver, commuter.walking && !reduce);
        }
        v.obj.rotation.y = Math.atan2(-q.dz, q.dx);
        const horiz = Math.abs(q.dx) > Math.abs(q.dz);
        const long = (v.obj.userData.coach ? COACH_LENGTH : v.obj.userData.label ? BUS_LENGTH : CAR_LENGTH) * TILE;
        const wide = (v.obj.userData.coach ? COACH_WIDTH : v.obj.userData.label ? BUS_WIDTH : CAR_WIDTH) * TILE;
        TRAFFIC_BOXES[ti++] = { x: q.x * TILE, y: q.z * TILE, hw: (horiz ? long : wide) / 2, hh: (horiz ? wide : long) / 2, dx: Math.sign(q.dx), dy: Math.sign(q.dz), speed: dt ? step * TILE / dt : 0 };
      }
      pizzaParcel.visible = DELIVERY_SCENE.active && DELIVERY_SCENE.carrying;
      const delivery = DELIVERY_SCENE.target;
      deliveryCustomer.root.visible = map.id === "city" && DELIVERY_SCENE.active && !!delivery && !delivery.pickup;
      pickupStack.visible = map.id === "city" && DELIVERY_SCENE.active && !!delivery?.pickup;
      if(delivery) {
        deliveryCustomer.root.position.set(delivery.x/TILE,.12,delivery.y/TILE);
        deliveryCustomer.root.rotation.y = Math.atan2(me.root.position.x-delivery.x/TILE,me.root.position.z-delivery.y/TILE);
        pickupStack.position.set(delivery.x/TILE,.05,delivery.y/TILE);
      }
      NPC_SPOTS.length = 0;
      if(deliveryCustomer.root.visible && delivery) {
        const customerName=delivery.name.split(" · ")[0];
        NPC_SPOTS.push({id:`city:resident:pizza-${customerName.toLowerCase()}`,name:customerName,x:delivery.x,y:delivery.y});
      }
      // Train passengers and city workers are people you can talk to (and befriend).
      if (trainGroup?.visible) for (const p of passengers) if (p.body.root.visible) NPC_SPOTS.push({ id: p.id, name: p.name, heading: p.heading, x: (trainGroup.position.x + p.body.root.position.x) * TILE, y: (trainGroup.position.z + p.body.root.position.z) * TILE });
      for (const c of cityCrew) NPC_SPOTS.push({ id: `city:resident:crew-${c.spot.id}`, name: crowdName(300 + cityCrew.indexOf(c)), x: c.body.root.position.x * TILE, y: c.body.root.position.z * TILE });
      ventureCharacters.forEach(({person,body})=>{
        NPC_SPOTS.push({id:`${map.id}:resident:${person.id}`,name:person.name,x:(person.x+.5)*TILE,y:(person.y+.5)*TILE});
        body.root.rotation.y=Math.atan2(me.root.position.x-body.root.position.x,me.root.position.z-body.root.position.z);
      });
      cuffs.visible = PLAYER_WORK.activity === "cuffed";
      if (PLAYER_WORK.activity) { me.walking = false; me.char?.play(PLAYER_WORK.activity); meWorking = true; } else if (meWorking) { meWorking = false; me.char?.play("idle"); }
      const deskWorker = OFFICE_WORK.active && map.kind === "office"
        ? officeWorkers.reduce<Body | null>((best, body) => !best || body.root.position.distanceToSquared(me.root.position) < best.root.position.distanceToSquared(me.root.position) ? body : best, null)
        : null;
      officeWorkers.forEach(body => {
        body.root.visible = body !== deskWorker;
        body.char?.play("typing");
      });

      for (const w of workers) {
        const far = !indoors && Math.hypot(w.spot.x - mx, w.spot.z - mz) > 34;
        w.body.root.visible = !far; w.props.visible = !far;
        if (far) continue;
        const speaking = map.id === "court" && COURT.speaker === w.spot.id;
        const gavel = w.spot.id === "judge" && now - COURT.gavelAt < 1400;
        if (w.spot.activity === "walk") setWalking(w.body, !reduce);
        else w.body.char?.play(gavel ? "hammer" : speaking ? "serve" : w.spot.activity === "lie" ? "idle" : w.spot.activity);
        if (w.spot.seatY !== undefined && w.spot.role === "juror") w.body.root.position.y = speaking ? 0 : w.spot.seatY;
        if (w.spot.patrol && !reduce) {
          // Sweep slowly up and down the concourse.
          w.t = (w.t + dt * 0.06) % 2;
          const k = w.t < 1 ? w.t : 2 - w.t;
          w.body.root.position.x = w.spot.x + (w.spot.patrol.x - w.spot.x) * k;
          w.body.root.position.z = w.spot.z + (w.spot.patrol.z - w.spot.z) * k;
          w.body.root.rotation.y = Math.atan2(w.spot.patrol.x - w.spot.x, w.spot.patrol.z - w.spot.z) + (w.t < 1 ? 0 : Math.PI);
        }
        for (const c of w.props.children) if (c.userData.steam !== undefined) { const k = ((secs * 0.6 + c.userData.steam * 0.33) % 1); c.position.y = 1.2 + k * 0.9; c.scale.setScalar(1 + k * 1.5); ((c as THREE.Mesh).material as THREE.MeshStandardMaterial).opacity = 0.55 * (1 - k); }
      }
      const onlineCount = seen.size;
      npcs.forEach((n, i) => {
        if (n.body.root.visible) NPC_SPOTS.push({ x: n.body.root.position.x * TILE, y: n.body.root.position.z * TILE, ...n.identity });
        if (STREET_CUSTODY.npcId === n.identity.id && STREET_CUSTODY.stage) {
          n.body.root.visible=STREET_CUSTODY.stage!=="transport";
          n.speech.visible=false;setWalking(n.body,false);n.defendUntil=0;n.knockedUntil=0;n.body.char?.play("idle");
          return;
        }
        if (n.knockedUntil > now) { n.speech.visible = false; return; }
        if (n.knockedUntil) { n.knockedUntil = 0; n.body.walking = false; n.body.char?.play("idle"); }
        if (n.defendUntil > now && !PLAYER_VEHICLE.active) {
          const pos = n.body.root.position, dx = mx - pos.x, dz = mz - pos.z, distance = Math.hypot(dx, dz);
          n.speech.visible = false;
          n.body.root.rotation.y = Math.atan2(dx, dz);
          if (distance > 1.25 && distance < 5) {
            const amount = Math.min(distance - 1.2, dt * 2.1);
            const x = pos.x + dx / distance * amount, z = pos.z + dz / distance * amount;
            if (!blocked(map, x * TILE, z * TILE)) pos.set(x, pos.y, z);
            setWalking(n.body, !reduce);
          } else {
            setWalking(n.body, false);
            if (distance <= 1.4 && now >= n.strikeAt && PLAYER.knockedUntil <= now) {
              // Shoving back: one push, then they square up for a moment before letting it go.
              shovePlayer(pos, n.body);
              n.defendUntil = Math.min(n.defendUntil, now + 2600);
              n.strikeAt = now + 2600;
            }
          }
          return;
        }
        if (n.defendUntil) { n.defendUntil = 0; n.body.char?.play("idle"); }
        const pose = residentPose(n.path, reduce ? 0 : residentMotionSeconds(i,Date.now()), n.offset);
        const residentActive = i < Math.max(24, residentLimit - Math.floor(onlineCount / 2));
        n.body.root.visible = residentActive && n.body.root.position.distanceToSquared(me.root.position)<42*42;
        if (!residentActive) { n.speech.visible = false; return; }
        // Offscreen residents keep following their routes; hiding only skips drawing.

        // Local crowd AI: greet a nearby player at a natural pause, face them,
        // and then return to the resident's route. It is deterministic and runs
        // in the existing frame loop, so it adds no network or model latency.
        if (n.greetUntil > now) {
          n.body.root.position.copy(n.greetingPoint);
          let target = me.root.position;
          let closest = n.body.root.position.distanceToSquared(target);
          for (const player of others.values()) {
            const distance = n.body.root.position.distanceToSquared(player.root.position);
            if (distance < closest) { closest = distance; target = player.root.position; }
          }
          n.body.root.rotation.y = Math.atan2(target.x - n.greetingPoint.x, target.z - n.greetingPoint.z);
          n.speech.visible = true;
          const frame = Math.floor(now / 300) % 3;
          n.speech.material.map = speechTextures?.[frame] ?? null;
          n.speech.position.y = 1.85 + Math.sin(secs * 5 + i) * 0.035;
          setWalking(n.body, false);
          if (!n.greeting) { n.greeting = true; n.body.char?.play("emote-yes"); }
          return;
        }
        if (n.greeting) {
          n.greeting = false;
          n.body.char?.play("idle");
        }
        const activity = map.id.startsWith("party-") && i%3!==0 ? "dance" : residentActivity(i, Date.now(), map.kind === "office");
        if (activity !== "walk") {
          if (n.activity === "walk") n.activityPoint.copy(n.body.root.position);
          n.activity = activity; n.body.root.position.copy(n.activityPoint);
          setWalking(n.body, false); n.body.char?.play(activity);
          n.speech.visible = activity === "talk";
          return;
        }
        n.activity = "walk";
        n.speech.visible = false;
        const distance = Math.hypot(pose.x-n.body.root.position.x,pose.z-n.body.root.position.z);
        const blend = distance > .001 ? Math.min(1, dt*1.1/distance) : 1;
        const rx=THREE.MathUtils.lerp(n.body.root.position.x,pose.x,blend),rz=THREE.MathUtils.lerp(n.body.root.position.z,pose.z,blend);
        if(!blocked(map,rx*TILE,rz*TILE))n.body.root.position.set(rx,0,rz);
        n.body.root.rotation.y = pose.angle;
        setWalking(n.body, pose.walking && !reduce);
        if (n.talkUntil > now) {
          n.body.root.position.copy(n.talkPoint);
          n.body.root.rotation.y = Math.atan2(n.talkTarget.x - n.talkPoint.x, n.talkTarget.z - n.talkPoint.z);
          n.speech.visible = true;
          const frame = Math.floor(now / 300) % 3;
          n.speech.material.map = speechTextures?.[frame] ?? null;
          n.speech.position.y = 1.85 + Math.sin(secs * 5 + i) * 0.035;
          setWalking(n.body, false);
          const gesture = Math.floor(now / 1150 + i) % 3 === 0;
          if (gesture !== n.talkingAnimation) {
            n.talkingAnimation = gesture;
            n.body.char?.play(gesture ? "emote-yes" : "idle");
          }
          return;
        } else if (n.talkingAnimation) {
          n.talkingAnimation = false;
          n.body.char?.play("idle");
        }
        if (!pose.walking && now >= n.nextConversation) {
          const partnerIndex = npcs.findIndex((other, otherIndex) => otherIndex > i && other.body.root.visible && other.talkUntil <= now && other.greetUntil <= now && other.body.root.position.distanceToSquared(n.body.root.position) < 5.2 * 5.2);
          if (partnerIndex >= 0) {
            const partner = npcs[partnerIndex];
            const duration = 3_200 + ((i * 337 + partnerIndex * 131) % 2_600);
            n.talkPoint.copy(n.body.root.position); n.talkTarget.copy(partner.body.root.position);
            partner.talkPoint.copy(partner.body.root.position); partner.talkTarget.copy(n.body.root.position);
            n.talkUntil = partner.talkUntil = now + duration;
            n.nextConversation = partner.nextConversation = now + 18_000 + ((i * 941 + partnerIndex * 283) % 16_000);
            n.body.root.position.copy(n.talkPoint); partner.body.root.position.copy(partner.talkPoint);
          } else n.nextConversation = now + 3_000 + ((i * 271) % 3_500);
        }
        if (!pose.walking && now >= n.nextGreeting) {
          let target = me.root.position;
          let closest = n.body.root.position.distanceToSquared(target);
          for (const player of others.values()) {
            const distance = n.body.root.position.distanceToSquared(player.root.position);
            if (distance < closest) { closest = distance; target = player.root.position; }
          }
          if (closest < 3.8 * 3.8) {
            n.greetingPoint.copy(n.body.root.position);
            n.greetUntil = now + 1_700;
            n.nextGreeting = now + 18_000 + ((i * 421) % 12_000);
            n.greeting = false;
          } else {
            n.nextGreeting = now + 4_000;
          }
        }
      });
      crossingNpcs.forEach((n, i) => {
        const pose = crossingWalkers[i];
        n.body.root.position.set(pose.x, .12, pose.y);
        n.body.root.rotation.y = Math.PI / 2 - pose.heading;
        setWalking(n.body, pose.walking && !reduce);
        NPC_SPOTS.push({ x: pose.x * TILE, y: pose.y * TILE });
      });
      for (const [i, c] of cyclists.entries()) {
        const own = currentTraffic[traffic.length + i];
        const step = reduce ? 0 : trafficMoveDistance(own, dt * 1.8, roadTime, currentTraffic, pedestrians);
        c.distance += step;
        c.moving = step > .0001;
        const q = cyclistPose(c);
        own.x = q.x; own.y = q.z; own.heading = Math.atan2(q.dz, q.dx);
        c.bike.position.set(q.x, .12, q.z);
        c.bike.rotation.y = Math.atan2(-q.dz, q.dx);
        c.body.root.position.set(q.x, .42, q.z);
        c.body.root.rotation.y = Math.atan2(q.dx, q.dz);
        const horizontal = Math.abs(q.dx) > Math.abs(q.dz);
        TRAFFIC_BOXES[ti++] = { x: q.x * TILE, y: q.z * TILE, hw: (horizontal ? bicycleLength : bicycleWidth) * TILE / 2, hh: (horizontal ? bicycleWidth : bicycleLength) * TILE / 2, dx: Math.sign(q.dx), dy: Math.sign(q.dz), speed: dt ? step * TILE / dt : 0 };
      }
      for (const v of solidVehicles) {
        const horizontal = Math.abs(Math.cos(v.heading)) >= Math.abs(Math.sin(v.heading));
        const long = (v.length ?? CAR_LENGTH) * TILE, wide = (v.width ?? CAR_WIDTH) * TILE;
        TRAFFIC_BOXES[ti++] = { id: v.id, x: v.x * TILE, y: v.y * TILE, hw: (horizontal ? long : wide) / 2, hh: (horizontal ? wide : long) / 2, dx: Math.sign(Math.cos(v.heading)), dy: Math.sign(Math.sin(v.heading)), speed: 0 };
      }
      TRAFFIC_BOXES.length = ti;

      for (const s of spinners) {
        if (s.userData.train) {
          // Riding: the train carries you; otherwise it runs to the station timetable.
          const riding = RIDE.active;
          const ride = !riding ? null : RIDE.phase === "departing" ? departFrame((now - RIDE.at) / 1000) : RIDE.phase === "boarded" ? { offset: 0, doorOpen: 1 } : arriveFrame((now - RIDE.at) / 1000);
          const train = ride ? { x: trainStop(map.cols) + ride.offset, visible: true, doorOpen: ride.doorOpen } : trainFrame(now - TRAIN_CALL.at, map.cols);
          renderer.localClippingEnabled = !riding;
          s.position.x = train.x;
          s.visible = train.visible;
          for (const door of s.children.filter(child => child.userData.slidingDoor)) {
            door.position.x = door.userData.restX + door.userData.direction * train.doorOpen * 0.5;
          }
        } else if (typeof s.userData.update === "function") s.userData.update(reduce ? 0 : secs);
        else s.rotation.z += dt * 0.05;
      }
      if (cabinDoors.length) {
        cabinDoors[0].position.x = 3.75 - LIFT_CABIN.doors * 1.45;
        cabinDoors[1].position.x = 5.25 + LIFT_CABIN.doors * 1.45;
        shaftLights.forEach((light,index) => {
          light.position.y = LIFT_CABIN.travelling ? ((index*.6-secs*LIFT_CABIN.direction*1.6)%3.6+3.6)%3.6-index*.6 : 0;
        });
      }
      updateRoom?.(now / 1000, reduce ? 0 : dt, mx, mz);
      // Doors near you are built and animated; far ones are put away. They open for other players too.
      if (doorSpots.length) { doorPeople.length = 1; doorPeople[0] = { x: mx, z: mz }; for (const b of others.values()) if (b.root.visible) doorPeople.push(b); }
      for (const spot of doorSpots) {
        const d = Math.hypot(spot.x - mx, spot.z - mz), id = spot.portal.id;
        let door = doors.get(id);
        if (!door && d < 22) {
          door = makeDoor(spot, doorAccents[Math.abs(Math.round(spot.x * 7 + spot.z * 13)) % doorAccents.length], bend);
          door.root.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = false; m.receiveShadow = true; m.customDepthMaterial = FLAT_DEPTH; } });
          world.add(door.root);
          doors.set(id, door);
        } else if (door && d > 30) { door.dispose(); doors.delete(id); door = undefined; }
        const moved = door?.update(doorPeople, dt, reduce);
        if (moved && d < 6) play(moved === "open" ? "door-open" : "door-close", soundOn());
      }
      const near = nearPortal();
      for (const r of rings) {
        const on = near?.id === r.userData.portal;
        r.scale.setScalar(on ? 1.5 + Math.sin(secs * 6) * 0.08 : 1 + Math.sin(secs * 2 + r.position.x) * 0.06);
      }
      water.position.y = -0.3 + (reduce ? 0 : Math.sin(secs * 0.8) * 0.02);
      if(!reduce) river.texture.offset.x=secs*0.002;
      // Cull character meshes, not their simulation roots or collision/witness records.
      bodyView.update(camera);
      for(const body of bodies)if(body.ambient&&body.char){
        const position=body.root.position;
        bodyBounds.min.set(position.x-1.5,position.y-.5,position.z-1.5);
        bodyBounds.max.set(position.x+1.5,position.y+3,position.z+1.5);
        body.char.object.visible=indoors||overview||bodyView.intersects(bodyBounds,{x:mx,z:mz},.5);
        restBones(body.char.object,body.root);
      }
      updateStumbles(performance.now());
      updateEmotes(performance.now(), dt);
      // Real moving shadows (high tier) only from people near you; everyone gets a soft contact shadow.
      if (visual.liveShadows && ++shadowSweep % 60 === 0) {
        for (const body of bodies) {
          const near = body === me || body.root.position.distanceToSquared(me.root.position) < 18 ** 2;
          body.root.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.castShadow = near; });
        }
      }
      // Animate nearby visible bodies only; distant residents still follow their routes.
      for (const body of bodies) if (body.char && !body.aboard && body.char.object.visible && body.root.visible && (body === me || body.root.position.distanceToSquared(me.root.position) < 28 * 28)) {
        const { x, z } = body.root.position, heading = body.root.rotation.y;
        const previous = body.motion;
        const distance = previous ? Math.hypot(x - previous.x, z - previous.z) : 0;
        const speed = characterSpeed(previous?.speed??0,distance,dt);
        const turn = previous && Number.isFinite(distance) && distance < 2 && dt > 0 ? Math.atan2(Math.sin(heading - previous.heading), Math.cos(heading - previous.heading)) / dt : 0;
        body.motion = { x, z, heading, speed };
        body.char.update(dt, reduce, { speed, turn });
      }
      if (vehicleSeatY !== null && me.char) {
        const hips = me.char.object.getObjectByName("Hips")
          ?? me.char.object.getObjectByName("mixamorigHips")
          ?? me.char.object.getObjectByName("torso");
        if (hips) {
          me.root.updateMatrixWorld(true);
          me.root.position.y += vehicleSeatY - hips.getWorldPosition(new THREE.Vector3()).y;
        }
      }
      const seatRider = (body: Body, cycle: THREE.Group, heading: number, moving: boolean, phase: number) => {
        if (!body.char) return;
        // A real pedalling clip while moving; feet resting on the pedals when coasting.
        body.char.play(moving ? "cycle" : "cycle-coast");
        void phase;
        body.root.rotation.y = heading;
        body.root.position.set(cycle.position.x - Math.sin(heading) * 0.19, 0, cycle.position.z - Math.cos(heading) * 0.19);
        body.root.updateMatrixWorld(true);
        const hip = body.char.object.getObjectByName("Hips");
        if (hip) body.root.position.y += cycle.position.y + 0.66 - hip.getWorldPosition(new THREE.Vector3()).y;
        cycle.traverse(o => { if (o.userData.bikeWheel) o.rotation.z = moving ? -phase : o.rotation.z; });
      };
      if (rideBike && riding) seatRider(me, rideBike, me.root.rotation.y, p.walking, secs * 8);
      else if (BENCH_SEAT.seat) me.char?.play("sit");
      else if (me.char && now > swingUntil && !getHomeAction?.() && !busSeated) {
        me.locomotion=locomotionClip(p.walking,me.motion?.speed??0,me.locomotion);
        me.char.play(me.locomotion);
      }
      const homeAction = getHomeAction?.();
      playerRing.visible = !overview && !homeAction && viewRef.current !== "first" && viewRef.current !== "behind" && !(process.env.NODE_ENV === "development" && (window as unknown as { __film?: unknown }).__film);
      for (const screen of homeScreens) {
        const watching = homeAction?.animation === "watch" || homeAction?.animation === "play";
        (screen.material as THREE.MeshLambertMaterial).color.set(watching ? ["#5d9ca9", "#92b870", "#bb9169", "#997ab7"][Math.floor(now / 1200) % 4] : "#609ca4");
      }
      homeProps.visible = !!homeAction;
      if (homeAction) {
        const a = homeAction;
        const time = reduce ? 0 : (now - a.started) / 1000;
        const seated = ["sit", "watch", "read", "play", "eat"].includes(a.animation);
        const sleeping = a.animation === "sleep";
        const washing = a.animation === "shower" || a.animation === "wash";
        const seat = a.seat;
        me.char?.play(a.animation === "eat" ? "eat" : a.animation === "read" ? "sit-read" : seated ? "sit" : "idle");
        me.root.position.set(a.x + a.w / 2, sleeping ? 1.0 : seated ? 0.3 : 0, a.y + (sleeping ? a.h * 0.45 : washing ? a.h * 0.55 : a.h + 0.25));
        if (a.animation === "sit" || seat) {
          const s = seat ?? a;
          me.root.position.set(s.x + s.w / 2, 0.45, s.y + s.h * 0.65);
        }
        me.root.rotation.set(sleeping ? -Math.PI / 2 : 0, sleeping ? Math.PI / 2 : Math.PI, 0);
        homeProps.position.copy(me.root.position);
        homeProps.rotation.y = Math.PI;
        held.visible = ["eat", "read", "play", "water"].includes(a.animation);
        held.position.y = 0.9 + Math.sin(time * 4) * 0.12;
        for (const [i, drop] of droplets.entries()) {
          drop.visible = washing || sleeping || a.animation === "water";
          drop.position.set(Math.sin(i * 2.4) * 0.4, washing ? 2.1 - (time * 1.5 + i * 0.13) % 1.8 : 0.5 + (time * 0.3 + i * 0.1) % 0.8, Math.cos(i * 2.4) * 0.35);
        }
        if (me.char && ["eat", "wash", "water", "play", "read"].includes(a.animation)) {
          for (const name of ["arm-left", "arm-right"]) {
            const arm = me.char.object.getObjectByName(name);
            if (arm) arm.rotation.x = -0.7 + Math.sin(time * 4) * 0.3;
          }
        }
      }
      if (deskWorker) {
        me.root.position.lerp(deskWorker.root.position, 1 - Math.exp(-dt * 8));
        me.root.rotation.y = Math.PI;
        me.char?.play("typing");
      }
      for (const c of cyclists) seatRider(c.body, c.bike, c.body.root.rotation.y, c.moving, secs * 8 + c.at * 10);
      updateUKScenery(mx,mz,overview);
      if(culling && now>=nextCull){culling.update(camera,{x:mx,z:mz},overview);if(cullParked){parkView.update(camera);const focus={x:mx,z:mz};cullParked(b=>overview||parkView.intersects(b,focus,3));}nextCull=now+80;}
      if(overview)for(const ring of rings)ring.visible=false;
      if (sightlinesReady && (london || highland || ukScene)) {
        sightlineTarget.copy(me.root.position); sightlineTarget.y += .9;
        // Keep the skyline solid in overview; normal play clears only the character's sightline.
        visibility.update(camera.position, overview ? [] : [sightlineTarget], dt);
      }
      if (want) animateVehicle(carHolder, dt, secs, phase !== "day", reduce);
      for (const vehicle of traffic) animateVehicle(vehicle.obj, dt, secs, phase !== "day", reduce);
      for (const vehicle of otherCars.values()) animateVehicle(vehicle.root, dt, secs, phase !== "day", reduce);
      if (responseCar.visible) animateVehicle(responseCar, dt, secs, phase !== "day", reduce);
      if(disco){disco.rotation.y=reduce?0:secs*.35;partyLights.forEach((light,index)=>{light.intensity=reduce?7:7+Math.sin(secs*1.8+index*Math.PI)*2;});}
      const crashTime=(now-crashedAt)/1000;sparks.visible=!reduce&&crashTime>=0&&crashTime<.75;
      if(sparks.visible){for(let i=0;i<24;i++){const angle=i*2.399,speed=1.2+(i%5)*.5;sparkPositions[i*3]=crashOrigin.x+Math.cos(angle)*crashTime*speed;sparkPositions[i*3+1]=Math.max(.05,crashOrigin.y+crashTime*(1+i%3)-crashTime*crashTime*4);sparkPositions[i*3+2]=crashOrigin.z+Math.sin(angle)*crashTime*speed;}sparksGeometry.attributes.position.needsUpdate=true;sparks.material.opacity=1-crashTime/.75;}
      renderer.info.reset();
      const renderStarted = process.env.NODE_ENV === "development" ? performance.now() : 0;
      impacts.update(reduce ? 0 : dt);
      updateCrew(reduce ? 0 : secs);
      updateDisputes();
      updatePassengers(dt, secs);
      groundBodies();
      contacts.begin();
      for (const body of bodies) {
        if (body.shadow) body.shadow.visible = false;
        const at = body.root.position;
        if (!body.char || !body.root.visible || !body.char.object.visible || body.root.parent !== scene || at.y > 0.9) continue;
        if ((at.x - mx) ** 2 + (at.z - mz) ** 2 < 900) contacts.put(at.x, surfaceTop(at.x, at.z) + 0.02, at.z, 0.86, 0.72);
      }
      for (const v of traffic) if (v.obj.visible) contacts.put(v.obj.position.x, 0.03, v.obj.position.z, (v.obj.userData.coach ? COACH_LENGTH : v.obj.userData.label ? BUS_LENGTH : CAR_LENGTH) * 1.22, 2, v.obj.rotation.y);
      for (const v of otherCars.values()) contacts.put(v.root.position.x, 0.03, v.root.position.z, CAR_LENGTH * 1.22, 2, v.root.rotation.y);
      if (want) contacts.put(carHolder.position.x, 0.03, carHolder.position.z, (want.startsWith("bus:") ? BUS_LENGTH : CAR_LENGTH) * 1.22, 2, carHolder.rotation.y);
      contacts.end();
      // Nothing is on show until the city is ready: leave the processor to the loading.
      if(!firstPaint||(sightlinesReady&&me.char)||now-start>=PATIENCE_MS)presentSceneFrame(renderer,presentation,releaseCapture,fit,visual.adaptiveResolution?adaptResolution(now,true,!firstPaint):null);
      watchSlow(now);
      if(process.env.NODE_ENV === "development") { monitorUpdate+=renderStarted-workStarted;monitorRender+=performance.now()-renderStarted; }
      if(firstPaint&&((sightlinesReady&&me.char)||now-start>=PATIENCE_MS)){firstPaint=false;arrivedAt=now;releaseCapture.ready(map.id);readyCallback.current?.();}
      if (process.env.NODE_ENV === "development" && ++monitorFrames && now - monitorAt >= 2000) {
        Object.assign(renderer.domElement.dataset, {
          graphicsFps: (monitorFrames * 1000 / (now - monitorAt)).toFixed(1),
          graphicsDraws: String(renderer.info.render.calls),
          graphicsTriangles: String(renderer.info.render.triangles),
          graphicsRatio: renderer.getPixelRatio().toFixed(2),
          graphicsUpdateMs: (monitorUpdate/monitorFrames).toFixed(2),
          graphicsRenderMs: (monitorRender/monitorFrames).toFixed(2),
          graphicsPreset: graphics,
          graphicsPhase: phase,
          graphicsWeather: weatherKind,
        });
        monitorAt = now; monitorFrames = 0;monitorUpdate=0;monitorRender=0;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    const cullableBatches:THREE.Object3D[]=[];
    // Share repeated geometry instead of expanding every copy into vertex buffers.
    // Spatial batches retain useful frustum culling across the city.
    void Promise.allSettled(jobs).then(async () => {
      if (disposed) return;
      if (london) {
        // The whole city, folded into one mesh per block and material (city-batches.ts).
        const city = await batchCity({
          roots: [world], into: scene, material: CITY, doubleMaterial: CITY_DOUBLE, style: bend, depth: FLAT_DEPTH,
          skip: (mesh) => rings.includes(mesh),
          pause: async () => { await new Promise<void>((resolve) => setTimeout(resolve, 0)); return disposed; },
        });
        if (!city || disposed) { city?.dispose(); return; }
        shadowBatches.push(city.dispose);
        cullableBatches.push(...city.meshes);
      }
      const buildingOwners=new Set<THREE.Object3D>(sightlineBuildings);
      const owners=new Map<THREE.Mesh,THREE.Object3D>();
      world.updateMatrixWorld(true);
      const groups = new Map<string, THREE.Mesh[]>();
      world.traverse((o) => {
        const m = o as THREE.Mesh;
        if(m.isMesh&&m.castShadow&&!m.customDepthMaterial)m.customDepthMaterial=FLAT_DEPTH;
        if (!m.isMesh || (m as THREE.InstancedMesh).isInstancedMesh || m.parent === water || m.userData.homeScreen || rings.includes(m) || (m as unknown as THREE.SkinnedMesh).isSkinnedMesh || Array.isArray(m.material)) return;
        let owner:THREE.Object3D|null=null;
        for(let parent=m.parent;parent;parent=parent.parent)if(buildingOwners.has(parent)){owner=parent;break;}
        if(owner)owners.set(m,owner);
        let spin = false;
        for (let a: THREE.Object3D | null = m; a; a = a.parent) if (a.userData.spin || a.userData.train || a.userData.vehicleRig) spin = true;
        if (spin || m.geometry.attributes.color) return;
        const signature = solidScenerySignature(m) ?? staticScenerySignature(m);
        if(signature === null) return;
        // These scenery meshes never move. Keep their baked world transforms
        // instead of rebuilding thousands of matrices on every render.
        m.updateMatrixWorld(true);
        m.matrixAutoUpdate = false;
        m.matrixWorldAutoUpdate = false;
        const position = new THREE.Vector3().setFromMatrixPosition(m.matrixWorld);
        const key = `${owner?.uuid??"world"}:${signature}:${Math.floor(position.x / 16)}:${Math.floor(position.z / 16)}`;
        const list = groups.get(key) ?? [];
        list.push(m);
        groups.set(key, list);
      });
      let batchStart = performance.now();
      for (const meshes of groups.values()) {
        if (disposed) return;
        const owner=owners.get(meshes[0]);
        if (meshes.length > 1) {
          if(meshes.every(mesh=>mesh.geometry===meshes[0].geometry && mesh.material===meshes[0].material)) {
            const mesh = new THREE.InstancedMesh(meshes[0].geometry, meshes[0].material, meshes.length);
            meshes.forEach((source, i) => { mesh.setMatrixAt(i, source.matrixWorld); source.removeFromParent(); });
            mesh.castShadow=meshes[0].castShadow;mesh.receiveShadow=meshes[0].receiveShadow;mesh.customDepthMaterial=meshes[0].customDepthMaterial ?? FLAT_DEPTH;
            mesh.customDistanceMaterial=meshes[0].customDistanceMaterial;
            mesh.renderOrder=meshes[0].renderOrder;mesh.layers.mask=meshes[0].layers.mask;
            mesh.visible=meshes[0].visible;mesh.frustumCulled=meshes[0].frustumCulled;
            mesh.onBeforeRender=meshes[0].onBeforeRender;mesh.onAfterRender=meshes[0].onAfterRender;
            mesh.onBeforeShadow=meshes[0].onBeforeShadow;mesh.onAfterShadow=meshes[0].onAfterShadow;
            mesh.computeBoundingSphere();
            mesh.matrixAutoUpdate = false; mesh.matrixWorldAutoUpdate = false;
            if(owner)attachWorldBatch(mesh,owner);else{scene.add(mesh);cullableBatches.push(mesh);}
          } else {
            const solid = solidScenerySignature(meshes[0]) !== null;
            const merged=solid ? mergeSolidScenery(meshes) : mergeStaticScenery(meshes);
            if(merged) {
              if(solid)batchedMaterials.add(merged.material as THREE.Material);
              for(const source of meshes) { if(source.geometry!==BOX) retiredSceneryGeometry.add(source.geometry); source.removeFromParent(); }
              if(owner)attachWorldBatch(merged,owner);else{scene.add(merged);cullableBatches.push(merged);}
            }
          }
        }
        if (performance.now() - batchStart > 4) {
          await new Promise<void>((resolve) => setTimeout(resolve, 0));
          batchStart = performance.now();
        }
      }
      // Depth is independent of facade colours: keep exact static geometry but
      // submit each building/cell once to the shadow map, with no main-pass draw.
      const shadowGroups=new Map<string,{parent:THREE.Object3D;meshes:THREE.Mesh[]}>();
      const shadowBounds=new THREE.Box3(),shadowCenter=new THREE.Vector3();
      const collectShadow=(object:THREE.Object3D)=>{
        const mesh=object as THREE.Mesh;
        if(!mesh.isMesh||!staticShadowEligible(mesh,FLAT_DEPTH))return;
        let parent:THREE.Object3D=scene;
        for(let owner=mesh.parent;owner;owner=owner.parent)if(buildingOwners.has(owner)){parent=owner;break;}
        shadowBounds.setFromObject(mesh);shadowBounds.getCenter(shadowCenter);
        const key=`${parent.uuid}:${mesh.layers.mask}:${Math.floor(shadowCenter.x/16)}:${Math.floor(shadowCenter.z/16)}`;
        const entry=shadowGroups.get(key)??{parent,meshes:[]};entry.meshes.push(mesh);shadowGroups.set(key,entry);
      };
      // London's batches are already one mesh a block; the other maps still gain from depth-only copies.
      if(!london){world.traverse(collectShadow);for(const mesh of cullableBatches)collectShadow(mesh);}
      for(const entry of shadowGroups.values()){
        if(disposed)return;
        const batch=createStaticShadowBatch(entry.meshes,FLAT_DEPTH);
        if(batch){
          shadowBatches.push(batch.dispose);
          if(entry.parent===scene){scene.add(batch.mesh);cullableBatches.push(batch.mesh);}else attachWorldBatch(batch.mesh,entry.parent);
        }
        if(performance.now()-batchStart>4){await new Promise<void>(resolve=>setTimeout(resolve,0));batchStart=performance.now();}
      }
      // In London the city material opens its own window onto the player; elsewhere buildings fade.
      if(!london)for (const group of sightlineBuildings) visibility.register(group);
      // Only authored static roots: ambient lights, leaves and meadows follow the player.
      for(const object of [...cullingRoots,...cullableBatches,...rings])if(object.parent)culling?.register(object);else culling?.forget(object);
      shadows.refresh();
      // Compile every shader behind the loading screen, so the first steps don't stutter.
      const restore=culling?.reveal();
      renderer.compile(scene,camera);
      // three's compileAsync keeps polling after the scene has been thrown away, and then fails; this stops with it.
      for(const until=performance.now()+4000;!disposed&&performance.now()<until&&renderer.info.programs?.some(program=>!(program as unknown as {isReady?:()=>boolean}).isReady?.());)await new Promise(resolve=>setTimeout(resolve,16));
      if(disposed)return;
      restore?.();
      sightlinesReady=true;
    });

    return () => {
      cancelAnimationFrame(raf);
      releaseCapture();sparksGeometry.dispose();sparks.material.dispose();
      disposed = true;
      if(process.env.NODE_ENV === "development") {
        const debugWindow=window as unknown as {__worldGraphics?:unknown};
        if(debugWindow.__worldGraphics===debugGraphics)delete debugWindow.__worldGraphics;
      }
      visibility.dispose();culling?.dispose();
      for(const dispose of shadowBatches)dispose();
      policeRig?.dispose();
      navigationTrail.dispose();
      disposeVehicle(scene);
      for (const body of bodies) body.dispose();
      for (const vehicle of traffic) if (vehicle.obj.userData.coach) vehicle.obj.userData.dispose();
      TRAFFIC_BOXES.length = 0;
      NPC_SPOTS.length = 0;
      ro.disconnect();
      renderer.domElement.removeEventListener("click", onClick);
      renderer.domElement.removeEventListener("wheel",onWheel); renderer.domElement.removeEventListener("touchstart", onTouchStart); renderer.domElement.removeEventListener("touchmove", onTouchMove); renderer.domElement.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("illuminated:fight", onFight);
      window.removeEventListener("illumed:impact", onImpact); impacts.dispose();
      window.removeEventListener("illumed:dispute-help", onDisputeHelp);
      window.removeEventListener("pointerdown", onLookDown);
      window.removeEventListener("pointermove", onLookMove);
      window.removeEventListener("pointerup", onLookUp);
      window.removeEventListener("pointercancel", onLookUp);
      if (document.pointerLockElement === canvasEl) document.exitPointerLock();
      window.removeEventListener("illumed:emote", onEmote);
      redress.current = null; emoting.clear(); emoteFx.dispose();
      window.removeEventListener("illuminated:vehicle-crash",onCrash);
      window.removeEventListener("illuminated:civilian-attack",onCivilianAttack);
      window.removeEventListener("keydown", onJumpKey);
      window.removeEventListener("illuminated:jump", onJump);
      renderer.domElement.removeEventListener("webglcontextlost",contextLost);
      presentation.dispose();
      shadows.dispose(); contacts.dispose();
      atmosphere?.dispose();
      ambience?.dispose();
      motionPreference.removeEventListener("change",motionChanged);
      sun.shadow.map?.dispose();
      renderer.dispose();
      broadcastTexture.dispose(); broadcastMaterial.dispose();
      weatherFx.dispose();
      river.dispose();
      disposeGroundStyle();
      streetscape?.userData.dispose?.();
      dressing?.dispose();
      meadow?.userData.dispose?.();
      leafDrift?.dispose();
      for (const spinner of spinners) spinner.userData.dispose?.();
      // A shader still compiling must not be checked against a context that has gone.
      renderer.debug.checkShaderErrors = false;
      renderer.forceContextLoss();
      const geometryToDispose = new Set(retiredSceneryGeometry);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (o instanceof THREE.InstancedMesh) o.dispose();
        if (m.isMesh && m.geometry !== BOX && !m.geometry.userData.shared) geometryToDispose.add(m.geometry);
      });
      geometryToDispose.forEach(geometry=>geometry.dispose());
      retiredSceneryGeometry.clear();
      for(const material of batchedMaterials)material.dispose();
      batchedMaterials.clear();
      playerLabel.remove();
      for (const other of others.values()) { other.label.remove(); other.dispose(); }
      el.removeChild(renderer.domElement);
    };
    // getMe/getOthers/getPolice/nearPortal/onGround are stable refs from the parent.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, overview, identityKey, graphics]);

  // Billboards: real upcoming hackathons and tech events on big boards around town.
  const adKey = ads.map((a) => a.id).join(",");
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene || !ads.length || (map.art !== "london" && map.art !== "highlands")) return;
    const g = new THREE.Group();
    const spots = map.art === "london" ? [[30, 18.6], [56, 18.6], [24, 62.4], [62, 62.4], [44, 36.6], [80, 36.6]] : [[30, 36.4], [50, 36.4]];
    spots.forEach(([x, z], i) => {
      const e = ads[i % ads.length];
      const when = new Date(e.start).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Europe/London" });
      const board = new THREE.Group();
      box(board, "#2a2733", -0.06, 0, -0.06, 0.06, 2.2, 0.06);
      box(board, "#13203a", -1.7, 2.1, -0.08, 1.7, 3.6, 0.02);
      const top = sign(e.hackathon ? "HACKATHON" : "TECH EVENT", { bg: "#ffd166", fg: "#13203a", w: 3.2, h: 0.32 });
      top.position.set(0, 3.38, 0.03);
      board.add(top);
      const title = sign(e.name, { bg: "#13203a", fg: "#ffffff", w: 3.2, h: 0.6 });
      title.position.set(0, 2.9, 0.03);
      board.add(title);
      const sub = sign(`${when} · ${e.where} · ${e.source}`, { bg: "#13203a", fg: "#6bc6ff", w: 3.2, h: 0.3 });
      sub.position.set(0, 2.4, 0.03);
      board.add(sub);
      board.position.set(x, 0, z);
      bendAll(board);
      g.add(board);
    });
    scene.add(g);
    return () => {
      scene.remove(g);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adKey, map]);

  return <><div ref={host} className="absolute inset-0" aria-label={`${map.name} in 3D`} role="img" />{!overview&&<HudSlot area="tr-tools" order={2} className="static"><button type="button" onClick={()=>setViewMenu(o=>!o)} aria-expanded={viewMenu} aria-label={`Camera: ${VIEW_NAMES[view]}, ${Math.round(zoom*100)}%. Change view (V)`} title="Camera (V)" className="hud-btn"><Camera className="size-[18px]" aria-hidden/></button>{viewMenu&&<div className="hud-pop top-[calc(100%+8px)] right-0 w-60 p-1.5" aria-label="Camera controls">
    <div role="menu">{VIEWS.map(v=><button key={v} type="button" role="menuitemradio" aria-checked={v===view} onClick={()=>{setView(v);setViewMenu(false);}} className={`flex w-full flex-col rounded-xl px-3 py-1.5 text-left hover:bg-[#eef3fb] ${v===view?"bg-[#e3ecfd]":""}`}><span className="text-sm font-black">{VIEW_NAMES[v]}</span><span className="text-[11px] font-semibold text-[#5b6980]">{VIEW_HINTS[v]}</span></button>)}</div>
    <div className="mt-1 flex items-center justify-between border-t border-black/10 pt-1 text-sm font-bold">
      <button type="button" aria-label="Zoom camera out" disabled={zoom<=0.75} onClick={()=>setZoom(v=>Math.max(.75,v-.15))} className="hud-btn disabled:opacity-30">−</button>
      <button type="button" aria-label="Reset camera zoom" onClick={()=>setZoom(1)} className="hud-btn">{Math.round(zoom*100)}%</button>
      <button type="button" aria-label="Zoom camera in" disabled={zoom>=1.65} onClick={()=>setZoom(v=>Math.min(1.65,v+.15))} className="hud-btn disabled:opacity-30">+</button>
    </div>
  </div>}</HudSlot>}{!overview && map.art === "london" && <CityBroadcast {...news} />}{!overview&&view==="first"&&<div className="pointer-events-none absolute top-1/2 left-1/2 z-[5] -translate-x-1/2 -translate-y-1/2" aria-hidden><div className="relative size-5"><span className="absolute top-1/2 left-0 h-0.5 w-5 -translate-y-1/2 bg-white shadow-[0_0_2px_#000]"/><span className="absolute top-0 left-1/2 h-5 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_2px_#000]"/></div></div>}{!overview&&viewHint&&(view==="first"||view==="behind")&&<div className="pointer-events-none absolute inset-x-0 top-24 z-[5] flex justify-center px-4" role="status"><p className="rounded-full bg-black/70 px-4 py-2 text-center text-xs font-bold text-white">{coarse?"Drag to look around · joystick to move":"Click to look around · Esc frees the mouse · WASD to move · ← → to turn · V to switch view"}</p></div>}</>;
}
