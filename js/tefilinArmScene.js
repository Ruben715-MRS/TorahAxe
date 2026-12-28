// =========================================================================
// === LE TÉFILIN DU BRAS : LE DÉCOR EN 3D (bras, manche, boîtier, lanière) ===
// =========================================================================
// En centimètres, dans le repère de js/tefilinArmCore.js, d'où viennent les formes. Le moteur est js/gl3d.js, la flèche celle du guide des tsitsit (js/tsitsitKnotScene.js).
(function (root) {
    'use strict';
    const G = root.Gl3d, V = G.V, C = root.TefilinArmCore, B = root.TsitsitKnotScene.shaders;
    const MAT = { skin: 1, strap: 2, arrow: 3, box: 4, cloth: 5, nail: 6 };
    const lin = hex => [1, 3, 5].map(k => Math.pow(parseInt(hex.slice(k, k + 2), 16) / 255, 2.2));
    const SKIN = lin('#dba585'), BLACK = [0.014, 0.014, 0.016], CASE = [0.026, 0.026, 0.029], LEATHER = lin('#a98a68'), CLOTH = lin('#e9edf2'), NAIL = lin('#e9bba6');

    const sceneVs = `
in vec3 aPos;in vec3 aNor;in vec3 aCol;in float aMat;in vec2 aAnim;in vec2 aUv;
uniform mat4 uVP;out vec3 vWorld;out vec3 vNor;out vec3 vCol;out vec2 vUv;out float vAppear;out vec2 vAnim;flat out int vMat;
void main(){vWorld=aPos;vNor=aNor;vCol=aCol;vUv=aUv;vMat=int(aMat+.5);vAnim=aAnim;vAppear=1.;gl_Position=uVP*vec4(aPos,1.);}`;
    // Le programme en trois morceaux : la tête en 3D (js/tefilinHeadScene.js) reprend le premier et le dernier autour de sa propre peau.
    const fsTop = `
in vec3 vWorld;in vec3 vNor;in vec3 vCol;in vec2 vUv;in float vAppear;in vec2 vAnim;flat in int vMat;out vec4 o;
uniform mat4 uLightVP;uniform sampler2DShadow uShadow;uniform float uTexel;uniform float uT;uniform float uFade;
vec3 bump(vec3 N,vec3 P,float h){vec3 a=dFdx(P),b=dFdy(P);vec3 r1=cross(b,N),r2=cross(N,a);float d=dot(a,r1);vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(d)*N-g+N*1e-9);}
float shadowAt(vec3 P,vec3 N){vec4 q=uLightVP*vec4(P+N*.09,1.);vec3 s=q.xyz*.5+.5;if(any(lessThan(s.xy,vec2(.002)))||any(greaterThan(s.xy,vec2(.998)))||s.z>1.)return 1.;
 float a=0.;s.z-=.0006;for(int k=0;k<16;k++){vec2 d=(vec2(float(k%4),float(k/4))-1.5)*uTexel*1.8;a+=texture(uShadow,vec3(s.xy+d,s.z));}return a/16.;}
// Un pli de la peau : la distance à une ligne, en creux.
float fold(float d,float w){return exp(-d*d/(w*w));}
void main(){
 if(vMat==3){if(vAnim.x>uT||vAnim.x<uFade)discard;o=vec4(vCol*(1.9+.4*sin(vAnim.x*14.-uTime*6.)),1.);return;}
 // Le bout libre de la lanière continue hors de l'image : il s'efface en pointillé fin.
 if(vMat==2&&vAnim.y>.7&&hash(vec3(gl_FragCoord.xy,1.))<(vAnim.y-.7)/.3)discard;
 vec3 P=vWorld,E=uEye-P,Vw=normalize(E),N=normalize(vNor);vec3 G0=N;
 vec3 base=vCol;float gloss=.1,shine=28.,soft=0.;
 if(vMat==1){`, fsSkin = `
  soft=1.;float up=smoothstep(.1,.6,vNor.y),c=0.,s=vUv.x,x=vUv.y;
  float hand=step(WRIST-.4,s);
  float lat=mix(cos(radians(vUv.y))*4.,x,hand);
  // Le pli du coude et ceux du poignet.
  c+=.8*fold(s-ELBOW-.05*lat*lat*.35,.13)*smoothstep(3.6,2.,abs(lat))+.35*fold(s-ELBOW-.9-.02*lat*lat,.12)*smoothstep(2.6,1.,abs(lat));
  c+=.6*fold(s-WRIST-.03*lat*lat,.09)+.35*fold(s-WRIST+.75-.03*lat*lat,.08);
  float d=s-WRIST;
  if(d>1.&&x>-4.3){
   // Les trois lignes de la paume, puis les plis des doigts.
   float r=length(vec2(x+4.3,(d-3.2)*.95));
   c+=.75*fold(r-3.6,.1)*step(-3.6,x)*step(1.2,d)*step(d,7.3);
   c+=.6*fold(d-(6.7-.28*(x+3.2)),.1)*smoothstep(-3.6,-3.2,x)*smoothstep(2.4,1.4,x);
   c+=.65*fold(d-(8.5-.07*(x+.2)*(x+.2)-.12*x),.1)*smoothstep(-2.,-1.3,x);
  }
  // Les plis des doigts : deux traits du côté de la paume, de fines rides sur le dos.
  float side=dot(normalize(vNor),HANDN),line=0.,wrinkle=0.;
  if(d>6.)for(int k=0;k<JOINTS;k++){vec3 q=P-JP[k];float l=dot(q,JD[k]),near=smoothstep(1.35,1.05,length(q-l*JD[k]));line+=near*(fold(l+.07,.05)+.7*fold(l-.12,.045));wrinkle+=near*exp(-l*l*3.5)*(.5+.5*cos(l*21.));}
  c+=.8*line*smoothstep(.0,.5,side)/max(up,.25);c+=.3*wrinkle*smoothstep(-.1,-.6,side)/max(up,.25);
  base*=.93+.14*fbm(P*.9)+.05*(noise(P*9.)-.5);
  base=mix(base,base*vec3(1.05,.84,.8),.55*smoothstep(WRIST-2.,WRIST+4.,s)*smoothstep(.45,.75,noise(P*.55)));
  up=max(up,d>6.?.25:0.);base*=1.-.42*c*up*vec3(.75,1.,1.05);
  N=bump(N,P,-.05*c*up+.006*noise(P*11.));gloss=.13;shine=22.;
`, fsEnd = `
 }else if(vMat==2){
  float n=noise(P*17.);base*=.85+.3*n;N=bump(N,P,.004*n);gloss=vCol.r>.1?.08:1.1;shine=30.;
 }else if(vMat==4){
  base*=.9+.2*noise(P*9.);
  // La couture de la base.
  if(vUv.x>0.){float st=fold(vUv.x-.28,.035)*smoothstep(.1,.2,abs(fract(vUv.y*2.4)-.5));base+=.05*st;N=bump(N,P,-.05*st);}
  gloss=.8;shine=44.;
 }else if(vMat==6){
  // L'ongle : la lunule claire à la racine, le bord blanc au bout.
  base=mix(base,vec3(.86,.74,.66),.55*smoothstep(.12,.0,length(vec2(vUv.x*.8,vUv.y+1.05))-.42));base=mix(base,vec3(.87,.8,.72),smoothstep(.72,.8,vUv.y+.12*vUv.x*vUv.x));gloss=.5;shine=50.;soft=.6;
 }else if(vMat==5){
  vec2 w=vUv*vec2(9.,46.);base*=.95+.05*sin(w.x*6.2832)*sin(w.y*6.2832)*smoothstep(.05,.02,length(fwidth(P)));base*=1.-.25*fold(vUv.y-.93,.012);gloss=.03;
 }
 if(dot(N,Vw)<0.)N=normalize(N-2.*dot(N,Vw)*Vw*.5);
 float NL=dot(N,uSun),sh=shadowAt(P,G0);
 vec3 amb=mix(uGnd,mix(uHor,uZen,.6),N.y*.5+.5);
 float wrap=mix(max(NL,0.),max((NL+.28)/1.28,0.),soft);
 vec3 diff=amb*(.68+.32*sh)+uSunC*wrap*sh;
 // La lumière qui traverse un peu la peau, à la limite de l'ombre.
 diff+=soft*vec3(.34,.07,.03)*smoothstep(-.35,.05,NL)*smoothstep(.5,.05,NL)*uSunC*.35;
 vec3 H=normalize(uSun+Vw),K=normalize(vec3(.8,.5,-.5)+Vw);
 float sp=pow(max(dot(N,H),0.),shine)*gloss*sh+.35*pow(max(dot(N,K),0.),shine*.6)*gloss;
 float rim=pow(1.-max(dot(N,Vw),0.),3.5);
 vec3 col=base*diff+uSunC*sp*.32+uHor*rim*(vMat==1?.1:vMat==5?.05:.16);
 o=vec4(min(col,vec3(20.)),1.);
}`;
    // Un fond uni et calme, plus clair autour du bras.
    const skyFs = 'in vec2 vUv;out vec4 o;void main(){vec2 q=vUv-vec2(.5,.6);o=vec4(mix(vec3(.27,.33,.4),vec3(.1,.13,.18),smoothstep(.1,.85,length(q))),1.);}';
    // Les jointures des doigts, écrites dans le programme.
    const vec = q => 'vec3(' + q.map(x => x.toFixed(4)).join(',') + ')', list = C.joints(), many = 'vec3[JOINTS](';
    const hand = 'const int JOINTS=' + list.length + ';const vec3 HANDN=' + vec(C.HAND.n) + ';const vec3 JP[JOINTS]=' + many + list.map(q => vec(q[0])).join(',') + ');const vec3 JD[JOINTS]=' + many + list.map(q => vec(q[1])).join(',') + ');\n';
    const shaders = Object.assign({}, B, { common: B.common + 'const float ELBOW=' + C.ELBOW.toFixed(1) + ',WRIST=' + C.WRIST.toFixed(1) + ';\n' + hand, sceneVs, sceneFs: fsTop + fsSkin + fsEnd, skyFs });
    const light = { sun: V.norm([-0.55, 1, 0.12]), sunC: [2.3, 2.2, 2.05], zen: [0.62, 0.68, 0.78], hor: [0.62, 0.64, 0.68], gnd: [0.34, 0.27, 0.24] };

    function skin() {
        const m = new G.Mesh().style(SKIN, MAT.skin);
        [C.armSkin(), C.handSkin(), C.nails()].forEach((q, part) => {
            if (part === 2) m.style(NAIL, MAT.nail);
            const first = m.n;
            q.points.forEach((p, k) => m.vertex(p, q.normals[k], q.uv[k][0], q.uv[k][1]));
            q.quads.forEach(f => m.quad(first + f[0], first + f[1], first + f[2], first + f[3]));
        });
        return m;
    }
    // La manche de chemise, retroussée au-dessus du biceps : elle sort de l'image vers l'épaule.
    function sleeve() {
        const m = new G.Mesh().style(CLOTH, MAT.cloth), FAR = -50, EDGE = 1.6;
        const at = (u, v) => {
            const s = FAR + (EDGE - FAR) * Math.min(1, v / 0.96), a = u * 360, back = v > 0.96 ? (v - 0.96) / 0.04 : 0;
            const cuff = C.smooth(EDGE - 4.2, EDGE - 3.9, s), wave = 0.16 * Math.sin(a * 0.0698 + s * 0.5) + 0.12 * Math.sin(a * 0.1222 - s * 0.9);
            const round = 0.22 * Math.sqrt(Math.max(0, 1 - Math.pow(1 - C.clamp((EDGE - s) / 0.3, 0, 1), 2)));
            return C.place(s - back * 1.2, a, C.radius(Math.max(-14, s), a) + (0.3 + 0.35 * cuff + wave * (1 - 0.7 * cuff) + round) * (1 - 0.75 * back) + (1 - cuff) * 0.15);
        };
        m.sheet(at, 72, 150, (u, v) => [u, v]);
        for (let n = 0; n < m.v.length; n += 14) for (let k = 3; k < 6; k++) m.v[n + k] *= -1;      // vers le dehors
        return m;
    }

    // --- Le boîtier et son nœud : refaits quand ils bougent, toujours avec le même nombre de points --------------------------------------------------------------------------------------
    function boxShape() {
        const m = new G.Mesh().style(CASE, MAT.box), b = C.BASE, h = C.BASE_H, k = C.HOUSE;
        const [n0, n1] = C.NECK;
        m.box(-b, 0, -b, b, h * 0.48, n0 + 0.1, 0.06);
        m.box(-b, h * 0.5, -b, b, h, n0 + 0.1, 0.06);
        m.box(-b, 0, n0, b, C.NECK_H, n1, 0.12);
        m.box(-k, h - 0.05, -k, k, h + C.HOUSE_H, k, 0.05);
        // La couture : la distance au bord sur le dessus de la base.
        for (let n = 0; n < m.n; n++) { m.v[n * 14 + 12] = 0; m.v[n * 14 + 13] = 0; }
        const seam = (x0, z0, x1, z1) => { const y = h + 0.004, f = m.n; [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].forEach(q => m.vertex([q[0], y, q[1]], [0, 1, 0], b - Math.max(Math.abs(q[0]), Math.abs(q[1])) + 1e-4, Math.abs(x1 - x0) > Math.abs(z1 - z0) ? q[0] : q[1])); m.quad(f, f + 1, f + 2, f + 3); };
        const e = b - 0.08; seam(-e, k, e, e); seam(-e, -e, e, -k); seam(-e, -k, -k, k); seam(k, -k, e, k);
        return m;
    }
    // Le nœud en forme de yod : une tête posée sur le rebord de la base, contre le cube, une petite jambe qui le longe, et la lanière qui y entre par derrière.
    function knotShape() {
        const m = new G.Mesh().style(CASE, MAT.box), [a, b] = C.YOD, x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2;
        m.box(a[0], a[1], a[2], b[0], b[1] - 0.14, b[2], 0.17);
        m.box(a[0] + 0.02, a[1] + 0.2, a[2] + 0.26, b[0] - 0.08, b[1], b[2] - 0.2, 0.15);
        m.tube([[x - 0.1, y + 0.05, a[2] + 0.3], [x - 0.16, y + 0.02, a[2] - 0.2], [x - 0.2, y - 0.1, a[2] - 0.62], [x - 0.22, y - 0.26, a[2] - 0.95]], t => 0.27 * (1 - t * 0.72), 12);
        // La boucle : elle sort du nœud et passe par-dessus la lanière, au bord de la ma'abarta.
        [-0.17, 0.17].forEach(d => m.tube([[x, y + d, b[2] - 0.3], [x + 0.02, y - 0.25 + d, b[2] + 0.25], [C.BASE - 0.02, 0.5 + d * 0.8, b[2] + 0.7], [C.BASE - 0.05, 0.36 + d * 0.7, b[2] + 1.3], [C.BASE - 0.1, 0.3 + d * 0.6, b[2] + 2.2]], () => 0.2, 10));
        for (let n = 0; n < m.n; n++) m.v[n * 14 + 12] = 0;
        return m;
    }
    function moved(m, o, x, y, z, out) {
        const v = out || new Float32Array(m.v);
        for (let n = 0; n < m.v.length; n += 14) for (let c = 0; c < 3; c++) {
            v[n + c] = o[c] + x[c] * m.v[n] + y[c] * m.v[n + 1] + z[c] * m.v[n + 2];
            v[n + 3 + c] = x[c] * m.v[n + 3] + y[c] * m.v[n + 4] + z[c] * m.v[n + 5];
        }
        return { v, i: m.i };
    }
    function box() {
        const shape = boxShape(), knot = knotShape();
        return off => {
            const f = C.boxFrame(off), a = moved(shape, f.at, f.x, f.y, f.z), b = moved(knot, f.at, f.x, f.y, f.z);
            const v = new Float32Array(a.v.length + b.v.length), n = a.v.length / 14;
            v.set(a.v); v.set(b.v, a.v.length);
            return { v, i: a.i.concat(b.i.map(k => k + n)) };
        };
    }

    // --- La lanière : un ruban plat, noir dessus, cuir naturel dessous ---------------------------------------------------------------------------------------------------------------------------
    // Le dessus est un peu bombé et ses bords adoucis. Un point du profil : [largeur, épaisseur, normale en largeur, normale en épaisseur, noir ?].
    const h = C.THICK / 2, edges = w => [[-w, -h * 0.3, -0.9, 0.3, 1], [-w * 0.93, h * 0.75, -0.45, 0.9, 1], [-w * 0.6, h, -0.06, 1, 1], [w * 0.6, h, 0.06, 1, 1], [w * 0.93, h * 0.75, 0.45, 0.9, 1], [w, -h * 0.3, 0.9, 0.3, 1], [w, -h * 0.3, 0.7, -0.7, 0], [w * 0.9, -h, 0, -1, 0], [-w * 0.9, -h, 0, -1, 0], [-w, -h * 0.3, -0.7, -0.7, 0]];
    // `color` : une autre couleur pour la face noire, quand il faut suivre une lanière des yeux ; `width` : une autre largeur (la tête).
    function ribbon(color, width) {
        const EDGE = edges((width || C.WIDTH) / 2), m = EDGE.length; let v = null, i = null;
        return points => {
            if (!v) {
                v = new Float32Array(points.length * m * 14); i = [];
                for (let k = 0; k < points.length - 1; k++) for (let e = 0; e < m - 1; e++) { if (e === 5) continue; const a = k * m + e; i.push(a, a + 1, a + m + 1, a, a + m + 1, a + m); }
            }
            let o = 0;
            points.forEach(q => EDGE.forEach(e => {
                const wide = e[0] * (q.k || 1), c = e[4] ? color || BLACK : LEATHER;
                for (let k = 0; k < 3; k++) { v[o + k] = q.p[k] + q.w[k] * wide + q.n[k] * e[1]; v[o + 3 + k] = q.w[k] * e[2] + q.n[k] * e[3]; v[o + 6 + k] = c[k]; }
                v[o + 9] = MAT.strap; v[o + 11] = q.end;
                o += 14;
            }));
            return { v, i };
        };
    }

    root.TefilinArmScene = { shaders, light, skin, sleeve, box, ribbon, moved, MAT, SKIN, CASE, CLOTH, lin, glsl: { vs: sceneVs, top: fsTop, end: fsEnd, sky: skyFs }, arrow: root.TsitsitKnotScene.arrow };
}(self));
