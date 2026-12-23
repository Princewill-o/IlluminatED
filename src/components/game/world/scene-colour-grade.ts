/** Apply the miniature palette in linear HDR, before tone mapping. */
export const sceneColourGrade = `vec4 sceneColourGrade(vec4 c,vec2 uv){
float l=dot(c.rgb,vec3(.2126,.7152,.0722));
// Linear HDR split toning: warm highlights, faintly cool shade.
float highlight=smoothstep(.25,1.8,l);
c.rgb*=mix(vec3(.98,.99,1.04),vec3(1.03,1.0,.97),highlight);
l=dot(c.rgb,vec3(.2126,.7152,.0722));
// Richer colour: a touch more saturation than the raw render.
c.rgb=mix(vec3(l),c.rgb,1.1);
vec2 p=uv*(1.0-uv.yx);float edge=clamp(pow(16.0*p.x*p.y,.12),0.0,1.0);
c.rgb*=mix(.96,1.0,edge);return vec4(max(c.rgb,vec3(0.0)),c.a);}`;

/** Fold the same grade into OutputPass, avoiding another full-resolution target
 * read/write. Keep the tone mapping and colour-space conversion after it. */
export function gradedOutputShader(fragmentShader: string) {
  return fragmentShader
    .replace("void main()", `${sceneColourGrade}\nvoid main()`)
    .replace(
      "gl_FragColor = texture2D( tDiffuse, vUv );",
      "gl_FragColor = sceneColourGrade( texture2D( tDiffuse, vUv ), vUv );",
    );
}
