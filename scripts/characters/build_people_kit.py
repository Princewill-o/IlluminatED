#!/usr/bin/env python3
"""Builds public/world3d/people/people.bin: IlluminatED's own big-headed low-poly people.

  pip install numpy
  python3 scripts/characters/build_people_kit.py <folder with Casual_2.gltf and W_Casual.gltf>

Every shape here is modelled by this script: a rounded-box head, a small pear-shaped body, stubby
legs and mitten hands, then hair, hats, glasses and clothes fitted over them. Only the everyday
movements (idle, walk, run, wave) come from Quaternius' CC0 Modular Men/Women packs, moved onto
these proportions; the rest are posed in people_clips.py.
Each vertex is tagged with a colour slot (skin, hair, top, trim...) so the game can dye any piece.
The game merges the chosen pieces into ONE mesh with ONE shared material per character.
"""
import base64, json, math, os, struct, sys
import numpy as np

SRC = sys.argv[1]
OUT = os.path.join(os.path.dirname(__file__), "../../public/world3d/people")
FPS = 20

JOINTS = [  # name, source joint, parent
    ("Hips", "Hips", None), ("Spine", "Abdomen", "Hips"), ("Spine1", "Torso", "Spine"), ("Spine2", "Chest", "Spine1"),
    ("Neck", "Neck", "Spine2"), ("Head", "Head", "Neck"),
    ("LeftShoulder", "Shoulder.L", "Spine2"), ("LeftArm", "UpperArm.L", "LeftShoulder"), ("LeftForeArm", "LowerArm.L", "LeftArm"), ("LeftHand", "Wrist.L", "LeftForeArm"),
    ("RightShoulder", "Shoulder.R", "Spine2"), ("RightArm", "UpperArm.R", "RightShoulder"), ("RightForeArm", "LowerArm.R", "RightArm"), ("RightHand", "Wrist.R", "RightForeArm"),
    ("LeftUpLeg", "UpperLeg.L", "Hips"), ("LeftLeg", "LowerLeg.L", "LeftUpLeg"), ("LeftFoot", "Foot.L", "LeftLeg"),
    ("RightUpLeg", "UpperLeg.R", "Hips"), ("RightLeg", "LowerLeg.R", "RightUpLeg"), ("RightFoot", "Foot.R", "RightLeg"),
]
NAMES = [j[0] for j in JOINTS]; IDX = {n: i for i, n in enumerate(NAMES)}
PARENT = [IDX[p] if p else -1 for _, _, p in JOINTS]
SLOTS = ["skin", "hair", "top", "top2", "top3", "bottom", "bottom2", "shoes", "shoes2", "eye", "white", "mouth", "tongue", "brow", "blush", "extra", "hat", "hat2", "visor", "metal", "belt", "frame", "back", "back2"]
S = {n: i for i, n in enumerate(SLOTS)}

# ── glTF reading ────────────────────────────────────────────────────────────
CT = {5120: "i1", 5121: "u1", 5122: "<i2", 5123: "<u2", 5125: "<u4", 5126: "<f4"}
NC = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16}
class Model:
    def __init__(self, name):
        self.j = json.load(open(os.path.join(SRC, name + ".gltf")))
        self.b = [base64.b64decode(x["uri"].split(",", 1)[1]) for x in self.j["buffers"]]
        N = self.j["nodes"]; self.N = N
        self.parent = {}
        for i, n in enumerate(N):
            for c in n.get("children", []): self.parent[c] = i
        sk = self.j["skins"][0]; self.sj = sk["joints"]
        self.names = [N[i]["name"] for i in self.sj]
        self.ibm = self.acc(sk["inverseBindMatrices"]).reshape(-1, 4, 4).transpose(0, 2, 1).astype(float)
        self.bind = np.linalg.inv(self.ibm)
    def acc(self, i):
        a = self.j["accessors"][i]; v = self.j["bufferViews"][a["bufferView"]]
        d = np.dtype(CT[a["componentType"]]); n = NC[a["type"]]
        o = v.get("byteOffset", 0) + a.get("byteOffset", 0); st = v.get("byteStride")
        if st and st != d.itemsize * n:
            raw = np.frombuffer(self.b[v["buffer"]], "u1", st * a["count"], o).reshape(-1, st)[:, : d.itemsize * n]
            r = np.frombuffer(raw.tobytes(), d)
        else: r = np.frombuffer(self.b[v["buffer"]], d, a["count"] * n, o)
        r = r.reshape(-1, n) if n > 1 else r
        if a.get("normalized"): r = r / np.iinfo(d).max
        return r
    def prims(self, suffix):
        out = []
        for n in self.N:
            if n.get("mesh") is None or not n["name"].endswith(suffix): continue
            for p in self.j["meshes"][n["mesh"]]["primitives"]:
                A = p["attributes"]
                out.append((self.j["materials"][p["material"]]["name"], self.acc(A["POSITION"]).astype(float), self.acc(A["JOINTS_0"]).astype(int), self.acc(A["WEIGHTS_0"]).astype(float), self.acc(p["indices"]).astype(np.uint32)))
        return out
    def clip(self, name):
        for a in self.j["animations"]:
            if a["name"].split("|")[-1] == name: return a
        raise KeyError(name)
    def pose(self, anim, times):
        """Global matrices (T, joints, 4, 4) of a clip at the given times."""
        n = len(self.N); T = len(times)
        t = np.zeros((T, n, 3)); q = np.zeros((T, n, 4)); s = np.ones((T, n, 3))
        for i, nd in enumerate(self.N):
            t[:, i] = nd.get("translation", [0, 0, 0]); q[:, i] = nd.get("rotation", [0, 0, 0, 1]); s[:, i] = nd.get("scale", [1, 1, 1])
        if anim:
            for ch in anim["channels"]:
                sm = anim["samplers"][ch["sampler"]]; K = self.acc(sm["input"]).astype(float); V = self.acc(sm["output"]).astype(float); nd = ch["target"]["node"]; path = ch["target"]["path"]
                if sm.get("interpolation") == "CUBICSPLINE": V = V[1::3]
                k = np.clip(np.searchsorted(K, times, "right") - 1, 0, max(0, len(K) - 2)); k1 = np.minimum(k + 1, len(K) - 1)
                f = np.clip((times - K[k]) / np.maximum(K[k1] - K[k], 1e-9), 0, 1)[:, None]
                a, b = V[k], V[k1]
                if path == "rotation":
                    b = np.where((a * b).sum(1, keepdims=True) < 0, -b, b); r = a * (1 - f) + b * f; q[:, nd] = r / np.linalg.norm(r, axis=1, keepdims=True)
                else: (t if path == "translation" else s)[:, nd] = a * (1 - f) + b * f
        L = np.zeros((T, n, 4, 4)); L[..., 3, 3] = 1; L[..., :3, :3] = q2m(q) * s[..., None, :]; L[..., :3, 3] = t
        G = np.zeros_like(L); done = set()
        def go(i):
            if i in done: return
            p = self.parent.get(i)
            if p is None: G[:, i] = L[:, i]
            else: go(p); G[:, i] = G[:, p] @ L[:, i]
            done.add(i)
        for i in range(n): go(i)
        return G[:, self.sj]
def q2m(q):
    x, y, z, w = np.moveaxis(q, -1, 0)
    return np.stack([1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w), 2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w), 2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y)], -1).reshape(q.shape[:-1] + (3, 3))
def m2q(m):
    m = m.reshape(-1, 3, 3); out = np.zeros((len(m), 4))
    for i, a in enumerate(m):
        t = np.trace(a)
        if t > 0: r = math.sqrt(1 + t) * 2; out[i] = [(a[2,1]-a[1,2])/r, (a[0,2]-a[2,0])/r, (a[1,0]-a[0,1])/r, r/4]
        else:
            k = int(np.argmax(np.diag(a))); u, v = (k+1) % 3, (k+2) % 3
            r = math.sqrt(max(1e-12, 1 + a[k,k] - a[u,u] - a[v,v])) * 2
            o = [0, 0, 0, (a[v,u]-a[u,v])/r]; o[k] = r/4; o[u] = (a[u,k]+a[k,u])/r; o[v] = (a[v,k]+a[k,v])/r; out[i] = o
    return out / np.linalg.norm(out, axis=1, keepdims=True)
def ortho(m):
    u, _, v = np.linalg.svd(m); return u @ v

def crease_normals(P, F, angle=48):
    """Corner normals smoothed only across shallow edges, even where the colour changes; returns an indexed mesh."""
    spot = np.unique(np.round(P, 4), axis=0, return_inverse=True)[1].reshape(-1)
    tri = P[F.reshape(-1, 3)]; fn = np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]); area = np.linalg.norm(fn, axis=1, keepdims=True); un = fn / np.maximum(area, 1e-12)
    at = {}
    for c, v in enumerate(F): at.setdefault(int(spot[v]), []).append(c // 3)
    lim = math.cos(math.radians(angle)); key = {}; idx = []; src = []; nor = []
    for c, v in enumerate(F):
        t = c // 3; near = at[int(spot[v])]; n = sum(fn[o] for o in near if un[o] @ un[t] > lim); n = n / max(1e-12, np.linalg.norm(n))
        k = (int(v),) + tuple(np.round(n, 2)); 
        if k not in key: key[k] = len(src); src.append(int(v)); nor.append(n)
        idx.append(key[k])
    return np.array(src), np.array(nor), np.array(idx, np.uint32)


# ── The skeleton, in model units (the finished character is about 1.74 tall) ─
SPOTS = {"Hips": (0, .47), "Spine": (0, .55), "Spine1": (0, .66), "Spine2": (0, .78), "Neck": (0, .92), "Head": (0, .97),
         "Shoulder": (.09, .86), "Arm": (.155, .865), "ForeArm": (.31, .865), "Hand": (.455, .865), "UpLeg": (.105, .43), "Leg": (.105, .26), "Foot": (.105, .09)}
class Rig:
    def __init__(self, key, model):
        self.key = key; self.m = model
        self.src = src = [model.names.index(s) for _, s, _ in JOINTS]
        self.old = model.bind[src][:, :3, 3]; self.R = np.array([ortho(model.bind[i][:3, :3]) for i in src])
        self.new = np.zeros_like(self.old)
        for i, n in enumerate(NAMES):
            side = 1 if n.startswith("Left") else -1 if n.startswith("Right") else 0
            x, y = SPOTS[n.replace("Left", "").replace("Right", "")]; self.new[i] = (x * side, y, 0)
        self.legRatio = self.new[0][1] / self.old[0][1]

pieces = {}
def store(key, P, D, Sl, F, angle=48):
    k = np.concatenate([np.round(P, 4), Sl[:, None]], 1); _, first, inv = np.unique(k, axis=0, return_index=True, return_inverse=True); inv = inv.reshape(-1)
    P, D, Sl, F = P[first], D[first], Sl[first], inv[F].astype(np.uint32)
    t = F.reshape(-1, 3); a = np.linalg.norm(np.cross(P[t[:, 1]] - P[t[:, 0]], P[t[:, 2]] - P[t[:, 0]]), axis=1); F = t[a > 1e-9].reshape(-1)
    src, nor, idx = crease_normals(P, F, angle)
    pieces[key] = dict(P=P[src], N=nor, D=D[src], S=Sl[src], F=idx)

if __name__ == "__main__":
    import people_shapes, people_clips
    M = {n: Model(n) for n in ("Casual_2", "W_Casual")}
    both = [Rig("m", M["Casual_2"]), Rig("w", M["W_Casual"])]
    for rig in both: people_shapes.build(rig, S, NAMES, IDX, store)
    people_clips.build(globals())
