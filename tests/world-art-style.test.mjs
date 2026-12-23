import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import vm from "node:vm";
import { createRequire } from "node:module";
import path from "node:path";
import ts from "typescript";
import { projectData } from "../scripts/lib/project-data.mjs";
const require=createRequire(import.meta.url), THREE=require("three");
const context=new Proxy({}, {get:()=>()=>{}});
const document={createElement:()=>({width:0,height:0,getContext:()=>context})};
function load(file) {
  const exports={};
  const js=ts.transpileModule(fs.readFileSync(file,"utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText;
  vm.runInNewContext(js,{exports,document,require:name=>name==="three"?THREE:name.startsWith("three/")?require(name):name.endsWith(".json")?JSON.parse(fs.readFileSync(path.resolve(path.dirname(file),name),"utf8")):name.startsWith(".")?load(path.resolve(path.dirname(file),name+".ts")):projectData(name.replace("@/","src/")+".ts")});
  return exports;
}
const {riverGeometry,riverSurface}=load("src/components/game/world/water-style3d.ts");
const {addStreetscape}=load("src/components/game/world/streetscape3d.ts");
const {groundChunks,shadeMap,surfaceAt,groundShader}=load("src/components/game/world/city-ground.ts");
const {dressCity,signposts,boatRuns,arrowTo}=load("src/components/game/world/city-dressing.ts");
const {addMeadow}=load("src/components/game/world/meadow3d.ts");
const {londonEye}=load("src/components/game/world/london-eye3d.ts");

test("London Eye capsules remain upright, supports stay fixed and geometry stays bounded",()=>{
  const eye=londonEye(10,20,6,4), pods=eye.getObjectByName("capsule-glass"), supports=eye.getObjectByName("fixed-a-frame-supports");
  assert.equal(pods.count,32);
  const supportRotation=supports.quaternion.clone();
  let draws=0,triangles=0;const geometries=new Set();
  eye.traverse(o=>{if(!o.isMesh)return;draws++;geometries.add(o.geometry);triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3*(o.isInstancedMesh?o.count:1);});
  assert.ok(draws<=18);assert.ok(triangles<18000,`${triangles} triangles`);
  for(const seconds of [0,13,90,180]) {
    eye.userData.update(seconds);eye.updateMatrixWorld(true);
    assert.ok(supports.quaternion.equals(supportRotation));
    const instance=new THREE.Matrix4();pods.getMatrixAt(0,instance);
    const world=new THREE.Matrix4().multiplyMatrices(pods.matrixWorld,instance);
    const vertical=new THREE.Vector3(0,1,0).transformDirection(world);
    assert.ok(vertical.distanceTo(new THREE.Vector3(0,1,0))<1e-6);
    const bounds=new THREE.Box3().setFromObject(eye, true);
    if(seconds===0) assert.ok(bounds.min.x>=10&&bounds.max.x<=16&&bounds.min.z>=20&&bounds.max.z<=24);
  }
  let disposals=0;for(const geometry of geometries)geometry.addEventListener("dispose",()=>disposals++);
  eye.userData.dispose();eye.userData.dispose();assert.equal(disposals,geometries.size);
});
test("water covers only river tiles and leaves sunken entrances dry",()=>{
  const geometry=riverGeometry(["wXX","-ww"]),p=geometry.getAttribute("position");
  assert.equal(p.count,18);
  for(let i=0;i<p.count;i+=6){const x=Math.min(...Array.from({length:6},(_,j)=>p.getX(i+j))),z=Math.min(...Array.from({length:6},(_,j)=>p.getZ(i+j)));assert.equal(["wXX","-ww"][z][x],"w");}
  const river=riverSurface("night",112,88);assert.equal(river.material.transparent,false);assert.equal(river.texture.image.width,256);river.dispose();geometry.dispose();
});

test("meadow geometry is bounded, grounded on lawns and leaves routes unchanged",()=>{
  const {CITY}=projectData("src/game/core/world.ts");
  const before=JSON.stringify(CITY.tiles);
  for(const mobile of [false,true]) {
    const group=addMeadow(new THREE.Group(),CITY,mobile);
    assert.ok(group.userData.tuftCount>0);
    assert.ok(group.userData.tuftCount<=(mobile?2400:7000));
    const matrix=new THREE.Matrix4(),position=new THREE.Vector3();
    group.traverse(mesh=>{
      if(!mesh.isInstancedMesh)return;
      for(let i=0;i<mesh.count;i++){
        mesh.getMatrixAt(i,matrix);position.setFromMatrixPosition(matrix);
        assert.equal(CITY.tiles[Math.floor(position.z)][Math.floor(position.x)],"g");
        assert.ok(Math.abs(position.y-.052)<1e-6);
      }
    });
    group.userData.dispose();
  }
  assert.equal(JSON.stringify(CITY.tiles),before);
});
test("planting shares a few shapes, stands on its own tiles and leaves navigation alone",()=>{
  const {CITY}=projectData("src/game/core/world.ts");
  const before=JSON.stringify([CITY.tiles,CITY.portals]);
  const material=new THREE.MeshLambertMaterial({vertexColors:true});
  const group=addStreetscape(new THREE.Group(),CITY,material),geometries=new Set();let triangles=0;
  group.traverse(o=>{if(!o.isMesh)return;geometries.add(o.geometry);assert.equal(o.material,material);triangles+=o.geometry.index.count/3;
    assert.equal(CITY.tiles[Math.floor(o.position.z)][Math.floor(o.position.x)],"T");
    const c=o.geometry.attributes.color;assert.equal(c.itemSize,4,"the fourth number says how the surface behaves");});
  assert.equal(JSON.stringify([CITY.tiles,CITY.portals]),before);
  assert.ok(group.userData.treeCount>=250);assert.ok(geometries.size<=9);assert.ok(triangles<130000, `triangle count: ${triangles}`);
  let disposals=0;for(const geometry of geometries)geometry.addEventListener("dispose",()=>disposals++);
  group.userData.dispose();group.userData.dispose();assert.equal(disposals,geometries.size);
});
test("ground slabs cover every dry tile once, at the height people walk on, with far fewer triangles",()=>{
  const {CITY}=projectData("src/game/core/world.ts");
  const covered=new Uint8Array(CITY.cols*CITY.rows);let triangles=0;
  for(const {geometry} of groundChunks(CITY.tiles)){
    const p=geometry.getAttribute("position");triangles+=p.count/3;
    assert.equal(geometry.getAttribute("color").count,p.count);
    for(let i=0;i<p.count;i+=6){
      const xs=[0,1,2,3,4,5].map(k=>p.getX(i+k)),zs=[0,1,2,3,4,5].map(k=>p.getZ(i+k)),ys=[0,1,2,3,4,5].map(k=>p.getY(i+k));
      if(Math.max(...ys)-Math.min(...ys)>1e-6)continue; // a kerb or river wall
      const x0=Math.round(Math.min(...xs)),x1=Math.round(Math.max(...xs)),z0=Math.round(Math.min(...zs)),z1=Math.round(Math.max(...zs));
      assert.ok(z1-z0<=2,"short enough to follow the curve");
      const s=surfaceAt(CITY.tiles,x0,z0);
      if(!s||Math.abs(ys[0]-s.y)>1e-6)continue; // the pale lip on a kerb
      for(let z=z0;z<z1;z++)for(let x=x0;x<x1;x++)covered[z*CITY.cols+x]++;
    }
    geometry.dispose();
  }
  for(let z=0;z<CITY.rows;z++)for(let x=0;x<CITY.cols;x++)assert.equal(covered[z*CITY.cols+x],CITY.tiles[z][x]==="w"?0:1,`${x},${z} (${CITY.tiles[z][x]})`);
  assert.ok(triangles<70000,`${triangles} triangles`);
});
test("shade gathers beside buildings and fades in the open",()=>{
  const tiles=["gggggggg","gXXggggg","gXXggggg","gggggggg","gggggggg"];
  const shade=shadeMap(tiles),at=(x,z)=>shade.image.data[Math.floor(z*2)*tiles[0].length*2+Math.floor(x*2)];
  assert.ok(at(3.1,1.6)>at(4.1,1.6)&&at(4.1,1.6)>=at(6.6,1.6));assert.equal(at(7.5,4.5),0);
  shade.dispose();
  const shader={uniforms:{},vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader};
  groundShader(shader,shade,new THREE.Vector2(8,5));
  assert.ok(shader.fragmentShader.includes("uShadeMap")&&shader.vertexShader.includes("vGround = position.xz"));
});
test("finger signs hang on real lamp posts and point the right way; boats keep to open water",()=>{
  const {CITY}=projectData("src/game/core/world.ts"),{cityAreas}=projectData("src/game/core/map-guide.ts");
  assert.equal(arrowTo(5,0),"→");assert.equal(arrowTo(0,-5),"↑");assert.equal(arrowTo(-5,5),"↙");
  const posts=signposts(CITY),areas=new Map(cityAreas().map(a=>[a.name,a]));
  assert.ok(posts.length>=8);
  for(const post of posts){
    assert.equal(CITY.tiles[post.y][post.x],"L");
    assert.ok(post.boards.length>=2&&post.boards.length<=3);
    for(const board of post.boards){const a=areas.get(board.name);assert.ok(board.text.startsWith(arrowTo(a.x-post.x,a.y-post.y)));}
  }
  const {runs,centre}=boatRuns(CITY);
  assert.ok(runs.length>=4);
  for(const run of runs)for(let x=run.from;x<=run.to;x+=.5)for(const d of [-1,0,1])assert.equal(CITY.tiles[Math.floor(centre(x)+d)][Math.floor(x)],"w",`boat at ${x}`);
  const world=new THREE.Group(),dressing=dressCity(world,CITY,{material:new THREE.MeshLambertMaterial(),cloth:new THREE.MeshLambertMaterial(),sign:()=>new THREE.Object3D()});
  dressing.update(3,.016,147,97);dressing.update(200,.016,60,20);
  const moving=world.getObjectByName("Boats, birds and balloons");
  assert.equal(moving.children.length,3,"one draw call each");
  for(const mesh of moving.children)assert.ok([...mesh.instanceMatrix.array].every(Number.isFinite));
  dressing.dispose();
});
