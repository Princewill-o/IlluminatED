import * as THREE from "three";

import { environmentPalette, type EnvironmentPhase } from "./environment-palette";

// One sky gradient for the backdrop and the fog, so distant streets melt into the sky behind them.
const atmosphere = {
  centre: { value: new THREE.Color() },
  edge: { value: new THREE.Color() },
  resolution: { value: new THREE.Vector2(1280, 720) },
};
/** Where distant streets start to fade, and where they are gone (tiles). */
export const FOG = { near: 36, far: 74 };
const declarations = `uniform vec3 uHazeCentre,uHazeEdge; uniform vec2 uHazeResolution;
vec3 cityHazeColour(){
  vec2 p=gl_FragCoord.xy/max(uHazeResolution,vec2(1.0));
  // Bright at the horizon, deepening overhead, with a slight dip towards the corners.
  float rise=smoothstep(.5,1.12,p.y+.05*(1.0-abs(p.x-.5)*2.0)-.05);
  return mix(uHazeCentre,uHazeEdge,rise);
}`;

export function atmosphereShader(shader: THREE.WebGLProgramParametersWithUniforms) {
  shader.uniforms.uHazeCentre = atmosphere.centre;
  shader.uniforms.uHazeEdge = atmosphere.edge;
  shader.uniforms.uHazeResolution = atmosphere.resolution;
  shader.fragmentShader = shader.fragmentShader
    .replace("#include <fog_pars_fragment>", `#include <fog_pars_fragment>\n${declarations}`)
    .replace("#include <fog_fragment>", THREE.ShaderChunk.fog_fragment.replace("fogColor", "cityHazeColour()"));
}

export function createAtmosphere(scene: THREE.Scene, phase: EnvironmentPhase) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute([-1,-1,0, 3,-1,0, -1,3,0],3));
  const material = new THREE.ShaderMaterial({
    uniforms: { uHazeCentre: atmosphere.centre, uHazeEdge: atmosphere.edge, uHazeResolution: atmosphere.resolution },
    depthWrite: false, depthTest: false,
    vertexShader: "void main(){gl_Position=vec4(position.xy,1.0,1.0);}",
    fragmentShader: `${declarations}\nvoid main(){gl_FragColor=vec4(cityHazeColour(),1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  });
  const sky = new THREE.Mesh(geometry, material);
  sky.name = "Sky gradient";
  sky.frustumCulled = false; sky.renderOrder = -10000;
  scene.add(sky);
  const colour = new THREE.Color();
  const tinted = new THREE.Color();
  /** `tint` washes the sky toward a weather colour (white for snow, grey for rain). */
  const update = (next: EnvironmentPhase, haze: number, dt: number, tint?: { colour: string; amount: number }) => {
    const tone = environmentPalette(next), blend = dt === Infinity ? 1 : 1-Math.exp(-Math.min(.1,dt)*1.5);
    if (tint) tinted.set(tint.colour);
    atmosphere.centre.value.lerp(tint ? colour.set(tone.fog).lerp(tinted, tint.amount) : colour.set(tone.fog), blend);
    atmosphere.edge.value.lerp(tint ? colour.set(tone.fogEdge).lerp(tinted, tint.amount * .8) : colour.set(tone.fogEdge), blend);
    if (scene.background instanceof THREE.Color) scene.background.copy(atmosphere.centre.value);
    if (scene.fog instanceof THREE.Fog) {
      scene.fog.color.copy(atmosphere.centre.value);
      scene.fog.near = FOG.near - haze*18;
      scene.fog.far = FOG.far - haze*26;
    }
  };
  update(phase,0,Infinity);
  return { update,
    resize: (width: number, height: number) => atmosphere.resolution.value.set(width,height),
    dispose: () => { sky.removeFromParent(); geometry.dispose(); material.dispose(); },
  };
}
