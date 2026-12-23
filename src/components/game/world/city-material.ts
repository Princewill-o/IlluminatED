import * as THREE from "three";

/**
 * One material for everything solid in the open city: buildings, trees, kerbs, street furniture.
 *
 * Colours live on the vertices, so whole blocks draw in a single call. The vertex alpha says how a
 * surface behaves (scripts/world/optimise-city-models.mjs writes the same codes into the models):
 *   1.00 plain · 0.75 leaves, swaying a little · 0.50 window, some light up after dark · 0.25 lamp glass
 *
 * Anything standing between the camera and the player melts away (cutawayShader), so tall blocks
 * can never hide you and no building needs its own draw call to fade.
 */
export const SURFACE_CODE = { plain: 1, leaves: 0.75, window: 0.5, lamp: 0.25 } as const;

export const CITY_LIGHT = {
  /** 0 by day, about .6 at dusk, 1 at night. */
  night: { value: 0 },
  time: { value: 0 },
  /** The player in camera space (x, y, depth); w is 0 for off, up to 1 when a building is in the way. */
  sightline: { value: new THREE.Vector4(0, 0, 1e6, 0) },
  /** Where the player stands (tiles). */
  stand: { value: new THREE.Vector2() },
};

/**
 * Clears the way to the player. Two things melt away in a fine dither: whatever touches the narrow
 * window around you, and, when a building stands between you and the camera, everything south of
 * you above knee height, like lifting the front off a doll's house.
 */
export function cutawayShader(shader: THREE.WebGLProgramParametersWithUniforms) {
  shader.uniforms.uSightline = CITY_LIGHT.sightline;
  shader.uniforms.uStand = CITY_LIGHT.stand;
  shader.vertexShader = shader.vertexShader
    .replace("#include <common>", "#include <common>\nvarying vec3 vCityPoint;\nvarying vec3 vCityView;")
    .replace("#include <begin_vertex>", `#include <begin_vertex>
      vec4 cityPoint = vec4( transformed, 1.0 );
      #ifdef USE_INSTANCING
        cityPoint = instanceMatrix * cityPoint;
      #endif
      vCityPoint = ( modelMatrix * cityPoint ).xyz;`)
    .replace("#include <fog_vertex>", "#include <fog_vertex>\nvCityView = -mvPosition.xyz;");
  shader.fragmentShader = shader.fragmentShader
    .replace("#include <common>", `#include <common>
      uniform vec4 uSightline;
      uniform vec2 uStand;
      varying vec3 vCityPoint;
      varying vec3 vCityView;`)
    .replace("#include <clipping_planes_fragment>", `#include <clipping_planes_fragment>
      if ( uSightline.w > 0.001 && vCityPoint.y > 0.45 && vCityView.z < uSightline.z - 0.6 ) {
        // Compared on the player's depth plane, so the window keeps its size on screen.
        vec2 aside = -vCityView.xy * ( uSightline.z / max( 0.1, vCityView.z ) ) - uSightline.xy;
        float open = vCityPoint.y > 0.9 ? 1.0 - smoothstep( 0.9, 1.9, length( aside * vec2( 0.9, 1.0 ) ) ) : 0.0;
        open = max( open, max( 0.0, uSightline.w - 0.01 ) * smoothstep( 0.5, 0.9, vCityPoint.z - uStand.y ) );
        // Foreground clutter (a road sign, a treetop) never sits between the lens and the street.
        open = max( open, 1.0 - smoothstep( 0.4, 0.58, vCityView.z / uSightline.z ) );
        if ( open * 1.01 > fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) ) ) discard;
      }`);
}

/** The shader part on its own, so tests can check it against three's own chunks. */
export function citySurfaceShader(shader: THREE.WebGLProgramParametersWithUniforms) {
  shader.uniforms.uCityNight = CITY_LIGHT.night;
  shader.uniforms.uCityTime = CITY_LIGHT.time;
  cutawayShader(shader);
  shader.vertexShader = shader.vertexShader
    .replace("#include <common>", "#include <common>\nuniform float uCityTime;\nvarying float vSurface;")
    .replace("#include <begin_vertex>", `#include <begin_vertex>
      vSurface = 1.0;
      #if defined( USE_COLOR_ALPHA )
        vSurface = color.a;
      #endif
      if ( vSurface > 0.7 && vSurface < 0.8 )
        transformed.xz += vec2( sin( uCityTime * 1.1 + vCityPoint.x * 0.7 + vCityPoint.z ), cos( uCityTime * 0.9 + vCityPoint.z * 0.8 ) ) * 0.022 * max( 0.0, vCityPoint.y - 0.8 );`);
  shader.fragmentShader = shader.fragmentShader
    .replace("#include <common>", `#include <common>
      uniform float uCityNight;
      varying float vSurface;
      float cityHash( vec3 p ) { return fract( sin( dot( p, vec3( 12.9898, 78.233, 37.719 ) ) ) * 43758.5453 ); }
      float cityNoise( vec3 p ) {
        vec3 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f );
        vec2 o = vec2( 0.0, 1.0 );
        return mix(
          mix( mix( cityHash( i ), cityHash( i + o.yxx ), f.x ), mix( cityHash( i + o.xyx ), cityHash( i + o.yyx ), f.x ), f.y ),
          mix( mix( cityHash( i + o.xxy ), cityHash( i + o.yxy ), f.x ), mix( cityHash( i + o.xyy ), cityHash( i + o.yyy ), f.x ), f.y ), f.z );
      }`)
    .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
      if ( vSurface < 0.6 ) {
        if ( vSurface > 0.4 ) {
          // Rooms light up in soft patches across a building, so no pane is ever cut in half.
          float habit = cityNoise( vCityPoint * vec3( 0.55, 0.62, 0.55 ) );
          vec3 warm = mix( vec3( 1.0, 0.60, 0.24 ), vec3( 1.0, 0.82, 0.50 ), cityNoise( vCityPoint.zxy * 0.4 ) );
          float on = ( 0.12 + 0.88 * smoothstep( 0.32, 0.56, habit ) ) * uCityNight;
          totalEmissiveRadiance += warm * on * 0.95;
          diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.12, 0.2, 0.34 ), uCityNight * 0.6 );
        } else totalEmissiveRadiance += vec3( 1.0, 0.72, 0.36 ) * ( 0.12 + uCityNight * 1.6 );
      }`);
}

export function createCityMaterial(style: (material: THREE.Material) => void, side: THREE.Side = THREE.FrontSide) {
  const material = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side });
  material.name = side === THREE.DoubleSide ? "city-flat-double" : "city-flat";
  material.onBeforeCompile = citySurfaceShader;
  material.customProgramCacheKey = () => "city-flat-v1";
  style(material);
  return material;
}

const view = new THREE.Vector3();
/** Points the see-through window at the player. `open` 0 closes it (overview, first person). */
export function aimSightline(camera: THREE.Camera, x: number, y: number, z: number, open: number) {
  view.set(x, y, z).applyMatrix4(camera.matrixWorldInverse);
  CITY_LIGHT.stand.value.set(x, z);
  CITY_LIGHT.sightline.value.set(view.x, view.y, -view.z, open);
}
