// =========================================================================
// === LE TÉFILIN DE LA TÊTE : LE DÉCOR EN 3D (tête, chemise, kippa, boîtier, lanières) ===
// =========================================================================
// En centimètres, dans le repère de js/tefilinHeadCore.js, d'où viennent les formes. La lumière, le cuir et la lanière sont ceux du bras (js/tefilinArmScene.js).
(function (root) {
    'use strict';
    const G = root.Gl3d, V = G.V, C = root.TefilinHeadCore, A = root.TefilinArmScene, B = root.TsitsitKnotScene.shaders;
    const SKIN = 1, SHIRT = 7, KIPPA = 8;
    const BLUE = A.lin('#2f7fe0');      // la lanière à suivre des yeux, dans le guide du nœud seulement

    const headFs = `
  soft=1.;float hair=vUv.x,x=abs(P.x),grain=noise(P*vec3(7.,2.,7.)+3.*noise(P*1.3));
  float h=smoothstep(-.12,.2,hair+.22*(grain-.5));
  // La peau : des joues un peu plus roses, les lèvres, le trait des paupières fermées et les sourcils.
  base*=.94+.12*fbm(P*.8)+.04*(noise(P*8.)-.5);
  base=mix(base,base*vec3(1.05,.85,.8),.6*exp(-dot(vec2(x-4.2,P.y+3.2),vec2(x-4.2,P.y+3.2))*.22)*step(2.,P.z));
  float front=smoothstep(6.8,7.8,P.z),my=P.y+6.9-.035*x*x;
  float lip=front*smoothstep(2.35,1.7,x)*smoothstep(.95,.6,abs(my+.1)*(1.+.18*x));base=mix(base,base*vec3(.93,.6,.58),.75*lip);
  base*=1.-.55*front*fold(my,.07)*smoothstep(2.4,1.9,x);
  float ex=x-3.05,lid=P.y+1.28-.13*ex*ex,eye=smoothstep(1.6,1.25,abs(ex))*step(5.,P.z);
  base*=1.-.8*eye*fold(lid,.085);base*=1.-.22*eye*fold(P.y+.12+.16*ex*ex,.09);
  float bx=(x-1.35)/3.5,by=P.y-1.25-.75*sin(clamp(bx,0.,1.)*2.3)+.35*bx;
  float brow=smoothstep(.0,.12,bx)*smoothstep(1.02,.75,bx)*smoothstep(.42,.2,abs(by)*(1.+.5*bx))*step(4.5,P.z)*(1.-h);
  base=mix(base,vec3(.035,.022,.016),brow*(.55+.45*noise(P*vec3(9.,5.,9.))));
  // Les cheveux courts.
  float strand=noise(P*vec3(13.,3.5,13.)+2.*fbm(P*.7));
  base=mix(base,vec3(.045,.028,.02)*(.55+.9*strand),h);
  N=bump(N,P,.03*h*strand+.004*(1.-h)*noise(P*11.)-.03*eye*fold(lid,.085));gloss=mix(.12,.22,h);shine=mix(22.,30.,h);soft=1.-h;
 }else if(vMat==7){
  // La chemise : la patte de boutonnage, les boutons, quelques plis.
  float fz=step(1.,P.z)*step(P.y,-13.2);base*=.95+.05*fbm(P*.35);
  float placket=fz*smoothstep(1.62,1.56,abs(P.x));base*=1.+.03*placket;base*=1.-.28*fz*fold(abs(P.x)-1.6,.05);
  vec2 bt=vec2(P.x,mod(P.y+19.,7.5)-3.75);float btn=fz*smoothstep(.56,.5,length(bt));base=mix(base,vec3(.55,.56,.58),.55*btn);
  N=bump(N,P,.12*noise(P*vec3(.35,.12,.35))+.03*btn+.02*placket);gloss=.03;soft=.4;
 }else if(vMat==8){
  float nap=noise(P*16.);base*=.75+.5*nap;base=mix(base,vec3(.42,.36,.2),smoothstep(.955,.965,vUv.y)*smoothstep(.995,.985,vUv.y)*(.6+.4*step(.5,fract(vUv.x*46.))));
  N=bump(N,P,.012*nap);gloss=.05;soft=.3;`;
    const shaders = Object.assign({}, B, { sceneVs: A.glsl.vs, sceneFs: A.glsl.top + headFs + A.glsl.end, skyFs: A.glsl.sky });

    function skin() {
        const m = new G.Mesh().style(A.SKIN, SKIN);
        [C.headSkin(), C.shirtSkin()].forEach((q, part) => {
            if (part) m.style(A.CLOTH, SHIRT);
            const first = m.n;
            q.points.forEach((p, k) => m.vertex(p, q.normals[k], q.uv[k][0], q.uv[k][1]));
            q.quads.forEach(f => m.quad(first + f[0], first + f[1], first + f[2], first + f[3]));
        });
        // Le col : une bande fine, ouverte devant ; v fait le tour de son épaisseur (dehors, le bas, dedans, le haut).
        const first = m.n;
        m.sheet((u, v) => {
            const a = 0.13 + (Math.PI * 2 - 0.26) * u, w = v * 2, out = w < 1, k = out ? w : 2 - w, t = Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(2 * k - 1), 10)));
            return C.collarAt(a > Math.PI ? a - Math.PI * 2 : a, k, (out ? 0.2 : -0.2) * t);
        }, 96, 40, () => [0, 0]);
        for (let n = first * 14; n < m.v.length; n += 14) for (let k = 3; k < 6; k++) m.v[n + k] *= -1;
        return m;
    }
    // La kippa, sur l'arrière de la tête, sous le tour de la lanière.
    function kippa() {
        const m = new G.Mesh().style(A.lin('#1b2338'), KIPPA), tilt = 0.6, up = [0, Math.cos(tilt), -Math.sin(tilt)], back = [0, -Math.sin(tilt), -Math.cos(tilt)], side = [1, 0, 0], mid = [0, 1.3, -0.7];
        m.sheet((u, v) => {
            const a = u * Math.PI * 2, r = 0.74 * v, d = V.add(V.mul(up, Math.cos(r)), V.mul(V.add(V.mul(side, Math.cos(a)), V.mul(back, Math.sin(a))), Math.sin(r)));
            return V.add(C.cast(C.worn, mid, d), V.mul(d, 0.14 * Math.sqrt(Math.max(0, 1 - Math.pow(v, 14))) + 0.02));
        }, 64, 26, (u, v) => [u, v]);
        for (let n = 0; n < m.v.length; n += 14) { const o = V.sub([m.v[n], m.v[n + 1], m.v[n + 2]], mid); if (V.dot(o, [m.v[n + 3], m.v[n + 4], m.v[n + 5]]) < 0) for (let k = 3; k < 6; k++) m.v[n + k] *= -1; }
        return m;
    }

    // --- Le boîtier : quatre compartiments côte à côte, un chin en relief de chaque côté (trois branches à la droite de celui qui le porte, quatre à sa gauche) --------------------------------------------
    function boxShape() {
        const m = new G.Mesh().style(A.CASE, A.MAT.box), b = C.BASE, h = C.BASE_H, k = C.HOUSE, top = h + C.HOUSE_H;
        m.box(-b, 0, -b, b, h * 0.48, b, 0.06);
        m.box(-b, h * 0.5, -b, b, h, b, 0.06);
        m.box(-b + 0.35, 0, b - 0.1, b - 0.35, h * 0.95, b + C.SOCKET, 0.14);
        for (let n = 0; n < 4; n++) m.box(-k + n * k / 2 + (n ? 0.018 : 0), h - 0.05, -k, -k + (n + 1) * k / 2 - (n < 3 ? 0.018 : 0), top, k, 0.05);
        m.box(-k + 0.1, h, -k + 0.09, k - 0.1, top - 0.09, k - 0.09, 0.02);
        const line = (s, points, r) => m.tube(points.map(q => [s * (k + 0.015), h + 0.35 + q[1], q[0]]), t => r * (0.75 + 0.5 * t), 8);
        // Vu de côté : l'avant du boîtier est du côté des z négatifs.
        C.SHIN.forEach(([s, arms]) => {
            const foot = [0, 0.05];
            for (let n = 0; n < arms; n++) {
                const u = n / (arms - 1) * 2 - 1, x = u * 1.05, y = 2.2;
                line(s, [foot, [x * 0.45, 0.62], [x * 0.86, 1.3], [x, y]], 0.09);
                line(s, [[x - 0.16, y + 0.02], [x + 0.16, y + 0.06]], 0.13);
            }
        });
        for (let n = 0; n < m.n; n++) { m.v[n * 14 + 12] = 0; m.v[n * 14 + 13] = 0; }
        const seam = (x0, z0, x1, z1) => { const y = h + 0.004, f = m.n; [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].forEach(q => m.vertex([q[0], y, q[1]], [0, 1, 0], b - Math.max(Math.abs(q[0]), Math.abs(q[1])) + 1e-4, Math.abs(x1 - x0) > Math.abs(z1 - z0) ? q[0] : q[1])); m.quad(f, f + 1, f + 2, f + 3); };
        const e = b - 0.08; seam(-e, k, e, e); seam(-e, -e, e, -k); seam(-e, -k, -k, k); seam(k, -k, e, k);
        return m;
    }
    // Dans le repère du boîtier (x vers la droite de celui qui le porte) : décalé de `move` dans le monde.
    function box() {
        const shape = boxShape(), f = C.BOX;
        return move => A.moved(shape, V.add(f.at, move), f.x, f.y, f.z);
    }
    // La racine des cheveux, tracée sur le front d'une tempe à l'autre.
    function hairline() {
        const points = [];
        for (let k = 0; k <= 24; k++) {
            const x = -5.4 + 10.8 * k / 24; let lo = -2, hi = 9;
            const at = y => C.cast(C.head, [x * 0.35, 1, 0], V.norm([x, (y - 1) * 1.02, 7.4 - Math.abs(x) * 0.35]));
            for (let n = 0; n < 16; n++) { const mid = (lo + hi) / 2; if (C.hairline(at(mid)) > 0) hi = mid; else lo = mid; }
            const p = at(lo); points.push(V.add(p, V.mul(C.slope(C.head, p), 0.1)));
        }
        return new G.Mesh().style(A.lin('#12e6c4'), A.MAT.arrow).tube(points, 0.1, 8);
    }

    root.TefilinHeadScene = { shaders, light: A.light, BLUE, skin, kippa, box, hairline, ribbon: A.ribbon, arrow: A.arrow };
}(self));
