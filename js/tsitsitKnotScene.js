// =========================================================================
// === LE PREMIER DOUBLE NŒUD DES TSITSIT : LE DÉCOR EN 3D (tissu, table, fils) ===
// =========================================================================
// En centimètres, dans le repère de js/tsitsitKnotCore.js, d'où viennent les fils. Le moteur est js/gl3d.js ; la fumée et les couleurs finales sont celles du jeu du
// Michkan. Le tissu, la pièce de renfort et la table sont des choix de dessin.
(function (root) {
    'use strict';
    const G = root.Gl3d, V = G.V, K = root.TsitsitKnotCore, B = root.MishkanGameScene.shaders;
    const MAT = { table: 0, cloth: 1, thread: 2, arrow: 3 };
    const lin = hex => [1, 3, 5].map(k => Math.pow(parseInt(hex.slice(k, k + 2), 16) / 255, 2.2));
    // Des couleurs que l'on distingue aussi quand on voit mal les rouges et les verts : un groupe sombre, un groupe clair.
    const COLORS = { A: '#7446c4', B: '#f5b82e', shamash: '#e5382f', arrow: '#12e6c4' };

    // HOLE : le trou du tissu, son milieu (x, z) et son rayon.
    const common = `
const vec3 HOLE=vec3(0.,-4.72,.75);
uniform vec3 uEye;uniform vec3 uSun;uniform vec3 uSunC;uniform vec3 uZen;uniform vec3 uHor;uniform vec3 uGnd;uniform float uTime;
uniform vec3 uRight;uniform vec3 uUp;uniform vec3 uForward;uniform vec2 uTan;
float hash(vec3 p){p=fract(p*.3183099+vec3(.71,.113,.419));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int k=0;k<4;k++){s+=a*noise(p);p=p*2.03+vec3(7.1,3.3,1.7);a*=.5;}return s;}
`;
    const sceneVs = `
in vec3 aPos;in vec3 aNor;in vec3 aCol;in float aMat;in vec2 aAnim;in vec2 aUv;
uniform mat4 uVP;const vec3 HOLE=vec3(0.,-4.72,.75);
out vec3 vWorld;out vec3 vNor;out vec3 vCol;out vec2 vUv;out float vAppear;out float vAlong;flat out int vMat;
void main(){vWorld=aPos;vNor=aNor;vCol=aCol;vUv=aUv;vMat=int(aMat+.5);vAlong=aAnim.x;
 vAppear=vMat==1?length(aPos.xz-HOLE.xy)-HOLE.z:1.;gl_Position=uVP*vec4(aPos,1.);}`;
    const sceneFs = `
in vec3 vWorld;in vec3 vNor;in vec3 vCol;in vec2 vUv;in float vAppear;in float vAlong;flat in int vMat;out vec4 o;
uniform mat4 uLightVP;uniform sampler2DShadow uShadow;uniform float uTexel;uniform float uT;uniform float uFade;
vec3 bump(vec3 N,vec3 P,float h){vec3 a=dFdx(P),b=dFdy(P);vec3 r1=cross(b,N),r2=cross(N,a);float d=dot(a,r1);vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(d)*N-g+N*1e-9);}
float shadowAt(vec3 P,vec3 N){vec4 q=uLightVP*vec4(P+N*.035,1.);vec3 s=q.xyz*.5+.5;if(any(lessThan(s.xy,vec2(.002)))||any(greaterThan(s.xy,vec2(.998)))||s.z>1.)return 1.;
 float a=0.;s.z-=.0004;for(int k=0;k<16;k++){vec2 d=(vec2(float(k%4),float(k/4))-1.5)*uTexel*1.7;a+=texture(uShadow,vec3(s.xy+d,s.z));}return a/16.;}
void main(){
 vec2 hole=vWorld.xz-HOLE.xy;float ring=length(hole)-HOLE.z;
 if(vMat==1&&ring<0.)discard;
 if(vMat==3){if(vAlong>uT||vAlong<uFade)discard;o=vec4(vCol*(1.9+.4*sin(vAlong*14.-uTime*6.)),1.);return;}
 vec3 P=vWorld,E=uEye-P;float dist=length(E);vec3 Vw=E/dist,N=normalize(vNor);if(dot(N,Vw)<0.)N=-N;vec3 G0=N;
 vec3 base=vCol;float gloss=.12,px=length(fwidth(P)),ao=1.;
 if(vMat==0){
  float plank=floor(P.z/9.+.37);vec3 q=vec3(P.x*.09+plank*7.,plank*3.,P.z*.9);float g=fbm(q*1.6),f=noise(vec3(P.x*.7,plank,P.z*14.));
  base*=.72+.5*g+.12*(f-.5);float s=abs(fract(P.z/9.+.37)-.5);base*=mix(.45,1.,smoothstep(.5,.492,s));gloss=.25;
 }else if(vMat==1){
  float fine=smoothstep(.09,.02,px);vec2 w=P.xz*13.;float a=sin(w.x*3.1416),b=sin(w.y*3.1416);float weave=a*b;
  base*=1.+.07*weave*fine+.08*(noise(P*3.)-.5);
  // Deux rayures le long du vêtement, la pièce de renfort cousue autour du trou, et le tour du trou brodé.
  float st=min(abs(P.x+6.4)-.42,abs(P.x+7.7)-.18);base=mix(base,vec3(.03,.035,.06),smoothstep(.02,-.02,st));
  vec2 sq=abs(P.xz-vec2(0.,-4.72));float e=max(sq.x,sq.y)-2.05,al=sq.x>sq.y?P.z:P.x;
  base*=1.-.07*smoothstep(.05,-.05,e);float dash=smoothstep(.0,.08,abs(fract(al*2.6)-.5)-.13);base*=1.-.35*smoothstep(.05,.02,abs(e+.17))*dash;
  float hem=min(-P.z,4.-P.x);base*=1.-.3*smoothstep(.045,.02,abs(hem-.62))*smoothstep(.0,.08,abs(fract((hem==-P.z?P.x:P.z)*2.6)-.5)-.13);
  float an=atan(hole.y,hole.x),thr=smoothstep(.24,.2,ring);base=mix(base,vec3(.8,.76,.66)*(.72+.28*abs(sin(an*30.))),thr);
  N=bump(N,P,(weave*.006*fine)+.03*thr*smoothstep(.0,.1,ring)*smoothstep(.24,.12,ring)+.004*noise(P*5.));
 }else{
  // Le fil retors : trois brins fins qui tournent.
  float fine=smoothstep(.06,.015,px),h=abs(sin(3.1416*(3.*vUv.y+vUv.x*1.7)));base*=mix(.92,.62+.42*h,fine);base*=.95+.1*noise(P*14.);
  N=bump(N,P,.022*h*fine);gloss=.22;
 }
 float NL=dot(N,uSun),sh=shadowAt(P,G0*sign(dot(G0,uSun)+1e-4));
 if(vMat!=0)ao=mix(.6,1.,smoothstep(-.9,.5,N.y));
 vec3 amb=mix(uGnd,mix(uHor,uZen,.5),N.y*.5+.5)*ao;
 vec3 side=normalize(vec3(.75,.45,.6));
 vec3 diff=amb*(.62+.38*sh)+uSunC*max(NL*.92+.08,0.)*sh+uHor*.35*max(dot(N,side),0.)*ao;
 vec3 H=normalize(uSun+Vw);float sp=pow(max(dot(N,H),0.),28.)*gloss*sh;float rim=pow(1.-max(dot(N,Vw),0.),3.)*.10*(vMat==2?1.:.4);
 vec3 col=base*diff+uSunC*sp*.35+uHor*rim*ao;
 col=mix(col,uHor*.5,smoothstep(45.,130.,length(P.xz)));
 o=vec4(min(col,vec3(20.)),1.);
}`;
    const skyFs = 'in vec2 vUv;out vec4 o;void main(){o=vec4(uHor*.5,1.);}';
    const shaders = Object.assign({}, B, { common, sceneVs, sceneFs, skyFs, puffFs: 'in vec2 vQ;in vec4 vC;out vec4 o;void main(){o=vec4(0.);}' });

    // Une fenêtre à gauche, un peu derrière : les ombres tombent vers la personne et détachent les fils de la table.
    const light = { sun: V.norm([-0.5, 1, -0.28]), sunC: [2.5, 2.35, 2.1], zen: [0.62, 0.68, 0.78], hor: [0.72, 0.72, 0.72], gnd: [0.3, 0.26, 0.23] };

    function table() {
        const m = new G.Mesh().style(lin('#8d7a68'), MAT.table);
        return m.sheet((u, v) => [(u - 0.5) * 300, 0, (0.5 - v) * 300], 2, 2);
    }
    // Le coin du vêtement : le dessus, le dessous et la tranche. Il finit à x = 4 et à z = 0 ; de l'autre côté, il sort de l'image.
    const EDGE = 4, FAR = 46;
    const wave = (x, z) => 0.1 * Math.sin(x * 0.31 + 1.2) * Math.sin(z * 0.27 + 0.4) * K.smooth(2, 9, Math.hypot(x, z + 4));
    const top = (x, z) => K.CLOTH_TOP + K.clothLift(x, z) + Math.max(0, wave(x, z)) - 0.3 * K.smooth(1.6, 3.8, Math.abs(x)) * K.smooth(-5, 0, z) - 0.2 * K.smooth(6, 12, Math.hypot(x, z + 4));
    // Les points se resserrent près du coin, là où l'on regarde.
    const near = u => 1 - Math.pow(1 - u, 2.6);
    function cloth() {
        const m = new G.Mesh().style(lin('#f3efe4'), MAT.cloth), thick = 0.07;
        const px = u => EDGE - FAR * (1 - near(u)), pz = v => -FAR * (1 - near(v));
        // La tranche, arrondie : les derniers centièmes de chaque bord redescendent.
        const round = d => (d >= thick ? 1 : Math.sqrt(Math.max(0, 1 - Math.pow(1 - d / thick, 2))));
        const face = side => (u, v) => { const x = px(u), z = pz(v), r = round(Math.min(EDGE - x, -z)); return [x, Math.max(0.02, top(x, z) - thick + side * thick * r), z]; };
        const grid = (n, f) => Array.from({ length: n + 1 }, (_, k) => f(k / n));
        [1, -1].forEach(side => {
            const f = face(side), us = grid(110, u => u).concat([0.985, 0.992, 0.996, 0.998]).sort((a, b) => a - b), vs = us;
            const first = m.n, e = 1e-3, w = vs.length;
            us.forEach(u => vs.forEach(v => {
                const du = V.sub(f(Math.min(1, u + e), v), f(Math.max(0, u - e), v)), dv = V.sub(f(u, Math.min(1, v + e)), f(u, Math.max(0, v - e)));
                m.vertex(f(u, v), V.mul(V.norm(V.cross(dv, du)), side), u, v);
            }));
            for (let a = 0; a < us.length - 1; a++) for (let b = 0; b < w - 1; b++) { const q = first + a * w + b; m.quad(q, q + 1, q + w + 1, q + w); }
        });
        return m;
    }

    // --- Les fils : des tubes refaits à chaque image, toujours avec le même nombre de points -----------------------------------------------------------------
    const SIDES = 10, STRIDE = 14;
    function threads() {
        let v = null, index = null;
        const colors = { A: lin(COLORS.A), B: lin(COLORS.B), S: lin(COLORS.shamash) };
        function build(P, fan) {
            const strands = K.strands(P, fan);
            if (!v) {
                const rings = strands.reduce((s, q) => s + q.points.length, 0);
                v = new Float32Array(rings * (SIDES + 1) * STRIDE);
                index = [];
                let r0 = 0;
                strands.forEach(q => { for (let k = 0; k < q.points.length - 1; k++) for (let s = 0; s < SIDES; s++) { const a = (r0 + k) * (SIDES + 1) + s, b = a + SIDES + 1; index.push(a, b, b + 1, a, b + 1, a + 1); } r0 += q.points.length; });
            }
            let o = 0;
            strands.forEach(q => {
                const p = q.points, n = p.length, c = q.shamash ? colors.S : colors[q.group];
                let side = [1, 0, 0], run = 0;
                for (let k = 0; k < n; k++) {
                    const a = p[Math.max(0, k - 1)], b = p[Math.min(n - 1, k + 1)], t = V.norm(V.sub(b, a));
                    const d = V.dot(side, t); side = V.norm([side[0] - t[0] * d, side[1] - t[1] * d, side[2] - t[2] * d]);
                    const up = V.cross(t, side);
                    if (k) run += V.len(V.sub(p[k], p[k - 1]));
                    const r = K.R * (k === n - 1 ? 0.05 : k === n - 2 ? 0.8 : 1);
                    for (let s = 0; s <= SIDES; s++) {
                        const g = s / SIDES * Math.PI * 2, x = Math.cos(g), y = Math.sin(g), nx = side[0] * x + up[0] * y, ny = side[1] * x + up[1] * y, nz = side[2] * x + up[2] * y;
                        v[o] = p[k][0] + nx * r; v[o + 1] = p[k][1] + ny * r; v[o + 2] = p[k][2] + nz * r; v[o + 3] = nx; v[o + 4] = ny; v[o + 5] = nz;
                        v[o + 6] = c[0]; v[o + 7] = c[1]; v[o + 8] = c[2]; v[o + 9] = MAT.thread; v[o + 10] = 0; v[o + 11] = 0; v[o + 12] = run; v[o + 13] = s / SIDES;
                        o += STRIDE;
                    }
                }
            });
            return { v, i: index };
        }
        return { build };
    }

    // Une flèche le long d'un chemin : un trait et une pointe. Elle se dessine, puis s'efface derrière le fil (uT et uFade, de 0 à 1).
    function arrow(points) {
        const m = new G.Mesh(), fine = [];
        for (let k = 0; k <= 60; k++) fine.push(K.spline(points, k / 60 * (points.length - 1)));
        const total = fine.reduce((s, p, k) => s + (k ? V.len(V.sub(p, fine[k - 1])) : 0), 0), head = Math.min(1.1, total * 0.4);
        let run = 0; const shaft = [], tip = [];
        fine.forEach((p, k) => { if (k) run += V.len(V.sub(p, fine[k - 1])); (run < total - head ? shaft : tip).push(p); });
        tip.unshift(shaft[shaft.length - 1]);
        const piece = (list, r, from, to) => { const first = m.v.length; m.style(lin(COLORS.arrow), MAT.arrow).tube(list, r, 8); const ring = 9, n = list.length; for (let k = 0; k < n; k++) for (let s = 0; s < ring; s++) m.v[first + (k * ring + s) * STRIDE + 10] = from + (to - from) * k / Math.max(1, n - 1); };
        const cut = 1 - head / total;
        piece(shaft, 0.12, 0, cut);
        piece(tip, t => 0.42 * (1 - t) + 0.004, cut, 1);
        return m;
    }

    root.TsitsitKnotScene = { shaders, light, table, cloth, threads, arrow, COLORS };
}(self));
