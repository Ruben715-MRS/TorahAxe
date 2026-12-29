// =========================================================================
// === TORAHAXE — « LA MONTÉE À JÉRUSALEM » : LE DÉCOR EN 3D (formes, matières, lumière) ===
// =========================================================================
// Même repère que js/aliyaGameCore.js (coudées ; x vers l'est, z vers le sud), où sont aussi les sources. Le ciel, les fumées et les couleurs finales sont ceux de « Bâtis le Michkan ».
// Tout est calculé, rien à télécharger. Les formes fixes sont rangées par morceaux (`chunks`) ; les personnes, le bœuf et la corbeille sont des formes que l'on déplace.
(function (root) {
    'use strict';
    const G = root.Gl3d, M = G.Mesh, C = root.AliyaGameCore, K = root.MishkanGameScene, B = K.shaders;
    const MAT = { plain: 0, gold: 1, stone: 2, plaster: 3, leaf: 4, ground: 5, wood: 6, cloth: 7, skin: 8, straw: 9, water: 10, marble: 11, fruit: 12, wicker: 13, paving: 14, copper: 15, rubble: 16, veil: 17 };
    const lin = hex => [1, 3, 5].map(k => Math.pow(parseInt(hex.slice(k, k + 2), 16) / 255, 2.2));
    const COL = {
        stone: lin('#e0cda6'), pale: lin('#efe3c8'), plaster: lin('#e6d8bb'), marble: lin('#f4efe4'), gold: [1.0, 0.66, 0.22], copper: [0.95, 0.5, 0.24], wood: lin('#7a5534'), bark: lin('#6d5a45'), olive: lin('#7d8a5c'), green: lin('#5f8a3c'),
        dark: lin('#3f6430'), palm: lin('#6f8f4a'), straw: lin('#d9b45c'), white: lin('#f3eee2'), skin: lin('#b98258'), hair: lin('#2a1c14'), wicker: lin('#b98f55'), rust: lin('#a4552f')
    };
    const random = seed => { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };
    const cell = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
    function noise(x, y) { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), a = cell(i, j), b = cell(i + 1, j), c = cell(i, j + 1), d = cell(i + 1, j + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
    const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const mix = (a, b, k) => a + (b - a) * k;

    // --- Les programmes de la carte graphique --------------------------------------------------------------------------------------------------------------
    const sceneVs = `
in vec3 aPos;in vec3 aNor;in vec3 aCol;in float aMat;in vec2 aAnim;in vec2 aUv;
uniform mat4 uVP;uniform float uTime;uniform vec4 uPlace;uniform vec4 uGait;
out vec3 vWorld;out vec3 vNor;out vec3 vCol;out vec2 vUv;out float vAppear;flat out int vMat;
void main(){
 vec3 p=aPos,n=aNor;vCol=aCol;vUv=aUv;vMat=int(aMat+.5);vAppear=1.;
 // Le personnage du joueur (uGait.w) : sa jambe se plie au genou, comme dans la roue de l'année.
 if(uGait.w>0.&&uGait.y>0.){
  if(aAnim.y>1.&&aAnim.y<1.7){float k=max(0.,cos(uGait.x)*aAnim.x)*uGait.y*1.5*smoothstep(1.,.62,p.y),c=cos(-k),s=sin(-k);p.y-=.82;p.yz=vec2(p.y*c-p.z*s,p.y*s+p.z*c);p.y+=.82;n.yz=vec2(n.y*c-n.z*s,n.y*s+n.z*c);}
  p.y-=1.-cos(uGait.y*1.1*sin(uGait.x));
 }
 if(uGait.y>0.&&aAnim.x!=0.){float a=sin(uGait.x)*uGait.y*aAnim.x,c=cos(a),s=sin(a);p.y-=aAnim.y;p.yz=vec2(p.y*c-p.z*s,p.y*s+p.z*c);p.y+=aAnim.y;n.yz=vec2(n.y*c-n.z*s,n.y*s+n.z*c);}
 if(uGait.z>0.)p*=uGait.z;
 float c=cos(uPlace.w),s=sin(uPlace.w);p=vec3(p.x*c-p.z*s,p.y,p.x*s+p.z*c)+uPlace.xyz;n=vec3(n.x*c-n.z*s,n.y,n.x*s+n.z*c);
 if(vMat==4)p+=vec3(.06,.02,.05)*sin(uTime*1.4+p.x*.7+p.z*.5+p.y*.9);
 if(vMat==7&&aUv.x>90.)p+=n*.25*sin(uTime*1.7+p.x*.8+p.z*.6);
 vNor=n;vWorld=p;gl_Position=uVP*vec4(p,1.);
}`;
    // Les broderies des parokhot sont celles du Michkan (js/mishkanGameScene.js).
    const cut = (from, to) => { const s = B.sceneFs, i = s.indexOf(from), j = s.indexOf(to, i); if (i < 0 || j < 0) throw new Error('broderie introuvable'); return s.slice(i, j); };
    const sceneFs = cut('const vec3 TEKHELET', 'vec3 bump(') + cut('vec3 embroidery(', 'void main(') + `
in vec3 vWorld;in vec3 vNor;in vec3 vCol;in vec2 vUv;in float vAppear;flat in int vMat;out vec4 o;
uniform mat4 uLightVP;uniform sampler2DShadow uShadow;uniform float uTexel;uniform float uFog;uniform vec3 uFireP;uniform vec3 uFireC;uniform vec3 uLampP;uniform vec3 uLampC;uniform float uKippur;uniform float uSmoke;
const float AXZ=-317.5;
float lightAt(vec3 P,vec3 L,float k){vec3 d=L-P;return 1./(1.+dot(d,d)*k);}
// Dans le Saint : un peu de jour par la porte, à l'est, et les lampes de la ménorah. Derrière les parokhot : rien que les braises de la pelle (uKippur).
float lampSees(vec3 P){return uKippur>.5?step(P.x,-155.6):step(-157.2,P.x);}
vec3 hallAmbient(vec3 P){float far=step(P.x,-157.2),open=exp((P.x+116.)/15.)*(1.-far);return (uHor*.5+uSunC*.1)*(.05+.6*open)*(1.-.93*far)+uLampC*lightAt(P,uLampP,.012)*.17*lampSees(P);}
vec3 hallMirror(vec3 P,vec3 R){float far=step(P.x,-157.2);vec3 lo=vec3(mix(-156.,-177.,far),144.,AXZ-10.),hi=vec3(mix(-116.,-158.4,far),184.,AXZ+10.);vec3 inv=1./(R+vec3(1e-4));vec3 t=clamp(max((lo-P)*inv,(hi-P)*inv),0.,300.);float k=min(t.x,min(t.y,t.z));vec3 H=P+R*k;
 vec3 w=exp(-(t-vec3(k))*.4);w/=w.x+w.y+w.z;float e=smoothstep(-.2,.2,R.x);
 vec3 c=vec3(.75,.47,.16)*(w.z+w.x*max(e,far))+mix(vec3(.45,.4,.32),vec3(.7,.45,.16),step(0.,R.y))*w.y+vec3(.12,.07,.17)*w.x*(1.-e)*(1.-far);
 vec3 r=c*(hallAmbient(H)*1.8+uLampC*lightAt(H,uLampP,.03)*.5*lampSees(H));
 float door=smoothstep(5.4,4.6,abs(H.z-AXZ))*smoothstep(164.4,163.6,H.y)*step(-116.6,H.x)*(1.-far);r+=(uHor*.8+uSunC*.12)*door;
 float g=max(dot(R,normalize(uLampP-P)),0.);return r+uLampC*(pow(g,90.)*.8+pow(g,16.)*.1)*lampSees(P);}
vec3 bump(vec3 N,vec3 P,float h){vec3 a=dFdx(P),b=dFdy(P);vec3 r1=cross(b,N),r2=cross(N,a);float d=dot(a,r1);vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(d)*N-g+N*1e-9);}
float shadowAt(vec3 P,vec3 N,float off){vec4 q=uLightVP*vec4(P+N*off,1.);vec3 s=q.xyz*.5+.5;vec2 e=abs(s.xy-.5);float edge=smoothstep(.5,.44,max(e.x,e.y));if(edge<=0.||s.z>1.)return 1.;
 float a=0.;s.z-=.0008;for(int k=0;k<9;k++){vec2 d=vec2(float(k%3)-1.,float(k/3)-1.)*uTexel*1.15;a+=texture(uShadow,vec3(s.xy+d,s.z));}return mix(1.,a/9.,edge);}
// Des pierres taillées, bordées d'un liseré comme celles du mont du Temple. Rend la profondeur du joint et un hasard par pierre.
vec2 blocks(vec2 p,vec2 size){p/=size;float row=floor(p.y);p.x+=hash(vec3(row,3.,7.))*3.;vec2 i=floor(p),f=fract(p);vec2 e=min(f,1.-f)*size;float j=smoothstep(.03,.09,min(e.x,e.y));float m=smoothstep(.22,.3,min(e.x,e.y));return vec2(j*.7+m*.3,hash(vec3(i,1.)));}
void main(){
 vec3 P=vWorld,E=uEye-P;float dist=length(E);vec3 Vw=E/dist;vec3 N=normalize(vNor);if(vMat!=5&&dot(N,Vw)<0.)N=-N;vec3 G0=N;
 vec3 base=vCol;float metal=0.,rough=.85,thin=0.,ao=1.,near=smoothstep(90.,10.,dist);
 vec2 face=abs(N.y)>.6?P.xz:abs(N.x)>abs(N.z)?P.zy:P.xy;
 if(vMat==1){metal=1.;float g=noise(P*3.);rough=.24+.14*g;N=bump(N,P,g*.03*near);}
 else if(vMat==15){metal=1.;float g=noise(P*2.);rough=.3+.15*g;}
 else if(vMat==2||vMat==14||vMat==11||vMat==16){vec2 size=vMat==2?vec2(4.6,2.1):vMat==16?vec2(1.9,.95):vMat==14?vec2(3.4,2.6):vec2(6.,3.);vec2 b=blocks(face,size);float far=smoothstep(420.,90.,dist);float g=fbm(P*(vMat==11?.35:.9));
  base*=mix(1.,.8+.34*b.y,far*(vMat==11?.35:1.))*(.84+.3*g);base*=mix(1.,mix(vMat==11?.8:.55,1.,b.x),far);N=bump(N,P,(b.x*.06+g*.05)*near);rough=vMat==11?.42:.88;if(vMat==11&&abs(N.y)<.6)base=mix(base,base*vec3(.8,.86,.95),smoothstep(.55,.7,fbm(P*vec3(.16,.5,.16)))*.35);}
 else if(vMat==3){float g=fbm(P*.8);base*=.78+.4*g;N=bump(N,P,g*.09*near);base*=mix(.75,1.,smoothstep(0.,2.5,vUv.y+1.));}
 else if(vMat==4){float n=noise(P*5.3),q=noise(P*11.);float rim=clamp(dot(normalize(vNor),Vw),-1.,1.);if(dist<160.&&n*.65+q*.35>.42+abs(rim)*.75)discard;base*=.45+.75*n+.35*q;thin=.45;N=normalize(N+(vec3(noise(P*4.1),noise(P*4.7+9.),noise(P*4.3+4.))-.5)*1.5);ao=.55+.45*smoothstep(-.6,.7,vNor.y);}
 else if(vMat==5){
  float road=vUv.x,town=vUv.y,r=noise(P*.35),fine=noise(P*3.),f2=fbm(P*.09);
  vec3 grass=mix(vec3(.30,.27,.095),vec3(.13,.19,.05),smoothstep(.35,.65,f2+.15*r));grass*=.7+.35*r+.25*fine*near;grass=mix(grass,vec3(.42,.31,.14),smoothstep(.62,.8,noise(P*.6+8.))*.6);
  vec3 dust=vec3(.52,.40,.26)*(.8+.25*r+.2*fine*near);dust=mix(dust,vec3(.62,.53,.40),smoothstep(.68,.74,noise(P*1.3))*near*.7);
  float rut=smoothstep(.9,.2,abs(abs(road)-2.6));dust*=1.-.14*rut*near;
  base=mix(dust,grass,smoothstep(4.6,7.2,abs(road)+(r-.5)*3.));base=mix(base,dust*.92,town);
  float steep=smoothstep(.86,.62,N.y);vec2 b=blocks(vec2(P.x+P.z,P.y*1.),vec2(2.2,1.05));vec3 wall=vec3(.52,.45,.33)*(.6+.55*b.y)*mix(.4,1.,b.x);base=mix(base,mix(wall,vec3(.42,.37,.28)*(.7+.5*f2),smoothstep(250.,500.,dist)),steep*(1.-town*.6));
  N=normalize(mix(bump(N,P,fine*.05*near+r*.12*near),bump(N,P,b.x*.22*near),steep));rough=.95;}
 else if(vMat==6){float w=noise(P*vec3(2.,7.,2.));base*=.65+.55*w;N=bump(N,P,w*.05*near);}
 else if(vMat==7){float w=noise(P*vec3(4.,1.2,4.)),q=noise(P*26.);base*=.78+.26*w+.12*q*near;thin=.15;N=bump(N,P,w*.05*near);}
 else if(vMat==8){thin=.12;rough=.6;base*=.94+.1*noise(P*7.);}
 else if(vMat==9){float w=noise(P*vec3(9.,2.,9.));base*=.6+.6*w;thin=.35;N=bump(N,P,w*.05*near);}
 else if(vMat==10){rough=.06;N=normalize(vec3(sin(P.x*3.+uTime*1.3)*.03,1.,cos(P.z*2.6+uTime)*.03));}
 else if(vMat==12){float w=noise(P*9.);base*=.75+.4*w;rough=.38;thin=.12;}
 else if(vMat==13){vec2 q=vec2(vUv.x*30.,vUv.y*15.);float over=step(.5,fract((floor(q.x)+floor(q.y))*.5));vec2 f=fract(q)-.5;float h=over>.5?1.-2.*abs(f.y):1.-2.*abs(f.x)*.8;base*=.45+.7*h;N=bump(N,P,h*.03);rough=.75;}
 else if(vMat==17){float g;base=embroidery(vUv,true,g);rough=.9-g;float w=noise(vec3(vUv*9.,3.));base*=.85+.25*w;}
 float hall=step(P.x,-115.95)*step(-177.3,P.x)*step(abs(P.z-AXZ),10.2)*step(143.9,P.y)*step(P.y,184.4),porch=step(P.x,-98.9)*step(-110.6,P.x)*step(abs(P.z-AXZ),45.1)*step(143.9,P.y);
 float NV=clamp(dot(N,Vw),.03,1.),NL=dot(N,uSun);float sh=(1.-hall)*shadowAt(P,G0*sign(dot(G0,uSun)+1e-4),vMat==5?.35:.14);
 vec3 amb=mix(uGnd*.8,mix(uHor,uZen,.42),N.y*.5+.5)*ao;
 amb*=1.-.45*porch;if(hall>.5)amb=hallAmbient(P)*(.6+.4*smoothstep(0.,2.5,10.-abs(P.z-AXZ)))*(.75+.25*N.y);
 vec3 diff=amb+uSunC*max(NL,0.)*sh+uSunC*thin*(max(-NL,0.)*.6*mix(.4,1.,sh)+.04);
 vec3 fd0=uFireP-P;float fire=(1.-hall)/(1.+dot(fd0,fd0)*.012);vec3 lampL=normalize(uLampP-P),lampK=uLampC*lightAt(P,uLampP,.03)*hall*lampSees(P);diff+=lampK*(max(dot(N,lampL),0.)*.85+.06);diff+=uFireC*fire*max(dot(N,normalize(fd0)),0.);
 vec3 F0=mix(vec3(.04),base,metal);float a=rough*rough;vec3 H=normalize(uSun+Vw);float nl=max(NL,0.),nh=clamp(dot(N,H),0.,1.),a2=a*a+.0005,dd=nh*nh*(a2-1.)+1.;
 float D=a2/(3.14159*dd*dd),vis=.25/(mix(nl,1.,a*.5)*mix(NV,1.,a*.5)+.01);vec3 F=F0+(1.-F0)*pow(1.-clamp(dot(H,Vw),0.,1.),5.);
 vec3 spec=uSunC*sh*F*min(D*vis,22.)*nl;
 {vec3 H2=normalize(lampL+Vw);float h2=clamp(dot(N,H2),0.,1.),d2=h2*h2*(a2-1.)+1.;spec+=lampK*(F0+(1.-F0)*.04)*min(a2/(3.14159*d2*d2)*.5,18.)*max(dot(N,lampL),0.);}
 vec3 R=reflect(-Vw,N);vec3 env=skyLite(normalize(mix(R,N,rough*.6)));env=mix(env,uGnd*1.2,smoothstep(.15,-.1,R.y)*.5)*(1.-.45*porch);if(hall>.5)env=hallMirror(P,R);
 vec3 Fe=F0+(max(vec3(1.-rough),F0)-F0)*pow(1.-NV,5.);
 vec3 col=base*(1.-metal)*diff*.85+spec+env*Fe*mix(.1+.5*(1.-rough),1.,metal)+base*metal*diff*.16;
 if(vMat==10)col=mix(col,env*.75+vec3(.01,.05,.06),.65);
 float fog=1.-exp(-pow(dist*uFog,1.35));vec3 fd=normalize(vec3(-Vw.x,.03,-Vw.z));col=mix(col,skyLite(fd)*.92,fog*(1.-hall));
 // L'encens remplit la maison : un voile de fumée, plus épais au loin et vers le haut.
 if(uSmoke>0.&&P.x<-157.2){float n=noise(P*.35+vec3(0.,-uTime*.25,uTime*.08))*.6+noise(P*.9+vec3(uTime*.1,-uTime*.4,0.))*.4;float k=(1.-exp(-length(uEye-P)*(.035+.07*n)))*smoothstep(0.,.55,uSmoke*1.6-(1.-clamp((P.y-144.)/40.,0.,1.)));col=mix(col,vec3(.62,.5,.4)*(.3+.5*n)+uLampC*lightAt(P,uLampP,.03)*.12,clamp(k,0.,.85));}
 o=vec4(min(col,vec3(30.)),1.);
}`;
    const shaders = Object.assign({}, B, { sceneVs, sceneFs });

    // --- Le relief ----------------------------------------------------------------------------------------------------------------------------------------------
    // Le long de la route, le sol suit la route ; sur les côtés, des collines en terrasses. La ville est sur une crête, le mont des Oliviers à l'est.
    const flatHalf = z => (z > 850 ? 66 : z > 800 ? mix(12, 66, smooth(812, 850, z)) : mix(12, 34, smooth(40, 20, Math.abs(z - 772))));
    function ground(x, z) {
        const zr = Math.max(-520, Math.min(980, z)), r = C.roadAt(zr), d = Math.abs(x - r.x), city = smooth(262, 236, z), field = smooth(800, 860, z);
        let y = r.y;
        if (city < 1) {
            const half = flatHalf(z), away = Math.max(0, d - half), side = x > r.x ? 1 : -1;
            // De quel côté la pente monte : la route suit le flanc des collines.
            const lean = (noise(z / 95 + 3, 2) - 0.5) * 2 * side;
            let h = smooth(0, 90, away) * (lean * 34 + (noise(x / 85 + 5, z / 85) - 0.42) * 30) + smooth(70, 420, away) * (noise(x / 260 + 2, z / 260 + 8) * 95 - 18 * (1 - field));
            const step = 4.2, q = h / step, k = Math.floor(q), f = q - k;
            const near = smooth(4, 18, away) * smooth(420, 200, away);
            h = mix(h, (k + smooth(0.72, 1, f)) * step, near);
            y = r.y + h * (1 - city);
        }
        if (city > 0) {
            const east = smooth(76, 190, x) * 62, west = smooth(-210, -330, x) * 26, behind = smooth(-520, -760, z) * -10;
            const olives = smooth(250, 520, x) * (120 + 40 * noise(z / 150, 4)) * smooth(560, 200, z);
            const upper = smooth(-60, -190, x) * 24 * smooth(-60, 120, z);
            y += city * (olives - east - west + behind + upper);
        }
        const far = Math.hypot(x, z - 300);
        return y + smooth(600, 1700, far) * noise(x / 420 + 7, z / 420 + 3) * 210;
    }
    function land() {
        const xs = [], zs = [], m = new M().style([1, 1, 1], MAT.ground);
        for (let k = -46; k <= 46; k++) { const a = Math.abs(k), s = Math.sign(k); xs.push(s * (a <= 30 ? a * 3.4 : 102 + Math.pow((a - 30) / 16, 2.3) * 3400 + (a - 30) * 9)); }
        for (let k = 14; k >= 1; k--) zs.push(975 + Math.pow(k / 14, 2.2) * 2600 + k * 8);
        for (let z = 975; z >= -20; z -= 4) zs.push(z);
        for (let k = 1; k <= 22; k++) zs.push(-20 - k * 26 - Math.pow(k / 22, 2.4) * 2800);
        zs.forEach(z => { const r = C.roadAt(Math.max(-520, Math.min(980, z))), px = r.x; xs.forEach(q => {
            // La grille suit la route : elle reste fine là où l'on marche.
            const x = q + px * smooth(500, 200, Math.abs(q)), e = 1.6, y = ground(x, z) - (z < 255 && z > -8 && Math.abs(x) < 9 ? 0.5 : 0);
            const n = G.V.norm([ground(x - e, z) - ground(x + e, z), 2 * e, ground(x, z - e) - ground(x, z + e)]);
            m.vertex([x, y, z], n, x - px, smooth(262, 240, z) * smooth(150, 60, Math.abs(x)) + smooth(26, 16, Math.hypot(x - px, z - 772)));
        }); });
        const w = xs.length;
        for (let a = 0; a < zs.length - 1; a++) for (let b = 0; b < w - 1; b++) m.quad(a * w + b, a * w + b + 1, (a + 1) * w + b + 1, (a + 1) * w + b);
        return m;
    }

    // --- Les plantes -----------------------------------------------------------------------------------------------------------------------------------------------
    // Une boule de feuillage bosselée.
    function blob(m, x, y, z, r, seed, flat) {
        const A = 9, H = 6, first = m.n;
        for (let h = 0; h <= H; h++) for (let a = 0; a <= A; a++) {
            const t = h / H * Math.PI, p = a / A * Math.PI * 2, d = [Math.sin(t) * Math.cos(p), Math.cos(t), Math.sin(t) * Math.sin(p)];
            const k = r * (0.82 + 0.36 * noise(seed * 9 + (a % A) * 1.3, h * 1.7 + seed * 3));
            m.vertex([x + d[0] * k, y + d[1] * k * (flat || 0.85), z + d[2] * k], d, 0, 0);
        }
        for (let h = 0; h < H; h++) for (let a = 0; a < A; a++) { const q = first + h * (A + 1) + a; m.quad(q, q + 1, q + A + 2, q + A + 1); }
    }
    function trunk(m, x, y, z, h, r, lean, seed) { m.tube([[x, y - 0.6, z], [x + lean * 0.2, y + h * 0.35, z + 0.1 * r], [x + lean * 0.6, y + h * 0.7, z], [x + lean, y + h, z + 0.2 * r]], t => r * (1.25 - 0.7 * t) * (1 + 0.15 * Math.sin(t * 9 + seed)), 6); }
    function oliveTree(m, x, y, z, s, rnd) {
        const l = (rnd() - 0.5) * s, seed = rnd();
        m.style(COL.bark, MAT.wood); trunk(m, x, y, z, 2.6 * s, 0.42 * s, l, seed * 9);
        m.style(COL.olive.map(q => q * (0.8 + rnd() * 0.4)), MAT.leaf);
        for (let k = 0; k < 4; k++) { const a = k * 1.8 + seed * 6; blob(m, x + l + Math.cos(a) * 1.15 * s, y + (3.2 + (k % 2) * 0.9) * s, z + Math.sin(a) * 1.15 * s, (1.35 + rnd() * 0.45) * s, seed + k); }
    }
    function cypress(m, x, y, z, s, rnd) { m.style(COL.bark, MAT.wood); trunk(m, x, y, z, 1.5, 0.25, 0, 1); m.style(COL.dark.map(q => q * (0.6 + rnd() * 0.25)), MAT.leaf); [0, 1, 2, 3].forEach(k => blob(m, x, y + (2 + k * 2.1) * s, z, (1.15 - k * 0.24) * s, rnd(), 1.7)); }
    // Les fruits pendent autour du feuillage : n fruits, celui du devant (vers le sud) est le premier mûr.
    function hang(m, x, y, z, r, n, draw) { for (let k = 0; k < n; k++) { const a = k * 2.399, h = ((k * 0.618) % 1) * 1.5 - 0.9; draw(x + Math.cos(a) * r, y + h * r * 0.75, z + Math.sin(a) * r, k); } }
    // L'endroit du premier fruit, là où l'on noue le jonc : à hauteur des yeux, côté sud.
    const FRUIT = {};
    function plants() {
        const m = new M(), rnd = random(77);
        const at = id => { const p = C.plant(id); return [p.x, ground(p.x, p.z), p.z]; };
        const stalks = (cx, cz, y, n, spread, ear, color, long) => {
            for (let k = 0; k < n; k++) {
                const a = k * 2.399, r = spread * Math.sqrt(k / n), x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, h = 1.9 + rnd() * 0.5, lx = (rnd() - 0.5) * 0.5, lz = (rnd() - 0.5) * 0.5;
                m.style(color, MAT.straw).tube([[x, y, z], [x + lx * 0.4, y + h * 0.6, z + lz * 0.4], [x + lx, y + h, z + lz]], 0.022, 3);
                m.tube([[x + lx, y + h, z + lz], [x + lx * 1.15, y + h + ear * 0.5, z + lz * 1.15], [x + lx * 1.4, y + h + ear, z + lz * 1.4]], t => 0.055 * Math.sin(Math.PI * Math.min(0.98, 0.15 + t * 0.85)), 4);
                if (long) for (let q = 0; q < 3; q++) m.tube([[x + lx * 1.1, y + h + ear * 0.4, z + lz * 1.1], [x + lx * 1.6 + (q - 1) * 0.12, y + h + ear + 0.45, z + lz * 1.6]], 0.008, 3);
            }
        };
        let p = at('barley'); stalks(p[0], p[2], p[1], 210, 3.4, 0.34, lin('#d8bd72'), true); FRUIT.barley = [p[0], p[1] + 2.2, p[2] + 3.3];
        p = at('wheat'); stalks(p[0], p[2], p[1], 230, 3.4, 0.42, lin('#d59f3e'), false); FRUIT.wheat = [p[0], p[1] + 2.3, p[2] + 3.3];
        p = at('olive'); oliveTree(m, p[0], p[1], p[2], 1.55, rnd); m.style(lin('#5b6b2a'), MAT.fruit); hang(m, p[0], p[1] + 5.2, p[2], 3.1, 46, (x, y, z) => m.ball(x, y, z, 0.13, 6, 1.35)); FRUIT.olive = [p[0], p[1] + 3.5, p[2] + 2.9];
        [[p[0], p[1] + 3.5, p[2] + 2.9]].forEach(f => { for (let k = 0; k < 7; k++) m.ball(f[0] + Math.sin(k * 2) * 0.22, f[1] - k * 0.09, f[2] + Math.cos(k * 2) * 0.16, 0.14, 7, 1.35); });
        // Le dattier : un tronc haut, des palmes en couronne, des régimes qui pendent bas.
        p = at('date'); m.style(COL.bark, MAT.wood).tube([[p[0], p[1] - 0.5, p[2]], [p[0] + 0.3, p[1] + 4, p[2]], [p[0] + 0.2, p[1] + 8, p[2]], [p[0], p[1] + 11.5, p[2]]], t => 0.62 - 0.16 * t + 0.05 * Math.sin(t * 90), 9);
        m.style(COL.palm, MAT.leaf);
        for (let k = 0; k < 22; k++) { const a = k * 2.399, up = 1.4 - (k / 22) * 2.4, L = 6.2; m.sheet((u, v) => { const r = u * L, w = (v - 0.5) * 1.5 * Math.sin(Math.PI * Math.min(1, 0.12 + u * 0.88)); return [p[0] + Math.cos(a) * r - Math.sin(a) * w, p[1] + 11.6 + up * u * 2.2 - u * u * 3.6 - Math.abs(w) * 0.5, p[2] + Math.sin(a) * r + Math.cos(a) * w]; }, 9, 4); }
        const bunch = (x, y, z, len, n) => { m.style(lin('#c98a2c'), MAT.straw).tube([[p[0], p[1] + 11.3, p[2]], [(p[0] + x) / 2, y + len + 0.6, (p[2] + z) / 2], [x, y + len, z], [x, y, z]], 0.06, 5); m.style(lin('#a2521c'), MAT.fruit); for (let k = 0; k < n; k++) { const a = k * 2.399, q = k / n; m.ball(x + Math.cos(a) * 0.36 * Math.sin(0.4 + q * 2.6), y + q * len, z + Math.sin(a) * 0.36 * Math.sin(0.4 + q * 2.6), 0.15, 6, 1.5); } };
        bunch(p[0] + 0.3, p[1] + 3.3, p[2] + 1.9, 5.6, 60); bunch(p[0] - 1.7, p[1] + 7.4, p[2] + 0.4, 2.2, 28); bunch(p[0] + 1.6, p[1] + 7.2, p[2] - 0.8, 2.2, 28); FRUIT.date = [p[0] + 0.3, p[1] + 3.7, p[2] + 2.2];
        const roundTree = (id, leaf, n, r, color, fruit) => {
            const q = at(id); m.style(COL.bark, MAT.wood); trunk(m, q[0], q[1], q[2], 2.6, 0.36, 0.3, 3); trunk(m, q[0] + 0.3, q[1] + 0.4, q[2], 2.6, 0.22, -0.9, 5);
            m.style(leaf, MAT.leaf); for (let k = 0; k < 6; k++) { const a = k * 1.05 + 0.3; blob(m, q[0] + Math.cos(a) * 1.7, q[1] + 4 + (k % 3) * 0.8, q[2] + Math.sin(a) * 1.7, 1.75, k * 0.37 + q[0] * 0.01); }
            m.style(color, MAT.fruit); hang(m, q[0], q[1] + 4.5, q[2], 3.35, n, fruit); fruit(q[0] + 0.1, q[1] + 3.5, q[2] + 3.45, 0); FRUIT[id] = [q[0] + 0.1, q[1] + 3.6, q[2] + 3.5];
        };
        const pom = (x, y, z, r) => { m.ball(x, y, z, r, 10); m.lathe(x, z, [[r * 0.3, y - r * 0.9], [r * 0.24, y - r * 1.15], [r * 0.42, y - r * 1.5]], 7); };
        roundTree('pomegranate', lin('#5d8a3a'), 20, 0.4, lin('#c22a1e'), (x, y, z) => pom(x, y, z, 0.36));
        roundTree('fig', lin('#4f8037'), 24, 0.3, lin('#5a2b52'), (x, y, z) => m.lathe(x, z, [[0, y - 0.3], [0.2, y - 0.24], [0.27, y - 0.06], [0.2, y + 0.14], [0.07, y + 0.32], [0.04, y + 0.42]], 8));
        roundTree('apple', lin('#5a8f3d'), 22, 0.3, lin('#c9341f'), (x, y, z) => m.ball(x, y, z, 0.3, 9, 0.92));
        roundTree('almond', lin('#7d9a55'), 26, 0.2, lin('#a99a62'), (x, y, z) => m.ball(x, y, z, 0.2, 7, 1.5));
        // La vigne sur sa treille.
        p = at('grape'); m.style(COL.wood, MAT.wood); [-4, 0, 4].forEach(d => m.rod([p[0] + d, p[1], p[2]], [p[0] + d, p[1] + 4.6, p[2]], 0.15, 6)); m.rod([p[0] - 4.6, p[1] + 4.5, p[2]], [p[0] + 4.6, p[1] + 4.5, p[2]], 0.12, 6); m.tube([[p[0] - 3.4, p[1], p[2] - 0.3], [p[0] - 3.2, p[1] + 2, p[2]], [p[0] - 2, p[1] + 4.3, p[2]], [p[0] + 3.8, p[1] + 4.7, p[2]]], 0.17, 6);
        m.style(lin('#5e8f34'), MAT.leaf); for (let k = 0; k < 9; k++) blob(m, p[0] - 4.2 + k * 1.05, p[1] + 4.7 + Math.sin(k * 2) * 0.25, p[2] + Math.cos(k * 3) * 0.4, 0.95, k * 0.71);
        const grapes = (x, y, z, s) => { m.style(lin('#4b1f4a'), MAT.fruit); for (let k = 0; k < 26; k++) { const q = k / 26, a = k * 2.399; m.ball(x + Math.cos(a) * 0.3 * s * (1 - q * 0.85), y - q * 1.15 * s, z + Math.sin(a) * 0.3 * s * (1 - q * 0.85), 0.13 * s, 6); } };
        [-3, -1.6, 1.5, 3].forEach((d, k) => grapes(p[0] + d, p[1] + 3.9 - (k % 2) * 0.2, p[2] + 0.5 * (k % 2 ? 1 : -1), 1)); grapes(p[0], p[1] + 3.9, p[2] + 0.75, 1.15); FRUIT.grape = [p[0], p[1] + 3.5, p[2] + 0.8];
        return m;
    }
    // Le jonc noué, avec sa boucle ; posé là où est le premier fruit.
    function reed() {
        const m = new M().style(lin('#9dbb4a'), MAT.straw), p = [], q = [];
        for (let k = 0; k <= 14; k++) { const a = k / 14 * Math.PI * 2; p.push([Math.cos(a) * 0.46, 0.05 * Math.sin(a * 2), Math.sin(a) * 0.46]); q.push([Math.sin(a) * 0.34 * Math.cos(a * 0.5), 0.3 * Math.sin(a), 0.48 + 0.05 * Math.cos(a)]); }
        return m.tube(p, 0.05, 6).tube(q, 0.04, 6).tube([[0, 0, 0.47], [0.16, -0.35, 0.56], [0.12, -0.7, 0.5]], 0.035, 5).tube([[0, 0, 0.47], [-0.14, -0.3, 0.56], [-0.2, -0.6, 0.5]], 0.035, 5);
    }
    // Le long de la route : des oliviers sur les terrasses, des cyprès, des herbes, des pierres.
    function wild(z0, z1, seed) {
        const m = new M(), rnd = random(seed), n = Math.round((z0 - z1) * 0.42);
        for (let k = 0; k < n; k++) {
            const z = z1 + rnd() * (z0 - z1), side = rnd() < 0.5 ? -1 : 1, near = flatHalf(z), x = C.roadAt(z).x + side * (near + 5 + Math.pow(rnd(), 1.5) * 150);
            if (x > -240 && z < 275 || Math.abs(ground(x + 1.4, z) - ground(x - 1.4, z)) > 2.6) continue;
            if (rnd() < 0.86) oliveTree(m, x, ground(x, z), z, 1.05 + rnd() * 0.75, rnd); else cypress(m, x, ground(x, z), z, 1.3 + rnd() * 0.6, rnd);
        }
        for (let k = 0; k < (z0 - z1) * 3.2; k++) {
            const z = z1 + rnd() * (z0 - z1), side = rnd() < 0.5 ? -1 : 1, x = C.roadAt(z).x + side * (6.8 + Math.pow(rnd(), 1.4) * 34), y = ground(x, z);
            if (Math.abs(z - 772) < 26 && Math.abs(x - 24) < 27) continue;
            if (rnd() < 0.16) { const r = 0.25 + rnd() * 0.55; m.style([0.5, 0.44, 0.33], MAT.plaster).ball(x, y + r * 0.25, z, r, 6, 0.7); continue; }
            const bloom = rnd(); m.style(bloom < 0.1 ? lin('#c8402a') : bloom < 0.18 ? lin('#d9b73a') : mixCol([0.2, 0.24, 0.07], [0.42, 0.34, 0.13], rnd()), MAT.straw);
            for (let q = 0; q < 5; q++) { const a = rnd() * 6.28, h = 0.55 + rnd() * 0.75, s = 0.07; m.sheet((u, v) => [x + Math.cos(a) * (0.12 + u * u * 0.4) + Math.sin(a) * (v - 0.5) * s * 2 * (1 - u * 0.9), y - 0.1 + u * h, z + Math.sin(a) * (0.12 + u * u * 0.4) - Math.cos(a) * (v - 0.5) * s * 2 * (1 - u * 0.9)], 2, 1); }
        }
        return m;
    }
    const mixCol = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];

    // --- Les maisons ---------------------------------------------------------------------------------------------------------------------------------------------------
    // Une maison à toit plat : `face` : le côté de la rue (-1 : la porte regarde vers l'ouest, +1 : vers l'est, 0 : vers le sud).
    function house(m, x, z, w, d, h, y, face, rnd) {
        const tone = 0.84 + rnd() * 0.3, col = (rnd() < 0.5 ? COL.stone : COL.plaster).map(q => q * tone), mat = rnd() < 0.4 ? MAT.rubble : MAT.plaster;
        m.style(col, mat).box(x - w / 2, y - 16, z - d / 2, x + w / 2, y + h, z + d / 2);
        // Le parapet du toit (Deutéronome 22:8).
        [[x - w / 2, z - d / 2, x + w / 2, z - d / 2 + 0.6], [x - w / 2, z + d / 2 - 0.6, x + w / 2, z + d / 2], [x - w / 2, z - d / 2, x - w / 2 + 0.6, z + d / 2], [x + w / 2 - 0.6, z - d / 2, x + w / 2, z + d / 2]].forEach(r => m.box(r[0], y + h, r[1], r[2], y + h + 1.6, r[3]));
        if (rnd() < 0.45) m.box(x - w * 0.42, y + h, z - d * 0.42, x + w * 0.05, y + h + 5 + rnd() * 2, z + d * 0.3);
        const dark = [0.035, 0.025, 0.02], hole = (a, y0, hw, hh, wood, south) => { const e = 0.07; if (face && !south) { const X = x + face * w / 2; m.style(COL.pale, MAT.plaster).box(X - e, y0 - 0.2, z + a - hw - 0.3, X + e * 1.5 * face + e, y0 + hh + 0.4, z + a + hw + 0.3); m.style(wood ? COL.wood.map(q => q * 0.6) : dark, wood ? MAT.wood : MAT.plain).box(X - e, y0, z + a - hw, X + face * 0.2 + e * 0, y0 + hh, z + a + hw); } else { const Z = z + d / 2; m.style(COL.pale, MAT.plaster).box(x + a - hw - 0.3, y0 - 0.2, Z - e, x + a + hw + 0.3, y0 + hh + 0.4, Z + e * 1.6); m.style(wood ? COL.wood.map(q => q * 0.6) : dark, wood ? MAT.wood : MAT.plain).box(x + a - hw, y0, Z - e, x + a + hw, y0 + hh, Z + 0.2); } };
        const span = (face ? d : w) / 2 - 2.2;
        if (face !== null) { hole((rnd() - 0.5) * span, y, 1.1, 4.2, true); for (let q = -span; q <= span; q += 4.4) if (rnd() < 0.6) hole(q, y + h - 4.6, 0.55, 1.7, false); }
        // Du côté sud, d'où l'on arrive, jamais de mur nu.
        if (face !== 0) for (let q = -w / 2 + 2; q <= w / 2 - 1.5; q += 3.6) { if (rnd() < 0.75) hole(q, y + h - 4.4, 0.5, 1.6, false, true); if (rnd() < 0.35) hole(q, y + 3.4, 0.5, 1.5, false, true); }
    }
    function awning(m, x, z, y, side, rnd) {
        const c = [lin('#a63a2a'), lin('#2f5f8f'), lin('#c79a3a'), lin('#5a7a45'), lin('#efe3c8')][Math.floor(rnd() * 5)], w = 5 + rnd() * 2;
        m.style(COL.wood, MAT.wood).rod([x, y, z - w / 2], [x, y + 4.6, z - w / 2], 0.1, 5).rod([x, y, z + w / 2], [x, y + 4.6, z + w / 2], 0.1, 5);
        m.style(c, MAT.cloth).sheet((u, v) => [x + side * u * 3.4, y + 4.6 + u * 1.3 - 0.35 * Math.sin(v * Math.PI) * (1 - u), z + (v - 0.5) * w], 3, 6, () => [100, 0]);
        // L'étal : des jarres, des étoffes ou des paniers.
        m.style(COL.wood, MAT.wood).box(x + side * 0.7, y - 0.3, z - w / 2 + 0.5, x + side * 2.3, y + 1.7, z + w / 2 - 0.5);
        const kind = rnd();
        for (let q = -w / 2 + 1.1; q < w / 2 - 0.8; q += 0.95) {
            const cx = x + side * 1.5, cz = z + q;
            if (kind < 0.4) m.style(COL.rust.map(k => k * (0.8 + rnd() * 0.5)), MAT.plaster).lathe(cx, cz, [[0, y + 1.7], [0.2, y + 1.7], [0.38, y + 2.15], [0.3, y + 2.5], [0.14, y + 2.65], [0.2, y + 2.85]], 9);
            else if (kind < 0.7) m.style([lin('#7a2b45'), lin('#28508c'), lin('#d8c79f'), lin('#8a5a2a')][Math.floor(rnd() * 4)], MAT.cloth).box(cx - 0.6, y + 1.7, cz - 0.4, cx + 0.6, y + 2 + rnd() * 0.5, cz + 0.4, 0.08);
            else { m.style(COL.wicker, MAT.wicker).lathe(cx, cz, [[0, y + 1.7], [0.32, y + 1.7], [0.44, y + 2.1]], 9); m.style([lin('#c9341f'), lin('#8aa63a'), lin('#d9a441')][Math.floor(rnd() * 3)], MAT.fruit); for (let k = 0; k < 6; k++) m.ball(cx + Math.cos(k * 1.05) * 0.2, y + 2.15 + (k % 2) * 0.1, cz + Math.sin(k * 1.05) * 0.2, 0.16, 5); }
        }
    }
    function town() {
        const m = new M(), rnd = random(31), c = C.HALTS[0].at;
        for (let k = 0; k < 15; k++) { const a = k / 15 * Math.PI * 2 + 0.1, r = 37 + rnd() * 5, x = c[0] + Math.cos(a) * r, z = c[1] + Math.sin(a) * r; if (Math.abs(x - C.roadAt(z).x) < 13) continue; const w = 9 + rnd() * 4, d = 9 + rnd() * 4; house(m, x, z, w, d, 7 + rnd() * 3.5, Math.min(ground(x, z), ground(c[0], c[1])) , Math.abs(Math.cos(a)) > 0.5 ? -Math.sign(Math.cos(a)) : Math.sin(a) < 0 ? 0 : null, rnd); }
        // Le puits de la place, et les nattes de la nuit.
        const y = ground(c[0] + 12, c[1] - 6); m.style(COL.stone, MAT.stone).lathe(c[0] + 12, c[1] - 6, [[2.1, y - 0.5], [2.1, y + 1.7], [1.6, y + 1.7], [1.6, y + 0.4]], 18); m.style([0.03, 0.06, 0.07], MAT.water).lathe(c[0] + 12, c[1] - 6, [[0, y + 0.8], [1.6, y + 0.8]], 14);
        return m;
    }
    const mats = () => { const m = new M(), rnd = random(8), c = C.HALTS[0].at; for (let k = 0; k < 9; k++) { const a = k * 0.75 + 0.5, r = 11 + (k % 3) * 2.6, x = c[0] + Math.cos(a) * r, z = c[1] + Math.sin(a) * r, y = ground(x, z); m.style([lin('#8c4a34'), lin('#3f5f7d'), lin('#b48a4a')][k % 3], MAT.cloth).box(x - 1, y - 0.2, z - 1.9, x + 1, y + 0.14, z + 1.9, 0.06, rnd() * 3); m.style(COL.white, MAT.cloth).box(x - 0.7, y, z - 1.7, x + 0.7, y + 0.42, z - 1, 0.15, rnd() * 0.3); } return m; };

    // --- Jérusalem --------------------------------------------------------------------------------------------------------------------------------------------------------------
    const WALLZ = 258;
    function battlement(m, x0, z0, x1, z1, y, t) { const len = Math.hypot(x1 - x0, z1 - z0), n = Math.round(len / 3.2); for (let k = 0; k < n; k++) { const u = (k + 0.5) / n, x = mix(x0, x1, u), z = mix(z0, z1, u); m.box(x - (x1 !== x0 ? 0.9 : t), y, z - (z1 !== z0 ? 0.9 : t), x + (x1 !== x0 ? 0.9 : t), y + 1.8, z + (z1 !== z0 ? 0.9 : t)); } }
    function cityWalls() {
        const m = new M().style(COL.stone, MAT.stone), y = ground(0, WALLZ), top = y + 22;
        // La porte et ses deux tours ; puis les murailles, au sud, à l'est et à l'ouest.
        [-1, 1].forEach(s => { m.box(s * 8, y - 10, WALLZ - 7, s * 24, top + 9, WALLZ + 7); battlement(m, s * 8, WALLZ + 6, s * 24, WALLZ + 6, top + 9, 0.8); battlement(m, s * 8, WALLZ - 6, s * 24, WALLZ - 6, top + 9, 0.8); });
        m.box(-8, y + 15, WALLZ - 5, 8, top + 3, WALLZ + 5); battlement(m, -8, WALLZ + 4, 8, WALLZ + 4, top + 3, 0.8);
        // L'arc de la porte.
        m.sheet((u, v) => { const a = Math.PI * u; return [Math.cos(a) * 8, y + 8 + Math.sin(a) * 7, WALLZ + 5 - v * 10]; }, 16, 1);
        [1, -1].forEach(f => m.sheet((u, v) => { const a = Math.PI * u; return [Math.cos(a) * 8, mix(y + 8 + Math.sin(a) * 7, y + 15.2, v), WALLZ + f * 5]; }, 16, 1));
        m.box(24, y - 60, WALLZ - 3, 78, top, WALLZ + 3); battlement(m, 24, WALLZ + 2.4, 78, WALLZ + 2.4, top, 0.6);
        m.box(-235, y - 20, WALLZ - 3, -24, top, WALLZ + 3); battlement(m, -235, WALLZ + 2.4, -24, WALLZ + 2.4, top, 0.6);
        m.box(74, y - 70, 0, 80, top + 8, WALLZ + 3); battlement(m, 79, 0, 79, WALLZ, top + 8, 0.6);
        m.box(-240, y - 30, -40, -234, top + 22, WALLZ + 3); battlement(m, -238, -40, -238, WALLZ, top + 22, 0.6);
        [[78, 200], [78, 120], [78, 50], [-236, 200], [-236, 110], [-130, WALLZ], [-190, WALLZ], [-76, WALLZ]].forEach(q => { const h = ground(Math.min(74, q[0]), q[1]) + 32; m.box(q[0] - 7, h - 90, q[1] - 7, q[0] + 7, h, q[1] + 7); battlement(m, q[0] - 7, q[1] + 6, q[0] + 7, q[1] + 6, h, 0.6); battlement(m, q[0] + 6, q[1] - 7, q[0] + 6, q[1] + 7, h, 0.6); });
        // Les battants de bois, ouverts.
        m.style(COL.wood.map(q => q * 0.7), MAT.wood); [-1, 1].forEach(s => m.box(s * 7.2, y, WALLZ - 13, s * 7.7, y + 12, WALLZ - 5));
        return m;
    }
    function street() {
        const m = new M(), rnd = random(19);
        m.style(COL.pale, MAT.paving).sheet((u, v) => { const z = 266 - u * 238; return [(v - 0.5) * 17, C.roadAt(z).y + 0.02, z]; }, 80, 4);
        // Les maisons de la rue, des deux côtés, et leurs étals.
        [-1, 1].forEach(s => { for (let z = 238; z > 44;) { const d = 11 + rnd() * 5, w = 11 + rnd() * 5; z -= d / 2 + 0.3; const y = C.roadAt(z).y - 0.4, x = s * (9.4 + w / 2); house(m, x, z, w, d, 9 + rnd() * 6, y, -s, rnd); if (rnd() < 0.72) awning(m, s * 6.9, z + (rnd() - 0.5) * 2, y + 0.4, s, rnd); z -= d / 2 + (rnd() < 0.16 ? 4 : 0.4); } });
        return m;
    }
    function quarter(x0, x1, seed) {
        const m = new M(), rnd = random(seed);
        for (let x = x0; x < x1; x += 15.5) for (let z = 240; z > (x < -40 ? -8 : 36); z -= 15) { if (rnd() < 0.09) { if (rnd() < 0.6) cypress(m, x, ground(x, z), z, 1.6, rnd); continue; } const cx = x + (rnd() - 0.5) * 3, cz = z + (rnd() - 0.5) * 3; house(m, cx, cz, 11 + rnd() * 4, 11 + rnd() * 3.5, 8 + rnd() * 8, ground(cx, cz), 0, rnd); }
        return m;
    }

    // --- Le mont du Temple -----------------------------------------------------------------------------------------------------------------------------------------------------
    const L = C.LEVEL, AX = C.AXIS;
    const column = (m, x, z, y, h, r) => { m.lathe(x, z, [[0, y], [r * 1.5, y], [r * 1.5, y + r * 0.6], [r * 1.05, y + r], [r, y + r * 1.4], [r * 0.9, y + h - r * 3], [r * 1.05, y + h - r * 2.6], [r * 1.5, y + h - r * 0.7]], 10); m.box(x - r * 1.6, y + h - r * 0.7, z - r * 1.6, x + r * 1.6, y + h, z + r * 1.6); };
    function mount() {
        const m = new M().style(COL.pale, MAT.stone), W = 250, y = L.mount;
        // Les grands murs de soutènement, avec leurs pilastres dans le haut.
        m.box(-W, 20, -500, W, y - 0.05, -1);
        for (let x = -W + 4; x < W; x += 9) m.box(x, y - 12, -1.2, x + 4.5, y, 0.2);
        for (let z = -496; z < 0; z += 9) { m.box(W - 0.2, y - 12, z, W + 1.2, y, z + 4.5); m.box(-W - 1.2, y - 12, z, -W + 0.2, y, z + 4.5); }
        // Les portes de 'Houlda : la triple, à l'est, par où l'on entre ; la double, à l'ouest, par où l'on sort.
        const gy = C.roadAt(0).y, arch = (x, w, h) => { m.style(COL.marble, MAT.marble).box(x - w / 2 - 1, gy, -1.2, x - w / 2, gy + h * 0.72, 0.5).box(x + w / 2, gy, -1.2, x + w / 2 + 1, gy + h * 0.72, 0.5); m.sheet((u, v) => { const a = Math.PI * u, r = w / 2 + v; return [x + Math.cos(a) * r, gy + h * 0.72 + Math.sin(a) * r * 0.72, 0.5]; }, 14, 1); m.style([0.02, 0.016, 0.013], MAT.plain).box(x - w / 2, gy - 0.4, -0.95, x + w / 2, gy + h * 0.72, 0.06); m.sheet((u, v) => { const a = Math.PI * u, r = w / 2 * v; return [x + Math.cos(a) * r, gy + h * 0.72 + Math.sin(a) * r * 0.72, 0.07]; }, 14, 1); };
        [-11, 0, 11].forEach(x => arch(x, 8, 14)); [-122, -111].forEach(x => arch(x, 8, 14));
        // Les grandes marches du sud.
        m.style(COL.pale, MAT.paving);
        for (let k = 0; k < 15; k++) { const z1 = 31 - k * 2, h = C.roadAt(z1 - 2).y; m.box(-34, h - 8, 0, 34, h, z1); }
        for (let k = 0; k < 10; k++) { const h = gy - k * 0.7; m.box(-136, h - 12, 0, -96, h, 3 + k * 2); }
        // Le dallage.
        m.style(COL.pale, MAT.paving).sheet((u, v) => [mix(-W, W, v), y, -500 * u], 10, 10);
        // La sortie du passage de 'Houlda : une trémie bordée d'un muret.
        m.style([0.02, 0.016, 0.013], MAT.plain).box(-6, y - 0.1, -57, 6, y + 0.02, -49); m.style(COL.pale, MAT.stone).box(-7.4, y, -57, -6, y + 2.2, -48).box(6, y, -57, 7.4, y + 2.2, -48);
        return m;
    }
    function porticos() {
        const m = new M().style(COL.marble, MAT.marble), y = L.mount;
        // Le portique royal, au sud : quatre rangs de colonnes, une nef plus haute.
        [-6, -18, -34, -46].forEach((z, k) => { for (let x = -238; x <= 238; x += 14) { if (k === 3 && Math.abs(x) < 8) continue; column(m, x, z, y, k === 1 || k === 2 ? 27 : 18, 1.35); } });
        m.style(COL.pale, MAT.stone).box(-245, y + 18, -48, 245, y + 20.5, -33).box(-245, y + 18, -19, 245, y + 20.5, -3).box(-245, y + 27, -36, 245, y + 30, -16);
        m.style(COL.rust, MAT.wood).sheet((u, v) => [mix(-246, 246, u), y + 30 + 6 * (1 - Math.abs(v * 2 - 1)), -37 + v * 22], 2, 4);
        // Les portiques de l'est, du nord et de l'ouest.
        m.style(COL.marble, MAT.marble);
        [[236, 1], [-238, -1]].forEach(q => { for (let z = -62; z > -492; z -= 15) column(m, q[0], z, y, 17, 1.2); }); for (let x = -222; x < 236; x += 15) column(m, x, -486, y, 17, 1.2);
        m.style(COL.pale, MAT.stone).box(233, y + 17, -498, 249, y + 20, -50).box(-249, y + 17, -498, -235, y + 20, -50).box(-249, y + 17, -498, 249, y + 20, -483);
        m.box(247, y, -499, 250, y + 18, -48).box(-250, y, -499, -247, y + 18, -48).box(-250, y, -500, 250, y + 18, -497);
        return m;
    }
    function soregPart() {
        const m = new M().style(COL.marble, MAT.marble), y = L.mount, rail = (x0, z0, x1, z1) => { const len = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(len / 7)); for (let k = 0; k <= n; k++) { const x = mix(x0, x1, k / n), z = mix(z0, z1, k / n); m.box(x - 0.45, y, z - 0.45, x + 0.45, y + 1.9, z + 0.45); } m.box(Math.min(x0, x1) - 0.2, y + 1.35, Math.min(z0, z1) - 0.2, Math.max(x0, x1) + 0.2, y + 1.67, Math.max(z0, z1) + 0.2).box(Math.min(x0, x1) - 0.12, y + 0.3, Math.min(z0, z1) - 0.12, Math.max(x0, x1) + 0.12, y + 1.4, Math.max(z0, z1) + 0.12); };
        rail(141, -401.5, 141, AX - 7); rail(141, AX + 7, 141, -233.5); rail(-216.5, -233.5, 141, -233.5); rail(-216.5, -401.5, 141, -401.5); rail(-216.5, -401.5, -216.5, -233.5);
        return m;
    }
    // Un mur de cour, avec une porte de dix coudées sur vingt au milieu, s'il y en a une.
    function courts() {
        const m = new M().style(COL.marble, MAT.marble), wt = L.women, H = 28;
        // Le terre-plein des cours, ses douze marches à l'est ; plus haut, celui de la cour d'Israël et des cohanim.
        m.style(COL.pale, MAT.paving).box(-205, L.mount - 1, -385, 117, wt, -250);
        for (let k = 0; k < 12; k++) m.box(116, L.mount - 1, AX - 40, 127 - (k * 0.5) - 0.0, L.mount + (k + 1) * 0.5, AX + 40);
        m.box(-205, wt - 1, -385, -18, L.israel, -250).box(-205, wt, -385, -29, L.priests, -250);
        // L'estrade des Lévites, devant la cour des cohanim (Middot 2:6).
        [-1, 1].forEach(s => [0, 1, 2].forEach(k => m.box(-29, L.israel, AX + s * 9, -27.4 + -0.5 * k + 0.5, L.israel + 1 + k * 0.5, AX + s * 52)));
        // Les quinze marches en demi-cercle.
        for (let k = 0; k < 15; k++) { const r = 12 - k * 0.5, y0 = wt + k * 0.5; m.sheet((u, v) => { const a = -Math.PI / 2 + Math.PI * u, q = v < 0.5 ? r : r * (2 - 2 * v), h = v < 0.5 ? y0 + v : y0 + 0.5; return [-18 + Math.cos(a) * q, h, AX + Math.sin(a) * q]; }, 24, 4); }
        const wall = (x0, z0, x1, z1, y, h) => { m.style(COL.marble, MAT.marble).box(x0, y - 7, z0, x1, y + h, z1); battlement(m, x1 - x0 > z1 - z0 ? x0 : (x0 + x1) / 2, x1 - x0 > z1 - z0 ? (z0 + z1) / 2 : z0, x1 - x0 > z1 - z0 ? x1 : (x0 + x1) / 2, x1 - x0 > z1 - z0 ? (z0 + z1) / 2 : z1, y + h, 1.4); };
        const gate = (x0, x1, y, h, metal) => {
            [[-385, AX - 5], [AX + 5, -250]].forEach(q => wall(x0, q[0], x1, q[1], y, h));
            m.style(COL.marble, MAT.marble).box(x0 - 0.6, y + 20, AX - 8.5, x1 + 0.6, y + h + 5, AX + 8.5); battlement(m, x1, AX - 8.5, x1, AX + 8.5, y + h + 5, 0.8);
            [-1, 1].forEach(s => m.box(x0 - 0.8, y - 1, AX + s * 6.8 - 1.8, x1 + 0.8, y + h + 5, AX + s * 6.8 + 1.8));
            m.style(metal === 'gold' ? COL.gold : COL.copper, metal === 'gold' ? MAT.gold : MAT.copper); [-1, 1].forEach(s => { m.box(x0 - 5, y, AX + s * 5 - 0.25, x0 + 0.4, y + 19.6, AX + s * 5 + 0.25); for (let q = 0; q < 5; q++) [-1.4, -3.6].forEach(dx => m.box(x0 + dx - 0.8, y + 1.2 + q * 3.7, AX + s * 4.7 - 0.2 * 1, x0 + dx + 0.8, y + 4 + q * 3.7, AX + s * 4.7 + 0.2, 0.12)); });
            m.box(x1 - 0.2, y + 19.6, AX - 5.6, x1 + 0.9, y + 21, AX + 5.6, 0.1).box(x1 - 0.2, y, AX - 5.9, x1 + 0.9, y + 20, AX - 5, 0.1).box(x1 - 0.2, y, AX + 5, x1 + 0.9, y + 20, AX + 5.9, 0.1);
        };
        gate(117, 122, wt, H, 'gold'); gate(-23, -18, L.israel, H - 4, 'copper');
        wall(-205, -255, 122, -250, wt, H); wall(-205, -385, 122, -380, wt, H); wall(-205, -385, -200, -250, wt, H);
        // Les quatre salles à ciel ouvert des coins.
        [[77, 117], [-18, 22]].forEach(x => [[-290, -255], [-380, -345]].forEach(z => { const e = 1.6, top = 14; m.style(COL.pale, MAT.stone); m.box(x[0], wt, z[0], x[1], wt + top, z[0] + e).box(x[0], wt, z[1] - e, x[1], wt + top, z[1]).box(x[0], wt, z[0], x[0] + e, wt + top, z[1]).box(x[1] - e, wt, z[0], x[1], wt + top, z[1]); m.style(COL.wood.map(q => q * 0.6), MAT.wood); const f = z[0] < AX ? z[1] : z[0]; m.box((x[0] + x[1]) / 2 - 2.5, wt, f - 0.3, (x[0] + x[1]) / 2 + 2.5, wt + 9, f + 0.3); }));
        return m;
    }
    function altar() {
        const A = C.ALTAR, m = new M(), y = L.priests, cx = (A.x0 + A.x1) / 2, cz = (A.z0 + A.z1) / 2, white = lin('#f6f1e6');
        const tier = (h, y0, y1) => m.box(cx - h, y0, cz - h, cx + h, y1, cz + h, 0.12);
        m.style(white, MAT.plaster); tier(16, y - 0.5, y + 1); tier(15, y + 1, y + 6); tier(14, y + 6, y + 9);
        [-1, 1].forEach(a => [-1, 1].forEach(b => m.box(cx + a * 13.5 - 0.5, y + 9, cz + b * 13.5 - 0.5, cx + a * 13.5 + 0.5, y + 10, cz + b * 13.5 + 0.5, 0.06)));
        // Le fil rouge à mi-hauteur (Middot 3:1).
        m.style(lin('#a8231c'), MAT.cloth).box(cx - 15.06, y + 4.85, cz - 15.06, cx + 15.06, y + 5.1, cz + 15.06);
        // La rampe, sans marches.
        const r = A.ramp; m.style(white, MAT.plaster).sheet((u, v) => [mix(r.x0, r.x1, v), y + 9 * (1 - u), mix(cz + 14, r.z1, u)], 14, 6);
        [r.x0, r.x1].forEach(x => m.sheet((u, v) => [x, y + 9 * (1 - u) * v, mix(cz + 14, r.z1, u)], 14, 4));
        m.style(COL.wood.map(q => q * 0.45), MAT.wood); for (let k = 0; k < 7; k++) { m.rod([cx - 7, y + 9.4, cz - 6 + k * 2], [cx + 7, y + 9.4, cz - 6 + k * 2], 0.5, 6); m.rod([cx - 6 + k * 2, y + 10.2, cz - 7], [cx - 6 + k * 2, y + 10.2, cz + 7], 0.5, 6); }
        // La cuve, entre l'oulam et l'autel, vers le sud (Middot 3:6).
        m.style(COL.copper, MAT.copper).lathe(-84, -298, [[0, y], [2, y], [2, y + 0.4], [0.8, y + 1], [0.7, y + 2], [2.6, y + 3], [3, y + 4.6], [2.8, y + 4.6], [2.4, y + 4.1]], 22); m.style([0.03, 0.1, 0.12], MAT.water).lathe(-84, -298, [[0, y + 4.2], [2.6, y + 4.2]], 18);
        return m;
    }
    function sanctuary() {
        const m = new M(), y0 = L.priests, y = L.ulam, xf = -94, H = C.HOUSE, marble = () => m.style(COL.marble, MAT.marble), gold = () => m.style(COL.gold, MAT.gold), z = AX, top = y + 100;
        marble();
        // Les douze marches de l'oulam, puis la façade de cent coudées, percée d'une entrée de vingt sur quarante.
        for (let k = 0; k < 12; k++) m.box(-112, y0 - 1, z - 50 + k * 0.6, -76 - k * 1.45, y0 + (k + 1) * 0.5, z + 50 - k * 0.6);
        m.box(H.ulam, y, z - 50, xf, top, z - 10).box(H.ulam, y, z + 10, xf, top, z + 50).box(H.ulam, y + 40, z - 10, xf, top, z + 10);
        // L'oulam : onze coudées de profondeur, ses deux murs des bouts, son plafond ; puis le mur du Sanctuaire, percé de sa porte.
        m.box(H.holy, y, z - 50, H.ulam, top, z - 45).box(H.holy, y, z + 45, H.ulam, top, z + 50).box(H.holy, y + 90, z - 45, H.ulam, top, z + 45);
        m.box(H.holy, y - 6, z - 45, H.wall, y + 90, z - 5).box(H.holy, y - 6, z + 5, H.wall, y + 90, z + 45).box(H.holy, y + 20, z - 5, H.wall, y + 90, z + 5);
        m.style(COL.pale, MAT.paving).box(H.end, y - 6, z - 49, xf + 0.2, y + 0.02, z + 49); marble();
        // Quatre colonnes engagées, une corniche et des couronnements d'or.
        [-41, -20, 20, 41].forEach(d => { marble(); m.lathe(xf + 0.4, z + d, [[4, y], [4, y + 2], [3.2, y + 3], [3, y + 5], [2.7, y + 72], [3.4, y + 73.5]], 18); gold(); m.lathe(xf + 0.4, z + d, [[3.1, y + 72], [3.5, y + 74], [3.1, y + 75], [4.4, y + 79], [4.6, y + 80]], 18); m.lathe(xf + 0.4, z + d, [[3.35, y + 3], [3.5, y + 3.7], [3.2, y + 4.6]], 18); });
        marble(); m.box(xf - 1, y + 80, z - 51.5, xf + 5.4, y + 84, z + 51.5, 0.2); gold(); m.box(xf - 1, y + 84, z - 52.2, xf + 6.2, y + 85.4, z + 52.2, 0.2).box(xf - 0.5, y + 96.6, z - 51, xf + 1.6, y + 98.4, z + 51, 0.2);
        [-1, 1].forEach(s => m.box(xf - 0.5, y, z + s * 11.2 - 1.2, xf + 1.2, y + 41.4, z + s * 11.2 + 1.2, 0.15)); m.box(xf - 0.5, y + 40, z - 12.4, xf + 1.4, y + 42.6, z + 12.4, 0.2);
        // Les cinq poutres sculptées au-dessus de l'entrée, chacune plus longue que celle du dessous (Middot 3:7).
        for (let k = 0; k < 5; k++) { m.style(COL.gold, MAT.gold).box(xf - 0.5, y + 43.6 + k * 2.6, z - 11 - k, xf + 1.1, y + 44.7 + k * 2.6, z + 11 + k, 0.12); }
        // Le toit et ses pointes d'or, contre les oiseaux.
        marble(); m.box(-110.5, top, z - 50.5, xf + 0.5, top + 1.2, z + 50.5); gold(); for (let d = -50; d <= 50; d += 2.5) m.lathe(xf, z + d, [[0.55, top + 1.2], [0.3, top + 2.4], [0, top + 4.4]], 5);
        // Le Sanctuaire, plus étroit derrière : large devant et étroit derrière, comme un lion (Middot 4:7).
        marble(); m.box(-194, y - 6, z - 35, H.holy, y + 45, z - 10).box(-194, y - 6, z + 10, H.holy, y + 45, z + 35).box(-194, y - 6, z - 10, H.back, y + 45, z + 10).box(-194, y + 40, z - 10, H.holy, y + 45, z + 10).box(-190, y + 45, z - 22, -109, top - 4, z + 22); gold(); m.box(-191, top - 4, z - 23, -109, top - 2.4, z + 23, 0.2).box(-195, y + 45, z - 36, -109, y + 46.4, z + 36, 0.2);
        for (let x = -190; x < -110; x += 3) [-22.4, 22.4].forEach(d => m.lathe(x, z + d, [[0.45, top - 2.4], [0, top + 0.2]], 5));
        marble(); for (let x = -186; x < -112; x += 12) [-35.6, 35.6].forEach(d => m.box(x, y - 6, z + d - 0.8, x + 4, y + 45, z + d + 0.8));
        // Au fond de l'oulam : la porte du Sanctuaire, le grand rideau, la vigne d'or.
        gold(); m.box(-110.4, y + 21.5, z - 10, -109.6, y + 40, z + 10).box(-110.4, y, z - 10, -109.6, y + 21.5, z - 6).box(-110.4, y, z + 6, -109.6, y + 21.5, z + 10); [-1, 1].forEach(s => m.box(-109.8, y, z + s * 5.6 - 0.6, -108.9, y + 21, z + s * 5.6 + 0.6, 0.1)); m.box(-109.8, y + 20, z - 6.4, -108.8, y + 21.6, z + 6.4, 0.1);
        const vine = []; for (let k = 0; k <= 40; k++) { const u = k / 40; vine.push([-108.6 + 0.3 * Math.sin(k), y + 24 + 3.5 * Math.sin(u * Math.PI) + 0.7 * Math.sin(u * 22), z - 9 + 18 * u]); } m.tube(vine, 0.28, 6);
        for (let k = 0; k < 13; k++) { const q = vine[2 + k * 3]; for (let b = 0; b < 12; b++) { const u = b / 12, a = b * 2.399; m.ball(q[0] + 0.5 + Math.cos(a) * 0.6 * (1 - u), q[1] - 0.6 - u * 2.4, q[2] + Math.sin(a) * 0.6 * (1 - u), 0.32, 6); } m.ball(q[0] + 0.3, q[1] + 0.5, q[2] + 0.5, 0.6, 6, 0.6); }
        [-1, 1].forEach(s => m.lathe(-107.5, z + s * 7.6, [[1.2, y], [1.2, y + 0.8], [0.8, y + 1.4], [0.75, y + 19], [1.2, y + 20]], 12));
        return m;
    }

    // L'intérieur : les quatre portes, l'or des murs, les deux parokhot, les ustensiles et la pierre. Les hauteurs partent du sol de l'oulam.
    // Les panneaux de l'or et du plafond sont un choix de dessin : la Michna dit seulement que toute la maison était couverte d'or (Middot 4:1).
    function interior() {
        const m = new M(), H = C.HOUSE, Q = C.THINGS, y = L.ulam, z = AX, gold = () => m.style(COL.gold, MAT.gold), marble = () => m.style(COL.marble, MAT.marble);
        gold();
        // Un mur d'or le long de x (side : -1 au nord, 1 au sud), puis un mur d'or le long de z.
        const along = (x0, x1, s) => { m.box(x0, y, Math.min(z + s * 10.1, z + s * 9.9), x1, y + 40, Math.max(z + s * 10.1, z + s * 9.9)); const n = Math.round((x1 - x0) / 4), w = (x1 - x0) / n; for (let a = 0; a < n; a++) for (let b = 0; b < 5; b++) m.box(x0 + a * w + 0.35, y + 1.2 + b * 7.7, z + s * 9.86 - 0.12, x0 + (a + 1) * w - 0.35, y + 8.1 + b * 7.7, z + s * 9.86 + 0.12, 0.11); };
        [-1, 1].forEach(s => { along(H.veil + 0.4, H.holy, s); along(H.back, H.inner - 0.4, s); m.box(H.inner - 0.4, y, Math.min(z + s * 10.1, z + s * 9.95), H.veil + 0.4, y + 40, Math.max(z + s * 10.1, z + s * 9.95)); });
        m.box(H.back - 0.1, y, z - 10, H.back + 0.1, y + 40, z + 10); for (let a = 0; a < 5; a++) for (let b = 0; b < 5; b++) m.box(H.back, y + 1.2 + b * 7.7, z - 10 + a * 4 + 0.35, H.back + 0.24, y + 8.1 + b * 7.7, z - 6 + a * 4 - 0.35, 0.11);
        m.box(H.holy - 0.1, y + 20.4, z - 10, H.holy + 0.05, y + 40, z + 10);
        // Le plafond à caissons.
        m.box(H.back, y + 39.8, z - 10, H.holy, y + 40.1, z + 10); for (let x = H.back + 2; x < H.holy; x += 4) if ((x > H.veil + 0.3 || x < H.inner - 0.3)) m.box(x - 0.3, y + 39, z - 10, x + 0.3, y + 39.9, z + 10, 0.08); for (let a = -2; a <= 2; a++) m.box(H.back, y + 39.1, z + a * 4 - 0.3, H.holy, y + 39.9, z + a * 4 + 0.3, 0.08);
        // Quatre portes : deux couvrent l'épaisseur du mur, deux se rabattent dans la maison ; derrière elles, le mur n'a pas d'or (Middot 4:1).
        [-1, 1].forEach(s => { const leaf = (x0, z0, x1, z1, inX) => { m.box(x0, y, z0, x1, y + 19.8, z1, 0.05); for (let r = 0; r < 5; r++) { const a = y + 0.6 + r * 3.85, b = a + 3.3; if (inX) m.box(x0 + 0.5, a, z0 - 0.08, x1 - 0.5, b, z1 + 0.08, 0.09); else m.box(x0 - 0.08, a, z0 + 0.5, x1 + 0.08, b, z1 - 0.5, 0.09); } }; const o = z + s * 4.86; leaf(H.holy + 0.4, o - 0.1, H.wall, o + 0.1, true); const a = z + s * 5.15, b = z + s * 9.8; leaf(H.holy - 0.45, Math.min(a, b), H.holy - 0.25, Math.max(a, b), false); });
        // Les deux parokhot (leur écart : js/aliyaGameCore.js, HOUSE) : la première s'ouvre au sud, la seconde au nord (Yoma 5:1). Le bord replié est tenu par une agrafe d'or.
        [[H.veil, 1], [H.inner, -1]].forEach(q => {
            const edge = v => mix(7.3, 9.95, smooth(7, 14, v)), wave = (d, v) => 0.1 * Math.sin(d * 3.1) + 0.05 * Math.sin(d * 7.3 + v * 0.1);
            m.style(COL.white, MAT.veil).sheet((u, v) => { const h = v * 39.6, d = mix(-9.95, edge(h), u); return [q[0] + wave(d, h) * (1.1 - 0.5 * v), y + 0.05 + h, z + q[1] * d]; }, 90, 26, (u, v) => [mix(-9.95, 9.95, u) / 2 + 20, v * 19.8]);
            m.tube([0, 3, 6, 8, 10, 13].map(h => [q[0] + q[1] * 0.12, y + 0.05 + h, z + q[1] * (edge(h) - 0.15)]), t => 0.2 - 0.14 * Math.abs(t - 0.46), 9);
            gold(); m.ball(q[0] + q[1] * 0.12, y + 6.2, z + q[1] * (edge(6) - 0.1), 0.3, 12).rod([q[0], y + 6.2, z + q[1] * edge(6)], [q[0], y + 6.2, z + q[1] * 9.9], 0.06, 8).rod([q[0], y + 39.5, z - 10], [q[0], y + 39.5, z + 10], 0.18, 10);
        });
        // La pierre à trois marches, devant la ménorah (Tamid 3:9).
        marble(); [0, 1, 2].forEach(k => m.box(Q.step[0] - 0.75, y, Q.step[1] - 0.75, Q.step[0] + 0.75 - k * 0.5, y + 0.4 * (k + 1), Q.step[1] + 0.75, 0.03));
        // Les deux tables de l'oulam (Chekalim 6:4).
        [[Q.marbleTable, marble], [Q.goldTable, gold]].forEach(q => { q[1](); const x = q[0][0], c = q[0][1]; [-1, 1].forEach(a => [-1, 1].forEach(b => m.lathe(x + a * 0.42, c + b * 0.88, [[0, y], [0.09, y], [0.06, y + 0.2], [0.06, y + 1.3], [0.09, y + 1.4]], 9))); m.box(x - 0.5, y + 1.38, c - 1, x + 0.5, y + 1.52, c + 1, 0.03); });
        // En haut de l'oulam : les poutres de cèdre et les chaînes d'or (Middot 3:8), la lampe de la reine Hélène (Yoma 3:10).
        m.style(COL.wood, MAT.wood); [-36, -18, 18, 36].forEach(d => m.box(H.wall, y + 52, z + d - 0.6, H.ulam, y + 53.2, z + d + 0.6));
        gold(); [-26, -14, 14, 26].forEach(d => { for (let k = 0; k < 46; k++) m.box(-104.5 - (k % 2 ? 0.14 : 0.04), y + 44 + k, z + d - (k % 2 ? 0.04 : 0.14), -104.5 + (k % 2 ? 0.14 : 0.04), y + 44.9 + k, z + d + (k % 2 ? 0.04 : 0.14), 0.03); });
        const ly = y + 31; m.rod([-107, ly + 1, z], [-107, y + 38, z], 0.07, 7).rod([-107, y + 38, z], [-110, y + 38, z], 0.1, 7).lathe(-107, z, [[0, ly - 0.9], [0.5, ly - 0.5], [0.8, ly], [0.35, ly + 0.5], [0.12, ly + 1.1]], 16);
        for (let k = 0; k < 10; k++) { const a = k * 0.6283; m.tube([[-107 + Math.cos(a) * 0.5, ly, z + Math.sin(a) * 0.5], [-107 + Math.cos(a) * 1.5, ly - 0.3, z + Math.sin(a) * 1.5], [-107 + Math.cos(a) * 1.9, ly + 0.5, z + Math.sin(a) * 1.9]], 0.08, 7).lathe(-107 + Math.cos(a) * 1.9, z + Math.sin(a) * 1.9, [[0, ly + 0.45], [0.26, ly + 0.55], [0.22, ly + 0.7]], 10); }
        // La pierre du Saint des saints, haute de trois doigts (Yoma 5:2).
        m.style(lin('#b3a68c'), MAT.plaster).sheet((u, v) => { const a = u * 6.2832, r = Math.min(1, v * 1.25), w = 1 + 0.12 * Math.sin(a * 3 + 1) + 0.07 * Math.sin(a * 5); return [Q.stone[0] + Math.cos(a) * 1.5 * w * (1.25 - 0.25 * 1) * r, y + 0.02 + 0.125 * (v > 0.8 ? 1 - (v - 0.8) * 5 : 1) + 0.012 * Math.sin(a * 4) * r, Q.stone[1] + Math.sin(a) * 1.15 * w * r]; }, 40, 10);
        return m;
    }
    // Les ustensiles du Saint reprennent ceux du Michkan, posés à leur place : [forme, où, cap]. Les lampes vont du nord au sud, comme le dit le Rambam (Beit HaBe'hira 3:12 ; Ména'hot 98b en discute).
    const VESSELS = [['table', C.THINGS.table, 0], ['menorah', C.THINGS.menorah, Math.PI / 2], ['goldAltar', C.THINGS.goldAltar, 0]].map(q => { const P = root.MishkanGameCore.PLACES[q[0]], c = Math.cos(q[2]), s = Math.sin(q[2]); return { id: q[0], make: () => K.PARTS[q[0]].make[0][0](), place: [q[1][0] - (P.x * c - P.z * s), L.ulam + 0.02, q[1][1] - (P.x * s + P.z * c), q[2]] }; });
    // La pelle de braises, ramenée à l'origine par `place`, et la cuillère d'encens.
    const panAt = (x, y, z, yaw, size) => { const P = root.MishkanGameCore.INNER.pan, c = Math.cos(yaw), s = Math.sin(yaw); return [x - (P.x * c - P.z * s) * size, y, z - (P.x * s + P.z * c) * size, yaw]; };
    function spoon() { const m = new M().style(COL.gold, MAT.gold).lathe(0, 0, [[0, 0], [0.16, 0.02], [0.26, 0.16], [0.28, 0.16], [0.2, -0.02], [0, -0.04]], 18).tube([[0, 0.13, 0.26], [0, 0.17, 0.55], [0, 0.16, 0.95]], 0.035, 7); m.style(lin('#8a5a34'), MAT.plaster).ball(0, 0.1, 0, 0.21, 12, 0.5); return m; }

    // --- Les personnes, le bœuf, la corbeille : des formes posées à l'origine, tournées vers le nord (-z) ---------------------------------------------------------------------------
    // `o` : { robe, mantle, skin, hair, head: 'scarf' | 'veil' | 'turban' | 'cap' | 'none', beard, belt, basket, arms: 'down' | 'shoulder' | 'flute' | 'lyre' | 'hold' | 'greet', wide }.
    function person(o) {
        const m = new M(), robe = o.robe, skin = o.skin || COL.skin, H = 2.72;
        // Les pieds, qui avancent l'un après l'autre.
        [-1, 1].forEach(s => { m.style(skin, MAT.skin, s * 1.1, 1.5).box(s * 0.2 - 0.1, 0, -0.27, s * 0.2 + 0.1, 0.16, 0.14, 0.05).tube([[s * 0.2, 0.1, 0.05], [s * 0.2, 0.9, 0.02]], 0.09, 6); if (!o.barefoot) m.style(COL.wood.map(q => q * 0.6), MAT.plain, s * 1.1, 1.5).box(s * 0.2 - 0.12, -0.02, -0.3, s * 0.2 + 0.12, 0.05, 0.16, 0.02); });
        // La robe, avec ses plis.
        const folds = (y, a) => 1 + 0.07 * Math.sin(a * 7 + 1) * smooth(2.2, 0.5, y), rings = [[0.47, 0.32], [0.45, 0.7], [0.4, 1.2], [0.35, 1.62], [0.36, 1.95], [0.42, 2.35], [0.37, 2.58], [0.16, H]];
        m.style(robe, MAT.cloth, 0, 0).sheet((u, v) => { const a = u * Math.PI * 2, q = v * (rings.length - 1), k = Math.min(rings.length - 2, Math.floor(q)), f = q - k, r = mix(rings[k][0], rings[k + 1][0], f), y = mix(rings[k][1], rings[k + 1][1], f); return [Math.cos(a) * r * folds(y, a) * (o.wide || 1), y, Math.sin(a) * r * 0.72 * folds(y, a)]; }, 20, 14, (u, v) => [u, v]);
        if (o.belt) { m.style(o.belt, MAT.cloth).lathe(0, 0, [[0.375, 1.55], [0.4, 1.62], [0.4, 1.8], [0.37, 1.86]], 14); m.box(-0.1, 0.75, -0.4, 0.08, 1.7, -0.33, 0.02); }
        if (o.mantle) m.style(o.mantle, MAT.cloth).sheet((u, v) => { const a = mix(-0.35, Math.PI + 0.35, u), y = mix(0.75, 2.66, v), r = mix(0.5, 0.42, v) * (1 + 0.05 * Math.sin(u * 30)) * (v > 0.9 ? mix(1, 0.6, (v - 0.9) * 10) : 1); return [Math.cos(a) * r * 1.06, y, Math.sin(a) * r * 0.8]; }, 16, 9, (u, v) => [u, v]);
        // La tête.
        m.style(skin, MAT.skin).lathe(0, 0, [[0.12, 2.6], [0.11, 2.8]], 8).ball(0, 3.02, 0, 0.235, 14, 1.18); m.box(-0.035, 2.96, -0.285, 0.035, 3.06, -0.2, 0.025);
        m.style([0.02, 0.014, 0.01], MAT.plain).ball(-0.085, 3.06, -0.212, 0.026, 6).ball(0.085, 3.06, -0.212, 0.026, 6);
        const hair = o.hair || COL.hair; m.style(hair, MAT.straw); [-1, 1].forEach(s => m.box(s * 0.085 - 0.05, 3.115, -0.232, s * 0.085 + 0.05, 3.135, -0.2, 0.01));
        if (o.beard) m.sheet((u, v) => { const a = mix(-1.45, 1.45, u), y = 2.97 - v * o.beard * (1 - 0.35 * Math.abs(a)), r = 0.245 - 0.1 * v; return [Math.sin(a) * r, y, -Math.cos(a) * r - 0.02]; }, 10, 5); else if (o.head === 'cap' || o.head === 'none') m.ball(0, 3.08, 0.05, 0.24, 10, 1.05);
        const head = o.head || 'scarf', hc = o.headColor || COL.white;
        // Le devant du foulard et du voile : l'étoffe fait le tour du crâne et s'arrête au-dessus des sourcils, avec un petit ourlet.
        const hood = (rx, ry, low, open) => {
            const on = (a, q) => [Math.sin(a) * rx * Math.sin(q), 3.05 + ry * Math.cos(q), Math.cos(a) * rx * Math.sin(q)], hem = [];
            for (let k = 0; k <= 14; k++) hem.push(on(mix(open, Math.PI * 2 - open, k / 14), low));
            m.style(hc, MAT.cloth).sheet((u, v) => on(mix(Math.PI * 2 - open + 0.05, open - 0.05, u), v * low), 14, 7).tube(hem, 0.014, 6);
        };
        if (head === 'scarf') { hood(0.263, 0.286, 1.12, 2.2); m.style(hc, MAT.cloth).sheet((u, v) => { const a = mix(-2.2, 2.2, u), t = v * 1.75; if (v < 0.55) { const q = v / 0.55 * 1.5; return [Math.sin(a) * 0.262 * Math.sin(q), 3.05 + 0.285 * Math.cos(q), Math.cos(a) * 0.262 * Math.sin(q)]; } const q = (v - 0.55) / 0.45; return [Math.sin(a) * (0.262 + 0.1 * q), 3.07 - q * 0.62, Math.cos(a) * (0.262 + 0.06 * q) + 0.02 + t * 0]; }, 16, 10); m.style(o.belt || robe.map(q => q * 0.5), MAT.cloth).lathe(0, 0, [[0.272, 3.14], [0.285, 3.18], [0.236, 3.23]], 14); }
        else if (head === 'veil') { hood(0.286, 0.301, 1.14, 2.35); m.style(hc, MAT.cloth).sheet((u, v) => { const a = mix(-2.35, 2.35, u); if (v < 0.4) { const q = v / 0.4 * 1.5; return [Math.sin(a) * 0.285 * Math.sin(q), 3.05 + 0.3 * Math.cos(q), Math.cos(a) * 0.285 * Math.sin(q)]; } const q = (v - 0.4) / 0.6; return [Math.sin(a) * (0.285 + 0.2 * q), 3.07 - q * 1.5, Math.cos(a) * (0.285 + 0.08 * q) + 0.02]; }, 18, 12); }
        else if (head === 'turban') { m.style(hc, MAT.cloth); [0, 1, 2, 3].forEach(k => m.lathe(0, 0.01, [[0.2, 3.1 + k * 0.075], [0.285 - k * 0.018, 3.13 + k * 0.075], [0.28 - k * 0.02, 3.18 + k * 0.075], [0.18, 3.2 + k * 0.075]], 14)); m.ball(0, 3.38, 0, 0.19, 10, 0.6); }
        else if (head === 'cap') {
            // La calotte : posée sur les cheveux, un peu en arrière, elle laisse voir le front et les tempes.
            const tilt = 0.4, on = (a, q) => { const x = Math.sin(a) * Math.sin(q), y = Math.cos(q), z = Math.cos(a) * Math.sin(q); return [x * 0.258, 3.08 + (y * Math.cos(tilt) - z * Math.sin(tilt)) * 0.272, 0.05 + (z * Math.cos(tilt) + y * Math.sin(tilt)) * 0.258]; }, rim = [];
            for (let k = 0; k <= 20; k++) rim.push(on(k / 20 * Math.PI * 2, 0.98));
            m.style(hc, MAT.cloth).sheet((u, v) => on(mix(Math.PI, -Math.PI, u), v * 0.98), 20, 6).tube(rim, 0.016, 6);
        }
        // Les bras.
        const sleeve = (pts, swing) => { m.style(robe, MAT.cloth, swing || 0, 2.4).tube(pts.slice(0, 3), t => 0.125 + 0.05 * t, 8); m.style(skin, MAT.skin, swing || 0, 2.4).tube(pts.slice(2), 0.06, 7); const e = pts[pts.length - 1]; m.ball(e[0], e[1], e[2], 0.085, 8); };
        const down = s => sleeve([[s * 0.36, 2.48, 0], [s * 0.47, 2.05, 0.02], [s * 0.48, 1.66, -0.05], [s * 0.47, 1.45, -0.1]], -s * 0.9);
        const arms = o.arms || 'down';
        if (arms === 'down') { down(-1); down(1); }
        else if (arms === 'shoulder') { down(-1); sleeve([[0.36, 2.48, 0], [0.72, 2.45, -0.12], [0.78, 2.85, -0.2], [0.7, 3.2, -0.2]]); }
        else if (arms === 'flute') { [-1, 1].forEach(s => sleeve([[s * 0.36, 2.48, 0], [s * 0.44, 2.2, -0.28], [s * 0.22, 2.42, -0.52], [s * 0.05, 2.6 - s * 0.09, -0.6 - s * 0.12]])); m.style(COL.wood.map(q => q * 1.4), MAT.wood).rod([0, 2.93, -0.24], [0, 2.3, -0.98], 0.035, 7); }
        else if (arms === 'lyre') { sleeve([[-0.36, 2.48, 0], [-0.46, 2.1, -0.18], [-0.2, 1.95, -0.42], [0.02, 2.05, -0.48]]); sleeve([[0.36, 2.48, 0], [0.48, 2.12, -0.2], [0.34, 2.2, -0.46], [0.2, 2.36, -0.5]], 0.12); m.style(COL.wood.map(q => q * 1.3), MAT.wood).box(-0.3, 1.75, -0.6, 0.3, 2.0, -0.48, 0.05).tube([[-0.27, 1.95, -0.54], [-0.36, 2.4, -0.54], [-0.26, 2.75, -0.54]], 0.04, 6).tube([[0.27, 1.95, -0.54], [0.36, 2.4, -0.54], [0.26, 2.75, -0.54]], 0.04, 6).rod([-0.34, 2.72, -0.54], [0.34, 2.72, -0.54], 0.035, 6); m.style(COL.white, MAT.plain); for (let k = -3; k <= 3; k++) m.rod([k * 0.07, 2, -0.55], [k * 0.07, 2.72, -0.55], 0.007, 3); }
        else if (arms === 'hold') [-1, 1].forEach(s => sleeve([[s * 0.36, 2.48, 0], [s * 0.46, 2.0, -0.25], [s * 0.36, 1.78, -0.6], [s * 0.24, 1.76, -0.95]]));
        // Les deux mains posées devant soi, à la hauteur `reach` (sur la tête d'une bête).
        else if (arms === 'reach') [-1, 1].forEach(s => sleeve([[s * 0.36, 2.48, 0], [s * 0.45, (2.05 + o.reach) / 2, -0.36], [s * 0.3, o.reach + 0.04, -0.78], [s * 0.15, o.reach, -1.05]]));
        else if (arms === 'greet') { down(-1); sleeve([[0.36, 2.48, 0], [0.6, 2.3, -0.2], [0.68, 2.75, -0.34], [0.66, 3.12, -0.36]], 2.2); }
        if (o.basket) { const y = 2.66, x = 0.5; basketShape(m, x, y, 0.02, 0.36); m.style(lin('#8a2f3a'), MAT.fruit); for (let k = 0; k < 15; k++) { const a = k * 2.399, r = 0.08 * Math.sqrt(k); m.style([lin('#8a2f3a'), lin('#5a2b52'), lin('#c98a2c'), lin('#6f7f32')][k % 4], MAT.fruit).ball(x + Math.cos(a) * r, y + 0.42 - r * 0.25, 0.02 + Math.sin(a) * r, 0.1, 7); } if (o.basket === 'dove') dove(m, x + 0.36, y + 0.12, 0.05, 0.5); }
        return m;
    }
    function basketShape(m, x, y, z, r) {
        m.style(COL.wicker, MAT.wicker).lathe(x, z, [[0, y], [r * 0.72, y], [r * 0.9, y + r * 0.5], [r, y + r], [r * 1.06, y + r * 1.05], [r * 0.96, y + r * 1.02], [r * 0.86, y + r * 0.5], [r * 0.66, y + r * 0.08], [0, y + r * 0.08]], 22);
        const ring = []; for (let k = 0; k <= 20; k++) { const a = k / 20 * Math.PI * 2; ring.push([x + Math.cos(a) * r * 1.02, y + r * 1.04, z + Math.sin(a) * r * 1.02]); } m.style(COL.wicker.map(q => q * 0.8), MAT.wood).tube(ring, r * 0.055, 6);
    }
    function dove(m, x, y, z, s) { m.style(lin('#e9e4da'), MAT.skin); m.ball(x, y, z, 0.24 * s, 10, 0.85); m.ball(x, y + 0.2 * s, z - 0.2 * s, 0.13 * s, 8); m.tube([[x, y, z + 0.15 * s], [x, y - 0.02, z + 0.55 * s]], t => 0.13 * s * (1 - t * 0.5), 6); m.style(lin('#b9b4b0'), MAT.skin); [-1, 1].forEach(q => m.tube([[x + q * 0.17 * s, y + 0.08 * s, z - 0.1 * s], [x + q * 0.2 * s, y + 0.02, z + 0.4 * s]], t => 0.12 * s * Math.sin(0.4 + t * 2.5), 6)); m.style(lin('#d08a4a'), MAT.plain).tube([[x, y + 0.2 * s, z - 0.31 * s], [x, y + 0.18 * s, z - 0.38 * s]], 0.02 * s, 4); }
    // `plain` : un taureau tout simple, sans or ni couronne (« Le service de Kippour »).
    function ox(plain) {
        const m = new M(), hide = lin('#8a5a34');
        m.style(hide, MAT.skin).tube([[0, 2.0, 2.05], [0, 2.12, 1.9], [0, 2.2, 1.3], [0, 2.1, 0.4], [0, 2.12, -0.6], [0, 2.32, -1.3], [0, 2.3, -1.75], [0, 2.35, -2.0]], t => [0.12, 0.5, 0.74, 0.8, 0.79, 0.76, 0.52, 0.36][Math.round(t * 7)], 16);
        m.tube([[0, 2.35, -1.7], [0, 2.62, -2.2], [0, 2.75, -2.55]], t => 0.52 - 0.16 * t, 12);
        m.tube([[0, 2.92, -2.3], [0, 2.84, -2.62], [0, 2.58, -3.0], [0, 2.42, -3.24], [0, 2.4, -3.34]], t => [0.22, 0.36, 0.27, 0.22, 0.08][Math.round(t * 4)], 12);
        m.style(hide.map(q => q * 0.45), MAT.skin).tube([[0, 2.42, -3.2], [0, 2.39, -3.36]], t => 0.2 - 0.12 * t, 10); m.style([0.02, 0.015, 0.01], MAT.plain); [-1, 1].forEach(s => m.ball(s * 0.29, 2.84, -2.74, 0.055, 7).ball(s * 0.09, 2.45, -3.33, 0.035, 5));
        m.style(hide.map(q => q * 0.8), MAT.skin); [-1, 1].forEach(s => m.tube([[s * 0.3, 2.95, -2.45], [s * 0.58, 2.88, -2.4], [s * 0.76, 2.76, -2.38]], t => 0.13 * Math.sin(0.5 + t * 2.4), 6));
        // Les cornes recouvertes d'or, la couronne d'olivier.
        m.style(plain ? lin('#cdbb95') : COL.gold, plain ? MAT.fruit : MAT.gold); [-1, 1].forEach(s => m.tube([[s * 0.2, 3.08, -2.45], [s * 0.55, 3.22, -2.45], [s * 0.82, 3.5, -2.52], [s * 0.8, 3.86, -2.6]], t => 0.115 * (1 - t * 0.85), 9));
        if (!plain) {
        m.style(COL.olive.map(q => q * 1.1), MAT.straw); for (let k = 0; k < 30; k++) { const a = k / 30 * Math.PI * 2, x = Math.cos(a) * 0.4, z = -2.5 + Math.sin(a) * 0.36, y = 3.08 + 0.1 * Math.sin(a * 5); m.tube([[x, y, z], [x * 1.25, y + 0.13, z + Math.sin(a) * 0.09], [x * 1.4, y + 0.2, z + Math.sin(a) * 0.14]], t => 0.06 * Math.sin(0.4 + t * 2.6), 5); }
        m.style(lin('#4f5f2a'), MAT.fruit); for (let k = 0; k < 9; k++) { const a = k * 0.7; m.ball(Math.cos(a) * 0.45, 3.12, -2.5 + Math.sin(a) * 0.4, 0.055, 5); }
        }
        // Les pattes : elles vont deux par deux, en diagonale.
        [[-1, -1.25, 1], [1, -1.25, -1], [-1, 1.35, -1], [1, 1.35, 1]].forEach(q => { m.style(hide.map(k => k * 0.9), MAT.skin, q[2], 1.8).tube([[q[0] * 0.42, 2.0, q[1]], [q[0] * 0.44, 1.2, q[1] + 0.05], [q[0] * 0.43, 0.6, q[1]], [q[0] * 0.43, 0.14, q[1]]], t => 0.3 - 0.16 * Math.min(1, t * 1.4), 9); m.style([0.05, 0.035, 0.025], MAT.plain, q[2], 1.8).lathe(q[0] * 0.43, q[1], [[0, 0], [0.17, 0], [0.14, 0.2], [0, 0.2]], 9); });
        m.style(hide.map(q => q * 0.6), MAT.skin, 0.25, 2.3).tube([[0, 2.3, 2.02], [0, 2.0, 2.3], [0, 1.3, 2.32], [0, 0.95, 2.3]], t => 0.06 + (t > 0.8 ? 0.07 : 0), 6);
        return m;
    }

    // La corbeille du joueur, grandeur nature, et ce qu'on y met, couche par couche. Le rayon est de 0,95 coudée.
    const BR = 0.95;
    function basket() { const m = new M(); basketShape(m, 0, 0, 0, BR); return m; }
    const heap = (n, r, f) => { for (let k = 0; k < n; k++) { const a = k * 2.399, q = Math.sqrt((k + 0.5) / n); f(Math.cos(a) * r * q, Math.sin(a) * r * q, 1 - q * q, k, a); } };
    // Des feuilles entre deux espèces (Rambam 3:7).
    function leaves(m, y, r) { m.style(lin('#5d8a3a'), MAT.straw); for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283 + (k % 2) * 0.2, L = r * 1.02; m.sheet((u, v) => { const q = u * L, w = (v - 0.5) * 0.42 * Math.sin(Math.PI * Math.min(1, 0.1 + u * 0.9)); return [Math.cos(a) * q - Math.sin(a) * w, y + 0.05 * Math.sin(u * 3) + 0.02 * (k % 3), Math.sin(a) * q + Math.cos(a) * w]; }, 4, 2); } }
    const LAYERS = {
        barley() { const m = new M(); heap(90, 0.74, (x, z, h, k, a) => { m.style(lin('#d8bd72'), MAT.straw).tube([[x - Math.cos(a * 3) * 0.13, 0.2 + h * 0.06, z - Math.sin(a * 3) * 0.13], [x, 0.25 + h * 0.06, z], [x + Math.cos(a * 3) * 0.13, 0.22 + h * 0.06, z + Math.sin(a * 3) * 0.13]], t => 0.045 * Math.sin(0.3 + t * 2.6), 5); }); return m; },
        wheat() { const m = new M(); leaves(m, 0.33, 0.8); heap(90, 0.76, (x, z, h, k, a) => { m.style(lin('#d59f3e'), MAT.straw).tube([[x - Math.cos(a * 2) * 0.14, 0.38 + h * 0.06, z - Math.sin(a * 2) * 0.14], [x, 0.43 + h * 0.06, z], [x + Math.cos(a * 2) * 0.14, 0.4 + h * 0.06, z + Math.sin(a * 2) * 0.14]], t => 0.055 * Math.sin(0.3 + t * 2.6), 5); }); return m; },
        olive() { const m = new M(); leaves(m, 0.5, 0.84); heap(75, 0.78, (x, z, h, k) => m.style(k % 4 ? lin('#66772c') : lin('#3b2c3a'), MAT.fruit).ball(x, 0.58 + h * 0.08, z, 0.085, 7, 1.2)); return m; },
        date() { const m = new M(); leaves(m, 0.68, 0.87); heap(62, 0.8, (x, z, h, k) => m.style(k % 3 ? lin('#a2521c') : lin('#c27a2a'), MAT.fruit).ball(x, 0.77 + h * 0.1, z, 0.1, 7, 0.85)); return m; },
        pomegranate() { const m = new M(); leaves(m, 0.88, 0.9); heap(13, 0.72, (x, z, h, k, a) => { m.style(k % 3 ? lin('#c22a1e') : lin('#d9572a'), MAT.fruit).ball(x, 1.03 + h * 0.12, z, 0.215, 12, 0.95); m.lathe(x + Math.cos(a) * 0.04, z + Math.sin(a) * 0.04, [[0.07, 1.22 + h * 0.12], [0.05, 1.28 + h * 0.12], [0.1, 1.36 + h * 0.12]], 7); }); return m; },
        fig() { const m = new M(); leaves(m, 1.24, 0.82); heap(24, 0.64, (x, z, h, k) => m.style(k % 4 ? lin('#5a2b52') : lin('#7c8a3a'), MAT.fruit).lathe(x, z, [[0, 1.26 + h * 0.26], [0.12, 1.29 + h * 0.26], [0.155, 1.38 + h * 0.26], [0.11, 1.49 + h * 0.26], [0.035, 1.58 + h * 0.26], [0.02, 1.63 + h * 0.26]], 9)); return m; },
        grape() {
            const m = new M();
            for (let c = 0; c < 9; c++) { const a = c / 9 * 6.283 + 0.2, x = Math.cos(a) * 1.02, z = Math.sin(a) * 1.02; m.style(c % 3 === 1 ? lin('#9aa83c') : lin('#4b1f4a'), MAT.fruit); for (let k = 0; k < 26; k++) { const q = k / 26, b = k * 2.399, r = 0.17 * (1 - q * 0.8); m.ball(x + Math.cos(b) * r + Math.cos(a) * 0.07 * Math.sin(q * 3), 1.12 - q * 0.62, z + Math.sin(b) * r + Math.sin(a) * 0.07 * Math.sin(q * 3), 0.074, 6); } m.style(lin('#5e8f34'), MAT.straw); m.sheet((u, v) => { const q = (u - 0.5) * 0.5, w = (v - 0.5) * 0.44; return [x * 0.93 - Math.sin(a) * w, 1.2 + 0.05 * Math.cos(u * 6) + q * 0.12, z * 0.93 + Math.cos(a) * w].map((n, i) => (i === 0 ? n + Math.cos(a) * q : i === 2 ? n + Math.sin(a) * q : n)); }, 3, 3); }
            [-1, 1].forEach(s => dove(m, s * 1.2, 0.62, 0, 0.62));
            return m;
        }
    };
    // La table de pierre où l'on garnit la corbeille.
    function table() { const m = new M(), T = C.TABLE, y = ground(T.x, T.z); m.style(COL.stone, MAT.plaster).box(T.x - 2.3, y + 1.55, T.z - 1.5, T.x + 2.3, y + 1.9, T.z + 1.5, 0.08).box(T.x - 1.8, y - 0.3, T.z - 1, T.x - 1.1, y + 1.6, T.z + 1, 0.06).box(T.x + 1.1, y - 0.3, T.z - 1, T.x + 1.8, y + 1.6, T.z + 1, 0.06); return m; }

    // Les tenues.
    const LOOKS = {
        me: { robe: lin('#4d7391'), mantle: lin('#e0c587'), beard: 0.26, arms: 'hold', headColor: lin('#efe3c8') }, meCarry: { robe: lin('#4d7391'), mantle: lin('#e0c587'), beard: 0.26, arms: 'shoulder', headColor: lin('#efe3c8') },
        man1: { robe: lin('#b98f5a'), mantle: lin('#6d4a34'), beard: 0.34, arms: 'shoulder', basket: 'dove' }, man2: { robe: lin('#d6c6a2'), mantle: lin('#3f5f7d'), beard: 0.26, arms: 'shoulder', basket: true, headColor: lin('#cbb489'), hair: lin('#4a3020') },
        man3: { robe: lin('#8d9a6a'), mantle: lin('#d8c9a4'), beard: 0.48, hair: lin('#b8b2a8'), arms: 'shoulder', basket: 'dove', headColor: lin('#8c4a34') }, woman1: { robe: lin('#7b3648'), head: 'veil', headColor: lin('#d9c08f'), arms: 'shoulder', basket: true, wide: 1.06 },
        woman2: { robe: lin('#4d7391'), head: 'veil', headColor: lin('#efe3c8'), arms: 'shoulder', basket: 'dove', wide: 1.06 }, child: { robe: lin('#c47a45'), head: 'cap', headColor: lin('#efe3c8'), arms: 'down', hair: lin('#3a2416') },
        flute: { robe: lin('#a63a2a'), mantle: lin('#e0c587'), beard: 0.22, arms: 'flute' }, chief: { robe: lin('#efe9da'), mantle: lin('#5a2f56'), beard: 0.5, hair: lin('#c9c4ba'), arms: 'greet', headColor: lin('#efe9da'), belt: lin('#c79a3a') },
        artisan1: { robe: lin('#9b7a4c'), beard: 0.24, arms: 'greet', belt: lin('#5a3a22'), head: 'cap', headColor: lin('#7c4a2f') }, artisan2: { robe: lin('#6e7f86'), beard: 0.4, arms: 'greet', belt: lin('#8a5a2a'), headColor: lin('#d8c9a4') }, artisan3: { robe: lin('#c2a16a'), beard: 0.3, arms: 'greet', belt: lin('#3f5f3a'), hair: lin('#6a4a30') },
        kohen: { robe: lin('#f7f3e9'), head: 'turban', headColor: lin('#fbf8f0'), beard: 0.36, arms: 'hold', belt: lin('#8a2c4c'), barefoot: true }, kohen2: { robe: lin('#f7f3e9'), head: 'turban', headColor: lin('#fbf8f0'), beard: 0.42, arms: 'down', belt: lin('#2f4f94'), barefoot: true },
        levite1: { robe: lin('#f1ebdc'), beard: 0.3, arms: 'lyre', headColor: lin('#f1ebdc'), barefoot: true }, levite2: { robe: lin('#ece5d2'), beard: 0.44, hair: lin('#8d857a'), arms: 'lyre', headColor: lin('#dccfae'), barefoot: true }
    };

    // --- La lumière : 0 fin d'après-midi, 1 crépuscule, 2 aube, 3 plein matin -------------------------------------------------------------------------------------------------------------
    const HOURS = [
        { sun: [-0.62, 0.5, 0.5], sunC: [4.9, 3.8, 2.5], zen: [0.07, 0.2, 0.55], hor: [0.5, 0.55, 0.64], gnd: [0.3, 0.24, 0.14], exp: 0.72 },
        { sun: [-0.9, 0.13, 0.25], sunC: [2.6, 1.0, 0.36], zen: [0.05, 0.075, 0.24], hor: [0.5, 0.27, 0.2], gnd: [0.12, 0.09, 0.07], exp: 1.05 },
        { sun: [0.85, 0.2, 0.3], sunC: [3.5, 1.95, 0.95], zen: [0.08, 0.15, 0.4], hor: [0.62, 0.42, 0.34], gnd: [0.2, 0.15, 0.11], exp: 0.88 },
        { sun: [0.52, 0.78, 0.4], sunC: [4.9, 4.0, 2.8], zen: [0.06, 0.2, 0.58], hor: [0.46, 0.55, 0.7], gnd: [0.34, 0.27, 0.17], exp: 0.64 }
    ];
    function light(h) {
        const k = Math.max(0, Math.min(2.999, h)), i = Math.floor(k), f = k - i, a = HOURS[i], b = HOURS[i + 1], v = q => G.V.mix(a[q], b[q], f);
        return { sun: G.V.norm(v('sun')), sunC: v('sunC'), zen: v('zen'), hor: v('hor'), gnd: v('gnd'), exp: mix(a.exp, b.exp, f) };
    }
    // Le feu et la fumée de l'autel (la fumée monte droit : Avot 5:5) ; `marks` : les lueurs qui montrent où aller.
    // `house` : { lit : on voit la ménorah allumée, smoke : depuis quand l'encens brûle sur la pierre, ou -1 }.
    function inHouse(t, house) {
        const out = [], Q = C.THINGS, y = L.ulam;
        // `lit` : true, ou le nombre de lampes allumées.
        if (house.lit) {
            for (let k = -3; k <= 3 && (house.lit === true || k + 3 < house.lit); k++) { const f = 0.9 + 0.1 * Math.sin(t * 9 + k * 2.1), z = Q.menorah[1] + k * 0.29; out.push([Q.menorah[0], y + 3.19 * 1 + 0.02 * f, z, 0.19 * f, 5, 4.4, 3.4, 1, 1, k * 0.13 + 0.5], [Q.menorah[0], y + 3.18, z, 0.55, 0.5, 0.27, 0.09, 0.55 * f, 3, 0]); }
            for (let k = 0; k < 14; k++) { const a = (t * 0.06 + k / 14) % 1; out.push([Q.goldAltar[0] + 0.25 * Math.sin(a * 7 + k) * a * 3, y + 2 + a * 24, Q.goldAltar[1] + 0.25 * Math.cos(a * 6 + k) * a * 3, 0.16 + a * 2, 0.7, 0.68, 0.7, 0.26 * (1 - a) * Math.min(1, a * 9), 5, k * 0.17]); }
        }
        if (house.smoke >= 0) {
            // La fumée monte droit, s'étale sous le plafond, puis remplit la maison (Yoma 5:1 ; 53a).
            const x = Q.stone[0], z = Q.stone[1], full = Math.min(1, house.smoke / 12);
            out.push([x, y + 0.5, z, 0.7, 0.9, 0.22, 0.03, 0.5 + 0.08 * Math.sin(t * 7), 3, 0]);
            for (let k = 0; k < 26; k++) { const a = (t * 0.07 + k / 26) % 1; if (house.smoke < a * 9) continue; out.push([x + 0.2 * Math.sin(a * 9 + k), y + 0.5 + a * 37, z + 0.2 * Math.cos(a * 8 + k), 0.2 + a * 3, 1.2, 1.2, 1.2, 0.55 * (1 - a * 0.6) * Math.min(1, a * 14), 5, k * 0.17]); }
            for (let k = 0; k < 64; k++) { const h = (k * 0.618) % 1, on = Math.min(1, Math.max(0, full * 1.7 - (1 - h))), side = -7 + (k * 0.755 % 1) * 14 + 0.5 * Math.cos(t * 0.17 + k), up = 2.4 + h * 34;
                // Jamais plus large que la place qui reste jusqu'au mur ou jusqu'au sol, sinon la pierre la coupe net.
                if (on) out.push([-175 + (k * 0.382 % 1) * 13 + 0.5 * Math.sin(t * 0.2 + k), y + up, z + side, Math.min(5, 9.8 - Math.abs(side), up), 1.05, 1.1, 1.2, 0.5 * on, 5, k * 0.11]); }
        }
        return out;
    }
    function puffs(t, temple, marks, house) {
        const out = house ? inHouse(t, house) : [], A = C.ALTAR, cx = (A.x0 + A.x1) / 2, cz = (A.z0 + A.z1) / 2, y = L.priests + 10;
        if (temple) { for (let k = 0; k < 18; k++) { const q = k * 2.399, r = 1.45 * Math.sqrt(k); out.push([cx + Math.cos(q) * r, y + 2.4 + 0.5 * Math.sin(k), cz + Math.sin(q) * r, 3 + 1.2 * ((k * 7) % 5) / 5, 3.2, 2.5, 1.9, 0.9, 1, k * 0.21 + 0.05]); } out.push([cx, y + 3, cz, 15, 0.45, 0.18, 0.05, 0.35 + 0.04 * Math.sin(t * 11), 3, 0]); }
        for (let k = 0; k < 26; k++) { const a = (t * 0.035 + k / 26) % 1; out.push([cx + 1.5 * Math.sin(k * 1.7) * (1 + a), y + 5 + a * 150, cz + 1.5 * Math.cos(k * 2.3) * (1 + a), 3 + a * 9, 0.62, 0.6, 0.6, 0.34 * (1 - a) * Math.min(1, a * 6), 0, k * 0.13]); }
        marks.forEach(p => { for (let k = 0; k < 6; k++) out.push([p[0], p[1] + k * 0.75, p[2], (1.25 - k * 0.12) * (p[3] || 1), 1.5, 0.98, 0.28, 0.4 + 0.12 * Math.sin(t * 4 - k), 3, 0]); });
        return out;
    }

    // Les morceaux fixes du décor : [fabrique, porte une ombre]. Faits un par un, pour ne pas figer l'écran.
    const CHUNKS = { land: [land, true], plants: [plants, true], table: [table, true], town: [town, true], mats: [mats, true], wild1: [() => wild(975, 830, 5), true], wild2: [() => wild(830, 640, 6), true], wild3: [() => wild(640, 450, 7), true], wild4: [() => wild(450, 268, 9), true],
        cityWalls: [cityWalls, true], street: [street, true], east: [() => quarter(38, 70, 13), true], west: [() => quarter(-222, -28, 14), true], mount: [mount, true], porticos: [porticos, true], soreg: [soregPart, true], courts: [courts, true], altar: [altar, true], sanctuary: [sanctuary, true], interior: [interior, true] };

    root.AliyaGameScene = { shaders, COL, MAT, lin, CHUNKS, FRUIT, LAYERS, LOOKS, BR, VESSELS, panAt, pan: K.pan, spoon, person, ox, basket, reed, oliveTree, blob, trunk, hang, ground, light, puffs };
}(self));
