#!/usr/bin/env python3
"""Builds public/world3d/people/people.bin from Quaternius' CC0 Modular Men/Women packs.

  pip install numpy meshoptimizer
  python3 scripts/characters/build_people_kit.py <folder of source .gltf files>

What it does:
  * splits each character into body, legs, feet, hair and headwear pieces, with every
    vertex tagged by colour slot (skin, hair, top, trim...) so the game can dye any piece
  * restyles the realistic proportions: bigger head, hands and feet, shorter legs
  * drops the 40 finger bones (hands keep a relaxed pose) and simplifies the meshes
  * fits men's garments to the women's skeleton and the other way round
  * draws eyes, brows and mouths as small shapes on the face, one per Locker option
  * keeps the everyday clips (idle, walk, run, wave) and adds jump, sit, climb, dance...
The game merges the chosen pieces into ONE mesh with ONE shared material per character.
"""
import base64, json, math, os, struct, sys
import numpy as np
import meshoptimizer as mo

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
SLOTS = ["skin", "hair", "top", "top2", "top3", "bottom", "bottom2", "shoes", "shoes2", "eye", "white", "mouth", "tongue", "brow", "blush", "extra", "hat", "hat2", "visor", "metal", "belt"]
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

# ── The restyled skeleton of each build ─────────────────────────────────────
HEAD, HAND, FOOT = 1.5, 1.12, 1.16
class Rig:
    def __init__(self, key, model):
        self.key = key; self.m = model
        src = [model.names.index(s) for _, s, _ in JOINTS]; self.src = src
        self.old = model.bind[src][:, :3, 3]; self.R = np.array([ortho(model.bind[i][:3, :3]) for i in src])
        female = key == "w"
        k = {"LeftUpLeg": .8, "LeftLeg": .8, "RightUpLeg": .8, "RightLeg": .8, "Spine": .92, "Spine1": .92, "Spine2": .92, "Neck": .75, "LeftArm": .94, "RightArm": .94, "LeftForeArm": .92, "RightForeArm": .92}
        thick = {"LeftUpLeg": 1.08, "RightUpLeg": 1.08, "LeftLeg": 1.14, "RightLeg": 1.14, "LeftArm": 1.12, "RightArm": 1.12, "LeftForeArm": 1.2, "RightForeArm": 1.2, "LeftShoulder": 1, "RightShoulder": 1} if female else {"LeftUpLeg": 1.05, "RightUpLeg": 1.05, "LeftLeg": 1.12, "RightLeg": 1.12, "LeftArm": .98, "RightArm": .98, "LeftForeArm": 1.06, "RightForeArm": 1.06}
        uni = {"Head": HEAD, "LeftHand": HAND, "RightHand": HAND, "LeftFoot": FOOT, "RightFoot": FOOT}
        new = np.zeros_like(self.old); self.M = np.zeros((len(NAMES), 3, 3))
        child = {}
        for i, p in enumerate(PARENT):
            if p >= 0 and p not in child and NAMES[i] not in ("LeftShoulder", "RightShoulder", "LeftUpLeg", "RightUpLeg"): child[p] = i
        for i, n in enumerate(NAMES):
            p = PARENT[i]
            new[i] = self.old[i] if p < 0 else new[p] + (self.old[i] - self.old[p]) * k.get(NAMES[p], 1)
            if n in uni: self.M[i] = np.eye(3) * uni[n]; continue
            ax = self.old[child[i]] - self.old[i] if i in child else np.array([0, 1., 0]); ax /= np.linalg.norm(ax)
            a = np.outer(ax, ax); self.M[i] = a * k.get(n, 1) + (np.eye(3) - a) * thick.get(n, 1)
        ground = min(new[IDX["LeftFoot"]][1], new[IDX["RightFoot"]][1]) - min(self.old[IDX["LeftFoot"]][1], self.old[IDX["RightFoot"]][1]) * FOOT
        new[:, 1] -= ground; self.new = new
        self.legRatio = new[0][1] / self.old[0][1]
    def restyle(self, P, W):
        """P in the source bind pose, W dense weights over JOINTS."""
        T = self.new[None] + np.einsum("jab,njb->nja", self.M, P[:, None] - self.old[None])
        return (W[..., None] * T).sum(1)
RELAXED = {}
def relaxed_hands(model):
    if id(model) not in RELAXED:
        G = model.pose(model.clip("Idle_Neutral"), np.array([0.0]))[0]; out = {}
        for side in "LR":
            w = model.names.index("Wrist." + side)
            for i, n in enumerate(model.names):
                if n[:-2].rstrip("1234") in ("Index", "Middle", "Ring", "Pinky", "Thumb") and n.endswith(side):
                    out[i] = model.bind[w] @ np.linalg.inv(G[w]) @ G[i] @ model.ibm[i]
        RELAXED[id(model)] = out
    return RELAXED[id(model)]
def to_kept(model):
    m = {}
    for i, n in enumerate(model.names):
        for k, (kn, s, _) in enumerate(JOINTS):
            if n == s: m[i] = k
        if i in m: continue
        side = {"L": "Left", "R": "Right"}.get(n[-1], "")
        m[i] = IDX["Hips"] if n in ("Root", "Body") else IDX[side + "Foot"] if n.startswith("PT") else IDX[side + "Hand"]
    return m

def simplify(P, F, ratio, err):
    """Weld by position, simplify with open borders locked (so colour seams never crack)."""
    u, inv = np.unique(np.round(P, 5), axis=0, return_inverse=True); inv = inv.reshape(-1); f = inv[F].astype(np.uint32).reshape(-1, 3)
    f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])].reshape(-1)
    first = np.zeros(len(u), int); first[inv[::-1]] = np.arange(len(P))[::-1]
    if ratio < 1 and len(f) > 60:
        dst = np.zeros_like(f); n = mo.simplify(dst, f, u.astype(np.float32), target_index_count=int(len(f) * ratio) // 3 * 3, target_error=err, options=mo.SIMPLIFY_LOCK_BORDER)
        n = n[0] if isinstance(n, tuple) else n; f = dst[:n]
    return first, f

def crease_normals(P, F, angle=48):
    """Corner normals smoothed only across shallow edges; returns an indexed mesh."""
    tri = P[F.reshape(-1, 3)]; fn = np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]); area = np.linalg.norm(fn, axis=1, keepdims=True); un = fn / np.maximum(area, 1e-12)
    at = {}
    for c, v in enumerate(F): at.setdefault(int(v), []).append(c // 3)
    lim = math.cos(math.radians(angle)); key = {}; idx = []; src = []; nor = []
    for c, v in enumerate(F):
        t = c // 3; near = at[int(v)]; n = sum(fn[o] for o in near if un[o] @ un[t] > lim); n = n / max(1e-12, np.linalg.norm(n))
        k = (int(v),) + tuple(np.round(n, 2)); 
        if k not in key: key[k] = len(src); src.append(int(v)); nor.append(n)
        idx.append(key[k])
    return np.array(src), np.array(nor), np.array(idx, np.uint32)

pieces = {}
def dense(model, J, W):
    keep = to_kept(model); D = np.zeros((len(J), len(NAMES)))
    for c in range(4): np.add.at(D, (np.arange(len(J)), np.vectorize(keep.get)(J[:, c])), W[:, c])
    return D / np.maximum(D.sum(1, keepdims=True), 1e-9)
def emit(name, rig, layers):
    """layers: [(slot, P, D, F)] already in the rig's own source bind pose."""
    allP, allD, allS, allF, base = [], [], [], [], 0
    for slot, P, D, F in layers:
        allP.append(rig.restyle(P, D)); allD.append(D); allS.append(np.full(len(P), S[slot])); allF.append(F + base); base += len(P)
    store(f"{rig.key}:{name}", np.concatenate(allP), np.concatenate(allD), np.concatenate(allS), np.concatenate(allF).astype(np.uint32))
def store(key, P, D, Sl, F, angle=48):
    # weld positions per slot, then split only where the surface creases
    k = np.concatenate([np.round(P, 4), Sl[:, None]], 1); _, first, inv = np.unique(k, axis=0, return_index=True, return_inverse=True); inv = inv.reshape(-1)
    P, D, Sl, F = P[first], D[first], Sl[first], inv[F].astype(np.uint32)
    t = F.reshape(-1, 3); a = np.linalg.norm(np.cross(P[t[:, 1]] - P[t[:, 0]], P[t[:, 2]] - P[t[:, 0]]), axis=1); F = t[a > 1e-9].reshape(-1)
    src, nor, idx = crease_normals(P, F, angle)
    pieces[key] = dict(P=P[src], N=nor, D=D[src], S=Sl[src], F=idx)

def garment(model, suffix, slots, own, rigs, ratio, name, skin_ratio=.27, extra_err=.02):
    raw = []
    for mat, P, J, W, F in model.prims(suffix):
        slot = slots.get(mat)
        if slot is None: continue
        fingers = relaxed_hands(model); P = P.copy(); H = np.concatenate([P, np.ones((len(P), 1))], 1); Q = np.zeros_like(P)
        for c in range(4):
            for j in np.unique(J[:, c]):
                sel = J[:, c] == j; M = fingers.get(j); Q[sel] += W[sel, c, None] * ((H[sel] @ M.T)[:, :3] if M is not None else P[sel])
        P = Q; D = dense(model, J, W)
        first, f = simplify(P, F, skin_ratio if slot == "skin" else ratio, .05 if slot == "skin" else extra_err)
        raw.append((slot, P[first], D[first], f))
    for rig in rigs:
        layers = []
        for slot, P, D, F in raw:
            if rig is not own:  # refit to the other build: carry each vertex with its bones
                off = np.einsum("jab,jcb->jac", rig.R, own.R); T = rig.old[None] + np.einsum("jab,njb->nja", off, P[:, None] - own.old[None]); P = (D[..., None] * T).sum(1)
            layers.append((slot, P, D, F))
        emit(name, rig, layers)

print("reading sources")
M = {n: Model(n) for n in ["Casual_2", "Casual_Hoodie", "Suit", "Worker", "Beach", "Punk", "Swat", "Spacesuit", "W_Casual", "W_Formal", "W_Worker"]}
men, women = Rig("m", M["Casual_2"]), Rig("w", M["W_Casual"]); both = [men, women]

B, L, Ft = "_Body", "_Legs", "_Feet"
sk = {"Skin": "skin", "Skin_Darker": "skin"}
garment(M["Casual_2"], B, {**sk, "LightBrown": "top"}, men, [men], .5, "top-tee")
garment(M["W_Casual"], B, {**sk, "White": "top"}, women, [women], 1, "top-tee")
garment(M["Casual_Hoodie"], B, {**sk, "Purple": "top"}, men, both, .5, "top-hoodie")
garment(M["Suit"], B, {**sk, "Suit": "top", "White": "top2", "Tie": "top3"}, men, both, .6, "top-suit")
garment(M["Worker"], B, {**sk, "LightBrown": "top", "Worker_Vest": "top2", "Worker_Yellow": "top3"}, men, [men], .6, "top-vest")
garment(M["W_Worker"], B, {**sk, "White": "top", "Worker_Vest": "top2", "Worker_Yellow": "top3"}, women, [women], .7, "top-vest")
garment(M["Beach"], B, {**sk, "LightBrown": "top"}, men, [men], .6, "top-tank")
garment(M["W_Formal"], B, {**sk, "LimeGreen": "top", "Gold": "belt"}, women, [women], .8, "top-tank")
garment(M["Punk"], B, {**sk, "White": "top2", "Black": "top"}, men, both, .6, "top-gilet")
garment(M["Swat"], B, {**sk, "Swat": "top", "Swat_Black": "top2"}, men, both, .4, "top-tactical")
space = lambda a, b: {**sk, "SciFi_Light": a, "SciFi_Light_Accent": b, "SciFi_Main": a, "SciFi_MainDark": b, "Grey": b}
garment(M["Spacesuit"], B, space("top", "top2"), men, both, .35, "top-space")
garment(M["Spacesuit"], L, space("bottom", "bottom2"), men, both, .35, "bottom-space")
garment(M["Spacesuit"], Ft, space("shoes", "shoes2"), men, both, .35, "shoes-space")
garment(M["Casual_2"], L, {"LightBlue": "bottom"}, men, [men], .45, "bottom-jeans")
garment(M["W_Casual"], L, {"Orange": "bottom"}, women, [women], .75, "bottom-jeans")
garment(M["Casual_Hoodie"], L, {**sk, "LightBlue": "bottom"}, men, both, .5, "bottom-shorts")
garment(M["Beach"], L, {**sk, "Red_Dark": "bottom", "White": "bottom2"}, men, both, .55, "bottom-sport")
garment(M["Suit"], L, {"Suit": "bottom"}, men, both, .45, "bottom-smart")
garment(M["Worker"], L, {"Brown": "bottom", "Brown2": "bottom2"}, men, [men], .5, "bottom-cargo")
garment(M["W_Worker"], L, {"Brown_02": "bottom", "Brown2": "bottom2"}, women, [women], .5, "bottom-cargo")
garment(M["Punk"], L, {**sk, "LightBlue": "bottom"}, men, both, .5, "bottom-ripped")
garment(M["W_Formal"], L, {**sk, "LimeGreen": "bottom"}, women, both, 1, "bottom-skirt")
garment(M["Casual_2"], Ft, {**sk, "Red_Dark": "shoes", "White": "shoes2"}, men, [men], .5, "shoes-trainers")
garment(M["W_Casual"], Ft, {**sk, "Grey": "shoes"}, women, [women], .6, "shoes-trainers", .6)
garment(M["Casual_Hoodie"], Ft, {**sk, "Purple": "shoes", "White": "shoes2"}, men, both, .5, "shoes-hightops")
garment(M["Suit"], Ft, {**sk, "Black": "shoes"}, men, [men], .5, "shoes-smart")
garment(M["W_Worker"], Ft, {**sk, "Black": "shoes"}, women, [women], .6, "shoes-smart", .6)
garment(M["Worker"], Ft, {**sk, "Grey": "shoes", "Black": "shoes2"}, men, both, .5, "shoes-boots")
garment(M["Beach"], Ft, {**sk, "Red_Dark": "shoes"}, men, both, .5, "shoes-sliders", .5)
garment(M["W_Formal"], Ft, {**sk, "Red": "shoes"}, women, both, .6, "shoes-pumps", .5)

# ── Heads ───────────────────────────────────────────────────────────────────
H = "_Head"
garment(M["Suit"], H, sk, men, [men], 1, "head", 1)
garment(M["W_Casual"], H, sk, women, [women], 1, "head", 1)
for name, src, own, slots, r in [
    ("hair-quiff", "Suit", men, {"Hair": "hair"}, .42), ("hair-curly", "Casual_Hoodie", men, {"Hair": "hair"}, .5), ("hair-tied", "Casual_2", men, {"Hair": "hair"}, .5),
    ("hair-spiky", "Beach", men, {"Hair": "hair"}, .45), ("hair-mohawk", "Punk", men, {"Red": "hair", "Red_Dark": None}, .6),
    ("hair-long", "W_Casual", women, {"Hair_Blond": "hair"}, .4), ("hair-updo", "W_Formal", women, {"Red": "hair"}, .4), ("hair-bob", "W_Worker", women, {"DarkBrown": "hair"}, .5),
    ("hat-hardhat", "Worker", men, {"Worker_Yellow": "hat"}, .7), ("face-moustache", "Worker", men, {"Moustache": "hair"}, 1),
    ("hat-helmet", "Swat", men, {"Swat": "hat", "Swat_Black": "hat2", "Visor": "visor"}, .4)]:
    garment(M[src], H, slots, own, both, r, name)

if __name__ == "__main__":
    import people_face, people_clips
    people_face.build(globals()); people_clips.build(globals())
