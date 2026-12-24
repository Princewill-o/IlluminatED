"""Every shape of the people kit: head, face, hair, hats, glasses, clothes and shoes.

Sizes are in model units. +x is the character's left, +y up, +z forward. Arms are modelled straight
out to the sides (the skeleton's rest pose).
"""
import math
import numpy as np

HEAD = np.array([0, 1.345, 0.0]); HALF = np.array([.415, .385, .355]); BOX = 3.5  # a rounded box
EYE = (.135, 1.315)  # how far apart and how high the eyes sit

# ── Small mesh toolkit ──────────────────────────────────────────────────────
class Shape:
    """Collects triangles: each vertex has a position, a colour slot and joint weights."""
    def __init__(self, ctx): self.c = ctx; self.P, self.S, self.D, self.F, self.n = [], [], [], [], 0
    def add(self, slot, P, F, W):
        P = np.asarray(P, float); F = np.asarray(F, int).reshape(-1, 3)
        if isinstance(W, str): D = np.zeros((len(P), self.c.J)); D[:, self.c.i[W]] = 1
        else: D = W(P) if callable(W) else W
        self.P.append(P); self.S.append(np.full(len(P), self.c.s[slot])); self.D.append(D); self.F.append(F + self.n); self.n += len(P); return self
    def out(self, *parts):
        for p in parts: self.add(*p)
        return self
    def save(self, name, angle=48):
        self.c.store(f"{self.c.key}:{name}", np.concatenate(self.P), np.concatenate(self.D), np.concatenate(self.S), np.concatenate(self.F).reshape(-1).astype(np.uint32), angle)

def outward(P, F, centre=None):
    """Turns a closed shape's triangles to face out."""
    P = np.asarray(P, float); F = np.asarray(F, int).reshape(-1, 3); c = P.mean(0) if centre is None else np.asarray(centre)
    A, B, C = P[F[:, 0]] - c, P[F[:, 1]] - c, P[F[:, 2]] - c
    return P, F if (np.cross(A, B) * C).sum() > 0 else F[:, ::-1]

def oval(n, a, b, e=2.0, phase=0.0):
    """A rounded outline: e=2 is an ellipse, higher is boxier."""
    t = 2 * math.pi * (np.arange(n) + phase) / n; c, s = np.cos(t), np.sin(t)
    return np.stack([a * np.sign(c) * abs(c) ** (2 / e), b * np.sign(s) * abs(s) ** (2 / e)], 1)

def loft(rings, close=(True, True)):
    """Skin between outlines (each k points). Returns points, faces."""
    k = len(rings[0]); P = np.concatenate(rings); F = []
    for r in range(len(rings) - 1):
        for j in range(k):
            a, b = r * k + j, r * k + (j + 1) % k; F += [[a, b, a + k], [b, b + k, a + k]]
    P = list(P)
    for end, r in ((0, 0), (1, len(rings) - 1)):
        if not close[end]: continue
        P.append(np.mean(rings[r], 0)); c = len(P) - 1
        for j in range(k): F.append([c, r * k + (j + 1) % k, r * k + j] if end == 0 else [c, r * k + j, r * k + (j + 1) % k])
    return np.array(P), np.array(F)

def flat(pts, y, x=0, z=0): return np.stack([pts[:, 0] + x, np.full(len(pts), y, float), pts[:, 1] + z], 1)
def ball(c, r, n=8, m=5, e=2.0):
    """A low-poly ball or rounded box."""
    r = np.ones(3) * r; rings = []
    for i in range(1, m):
        a = math.pi * i / m; w, h = math.sin(a), math.cos(a); h = math.copysign(abs(h) ** (2 / e), h); w = w ** (2 / e)
        rings.append(flat(oval(n, r[0] * w, r[2] * w, e, .5 * (i % 2) if e == 2 else .5), c[1] + r[1] * h, c[0], c[2]))
    P, F = loft(rings); P[-2] = (c[0], c[1] + r[1], c[2]); P[-1] = (c[0], c[1] - r[1], c[2]); return outward(P, F, c)
def cube(lo, hi, bevel=0.0):
    lo, hi = np.array(lo, float), np.array(hi, float); c = (lo + hi) / 2; h = (hi - lo) / 2; b = min(bevel, h.min() * .9)
    if b <= 0:
        P = [[x, y, z] for x in (lo[0], hi[0]) for y in (lo[1], hi[1]) for z in (lo[2], hi[2])]
        return outward(P, [[0, 1, 3], [0, 3, 2], [4, 6, 7], [4, 7, 5], [0, 4, 5], [0, 5, 1], [2, 3, 7], [2, 7, 6], [0, 2, 6], [0, 6, 4], [1, 5, 7], [1, 7, 3]], c)
    ring = lambda q, y: np.array([[c[0] + sx * (h[0] - (0 if a else b) - q), y, c[2] + sz * (h[2] - (b if a else 0) - q)] for sx, sz, a in ((1, -1, 1), (1, 1, 1), (1, 1, 0), (-1, 1, 0), (-1, 1, 1), (-1, -1, 1), (-1, -1, 0), (1, -1, 0))])
    return outward(*loft([ring(b * .8, lo[1]), ring(0, lo[1] + b), ring(0, hi[1] - b), ring(b * .8, hi[1])]), c)
def tube(path, r, n=6, side=(0, 0, 1)):
    """A round bar along a path; r is one radius or one per point."""
    path = np.asarray(path, float); r = np.ones(len(path)) * r; rings = []
    for i, p in enumerate(path):
        d = path[min(i + 1, len(path) - 1)] - path[max(i - 1, 0)]; d /= np.linalg.norm(d)
        u = np.cross(d, side); u = u / np.linalg.norm(u) if np.linalg.norm(u) > 1e-6 else np.array([1., 0, 0]); v = np.cross(d, u)
        t = 2 * math.pi * np.arange(n) / n; rings.append(p + r[i] * (np.cos(t)[:, None] * u + np.sin(t)[:, None] * v))
    P, F = loft(rings); A = P[F]; nrm = np.cross(A[:, 1] - A[:, 0], A[:, 2] - A[:, 0]); mid = A.mean(1); k = np.argmin(((mid[:, None] - path[None]) ** 2).sum(2), 1)
    return P, F if ((mid - path[k]) * nrm).sum() > 0 else F[:, ::-1]
def turn(P, about, axis, a):
    c, s = math.cos(a), math.sin(a); Q = np.asarray(P, float) - about; i, j = {"x": (1, 2), "y": (2, 0), "z": (0, 1)}[axis]
    R = Q.copy(); R[:, i] = c * Q[:, i] - s * Q[:, j]; R[:, j] = s * Q[:, i] + c * Q[:, j]; return R + about

# ── The head: a cube of squares puffed into a rounded box ───────────────────
def grid(n):
    """Points on a cube of side 2 with n squares a side, and its square faces (facing out)."""
    at, P, Q = {}, [], []
    def v(p):
        k = tuple(np.round(p, 5))
        if k not in at: at[k] = len(P); P.append(p)
        return at[k]
    for ax in range(3):
        for s in (-1, 1):
            for i in range(n):
                for j in range(n):
                    q = []
                    for a, b in ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)):
                        p = np.zeros(3); p[ax] = s; p[(ax + 1) % 3] = 2 * a / n - 1; p[(ax + 2) % 3] = 2 * b / n - 1; q.append(v(p))
                    Q.append(q if s > 0 else q[::-1])
    return np.array(P), np.array(Q)
def puff(c, half=HALF, centre=HEAD, e=BOX):
    """Cube point -> rounded box, a touch narrower at the chin."""
    p = c / (abs(c) ** e).sum(1, keepdims=True) ** (1 / e); low = np.clip(-p[:, 1:2], 0, 1)
    p = p * np.where([[1, 0, 1]], 1 - .07 * low ** 2, 1); return centre + p * half
def tris(Q): return np.concatenate([Q[:, [0, 1, 2]], Q[:, [0, 2, 3]]])

def shell(keep, lift, n=10, shift=None, poke=None, rim=.985, hang=None):
    """A cap over part of the head: the squares keep() picks, raised by lift(), with a rim down to the scalp."""
    C, Q = grid(n); mid = C[Q].mean(1); Q = Q[keep(mid)]; base = puff(C)
    if hang:  # (level, length): below this level hair falls straight down instead of following the jaw
        flat_ = C.copy(); flat_[:, 1] = np.maximum(flat_[:, 1], hang[0]); base = puff(flat_); base[:, 1] -= np.maximum(0, hang[0] - C[:, 1]) * hang[1]
    d = (puff(flat_) if hang else base) - HEAD; d = d / np.linalg.norm(d, axis=1, keepdims=True)
    up = lift(C) if callable(lift) else np.full(len(C), lift); P = base + d * up[:, None]
    if shift is not None: P = P + shift(C)
    F = []; P = list(P)
    if poke is None: F = [list(t) for t in tris(Q)]
    else:
        for q in Q:
            m = C[q].mean(0)[None]; c = np.mean([P[i] for i in q], 0); o = c - HEAD; o /= np.linalg.norm(o); P.append(c + o * float(poke(m)[0]) + np.array([0, .25, -.1]) * float(poke(m)[0])); k = len(P) - 1
            F += [[q[a], q[(a + 1) % 4], k] for a in range(4)]
    count = {}
    for q in Q:
        for a in range(4): count[(q[a], q[(a + 1) % 4])] = 1
    inner = {}
    def under(i):
        if i not in inner: inner[i] = len(P); P.append(HEAD + (base[i] - HEAD) * ([rim * .93, 1, rim * .93] if hang else rim))
        return inner[i]
    for a, b in count:
        if (b, a) not in count: ia, ib = under(a), under(b); F += [[b, a, ia], [b, ia, ib]]
    return np.array(P), np.array(F)
def step(x, a, b): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

class Ctx: pass

def build(rig, S, NAMES, IDX, store):
    ctx = Ctx(); ctx.key = rig.key; ctx.s = S; ctx.i = IDX; ctx.J = len(NAMES); ctx.store = store; fem = rig.key == "w"
    new = lambda: Shape(ctx)
    J = {n: rig.new[IDX[n]] for n in NAMES}

    # Joint weights: straight blends along the spine, the arms and the legs.
    def blend(value, stops):
        """stops: [(position, joint)...] rising. Weight slides from one joint to the next."""
        D = np.zeros((len(value), ctx.J)); x = np.array([s[0] for s in stops]); k = np.clip(np.searchsorted(x, value) - 1, 0, len(x) - 2)
        t = np.clip((value - x[k]) / (x[k + 1] - x[k]), 0, 1); t = t * t * (3 - 2 * t)
        for r in range(len(value)): D[r, IDX[stops[k[r]][1]]] += 1 - t[r]; D[r, IDX[stops[k[r] + 1][1]]] += t[r]
        return D
    spine = lambda P: blend(P[:, 1], [(.46, "Hips"), (.58, "Spine"), (.69, "Spine1"), (.80, "Spine2")])
    arm = lambda s: (lambda P: blend(P[:, 0] * s, [(.10, "Spine2"), (.175, ("Left" if s > 0 else "Right") + "Arm"), (.285, ("Left" if s > 0 else "Right") + "Arm"), (.335, ("Left" if s > 0 else "Right") + "ForeArm"), (.43, ("Left" if s > 0 else "Right") + "ForeArm"), (.47, ("Left" if s > 0 else "Right") + "Hand")]))
    leg = lambda s: (lambda P: blend(-P[:, 1], [(-.47, "Hips"), (-.39, ("Left" if s > 0 else "Right") + "UpLeg"), (-.30, ("Left" if s > 0 else "Right") + "UpLeg"), (-.22, ("Left" if s > 0 else "Right") + "Leg"), (-.12, ("Left" if s > 0 else "Right") + "Leg"), (-.07, ("Left" if s > 0 else "Right") + "Foot")]))
    def hips_legs(P):  # skirts, coats: follow the hips above and swing a little with the legs below
        D = np.zeros((len(P), ctx.J)); f = np.clip((.46 - P[:, 1]) / .22, 0, 1) * .55; l = np.clip(.5 + P[:, 0] / .24, 0, 1); up = spine(P)
        D[:, IDX["LeftUpLeg"]] = f * l; D[:, IDX["RightUpLeg"]] = f * (1 - l); return D + up * (1 - f)[:, None]

    # ── Body outline ──
    ys = np.array([.385, .42, .50, .60, .70, .79, .86, .905, .94]); waist = .93 if fem else 1.0
    ax = np.array([.150, .195, .222, .216 * waist, .196 * waist, .180, .150, .100, .075]); az = np.array([.115, .150, .172, .170 * waist, .156, .140, .112, .080, .068])
    def body(y, puffy=0.0, n=16, e=2.5): return flat(oval(n, np.interp(y, ys, ax) + puffy, np.interp(y, ys, az) + puffy, e, .5), y)
    def torso(shape, slot, y0, y1, puffy=0.0, rows=None, close=(True, False), w=spine):
        """A band of the body; rings land on the outline's own levels so bands meet exactly."""
        lv = [y0] + [y for y in ys if y0 + .012 < y < y1 - .012] + [y1]; shape.add(slot, *outward(*loft([body(y, puffy) for y in lv], close), (0, (y0 + y1) / 2, 0)), w)
        return shape
    def hem(shape, slot, y, puffy, t=.03, w=spine): return shape.add(slot, *outward(*loft([body(y, puffy - .02), body(y, puffy + .012), body(y + t, puffy + .012), body(y + t, puffy - .02)], (False, False)), (0, y + t / 2, 0)), w)
    # Sleeves run out along x. r: radius at shoulder, elbow, wrist.
    ax_r = lambda x: float(np.interp(x, [.11, .16, .31, .44, .50], [.066, .070, .060, .052, .050]))
    def sleeve(shape, slot, x0, x1, puffy=0.0, n=10, cap=False, flare=0.0):
        xs = [x0] + [x for x in (.155, .22, .285, .31, .335, .39, .44) if x0 + .012 < x < x1 - .012] + [x1]
        for s in (1, -1):
            rings = [np.stack([np.full(n, x * s), .865 + (o := oval(n, *(2 * [ax_r(x) + puffy + flare * max(0, (x - x0) / (x1 - x0)) ** 2]), 2.3, .5))[:, 0] - .012 * step(x, .1, .2), o[:, 1]], 1) for x in xs]
            shape.add(slot, *outward(*loft(rings, (False, True if not cap else cap)), (s * (x0 + x1) / 2, .865, 0)), arm(s))
        return shape
    def cuff(shape, slot, x, puffy, t=.028):
        for s in (1, -1):
            ring = lambda xx, p: np.stack([np.full(10, xx * s), .853 + (o := oval(10, ax_r(xx) + p, ax_r(xx) + p, 2.3, .5))[:, 0], o[:, 1]], 1)
            shape.add(slot, *outward(*loft([ring(x, puffy - .02), ring(x, puffy + .01), ring(x + t, puffy + .01), ring(x + t, puffy - .02)], (False, False)), (s * (x + t / 2), .853, 0)), arm(s))
        return shape
    def hands(shape, slot="skin", big=1.0):
        for s in (1, -1):
            j = ("Left" if s > 0 else "Right") + "Hand"
            shape.add(slot, *ball((s * .515, .85, .004), np.array([.072, .038, .055]) * big, 8, 5), j)
            t, f = ball((0, 0, 0), np.array([.042, .024, .024]) * big, 6, 4); t = turn(t, np.zeros(3), "y", -s * .95) + [s * .492, .848, .058 * big]; shape.add(slot, t, f, j)
        return shape
    def bare(shape, x0=.14):  # arms and hands with nothing on them
        sleeve(shape, "skin", x0, .47); return hands(shape)
    def neck(shape): return shape.add("skin", *outward(*loft([flat(oval(10, .078, .070, 2), .90), flat(oval(10, .070, .064, 2), 1.0)], (False, False)), (0, .95, 0)), "Neck")
    def collar(shape, slot, puffy=.012, y=.90, t=.036): return shape.add(slot, *outward(*loft([body(y, puffy - .01), body(y + .004, puffy + .014), body(y + t, puffy + .012), body(y + t, puffy - .016)], (False, False)), (0, y + t / 2, 0)), "Spine2")

    # Flat details laid on the front (side=1) or back (-1) of the body.
    def on_body(x, y, puffy):
        a, b = np.interp(y, ys, ax) + puffy, np.interp(y, ys, az) + puffy; return b * max(0, 1 - min(.995, abs(x / a)) ** 2.5) ** (1 / 2.5)
    def patch(shape, slot, outline, puffy=.018, rows=5, cols=2, side=1, w=spine):
        """outline(t) -> (y, left x, right x) for t from 0 to 1."""
        P, F = [], []
        for i in range(rows + 1):
            y, a, b = outline(i / rows)
            for j in range(cols + 1): x = a + (b - a) * j / cols; P.append((x, y, side * on_body(x, y, puffy)))
        for i in range(rows):
            for j in range(cols): a = i * (cols + 1) + j; b = a + 1; c = a + cols + 1; d = c + 1; F += [[a, b, c], [b, d, c]]
        P, F = np.array(P), np.array(F); nz = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]])[:, 2].sum() * side
        return shape.add(slot, P, F if nz > 0 else F[:, ::-1], w)
    rect = lambda y0, y1, a, b, a1=None, b1=None: (lambda t: (y0 + (y1 - y0) * t, a + ((a1 if a1 is not None else a) - a) * t, b + ((b1 if b1 is not None else b) - b) * t))
    def buttons(shape, slot, ys_, x=0.0, puffy=.02, r=.011):
        for y in ys_: shape.add(slot, *ball((x, y, on_body(x, y, puffy)), (r, r, .006), 6, 4), spine)
        return shape
    def pocket(shape, slot, trim, x, y, w, h, puffy):
        patch(shape, slot, rect(y - h, y, x - w, x + w), puffy, 2); return patch(shape, trim, rect(y - .014, y, x - w, x + w), puffy + .004, 1)

    # ── Tops ──
    Y0 = .455
    def tee(slot="top", long=False, trim=None, puffy=.012):
        o = neck(new()); torso(o, slot, Y0, .925, puffy)
        if long: sleeve(o, slot, .11, .445, puffy); hands(o)
        else: sleeve(o, slot, .11, .245, puffy + .008, flare=.006); bare(o, .2)
        return o
    o = tee(); collar(o, "top2"); cuff(o, "top2", .222, .014, .024); o.save("top-tee")
    o = tee(long=True, puffy=.022); cuff(o, "top2", .425, .02); hem(o, "top2", Y0, .022); pocket(o, "top2", "top", 0, .60, .10, .085, .036)
    ring = lambda y, a, b, z, t: np.stack([oval(14, a, b, 2.2, .5)[:, 0], y + t * oval(14, 1, 1, 2, .5)[:, 1] * -.5, oval(14, a, b, 2.2, .5)[:, 1] + z], 1)
    o.add("top", *outward(*loft([ring(.895, .125, .105, -.02, .06), ring(.905, .175, .15, -.035, .07), ring(.955, .185, .165, -.045, .09), ring(.985, .150, .13, -.035, .08), ring(.955, .105, .095, -.02, .06)], (False, False)), (0, .94, -.03)), "Spine2")
    for s in (1, -1): o.add("white", *tube([(s * .045, .885, on_body(.045, .86, .045)), (s * .05, .80, on_body(.05, .80, .038)), (s * .048, .745, on_body(.05, .75, .038))], .008, 5), "Spine2")
    o.save("top-hoodie")
    def jacket(o, slot, puffy=.026, open_at=.055, bottom=Y0 - .02):
        """Long sleeves and an open front over whatever is underneath."""
        torso(o, slot, bottom, .905, puffy); sleeve(o, slot, .11, .44, puffy - .004); return hands(o)
    o = neck(new()); torso(o, "top2", .80, .925, .008); jacket(o, "top"); cuff(o, "top2", .43, .008, .02)
    patch(o, "top2", rect(.665, .925, -.004, .004, -.085, .085), .030, 6, 4)  # shirt front
    patch(o, "top3", rect(.68, .905, -.012, .012, -.026, .026), .036, 5); o.add("top3", *cube((-.03, .885, on_body(0, .89, .02)), (.03, .925, on_body(0, .89, .055)), .008), "Spine2")
    for s in (1, -1):
        patch(o, "belt", lambda t, s=s: (.665 + .255 * t, s * (.004 + .080 * t), s * (.030 + .115 * t - .05 * max(0, t - .7) / .3)), .037, 6, 1)
    buttons(o, "belt", (.63, .56), 0, .03); patch(o, "top3", rect(.775, .80, .085, .135), .034, 1); o.save("top-suit")
    o = tee(); torso(o, "top2", Y0 + .015, .90, .030, close=(False, False)); patch(o, "top", rect(Y0 + .015, .925, -.035, .035, -.075, .075), .034, 7)
    for y in (.56, .67): hem(o, "top3", y, .032, .028)
    for s in (1, -1): patch(o, "top3", rect(.70, .885, s * .085, s * .115, s * .075, s * .105), .037, 4, 1); patch(o, "top3", rect(.70, .885, s * .085, s * .115, s * .075, s * .105), .037, 4, 1, -1)
    o.save("top-vest")
    o = neck(new()); torso(o, "skin", .82, .925, .004, close=(False, False)); torso(o, "top", Y0, .845, .014)
    for s in (1, -1):
        for side in (1, -1): patch(o, "top", rect(.835, .905, s * .055, s * .12, s * .07, s * .115), .014, 3, 1, side)
    hem(o, "top2", .832, .006, .016); patch(o, "top2", rect(.62, .72, -.06, .06), .020, 3); bare(o); o.save("top-tank")
    o = neck(new()); torso(o, "top2", .80, .925, .012); sleeve(o, "top2", .11, .445, .010); hands(o)
    for k_, y in enumerate((.445, .535, .625, .715, .805)): o.add("top", *outward(*loft([body(y, .018), body(y + .022, .052), body(y + .068, .052), body(y + .09, .018)], (k_ == 0, False)), (0, y + .045, 0)), spine)
    collar(o, "top", .03, .885, .06); patch(o, "belt", rect(.45, .90, -.008, .008), .062, 8); o.save("top-gilet")
    o = tee(long=True); collar(o, "top", .016); torso(o, "top2", .60, .865, .032, close=(False, False)); hem(o, "belt", Y0 - .005, .02, .038)
    for x in (-.10, 0, .10): o.add("belt", *cube((x - .038, .615, on_body(x, .65, .02)), (x + .038, .69, on_body(x, .65, .062)), .01), spine)
    for s in (1, -1): patch(o, "top2", rect(.86, .905, s * .07, s * .125), .03, 2, 1); patch(o, "top2", rect(.86, .905, s * .07, s * .125), .03, 2, 1, -1)
    cuff(o, "belt", .43, .012); o.save("top-tactical")
    o = neck(new()); torso(o, "top", Y0 - .02, .90, .045); collar(o, "metal", .05, .875, .06); sleeve(o, "top", .11, .42, .026); cuff(o, "top2", .29, .026, .035); cuff(o, "metal", .425, .018, .03); hands(o, "top2", 1.18)
    o.add("white", *cube((-.095, .66, on_body(0, .7, .03)), (.095, .80, on_body(0, .7, .085)), .015), spine)
    for x, c_ in ((-.055, "top3"), (0, "visor"), (.055, "metal")): o.add(c_, *ball((x, .765, on_body(0, .7, .088)), (.017, .017, .012), 6, 4), spine)
    o.add("top2", *cube((-.07, .685, on_body(0, .7, .06)), (.07, .72, on_body(0, .7, .093)), .006), spine); hem(o, "top2", .50, .045, .03)
    o.add("white", *cube((-.13, .57, -.30), (.13, .88, -.13), .03), spine); o.save("top-space")
    # Shirt with a collar and rolled sleeves; bow tie and tie versions.
    def shirt(slot="top", rolled=True):
        o = neck(new()); torso(o, slot, Y0, .925, .012)
        if rolled: sleeve(o, slot, .11, .325, .012); cuff(o, slot, .305, .022, .035); bare(o, .3)
        else: sleeve(o, slot, .11, .445, .012); hands(o); cuff(o, slot, .43, .014, .02)
        for s in (1, -1): o.add(slot, *outward([(s * .004, .93, .095), (s * .085, .945, .055), (s * .085, .885, .105), (s * .035, .872, .125), (s * .01, .92, .080), (s * .085, .94, .045), (s * .08, .89, .085), (s * .035, .88, .105)], [[0, 1, 2], [0, 2, 3], [4, 6, 5], [4, 7, 6], [0, 4, 5], [0, 5, 1], [1, 5, 6], [1, 6, 2], [2, 6, 7], [2, 7, 3], [3, 7, 4], [3, 4, 0]]), "Spine2")
        return o
    o = shirt(); buttons(o, "top2", (.84, .75, .66, .57), 0, .016); pocket(o, "top", "top2", .085, .79, .038, .07, .018); o.save("top-shirt")
    o = shirt(); buttons(o, "top2", (.76, .67, .58), 0, .016)
    for s in (1, -1): o.add("top3", *outward(*loft([np.array([(s * x, .885 + a * h, .135 + b * .018) for a, b in ((1, 1), (1, -1), (-1, -1), (-1, 1))]) for x, h in ((.008, .016), (.05, .036), (.072, .034))]), (s * .04, .885, .135)), "Spine2")
    o.add("top3", *cube((-.016, .866, .118), (.016, .904, .162), .006), "Spine2"); o.save("top-bowtie")
    # Dungarees: a striped or plain tee under a bib with straps and a big pocket.
    o = neck(new()); torso(o, "top2", .60, .925, .010); collar(o, "top2", .012); sleeve(o, "top2", .11, .325, .012); cuff(o, "top2", .305, .022, .035); bare(o, .3)
    torso(o, "top", Y0 - .02, .645, .024); patch(o, "top", rect(.63, .80, -.115, .115, -.095, .095), .026, 4, 4); patch(o, "top", rect(.63, .78, -.10, .10, -.06, .06), .024, 4, 3, -1)
    for s in (1, -1):
        patch(o, "top", rect(.785, .905, s * .070, s * .100, s * .080, s * .108), .028, 4, 1); patch(o, "top", rect(.765, .905, s * .03, s * .06, s * .080, s * .108), .026, 4, 1, -1); buttons(o, "metal", (.79,), s * .085, .034, .015)
    pocket(o, "top3", "top", 0, .745, .062, .10, .034); o.save("top-dungarees")
    # Leather-style jacket: open over a tee, wide lapels, studs and a zip.
    o = neck(new()); torso(o, "top2", .78, .925, .010); jacket(o, "top", .028, bottom=.485); patch(o, "top2", rect(.49, .925, -.045, .045, -.07, .07), .031, 7, 2)
    for s in (1, -1):
        patch(o, "belt", lambda t, s=s: (.70 + .215 * t, s * (.05 + .012 * t), s * (.075 + .085 * math.sin(math.pi * min(1, t * .9)) * .8)), .038, 5, 1)
        for y in (.52, .60, .68): buttons(o, "metal", (y,), s * .062, .034, .010)
        patch(o, "metal", rect(.60, .625, s * .10, s * .155), .034, 1, 1)
    hem(o, "belt", .485, .026, .03); cuff(o, "metal", .425, .022, .014); o.save("top-leather")
    # Lab coat: long, open, over a shirt.
    o = neck(new()); torso(o, "top2", .72, .925, .008); jacket(o, "top", .028, bottom=.47)
    coat = [flat(oval(20, a, b, 2.5, .5), y) for y, a, b in ((.485, .252, .204), (.38, .262, .214), (.24, .272, .224))]
    P, F = loft(coat, (False, False)); F = np.array([t for t in F if not (P[t][:, 2].min() > .12 and abs(P[t][:, 0]).max() < .11)]); P, F = outward(P, F, (0, .36, 0)); o.add("top", P, F, hips_legs); o.add("belt", P * [.93, 1, .93], F[:, ::-1], hips_legs)
    patch(o, "top2", rect(.47, .925, -.05, .05, -.07, .07), .031, 7, 3); buttons(o, "top3", (.84, .75, .66, .57), 0, .036)
    for s in (1, -1): patch(o, "belt", lambda t, s=s: (.72 + .195 * t, s * (.052 + .016 * t), s * (.064 + .085 * t)), .037, 5, 1)
    pocket(o, "top", "belt", .115, .79, .035, .06, .036); o.save("top-coat")
    # Dress: a fitted top with a full skirt.
    o = neck(new()); torso(o, "top", .54, .915, .010); collar(o, "top2", .010, .885, .03); sleeve(o, "top", .11, .22, .022, flare=.012); bare(o, .19); hem(o, "top2", .545, .010, .035)
    def skirt(o, slot, top, low, a, trim=None):
        rows = [flat(oval(18, np.interp(top, ys, ax) + .016 + (a) * t ** .8, np.interp(top, ys, az) + .016 + a * .95 * t ** .8, 2.3, .5), top + (low - top) * t) for t in (0, .3, .65, 1)]
        P, F = outward(*loft(rows, (False, False)), (0, (top + low) / 2, 0)); o.add(slot, P, F, hips_legs)
        if trim: r = rows[-1]; P, F = outward(*loft([r * [1.012, 1, 1.012], r * [1.012, 1, 1.012] + [0, .03, 0]], (False, False)), (0, low, 0)); o.add(trim, P, F, hips_legs)
        return o
    skirt(o, "top", .56, .215, .085, "top2"); o.save("top-dress")

    # ── Bottoms ──
    leg_r = lambda y: float(np.interp(y, [.05, .12, .26, .36, .43], [.072, .074, .082, .092, .098]))
    def legs(shape, slot, y0, y1, puffy=0.0, flare=0.0, n=10, closed=True):
        lv = [y1] + [y for y in (.36, .30, .26, .22, .15) if y0 + .012 < y < y1 - .012] + [y0]
        for s in (1, -1):
            x = lambda y: s * float(np.interp(y, [.05, .43], [.105, .100])); rings = [flat(oval(n, leg_r(y) + puffy + flare * (y1 - y) / (y1 - y0), leg_r(y) + puffy + flare * (y1 - y) / (y1 - y0), 2.4, .5), y, x(y)) for y in lv]
            shape.add(slot, *outward(*loft(rings, (False, closed)), (s * .102, (y0 + y1) / 2, 0)), leg(s))
        return shape
    def leg_band(shape, slot, y, puffy, t=.03):
        for s in (1, -1):
            c = lambda yy, p: flat(oval(10, leg_r(yy) + p, leg_r(yy) + p, 2.4, .5), yy, s * .103); shape.add(slot, *outward(*loft([c(y, puffy - .02), c(y, puffy + .01), c(y + t, puffy + .01), c(y + t, puffy - .02)], (False, False)), (s * .103, y + t / 2, 0)), leg(s))
        return shape
    def seat(shape, slot, puffy=.008, top=.475): return torso(shape, slot, .385, top, puffy, close=(True, True))
    def bare_legs(shape, y1=.40): return legs(shape, "skin", .05, y1)
    o = legs(seat(new(), "bottom"), "bottom", .055, .43, .008); leg_band(o, "bottom2", .055, .012, .035); hem(o, "bottom2", .445, .010, .03); o.save("bottom-jeans")
    o = bare_legs(legs(seat(new(), "bottom", .012), "bottom", .235, .43, .020, .012), .30); leg_band(o, "bottom2", .235, .030, .022); o.save("bottom-shorts")
    o = bare_legs(legs(seat(new(), "bottom", .012), "bottom", .255, .43, .016, .014), .30)
    for s in (1, -1): o.add("bottom2", *outward(*loft([np.array([(s * (.100 + leg_r(y) + .016 + g + e_), y, z) for e_, z in ((-.012, -.026), (.006, -.026), (.006, .026), (-.012, .026))]) for y, g in ((.43, .004), (.34, .012), (.255, .016))]), (s * .19, .34, 0)), leg(s))
    leg_band(o, "white", .10, .010, .06); o.save("bottom-sport")
    o = legs(seat(new(), "bottom"), "bottom", .06, .43, .004); hem(o, "bottom2", .445, .010, .026); o.add("metal", *cube((-.028, .445, .175), (.028, .475, .196), .005), "Hips"); o.save("bottom-smart")
    o = legs(seat(new(), "bottom", .014), "bottom", .065, .43, .018); leg_band(o, "bottom2", .065, .016, .03)
    for s in (1, -1): a_, b_ = sorted((s * .180, s * .222)); o.add("bottom2", *cube((a_, .225, -.052), (b_, .32, .052), .012), leg(s)); o.add("bottom", *cube((a_ - .002, .295, -.056), (b_ + .004, .325, .056), .008), leg(s))
    hem(o, "bottom2", .445, .014, .03); o.save("bottom-cargo")
    o = legs(seat(new(), "bottom"), "bottom", .055, .43, .008); hem(o, "bottom2", .445, .010, .03)
    for s, y in ((1, .25), (-1, .28), (-1, .17)): o.add("skin", *ball((s * .103, y, leg_r(y) - .004), (.050, .020, .020), 8, 4), leg(s)); o.add("white", *ball((s * .103, y - .014, leg_r(y) - .002), (.056, .008, .018), 8, 4), leg(s))
    o.save("bottom-ripped")
    o = bare_legs(seat(new(), "bottom", .004)); skirt(o, "bottom", .478, .245, .072, "bottom2"); hem(o, "bottom2", .455, .014, .03); o.save("bottom-skirt")
    o = legs(seat(new(), "bottom", .030), "bottom", .075, .43, .030); leg_band(o, "bottom2", .235, .030, .035); leg_band(o, "bottom2", .075, .024, .03); o.save("bottom-space")

    # ── Shoes ── each is a rounded wedge, longer at the toe
    def foot(shape, slot, h=.105, puffy=0.0, y0=.0, long=.0, n=12, w=.088):
        for s in (1, -1):
            j = ("Left" if s > 0 else "Right") + "Foot"; c = lambda y, a, b0, b1: np.stack([(o_ := oval(n, 1, 1, 2.6, .5))[:, 0] * (a + puffy) + s * .108, np.full(n, y), np.where(o_[:, 1] > 0, o_[:, 1] * (b1 + puffy + long), o_[:, 1] * (b0 + puffy))], 1)
            shape.add(slot, *outward(*loft([c(y0, w * .97, .088, .165), c(y0 + .02, w, .092, .172), c(y0 + h * .5, w * .98, .092, .160), c(y0 + h * .82, w * .9, .088, .105), c(y0 + h, w * .82, .080, .072)]), (s * .108, y0 + h / 2, .03)), j)
        return shape
    def sole(shape, slot, t=.03, puffy=.008, long=.0): return foot(shape, slot, t, puffy, .0, long)
    def shaft(shape, slot, y0, y1, puffy): return legs(shape, slot, y0, y1, puffy, closed=False)
    laces = lambda shape, slot, y=.085: [shape.add(slot, *cube((s * .108 - .032, y + i * .016 - .006, .118 - i * .026), (s * .108 + .032, y + i * .016 + .006, .134 - i * .026)), ("Left" if s > 0 else "Right") + "Foot") for s in (1, -1) for i in range(2)]
    o = sole(foot(new(), "shoes", .115), "shoes2"); laces(o, "shoes2"); leg_band(o, "white", .10, .004, .025); o.save("shoes-trainers")
    o = sole(foot(new(), "shoes", .115), "shoes2"); shaft(o, "shoes", .08, .165, .010); leg_band(o, "shoes2", .150, .010, .018)
    for s in (1, -1): o.add("shoes2", *ball((s * .108, .045, .145), (.062, .035, .045), 8, 4), ("Left" if s > 0 else "Right") + "Foot")
    laces(o, "shoes2"); o.save("shoes-hightops")
    o = sole(foot(new(), "shoes", .095, -.004, long=.012), "shoes2", .02, .002, .014); o.save("shoes-smart")
    o = sole(foot(new(), "shoes", .13, .008), "shoes2", .035, .014); shaft(o, "shoes", .09, .20, .016); leg_band(o, "shoes2", .185, .016, .024); laces(o, "shoes2", .095); o.save("shoes-boots")
    o = sole(foot(new(), "skin", .085, -.016), "shoes2", .026, .0)
    for s in (1, -1): o.add("shoes", *ball((s * .108, .055, .075), (.088, .045, .042), 10, 4), ("Left" if s > 0 else "Right") + "Foot")
    o.save("shoes-sliders")
    o = foot(new(), "shoes", .075, -.006); foot(o, "skin", .085, -.020, .012); o.save("shoes-pumps")
    o = sole(foot(new(), "shoes", .14, .020), "shoes2", .045, .026); shaft(o, "shoes", .10, .19, .030); leg_band(o, "shoes2", .175, .030, .024); o.save("shoes-space")

    # ── Head ──
    C, Q = grid(8); hp, hf = puff(C), tris(Q); o = new().add("skin", hp, hf, "Head")
    for s in (1, -1): o.add("skin", *ball((s * .412, 1.315, -.015), (.034, .066, .048), 7, 5), "Head")
    o.save("head", 60); 

    A, B, Cc = hp[hf[:, 0]], hp[hf[:, 1]], hp[hf[:, 2]]
    def front(x, y):
        """How far forward the face is at (x, y)."""
        d = (B[:, 1]-Cc[:, 1])*(A[:, 0]-Cc[:, 0])+(Cc[:, 0]-B[:, 0])*(A[:, 1]-Cc[:, 1]); d = np.where(abs(d) < 1e-12, 1e-12, d)
        u = ((B[:, 1]-Cc[:, 1])*(x-Cc[:, 0])+(Cc[:, 0]-B[:, 0])*(y-Cc[:, 1]))/d; v = ((Cc[:, 1]-A[:, 1])*(x-Cc[:, 0])+(A[:, 0]-Cc[:, 0])*(y-Cc[:, 1]))/d; w = 1-u-v
        ok = (u > -1e-6) & (v > -1e-6) & (w > -1e-6); return (u*A[:, 2]+v*B[:, 2]+w*Cc[:, 2])[ok].max() if ok.any() else .25
    X, Y = EYE; U = HALF[0]
    rig.face = dict(lo=(HEAD-HALF).tolist(), hi=(HEAD+HALF).tolist(), eyeY=Y, eyeX=X, mid=HEAD.tolist(), radius=HALF.tolist(), half=float(U), faceZ=float(front(X, Y)))
    def shape(name, polys):
        """Flat drawings on the face: [(slot, outline, lift)], fan-filled."""
        o = new()
        for slot, pts, lift in polys:
            c = np.mean(pts, 0); r = [c] + list(pts); P = [(x, y, front(x, y) + lift) for x, y in r]; n = len(pts); area = sum(pts[i][0]*pts[(i+1) % n][1]-pts[(i+1) % n][0]*pts[i][1] for i in range(n))
            o.add(slot, P, [[0, 1+i, 1+(i+1) % n] if area > 0 else [0, 1+(i+1) % n, 1+i] for i in range(n)], "Head")
        o.save(name, 80)
    ell = lambda x, y, a, b, n=14: [(x+a*math.cos(2*math.pi*i/n), y+b*math.sin(2*math.pi*i/n)) for i in range(n)]
    def line(slot, p, w0, w1=None, lift=.004):
        w1 = w0 if w1 is None else w1; up, dn = [], []
        for i, (x, y) in enumerate(p):
            a, b = p[max(0, i-1)], p[min(len(p)-1, i+1)]; dx, dy = b[0]-a[0], b[1]-a[1]; l = math.hypot(dx, dy) or 1; w = w0+(w1-w0)*i/(len(p)-1); up.append((x-dy/l*w, y+dx/l*w)); dn.append((x+dy/l*w, y-dx/l*w))
        return [(slot, [dn[i], dn[i+1], up[i+1], up[i]], lift) for i in range(len(p)-1)]
    rx, ry = .027, .056; L1, L2, L3 = .004, .008, .011
    def eye(s, kind):
        x = s * X; out = []
        if kind == "closed": return line("eye", [(x+.045*math.cos(a), Y+.016*math.sin(a)-.008) for a in np.linspace(math.pi, 0, 6)], .010, .010, L1)
        if kind == "dots": return [("eye", ell(x, Y, .024, .025, 10), L1)]
        if kind == "sparkle": out = [("eye", ell(x, Y, .037, .062), L1), ("white", ell(x+.011, Y+.024, .014, .018, 8), L2), ("white", ell(x-.012, Y-.024, .008, .009, 6), L2)]
        elif kind == "sleepy": out = [("eye", [(x+rx*1.1*math.cos(a), Y-.004+ry*.72*math.sin(a)) for a in np.linspace(math.pi, 2*math.pi, 9)], L1)] + line("eye", [(x-.045, Y), (x+.045, Y)], .009, .009, L2)
        elif kind == "focused": out = [("eye", ell(x, Y-.004, rx*1.1, ry*.68, 12), L1)] + line("eye", [(x-s*.044, Y+.030), (x+s*.044, Y+.046)][::s], .009, .009, L2)
        else: out = [("eye", ell(x, Y, rx, ry), L1), ("white", ell(x+.007, Y+.025, .008, .011, 7), L2)]
        if fem and kind != "focused": out += line("eye", [(x+s*.018, Y+.040), (x+s*.050, Y+.062)][::s], .004 if s < 0 else .009, .009 if s < 0 else .004, L2)
        return out
    for n_ in ("round", "sparkle", "sleepy", "focused", "dots"): shape(f"eyes-{n_}", eye(1, n_) + eye(-1, n_))
    shape("eyes-wink", eye(1, "round") + eye(-1, "closed")); shape("eyes-closed", eye(1, "closed") + eye(-1, "closed"))
    for kind, (inn, outr, w, up) in {"soft": (.004, -.004, .010, .092), "bold": (.004, -.006, .018, .094), "raised": (.020, .010, .011, .112), "fierce": (-.020, .016, .016, .086)}.items():
        o = new()  # brows are little raised bars
        for s in (1, -1):
            a, b = np.array([s*(X-.050), Y+up+inn]), np.array([s*(X+.052), Y+up+outr]); q = [a+[0, w], b+[0, w*.7], b-[0, w*.7], a-[0, w]]; P = [(x, y, front(x, y)+.016) for x, y in q] + [(x, y, front(x, y)-.01) for x, y in q]
            o.add("brow", *outward(P, [[0, 1, 2], [0, 2, 3], [0, 4, 5], [0, 5, 1], [1, 5, 6], [1, 6, 2], [2, 6, 7], [2, 7, 3], [3, 7, 4], [3, 4, 0]]), "Head")
        o.save(f"brows-{kind}", 30)
    my = Y - .150; arc = lambda w, d, x0=0, tilt=0, n=7: [(x0+w*t, my-d*(1-t*t)+tilt*t) for t in np.linspace(-1, 1, n)]
    shape("mouth-smile", line("mouth", arc(.062, .026), .008)); shape("mouth-smirk", line("mouth", arc(.055, .014, .014, .016), .006, .009)); shape("mouth-small", line("mouth", arc(.026, .009, n=4), .008))
    grin = lambda w, d, y=my+.012: [(x, y) for x in np.linspace(w, -w, 5)] + [(w*math.cos(a), y+d*math.sin(a)) for a in np.linspace(math.pi, 2*math.pi, 9)[1:-1]]
    shape("mouth-grin", [("mouth", grin(.078, .058), L1), ("white", grin(.064, .030, my+.007), L2)]); shape("mouth-laugh", [("mouth", grin(.074, .080), L1), ("tongue", ell(0, my-.046, .036, .020, 9), L2), ("white", grin(.058, .016, my+.007), L2)])
    shape("mouth-cheeky", line("mouth", arc(.062, .026), .008) + [("tongue", ell(.026, my-.030, .018, .021, 8), L2)])
    cheek = [(s*(X+.075), Y-.085) for s in (1, -1)]; star = lambda x, y, r: [(x+r*(1 if i % 2 == 0 else .42)*math.cos(math.pi/2+i*math.pi/5), y+r*(1 if i % 2 == 0 else .42)*math.sin(math.pi/2+i*math.pi/5)) for i in range(10)]
    shape("extras-rosy", [("blush", ell(x, y, .050, .034, 10), L1) for x, y in cheek]); shape("extras-freckles", [("blush", ell(x+dx, y+dy, .008, .008, 5), L1) for x, y in cheek for dx, dy in ((-.034, .008), (-.004, -.010), (.028, .012), (-.012, .030))])
    shape("extras-star", [("extra", star(*cheek[0], .044), L2)]); a, b = cheek[1]; shape("extras-plaster", [("extra", [(a-.048, b-.006), (a+.040, b-.030), (a+.048, b+.006), (a-.040, b+.030)], L1), ("white", ell(a, b, .013, .012, 6), L2)])
    shape("extras-paint", [("extra", [(x-.05, y+dy-.008), (x+.05, y+dy-.008), (x+.05, y+dy+.008), (x-.05, y+dy+.008)], L2) for x, y in cheek for dy in (-.018, .018)])
    # Beards hug the jaw; moustaches sit just under the nose line.
    jaw = lambda m: ((m[:, 1] < -.36) & (m[:, 2] > -.25) & (m[:, 1] > -1.01)) | ((abs(m[:, 0]) > .98) & (m[:, 1] < .1) & (m[:, 2] > -.3) & (m[:, 2] < .35))
    mouthhole = lambda m: ~((m[:, 2] > .98) & (abs(m[:, 0]) < .25) & (m[:, 1] > -.62))
    new().add("hair", *shell(lambda m: jaw(m) & mouthhole(m), lambda c: .022+.03*step(-c[:, 1], .5, 1)*step(c[:, 2], 0, 1)), "Head").save("face-beard")
    new().add("hair", *shell(lambda m: (m[:, 2] > .75) & (m[:, 1] < -.62) & (abs(m[:, 0]) < .23), lambda c: .016+.022*step(-c[:, 1], .6, 1)), "Head").save("face-goatee")
    def tache(o, w=.085, drop=.020, t=.020):
        for s in (1, -1): p = [(s*x, my+.042-drop*(x/w)**2+(.012 if x < .01 else 0), front(s*x, my+.03)+.012) for x in np.linspace(.004, w, 5)]; o.add("hair", *tube(p, [t*.8, t, t*.95, t*.7, .004], 6), "Head")
        return o
    tache(new()).save("face-moustache"); o = tache(new(), .11, .014, .017); o.save("face-handlebar")

    # ── Hair ── c is a point on the cube: x side, y up, z front, each -1..1
    N = 10
    top_ = lambda m: m[:, 1] > .98; sides = lambda m: abs(m[:, 0]) > .98; back = lambda m: m[:, 2] < -.98; face = lambda m: m[:, 2] > .98
    def cut(fringe=.55, ear=-.05, front_z=.45, nape=-.55, burn=-.05):
        """A hairline: how low it comes at the fringe, over the ears and at the nape."""
        return lambda m: top_(m) | (face(m) & (m[:, 1] > fringe)) | (sides(m) & (m[:, 1] > ear) & (m[:, 2] < front_z)) | (sides(m) & (m[:, 1] > .5)) | (back(m) & (m[:, 1] > nape)) | (sides(m) & (m[:, 2] < -.45) & (m[:, 1] > nape))
    def hair(name, *parts, angle=44):
        o = new()
        for p in parts: o.add("hair", *p, "Head")
        o.save(name, angle)
    at = lambda x, y, z: HEAD + HALF * np.array([x, y, z])
    hair("scalp", shell(cut(.55, .1, .35, -.3), .010))
    crown = lambda c, h: h*step(c[:, 1], .3, 1)
    hair("hair-short", shell(cut(.60, .05, .38, -.5), lambda c: .035+crown(c, .035)))
    hair("hair-quiff", shell(cut(.62, .0, .35), lambda c: .035+crown(c, .05)+.12*step(c[:, 2], .1, 1)*step(c[:, 1], .55, 1), N, lambda c: np.stack([.05*step(c[:, 1], .8, 1)*step(c[:, 2], .2, 1), 0*c[:, 0], .04*step(c[:, 1], .8, 1)*step(c[:, 2], .4, 1)], 1)))
    rnd = np.random.default_rng(5); curls = []
    for x in np.linspace(-.85, .85, 5):
        for z in np.linspace(-.85, .8, 5): curls.append(ball(at(x, 1.02+rnd.uniform(-.05, .08)-.22*max(abs(x), abs(z))**4, z), .125*rnd.uniform(.9, 1.15), 5, 3))
    for s in (1, -1):
        for y, z in ((.62, .45), (.55, -.05), (.6, -.6), (.2, -.35), (.15, -.85)): curls.append(ball(at(s*1.0, y, z), .11, 5, 3))
    for x in (-.6, 0, .6): curls.append(ball(at(x, .4, -1.02), .125, 5, 3)); curls.append(ball(at(x, -.05, -1.0), .105, 5, 3))
    for x in (-.66, -.22, .22, .66): curls.append(ball(at(x, .82, .92), .10, 5, 3))
    hair("hair-curly", shell(cut(.62, .05, .35), .03), *curls)
    hair("hair-swoop", shell(cut(.42, -.1, .4), lambda c: .045+crown(c, .06)+.05*step(c[:, 0], -.4, 1)*step(c[:, 1], .4, 1), N, lambda c: np.stack([.03*step(c[:, 1], .6, 1), -.075*step(c[:, 2], .9, 1)*step(c[:, 0], -.5, 1)*step(-c[:, 1], -.75, -.35), 0*c[:, 0]], 1)))
    hair("hair-tied", shell(cut(.60, .0, .35, -.6), lambda c: .032+crown(c, .03)), ball(at(0, 1.22, -.35), (.125, .115, .125), 8, 5), outward(*tube([at(0, 1.05, -.33), at(0, 1.12, -.34)], .085, 8)))
    hair("hair-spiky", shell(cut(.55, .0, .35, -.6), .03, 6, poke=lambda m: np.where(m[:, 1] > -.2, .17, .10)), angle=20)
    strip = lambda m: (abs(m[:, 0]) < .23) & (top_(m) | (face(m) & (m[:, 1] > .55)) | (back(m) & (m[:, 1] > -.25)))
    hair("hair-mohawk", shell(cut(.62, .1, .35, -.3), .008), shell(strip, lambda c: .13+.14*step(c[:, 1], .4, 1), N, lambda c: np.stack([-c[:, 0]*.05, 0*c[:, 0], -.05*step(c[:, 1], .9, 1)], 1)))
    long_cut = lambda m: (top_(m) | (face(m) & (m[:, 1] > .50)) | (sides(m) & (m[:, 2] < np.where(m[:, 1] < -.5, .3, .55))) | back(m)) & (m[:, 1] > -1.0)
    hair("hair-bob", shell(long_cut, lambda c: .05+crown(c, .035)+.035*step(-c[:, 1], .2, 1), N, hang=(-.35, .36)))
    hair("hair-long", shell(long_cut, lambda c: .045+crown(c, .035), N, hang=(-.35, .80)))
    part = lambda m: long_cut(m) & ~(face(m) & (abs(m[:, 0]) < .55) & (m[:, 1] < .72))
    hair("hair-waves", shell(part, lambda c: .058+crown(c, .04)+.030*np.sin(c[:, 1]*11)*step(-c[:, 1], -.3, .1), N, hang=(-.35, .62)))
    tail = lambda p0, pts, r: tube([p0, *pts], r, 7)
    hair("hair-ponytail", shell(cut(.55, -.05, .4, -.7), lambda c: .035+crown(c, .03)), tail(at(0, .62, -1.05), [at(0, .70, -1.35), at(0, .30, -1.62), at(0, -.35, -1.62), at(0, -.95, -1.45)], [.06, .115, .135, .11, .02]))
    hair("hair-pigtails", shell(cut(.52, -.05, .4, -.7), lambda c: .035+crown(c, .03)), *[tail(at(s*1.0, .35, -.35), [at(s*1.16, .38, -.38), at(s*1.29, .16, -.4), at(s*1.33, -.25, -.4), at(s*1.29, -.7, -.38), at(s*1.18, -1.1, -.35)], [.045, .075, .105, .105, .08, .015]) for s in (1, -1)])
    hair("hair-buns", shell(cut(.55, -.05, .4, -.7), lambda c: .035+crown(c, .02)), *[ball(at(s*.60, 1.14, -.1), .155, 9, 6) for s in (1, -1)])
    hair("hair-braids", shell(cut(.58, -.05, .4, -.7), lambda c: .030+crown(c, .02)), *[ball(at(s*1.06, -.05-.27*i, -.30), (.072-.005*i, .068, .072-.005*i), 6, 4) for s in (1, -1) for i in range(6)])
    hair("hair-locs", shell(cut(.55, -.05, .4, -.7), lambda c: .040+crown(c, .05)), *[tube([at(x*.92, .55, z), at(x*1.12, .1, z*1.05), at(x*1.12, -.75-.12*((i*7) % 3), z*1.05)], [.05, .052, .034], 6) for i, (x, z) in enumerate([(s*1, z) for s in (1, -1) for z in (.25, -.12, -.5, -.85)] + [(x, -1.12) for x in (-.6, -.2, .2, .6)])])
    hair("hair-afro", shell(lambda m: cut(.50, -.25, .35, -.8)(m), lambda c: .16+.05*step(c[:, 1], .2, 1), 8), angle=60)
    hair("hair-flattop", shell(cut(.62, .05, .35), lambda c: .020+.02*step(c[:, 1], .5, 1)), outward(*loft([flat(oval(14, *(HALF[[0, 2]]*k_), 4, .5), y) for y, k_ in ((1.60, .97), (1.70, 1.02), (1.86, 1.04), (1.885, .99))]), (0, 1.75, 0)))
    hair("hair-receding", shell(lambda m: (sides(m) & (m[:, 1] > -.25) & (m[:, 2] < .1)) | (back(m) & (m[:, 1] > -.7)) | (top_(m) & ((abs(m[:, 0]) > .7) | (m[:, 2] < -.7)) & (m[:, 2] < .3)), .05))
    hair("hair-under", shell(lambda m: long_cut(m) & ~(face(m) & (m[:, 1] < .62)), .022, N, hang=(-.35, .45)))

    # ── Hats ── fitted over the head; hat = main colour, hat2 = trim
    def hat(name, *parts, angle=44):
        o = new()
        for slot, p in parts: o.add(slot, *p, "Head")
        o.save(name, angle)
    def rnd_ring(k_, y, e=3.2, n=20, dz=0): return flat(oval(n, HALF[0]*k_, HALF[2]*k_*1.02, e, .5), y, 0, dz)
    def brim(inner, outer, y, t=.022, curl=lambda P: 0*P[:, 0], n=20):
        lift = lambda R: R + np.stack([0*R[:, 0], curl(R), 0*R[:, 0]], 1); a, b, c, d = rnd_ring(inner, y, n=n), lift(rnd_ring(outer, y, 2.4, n)), lift(rnd_ring(outer, y+t, 2.4, n)), rnd_ring(inner, y+t, n=n)
        P, F = loft([a, b, c, d], (False, False)); return outward(P, F, (0, y+t/2, 0)) if False else (P, F if np.cross(P[F[0, 1]]-P[F[0, 0]], P[F[0, 2]]-P[F[0, 0]])[1] < 0 else F[:, ::-1])
    above = lambda y: (lambda m: m[:, 1] > y); dome = lambda y, l, up=0.0: shell(above(y), lambda c: l+up*step(c[:, 1], .4, 1), 8)
    def peak(y=.42, reach=.27, w=.80, t=.030):
        P, F = [], []; n = 9
        for k_, (dy, o_) in enumerate(((0, 0), (-.105, 1))):
            for q in (0, t):
                for x in np.linspace(-1, 1, n): z0 = HALF[2]*max(0, 1-abs(x*w)**3.5)**(1/3.5); P.append((x*HALF[0]*w*1.06, HEAD[1]+HALF[1]*y+dy+q, z0+.02+o_*reach*max(0, 1-abs(x)**2.6)**.5))
        i = lambda r, j: r*n+j
        for j in range(n-1): F += [[i(1, j), i(3, j), i(1, j+1)], [i(1, j+1), i(3, j), i(3, j+1)], [i(0, j), i(0, j+1), i(2, j)], [i(0, j+1), i(2, j+1), i(2, j)], [i(2, j), i(2, j+1), i(3, j)], [i(2, j+1), i(3, j+1), i(3, j)]]
        P = np.array(P); F = np.array(F); mid = P[F].mean(1); nn = np.cross(P[F[:, 1]]-P[F[:, 0]], P[F[:, 2]]-P[F[:, 0]])
        level = mid[:, 1] - np.interp(mid[:, 2], [HALF[2], HALF[2]+reach], [HEAD[1]+HALF[1]*y+t/2, HEAD[1]+HALF[1]*y-.105+t/2]); want = np.where(abs(nn[:, 1]) > 1e-5, np.sign(level)*np.sign(nn[:, 1]), np.sign(nn[:, 2])); return P, np.where((want < 0)[:, None], F[:, ::-1], F)
    band = lambda y0, y1, l: shell(lambda m: (m[:, 1] > y0) & (m[:, 1] < y1) & ~top_(m), l, N)
    hat("hat-cap", ("hat", dome(.30, .055)), ("hat2", peak(.46)), ("hat2", ball((0, 1.79, 0), (.035, .018, .035), 6, 4)))
    hat("hat-beanie", ("hat", dome(.30, .055, .02)), ("hat2", band(.20, .60, .085)), ("hat2", ball((0, 1.86, 0), .085, 8, 5)))
    hat("hat-party", ("hat", outward(*loft([flat(oval(12, r, r), y) for y, r in ((1.70, .20), (1.90, .11), (2.10, .012))]), (0, 1.85, 0))), ("hat2", ball((0, 2.12, 0), .048, 7, 5)), ("hat2", outward(*loft([flat(oval(12, r, r), y) for y, r in ((1.80, .158), (1.84, .138))], (False, False)), (0, 1.82, 0))))
    arc3 = [(.520*math.cos(a), 1.33+.515*math.sin(a), -.02) for a in np.linspace(0, math.pi, 13)]
    hat("hat-headphones", ("hat", tube(arc3, .030, 6)), *[(c_, ball((s*(.500+g), 1.31, -.01), (.045, r, r), 10, 5)) for s in (1, -1) for c_, g, r in (("hat2", 0, .115), ("hat", .035, .085))])
    hat("hat-tophat", ("hat", brim(.80, 1.32, 1.66)), ("hat", outward(*loft([rnd_ring(k_, y, 2.6) for k_, y in ((.80, 1.66), (.78, 1.80), (.84, 2.08), (.80, 2.10))]), (0, 1.88, 0))), ("hat2", outward(*loft([rnd_ring(.825, 1.69, 2.6), rnd_ring(.815, 1.76, 2.6)], (False, False)), (0, 1.72, 0))))
    pts = []
    for i in range(24): o_ = oval(24, HALF[0]*.95, HALF[2]*.98, 3, .5)[i]; pts.append((o_[0]*1.03, 1.80+(.13 if i % 4 == 0 else .0 if i % 4 == 2 else .055), o_[1]*1.03))
    cr = [flat(oval(24, HALF[0]*.92, HALF[2]*.95, 3, .5), 1.66), flat(oval(24, HALF[0]*.96, HALF[2]*.99, 3, .5), 1.66), np.array(pts), np.array(pts)*[.96, 1, .96]]; P, F = loft(cr, (False, False)); F = outward(P, F, (0, 1.74, 0))[1]
    hat("hat-crown", ("hat", (P, F)), ("hat", (np.concatenate(cr[2:4] + [cr[3]*[1, 0, 1]+[0, 1.66, 0]]), np.array([[a, b, c] for j in range(24) for a, b, c in ((24+j, 48+j, 24+(j+1) % 24), (24+(j+1) % 24, 48+j, 48+(j+1) % 24))]))), *[("hat2", ball((x, 1.73, z), .026, 6, 4)) for x, z in ((0, .375), (.24, .355), (-.24, .355))])
    ridge = shell(lambda m: (abs(m[:, 0]) < .2) & (top_(m) | (~sides(m) & (m[:, 1] > .5))), .105, N)
    hat("hat-hardhat", ("hat", dome(.36, .075, .02)), ("hat", ridge), ("hat", brim(1.06, 1.30, 1.475, .024)), ("hat", peak(.34, .16, .9)))
    hat("hat-chef", ("hat2", outward(*loft([rnd_ring(.98, 1.60), rnd_ring(1.0, 1.78)], (False, False)), (0, 1.7, 0))), ("hat", outward(*loft([rnd_ring(k_, y, 2.4) for k_, y in ((.98, 1.76), (1.16, 1.86), (1.16, 1.98), (.9, 2.06))]), (0, 1.9, 0))))
    hat("hat-explorer", ("hat", dome(.42, .07, .05)), ("hat", brim(1.05, 1.52, 1.49, .024, lambda R: -.05*(abs(R[:, 2])/.55)**2)), ("hat2", outward(*loft([rnd_ring(1.18, 1.505), rnd_ring(1.16, 1.565)], (False, False)), (0, 1.53, 0))))
    hat("hat-straw", ("hat", outward(*loft([rnd_ring(k_, y, 2.6) for k_, y in ((1.10, 1.55), (1.02, 1.70), (.86, 1.84), (.55, 1.875))]), (0, 1.7, 0))), ("hat", brim(1.05, 1.78, 1.55, .022, lambda R: .035*np.sin(np.arctan2(R[:, 2], R[:, 0])*3))), ("hat2", outward(*loft([rnd_ring(1.12, 1.575, 2.6), rnd_ring(1.09, 1.635, 2.6)], (False, False)), (0, 1.6, 0))))
    hat("hat-cowboy", ("hat", outward(*loft([rnd_ring(k_, y, 2.6) for k_, y in ((1.08, 1.56), (.98, 1.72), (.84, 1.88), (.50, 1.85))]), (0, 1.7, 0))), ("hat", brim(1.04, 1.62, 1.55, .022, lambda R: .20*(abs(R[:, 0])/.67)**2.4)), ("hat2", outward(*loft([rnd_ring(1.10, 1.58, 2.6), rnd_ring(1.06, 1.63, 2.6)], (False, False)), (0, 1.6, 0))))
    hat("hat-bucket", ("hat", dome(.55, .06)), ("hat", outward(*loft([rnd_ring(1.10, 1.58), rnd_ring(1.36, 1.45), rnd_ring(1.33, 1.44), rnd_ring(1.06, 1.56)], (False, False)), (0, 1.40, 0))), ("hat2", outward(*loft([rnd_ring(1.17, 1.565), rnd_ring(1.15, 1.60)], (False, False)), (0, 1.58, 0))))
    P, F = ball((.05, 1.74, -.01), (.47, .13, .41), 14, 6); hat("hat-beret", ("hat", (turn(P, HEAD, "z", -.14), F)), ("hat2", outward(*loft([rnd_ring(1.04, 1.60), rnd_ring(1.04, 1.65)], (False, False)), (0, 1.62, 0))), ("hat", ball((-.02, 1.89, 0), (.018, .035, .018), 5, 4)))
    hat("hat-headband", ("hat", band(.38, .80, .040)), ("hat2", shell(lambda m: (m[:, 1] > .5) & (m[:, 1] < .7) & ~top_(m), .046, N)))
    hat("hat-bandana", ("hat", dome(.40, .045)), ("hat2", band(.38, .60, .055)), *[("hat", tube([at(0, .5, -1.1), at(s*.18, .3, -1.35), at(s*.3, -.05, -1.45)], [.035, .05, .008], 5)) for s in (1, -1)])
    hat("hat-flowers", ("hat2", band(.55, .72, .035)), *[("hat" if i % 2 else "white", ball((*(oval(14, .44, .385, 3, .5)[i][0:1]), 1.585+.02*(i % 3), oval(14, .44, .385, 3, .5)[i][1]), .058, 6, 4)) for i in range(14)], *[("metal", ball((oval(14, .485, .43, 3, .5)[i][0], 1.59+.02*(i % 3), oval(14, .485, .43, 3, .5)[i][1]), .022, 5, 4)) for i in range(14)])
    hat("hat-grad", ("hat", dome(.55, .04)), ("hat", (turn(cube((-.40, 1.79, -.40), (.40, 1.82, .40))[0], HEAD, "y", math.pi/4), cube((-.40, 1.79, -.40), (.40, 1.82, .40))[1])), ("hat2", ball((0, 1.83, 0), (.03, .015, .03), 6, 4)), ("hat2", tube([(0, 1.83, 0), (.36, 1.828, .20), (.42, 1.80, .23), (.42, 1.62, .23)], .010, 5)), ("hat2", ball((.42, 1.60, .23), (.022, .045, .022), 6, 4)))
    hat("hat-lion", ("hat2", shell(lambda m: (abs(m[:, 2]) < .55) & (top_(m) | (sides(m) & (m[:, 1] > .1))) & (m[:, 2] > -.1) & (m[:, 2] < .35), .075, N)), *[(c_, ball((s*.30, 1.80, g), (r, r, .045), 8, 5)) for s in (1, -1) for c_, g, r in (("hat", .02, .105), ("white", .045, .065))])
    hat("hat-halo", ("metal", outward(*loft([flat(oval(18, a, a), y) for a, y in ((.25, 1.93), (.29, 1.93), (.29, 1.965), (.25, 1.965), (.25, 1.93))], (False, False)), (0, -5, 0))), ("metal", outward(*loft([flat(oval(18, .25, .25), 1.93), flat(oval(18, .25, .25), 1.965)], (False, False)), (0, 1.94, 0))[0:1] + (outward(*loft([flat(oval(18, .25, .25), 1.93), flat(oval(18, .25, .25), 1.965)], (False, False)), (0, 1.94, 0))[1][:, ::-1],)))
    glass = lambda m: face(m) & (m[:, 1] > -.42) & (m[:, 1] < .52) & (abs(m[:, 0]) < .85) | (sides(m) & (m[:, 2] > .55) & (m[:, 1] > -.42) & (m[:, 1] < .52))
    hat("hat-helmet", ("hat", shell(lambda m: ~glass(m), .085, N)), ("visor", shell(glass, .070, N)), ("hat2", shell(lambda m: (abs(m[:, 0]) < .12) & (top_(m) | (back(m) & (m[:, 1] > -.2)) | (face(m) & (m[:, 1] > .52))), .10, N)), *[("hat2", ball((s*.50, 1.30, -.03), (.03, .075, .075), 8, 4)) for s in (1, -1)])

    # ── Glasses and things on the face ──
    Z = front(X, Y) + .030
    def rim(x, y, a, b, e=2.0, t=.012, n=12, z=Z, d=.012):
        q = oval(n, 1, 1, e, .5); r = lambda k_, zz: np.stack([x+q[:, 0]*(a+k_), y+q[:, 1]*(b+k_), np.full(n, zz)], 1); P, F = loft([r(-t, z-d), r(-t, z+d), r(t, z+d), r(t, z-d), r(-t, z-d)], (False, False))
        A_ = P[F]; nn = np.cross(A_[:, 1]-A_[:, 0], A_[:, 2]-A_[:, 0]); m = A_.mean(1); c = np.stack([x+(m[:, 0]-x)/np.maximum(1e-6, np.hypot((m[:, 0]-x)/a, (m[:, 1]-y)/b)), y+(m[:, 1]-y)/np.maximum(1e-6, np.hypot((m[:, 0]-x)/a, (m[:, 1]-y)/b)), np.full(len(m), z)], 1)
        return P, F if ((m-c)*nn).sum() > 0 else F[:, ::-1]
    def lens(x, y, a, b, e=2.0, z=Z, n=12): q = oval(n, a, b, e, .5); P = np.concatenate([[[x, y, z+.004]], np.stack([x+q[:, 0], y+q[:, 1], np.full(n, z)], 1)]); return P, np.array([[0, 1+j, 1+(j+1) % n] for j in range(n)])
    def temple(o, slot, s, x0, y=Y): return o.add(slot, *tube([(s*(x0-.004), y+.022, Z-.004), (s*.375, y+.022, Z-.075), (s*.432, y+.022, .10), (s*.436, y+.016, -.05)], .010, 4, (0, 1, 0)), "Head")
    def specs(o, a, b, e=2.0, slot="frame", t=.012, y=Y):
        for s in (1, -1): o.add(slot, *rim(s*X, y, a, b, e, t), "Head"); temple(o, slot, s, X+a, y)
        return o.add(slot, *cube((-(X-a), y+.004, Z-.008), (X-a, y+.026, Z+.008)), "Head")
    specs(new(), .092, .092).save("face-round"); specs(new(), .100, .078, 5, t=.017).save("face-square"); o = specs(new(), .098, .070, 3); o.save("face-cat") if False else None
    o = specs(new(), .100, .076, 3.4, t=.010)
    for s in (1, -1): o.add("visor", *lens(s*X, Y, .098, .074, 3.4), "Head")
    o.save("face-shades")
    o = new()
    for s in (1, -1): st = np.array(star(s*X, Y, .128)); P = np.concatenate([np.c_[st, np.full(10, Z+.012)], np.c_[st, np.full(10, Z-.008)], [[s*X, Y, Z+.018]]]); o.add("frame", *outward(P, [[20, j, (j+1) % 10] for j in range(10)] + [t for j in range(10) for t in ([j, 10+j, (j+1) % 10], [(j+1) % 10, 10+j, 10+(j+1) % 10])]), "Head"); temple(o, "frame", s, .21)
    o.save("face-star")
    o = new().add("frame", *cube((-.33, Y-.115, Z-.06), (.33, Y+.115, Z+.10), .035), "Head").add("visor", *cube((-.28, Y-.075, Z+.09), (.28, Y+.075, Z+.112), .01), "Head"); o.add("eye", *shell(lambda m: (m[:, 1] > -.35) & (m[:, 1] < .15) & ~face(m) & ~top_(m), .030, N), "Head"); o.save("face-vr")
    o = new().add("metal", *rim(X, Y, .088, .088), "Head").add("metal", *tube([(X+.075, Y-.05, Z), (X+.11, Y-.20, Z-.02), (X+.09, Y-.30, Z-.06)], .006, 5), "Head"); o.save("face-monocle")
    o = new()  # goggles: a strap, two cups and lenses
    o.add("frame", *shell(lambda m: (m[:, 1] > -.2) & (m[:, 1] < .15) & ~face(m) & ~top_(m), .022, N), "Head")
    for s in (1, -1): o.add("frame", *rim(s*X, Y, .095, .080, 3, .020, 12, Z+.006, .030), "Head"); o.add("visor", *lens(s*X, Y, .085, .070, 3, Z+.012), "Head"); o.add("frame", *cube(*(((.20, Y-.03, Z-.10), (.40, Y+.03, Z)) if s > 0 else ((-.40, Y-.03, Z-.10), (-.20, Y+.03, Z))), .01), "Head")
    o.add("frame", *cube((-.05, Y-.012, Z-.01), (.05, Y+.018, Z+.02)), "Head"); o.save("face-goggles")
    new().add("frame", *shell(lambda m: face(m) & (abs(m[:, 0]) < .65) & (m[:, 1] < -.15) & (m[:, 1] > -.85), .030, N), "Head").save("face-mask")

    # ── On the back and round the neck ──
    o = new().add("back", *cube((-.165, .50, -.34), (.165, .86, -.155), .045), spine).add("back2", *cube((-.115, .53, -.385), (.115, .68, -.325), .025), spine).add("back2", *cube((-.17, .80, -.345), (.17, .84, -.15), .012), spine).add("back2", *tube([(-.04, .86, -.23), (0, .90, -.23), (.04, .86, -.23)], .012, 5), "Spine2")
    for s in (1, -1): patch(o, "back2", rect(.60, .905, s*.105, s*.145, s*.080, s*.118), .046, 6, 1); patch(o, "back2", rect(.60, .905, s*.105, s*.145, s*.080, s*.118), .046, 6, 1, -1)
    o.save("back-pack")
    o = new()
    for s in (1, -1):
        for i, (a, l, r) in enumerate(((.95, .46, .07), (.55, .42, .065), (.15, .34, .058), (-.25, .24, .05))): p0 = np.array([s*.04, .80-.03*i, -.17]); d = np.array([s*math.cos(a), math.sin(a), -.22]); o.add("back" if i % 2 == 0 else "back2", *tube([p0, p0+d*l*.5, p0+d*l*.85, p0+d*l], [.03, r, r*.8, .008], 6), "Spine2")
    o.save("back-wings")
    o = new(); r = lambda y, k_, z=0: flat(oval(14, .125*k_, .118*k_, 2.2, .5), y, 0, z)
    o.add("back", *outward(*loft([r(.885, .85), r(.875, 1.35), r(.925, 1.55), r(.975, 1.30), r(.965, .80)], (False, False)), (0, .925, 0)), "Spine2")
    P, F = cube((.045, .62, .185), (.125, .90, .215), .01); o.add("back", P, F, "Spine2"); o.add("back2", *cube((.043, .62, .183), (.127, .655, .217)), "Spine2"); o.save("back-scarf")
    o = new().add("back", *outward(*loft([r(.885, .85), r(.880, 1.30), r(.930, 1.45), r(.965, .90)], (False, False)), (0, .925, 0)), "Spine2").add("back", *outward([(-.12, .90, .145), (.12, .90, .145), (0, .73, .195), (-.10, .90, .10), (.10, .90, .10), (0, .76, .15)], [[0, 2, 1], [3, 4, 5], [0, 3, 5], [0, 5, 2], [1, 2, 5], [1, 5, 4], [0, 1, 4], [0, 4, 3]]), "Spine2"); o.save("back-neckerchief")
    capeP = []; rows = 6
    for i in range(rows+1):
        t = i/rows; y = .89-.66*t; w = .13+.17*t**.7; capeP += [(x*w, y, -(np.interp(max(y, .40), ys, az)+.035+.07*t+.02*math.cos(x*7)*t)) for x in np.linspace(-1, 1, 7)]
    F = [t for i in range(rows) for j in range(6) for t in ([i*7+j, i*7+j+1, i*7+j+7], [i*7+j+1, i*7+j+8, i*7+j+7])]; P = np.array(capeP); F = np.array(F); F = F if np.cross(P[F[0, 1]]-P[F[0, 0]], P[F[0, 2]]-P[F[0, 0]])[2] < 0 else F[:, ::-1]
    o = new().add("back", P, F, lambda P: hips_legs(P)); o.add("back2", P+[0, 0, .006], F[:, ::-1], lambda P: hips_legs(P)); collar(o, "back", .035, .87, .05); o.save("back-cape")
