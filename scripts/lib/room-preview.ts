import * as THREE from "three";

import { buildCharacter, npcLook } from "../../src/components/game/char3d";
import { buildRoom } from "../../src/components/game/world/interiors";
import type { SignOptions } from "../../src/components/game/world/interiors/kit";
import { WORKPLACES } from "../../src/game/core/careers";
import { roleWorkplaceMap } from "../../src/game/core/client-jobs";
import { partyMap } from "../../src/game/core/party";
import { ROLES } from "../../src/game/core/roles";
import { venueMap } from "../../src/game/core/venues";
import * as W from "../../src/game/core/world";

/** The page behind scripts/preview-room.mjs. */
function mapFor(id: string): W.WorldMap | null {
  if (id.startsWith("workplace-")) return W.workplaceMap(id.slice(10));
  // Any employer office, by a made-up slug ending in its sector: office-acme-finance.
  if (id.startsWith("office-") && id !== "office-sample") return W.officeMap({ slug: id.slice(7), name: "Sample Studio", sector: id.split("-").at(-1)!, accent: ["#4f86ff", "#c8503f", "#2f8f6b", "#7c3eb4"][id.length % 4] } as Parameters<typeof W.officeMap>[0]);
  if (id.startsWith("role-")) { const role = ROLES.find((r) => `role-${r.id}` === id); return role ? roleWorkplaceMap(id, role.title, role.colour) : null; }
  if (id.startsWith("venue-")) return venueMap(id);
  if (id.startsWith("hotel-")) return W.hotelMap(id);
  if (id.startsWith("university-")) return W.universityInteriorMap(id.slice(11));
  if (id.startsWith("station-")) return W.stationMap(id.slice(8));
  if (id.startsWith("party-")) return partyMap(id.slice(6));
  if (id.startsWith("lift-cabin")) return W.liftCabinMap(id);
  const plain: Record<string, () => W.WorldMap> = { "venture-hub": W.ventureMap, supermarket: W.supermarketMap, hospital: W.hospitalMap, court: W.courtMap, "police-station": W.policeStationMap, prison: W.prisonMap, "study-lobby": W.studyLobbyMap, garage: W.garageMap, tutorial: W.tutorialMap, home: () => W.homeMap(0), "office-sample": () => W.officeMap({ slug: "sample", name: "Sample Studio", accent: "#4f86ff" } as Parameters<typeof W.officeMap>[0]) };
  return plain[id]?.() ?? null;
}
void WORKPLACES;
function sign(text: string, o: SignOptions) {
  const c = document.createElement("canvas"); c.height = 96; c.width = Math.round((o.w / o.h) * 96);
  const g = c.getContext("2d")!; g.fillStyle = o.bg; g.fillRect(0, 0, c.width, 96); g.fillStyle = o.fg; g.textAlign = "center"; g.textBaseline = "middle";
  let size = 46; do g.font = `800 ${size}px system-ui, sans-serif`; while (g.measureText(text).width > c.width * 0.92 && (size -= 3) > 10);
  g.fillText(text, c.width / 2, 50);
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(o.w, o.h), new THREE.MeshBasicMaterial({ map, toneMapped: false }));
}
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(1100, 720); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.addEventListener("DOMContentLoaded", () => document.body.append(renderer.domElement));
if (document.body) document.body.append(renderer.domElement);

(window as unknown as { shoot: unknown }).shoot = async (id: string, near: boolean, at: string) => {
  const map = mapFor(id); if (!map) return false;
  const room = buildRoom(map, sign); if (!room) return false;
  const scene = new THREE.Scene(); scene.background = new THREE.Color("#1d1a2b"); scene.add(room.root);
  scene.add(new THREE.AmbientLight("#ffffff", 0.55), new THREE.HemisphereLight("#fff8ec", "#b8b5ab", 1.15));
  const sun = new THREE.DirectionalLight("#fff5df", 1.9), S = Math.max(map.cols, map.rows) * 0.75;
  sun.position.set(map.cols / 2 - 9, 22, map.rows / 2 + 12); sun.target.position.set(map.cols / 2, 0, map.rows / 2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04;
  Object.assign(sun.shadow.camera, { left: -S, right: S, top: S, bottom: -S, near: 1, far: 70 }); scene.add(sun, sun.target);
  const [px, pz] = at ? at.split(",").map(Number) : [map.spawn.x / 32, map.spawn.y / 32];
  const people: [number, number][] = [[px, pz]];
  map.tiles.forEach((row, z) => [...row].forEach((ch, x) => { if (ch === "c" && people.length < 9) people.push([x + 0.5, z + 0.5]); }));
  for (const [i, [x, z]] of people.entries()) { const p = await buildCharacter(npcLook(i * 7 + 3), 1.25 * 0.96); p.play("idle"); p.update(0.1, true); p.object.position.set(x, 0, z); if (i) p.object.rotation.y = Math.PI; scene.add(p.object); }
  room.update(3, 0.016, px, pz);
  const camera = new THREE.PerspectiveCamera(30, 1100 / 720, 0.5, 200);
  if (near) { camera.position.set(px, 8.2, pz + 10.4); camera.lookAt(px, 0.5, pz); }
  else { const cx = map.cols / 2, cz = map.rows / 2, r = Math.max(map.cols / 1.45, map.rows) * 1.2 + 4; camera.position.set(cx, r * 1.18, cz + r * 0.98); camera.lookAt(cx, 0, cz + 0.6); }
  renderer.render(scene, camera);
  renderer.shadowMap.needsUpdate = true;
  return true;
};
