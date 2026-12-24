import fs from "node:fs";
import vm from "node:vm";
import * as THREE from "three";
import * as BufferGeometryUtils from "three/examples/jsm/utils/BufferGeometryUtils.js";
import ts from "typescript";

import { projectData } from "./project-data.mjs";

/** Loads every room map and the code that draws them, without a browser. */
export async function loadRooms() {
  const W = projectData("src/game/core/world.ts"), { venueMap } = projectData("src/game/core/venues.ts"), { partyMap } = projectData("src/game/core/party.ts");
  const { roleWorkplaceMap } = projectData("src/game/core/client-jobs.ts"), { ROLES } = projectData("src/game/core/roles.ts"), { WORKPLACES } = projectData("src/game/core/careers.ts");
  const dir = "src/components/game/world/interiors/", cache = new Map();
  const load = (name) => {
    if (cache.has(name)) return cache.get(name);
    const exports = {}; cache.set(name, exports);
    vm.runInNewContext(ts.transpileModule(fs.readFileSync(`${dir}${name}.ts`, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, {
      exports, console, Math, Number, Array, Object, Map, Set, Float32Array, JSON, String,
      require: (n) => n === "three" ? THREE : n.endsWith("BufferGeometryUtils.js") ? BufferGeometryUtils : n.startsWith("@/") ? projectData(`src/${n.slice(2)}${n.endsWith(".json") ? "" : ".ts"}`) : load(n.replace(/^\.\//, "")),
    }, { filename: `${dir}${name}.ts` });
    return exports;
  };
  const { buildRoom } = load("index"), { fitProblems } = load("kit");
  const cityRooms = new Set(W.CITY.portals.filter((p) => p.to.kind === "map").map((p) => p.to.mapId));
  const rooms = [
    ...WORKPLACES.map((w) => W.workplaceMap(w.id)), W.ventureMap(), W.officeMap({ slug: "sample", name: "Sample Studio", accent: "#4f86ff" }),
    ...ROLES.map((r) => roleWorkplaceMap(`role-${r.id}`, r.title, r.colour)),
    ...[...cityRooms].filter((id) => id.startsWith("venue-")).map(venueMap), W.supermarketMap(),
    W.hospitalMap(), W.courtMap(), W.policeStationMap(), W.prisonMap(), W.studyLobbyMap(), ...["ucl", "imperial", "kcl", "lse"].map(W.universityInteriorMap),
    W.hotelMap("hotel-0"), W.hotelMap("hotel-1"), W.homeMap(0), W.garageMap(), partyMap("city"), W.tutorialMap(), W.stationMap("oxford"), W.stationMap("bank"),
  ].filter(Boolean);
  return { rooms, build: buildRoom, fitProblems };
}
