"""Faces, caps of hair and small head shapes, drawn straight onto the restyled heads."""
import math
import numpy as np

def build(g):
    pieces, S, IDX, NAMES, store = g["pieces"], g["S"], g["IDX"], g["NAMES"], g["store"]
    for rig in g["both"]:
        k = rig.key; head = pieces[f"{k}:head"]; P, F = head["P"], head["F"].reshape(-1, 3)
        lo, hi = P.min(0), P.max(0); print(k, "head box", lo.round(3), hi.round(3), "tris", len(F))
        A, B, C = P[F[:, 0]], P[F[:, 1]], P[F[:, 2]]
        def front(x, y):
            """z of the face surface at (x, y): a ray from the front."""
            d = (B[:, 1]-C[:, 1])*(A[:, 0]-C[:, 0])+(C[:, 0]-B[:, 0])*(A[:, 1]-C[:, 1]); d = np.where(abs(d) < 1e-12, 1e-12, d)
            u = ((B[:, 1]-C[:, 1])*(x-C[:, 0])+(C[:, 0]-B[:, 0])*(y-C[:, 1]))/d; v = ((C[:, 1]-A[:, 1])*(x-C[:, 0])+(A[:, 0]-C[:, 0])*(y-C[:, 1]))/d; w = 1-u-v
            ok = (u > -1e-6) & (v > -1e-6) & (w > -1e-6)
            return (u*A[:, 2]+v*B[:, 2]+w*C[:, 2])[ok].max() if ok.any() else hi[2] - .06
        cx = 0.0; H = hi[1]-lo[1]
        rig.face = dict(lo=lo.tolist(), hi=hi.tolist())
        # Eye line measured on the source head, then restyled with it.
        eyeP = np.concatenate([p for m, p, j, w, f in rig.m.prims("_Head") if m in ("Eye", "Brown")]) if k == "m" else np.concatenate([p for m, p, j, w, f in rig.m.prims("_Head") if m == "Brown"])
        hj = IDX["Head"]; E = rig.new[hj] + (eyeP - rig.old[hj]) * g["HEAD"]
        ey = float(E[:, 1].mean()); ex = float(np.abs(E[:, 0]).mean()); print("   eyes at", round(ex, 3), round(ey, 3))
        rig.face.update(eyeY=ey, eyeX=ex); U = (hi[0]-lo[0]) / 2  # half head width
        def shape(name, polys):
            """polys: [(slot, [(x, y)...] outline, lift)] fan-filled and laid on the face."""
            VP, VS, VF = [], [], []
            for slot, pts, lift in polys:
                c = np.mean(pts, 0); base = len(VP); ring = [c] + list(pts)
                zc = max(front(x, y) for x, y in ring[1:] + [c])
                for x, y in ring:
                    z = front(x, y); VP.append((x, y, .55*zc + .45*z + lift)); VS.append(S[slot])
                n = len(pts)
                area = sum(pts[i][0]*pts[(i+1) % n][1]-pts[(i+1) % n][0]*pts[i][1] for i in range(n))
                for i in range(n):
                    a, b = base+1+i, base+1+(i+1) % n; VF += [base, a, b] if area > 0 else [base, b, a]
            VP = np.array(VP); D = np.zeros((len(VP), len(NAMES))); D[:, hj] = 1
            store(f"{k}:{name}", VP, D, np.array(VS), np.array(VF, np.uint32), 80)
        def ell(x, y, rx, ry, n=12, a0=0, a1=2*math.pi): return [(x+rx*math.cos(a0+(a1-a0)*i/n), y+ry*math.sin(a0+(a1-a0)*i/n)) for i in range(n if a1-a0 > 6.2 else n+1)]
        def stroke(p, w0, w1=None):
            """A tapered line through points p, as one outline."""
            w1 = w0 if w1 is None else w1; up, dn = [], []
            for i, (x, y) in enumerate(p):
                a, b = p[max(0, i-1)], p[min(len(p)-1, i+1)]; dx, dy = b[0]-a[0], b[1]-a[1]; l = math.hypot(dx, dy) or 1; w = w0+(w1-w0)*i/(len(p)-1)
                up.append((x-dy/l*w, y+dx/l*w)); dn.append((x+dy/l*w, y-dx/l*w))
            return up, dn
        def ribbon(slot, p, w0, w1, lift):
            up, dn = stroke(p, w0, w1); return [(slot, [dn[i], dn[i+1], up[i+1], up[i]], lift) for i in range(len(p)-1)]
        X, Y = max(ex, U*.4), ey; rx, ry = U*(.15 if k == 'w' else .135), U*(.21 if k == 'w' else .185); l1, l2, l3 = .004, .007, .010
        fem = k == "w"
        def eye(s, kind):
            x = s*X; out = []
            if kind == "closed": return ribbon("eye", [(x+rx*1.1*math.cos(a), Y+ry*.5*math.sin(a)-ry*.1) for a in np.linspace(math.pi, 0, 7)], U*.028, U*.028, l1)
            if kind == "dots": return [("eye", ell(x, Y, rx*.62, rx*.68, 10), l1)]
            h = {"round": 1, "sparkle": 1.15, "sleepy": 1, "focused": .72}[kind]
            out.append(("white", ell(x, Y, rx*1.24, ry*1.1*h, 14), l1)); out.append(("eye", ell(x-s*rx*.1, Y-ry*.03, rx*.96, ry*.98*h, 12), l2))
            out.append(("white", ell(x-s*rx*.1+rx*.3, Y+ry*.36*h, rx*.32, ry*.27, 7), l3))
            if kind == "sparkle": out.append(("white", ell(x-s*rx*.1-rx*.3, Y-ry*.38, rx*.2, ry*.17, 6), l3))
            if kind == "sleepy": out.append(("skin", [(x+rx*1.42*math.cos(a), Y+ry*.12+ry*1.12*math.sin(a)) for a in np.linspace(0, math.pi, 9)], l3)); out += ribbon("eye", [(x-rx*1.35, Y+ry*.12), (x+rx*1.35, Y+ry*.12)], U*.022, U*.022, l3+.002)
            elif not fem: out += ribbon("eye", [(x+rx*1.3*math.cos(a), Y+ry*1.12*h*math.sin(a)) for a in np.linspace(2.6, .54, 6)], U*.017, U*.017, l3)
            else: out += ribbon("eye", [(x+rx*1.36*math.cos(a), Y+ry*1.2*h*math.sin(a)) for a in (np.linspace(2.7, .35, 7) if s > 0 else np.linspace(.44, 2.79, 7))], U*.014 if s > 0 else U*.03, U*.03 if s > 0 else U*.014, l3)
            return out
        for name in ("round", "sparkle", "sleepy", "focused", "dots"): shape(f"eyes-{name}", eye(1, name) + eye(-1, name))
        shape("eyes-wink", eye(1, "round") + eye(-1, "closed")); shape("eyes-closed", eye(1, "closed") + eye(-1, "closed"))
        def brow(kind):
            out = []; b = Y + ry*1.72
            for s in (1, -1):
                w = {"soft": U*.026, "bold": U*.05, "raised": U*.03, "fierce": U*.045}[kind] * (.8 if fem else 1)
                inn, mid, outr = {"soft": (0, .14, .02), "bold": (0, .1, -.02), "raised": (.12, .34, .2), "fierce": (-.3, -.02, .12)}[kind]
                out += ribbon("brow", [(s*(X-rx*1.25), b+inn*ry), (s*(X-rx*.1), b+mid*ry), (s*(X+rx*1.25), b+outr*ry)][::s], w if s > 0 else w*.55, w*.55 if s > 0 else w, l2)
            return out
        for n in ("soft", "bold", "raised", "fierce"): shape(f"brows-{n}", brow(n))
        my = Y - U*.66; mw = U*.25
        arc = lambda w, d, x0=0, tilt=0, n=7: [(x0+w*t, my-d*(1-t*t)+tilt*t) for t in np.linspace(-1, 1, n)]
        t = U*.026
        shape("mouth-smile", ribbon("mouth", arc(mw, U*.085), t, t, l1))
        shape("mouth-smirk", ribbon("mouth", arc(mw*.85, U*.05, U*.03, U*.05), t*.8, t*1.1, l1))
        shape("mouth-small", ribbon("mouth", arc(mw*.42, U*.03, n=4), t, t, l1))
        grin = lambda w, d: [(x, my+U*.03) for x in np.linspace(w, -w, 5)] + [(w*math.cos(a), my+U*.03+d*math.sin(a)) for a in np.linspace(math.pi, 2*math.pi, 9)[1:-1]]
        shape("mouth-grin", [("mouth", grin(mw*1.12, U*.2), l1), ("white", grin(mw*.92, U*.12), l2)])
        shape("mouth-laugh", [("mouth", grin(mw*1.05, U*.27), l1), ("tongue", ell(0, my-U*.14, mw*.5, U*.075, 9), l2), ("white", [(-mw*.8, my+U*.02), (mw*.8, my+U*.02), (mw*.72, my-U*.035), (-mw*.72, my-U*.035)], l3)])
        shape("mouth-cheeky", ribbon("mouth", arc(mw, U*.085), t, t, l1) + [("tongue", ell(mw*.42, my-U*.1, U*.065, U*.075, 8), l2)])
        chk = [(s*(X+rx*.75), Y-ry*1.75) for s in (1, -1)]
        shape("extras-rosy", [("blush", ell(x, y, U*.13, U*.085, 10), l1) for x, y in chk])
        shape("extras-freckles", [("blush", ell(x+dx*U, y+dy*U, U*.018, U*.018, 5), l1) for x, y in chk for dx, dy in ((-.07, .02), (0, -.02), (.07, .03), (-.03, .07))])
        shape("extras-star", [("extra", [(chk[0][0]+U*(.11 if i % 2 == 0 else .045)*math.cos(math.pi/2+i*math.pi/5), chk[0][1]+U*(.11 if i % 2 == 0 else .045)*math.sin(math.pi/2+i*math.pi/5)) for i in range(10)], l2)])
        shape("extras-plaster", [("extra", [(chk[1][0]-U*.12, chk[1][1]-U*.02), (chk[1][0]+U*.1, chk[1][1]-U*.07), (chk[1][0]+U*.12, chk[1][1]+U*.02), (chk[1][0]-U*.1, chk[1][1]+U*.07)], l2)])
        shape("extras-paint", [("extra", [(x-U*.13, y+dy*U-U*.022), (x+U*.13, y+dy*U-U*.022), (x+U*.13, y+dy*U+U*.022), (x-U*.13, y+dy*U+U*.022)], l2) for x, y in chk for dy in (-.04, .05)])
        # ── Low-poly hair volumes for styles the source packs don't have ──
        fz = front(0, ey+U*.72); bz = fz - U*2.3; top_y = ey + U*(1.3 if fem else 1.24); low_y = ey - U*.75
        mid = np.array([0, (top_y+low_y)/2, (fz+bz)/2]); R = np.array([U*1.0, (top_y-low_y)/2, (fz-bz)/2])
        def blob(c, r, n=9, m=6, cut=None, jit=0., seed=3):
            rnd = np.random.default_rng(seed); V, Fc = [], []
            for i in range(m+1):
                for j in range(n):
                    a, b = math.pi*i/m, 2*math.pi*(j+.5*(i % 2))/n; d = np.array([math.sin(a)*math.cos(b), math.cos(a), math.sin(a)*math.sin(b)]); V.append(np.array(c)+d*r*(1+jit*rnd.uniform(-1, 1)))
            for i in range(m):
                for j in range(n):
                    a, b, c2, d2 = i*n+j, i*n+(j+1) % n, (i+1)*n+j, (i+1)*n+(j+1) % n
                    Fc += ([a, b, c2, b, d2, c2] if i % 2 == 0 else [a, b, d2, a, d2, c2])
            return np.array(V), np.array(Fc, np.uint32).reshape(-1, 3)
        def cap(scale, rows=5, n=18):
            """A close-fitting dome that stops at a real hairline, following the forehead underneath."""
            r = R*scale; hair = lambda z: float(np.interp((z-mid[2])/R[2], [-1, -.4, 0, .4, .8, 1], [ey-U*.62, ey-U*.45, ey-U*.08, ey+U*.34, ey+U*.56, ey+U*.6]))
            V, Fc = [mid+[0, r[1], 0]], []
            for i in range(1, rows+1):
                for j in range(n):
                    b = 2*math.pi*j/n; y = ey
                    for _ in range(6):
                        t = math.sqrt(max(0, 1-((y-mid[1])/r[1])**2)); y = hair(mid[2]+r[2]*t*math.sin(b))
                    end = math.acos(np.clip((y-mid[1])/r[1], -1, 1)); a = end*i/rows
                    v = mid + r*np.array([math.sin(a)*math.cos(b), math.cos(a), math.sin(a)*math.sin(b)])
                    if v[2] > mid[2]: v[2] = max(v[2], front(v[0], v[1])*1.0 + .012*(scale > 1)) if abs(v[0]) < U*.95 and v[1] < hi[1] else v[2]
                    V.append(v)
            for j in range(n): Fc.append([0, 1+(j+1) % n, 1+j])
            for i in range(rows-1):
                for j in range(n):
                    a, b = 1+i*n+j, 1+i*n+(j+1) % n; Fc += [[a, b, a+n], [b, b+n, a+n]]
            return np.array(V), np.array(Fc, np.uint32)
        def solid(name, parts, slot="hair"):
            V, Fc, b = [], [], 0
            for v, f in parts:
                if not len(f): continue
                tri = v[f]; vol = (np.cross(tri[:, 0]-v.mean(0), tri[:, 1]-v.mean(0))*(tri[:, 2]-v.mean(0))).sum(); f = f if vol > 0 else f[:, ::-1]
                V.append(v); Fc.append(f+b); b += len(v)
            V = np.concatenate(V); D = np.zeros((len(V), len(NAMES))); D[:, hj] = 1
            store(f"{k}:{name}", V, D, np.full(len(V), S[slot]), np.concatenate(Fc).reshape(-1).astype(np.uint32), 42)
        rig.face.update(mid=mid.round(4).tolist(), radius=R.round(4).tolist(), half=U, faceZ=float(front(X, ey)))
        solid("scalp", [cap(1.085)]); solid("skull", [cap(1.0)], "skin")
        solid("hair-afro", [blob(mid+[0, R[1]*.42, -R[2]*.22], np.array([R[0]*1.3, R[1]*1.12, R[2]*1.12]), 11, 8, jit=.035)])
        bun = lambda s: blob(mid+[s*R[0]*.72, R[1]*.98, -R[2]*.12], np.array([.4, .4, .4])*U, 8, 5)
        solid("hair-buns", [bun(1), bun(-1)])
        solid("hair-ponytail", [blob(mid+[0, R[1]*.42, -R[2]*1.25], np.array([.24, .24, .2])*U, 7, 4), blob(mid+[0, -R[1]*.28, -R[2]*1.5], np.array([.3, .85, .27])*U, 8, 6)])
        solid("hair-braids", [blob(mid+[s*R[0]*.88, -R[1]*(.42+.42*i), -R[2]*.35], np.array([.19-.02*i, .26, .19-.02*i])*U, 6, 4) for s in (1, -1) for i in range(4)])
