// =========================================================================
// === LE GRAND TALIT : LE DÉCOR EN 3D (l'homme, ses bras, l'étoffe, les tsitsit) ===
// =========================================================================
// En centimètres, dans le repère de js/talitCore.js. La tête et le buste sont ceux de js/tefilinHeadCore.js, la lumière celle du bras (js/tefilinArmScene.js), le moteur js/gl3d.js.
(function (root) {
    'use strict';
    const G = root.Gl3d, V = G.V, C = root.TalitCore, H = root.TefilinHeadCore, A = root.TefilinArmScene, S = root.TefilinHeadScene;
    const SKIN = 1, WOOL = 9, SUIT = 10, SHOE = 11;
    const WHITE = A.lin('#f3f1ea'), NAVY = A.lin('#27314a'), LINEN = A.lin('#eef1f5'), THREAD = A.lin('#f4f2ea'), LONG = C.NU * C.CELL, HIGH = C.NV * C.CELL;

    // Le talit : les rayures aux deux bouts, la bande du col, les coins renforcés, les franges. Le costume : la chemise dans l'ouverture, les revers.
    const extra = `
 }else if(vMat==9){
  if(dot(N,Vw)<0.)N=-N;G0=N;
  float L=${LONG.toFixed(1)},Hh=${HIGH.toFixed(1)},u=vUv.x,v=vUv.y,d=min(u,L-u);
  if(d<0.&&(d<-4.2-.8*noise(vec3(v*3.,1.,2.))||abs(fract(v*1.35)-.5)>.27+.03*d))discard;
  float px=length(fwidth(vUv)),w=max(.12,px*.7),ink=0.,grey=0.;
  #define LINE(a,b) (smoothstep(a-w,a+w,d)*smoothstep(b+w,b-w,d))
  ink+=LINE(9.,9.7)+LINE(11.2,11.7)+LINE(17.6,18.1)+LINE(19.4,20.1)+LINE(26.,26.5)+LINE(28.,28.5)+LINE(33.,33.4);
  grey+=LINE(12.6,16.7)+LINE(21.6,24.6);
  base*=.95+.05*fbm(P*.5);
  base=mix(base,vec3(.36,.38,.42),.75*grey);base=mix(base,vec3(.025,.028,.036),.93*min(ink,1.));
  float at=smoothstep(33.,32.6,abs(u-L*.5))*smoothstep(8.4,8.,v);
  float key=step(.5,fract(u*.31))*step(.32,abs(fract(v*.36)-.5));
  base=mix(base,mix(vec3(.62,.64,.68),vec3(.8,.8,.8),key),.8*at);base*=1.-.35*smoothstep(.35,.1,abs(v-8.2))*smoothstep(33.4,33.,abs(u-L*.5));
  float cn=step(d,9.)*step(min(v,Hh-v),9.);base*=1.-.12*cn*step(.0,d);
  float weave=sin(u*9.)*sin(v*9.)*smoothstep(.5,.15,px);N=bump(N,P,.012*weave+.05*noise(P*.8));gloss=.04+.1*at;shine=20.;soft=.75;
 }else if(vMat==10){
  // vUv.x : 1 sur le buste, 0 sur les manches et le pantalon, 2 au poignet de chemise.
  float x=abs(P.x),open=(1.-smoothstep(-.12,.12,x-max(0.,(P.y+46.)*.235)))*step(1.,P.z)*step(.5,vUv.x)*step(vUv.x,1.5)*step(-46.,P.y);
  float lap=x-max(0.,(P.y+46.)*.42);
  float torso=step(.5,vUv.x)*step(vUv.x,1.5)*step(1.,P.z);
  base*=.9+.2*noise(P*7.);
  base*=1.-.45*torso*fold(lap,.12)*step(-46.,P.y);base*=1.-.5*torso*fold(P.x,.09)*step(P.y,-46.);
  base=mix(base,vec3(.84,.87,.91),max(open,step(1.5,vUv.x)));
  base*=1.-.4*open*fold(P.x-.9,.07);
  N=bump(N,P,.1*noise(P*vec3(.3,.12,.3)));gloss=.03;soft=.2;
 }else if(vMat==11){gloss=.5;shine=36.;`;
    const cut = A.glsl.end.indexOf('}else if(vMat==2)'), fs = S.shaders.sceneFs, tail = fs.lastIndexOf(A.glsl.end);
    if (cut < 0 || tail < 0) throw new Error('js/tefilinArmScene.js : le programme a changé');
    const shaders = Object.assign({}, S.shaders, { sceneFs: fs.slice(0, tail) + extra + A.glsl.end });

    function add(m, q, uv) {
        const first = m.n;
        q.points.forEach((p, k) => { const t = uv ? uv(p, k) : q.uv[k]; m.vertex(p, q.normals[k], t[0], t[1]); });
        q.quads.forEach(f => m.quad(first + f[0], first + f[1], first + f[2], first + f[3]));
    }
    function body() {
        const m = new G.Mesh().style(A.SKIN, SKIN);
        add(m, H.headSkin());
        m.style(NAVY, SUIT);
        add(m, H.shirtSkin(), () => [1, 0]);
        m.style(A.lin('#23252c'), SUIT);
        add(m, H.nets(C.legs, [-21, -162, -12], [21, -49, 13], 1.1, () => [0, 0]));
        m.style([0.02, 0.02, 0.024], SHOE);
        add(m, H.nets(C.shoes, [-18, -162, -9], [18, -150, 20], 0.8, () => [0, 0]));
        // Le col de la chemise.
        m.style(LINEN, SUIT);
        const first = m.n;
        m.sheet((u, v) => {
            const a = 0.13 + (Math.PI * 2 - 0.26) * u, w = v * 2, out = w < 1, k = out ? w : 2 - w, t = Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(2 * k - 1), 10)));
            return H.collarAt(a > Math.PI ? a - Math.PI * 2 : a, k, (out ? 0.2 : -0.2) * t);
        }, 72, 20, () => [2, 0]);
        for (let n = first * 14; n < m.v.length; n += 14) for (let k = 3; k < 6; k++) m.v[n + k] *= -1;
        return m;
    }

    // --- Les bras : une manche qui se plie au coude, le poignet de chemise, le poing -----------------------------------------------------------------------------------
    function sleeve(a, out) {
        const r = C.ARM_R, points = [], RINGS = 26, SEG = 20;
        const bend = k => { const u = C.tools.smooth(0.3, 0.7, k); return u; };
        for (let k = 0; k <= RINGS; k++) {
            const u = k / RINGS, p = V.mix(a.shoulder, a.elbow, Math.min(1, u * 2)), q = V.mix(a.elbow, a.wrist, Math.max(0, u * 2 - 1)), mid = V.mix(V.mix(a.shoulder, a.elbow, u), V.mix(a.elbow, a.wrist, u), u);
            const near = Math.max(0, 1 - Math.abs(u - 0.5) / 0.14), base = u < 0.5 ? p : q;
            points.push([V.mix(base, mid, 0.16 * near * near * (3 - 2 * near)), u < 0.5 ? r.shoulder + (r.elbow - r.shoulder) * u * 2 : r.elbow + (r.wrist + 0.45 - r.elbow) * (u * 2 - 1), bend(u)]);
        }
        let side = V.norm(V.cross(V.sub(a.elbow, a.shoulder), V.sub(a.wrist, a.elbow)));
        const rings = points.map((q, k) => {
            const d = V.norm(V.sub(points[Math.min(RINGS, k + 1)][0], points[Math.max(0, k - 1)][0]));
            side = V.norm(V.sub(side, V.mul(d, V.dot(side, d))));
            return { p: q[0], r: q[1], d, x: side, y: V.cross(d, side) };
        });
        const f = rings[RINGS], cuff = [[0, 1], [0.02, 0.9], [0.05, 0.82], [2.1, 0.8], [2.2, 0.7], [1.2, 0.62]];      // [avance, part du rayon]
        cuff.forEach((c, k) => rings.push({ p: V.add(f.p, V.mul(f.d, c[0])), r: f.r * c[1], d: f.d, x: f.x, y: f.y, end: k < 2 ? 0 : 2, flat: k === 0 || k === 5 }));
        rings.forEach((q, k) => {
            const white = q.end === 2;
            for (let s = 0; s <= SEG; s++) {
                const t = s / SEG * Math.PI * 2, n = V.add(V.mul(q.x, Math.cos(t)), V.mul(q.y, Math.sin(t))), u = k / RINGS, fold = k <= RINGS ? 0.16 * Math.sin(t * 2 + u * 17) * Math.max(0, 1 - Math.abs(u - 0.5) * 3) : 0;
                out.push(...V.add(q.p, V.mul(n, q.r + fold)), ...n, ...(white ? LINEN : NAVY), SUIT, 0, 0, white ? 2 : 0, 0);
            }
        });
        return { rings: rings.length, seg: SEG };
    }
    function limbs() {
        const fist = new G.Mesh().style(A.SKIN, 12);
        add(fist, H.nets(C.fist, [-4.6, -5.2, -11.8], [4.2, 6.6, 5.6], 0.3, () => [0, 0]));
        let i = null;
        return t => {
            const v = [], shapes = ['R', 'L'].map(s => {
                const a = C.arm(s, t), at = v.length / 14, size = sleeve(a, v), hand = v.length / 14, back = V.mul(a.side, s === 'R' ? -1 : 1);
                return { at, size, hand: (() => { const m = A.moved(fist, a.fist, back, a.up, a.f); for (let k = 0; k < m.v.length; k++) v.push(m.v[k]); return hand; })() };
            });
            if (!i) {
                i = [];
                shapes.forEach(q => {
                    for (let k = 0; k < q.size.rings - 1; k++) for (let s = 0; s < q.size.seg; s++) { const a = q.at + k * (q.size.seg + 1) + s, b = a + q.size.seg + 1; i.push(a, b, b + 1, a, b + 1, a + 1); }
                    fist.i.forEach(n => i.push(q.hand + n));
                });
            }
            return { v: new Float32Array(v), i };
        };
    }

    // --- L'étoffe : chaque carreau coupé en deux par une courbe douce, plus une frange à chaque bout ------------------------------------------------------------------------
    function wool() {
        const NU = C.NU, NV = C.NV, X = NU * 2 + 1, Y = NV * 2 + 1, wide = X + 2, fine = new Float32Array(wide * Y * 3), v = new Float32Array(wide * Y * 14), i = [];
        const at = (x, y) => (x * Y + y) * 3;
        for (let x = 0; x < wide; x++) for (let y = 0; y < Y; y++) {
            const n = (x * Y + y) * 14, u = x === 0 ? -5 : x === wide - 1 ? LONG + 5 : (x - 1) * C.CELL / 2;
            v[n + 6] = WHITE[0]; v[n + 7] = WHITE[1]; v[n + 8] = WHITE[2]; v[n + 9] = WOOL; v[n + 12] = u; v[n + 13] = y * C.CELL / 2;
            if (x < wide - 1 && y < Y - 1) { const a = x * Y + y; i.push(a, a + 1, a + Y + 1, a, a + Y + 1, a + Y); }
        }
        const mid = (o, a, b, c, d) => { for (let k = 0; k < 3; k++) fine[o + k] = (9 * (fine[b + k] + fine[c + k]) - fine[a + k] - fine[d + k]) / 16; };
        return cloth => {
            for (let x = 0; x <= NU; x++) for (let y = 0; y <= NV; y++) { const o = at(2 * x + 1, 2 * y), n = C.id(x, y) * 3; for (let k = 0; k < 3; k++) fine[o + k] = cloth[n + k]; }
            for (let x = 1; x <= X; x += 2) for (let y = 1; y < Y; y += 2) mid(at(x, y), at(x, Math.max(0, y - 3)), at(x, y - 1), at(x, y + 1), at(x, Math.min(Y - 1, y + 3)));
            for (let x = 2; x < X; x += 2) for (let y = 0; y < Y; y++) mid(at(x, y), at(Math.max(1, x - 3), y), at(x - 1, y), at(x + 1, y), at(Math.min(X, x + 3), y));
            for (let y = 0; y < Y; y++) [[0, 1, 4], [wide - 1, X, X - 3]].forEach(([e, a, b]) => {
                const p = at(a, y), q = at(b, y), d = [0, 1, 2].map(k => fine[p + k] - fine[q + k]), l = Math.hypot(d[0], d[1], d[2]) || 1, w = [d[0] / l, d[1] / l - 0.8, d[2] / l], m = 5 / (Math.hypot(w[0], w[1], w[2]) || 1);
                for (let k = 0; k < 3; k++) fine[at(e, y) + k] = fine[p + k] + w[k] * m;
            });
            for (let x = 0; x < wide; x++) for (let y = 0; y < Y; y++) {
                const o = at(x, y), a = at(Math.max(0, x - 1), y), b = at(Math.min(wide - 1, x + 1), y), c = at(x, Math.max(0, y - 1)), d = at(x, Math.min(Y - 1, y + 1)), n = (x * Y + y) * 14;
                const ux = fine[b] - fine[a], uy = fine[b + 1] - fine[a + 1], uz = fine[b + 2] - fine[a + 2], wx = fine[d] - fine[c], wy = fine[d + 1] - fine[c + 1], wz = fine[d + 2] - fine[c + 2];
                const nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx, l = Math.hypot(nx, ny, nz) || 1;
                v[n] = fine[o]; v[n + 1] = fine[o + 1]; v[n + 2] = fine[o + 2]; v[n + 3] = nx / l; v[n + 4] = ny / l; v[n + 5] = nz / l;
            }
            return { v, i };
        };
    }
    // Les quatre tsitsit : la partie nouée avec ses cinq nœuds, puis les huit brins.
    function strings() {
        const TIED = 4;
        return cloth => {
            const m = new G.Mesh().style(THREAD, 0);
            C.CORNERS.forEach(([i, j], c) => {
                const p = n => [cloth[3 * n], cloth[3 * n + 1], cloth[3 * n + 2]], line = [p(C.id(i, j))];
                for (let k = 0; k < C.STRING; k++) line.push(p(C.COUNT + c * C.STRING + k));
                const tied = []; for (let k = 0; k <= TIED * 6; k++) { const n = Math.min(TIED - 1, Math.floor(k / 6)); tied.push(V.mix(line[n], line[n + 1], k / 6 - n)); }
                m.tube(tied, u => 0.26 + 0.17 * Math.pow(Math.abs(Math.cos(u * Math.PI * 4)), 14), 8);
                for (let s = 0; s < 8; s++) {
                    const a = s / 8 * Math.PI * 2, r = s % 2 ? 1 : 0.55, d = [Math.cos(a) * r, 0, Math.sin(a) * r];
                    m.tube(line.slice(TIED).map((q, k) => V.add(q, V.mul(d, 0.12 + 0.2 * k))), 0.12, 5);
                }
            });
            for (let n = 0; n < m.n; n++) { m.v[n * 14 + 12] = 0; m.v[n * 14 + 13] = 0; }
            return { v: new Float32Array(m.v), i: m.i };
        };
    }

    root.TalitScene = { shaders, light: A.light, body, kippa: S.kippa, limbs, wool, strings, arrow: S.arrow };
}(self));
