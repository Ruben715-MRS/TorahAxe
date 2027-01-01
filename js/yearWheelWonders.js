// =========================================================================
// === TORAHAXE — « LA ROUE DE L'ANNÉE » : LES GRANDES PIÈCES (la couronne, le chofar, le Sinaï, la pluie) ===
// =========================================================================
// Chargé avant js/yearWheelScene.js, qui pose ces formes et range leurs matières (MAT) dans son programme (GLSL ci-dessous).
//  - `crown` : une couronne de Séfer Torah, en argent : un bandeau, huit bandes ciselées qui se bombent et se rejoignent, des clochettes d'or, et une petite couronne d'or au sommet.
//  - `shofar` : une corne de bélier, rugueuse et striée du côté du pavillon, polie du côté de l'embouchure ; on voit l'intérieur.
//  - `mount` : le mont Sinaï (son relief est dans js/yearWheelCore.js) ; `sinai` : la nuée, la fumée, le feu, les éclairs (Chemot 19:16-18), comme dans « Le don de la Torah ».
//  - `blaze` : les flammes, la fumée et les étincelles du Beth Hamikdach, le 9 Av ; `scorch` : la suie et les braises sur ses murs. Les flammes dorment quand uChar descend à 0.
//  - `drops` : la pluie ; c'est la carte graphique qui la fait tomber.
//  - `flakes` : la neige de Tévet, sur le même principe.
(function (root) {
    'use strict';
    const M = root.Gl3d.Mesh, V = root.Gl3d.V, C = root.YearWheelCore, lin = root.AliyaGameScene.lin;
    const { sin, cos, PI, max, min, abs } = Math, TAU = PI * 2, smooth = C.smooth, mix = (a, b, k) => a + (b - a) * k;
    const MAT = { mount: 41, rain: 42, chased: 43, horn: 44, scorched: 47, seared: 48, brick: 53, snow: 54, photo: 55 }, GOLD = 1, FRUIT = 12, GEM = 36, WOOD = 6;
    const SILVER = [0.93, 0.93, 0.95], GILT = [0.95, 0.68, 0.27], TURQUOISE = [0.03, 0.5, 0.52], RUBY = [0.3, 0.012, 0.03];
    const near01 = n => { const s = sin(n * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };

    // --- Les programmes : ce que js/yearWheelScene.js ajoute aux siens ---------------------------------------------------------------------------------------------------
    // La pluie : chaque goutte est un trait fin tourné vers la caméra. uPlace : le centre et la hauteur d'où elle tombe ; uGait : [part des gouttes, 0, 0, demi-largeur].
    // Le monde est pavé de gouttes : quand le personnage avance, elles restent où elles sont.
    const rainVs = `
 if(vMat==42){float L=uGait.w*2.,H=uPlace.w,k=aAnim.y;vec2 q=mod(aPos.xz*L-uPlace.xz+uGait.w,vec2(L))-uGait.w+uPlace.xz;
  float y=mod(k*H*7.-uTime*(26.+9.*fract(k*13.)),H),d=length(vec3(q.x,y+uPlace.y,q.y)-uEye);float wide=max(.007,d*.00085)*aUv.x;
  p=vec3(q.x,uPlace.y+y+aPos.y,q.y)+uRight*wide+vec3(.05,0.,.02)*aPos.y;vAppear=aAnim.x<uGait.x&&d>4.5?1.:0.;if(vAppear<=0.)p=vec3(0.,-900.,0.);
  vUv=aUv;vNor=vec3(0.,1.,0.);vWorld=p;gl_Position=uVP*vec4(p,1.);return;}
 if(vMat==54){
  // La neige : le même pavage, mais chaque flocon est un petit rond tourné vers la caméra, qui descend lentement en se balançant.
  float L=uGait.w*2.,H=uPlace.w,k=aAnim.y,s=fract(k*37.);vec2 q=aPos.xz*L+vec2(sin(uTime*(.5+.5*s)+k*40.),cos(uTime*(.4+.4*k)+s*40.))*(.5+.7*s)+vec2(uTime*.7,uTime*.25);
  q=mod(q-uPlace.xz+uGait.w,vec2(L))-uGait.w+uPlace.xz;p=vec3(q.x,uPlace.y+mod(k*H*7.-uTime*(2.4+1.9*s),H),q.y);float d=length(p-uEye),r=max(min((.05+.055*s)*aPos.y,d*.0062),d*.0011);
  p+=uRight*aUv.x*r+normalize(cross(uRight,p-uEye))*aUv.y*r;vAppear=aAnim.x<uGait.x&&d>3.5?1.:0.;if(vAppear<=0.)p=vec3(0.,-900.,0.);
  vUv=aUv;vNor=vec3(0.,1.,0.);vWorld=p;gl_Position=uVP*vec4(p,1.);return;}`;
    const top = `
uniform float uBurn;uniform float uChar;
// Le feu qui court dans les fentes de la roche.
float veins(vec3 p){vec3 q=p*vec3(.13,.085,.13)+vec3(0.,-uTime*.03,0.);q+=1.1*vec3(noise(q*1.7),noise(q*1.7+7.),noise(q*1.7+13.))+.35*vec3(noise(q*6.),noise(q*6.+7.),noise(q*6.+13.));
 float a=abs(noise(q)-.5),b=abs(noise(q*2.3+4.)-.5);return pow(1.-min(1.,a*8.5),7.)*1.+pow(1.-min(1.,b*9.),7.)*.4;}
// Des rinceaux : une volute par case, une sur deux à l'envers.
float scrolls(vec2 q){vec2 c=floor(q),f=fract(q)-.5;float s=mod(c.x+c.y,2.)*2.-1.;f.x*=s;float r=length(f),a=atan(f.y,f.x);
 float curl=abs(fract((a/6.2832)+r*2.6)-.5)*2.;float leaf=abs(sin(a*3.+r*9.))*smoothstep(.36,.62,r);return max(smoothstep(.35,.8,curl)*smoothstep(.56,.42,r),leaf*.9);}
`;
    const matter = `
 else if(vMat==53){
  // La brique : des rangs décalés, chaque brique sa teinte, et le mortier clair que l'on ne voit que de près.
  vec2 t=normalize(vec2(-vNor.z,vNor.x)+vec2(1e-4,0.)),q=vec2(dot(P.xz,t)/.92,P.y/.34);q.x+=.5*mod(floor(q.y),2.);vec2 c=floor(q),f=fract(q),e=min(f,1.-f)*vec2(.92,.34);
  float far=smoothstep(130.,35.,dist),own=hash(vec3(c,3.)),joint=smoothstep(.012,.04,min(e.x,e.y)),g=fbm(P*.35);
  base*=(.8+.35*g)*mix(1.,.62+.72*own,far);base=mix(mix(base,vec3(.42,.37,.32),.55*far),base,mix(1.,joint,far));N=bump(N,P,joint*.03*near);rough=.9;}
 else if(vMat==41){
  vec3 L=P;float a=fbm(L*.11),b=fbm(L*.4+3.),c=noise(L*2.2),band=noise(vec3(L.x*.05,L.y*.62+a*3.,L.z*.05));
  base=mix(vec3(.25,.15,.11),vec3(.56,.4,.28),a*.9+.4*(band-.3))*(.5+.8*b)*(.82+.36*c);
  float cool=1.-clamp(uBurn,0.,1.),g=smoothstep(mix(26.,92.,cool),4.,L.y)*smoothstep(mix(.5,.16,cool),mix(.8,.5,cool),vNor.y)*smoothstep(mix(.4,.26,cool),mix(.6,.46,cool),b+.12*c);base*=1.+.5*cool;base=mix(base,vec3(.2,.31,.08)*(.55+.8*c),g*mix(.3,.92,cool));
  N=bump(N,P,(b*1.5+c*.22*near+band*.5));rough=.95;
  float v=veins(L)*smoothstep(.28,.58,fbm(L*.07+vec3(5.,-uTime*.015,2.)))*(.55+.7*b),up=mix(.1,1.,smoothstep(10.,58.,L.y));
  fires=mix(vec3(1.,.13,.015),vec3(1.,.55,.16),v*v)*v*uBurn*up*2.6*(.75+.35*noise(vec3(L.xz*.2,uTime*.9)))+vec3(1.,.42,.12)*uBurn*uBurn*smoothstep(38.,66.,L.y)*1.5*(.55+.7*noise(L*.3-vec3(0.,uTime*1.2,0.)));}
 else if(vMat==43){
  // Le métal ciselé : le relief brille, le creux garde une patine sombre.
  float h=scrolls(vUv),g=noise(P*9.);metal=1.;rough=mix(.5,.2,h);base*=mix(.16+.12*g,.95,h);N=bump(N,P,(h*.1+g*.012)*smoothstep(150.,14.,dist));}
 else if(vMat==44){
  // La corne. vUv.x : le tour ; vUv.y : de l'embouchure (0) au pavillon (1) ; au-delà de 1 : l'intérieur.
  float t=vUv.y,w=noise(vec3(cos(vUv.x*6.2832)*1.4,sin(vUv.x*6.2832)*1.4,t*2.5)),g=noise(P*vec3(3.)),fib=noise(vec3(cos(vUv.x*6.2832)*11.,sin(vUv.x*6.2832)*11.,t*5.));
  if(t>1.){base=mix(vec3(.3,.2,.12),vec3(.62,.46,.3),fib)*mix(1.,.22,clamp((t-1.)*1.5,0.,1.));N=bump(N,P,fib*.12*near);}
  else{
   float raw=smoothstep(.40,.52,t+(w-.5)*.16);float ring=noise(vec3(t*85.+w*3.,w*2.,2.))*.65+noise(vec3(t*190.,w*6.,7.))*.35;
   vec3 smoothHorn=mix(vec3(.62,.41,.17),vec3(.86,.72,.46),fib);smoothHorn=mix(smoothHorn,vec3(.035,.024,.018),smoothstep(.52,.66,w+.22*fib-.1*t));
   vec3 rawHorn=mix(vec3(.09,.066,.05),vec3(.44,.34,.25),ring)*(.7+.6*g);
   base=mix(smoothHorn,rawHorn,raw);rough=mix(.16,.9,raw);thin=.12*(1.-raw);N=bump(N,P,(ring*.2*raw+fib*.03)*near);}}
`;

    // Le marbre (47) et l'or (48) du Beth Hamikdach en feu. La suie monte de la grande entrée et descend du toit ; des braises courent à son bord ; la lueur des flammes bat sur les murs.
    const glNum = n => (Math.round(n * 1000) / 1000).toFixed(3), AV = C.MONTHS.findIndex(m => m.id === 'Av'), T0 = C.TEMPLE;
    const doorAt = C.templeAt(-94, 144, T0.from[2]), doorW = C.toWorld(AV, doorAt[0], 0), out1 = C.toWorld(AV, 1, 0);
    const scorch = `
 if((vMat==47||vMat==48)&&uChar>0.){
  vec2 q=P.xz-vec2(${glNum(doorW[0])},${glNum(doorW[1])});vec2 e=vec2(${glNum(out1[0])},${glNum(out1[1])});float side=abs(q.x*e.y-q.y*e.x),h=P.y-${glNum(doorAt[1])};
  float a=fbm(vec3(P.x*.2,P.y*.055,P.z*.2)),b=noise(P*.9);
  float ahead=smoothstep(9.,4.,dot(q,e));
  float mouth=ahead*smoothstep(11.,3.,side)*smoothstep(8.,20.,h)*smoothstep(52.,24.,h),back=smoothstep(12.,14.,dot(q,e)),roof=max(smoothstep(24.,52.,h),back*smoothstep(8.,24.,h)*step(h,24.6)*.85);
  float soot=smoothstep(.46,.84,a*.85+b*.16+.46*mouth+.42*roof)*uChar;
  base=mix(base,vec3(.022,.017,.014),soot*.93);metal*=1.-soot*.85;rough=mix(rough,.9,soot);
  float live=smoothstep(.15,.6,soot)*smoothstep(1.,.75,soot),beat=.6+.55*noise(vec3(P.xz*.12,P.y*.12-uTime*1.6));
  fires+=vec3(1.,.27,.035)*(live*veins(P*2.2)*1.5+veins(P*1.7+4.)*soot*soot*1.1)*uChar*(.7+.5*b)
   +vec3(1.,.36,.08)*uChar*beat*(.5*ahead*smoothstep(13.,4.,side)*smoothstep(26.,4.,h)+.22*roof)*(1.-.75*soot);}
`;

    // --- Des outils ----------------------------------------------------------------------------------------------------------------------------------------------------------
    // Une courbe douce qui passe par tous les points ; `t` de 0 à 1.
    function through(pts, t) {
        const n = pts.length - 1, x = min(n - 1e-6, max(0, t * n)), k = Math.floor(x), f = x - k, p = j => pts[max(0, min(n, j))], a = p(k - 1), b = p(k), c = p(k + 1), d = p(k + 2);
        return b.map((q, i) => 0.5 * (2 * q + (c[i] - a[i]) * f + (2 * a[i] - 5 * q + 4 * c[i] - d[i]) * f * f + (3 * q - a[i] - 3 * c[i] + d[i]) * f * f * f));
    }
    // Un cabochon ovale couché sur une surface : centre, vers le dehors `n`, vers le haut `b`, demi-axes, épaisseur.
    function cabochon(m, c, n, b, rx, ry, deep, seg) {
        const t = V.cross(b, n); return m.sheet((u, v) => { const a = u * TAU, q = v * PI / 2, k = cos(q); return [0, 1, 2].map(i => c[i] + t[i] * cos(a) * rx * k + b[i] * sin(a) * ry * k + n[i] * sin(q) * deep); }, seg || 10, rx > 0.6 ? 7 : 3);
    }

    // --- La couronne --------------------------------------------------------------------------------------------------------------------------------------------------------------
    // Des bandes qui montent en se bombant. `shape` : [[rayon, hauteur], …] ; `wide(v)` : la demi-largeur ; `o` : { n, metal, edge, gems }.
    function straps(m, shape, wide, o) {
        const at = (a, v, out) => { const p = through(shape, v), e = 0.01, p0 = through(shape, max(0, v - e)), p1 = through(shape, min(1, v + e)), d = V.norm([p1[0] - p0[0], p1[1] - p0[1], 0]), r = p[0] + d[1] * out; return { c: [sin(a) * r, p[1] - d[0] * out, cos(a) * r], n: [sin(a) * d[1], -d[0], cos(a) * d[1]], b: [sin(a) * d[0], d[1], cos(a) * d[0]] }; };
        const long = shape.slice(1).reduce((s, p, k) => s + Math.hypot(p[0] - shape[k][0], p[1] - shape[k][1]), 0);
        for (let k = 0; k < o.n; k++) {
            const a = k / o.n * TAU, side = (u, v) => a + u * wide(v) / through(shape, v)[0];
            m.style(o.metal, MAT.chased).sheet((u, v) => { const q = u * 2 - 1; return at(side(q, v), v, 0.1 * o.edge * 8 * (1 - q * q)).c; }, 4, 14, (u, v) => [(u * 2 - 1) * wide(v) * o.fine, v * long * o.fine]);
            // Un ourlet poli, festonné comme une feuille.
            m.style(o.metal, GOLD); [-1, 1].forEach(s => { const line = []; for (let j = 0; j <= 16; j++) line.push(at(side(s, j / 16), j / 16, 0).c); m.tube(line, o.edge, 5); });
            o.gems.forEach(g => { const p = at(a, g[0], 0.8 * o.edge); m.style(o.metal, GOLD); cabochon(m, p.c, p.n, p.b, g[1] * 1.28, g[2] * 1.28, g[1] * 0.3, 12); m.style(g[3], g[3] === SILVER ? GOLD : GEM); cabochon(m, V.add(p.c, V.mul(p.n, g[1] * 0.12)), p.n, p.b, g[1], g[2], g[1] * 0.55, g[1] > 0.6 ? 26 : 12); });
        }
        return at;
    }
    const bell = (m, x, y, z, s) => m.style(GILT, GOLD).rod([x, y, z], [x, y - 0.34 * s, z], 0.05 * s, 5).lathe(x, z, [[0, y - 0.3 * s], [0.16 * s, y - 0.34 * s], [0.25 * s, y - 0.5 * s], [0.29 * s, y - 0.82 * s], [0.46 * s, y - 1.06 * s], [0.42 * s, y - 1.08 * s], [0.24 * s, y - 0.8 * s]], 12).ball(x, y - 1.08 * s, z, 0.1 * s, 6);
    // Une couronne de rayon 3,8 s et haute de 8,3 s, posée en 0.
    function crown(m, s) {
        const k = (...l) => l.map(p => p.map(q => q * s));
        // Le bandeau : lisse, entre deux moulures, avec un rang de pierres, puis une collerette de feuilles.
        m.style(SILVER, GOLD).lathe(0, 0, k([2.3, 1.2], [2.3, 0], [2.62, 0], [2.7, 0.1], [2.62, 0.22], [2.5, 0.28], [2.5, 0.98], [2.62, 1.04], [2.7, 1.14], [2.62, 1.26], [2.3, 1.3]), 36);
        m.style(GILT, GOLD).lathe(0, 0, k([2.5, 0.36], [2.56, 0.4], [2.5, 0.44]), 36).lathe(0, 0, k([2.5, 0.82], [2.56, 0.86], [2.5, 0.9]), 36);
        for (let q = 0; q < 16; q++) { const a = q / 16 * TAU, n = [sin(a), 0, cos(a)]; m.style(q % 2 ? TURQUOISE : RUBY, GEM); cabochon(m, V.mul(n, 2.49 * s), n, [0, 1, 0], 0.15 * s, 0.12 * s, 0.1 * s, 8); }
        for (let q = 0; q < 16; q++) {
            const a = (q + 0.5) / 16 * TAU, w = v => 0.5 * sin(PI * min(1, 0.22 + v * 0.8)) * (1 + 0.16 * sin(v * 15));
            m.style(SILVER, MAT.chased).sheet((u, v) => { const r = (2.52 + 0.55 * v * v + 0.12 * (1 - Math.pow(u * 2 - 1, 2))) * s, b = a + (u * 2 - 1) * w(v) / 2.6; return [sin(b) * r, (1.2 + 1.05 * v) * s, cos(b) * r]; }, 4, 5, (u, v) => [(u - 0.5) * 2.2, v * 2.2]);
            m.style(GILT, GOLD).ball(sin(a) * 3.1 * s, 2.28 * s, cos(a) * 3.1 * s, 0.09 * s, 5);
        }
        // Les huit bandes, bombées, avec un médaillon poli et des pierres.
        const body = k([2.45, 1.25], [3.1, 2], [3.72, 3], [3.7, 4], [2.95, 4.95], [1.75, 5.5], [1.1, 5.68]);
        const at = straps(m, body, v => (0.4 + 0.5 * Math.pow(sin(PI * min(1, v * 1.02)), 1.4) - 0.1 * smooth(0.8, 1, v)) * s * (1 + 0.05 * sin(v * 40)), { n: 8, metal: SILVER, edge: 0.075 * s, fine: 1.7 / s, gems: [[0.46, 0.36 * s, 0.52 * s, SILVER], [0.2, 0.15 * s, 0.2 * s, RUBY], [0.7, 0.17 * s, 0.17 * s, TURQUOISE], [0.84, 0.1 * s, 0.1 * s, RUBY]] });
        for (let q = 0; q < 8; q++) {
            // Entre deux bandes : une guirlande, une fleur, et sa clochette.
            const a = (q + 0.5) / 8 * TAU, line = []; for (let j = 0; j <= 8; j++) { const b = a + (j / 8 - 0.5) * 0.36; line.push(at(b, 0.5 - 0.035 * sin(j / 8 * PI), 0).c); } m.style(SILVER, GOLD).tube(line, 0.075 * s, 6);
            const p = at(a, 0.465, 0.06 * s), t = V.cross(p.b, p.n); for (let j = 0; j < 5; j++) { const b = j / 5 * TAU, d = V.add(V.mul(t, cos(b) * 0.2 * s), V.mul(p.b, sin(b) * 0.2 * s)); m.style(SILVER, GOLD); cabochon(m, V.add(p.c, d), p.n, p.b, 0.14 * s, 0.14 * s, 0.09 * s, 6); }
            m.style(TURQUOISE, GEM); cabochon(m, V.add(p.c, V.mul(p.n, 0.05 * s)), p.n, p.b, 0.11 * s, 0.11 * s, 0.1 * s, 8); bell(m, p.c[0] + p.n[0] * 0.08 * s, p.c[1] - 0.24 * s, p.c[2] + p.n[2] * 0.08 * s, 0.92 * s);
        }
        // Le col, puis la petite couronne d'or, fermée par une boule et une pointe.
        m.style(SILVER, GOLD).lathe(0, 0, k([0.9, 5.5], [1.32, 5.56], [1.38, 5.66], [1.3, 5.76], [1.08, 5.82]), 24).style(GILT, GOLD).lathe(0, 0, k([1.05, 5.78], [1.05, 6.22], [1.14, 6.28], [1.14, 6.36], [0.95, 6.4]), 24);
        for (let q = 0; q < 12; q++) { const a = q / 12 * TAU, n = [sin(a), 0, cos(a)]; m.style(q % 2 ? RUBY : TURQUOISE, GEM); cabochon(m, [n[0] * 1.05 * s, 6 * s, n[2] * 1.05 * s], n, [0, 1, 0], 0.09 * s, 0.09 * s, 0.07 * s, 7); m.style(GILT, GOLD).ball(n[0] * 1.15 * s, 6.44 * s, n[2] * 1.15 * s, 0.09 * s, 5); }
        straps(m, k([1.05, 6.32], [1.42, 6.72], [1.42, 7.15], [0.95, 7.5], [0.3, 7.6]), v => (0.2 + 0.2 * sin(PI * v)) * s, { n: 6, metal: GILT, edge: 0.045 * s, fine: 3 / s, gems: [[0.45, 0.12 * s, 0.16 * s, RUBY]] });
        return m.style(GILT, GOLD).lathe(0, 0, k([0, 7.5], [0.34, 7.56], [0.2, 7.68], [0.34, 7.8], [0.4, 7.96], [0.32, 8.14], [0.12, 8.26], [0.09, 8.4], [0, 8.75]), 16);
    }

    // --- Le chofar ------------------------------------------------------------------------------------------------------------------------------------------------------------------
    // L'axe de la corne, de l'embouchure (t = 0, à droite) au pavillon (t = 1, en haut à gauche) : droite, puis de plus en plus courbée, avec une légère torsion.
    const AXIS = (() => {
        const n = 60, pts = [[0, 0, 0]], turn = t => mix(-2.56, -4.62, smooth(0.24, 0.95, t)); let p = [0, 0, 0];
        for (let k = 1; k <= n; k++) { const a = turn((k - 0.5) / n); p = [p[0] + cos(a) * 19 / n, p[1] + sin(a) * 19 / n, 1.1 * sin(k / n * 2.6)]; pts.push(p); }
        const lo = min(...pts.map(q => q[1])), xs = pts.map(q => q[0]), mid = (min(...xs) + max(...xs)) / 2; return pts.map(q => [q[0] - mid, q[1] - lo, q[2]]);
    })();
    const girth = t => 0.3 + 0.3 * smooth(0, 0.4, t) + 1.45 * Math.pow(smooth(0.18, 1.05, t), 1.25) - 0.05 * smooth(0.02, 0.05, t) * smooth(0.12, 0.05, t);
    // Le centre de la corne et son rayon, pour poser un support dessous.
    const hornAt = t => ({ c: through(AXIS, t), r: girth(t) });
    function shofar(m, s) {
        // Autour de l'axe : `out` dans le plan de la courbe, `z` en travers. La corne est ovale ; le pavillon, coupé en biais.
        const frame = t => { const p = through(AXIS, t), d = V.norm(V.sub(through(AXIS, min(1, t + 0.012)), through(AXIS, max(0, t - 0.012)))); return { p, d, out: V.norm([d[1], -d[0], 0]) }; };
        const ring = (t, a, r) => { const f = frame(t), b = a + 0.5 * t, slant = smooth(0.72, 1, t) * r * (0.5 * cos(b) - 1.25 * sin(b)); return [0, 1, 2].map(i => (f.p[i] + f.out[i] * cos(b) * r * 1.12 + (i === 2 ? sin(b) * r * 0.84 : 0) + f.d[i] * slant) * s); };
        const rugged = (t, a) => smooth(0.42, 0.58, t) * smooth(1, 0.95, t) * (0.02 * sin(t * 190 + 2 * sin(a * 2)) + 0.022 * sin(t * 83 + 1.5 * sin(a + 1)) + 0.03 * sin(a * 3 + t * 9));
        m.style([1, 1, 1], MAT.horn).sheet((u, v) => ring(v, -u * TAU, girth(v) * (1 + rugged(v, u * TAU))), 30, 130, (u, v) => [u, v * 0.999]);
        // L'intérieur, jusqu'au tiers de la corne ; puis le bord du pavillon et celui de l'embouchure, noirs et polis.
        m.sheet((u, v) => ring(1 - v * 0.38, u * TAU, girth(1 - v * 0.38) * mix(0.8, 0.72, v)), 30, 16, (u, v) => [u, 1.001 + v]);
        const lip = (t, r0, r1) => { const line = []; for (let k = 0; k <= 36; k++) line.push(ring(t, k / 36 * TAU, girth(t) * (r0 + r1) / 2)); m.style([0.018, 0.014, 0.012], FRUIT).tube(line, girth(t) * (r1 - r0) / 2 * s, 9); };
        lip(1, 0.76, 1.03); lip(0, 0.5, 1.04); m.style([0.01, 0.006, 0.004], 0).sheet((u, v) => ring(0.004, u * TAU, girth(0) * 0.55 * v), 14, 1);
        return m;
    }
    // Deux fourches de laiton qui portent un chofar de taille `s` posé à la hauteur `y` ; elles partent du socle, à la hauteur `from`.
    function cradle(m, s, y, from) {
        [0.2, 0.66].forEach(t => {
            const q = hornAt(t), x = q.c[0] * s, z = q.c[2] * s, low = y + (q.c[1] - q.r * 1.12) * s, w = q.r * s; m.style(GILT, GOLD).lathe(x, z, [[1.5, from], [1.4, from + 0.3], [0.5, from + 0.55], [0.34, from + 1], [0.34, low - 0.7], [0.55, low - 0.4], [0.3, low - 0.1]], 14);
            const arc = []; for (let k = 0; k <= 12; k++) { const a = mix(-1.25, 1.25, k / 12); arc.push([x, low + (1 - cos(a)) * w * 1.1, z + sin(a) * w * 1.05]); } m.tube(arc, 0.28, 8).ball(arc[0][0], arc[0][1], arc[0][2], 0.45, 8).ball(arc[12][0], arc[12][1], arc[12][2], 0.45, 8);
        });
        return m;
    }

    // --- Le mont Sinaï ---------------------------------------------------------------------------------------------------------------------------------------------------------------
    const PEAK = C.SINAI;
    // La montagne, dans le repère du mois (dessinée au nord : x = v, z = -u).
    const mount = () => new M().style([1, 1, 1], MAT.mount).sheet((u, v) => { const a = u * TAU, r = v * PEAK.edge(a) * 1.02, q = PEAK.u + cos(a) * r, w = PEAK.v + sin(a) * r; return [w, C.monthGround(2, q, w) - (v > 0.985 ? 0.6 : 0), -q]; }, 144, 48);
    // Les bouffées autour du sommet. `s` : { burn, cloud, column, wave, much (0 à 1 : de loin, on en met moins), bolt: { age, seed } }.
    function sinai(t, s) {
        const out = [], at = (x, z) => C.toWorld(2, PEAK.u - z, PEAK.v + x), H = (x, z) => C.monthGround(2, PEAK.u - z, PEAK.v + x), top = at(0, 0), y0 = H(0, 0), some = n => Math.round(n * (0.35 + 0.65 * s.much));
        const add = (x, y, z, ...rest) => { const p = at(x, z); out.push([p[0], y, p[1]].concat(rest)); };
        // La nuée épaisse, qui tourne autour du sommet ; le feu l'éclaire de l'intérieur (genre 2,3).
        for (let k = 0, n = some(66); k < n; k++) { const a = k * 2.399 + t * 0.045, r = 7 + 14 * s.column + 33 * Math.sqrt(near01(k + 4)), y = y0 - 3 - 0.36 * r * near01(k + 8) + 10 * near01(k + 12) * (1 - r / 46); add(cos(a) * r, y + 0.8 * sin(t * 0.5 + k), sin(a) * r, (8 + 7 * near01(k + 16)) * (1.35 - 0.35 * s.much), 1, 1, 1, 0.78 * s.cloud * (1 - 0.6 * s.column), 2.3, k * 0.173); }
        // « Sa fumée montait comme la fumée d'une fournaise » (Chemot 19:18).
        if (s.burn > 0.1) for (let k = 0, n = some(30); k < n; k++) { const a = (t * (0.05 + 0.03 * near01(k)) + near01(k + 40)) % 1, b = k * 2.399; add(cos(b) * (5 + 17 * a) + 12 * a, y0 - 3 + 66 * a, sin(b) * (5 + 15 * a), 6.5 + 17 * a, 0.62, 0.42, 0.36, 0.42 * s.burn * (1 - s.column) * sin(min(1, a * 1.15) * PI), 0, k * 0.23); }
        // Le feu du sommet, et celui qui court sur les arêtes ; des étincelles qui montent.
        if (s.burn > 0.05) for (let k = 0, n = some(54); k < n; k++) { const b = k * 2.399, r = 2 + 24 * Math.pow(near01(k + 90), 0.8), x = cos(b) * r, z = sin(b) * r, h = (4.4 + 4.4 * near01(k + 60)) * s.burn; add(x, H(x, z) + h * 0.6, z, h, 1.6, 1.1, 0.8, 0.85 * min(1, s.burn * 1.4), 1, k * 0.37); }
        if (s.much > 0.5 && s.burn > 0.2) for (let k = 0; k < 30; k++) { const a = (t * (0.1 + 0.08 * near01(k + 7)) + near01(k + 21)) % 1, b = k * 2.399 + t * 0.2, r = 4 + 20 * near01(k + 33) + 10 * a; add(cos(b) * r, y0 - 8 + 52 * a, sin(b) * r, 0.42, 2.2, 0.95, 0.25, (1 - a) * s.burn, 3, 0); }
        out.push([top[0], y0 + 4, top[1], 40, 1, 0.42, 0.1, 0.5 * s.burn * (1 + 0.1 * sin(t * 7)), 3, 0]);
        // La colonne de lumière qui descend du ciel, au moment du don.
        if (s.column > 0.02) { for (let k = 0; k < 34; k++) out.push([top[0] + 0.8 * sin(k + t), y0 - 4 + k * 5, top[1], 20 + k * 0.4, 1.5, 1.02, 0.45, 0.5 * s.column * (1 - k / 44), 3, 0], [top[0], y0 - 4 + k * 5, top[1], 8, 2.6, 2.2, 1.4, 0.7 * s.column * (1 - k / 44), 3, 0]); }
        // Des cercles de lumière qui s'élargissent sur la plaine.
        if (s.wave > 0 && s.wave < 1) for (let n = 0; n < 3; n++) { const q = s.wave * 1.5 - n * 0.2; if (q <= 0 || q >= 1) continue; for (let k = 0; k < 44; k++) { const b = k / 44 * TAU, r = 44 + 80 * q; add(cos(b) * r, 3 + 2 * sin(k * 0.7 + t * 3), sin(b) * r, 3.4 + 3 * q, 1.6, 1.05, 0.4, 0.5 * sin(q * PI), 3, 0); } }
        // L'éclair : un trait brisé et sa branche.
        if (s.bolt && s.bolt.age < 0.32) {
            const S0 = s.bolt.seed, a = near01(S0) * TAU, foot = [cos(a) * 21, sin(a) * 21], fade = 1 - s.bolt.age / 0.32, low = H(foot[0], foot[1]), nodes = [];
            for (let k = 0; k <= 13; k++) { const q = k / 13, w = 15 * (1 - q * q); nodes.push([foot[0] + (near01(S0 + k * 1.7) - 0.5) * w + 16 * (near01(S0 + 1) - 0.5) * (1 - q), low + 100 * (1 - q), foot[1] + (near01(S0 + k * 2.3) - 0.5) * w * 0.5]); }
            const line = (from, to, size, power) => { const d = V.sub(to, from), n = Math.ceil(V.len(d) / 0.95); for (let k = 0; k < n; k++) { const p = V.add(from, V.mul(d, k / n)); add(p[0], p[1], p[2], size, 2, 2.2, 3, fade * power, 3, 0); } };
            nodes.slice(1).forEach((q, k) => line(nodes[k], q, 1.9, 1));
            // La branche part du milieu.
            let b = nodes[6]; const side = near01(S0 + 3) > 0.5 ? 1 : -1; for (let k = 0; k < 4; k++) { const q = [b[0] + side * (4 + 4 * near01(S0 + k * 5)), b[1] - 5 - 4 * near01(S0 + k * 7), b[2]]; line(b, q, 1.2, 0.7); b = q; }
            add(foot[0], low + 2, foot[1], 26, 1.2, 1.35, 1.9, 0.7 * fade, 3, 0);
        }
        return out;
    }

    // --- Le feu du 9 Av --------------------------------------------------------------------------------------------------------------------------------------------------------------
    // « Le 9, à la tombée de la nuit, ils y mirent le feu, et il brûla toute la journée » (Taanit 29a). Les foyers, en coudées du Temple : [x, y, z, taille].
    const HEARTHS = (() => {
        const Z = T0.from[2], out = [], add = (x, y, z, s) => out.push(C.templeAt(x, y, Z + z).concat(s));
        for (let k = 0; k < 20; k++) add(-122 - 66 * near01(k + 3), 241, (near01(k + 17) - 0.5) * 38, 7.6 + 5.4 * near01(k + 31));
        for (let k = 0; k < 15; k++) add(-97 - 10 * near01(k + 5), 246, -46 + 92 * (k + 0.5) / 15, 5.4 + 5 * near01(k + 51));
        for (let k = 0; k < 14; k++) add(-126 - 60 * near01(k + 9), 191, (k % 2 ? 1 : -1) * (25 + 8 * near01(k + 71)), 4.4 + 3.4 * near01(k + 61));
        for (let k = 0; k < 9; k++) add(-99 - 6 * near01(k + 13), 145 + (k % 3) * 7, -7.5 + 15 * (k + 0.5) / 9, 5 + 2.6 * near01(k + 81));
        for (let k = 0; k < 7; k++) add(-92.5, 183 + 3 * near01(k + 23), -8 + 16 * k / 6, 2.6 + 2 * near01(k + 91));
        return out.map(p => { const w = C.toWorld(AV, p[0], p[2]); return [w[0], p[1], w[1], p[3]]; });
    })();
    // `s` : { burn : 1 en plein feu, 0 éteint ; much : 0 à 1, de loin on en met moins ; smoke : ce qu'il reste de fumée }.
    function blaze(t, s) {
        const out = [], n = HEARTHS.length, step = s.much > 0.55 ? 1 : 2, big = step === 2 ? 1.35 : 1, w = (x, y, z) => { const p = C.templeAt(x, y, T0.from[2] + z), q = C.toWorld(AV, p[0], p[2]); return [q[0], p[1], q[1]]; }, wind = [out1[1], -out1[0]];
        // La fumée d'abord : elle est derrière les flammes. Épaisse et rousse à sa base, elle monte, s'élargit et part avec le vent.
        const some = m => Math.round(m * (0.5 + 0.5 * s.much));
        if (s.smoke > 0.03) for (let k = 0, m = some(58); k < m; k++) {
            const a = (t * (0.026 + 0.008 * near01(k + 2)) + k * 0.618) % 1, b = w(-106 - 78 * near01(k + 41), 238, (near01(k + 11) - 0.5) * 62), drift = 74 * a * a + 5 * sin(a * 7 + k), dim = 0.15 + 0.2 * a;
            out.push([b[0] + wind[0] * drift, b[1] + 135 * a, b[2] + wind[1] * drift, (9 + 24 * a) * (1.25 - 0.25 * s.much), dim * 1.12, dim, dim * 0.96, 0.92 * s.smoke * min(1, a * 11) * Math.pow(1 - a, 0.7), 2, k * 0.173]);
        }
        // Au ras du toit, une fumée que le feu éclaire par-dessous (genre 2,3).
        if (s.burn > 0.03) for (let k = 0, m = some(12); k < m; k++) { const a = (t * 0.05 + k / m) % 1, b = w(-104 - 76 * near01(k + 61), 240, (near01(k + 27) - 0.5) * 60); out.push([b[0] + wind[0] * 8 * a, b[1] + 26 * a, b[2] + wind[1] * 8 * a, 8 + 7 * a, 0.75, 0.62, 0.55, 0.8 * s.burn * sin(a * PI), 2.3, k * 0.31]); }
        if (s.burn < 0.03) return out;
        for (let k = 0; k < n; k += step) { const p = HEARTHS[k], z = p[3] * big * (0.25 + 0.75 * s.burn) * (1 + 0.12 * sin(t * 2.3 + k * 1.9)); out.push([p[0], p[1] + z * 0.62, p[2], z, 2.1, 1.35, 0.85, 0.9 * min(1, s.burn * 1.6), 1, k * 0.37 + 0.05]); }
        // Les étincelles, emportées avec la fumée.
        if (step === 1) for (let k = 0; k < 40; k++) { const a = (t * (0.07 + 0.07 * near01(k + 7)) + near01(k + 21)) % 1, b = w(-96 - 70 * near01(k + 33), 200 + 44 * near01(k + 8), (near01(k + 19) - 0.5) * 80), d = 30 * a * a + 3 * sin(t * 1.3 + k * 2); out.push([b[0] + wind[0] * d, b[1] + 58 * a, b[2] + wind[1] * d + 2 * sin(t + k), 0.34 + 0.2 * near01(k), 2.4, 1, 0.25, (1 - a) * min(1, a * 8) * s.burn, 3, 0]); }
        // La lueur : sur le toit, et au fond de la grande entrée.
        const top = w(-125, 250, 0), door = w(-101, 160, 0), beat = 1 + 0.08 * sin(t * 6.1) + 0.05 * sin(t * 11.7);
        out.push([top[0], top[1], top[2], 44, 1, 0.38, 0.08, 0.42 * s.burn * beat, 3, 0], [door[0], door[1], door[2], 15, 2.2, 0.9, 0.2, 0.95 * s.burn * beat, 3, 0]);
        return out;
    }

    // --- La pluie ---------------------------------------------------------------------------------------------------------------------------------------------------------------------
    // `n` gouttes. aPos : la place dans le carreau (0 à 1) et la hauteur le long du trait ; aAnim : [rang de 0 à 1, départ] ; aUv.x : le bord du trait.
    function drops(n) {
        const m = new M(); for (let k = 0; k < n; k++) { const x = near01(k * 3 + 1), z = near01(k * 3 + 2), w = 0.75 + 0.7 * near01(k * 3 + 5), first = m.n; m.style([1, 1, 1], MAT.rain, near01(k + 0.5), near01(k * 5 + 8)); [[-1, 0], [1, 0], [1, 1], [-1, 1]].forEach(q => m.vertex([x, q[1] * w, z], [0, 1, 0], q[0], q[1])); m.quad(first, first + 1, first + 2, first + 3); }
        return m;
    }
    // `n` flocons, ou des pétales (`color`, `size`). aPos.y : la taille ; aAnim : [rang de 0 à 1, départ] ; aUv : le coin du carré.
    function flakes(n, color, size) {
        const m = new M(); for (let k = 0; k < n; k++) { const x = near01(k * 3 + 11), z = near01(k * 3 + 12), w = (0.8 + 0.7 * near01(k * 3 + 15)) * (size || 1), first = m.n; m.style(color || [1, 1, 1], MAT.snow, near01(k + 0.7), near01(k * 5 + 18)); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(q => m.vertex([x, w, z], [0, 1, 0], q[0], q[1])); m.quad(first, first + 1, first + 2, first + 3); }
        return m;
    }
    // Où une goutte touche le sol : de petits éclats, chacun à une place nouvelle à chaque fois.
    function splashes(t, x, z, much) {
        const out = []; for (let k = 0; k < 70 * much; k++) { const q = t * 2.6 + near01(k) * 9, turn = Math.floor(q), a = q - turn, b = near01(turn * 7.3 + k) * TAU, r = 1.5 + 22 * Math.sqrt(near01(turn * 3.1 + k * 1.9)), px = x + cos(b) * r, pz = z + sin(b) * r; out.push([px, C.ground(px, pz) + 0.1 + 0.25 * a, pz, 0.12 + 0.3 * a, 0.8, 0.9, 1, 0.55 * (1 - a), 3, 0]); }
        return out;
    }

    // --- La flamme d'une bougie ---------------------------------------------------------------------------------------------------------------------------------
    // Une goutte de feu dessinée au pixel : l'air chaud la fait onduler de bas en haut, un souffle la penche ou la tasse de temps en temps, et chaque bougie a son propre rythme (vK.y).
    const candle = `
  float t=uTime,sd=vK.y*57.,y=vQ.y*.5+.5;
  float puff=smoothstep(.58,.82,noise(vec3(t*.55,sd,1.)));
  float lean=(noise(vec3(t*.9,sd,5.))-.5)*(.34+.75*puff);
  float wave=(noise(vec3(sd,y*2.4-t*3.4,t*.6))-.5)*(.3+.3*puff)+(noise(vec3(sd+7.,y*5.-t*7.,t))-.5)*.1;
  float high=.8+.2*(noise(vec3(t*2.6,sd,9.))-.5)+.12*(noise(vec3(t*8.,sd,3.))-.5)-.16*puff;
  float k=y/high;if(k>1.)discard;
  float x=vQ.x-(lean*y*y+wave*smoothstep(.1,.9,y)),w=(.62+.1*puff)*sqrt(k)*pow(1.-k,1.15)+.004,d=abs(x)/w;
  float body=smoothstep(1.,.62,d)*smoothstep(0.,.05,k),core=smoothstep(.95,.15,d)*smoothstep(.1,.38,k)*smoothstep(1.02,.72,k);
  vec3 c=mix(vec3(2.7,.72,.08),vec3(5.2,3.7,1.55),core);
  c=mix(c,vec3(2.1,.62,.09),smoothstep(.3,.02,k)*.55);c+=vec3(.05,.22,1.3)*smoothstep(.24,.03,k)*smoothstep(.15,.8,d);
  float a=body*mix(.5,.94,smoothstep(.04,.3,k))*vC.a;o=vec4(c*vC.rgb*a,a);`;
    // La même vie pour la lueur autour de la flamme : autour de 1, irrégulière.
    const seedOf = p => near01(p[0] * 1.7 + p[2] * 0.93), flicker = (t, seed) => 1 + 0.09 * sin(t * 7.3 + seed * 40) + 0.07 * sin(t * 12.7 + seed * 90) + 0.06 * sin(t * 2.1 + seed * 17) * sin(t * 19 + seed * 60);

    root.YearWheelWonders = { MAT, glsl: { rainVs, top, matter, scorch, candle }, seedOf, flicker, crown, shofar, cradle, hornAt, mount, sinai, blaze, drops, flakes, splashes };
}(self));
