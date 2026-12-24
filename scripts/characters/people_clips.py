"""Animation clips and the packed output file."""
import gzip, json, math, os
import numpy as np

def axis(a, t):
    c, s = math.cos(t), math.sin(t); x, y, z = a
    return np.array([[c+x*x*(1-c), x*y*(1-c)-z*s, x*z*(1-c)+y*s], [y*x*(1-c)+z*s, c+y*y*(1-c), y*z*(1-c)-x*s], [z*x*(1-c)-y*s, z*y*(1-c)+x*s, c+z*z*(1-c)]])

# Hand-posed clips: [(seconds, {bone: (forward/back about X, sideways about Z)}, hips lift)].
# On limbs -x swings forward, +x bends a knee; z lifts an arm out (left -, right +).
ARMS = lambda x, z, e=0: {"LeftArm": (x, -z), "RightArm": (x, z), "LeftForeArm": (e, 0), "RightForeArm": (e, 0)}
LEGS = lambda h, n, f=0: {"LeftUpLeg": (h, 0), "RightUpLeg": (h, 0), "LeftLeg": (n, 0), "RightLeg": (n, 0), "LeftFoot": (f, 0), "RightFoot": (f, 0)}
SIT = {**LEGS(-1.45, 1.45), **ARMS(-.45, .05, -.55)}
TUCK = {"LeftUpLeg": (-1.0, 0), "LeftLeg": (1.3, 0), "RightUpLeg": (-.15, 0), "RightLeg": (.7, 0), **ARMS(-.5, .7, -.6), "Spine": (.08, 0)}
CROUCH = {**LEGS(-1.15, 1.75, -.55), "Spine": (.35, 0), "Head": (-.25, 0), **ARMS(-.5, .1, -.6)}
def reach(s): return {("LeftArm" if s > 0 else "RightArm"): (-2.7, 0), ("RightArm" if s > 0 else "LeftArm"): (-1.7, 0), "LeftForeArm": (-.4 if s > 0 else -1.2, 0), "RightForeArm": (-1.2 if s > 0 else -.4, 0), ("LeftUpLeg" if s > 0 else "RightUpLeg"): (-.35, 0), ("RightUpLeg" if s > 0 else "LeftUpLeg"): (-1.2, 0), ("RightLeg" if s > 0 else "LeftLeg"): (1.5, 0), ("LeftLeg" if s > 0 else "RightLeg"): (.4, 0)}
def step(s, up): return {("LeftArm" if s > 0 else "RightArm"): (-.4, -2.3*s if up else -1.2*s), ("RightArm" if s > 0 else "LeftArm"): (-.8, .5*s), "LeftForeArm": (-.5, 0), "RightForeArm": (-.9, 0), "Spine": (0, .14*s), "Head": (0, -.12*s), ("LeftUpLeg" if s > 0 else "RightUpLeg"): (-.6, 0), ("LeftLeg" if s > 0 else "RightLeg"): (.8, 0)}
POSED = {
    "jump": [(0, {}, 0), (.1, CROUCH, -.13), (.24, {**ARMS(-2.4, .35, -.2), **LEGS(.1, .1, .5)}, .04), (.45, TUCK, .02)],
    "jump-loop": [(0, TUCK, 0), (.5, {**TUCK, **ARMS(-.6, .95, -.6)}, .01), (1, TUCK, 0)],
    "fall": [(0, {**TUCK, **ARMS(-1.4, 1.2, -.4)}, 0), (.35, {**TUCK, **ARMS(-1.7, 1.4, -.3)}, 0), (.7, {**TUCK, **ARMS(-1.4, 1.2, -.4)}, 0)],
    "land": [(0, TUCK, 0), (.1, CROUCH, -.15), (.4, {}, 0)],
    "crouch": [(0, CROUCH, -.22), (1, {**CROUCH, "Spine": (.38, 0)}, -.225), (2, CROUCH, -.22)],
    "climb": [(0, reach(1), 0), (.45, reach(-1), .03), (.9, reach(1), 0)],
    "sit": [(0, SIT, 0), (1.5, {**SIT, "Spine": (.03, 0), "Head": (.04, 0)}, 0), (3, SIT, 0)],
    "cheer": [(0, {}, 0), (.18, CROUCH, -.1), (.38, {**ARMS(-2.7, .4, -.3), **LEGS(-.1, .2)}, .12), (.58, {**ARMS(-2.5, .55, -.6)}, 0), (.78, {**ARMS(-2.8, .35, -.2), **LEGS(-.1, .2)}, .1), (1, {**ARMS(-2.5, .5, -.6)}, 0), (1.3, {}, 0)],
    "dance": [(i*.32, step(1 if i % 2 == 0 else -1, i % 4 < 2), -.02 if i % 2 else .015) for i in range(8)] + [(2.56, step(1, True), .015)],
    "look": [(0, {}, 0), (.5, {"Head": (0, 0, .75), "Spine1": (0, 0, .15)}, 0), (1.2, {"Head": (0, 0, .75), "Spine1": (0, 0, .15)}, 0), (1.8, {"Head": (0, 0, -.7), "Spine1": (0, 0, -.12)}, 0), (2.4, {"Head": (0, 0, -.7)}, 0), (2.9, {}, 0)],
}
SOURCE = {"idle": "Idle_Neutral", "walk": "Walk", "run": "Run", "walk-back": "Run_Back", "strafe-left": "Run_Left", "strafe-right": "Run_Right", "wave": "Wave", "relaxed": "Interact"}

OUT_ARMS = .3

def build(g):
    NAMES, PARENT, IDX, q2m, m2q, ortho = g["NAMES"], g["PARENT"], g["IDX"], g["q2m"], g["m2q"], g["ortho"]
    blob = bytearray(); head = {"joints": NAMES, "parents": PARENT, "slots": g["SLOTS"], "rigs": {}, "pieces": {}}
    def put(a):
        while len(blob) % 4: blob.append(0)
        o = len(blob); blob.extend(a.tobytes()); return o
    q16 = lambda q: np.round(np.clip(q, -1, 1)*32767).astype("<i2")
    for rig in g["both"]:
        n = len(NAMES); R, pos = rig.R, rig.new
        def local(GR, hips):
            """Per-frame local rotations + hips positions from global rotations."""
            T = len(GR); q = np.zeros((T, n, 4))
            for i in range(n):
                L = GR[:, i] if PARENT[i] < 0 else np.einsum("tba,tbc->tac", GR[:, PARENT[i]], GR[:, i]); q[:, i] = m2q(L)
                for t in range(1, T):
                    if q[t, i] @ q[t-1, i] < 0: q[t, i] *= -1
            return q, hips
        rest = [((pos[i] if PARENT[i] < 0 else R[PARENT[i]].T @ (pos[i]-pos[PARENT[i]])).round(5).tolist(), m2q(R[i] if PARENT[i] < 0 else R[PARENT[i]].T @ R[i])[0].round(6).tolist()) for i in range(n)]
        clips = {}
        def globals_of(name):
            a = rig.m.clip(name); dur = max(float(rig.m.acc(s["input"]).max()) for s in a["samplers"]); T = max(2, round(dur*g["FPS"])+1)
            G = rig.m.pose(a, np.linspace(0, dur, T))[:, rig.src]; GR = np.array([[ortho(m[:3, :3]) for m in f] for f in G]); hp = G[:, 0, :3, 3].copy()
            # A round tummy needs arms held a little further out than the source actor's.
            for i, b in enumerate(NAMES):
                if "Arm" in b or "Hand" in b: GR[:, i] = axis(np.array([0, 0, 1.]), OUT_ARMS if b.startswith("Left") else -OUT_ARMS) @ GR[:, i]
            hp[:, [0, 2]] += rig.old[0][[0, 2]] - hp[:, [0, 2]].mean(0); hp = rig.new[0] + (hp-rig.old[0])*rig.legRatio
            return dur, GR, hp
        def add(name, dur, q, hp): clips[name] = {"d": round(dur, 4), "n": len(q), "q": put(q16(q)), "h": put(hp.astype("<f4"))}
        for name, src in SOURCE.items():
            dur, GR, hp = globals_of(src)
            if name == "idle": base, baseH = GR[0], hp[0]
            add(name, dur, *local(GR, hp))
            if name in ("walk", "run", "walk-back"):  # ground speed of the feet, in model units a second
                z = np.array([sum(((GR[t][PARENT[i]] @ R[PARENT[i]].T) @ (pos[i]-pos[PARENT[i]]))[2] for i in (IDX["LeftUpLeg"], IDX["LeftLeg"], IDX["LeftFoot"])) for t in range(len(GR))]); clips[name]["s"] = round(float(2*(z.max()-z.min())/dur), 3)
        ax = {"x": np.array([1., 0, 0]), "z": np.array([0, 0, 1.]), "y": np.array([0, 1., 0])}
        for name, keys in POSED.items():
            dur = keys[-1][0]; T = max(2, round(dur*g["FPS"])+1); out = np.zeros((T, n, 3, 3)); hp = np.zeros((T, 3))
            for t in range(T):
                s = dur*t/(T-1); k = max(0, max(i for i, x in enumerate(keys) if x[0] <= s+1e-9)); k1 = min(k+1, len(keys)-1)
                f = 0 if k1 == k else (s-keys[k][0])/(keys[k1][0]-keys[k][0]); f = f*f*(3-2*f)
                ang = lambda b: (np.array((tuple(keys[k][1].get(b, (0, 0)))+(0,))[:3])*(1-f)+np.array((tuple(keys[k1][1].get(b, (0, 0)))+(0,))[:3])*f)
                turn = [np.eye(3)]*n
                for i, b in enumerate(NAMES):
                    x, z, y = ang(b); own = axis(ax["y"], y) @ axis(ax["z"], z) @ axis(ax["x"], x)
                    # Turn about the character's axes carried by everything above this joint.
                    turn[i] = own if PARENT[i] < 0 else turn[PARENT[i]] @ own
                    out[t, i] = turn[i] @ base[i]
                hp[t] = baseH + [0, keys[k][2]*(1-f)+keys[k1][2]*f, 0]
            add(name, dur, *local(out, hp))
        head["rigs"][rig.key] = {"rest": rest, "bindPos": pos.round(5).tolist(), "bindRot": m2q(R).round(6).tolist(), "face": {k: v for k, v in rig.face.items()}, "clips": clips}
    total = {}
    shared = g["pieces"]
    for key, p in shared.items():
        # Most pieces are the same on both builds: stored once, under the first.
        if key.startswith("w:") and all(np.array_equal(p[f], shared["m" + key[1:]][f]) for f in ("P", "S", "F")): continue
        P, N, D, Sl, F = p["P"], p["N"], p["D"], p["S"], p["F"]
        order = np.argsort(-D, 1)[:, :3]; w = np.take_along_axis(D, order, 1); w /= w.sum(1, keepdims=True); wi = np.round(w*255).astype(int); wi[:, 0] += 255-wi.sum(1)
        lo, hi = P.min(0), P.max(0); ext = float(max(1e-6, (hi-lo).max()))
        V = np.zeros(len(P), np.dtype([("p", "<u2", 3), ("s", "u1"), ("_", "u1"), ("n", "i1", 3), ("_2", "u1"), ("j", "u1", 3), ("_3", "u1"), ("w", "u1", 3), ("_4", "u1")]))
        V["p"] = np.round((P-lo)/ext*65535); V["s"] = Sl; V["n"] = np.round(N*127); V["j"] = order; V["w"] = wi
        head["pieces"][key] = {"lo": lo.round(5).tolist(), "e": round(ext, 6), "v": put(V), "nv": len(V), "i": put(F.astype("<u2")), "ni": len(F)}
        total[key] = len(F)//3
    os.makedirs(g["OUT"], exist_ok=True); js = json.dumps(head, separators=(",", ":")).encode(); js += b" "*(-len(js) % 4)
    with gzip.GzipFile(os.path.join(g["OUT"], "people.bin"), "wb", 9, mtime=0) as f: f.write(np.uint32(len(js)).tobytes()); f.write(js); f.write(blob)
    print("bytes", 4+len(js)+len(blob)); print(" ".join(f"{k}={v}" for k, v in total.items()))
