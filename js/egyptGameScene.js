// =========================================================================
// === TORAHAXE — « L'ÉGYPTE » : LE DÉCOR, LES GENS, LES BÊTES ET LES DIX PLAIES ===
// =========================================================================
// Les places sont dans js/egyptGameCore.js. Ici, les formes, dans le repère du monde (x vers l'est, z vers le sud) :
//  - LAND() : le sol, en morceaux ;  - PLACES[nom]() : ce qui ne bouge pas (tout y est solide, sauf ce qui est déclaré souple) ;
//  - PEOPLE, ANIMALS, THINGS : ce que l'écran pose et fait bouger ;  - light(ciel) et puffs(t, s) : la lumière et les bouffées de chaque plaie.
// Les statues et les murs n'ont ni nom ni image d'idole : des formes de pierre, et des signes gravés qui ne veulent rien dire.
// Le moteur, les outils et une partie des habitants viennent de « La roue de l'année » et de « La mer s'ouvre ».
(function (root) {
    'use strict';
    const G = root.Gl3d, M = G.Mesh, V = G.V, E = root.EgyptGameCore, C = root.YearWheelCore, Y = root.YearWheelScene, A = root.AliyaGameScene, F = root.SeaGameScene.FORMS, KF = root.KippurGameScene.FORMS, K = Y.KIT, lin = A.lin, P = A.person;
    const { put, plate, goblet, candle, matsa, soft, dress, COL } = K, MAT = Object.assign({}, K.MAT, { nile: 50, glyph: 51 }), { sin, cos, PI, abs, min, max, hypot } = Math, TAU = PI * 2, { noise, smooth } = C;
    const mix = (a, b, k) => a + (b - a) * k, rnd = k => { const s = sin(k * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
    const SAND = lin('#dcb878'), MUD = lin('#a9794c'), STONE = lin('#d9bd8a'), LIME = lin('#e8dcc0'), PAINT = { red: lin('#a8402c'), blue: lin('#2a5f9e'), green: lin('#2f7f62'), gold: lin('#d9a53a') }, NIGHT = [0.02, 0.013, 0.01], GOLD = [1, 0.66, 0.22], LINEN = lin('#f1ebdb'), BLACK = lin('#17110d'), TAN = lin('#a86c42');

    // --- Les programmes : ceux de la roue, avec l'eau du Nil, la pierre gravée, et ce que les plaies font aux gens (uMode : 1, les ulcères ; 2, la vermine) -----------------------------------
    const sceneFs = Y.shaders.sceneFs.replace('uniform vec3 uFireC;', 'uniform vec3 uFireC;uniform vec4 uBlood;uniform float uMode;').replace(' else if(vMat==36){', `
 else if(vMat==50){
  // Le Nil. Le sang part de l'endroit frappé (uBlood : x, z, jusqu'où, combien) ; l'eau de Gochen reste claire.
  float w=fbm(vec3(P.x*.13,P.z*.055+uTime*.16,uTime*.05)),q=noise(vec3(P.x*1.1,P.z*.6+uTime*1.1,uTime*.6)),l=noise(vec3(P.x*.35,P.z*.12+uTime*.5,2.));
  float red=uBlood.w*smoothstep(uBlood.z,uBlood.z-16.,distance(P.xz,uBlood.xy)+22.*(w-.5))*step(P.x,128.);
  base=mix(mix(vec3(.012,.07,.075),vec3(.05,.17,.13),w),mix(vec3(.045,.0006,.0008),vec3(.15,.0035,.0025),w*.8+.3*l),red);rough=mix(.1,.42,red);N=bump(N,P,(w*.9+l*.3+q*.1)*near);}
 else if(vMat==51){
  // La pierre des murs, avec des colonnes de signes gravés, puis peints ; vus de loin, ils se fondent dans la pierre.
  vec2 q=face*vec2(.62,.62),c=floor(q),f=fract(q)-.5;float h=hash(vec3(c,3.)),t=hash(vec3(c,9.)),d=9.;
  if(h<.2)d=abs(length(f)-.24)-.045;else if(h<.38)d=abs(f.y+.12*(abs(fract(f.x*4.)-.5)*4.-1.))-.05;else if(h<.54)d=max(abs(f.x)-.07,abs(f.y)-.33);else if(h<.7)d=min(max(abs(f.x)-.3,abs(f.y+.2)-.05),max(abs(f.x-.1)-.05,abs(f.y)-.3));else if(h<.84)d=max(abs(f.x)+abs(f.y)*.8-.3,-(length(f)-.12));else d=min(length(f-vec2(0.,.18))-.1,max(abs(f.x)-.04,abs(f.y+.12)-.22));
  float line=abs(abs(fract(q.x)-.5)-.49),far=smoothstep(120.,45.,dist),g=smoothstep(.03,-.02,d)*far,r=fbm(P*.7);vec2 b=blocks(face,vec2(6.4,3.2));
  base*=(.8+.34*r)*mix(1.,.86+.14*b.x,smoothstep(260.,60.,dist));base=mix(base,t<.3?vec3(.42,.1,.05):t<.55?vec3(.05,.17,.34):t<.7?vec3(.06,.26,.17):base*.42,g*.8);base*=1.-.3*smoothstep(.02,.0,line)*far;N=bump(N,P,(r*.05-g*.09)*near);rough=.9;}
 else if(vMat==36){`).replace(' float NV=clamp(', ` if(uMode>.5){vec3 k=P*vec3(9.,9.,9.);if(uMode<1.5){if(vMat==8){float s=smoothstep(.6,.72,noise(k))+.6*smoothstep(.68,.76,noise(k*2.1+5.));base=mix(base,vec3(.46,.035,.03),clamp(s,0.,1.)*.85);}}
  else{float s=step(.93,hash(floor(k*2.4+vec3(floor(uTime*3.+k.y)*.0,floor(uTime*2.5),0.))));base=mix(base,vec3(.02,.014,.01),s*near);}}
 float NV=clamp(`);
    // Un arbre ou un passant entre la caméra et l'enfant s'efface en pointillé (uFade : la distance de l'enfant).
    const see = 'float dist=length(E);', shaders = Object.assign({}, Y.shaders, { sceneFs: sceneFs.replace('uniform float uMode;', 'uniform float uMode;uniform float uFade;').replace(see, see + 'if(uFade>0.&&smoothstep(uFade-1.,uFade-4.5,dist)>hash(vec3(gl_FragCoord.xy,1.)))discard;') });

    // --- Le sol -------------------------------------------------------------------------------------------------------------------------------------------------------
    // Près du Nil, la terre noire et l'herbe ; plus loin, le sable. vUv.x : la distance au chemin le plus proche.
    const inRect = (r, x, z, e) => abs(x - r[0]) < r[2] / 2 + e && abs(z - r[1]) < r[3] / 2 + e, SOIL = { dark: lin('#8a7546'), grass: lin('#8f9c4c'), sand: lin('#dfc08a'), dune: lin('#dba868'), field: lin('#7a5c38'), clay: lin('#9a6a40') };
    function soilAt(x, z) {
        const d = abs(x - E.nileX(z)) - E.NILE.half, n = noise(x / 9, z / 9), wet = smooth(46, 10, d + 16 * (n - 0.5)), green = E.inGoshen(x, z) ? smooth(0.2, 0.65, n) * E.spared(x, z) : wet * smooth(0.25, 0.6, n);
        let c = V.mix(x < -125 ? SOIL.dune : SOIL.sand, SOIL.dark, wet * 0.75); c = V.mix(c, SOIL.grass, green * 0.8);
        if ([E.FLAX, E.BARLEY, E.WHEAT].some(r => inRect(r, x, z, 2))) c = V.mix(SOIL.field, SOIL.dark, n);
        const site = smooth(60, 30, hypot(x - 112, z - 112)); return V.mix(c, SOIL.clay, site * (0.4 + 0.5 * n));
    }
    function land(cx, cz) {   // un carreau sur 6 × 4
        const m = new M(), { x0, x1, z0, z1 } = E.EDGE, w = (x1 - x0) / 6, d = (z1 - z0) / 4, nu = 30, nv = 30, first = 0, e = 0.5; m.style(SOIL.sand, MAT.ground);
        for (let a = 0; a <= nu; a++) for (let b = 0; b <= nv; b++) {
            const x = x0 + (cx + a / nu) * w, z = z0 + (cz + b / nv) * d, y = E.ground(x, z), n = V.norm([(E.ground(x - e, z) - E.ground(x + e, z)) / (2 * e), 1, (E.ground(x, z - e) - E.ground(x, z + e)) / (2 * e)]);
            m.color = soilAt(x, z); m.vertex([x, y, z], n, max(0, E.roadAt(x, z) + 2.2), 0);
        }
        for (let a = 0; a < nu; a++) for (let b = 0; b < nv; b++) { const q = first + a * (nv + 1) + b; m.quad(q, q + 1, q + nv + 2, q + nv + 1); }
        m.hard = m.i.length; return m;
    }
    // Le désert au-delà des bords, en anneaux de plus en plus larges.
    function far() {
        const m = new M(), { x0, x1, z0, z1 } = E.EDGE, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, hx = (x1 - x0) / 2, hz = (z1 - z0) / 2, N = 120, R = [0, 14, 34, 62, 100, 160, 260, 460, 900]; m.style(SOIL.dune, MAT.ground);
        const at = (k, r) => { const s = k / N * 4, q = Math.floor(s) % 4, f = (s - Math.floor(s)) * 2 - 1, c = [[f, -1], [1, f], [-f, 1], [-1, -f]][q], g = V.norm([c[0], 0, c[1]]); return [cx + c[0] * hx + (abs(c[0]) > 0.999 ? c[0] : g[0] * smooth(0, 200, r)) * r, cz + c[1] * hz + (abs(c[1]) > 0.999 ? c[1] : g[2] * smooth(0, 200, r)) * r]; };
        R.forEach((r, j) => { for (let k = 0; k <= N; k++) { const p = at(k, r), e = 3, g = E.ground, bank = j ? smooth(90, 45, abs(p[0] - E.nileX(p[1]))) : 0; m.color = V.mix(SOIL.sand, SOIL.dune, noise(p[0] / 60, p[1] / 60)); m.vertex([p[0], g(p[0], p[1]), p[1]], V.norm([(1 - bank) * (g(p[0] - e, p[1]) - g(p[0] + e, p[1])) / (2 * e), 1, (1 - bank) * (g(p[0], p[1] - e) - g(p[0], p[1] + e)) / (2 * e)]), 60, 0); } });   // le long du fleuve, les pentes de la rive sont trop fines pour ces grands carreaux
        for (let j = 0; j < R.length - 1; j++) for (let k = 0; k < N; k++) { const q = j * (N + 1) + k; m.quad(q, q + 1, q + N + 2, q + N + 1); }
        m.hard = m.i.length; return m;
    }
    function nile() {
        const m = new M(), y = E.NILE.water; m.style([1, 1, 1], MAT.nile).sheet((u, v) => { const z = mix(-620, 640, u); return [E.nileX(z) + mix(-1, 1, v) * (E.NILE.half + 4), y, z]; }, 90, 2); m.hard = m.i.length;
        // Des roseaux le long des deux rives, là où l'on ne passe pas.
        return soft(m, () => { for (let k = 0; k < 170; k++) { const s = k % 2 ? 1 : -1, z = mix(-160, 186, rnd(k)), x = E.nileX(z) + s * (E.NILE.half - 1.5 + 3 * rnd(k + 400)); if (abs(z - E.BRIDGE.z) < 9 || (s > 0 && [22, 4, -40, 30].some(q => abs(z - q) < 6))) continue; m.style(lin(k % 3 ? '#6f8a3c' : '#94a052'), MAT.straw); for (let q = 0; q < 4; q++) { const a = q * 1.7 + k, t = 3 + rnd(k * 5 + q) * 3; m.tube([[x + cos(a) * 0.3, -1.4, z + sin(a) * 0.3], [x + cos(a) * 0.6, t * 0.5, z + sin(a) * 0.6], [x + cos(a) * 1.2, t, z + sin(a) * 1.2]], u => 0.11 - 0.06 * u, 4); if (q < 2) m.lathe(x + cos(a) * 1.2, z + sin(a) * 1.2, [[0, t - 0.2], [0.36, t + 0.2], [0, t + 0.45]], 5); } } });
    }

    // --- L'ouest : les pyramides, et un lion de pierre couché ------------------------------------------------------------------------------------------------------------
    function pyramids() {
        const m = new M();
        E.PYRAMIDS.forEach((p, k) => {
            const [x, z, r, h] = p, n = Math.round(h / 3.2), cap = 0.9;
            // Des assises de pierre, puis la pointe dorée.
            for (let j = 0; j < n * cap; j++) { const a = r * (1 - j / n), y0 = h * j / n, y1 = h * (j + 1) / n, tone = 0.86 + 0.2 * rnd(j + k * 50); m.style((k === 1 ? lin('#d3ab6c') : STONE).map(q => q * tone), MAT.stone).box(x - a, j ? y0 : -4, z - a, x + a, y1, z + a, 0); }
            const a = r * (1 - Math.ceil(n * cap) / n), y0 = h * Math.ceil(n * cap) / n; m.style(GOLD, MAT.gold); [[1, 0], [0, 1], [-1, 0], [0, -1]].forEach(d => { const n0 = V.norm([d[0] * h, r, d[1] * h]), s = [-d[1], d[0]], f = m.n; m.vertex([x + (d[0] + s[0]) * a, y0, z + (d[1] + s[1]) * a], n0); m.vertex([x + (d[0] - s[0]) * a, y0, z + (d[1] - s[1]) * a], n0); m.vertex([x, h, z], n0); m.i.push(f, f + 1, f + 2); });
        });
        m.hard = m.i.length; return m;
    }
    function lionOfStone() {
        const m = new M(), c = lin('#cfa566'), draw = s => {
            s.style(c, MAT.plaster).box(-5.5, -1, -13, 5.5, 1.4, 17, 0.4).tube([[0, 4.2, 16], [0, 5, 13], [0, 5.4, 4], [0, 6, -4], [0, 6.4, -7]], t => [3, 4.1, 3.8, 4, 3][Math.round(t * 4)], 16);
            [-1, 1].forEach(q => s.box(q * 3.2 - 1.4, 1.2, -13, q * 3.2 + 1.4, 3.6, -2, 0.8).tube([[q * 3.6, 2.6, 14], [q * 4.6, 4, 10], [q * 4.2, 2.4, 5]], 2, 10));
            s.tube([[0, 7, -5.5], [0, 10, -7]], 2.6, 14).ball(0, 12.4, -7.4, 2.9, 18, 1.12);
            [-1, 1].forEach(q => s.sheet((u, v) => [q * mix(2.3, 4.6, v) * (1 - 0.15 * u), mix(15, 7.4, v), -7.4 + mix(-1.8, 2.4, u)], 4, 5)); s.sheet((u, v) => { const a = mix(-1.9, 1.9, u); return [sin(a) * 3.2, 12.8 + cos(v * 1.4) * 2.9 - 0.4, -6.9 + cos(a) * 3 * sin(v * 1.5)]; }, 12, 5);
            s.box(-0.35, 11.4, -10.6, 0.35, 12.9, -9.9, 0.2);
        };
        return put(m, draw, [-143, 0, -8], { yaw: PI / 2, size: 1.1 });
    }

    // --- Le palais de Pharaon ------------------------------------------------------------------------------------------------------------------------------------------------
    // Une colonne : un fût peint, un chapiteau en fleur ouverte. Elle s'élève depuis y.
    function column(m, x, y, z, h, r) {
        m.style(LIME, MAT.stone).lathe(x, z, [[r * 1.5, y], [r * 1.5, y + 0.7], [r * 1.1, y + 1]], 14).style(STONE, MAT.glyph).lathe(x, z, [[r * 0.94, y + 1], [r, y + h * 0.3], [r * 0.86, y + h * 0.8]], 14);
        [[0.62, PAINT.red], [0.66, PAINT.gold], [0.7, PAINT.blue], [0.74, PAINT.green]].forEach(q => m.style(q[1], MAT.plaster).lathe(x, z, [[r * 0.95, y + h * q[0]], [r * 0.99, y + h * (q[0] + 0.03)], [r * 0.93, y + h * (q[0] + 0.035)]], 14));
        m.style(PAINT.green, MAT.plaster).lathe(x, z, [[r * 0.86, y + h * 0.8], [r * 1.05, y + h * 0.86], [r * 1.75, y + h * 0.95], [r * 1.7, y + h * 0.965], [0, y + h * 0.965]], 14); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; m.style(k % 2 ? PAINT.blue : PAINT.red, MAT.plaster).tube([[x + cos(a) * r * 0.95, y + h * 0.82, z + sin(a) * r * 0.95], [x + cos(a) * r * 1.2, y + h * 0.88, z + sin(a) * r * 1.2], [x + cos(a) * r * 1.76, y + h * 0.95, z + sin(a) * r * 1.76]], 0.16, 5); }
        return m.style(LIME, MAT.stone).box(x - r * 1.2, y + h * 0.96, z - r * 1.2, x + r * 1.2, y + h, z + r * 1.2, 0.1);
    }
    // Un mur qui s'affine vers le haut, avec sa corniche peinte.
    function pylon(m, x0, x1, z, h, d) {
        const f = (y, s) => 1 - 0.1 * y / h * s; m.style(STONE, MAT.glyph);
        [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(q => m.sheet((u, v) => { const y = mix(-1, h, v), c = (x0 + x1) / 2, w = (x1 - x0) / 2 * f(y, 0.6), e = d / 2 * f(y, 2); return q[0] ? [c + q[0] * w, y, z + mix(-e, e, u)] : [c + mix(-w, w, u), y, z + q[1] * e]; }, 2, 4));
        const w = (x1 - x0) / 2 * 0.94, e = d / 2 * 0.8, c = (x0 + x1) / 2; m.style(PAINT.gold, MAT.plaster).box(c - w - 0.4, h - 0.6, z - e - 0.4, c + w + 0.4, h, z + e + 0.4, 0.2);
        const n = Math.round(w * 2 / 1.5); for (let k = 0; k < n; k++) { const x = c - w + (k + 0.5) * w * 2 / n; m.style([PAINT.blue, PAINT.red, PAINT.green][k % 3], MAT.plaster); [-1, 1].forEach(s => m.sheet((u, v) => [x + (u - 0.5) * 1.3, h + v * 2.2, z + s * (e + 0.1 + v * v * 1.1)], 1, 3)); }
        return m.style(LIME, MAT.stone).box(c - w - 1.2, h + 2.2, z - e - 1.4, c + w + 1.2, h + 2.9, z + e + 1.4, 0.1).style(STONE, MAT.plaster).box(c - w, h, z - e, c + w, h + 2.2, z + e, 0);
    }
    // Un roi de pierre, assis, les mains sur les genoux ; +z : devant lui.
    function colossus(m) {
        const c = lin('#c99a63'); m.style(c, MAT.plaster).box(-3.4, -1, -4, 3.4, 1.4, 4, 0.2).box(-2.8, 1.4, -3.6, 2.8, 7.4, 0.4, 0.2).box(-2.8, 7.4, -3.6, 2.8, 13, -2.4, 0.2);
        [-1, 1].forEach(s => m.box(s * 1.4 - 0.95, 1.4, 0.2, s * 1.4 + 0.95, 7.6, 2.4, 0.5).box(s * 1.4 - 1, 6, -2, s * 1.4 + 1, 8.2, 2.5, 0.6).box(s * 1.4 - 0.9, 1.4, 1.6, s * 1.4 + 0.9, 2.2, 3.8, 0.35).tube([[s * 2.6, 13, -1], [s * 3, 10.4, -0.9], [s * 2.2, 8.6, 0.4], [s * 1.6, 8.4, 1.8]], 0.75, 9));
        m.lathe(0, -1, [[2, 7.8], [1.75, 9], [2.3, 12], [2.5, 13.4], [1, 14.2], [0.8, 14.9]], 16).ball(0, 16, -0.8, 1.55, 16, 1.1); [-1, 1].forEach(s => m.sheet((u, v) => [s * mix(1.3, 2.3, v), mix(17.4, 13, v), -0.9 + mix(-1.2, 1.1, u)], 2, 3)); m.lathe(0, -0.9, [[1.75, 16.8], [1.8, 17.6], [1.5, 18.6], [0.9, 20.6], [0, 21]], 16);
        return m.style(PAINT.gold, MAT.plaster).lathe(0, -0.9, [[1.78, 16.7], [1.9, 16.8], [1.9, 17.4], [1.8, 17.5]], 16);
    }
    function obelisk(m, x, z, h) { m.style(lin('#b9764f'), MAT.stone).box(x - 2, -1, z - 2, x + 2, 1.2, z + 2, 0.1); m.style(lin('#c98a62'), MAT.glyph); [[1, 0], [0, 1], [-1, 0], [0, -1]].forEach(d => m.sheet((u, v) => { const r = mix(1.45, 0.95, v), s = mix(-r, r, u); return [x + d[0] * r - d[1] * s, mix(1.2, h, v), z + d[1] * r + d[0] * s]; }, 1, 4)); m.style(GOLD, MAT.gold); [[1, 0], [0, 1], [-1, 0], [0, -1]].forEach(d => m.sheet((u, v) => { const r = 0.95 * (1 - v), s = mix(-r, r, u); return [x + d[0] * r - d[1] * s, h + v * 2.2, z + d[1] * r + d[0] * s]; }, 1, 1)); return m; }
    function gate() {
        const m = new M(), Q = E.PALACE, z = Q.gate; pylon(m, Q.x - 46, Q.x - 7, z, 30, 9); pylon(m, Q.x + 7, Q.x + 46, z, 30, 9);
        m.style(STONE, MAT.glyph).box(Q.x - 8, 16, z - 3, Q.x + 8, 21, z + 3, 0.1); put(m, s => plate(s, 'פרעה', 12), [Q.x, 18.6, z + 3.2]);
        // Les mâts et leurs banderoles.
        [-36, -17, 17, 36].forEach((d, k) => { m.style(COL.wood, MAT.wood).tube([[Q.x + d, 0, z + 6.6], [Q.x + d, 42, z + 5.4]], t => 0.6 - 0.25 * t, 8); m.style([PAINT.red, PAINT.blue][k % 2], MAT.cloth).sheet((u, v) => [Q.x + d + 0.3 + u * 5.5, 41 - v * 1.6 - u * 0.9 + 0.5 * sin(u * 6 + k), z + 5.4 + 0.7 * sin(u * 5 + k)], 8, 2); });
        [-32, -15, 15, 32].forEach(d => put(m, colossus, [Q.x + d, 0, z + 14])); obelisk(m, Q.x - 11, z + 24, 34); obelisk(m, Q.x + 11, z + 24, 34);
        return m;
    }
    // L'allée des béliers de pierre, du portail au palais.
    function avenue() {
        const m = new M(), c = lin('#cda56c'); for (let z = 156; z > 6; z -= 18) { if (abs(z - 38) < 9 || abs(z - 100) < 8) continue; [-1, 1].forEach(s => put(m, q => { q.style(LIME, MAT.stone).box(-1.5, -1, -2.8, 1.5, 1.5, 2.8, 0.15).style(c, MAT.plaster).tube([[0, 2.4, 2.4], [0, 2.7, 1.6], [0, 2.8, -0.4], [0, 3.3, -1.2]], t => [0.8, 1, 0.95, 0.7][Math.round(t * 3)], 10).ball(0, 2.35, 2.35, 0.86, 12).tube([[0, 3.9, -1.1], [0, 3.7, -1.9], [0, 3.3, -2.5]], t => 0.66 - 0.28 * t, 9); [-1, 1].forEach(e => { q.box(e * 0.75 - 0.3, 1.5, -2.6, e * 0.75 + 0.3, 2.2, 0, 0.25); const p = []; for (let k = 0; k <= 9; k++) { const a = -1.2 + k * 0.5, r = 0.62 - k * 0.035; p.push([e * (0.62 + k * 0.02), 3.9 + cos(a) * r, -1.2 + sin(a) * r]); } q.tube(p, t => 0.2 * (1 - 0.7 * t), 6); }); }, [E.PALACE.x + s * 9.5, 0, z], { yaw: s * PI / 2 })); }
        return m;
    }
    function palace() {
        const m = new M(), Q = E.PALACE, x0 = Q.x - Q.half, x1 = Q.x + Q.half, H = 17, y = Q.floor;
        m.style(STONE, MAT.glyph); [x0, x1].forEach(x => m.box(x - 1.6, -1, Q.back, x + 1.6, H, Q.gate - 4, 0.1)); m.box(x0 - 1.6, -1, Q.back - 1.6, x1 + 1.6, H + 5, Q.back + 1.6, 0.1);
        m.style(PAINT.gold, MAT.plaster); [x0, x1].forEach(x => m.box(x - 2, H, Q.back, x + 2, H + 0.8, Q.gate - 4, 0.1)); m.box(x0 - 2, H + 5, Q.back - 2, x1 + 2, H + 5.8, Q.back + 2, 0.1);
        // La cour, dallée, et un bassin de lotus de chaque côté.
        const flat = m.i.length; m.style(LIME, MAT.paving).sheet((u, v) => [mix(x0, x1, u), 0.06, mix(Q.hall, Q.gate, v)], 1, 1, (u, v) => [u * 88, v * 50]);
        m.style(lin('#e2cfa6'), MAT.paving).sheet((u, v) => [mix(x0, x1, u), y, mix(Q.back, Q.hall, v)], 1, 1, (u, v) => [u * 88, v * 52]).style(LIME, MAT.stone).sheet((u, v) => [mix(x0, x1, u), mix(0, y, v), Q.hall], 1, 1);
        m.style(lin('#8f2f2a'), MAT.cloth).sheet((u, v) => [Q.x + mix(-3.4, 3.4, u), y + 0.05, mix(Q.throne + 5, Q.hall, v)], 1, 1).style(GOLD, MAT.gold); [-1, 1].forEach(s => m.sheet((u, v) => [Q.x + s * 3.4 + mix(-0.25, 0.25, u), y + 0.06, mix(Q.throne + 5, Q.hall, v)], 1, 1)); (m.soft = m.soft || []).push([flat, m.i.length]);
        [-1, 1].forEach(s => { const x = Q.x + s * 25, z = -74; m.style(LIME, MAT.stone).box(x - 8, 0, z - 9, x + 8, 1.3, z - 8, 0.15).box(x - 8, 0, z + 8, x + 8, 1.3, z + 9, 0.15).box(x - 8, 0, z - 8, x - 7, 1.3, z + 8, 0.15).box(x + 7, 0, z - 8, x + 8, 1.3, z + 8, 0.15); m.style([1, 1, 1], MAT.nile).sheet((u, v) => [mix(x - 7, x + 7, u), 0.9, mix(z - 8, z + 8, v)], 1, 1); for (let k = 0; k < 7; k++) { const a = x + mix(-5.6, 5.6, rnd(k + s)), b = z + mix(-6.6, 6.6, rnd(k * 3 + s)); m.style(PAINT.green, MAT.fruit).lathe(a, b, [[0, 0.95], [0.9, 0.95], [0.95, 1]], 9).style(lin('#f0c6d6'), MAT.fruit).lathe(a, b, [[0.1, 1], [0.35, 1.3], [0.5, 1.6]], 6); } });
        // Les colonnes de la cour, puis celles de la salle, plus hautes, reliées par des poutres.
        [-1, 1].forEach(s => { for (let k = 0; k < 4; k++) column(m, Q.x + s * 38, 0, -58 - k * 11, 14, 1.3); m.style(STONE, MAT.glyph).box(Q.x + s * 38 - 1.4, 14, -94, Q.x + s * 38 + 1.4, 16, -55, 0.1); [11, 25].forEach(d => { for (let k = 0; k < 4; k++) column(m, Q.x + s * d, y, -101 - k * 11, 21, 1.7); m.style(STONE, MAT.glyph).box(Q.x + s * d - 1.7, y + 21, -137, Q.x + s * d + 1.7, y + 23.4, -98, 0.1); }); });
        // Le trône, sur trois marches.
        [[8, 0.8], [6.4, 1.6], [4.8, 2.4]].forEach((q, k) => m.style(k % 2 ? PAINT.blue : LIME, MAT.stone).box(Q.x - q[0], y, -142 - 2, Q.x + q[0], y + q[1] * 0.55, -134 - k * 1.7, 0.12));
        put(m, s => { s.style(GOLD, MAT.gold).box(-1.7, 0, -1.6, 1.7, 1.7, 1.2, 0.12).box(-1.8, 1.7, -1.8, 1.8, 6.4, -1.2, 0.15); [-1, 1].forEach(c => s.box(c * 1.7 - 0.25, 1.7, -1.4, c * 1.7 + 0.25, 3, 1.1, 0.12).ball(c * 1.7, 3.2, 1, 0.42, 8)); s.style(PAINT.blue, MAT.cloth).box(-1.4, 1.7, -1.2, 1.4, 2, 1, 0.12); for (let k = 0; k < 9; k++) { const a = mix(-1.2, 1.2, k / 8); s.style(k % 2 ? PAINT.blue : PAINT.red, MAT.plaster).tube([[0, 6.2, -1.5], [sin(a) * 2.6, 6.2 + cos(a) * 2.6, -1.5]], t => 0.12 + 0.2 * t, 5); } }, [Q.x, y + 1.32, -140.6]);
        put(m, s => plate(s, 'מצרים', 15), [Q.x, 15.4, Q.back + 2]);
        [-1, 1].forEach(s => { m.style(COL.brass, MAT.gold).lathe(Q.x + s * 12, -141, [[1.1, y], [0.35, y + 0.6], [0.3, y + 4.4], [1.4, y + 5.4], [1.3, y + 5.5], [0, y + 5]], 12); (m.flames = m.flames || []).push([Q.x + s * 12, y + 5.2, -141, 1.1]); });
        // Le lit de Pharaon, dans un coin de la salle.
        put(m, s => { s.style(GOLD, MAT.gold); [-1, 1].forEach(a => [-1, 1].forEach(b => s.box(a * 2.2 - 0.25, 0, b * 3.9 - 0.25, a * 2.2 + 0.25, 1.5, b * 3.9 + 0.25, 0.08))); s.box(-2.5, 1.2, -4.2, 2.5, 1.6, 4.2, 0.1).box(-2.5, 1.6, -4.4, 2.5, 4, -4, 0.15).style(LINEN, MAT.cloth).box(-2.3, 1.6, -4, 2.3, 2.2, 4, 0.25).style(PAINT.blue, MAT.cloth).box(-2.36, 1.9, -1.4, 2.36, 2.3, 4.05, 0.2).style(PAINT.red, MAT.cloth).box(-1.6, 2.1, -3.7, 1.6, 2.8, -2.4, 0.3); }, [E.BED[0], y, E.BED[1]], { yaw: 0 });
        return m;
    }

    // --- Les maisons --------------------------------------------------------------------------------------------------------------------------------------------------------------
    // La porte regarde vers +z. `o` : la couleur, une bande peinte (Égyptiens), ou des murs de terre tout simples (Gochen).
    function dwelling(m, h, o) {
        const { w, d } = h, H = h.h, wall = o.wall; m.style(wall, MAT.plaster).box(-w / 2, -1, -d / 2, w / 2, H, d / 2, 0.3); [[0, -1], [0, 1], [1, 0], [-1, 0]].forEach(q => (q[0] ? m.box(q[0] * (w / 2 - 0.4) - 0.4, H - 0.1, -d / 2, q[0] * (w / 2 - 0.4) + 0.4, H + 1.3, d / 2, 0.2) : m.box(-w / 2, H - 0.1, q[1] * (d / 2 - 0.4) - 0.4, w / 2, H + 1.3, q[1] * (d / 2 - 0.4) + 0.4, 0.2)));
        if (o.band) { m.style(o.band, MAT.plaster).box(-w / 2 - 0.12, H - 1.5, -d / 2 - 0.12, w / 2 + 0.12, H - 0.7, d / 2 + 0.12, 0.05).style(PAINT.gold, MAT.plaster).box(-w / 2 - 0.1, H - 1.9, -d / 2 - 0.1, w / 2 + 0.1, H - 1.65, d / 2 + 0.1, 0.03); m.style(wall, MAT.plaster).box(-w / 2 + 1, H, -d / 2 + 1, w / 2 - 5, H + 4.4, d / 2 - 5, 0.25); }
        else { m.style(COL.dark, MAT.wood); for (let k = 0; k < 6; k++) { const x = mix(-w / 2 + 1.6, w / 2 - 1.6, k / 5); m.rod([x, H - 1, d / 2 - 0.5], [x, H - 1, d / 2 + 1.1], 0.26, 6); } }
        m.style(NIGHT, MAT.plain).box(-1.5, 0, d / 2, 1.5, 5.4, d / 2 + 0.08).style(COL.wood, MAT.wood).box(-1.45, 0, d / 2 + 0.05, 0.9, 5.3, d / 2 + 0.24, 0.04);
        m.style(o.frame, o.band ? MAT.stone : MAT.wood).box(-2.2, 0, d / 2 - 0.1, -1.5, 5.4, d / 2 + 0.45, 0.08).box(1.5, 0, d / 2 - 0.1, 2.2, 5.4, d / 2 + 0.45, 0.08).box(-2.5, 5.4, d / 2 - 0.1, 2.5, 6.2, d / 2 + 0.5, 0.08);
        m.style(NIGHT, MAT.plain); WINDOWS(h).forEach(p => m.box(p[0] - 0.7, p[1] - 0.9, d / 2, p[0] + 0.7, p[1] + 0.9, d / 2 + 0.08)); m.style(lin('#a8643c'), MAT.plaster).lathe(w / 2 - 2, d / 2 + 1.7, [[0.45, 0], [1, 0.6], [1.1, 1.3], [0.6, 2], [0.5, 2.3], [0.7, 2.5]], 11);
        return m;
    }
    const WINDOWS = h => [[-h.w / 2 + 2.6, 5.2], [h.w / 2 - 2.8, 5.2]], at = h => [h.x, 0, h.z];
    // Un four de terre, noirci.
    const oven = (m, x, z, r) => m.style(lin('#a8643c'), MAT.plaster).lathe(x, z, [[r * 1.2, 0], [r * 1.25, r * 0.6], [r, r * 1.4], [r * 0.6, r * 1.9], [r * 0.5, r * 1.9], [r * 0.6, r * 1.3]], 16).style(NIGHT, MAT.plain).lathe(x, z, [[0, r * 1.35], [r * 0.6, r * 1.35]], 12).box(x - r * 0.4, 0.1, z + r * 1.05, x + r * 0.4, r * 0.8, z + r * 1.27, 0.05);
    function village() { const m = new M(); E.VILLAGE.forEach((h, k) => put(m, s => dwelling(s, h, { wall: [LIME, lin('#ead2a6'), lin('#e6d8c4')][k % 3], band: [PAINT.blue, PAINT.red, PAINT.green][k % 3], frame: LIME }), at(h), { yaw: -h.yaw })); oven(m, E.OVEN[0], E.OVEN[1], 1.6); oven(m, E.OVEN[0] - 4, E.OVEN[1] - 1, 1.3); m.style(COL.wood, MAT.wood).box(-23, 0, -30, -19, 1.7, -27, 0.1); for (let k = 0; k < 6; k++) m.style(lin('#c98f4c'), MAT.plaster).ball(-22.2 + (k % 3) * 1.2, 1.85, -29.2 + Math.floor(k / 3) * 1.3, 0.48, 9, 0.45); return m; }
    // Le puits de Gochen : son eau ne change jamais.
    function well(m) { m.style(COL.pale, MAT.stone).lathe(0, 0, [[2.6, 0], [2.6, 2], [1.9, 2], [1.9, 0.4]], 18).style([1, 1, 1], MAT.nile).lathe(0, 0, [[0, 1.4], [1.9, 1.4]], 16); m.style(COL.wood, MAT.wood); [-1, 1].forEach(s => m.rod([s * 2.2, 0, 0], [s * 2.2, 5.6, 0], 0.2, 7)); m.rod([-2.6, 5.4, 0], [2.6, 5.4, 0], 0.18, 7).style(COL.linen, MAT.straw).rod([0.5, 5.4, 0], [0.5, 2.9, 0], 0.05, 5).style(COL.dark, MAT.wood).lathe(0.5, 0, [[0.35, 2.2], [0.5, 2.9], [0.42, 2.9], [0.3, 2.3]], 10); return m; }
    function goshen() {
        const m = new M(); E.HUTS.forEach((h, k) => put(m, s => dwelling(s, h, { wall: [MUD, lin('#b98a5c'), lin('#a5825a')][k % 3], frame: COL.wood }), at(h), { yaw: -h.yaw })); put(m, well, [E.WELL[0], 0, E.WELL[1]]);
        // Le parc à moutons.
        const [x, z, w, d] = E.FOLD; m.style(COL.wood, MAT.wood); for (let k = 0; k <= 10; k++) { const a = x - w / 2 + k * w / 10; [-1, 1].forEach(s => { if (s < 0 || abs(a - x) > 5) m.rod([a, -0.3, z + s * d / 2], [a, 2.4, z + s * d / 2], 0.18, 6); }); } for (let k = 0; k <= 8; k++) { const b = z - d / 2 + k * d / 8; [-1, 1].forEach(s => m.rod([x + s * w / 2, -0.3, b], [x + s * w / 2, 2.4, b], 0.18, 6)); }
        [0.9, 1.9].forEach(y => { [-1, 1].forEach(s => m.rod([x + s * w / 2, y, z - d / 2], [x + s * w / 2, y, z + d / 2], 0.12, 5)); m.rod([x - w / 2, y, z - d / 2], [x + w / 2, y, z - d / 2], 0.12, 5); [-1, 1].forEach(s => m.rod([x + s * w / 2, y, z + d / 2], [x + s * 5, y, z + d / 2], 0.12, 5)); });
        m.style(COL.wood, MAT.wood).box(x - 10, 0, z + 5, x - 5, 1, z + 6.6, 0.1).style([1, 1, 1], MAT.nile).box(x - 9.7, 0.7, z + 5.2, x - 5.3, 1.04, z + 6.4);
        // La limite du pays : une ligne de pierres blanches, et l'écriteau.
        m.style(LIME, MAT.plaster); for (let k = 0; k < 24; k++) { const b = -160 + k * 8.6; if (abs(b - 22) < 7) continue; m.ball(E.GOSHEN.x + 2 * rnd(k), 0.1, b, 0.9 + 0.5 * rnd(k + 9), 7, 0.8); }
        put(m, s => { s.style(COL.wood, MAT.wood).box(-0.35, -1, -0.35, 0.35, 6, 0.35, 0.05); plate2(s, 'גושן', 7, 6.4); }, [133, 0, 11], { yaw: -PI / 2 }); return m;
    }
    const plate2 = (m, name, w, y) => put(m, q => plate(q, name, w), [0, y, 0.4]);
    // La maison de la nuit de Pessah : quatre murs sans toit, une porte au sud, et la table du premier Séder (Chemot 12:8).
    function home() {
        const N = E.HOME, m = new M(), { w, d, h } = N; put(m, s => {
            s.style(MUD, MAT.plaster).box(-w / 2 - 0.6, -1, -d / 2 - 0.6, w / 2 + 0.6, h, -d / 2 + 0.6, 0.25); [-1, 1].forEach(c => s.box(c * w / 2 - 0.6, -1, -d / 2, c * w / 2 + 0.6, h, d / 2 + 0.6, 0.25)); [-1, 1].forEach(c => s.box(min(c * N.door, c * w / 2), -1, d / 2 - 0.6, max(c * N.door, c * w / 2), h, d / 2 + 0.6, 0.25)); s.box(-N.door - 0.2, 6.2, d / 2 - 0.6, N.door + 0.2, h, d / 2 + 0.6, 0.2);
            s.style(COL.wood, MAT.wood).box(-N.door - 0.1, 0, d / 2 - 0.75, -N.door + 0.6, 6.2, d / 2 + 0.8, 0.08).box(N.door - 0.6, 0, d / 2 - 0.75, N.door + 0.1, 6.2, d / 2 + 0.8, 0.08).box(-N.door - 0.5, 5.7, d / 2 - 0.75, N.door + 0.5, 6.5, d / 2 + 0.85, 0.08);
            soft(s, () => { s.style(lin('#9b4a34'), MAT.cloth).box(-7, 0.02, -6.6, 7, 0.12, 1.4, 0.03).style(PAINT.gold, MAT.cloth).box(-7, 0.03, -6.9, 7, 0.13, -6.6, 0.02).box(-7, 0.03, 1.4, 7, 0.13, 1.7, 0.02); });
            s.style(COL.wood, MAT.wood).box(-3.6, 1.6, -5, 3.6, 1.95, -2.2, 0.1); [-1, 1].forEach(a => [-1, 1].forEach(b => s.box(a * 3.2 - 0.2, 0, -3.6 + b * 1.1 - 0.2, a * 3.2 + 0.2, 1.7, -3.6 + b * 1.1 + 0.2, 0.05))); s.style(LINEN, MAT.cloth).box(-3.7, 1.93, -5.1, 3.7, 2.02, -2.1, 0.04);
            put(s, q => matsa(q, 0.8, 3), [-2, 2.05, -3.6]); s.style(lin('#7a3a1e'), MAT.fruit).ball(0.3, 2.3, -3.7, 0.8, 12, 0.5).tube([[0.8, 2.35, -3.6], [1.3, 2.45, -3.4], [1.6, 2.6, -3.3]], 0.13, 6); s.style(COL.leaf, MAT.straw); for (let k = 0; k < 9; k++) { const a = k * 0.7; s.tube([[2.6, 2.02, -3.8], [2.6 + cos(a) * 0.5, 2.3, -3.8 + sin(a) * 0.4]], 0.07, 4); }
            candle(s, -3.1, 2.02, -2.7, 0.4, true); candle(s, 3.1, 2.02, -4.6, 0.4, true);
        }, [N.x, 0, N.z]); return m;
    }
    // Le signe sur les portes : sur le linteau et sur les deux montants (Chemot 12:22-23). Devant une porte tournée vers +z, son milieu en x = 0.
    function mark(post, top, wide) { const m = new M(), c = lin('#8f1712'), s = (x, y, a, b, k, up) => m.style(c, MAT.plaster).sheet((u, v) => { const e = (up ? v : u) * 2 - 1, w = (1 - 0.5 * e * e * e * e) * (1 + 0.14 * sin(e * 11 + k)); return [x + (u - 0.5) * a * (up ? w : 1), y + (v - 0.5) * b * (up ? 1 : w) + (up ? 0 : 0.05 * sin(u * 6 + k)), 0]; }, up ? 4 : 18, up ? 14 : 4); s(-post, top - 1.9, 0.36, 1.5, 1, true); s(post, top - 2, 0.36, 1.7, 4, true); s(0, top, wide, 0.36, 2, false); return m; }

    // --- Le chantier de Pitom et Ramsès -------------------------------------------------------------------------------------------------------------------------------------------
    const BRICK = lin('#a87348');
    const bricks = (m, x, z, nx, ny, nz, seed) => { for (let a = 0; a < nx; a++) for (let b = 0; b < ny; b++) for (let c = 0; c < nz; c++) if (b < ny - 1 || rnd(a * 3 + c * 7 + seed) > 0.35) m.style(BRICK.map(q => q * (0.8 + 0.4 * rnd(a + b * 9 + c * 31 + seed))), MAT.plaster).box(x + a * 1.35, b * 0.62, z + c * 0.75, x + a * 1.35 + 1.25, b * 0.62 + 0.56, z + c * 0.75 + 0.66); return m; };
    function site() {
        const m = new M(), Q = E.SITE, wall = (x0, z0, x1, z1, h) => { const n = Math.max(2, Math.round(max(x1 - x0, z1 - z0) / 5)); for (let k = 0; k < n; k++) { const a = k / n, b = (k + 1) / n, y = h * (0.62 + 0.45 * rnd(k * 7 + x0 + z0)), l = x1 - x0 > z1 - z0; m.style(BRICK.map(q => q * (0.9 + 0.2 * rnd(k + z0))), MAT.stone).box(l ? mix(x0, x1, a) : x0, -1, l ? z0 : mix(z0, z1, a), l ? mix(x0, x1, b) : x1, y, l ? z1 : mix(z0, z1, b), 0.05); } };
        // Un entrepôt à moitié bâti (« des villes d'entrepôts », Chemot 1:11), sa rampe de terre, et les échafaudages.
        wall(Q.x - 14, Q.z - 14, Q.x + 26, Q.z - 11, 15); wall(Q.x + 23, Q.z - 11, Q.x + 26, Q.z + 22, 13); wall(Q.x - 14, Q.z + 19, Q.x + 23, Q.z + 22, 9); wall(Q.x + 4, Q.z - 11, Q.x + 7, Q.z + 8, 8);
        m.style(SOIL.clay, MAT.plaster).sheet((u, v) => [Q.x + 10 + mix(-4, 4, v), 9.4 * u - 0.5, Q.z + 46 - u * 24], 8, 2); [-1, 1].forEach(s => m.sheet((u, v) => [Q.x + 10 + s * mix(4, 6.4, v), (9.4 * u - 0.5) * (1 - v) - v, Q.z + 46 - u * 24], 8, 2)); m.sheet((u, v) => [Q.x + 10 + mix(-4, 4, u), mix(-1, 8.9, v), Q.z + 22.05], 1, 1);
        m.style(COL.wood, MAT.wood); [-9, -1, 7, 15].forEach(d => { [-17.4, -15].forEach(z => m.rod([Q.x + d, 0, Q.z + z], [Q.x + d, 14, Q.z + z], 0.22, 6)); [4.6, 9.4].forEach(y => m.rod([Q.x + d, y, Q.z - 17.6], [Q.x + d, y, Q.z - 14.4], 0.16, 5)); }); [4.8, 9.6].forEach(y => m.box(Q.x - 10, y, Q.z - 17.4, Q.x + 16, y + 0.25, Q.z - 15.2, 0.04));
        put(m, s => plate2(s, 'פיתום', 10, 11), [Q.x + 14, 0, Q.z - 14.6], { yaw: PI }); put(m, s => { s.style(COL.wood, MAT.wood).box(-0.35, -1, -0.35, 0.35, 6, 0.35, 0.05); plate2(s, 'רעמסס', 8, 6.4); }, [72, 0, 86], { yaw: PI / 2 + PI });
        // Les briques crues qui sèchent en rangs, les tas, la fosse d'argile et sa boue.
        soft(m, () => { for (let a = 0; a < 9; a++) for (let b = 0; b < 5; b++) if (rnd(a * 5 + b) > 0.12) m.style(BRICK.map(q => q * (0.7 + 0.35 * rnd(a + b * 13))), MAT.plaster).box(82 + a * 2.1, -0.1, 107.4 + b * 1.3 - 9, 83.4 + a * 2.1, 0.36, 108.1 + b * 1.3 - 9, 0.05); });
        bricks(m, 108, 122, 4, 5, 4, 3); bricks(m, 100, 134, 5, 4, 3, 8); bricks(m, 158, 104, 3, 5, 5, 5); bricks(m, 132, 86, 4, 3, 3, 9);
        { const [x, z] = E.PIT; m.style(SOIL.clay.map(q => q * 0.62), MAT.fruit).sheet((u, v) => { const a = u * TAU, r = v * (7 + 1.1 * sin(a * 3)); return [x + cos(a) * r, 0.12, z + sin(a) * r * 0.7]; }, 24, 2); (m.soft = m.soft || []).push([m.i.length - 24 * 2 * 6, m.i.length]); for (let k = 0; k < 16; k++) { const a = k / 16 * TAU + 0.2; if (sin(a) > 0.5) continue; m.style(SOIL.clay.map(q => q * 0.8), MAT.plaster).ball(x + cos(a) * 8.6, 0, z + sin(a) * 6.2, 1 + 0.5 * rnd(k), 7, 0.7); } }
        // Un bloc de pierre sur son traîneau, tiré par les cordes.
        m.style(COL.wood, MAT.wood).box(116, 0, 157, 126, 0.6, 158, 0.1).box(116, 0, 161.6, 126, 0.6, 162.6, 0.1).style(LIME, MAT.stone).box(117.5, 0.6, 156.6, 125.5, 5.4, 163, 0.15); soft(m, () => { m.style(COL.linen, MAT.straw); [157.6, 162].forEach(z => m.tube([[117, 1.2, z], [112, 2.1, z], [100, 2.2, z]], 0.09, 5)); });
        // Des jarres d'eau à l'ombre, et le four du palais, dont Moché prend la suie (Chemot 9:8).
        [[58, 108], [60.4, 109], [58.6, 110.6]].forEach(p => m.style(lin('#b06a40'), MAT.plaster).lathe(p[0], p[1], [[0.5, 0], [1.1, 0.8], [1.15, 1.6], [0.6, 2.4], [0.5, 2.8], [0.75, 3]], 12)); oven(m, E.KILN[0], E.KILN[1], 2.6);
        return m;
    }
    // Le pont : des barques de roseaux attachées, et un plancher.
    function boat(m) { const c = lin('#c9a75c'), n = 15; m.style(c, MAT.straw); for (let k = -1; k <= 1; k++) m.tube(Array.from({ length: n }, (q, j) => { const t = j / (n - 1) * 2 - 1; return [k * 1.1 * (1 - t * t * 0.75), 0.1 + 2.6 * Math.pow(abs(t), 3.4), t * 8]; }), t => 0.95 * Math.pow(max(0.02, sin(t * PI)), 0.4), 8); m.style(lin('#8a5a30'), MAT.cloth); [-5, -2.5, 0, 2.5, 5].forEach(z => m.tube([[-1.9, 0.2, z], [-1.2, 1.1, z], [0, 1.25, z], [1.2, 1.1, z], [1.9, 0.2, z]], 0.1, 5)); return m; }
    function bridge() {
        const B = E.BRIDGE, m = new M(), c = E.nileX(B.z), w = E.NILE.half + 4; [-20, -10, 0, 10, 20].forEach(d => put(m, boat, [c + d, -1.3, B.z], {}));
        m.style(COL.wood, MAT.wood); for (let k = 0; k < 46; k++) { const x = c - w + (k + 0.5) * w * 2 / 46; m.box(x - 0.54, B.high - 0.3, B.z - B.half + 0.2 * rnd(k), x + 0.54, B.high, B.z + B.half - 0.2 * rnd(k + 9), 0.04); }
        [-1, 1].forEach(s => { const p = []; for (let k = 0; k <= 7; k++) { const x = c - w + k * w * 2 / 7; m.style(COL.dark, MAT.wood).rod([x, 0, B.z + s * B.half], [x, B.high + 2.6, B.z + s * B.half], 0.2, 6); for (let q = 0; q < 6 && k < 7; q++) p.push([x + q * w * 2 / 42, B.high + 2.3 - 0.7 * sin(q / 6 * PI), B.z + s * B.half]); } m.style(COL.linen, MAT.straw).tube(p, 0.09, 5); });
        m.hard = m.i.length; [[-104, -62], [-86, 92], [-108, 140]].forEach((p, k) => put(m, boat, [E.nileX(p[1]) + [4, -6, 8][k], -0.9, p[1]], { yaw: 0.3 * k })); return m;
    }
    // Le portail du retour, et la porte de l'est, par où l'on sort d'Égypte.
    function gates() {
        const m = new M(), arch = (s, name, inside) => { s.style(COL.pale, MAT.stone).box(-7, -1, -1.4, -4.4, 12, 1.4, 0.2).box(4.4, -1, -1.4, 7, 12, 1.4, 0.2).box(-7.8, 12, -1.7, 7.8, 15, 1.7, 0.2); if (name) put(s, q => plate(q, name, 8), [0, 13.4, 1.9]); if (inside) s.style(inside, MAT.glow).sheet((u, v) => [mix(-4.4, 4.4, u), mix(0, 12, v), 0], 1, 1); };
        put(m, s => arch(s, 'ניסן', [1.5, 1.25, 0.75]), [E.PORTAL.x, 0, E.PORTAL.z], { yaw: PI }); put(m, s => arch(s, '', null), [E.EAST.x, 0, E.EAST.z], { yaw: -PI / 2 });
        const [x, z, w, d] = E.PASTURE; m.style(COL.wood, MAT.wood); for (let k = 0; k <= 12; k++) { const b = z - d / 2 + k * d / 12; [-1, 1].forEach(s => m.rod([x + s * w / 2, -0.3, b], [x + s * w / 2, 2.2, b], 0.18, 6)); } for (let k = 0; k <= 8; k++) { const a = x - w / 2 + k * w / 8; if (abs(a - x) > 5) m.rod([a, -0.3, z - d / 2], [a, 2.2, z - d / 2], 0.18, 6); m.rod([a, -0.3, z + d / 2], [a, 2.2, z + d / 2], 0.18, 6); } [0.9, 1.8].forEach(y => { [-1, 1].forEach(s => m.rod([x + s * w / 2, y, z - d / 2], [x + s * w / 2, y, z + d / 2], 0.12, 5).rod([x + s * w / 2, y, z - d / 2], [x + s * 5.8, y, z - d / 2], 0.12, 5)); m.rod([x - w / 2, y, z + d / 2], [x + w / 2, y, z + d / 2], 0.12, 5); });
        return m;
    }
    const PLACES = { pyramids, lionOfStone, gate, avenue, palace, village, goshen, home, site, bridge, gates };

    // --- Les champs et les arbres, avant et après --------------------------------------------------------------------------------------------------------------------------------
    // `kind` : 'flax' (le lin en fleur), 'barley', 'wheat' ; `down` : couché par la grêle, ou rongé.
    function field(r, kind, down) {
        const m = new M(), [cx, cz, w, d] = r, nx = Math.round(w / 1.15), nz = Math.round(d / 1.5), head = kind === 'flax' ? lin('#6f8fd6') : kind === 'barley' ? lin('#d9b85a') : lin('#b9b04a'), stem = kind === 'wheat' ? lin('#8a9a40') : kind === 'flax' ? lin('#7f9a52') : lin('#c2a04c');
        for (let a = 0; a < nx; a++) for (let b = 0; b < nz; b++) {
            const k = a * 57 + b, x = cx - w / 2 + (a + rnd(k)) * w / nx, z = cz - d / 2 + (b + 0.3 * rnd(k + 5)) * d / nz, h = (down ? 0.5 : 2.1) * (0.8 + 0.4 * rnd(k + 2)), t = rnd(k + 8) * TAU, l = down ? 1 : 0.25, c = cos(t), s = sin(t), W2 = 0.09;
            m.style(down ? stem.map(q => q * 0.7) : stem, MAT.straw).sheet((u, v) => [x + c * l * u * u - s * (v - 0.5) * W2 * 4 * (1 - 0.4 * u), u * h, z + s * l * u * u + c * (v - 0.5) * W2 * 4 * (1 - 0.4 * u)], 1, 1);
            if (!down) m.style(head, MAT.straw).sheet((u, v) => [x + c * l + (kind === 'flax' ? mix(-0.24, 0.24, v) : -s * (v - 0.5) * 0.3 + c * 0.1 * u), h + (u - 0.3) * (kind === 'flax' ? 0.3 : 0.7), z + s * l + (kind === 'flax' ? mix(-0.24, 0.24, u) : c * (v - 0.5) * 0.3 + s * 0.1 * u)], 1, 1);
        }
        return m;
    }
    // Un sycomore : le tronc, les branches, et des masses de feuilles.
    function tree(bare) {
        const m = new M(), bark = lin('#8a6a48'); m.style(bark, MAT.wood).tube([[0, -0.6, 0], [0.2, 2.4, 0.1], [-0.1, 4.8, 0]], t => 1 - 0.45 * t, 9);
        for (let k = 0; k < 7; k++) { const a = k * 0.9, r = 3 + rnd(k) * 1.4, y = 7.4 + rnd(k + 3) * 2.4, e = [cos(a) * r, y, sin(a) * r]; m.style(bark, MAT.wood).tube([[0, 4.2, 0], [e[0] * 0.5, 6, e[2] * 0.5], e], t => 0.42 - 0.3 * t, 6); if (bare) { m.tube([[e[0] * 0.5, 6, e[2] * 0.5], [e[0] * 0.4 + 1, 8.4, e[2] * 0.5 - 0.6]], t => 0.2 - 0.14 * t, 5).tube([e, [e[0] * 1.35, y + 1.3, e[2] * 1.3]], t => 0.13 - 0.09 * t, 4); } }
        if (!bare) { m.style(lin('#5f8a3a'), MAT.leaf); for (let k = 0; k < 13; k++) { const a = k * 2.4, r = Math.sqrt(k / 13) * 4.2; m.ball(cos(a) * r, 8.6 + 1.9 * (1 - k / 13) + rnd(k), sin(a) * r, 2.3 + 0.7 * rnd(k + 7), 11, 0.86); } }
        return m;
    }

    // --- Les gens -----------------------------------------------------------------------------------------------------------------------------------------------------------------------
    // Les Égyptiens : du lin blanc, une perruque noire et un large collier.
    function egyptian(o) {
        const m = dress(P(Object.assign({ robe: LINEN, skin: TAN, head: 'none', hair: BLACK, belt: PAINT.blue }, o))), gem = o.gem || PAINT.blue;
        if (!o.bald) m.style(BLACK, MAT.straw).sheet((u, v) => { const a = mix(-2.15, 2.15, u), t = v < 0.45 ? v / 0.45 * 1.5 : 1.5, q = max(0, (v - 0.45) / 0.55); return [sin(a) * (0.27 * sin(t) + 0.05 * q), 3.07 + 0.28 * cos(t) - q * 0.46, cos(a) * (0.27 * sin(t) + 0.05 * q) + 0.01]; }, 16, 9);
        m.style(gem, MAT.plaster).lathe(0, 0, [[0.17, 2.72], [0.3, 2.64], [0.4, 2.52]], 16, 1).style(GOLD, MAT.gold).lathe(0, 0, [[0.4, 2.53], [0.44, 2.47], [0.42, 2.44]], 16);
        if (o.staff) m.style(COL.wood, MAT.wood, 2.2, 2.4).rod([0.66, 1.2, -0.42], [0.72, 4.3, -0.5], 0.05, 6);
        if (o.spear) m.style(COL.wood, MAT.wood).rod([0.62, 0, -0.35], [0.62, 4.8, -0.35], 0.05, 6).style([0.9, 0.62, 0.35], MAT.gold).lathe(0.62, -0.35, [[0.12, 4.7], [0, 5.3]], 6).style(lin('#d8c39a'), MAT.plaster).box(-0.9, 1, -0.5, -0.2, 2.6, -0.38, 0.12);
        return m;
    }
    function pharaoh() {
        const m = egyptian({ robe: lin('#f7f1df'), mantle: PAINT.gold, belt: PAINT.gold, bald: true, gem: PAINT.red });
        // La coiffe rayée, bleue et or, et la haute couronne.
        for (let k = 0; k < 9; k++) { const y0 = 3.34 - k * 0.1, y1 = y0 - 0.1, w = q => 0.27 + 0.3 * smooth(3.3, 2.5, q); m.style(k % 2 ? GOLD : PAINT.blue, k % 2 ? MAT.gold : MAT.cloth).sheet((u, v) => { const a = mix(-2.05, 2.05, u), y = mix(y0, y1, v); return [sin(a) * w(y), y, cos(a) * 0.29 + 0.01]; }, 12, 1); }
        m.style(GOLD, MAT.gold).lathe(0, 0.02, [[0.28, 3.2], [0.3, 3.22], [0.3, 3.32], [0.27, 3.34]], 16).style(PAINT.red, MAT.plaster).lathe(0, 0.03, [[0.28, 3.32], [0.34, 3.62], [0.36, 3.7], [0.22, 3.7]], 16).style(LINEN, MAT.plaster).lathe(0, 0.03, [[0.24, 3.66], [0.27, 3.9], [0.2, 4.3], [0.1, 4.5], [0.12, 4.6], [0, 4.68]], 14);
        return m.style(GOLD, MAT.gold, 0, 0).rod([0.47, 1.35, -0.12], [0.5, 3.4, -0.45], 0.045, 6);
    }
    const slave = (o, load) => { const m = dress(P(Object.assign({ skin: lin('#b98560'), barefoot: true }, o))); if (load === 'bricks') { m.style(COL.wood, MAT.wood).box(0.38, 3.2, -0.62, 1.1, 3.28, 0.2, 0.02); [[0, 0], [0, 1], [1, 0], [1, 1], [0, 2]].forEach(q => m.style(BRICK.map(c => c * (0.85 + 0.12 * (q[0] + q[1]))), MAT.plaster).box(0.4 + q[0] * 0.35, 3.29 + q[1] * 0.2, -0.6, 0.72 + q[0] * 0.35, 3.47 + q[1] * 0.2, 0.18, 0.02)); } if (load === 'clay') m.style(lin('#b8935a'), MAT.wicker).lathe(0, -0.95, [[0, 1.62], [0.34, 1.64], [0.46, 2.05], [0.4, 2.05]], 12).style(SOIL.clay.map(c => c * 0.7), MAT.plaster).lathe(0, -0.95, [[0.41, 2], [0.2, 2.14], [0, 2.18]], 10); return m; };
    const PEOPLE = {
        aaron: () => { const m = dress(P({ robe: lin('#d9cdb4'), mantle: lin('#3f5f7d'), beard: 0.56, hair: lin('#e0dace'), headColor: lin('#efe7d4'), belt: lin('#8c4a34') })); return m.style(COL.wood, MAT.wood).tube([[0.6, 0, -0.3], [0.56, 2, -0.26], [0.54, 3.7, -0.24]], 0.055, 7); }, moshe: () => dress(F.moshe()),
        worker: () => slave({ robe: lin('#a98a5f'), beard: 0.3, headColor: lin('#cbb489'), arms: 'reach', reach: 1.75 }), workwoman: () => slave({ robe: lin('#8f6a58'), head: 'veil', headColor: lin('#cdb48c'), arms: 'reach', reach: 1.75, wide: 1.05 }), brickman: () => slave({ robe: lin('#9a7a52'), beard: 0.36, headColor: lin('#b98f5a'), arms: 'shoulder' }, 'bricks'), clayman: () => slave({ robe: lin('#b0946c'), beard: 0.26, headColor: lin('#8c6a45'), arms: 'hold' }, 'clay'), hauler: () => { const m = slave({ robe: lin('#937348'), beard: 0.3, headColor: lin('#d0b98e'), arms: 'hold' }); for (let k = 0; k < m.v.length; k += 14) { m.v[k + 2] -= 0.32 * m.v[k + 1]; m.v[k + 1] *= 0.95; } return m; },   // penché en avant, il tire de tout son poids
        overseer: () => egyptian({ arms: 'greet', belt: PAINT.red, staff: true, gem: PAINT.red }), guard: () => egyptian({ belt: PAINT.gold, spear: true, gem: PAINT.green }), egyptA: () => egyptian({ belt: PAINT.green }), egyptB: () => egyptian({ robe: lin('#e6dcc6'), belt: PAINT.red, gem: PAINT.gold }), servant: () => egyptian({ arms: 'hold', gem: PAINT.green }),
        egyptW: () => { const m = dress(F.girl({ robe: lin('#efe6d2'), hair: BLACK, skin: TAN, belt: lin('#2f9f98') })); return m.style(lin('#2f9f98'), MAT.plaster).lathe(0, 0, [[0.17, 2.72], [0.3, 2.64], [0.4, 2.52]], 16); },
        mage: () => egyptian({ robe: lin('#ece2cc'), mantle: lin('#c9963f'), hair: TAN, bald: true, staff: true, arms: 'greet', gem: lin('#7b2f8b') }), pharaoh
    };
    ['manA', 'manB', 'manC', 'womanA', 'womanB', 'kid', 'boy', 'girl'].forEach(id => { PEOPLE[id] = Y.PEOPLE[id]; });
    const EGYPTIANS = ['overseer', 'guard', 'egyptA', 'egyptB', 'egyptW', 'servant', 'mage', 'pharaoh'];

    // --- Les bêtes ----------------------------------------------------------------------------------------------------------------------------------------------------------------------
    // Une bête à quatre pattes, tournée vers -z. `o` : { hide, L (longueur), h (hauteur du dos), r (grosseur), head, snout, mane, ears, tail }.
    function beast(o) {
        const m = new M(), { L, h, r } = o, dark = o.hide.map(q => q * 0.72); m.style(o.hide, MAT.skin).tube([[0, h, L * 0.52], [0, h + r * 0.1, L * 0.42], [0, h, L * 0.1], [0, h + r * 0.05, -L * 0.25], [0, h + r * 0.25, -L * 0.46]], t => r * [0.3, 0.95, 0.88, 1.05, 0.7][Math.round(t * 4)], 12);
        const hy = h + o.neck, hz = -L * 0.5 - o.head * 0.9; m.tube([[0, h + r * 0.2, -L * 0.38], [0, hy, hz + o.head * 0.3]], r * 0.62, 9).ball(0, hy, hz, o.head, 12, 0.95).tube([[0, hy - o.head * 0.15, hz - o.head * 0.5], [0, hy - o.head * 0.3, hz - o.head * (0.8 + o.snout)]], t => o.head * (0.6 - 0.22 * t), 9);
        m.style([0.02, 0.014, 0.01], MAT.plain).ball(0, hy - o.head * 0.2, hz - o.head * (0.86 + o.snout), o.head * 0.2, 7); [-1, 1].forEach(s => m.ball(s * o.head * 0.42, hy + o.head * 0.25, hz - o.head * 0.78, o.head * 0.11, 6));
        m.style(dark, MAT.skin); [-1, 1].forEach(s => (o.ears === 'round' ? m.ball(s * o.head * 0.72, hy + o.head * 0.78, hz + o.head * 0.1, o.head * 0.3, 7) : m.tube([[s * o.head * 0.55, hy + o.head * 0.6, hz], [s * o.head * 0.72, hy + o.head * (o.ears === 'long' ? 2.1 : 1.35), hz + 0.05]], t => o.head * 0.26 * (1 - 0.85 * t), 6)));
        if (o.mane) { m.style(o.mane, MAT.straw); for (let k = 0; k < 15; k++) { const a = k / 15 * TAU; m.ball(cos(a) * o.head * 1.02, hy + sin(a) * o.head * 1.05 - 0.05, hz + o.head * 0.55, o.head * 0.52, 6); } m.ball(0, hy - o.head * 0.9, hz + o.head * 1.1, o.head * 0.9, 8); }
        if (o.spots) { m.style(o.spots, MAT.plain); for (let k = 0; k < 34; k++) { const a = mix(-0.2, PI + 0.2, rnd(k)), q = mix(-0.32, 0.4, rnd(k + 40)); m.ball(cos(a) * r * 0.9, h + sin(a) * r * 0.9, q * L, r * 0.13, 5); } }
        [[-1, -0.36, 1], [1, -0.36, -1], [-1, 0.38, -1], [1, 0.38, 1]].forEach(q => m.style(o.hide.map(c => c * 0.9), MAT.skin, q[2] * 0.9, h).tube([[q[0] * r * 0.62, h, q[1] * L], [q[0] * r * 0.66, h * 0.5, q[1] * L + 0.06], [q[0] * r * 0.66, 0.1, q[1] * L], [q[0] * r * 0.66, 0.06, q[1] * L - 0.18]], t => r * (0.42 - 0.2 * t), 7));
        return m.style(o.hide, MAT.skin, 0.4, h).tube(o.tail, t => r * 0.16 * (1 - 0.3 * t), 6).style(o.mane || dark, MAT.straw).ball(...o.tail[o.tail.length - 1], r * 0.22, 6);
    }
    const ANIMALS = {
        lion: () => beast({ hide: lin('#c99a52'), L: 3.2, h: 1.75, r: 0.62, head: 0.46, neck: 0.75, snout: 0.35, ears: 'round', mane: lin('#7a4520'), tail: [[0, 1.9, 1.6], [0, 1.5, 2.4], [0, 0.9, 2.7], [0, 1.1, 3.1]] }),
        leopard: () => beast({ hide: lin('#d9ab5a'), L: 3, h: 1.5, r: 0.48, head: 0.36, neck: 0.4, snout: 0.35, ears: 'round', spots: lin('#2b1a10'), tail: [[0, 1.6, 1.5], [0, 1.2, 2.3], [0, 0.9, 2.9], [0, 1.4, 3.4]] }),
        wolf: () => beast({ hide: lin('#7d766c'), L: 2.5, h: 1.45, r: 0.42, head: 0.33, neck: 0.5, snout: 0.8, ears: 'point', tail: [[0, 1.5, 1.25], [0, 1.2, 1.8], [0, 0.8, 2.2]] }),
        bear: () => beast({ hide: lin('#5d3f2a'), L: 3.3, h: 2, r: 0.95, head: 0.58, neck: 0.3, snout: 0.55, ears: 'round', tail: [[0, 2.1, 1.7], [0, 2, 1.95]] }),
        donkey: () => beast({ hide: lin('#9a8d7c'), L: 2.9, h: 1.95, r: 0.52, head: 0.38, neck: 1.05, snout: 0.9, ears: 'long', tail: [[0, 2, 1.5], [0, 1.6, 1.8], [0, 0.9, 1.85]] }),
        snake: () => { const m = new M(), p = []; for (let k = 0; k <= 22; k++) p.push([0.55 * sin(k * 0.62), 0.16 + (k < 4 ? (4 - k) * 0.28 : 0), k * 0.24 - 1.2]); return m.style(lin('#6f7a34'), MAT.fruit).tube(p, t => 0.17 * (1 - 0.75 * t) * (t < 0.06 ? 1.25 : 1), 7).style([0.02, 0.014, 0.01], MAT.plain).ball(-0.1, 1.36, -1.3, 0.04, 5).ball(0.1, 1.36, -1.3, 0.04, 5); },
        bull: KF.bull, lamb: KF.lamb, ram: KF.ram, goat: KF.goat
    };
    // Une grenouille, légère : il y en a des centaines. `s` : sa taille.
    function frog(m, x, z, yaw, s, tone) {
        return put(m, q => {
            const c = lin('#5f8f34').map(v => v * tone), blob = (a, b, d, r, f, sg) => q.lathe(a, d, [[0, b - r * f], [r * 0.8, b - r * f * 0.6], [r, b], [r * 0.75, b + r * f * 0.65], [0, b + r * f]], sg);
            q.style(c, MAT.fruit); blob(0, 0.4, 0.12, 0.5, 0.66, 8); blob(0, 0.55, -0.38, 0.36, 0.7, 7); q.style(c.map(v => v * 0.8), MAT.fruit); [-1, 1].forEach(e => { q.tube([[e * 0.36, 0.4, 0.3], [e * 0.72, 0.42, 0.05], [e * 0.66, 0.06, 0.42], [e * 0.8, 0.05, 0.05]], 0.12, 4).tube([[e * 0.26, 0.4, -0.35], [e * 0.44, 0.05, -0.55]], 0.09, 4); });
            q.style(lin('#e6c840'), MAT.fruit); [-1, 1].forEach(e => blob(e * 0.2, 0.86, -0.42, 0.13, 1, 5)); q.style([0.01, 0.01, 0.01], MAT.plain); [-1, 1].forEach(e => blob(e * 0.24, 0.88, -0.51, 0.065, 1, 4));
        }, [x, 0, z], { yaw, size: s });
    }
    // Une bête couchée sur le flanc.
    const lying = id => put(new M(), s => { const b = ANIMALS[id](); s.v = b.v.slice(); s.i = b.i; s.n = b.n; for (let k = 0; k < s.v.length; k += 14) s.v[k + 10] = s.v[k + 11] = 0; }, [0, 0.55, 0], { roll: PI / 2 });
    const THINGS = {
        frogs: () => { const m = new M(); for (let k = 0; k < 5; k++) { const a = k * 2.4, r = 0.4 + k * 0.75; frog(m, cos(a) * r, sin(a) * r, rnd(k) * TAU, 0.8 + 0.6 * rnd(k + 2), 0.8 + 0.4 * rnd(k + 5)); } return m; },
        bigFrog: () => { const m = new M(); frog(m, 0, 0, 0, 5, 1); return m; },
        // Un nuage de sauterelles : dans un cube de 1 ; l'écran l'agrandit et le fait passer.
        locusts: () => { const m = new M(); for (let k = 0; k < 520; k++) { const x = (rnd(k) - 0.5) * 46, y = 0.6 + rnd(k + 600) * rnd(k + 900) * 17, z = (rnd(k + 1300) - 0.5) * 46, a = rnd(k + 77) * 0.9 - 0.45, s = 0.3 + 0.22 * rnd(k + 5), c = cos(a) * s, d = sin(a) * s; m.style(lin(k % 3 ? '#a8913c' : '#6f6a2a'), MAT.fruit); const f = m.n; [[-c, 0.02, -d], [-c * 0.3, 0.3 * s, -d * 0.3], [c, 0.24 * s, d], [c * 0.8, -0.05 * s, d * 0.8]].forEach(p => m.vertex([x + p[0], y + p[1], z + p[2]], [0, 0.6, 0.8], 0, 0)); m.quad(f, f + 1, f + 2, f + 3); m.style(lin('#d9cf9a'), MAT.fruit); const g = m.n; [[0, 0.12, 0], [-c * 1.1 - d * 0.9, 1 * s, -d * 1.1 + c * 0.9], [-c * 0.4, 0.14, -d * 0.4]].forEach(p => m.vertex([x + p[0], y + p[1], z + p[2]], [0, 1, 0], 0, 0)); [[0, 0.12, 0], [-c * 1.1 + d * 0.9, 1 * s, -d * 1.1 - c * 0.9], [-c * 0.4, 0.14, -d * 0.4]].forEach(p => m.vertex([x + p[0], y + p[1], z + p[2]], [0, 1, 0], 0, 0)); m.i.push(g, g + 1, g + 2, g + 3, g + 4, g + 5); } return m; },
        straw: () => { const m = new M(); m.style(lin('#d9b34e'), MAT.straw); for (let k = 0; k < 34; k++) { const a = k * 2.4, r = 0.5 * Math.sqrt(k / 34); m.tube([[cos(a) * r * 1.5, 0.05, sin(a) * r * 1.5], [cos(a) * r * 0.7, 0.85, sin(a) * r * 0.7], [cos(a) * r * 1.7, 1.75 + 0.2 * rnd(k), sin(a) * r * 1.7]], 0.05, 4); } return m.style(lin('#8a5a30'), MAT.cloth).lathe(0, 0, [[0.42, 0.75], [0.48, 0.82], [0.48, 0.92], [0.42, 0.98]], 12); },
        stones: () => { const m = new M(); m.style([0.92, 0.96, 1], MAT.fruit); for (let k = 0; k < 130; k++) { const a = rnd(k) * TAU, r = 24 * Math.sqrt(rnd(k + 300)), s = 0.12 + 0.22 * rnd(k + 700); m.lathe(cos(a) * r, sin(a) * r, [[0, 0], [s * 0.8, s * 0.2], [s, s * 0.7], [s * 0.6, s * 1.25], [0, s * 1.45]], 6); } return m; },
        flask: () => { const m = new M(); return m.style(lin('#b06a40'), MAT.plaster).lathe(0, 0, [[0, 0], [0.5, 0.2], [0.62, 0.7], [0.3, 1.2], [0.26, 1.5], [0.42, 1.65]], 12); },
        flax: () => field(E.FLAX, 'flax'), flaxDown: () => field(E.FLAX, 'flax', true), barley: () => field(E.BARLEY, 'barley'), barleyDown: () => field(E.BARLEY, 'barley', true), wheat: () => field(E.WHEAT, 'wheat'), wheatDown: () => field(E.WHEAT, 'wheat', true), tree: () => tree(false), treeBare: () => tree(true), mark: () => mark(1.85, 5.8, 2), markHome: () => mark(E.HOME.door - 0.25, 6.1, 3)
    };

    // --- La lumière ----------------------------------------------------------------------------------------------------------------------------------------------------------------------
    // Le jour : le soleil du sud, chaud. La grêle, les sauterelles, les ténèbres, la nuit et l'aube la changent ; l'écran passe de l'une à l'autre en douceur.
    const SKIES = {
        day: { sunC: [5.2, 4, 2.6], zen: [0.05, 0.27, 0.86], hor: [0.6, 0.74, 0.9], gnd: [0.46, 0.35, 0.21], exp: 0.58, fog: 0.0007, night: 0, storm: 0 },
        red: { sunC: [4.8, 3.1, 1.9], zen: [0.13, 0.22, 0.5], hor: [0.8, 0.52, 0.42], gnd: [0.44, 0.27, 0.18], exp: 0.58, fog: 0.0009, night: 0, storm: 0.15 },
        dust: { sunC: [3.6, 2.7, 1.7], zen: [0.24, 0.26, 0.34], hor: [0.62, 0.5, 0.34], gnd: [0.36, 0.27, 0.16], exp: 0.62, fog: 0.0042, night: 0, storm: 0.35 },
        hail: { sunC: [0.8, 0.85, 1], zen: [0.045, 0.06, 0.1], hor: [0.2, 0.23, 0.29], gnd: [0.12, 0.12, 0.12], exp: 0.95, fog: 0.0035, night: 0, storm: 1 },
        swarm: { sunC: [1.5, 1.05, 0.5], zen: [0.12, 0.1, 0.06], hor: [0.34, 0.26, 0.13], gnd: [0.18, 0.13, 0.07], exp: 0.8, fog: 0.006, night: 0, storm: 0.8 },
        dark: { sunC: [0.02, 0.02, 0.025], zen: [0.0004, 0.0004, 0.0006], hor: [0.0004, 0.0004, 0.0006], gnd: [0.004, 0.004, 0.004], exp: 1.15, fog: 0.085, night: 0, storm: 0 },
        dusk: { sunC: [2.6, 1.4, 0.7], zen: [0.07, 0.11, 0.3], hor: [0.72, 0.4, 0.24], gnd: [0.2, 0.14, 0.1], exp: 0.78, fog: 0.0009, night: 0.15, storm: 0 },
        night: { sunC: [0.42, 0.52, 0.8], zen: [0.006, 0.011, 0.032], hor: [0.02, 0.032, 0.07], gnd: [0.018, 0.022, 0.035], exp: 1.35, fog: 0.0012, night: 1, storm: 0 },
        dawn: { sunC: [4.6, 3, 1.7], zen: [0.14, 0.27, 0.6], hor: [1, 0.66, 0.44], gnd: [0.38, 0.27, 0.17], exp: 0.6, fog: 0.0008, night: 0, storm: 0 }
    };
    const SUN = V.norm([-0.5, 0.82, 0.55]), copy = s => Object.assign({}, s, { sunC: s.sunC.slice(), zen: s.zen.slice(), hor: s.hor.slice(), gnd: s.gnd.slice() });
    function toward(now, to, k) { Object.keys(to).forEach(q => { if (Array.isArray(to[q])) now[q] = V.mix(now[q], to[q], k); else now[q] = q === 'fog' ? Math.exp(mix(Math.log(now[q]), Math.log(to[q]), k)) : mix(now[q], to[q], k); }); return now; }

    // --- Les bouffées --------------------------------------------------------------------------------------------------------------------------------------------------------------------
    // `s` : { me : [x, y, z], beam : [x, z] (la colonne de lumière qui montre où aller), candles, lice, hail, soot, splash (0 à 1), lamps : [[x, y, z, éclat]] }.
    function puffs(t, s) {
        const out = [], me = s.me;
        if (s.beam) { const y = E.ground(s.beam[0], s.beam[1]), d = hypot(s.beam[0] - me[0], s.beam[1] - me[2]), w = 1 + smooth(20, 160, d) * 2.2, a = smooth(3, 12, d); for (let k = 0; k < 9; k++) out.push([s.beam[0], y + 1 + k * 3.2 * w, s.beam[1], 2.3 * w, 1.5, 1.05, 0.36, (0.36 - 0.03 * k) * (0.35 + 0.65 * a) * (s.dim || 1) * (0.9 + 0.1 * sin(t * 3 - k)), 3, 0]); }
        (s.candles || []).forEach((p, n) => { const z = p[3]; out.push([p[0], p[1] + z, p[2], z, 1, 1, 1, 1, 1.3, n * 0.31], [p[0], p[1] + z, p[2], z * 3, 1.4, 0.72, 0.24, 0.36, 3, 0]); });
        (s.lamps || []).forEach(p => out.push([p[0], p[1], p[2], 1.1, 1.9, 1.1, 0.4, 0.85 * p[3], 3, 0], [p[0], p[1], p[2], p[4] || 4.5, 1.5, 0.8, 0.3, 0.3 * p[3], 3, 0]));
        // La poussière devient vermine : des points noirs qui sautent, partout autour.
        if (s.lice > 0.02) for (let k = 0; k < 330; k++) { const a = rnd(k) * TAU + 0.2 * sin(t * 0.7 + k), r = 1.2 + 21 * Math.sqrt(rnd(k + 500)), q = (t * (0.5 + rnd(k + 3)) + rnd(k + 9)) % 1, x = me[0] + cos(a) * r + sin(t * 3 + k) * 0.4, z = me[2] + sin(a) * r + cos(t * 2.6 + k * 2) * 0.4; out.push([x, E.heightAt(x, z) > 50 ? -9 : 0.1 + 3.2 * sin(q * PI) * rnd(k + 70), z, 0.075 + 0.05 * rnd(k + 20), 0.035, 0.025, 0.018, 0.95 * s.lice * (1 - E.spared(x, z)), 4, k * 0.137]); }
        if (s.lice > 0.02) for (let k = 0; k < 12; k++) { const a = k * 2.4 + t * 0.1, r = 6 + (k * 5) % 15; out.push([me[0] + cos(a) * r, 1.4, me[2] + sin(a) * r, 4, 0.62, 0.48, 0.3, 0.16 * s.lice, 0, k * 0.3]); }
        // La grêle, et le feu qui brûle dedans (Chemot 9:24).
        if (s.hail > 0.02) for (let k = 0; k < 230; k++) { const n = t * (1.5 + 0.5 * rnd(k)) + rnd(k + 40), turn = Math.floor(n), q = n - turn, a = rnd(k + turn * 7) * TAU, r = 1.5 + 27 * Math.sqrt(rnd(k * 3 + turn * 5)), x = me[0] + cos(a) * r, z = me[2] + sin(a) * r, y = 24 * (1 - q), f = k % 7 === 0, w = s.hail * (1 - E.spared(x, z)); if (w < 0.03 || (s.eye && hypot(x - s.eye[0], z - s.eye[2]) < 7)) continue; if (f) out.push([x, y + 0.8, z, 1.3, 3, 2, 1.2, 0.95 * w, 1, k * 0.21], [x, y, z, 2.6, 1.6, 0.6, 0.15, 0.35 * w, 3, 0]); else out.push([x, y, z, 0.17 + 0.17 * rnd(k + 90), 1.5, 1.7, 2, 0.95 * w, 3, 0]); }
        if (s.soot > 0.02) for (let k = 0; k < 40; k++) { const q = (t * 0.12 + k / 40) % 1, a = k * 2.4 + q; out.push([s.sootAt[0] + cos(a) * (1 + q * 26), 3.5 + 12 * sin(q * 2.2), s.sootAt[1] + sin(a) * (1 + q * 26), 1.4 + 4 * q, 0.13, 0.11, 0.1, 0.4 * s.soot * sin(q * PI), 0, k * 0.17]); }
        // L'eau jaillit là où le bâton l'a frappée.
        if (s.splash > 0.02) for (let k = 0; k < 26; k++) { const q = (t * 1.1 + k / 26) % 1, a = k * 2.4; out.push([s.splashAt[0] + cos(a) * q * 4, E.NILE.water + 7 * q * (1 - q) * (0.6 + rnd(k)), s.splashAt[1] + sin(a) * q * 4, 0.5 + 0.6 * q, 0.6, 0.03, 0.025, 0.6 * s.splash * (1 - q), 0, k * 0.2]); }
        return out;
    }
    const lands = []; for (let a = 0; a < 6; a++) for (let b = 0; b < 4; b++) lands.push(() => land(a, b));
    root.EgyptGameScene = { shaders, LANDS: lands.concat([far, nile]), PLACES, PEOPLE, EGYPTIANS, ANIMALS, THINGS, WINDOWS, lying, SKIES, SUN, copy, toward, puffs, soilAt };
}(self));
