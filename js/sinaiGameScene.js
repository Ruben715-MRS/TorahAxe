// =========================================================================
// === TORAHAXE — « LE DON DE LA TORAH » : LE DÉCOR EN 3D (le désert, la montagne, le peuple) ===
// =========================================================================
// En coudées. Le camp est à l'est de la montagne et la regarde : on va vers -z, vers l'ouest, et le soleil du matin se lève derrière nous, du côté +z. La montagne est centrée sur MOUNT.
// La route (Mara, Élim, la manne) est dans le même désert, beaucoup plus loin (PLACES), pour que rien ne se mélange. Le sol est une nappe qui suit la caméra ; sa forme est calculée par la carte graphique
// (`ground` plus bas), et `ground` existe aussi ici en JavaScript, pour poser les gens. Les deux doivent rester pareilles.
// La montagne est une forme à part, avec un dessous creux : elle peut trembler et se soulever. uBurn : le feu qui court dans la roche. uStorm : le ciel couvert. uBlaze : le feu dans la nuée. uHalo : la clarté dans le ciel.
// La nappe, les personnages et la colonne viennent de « La mer s’ouvre ».
(function (root) {
    'use strict';
    const G = root.Gl3d, M = G.Mesh, S = root.AliyaGameScene, SEA = root.SeaGameScene, lin = S.lin, sin = Math.sin, cos = Math.cos;
    const MAT = { rock: 20, peak: 22, mount: 23, vault: 24, frost: 25, water: 26, light: 27, leaf: 28 };
    const MOUNT = [0, -200], HIGH = 112, PLACES = { mara: 3000, elim: 4200, manna: 5400 }, POOL = [0, PLACES.mara - 16, 15, 10], WATER = -0.45;

    const shape = `
uniform float uTime;
float ground(vec2 p){
 float h=.5*sin(p.x*.05+1.)*sin(p.y*.043)+.16*sin(p.x*.31+p.y*.23)*sin(p.y*.17-1.);
 h+=smoothstep(110.,280.,abs(p.x))*(6.+4.*sin(p.x*.021+p.y*.017)+2.5*sin(p.x*.05-p.y*.031));
 float q=length((p-vec2(${POOL[0]}.,${POOL[1]}.))/vec2(${POOL[2]}.,${POOL[3]}.));
 return mix(h*smoothstep(1.,2.4,q),-1.9,smoothstep(1.12,.5,q));}
`;
    const sceneVs = `
in vec3 aPos;in vec3 aNor;in vec3 aCol;in float aMat;in vec2 aAnim;in vec2 aUv;
uniform mat4 uVP;uniform vec4 uPlace;uniform vec4 uGait;uniform int uMode;
${shape}
out vec3 vWorld;out vec3 vNor;out vec3 vCol;out vec2 vUv;out vec3 vLocal;out float vAppear;flat out int vMat;
void main(){
 vec3 p=aPos,n=aNor;vCol=aCol;vUv=aUv;vMat=int(aMat+.5);vLocal=aPos;vAppear=1.;
 if(uMode==1){float z=p.z*(uPlace.w>.5?-1.:1.)+uPlace.z;p=vec3(p.x+uPlace.x,0.,z);p.y=ground(p.xz);float e=.6;n=normalize(vec3(ground(p.xz-vec2(e,0.))-ground(p.xz+vec2(e,0.)),2.*e,ground(p.xz-vec2(0.,e))-ground(p.xz+vec2(0.,e))));vMat=30;}
 else{
  // La foule : chacun se balance à son rythme et marche avec son propre pas.
  if(uMode==3){float a=aAnim.x*6.283;p.x+=sin(uTime*1.1+a*3.)*.045*aPos.y;p.z+=cos(uTime*.8+a*5.)*.04*aPos.y;p.y+=abs(sin(uGait.x+a))*uGait.y*.35;}
  else if(uGait.y>0.&&aAnim.x!=0.){float a=sin(uGait.x)*uGait.y*aAnim.x,c=cos(a),s=sin(a);p.y-=aAnim.y;p.yz=vec2(p.y*c-p.z*s,p.y*s+p.z*c);p.y+=aAnim.y;n.yz=vec2(n.y*c-n.z*s,n.y*s+n.z*c);}
  if(uGait.z>0.)p*=uGait.z;
  float c=cos(uPlace.w),s=sin(uPlace.w);p=vec3(p.x*c-p.z*s,p.y,p.x*s+p.z*c)+uPlace.xyz;n=vec3(n.x*c-n.z*s,n.y,n.x*s+n.z*c);
  // Le vent ne touche que le bas des robes et des voiles ; les palmes se balancent. Les coiffures ne bougent jamais.
  if(uMode!=3&&vMat==7&&aUv.y>=0.&&aUv.y<=1.)p+=n*.03*sin(uTime*3.+p.y*2.+p.x*3.)*smoothstep(1.4,.3,aPos.y);
  if(vMat==28)p+=vec3(sin(uTime*1.1+uPlace.x),.5*sin(uTime*1.7+aPos.x),cos(uTime*.9+uPlace.z))*.05*max(aPos.y-8.,0.)*.4;
 }
 vNor=n;vWorld=p;gl_Position=uVP*vec4(p,1.);
}`;
    const sceneFs = `
in vec3 vWorld;in vec3 vNor;in vec3 vCol;in vec2 vUv;in vec3 vLocal;flat in int vMat;out vec4 o;
uniform mat4 uLightVP;uniform sampler2DShadow uShadow;uniform float uTexel;uniform float uFog;uniform vec4 uFireP;uniform vec3 uFireC;uniform float uBurn;uniform float uSweet;uniform float uFrost;uniform vec4 uUnder;uniform vec4 uGreen;
vec3 bump(vec3 N,vec3 P,float h){vec3 a=dFdx(P),b=dFdy(P);vec3 r1=cross(b,N),r2=cross(N,a);float d=dot(a,r1);vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(d)*N-g+N*1e-9);}
float shadowAt(vec3 P,vec3 N){vec4 q=uLightVP*vec4(P+N*.16,1.);vec3 s=q.xyz*.5+.5;vec2 e=abs(s.xy-.5);float edge=smoothstep(.5,.42,max(e.x,e.y));if(edge<=0.||s.z>1.)return 1.;
 float a=0.;s.z-=.0008;for(int k=0;k<9;k++){vec2 d=vec2(float(k%3)-1.,float(k/3)-1.)*uTexel*1.15;a+=texture(uShadow,vec3(s.xy+d,s.z));}return mix(1.,a/9.,edge);}
// Le feu qui court dans les fentes de la roche.
float veins(vec3 p){vec3 q=p*vec3(.055,.034,.055)+vec3(0.,-uTime*.02,0.);q+=1.1*vec3(noise(q*1.7),noise(q*1.7+7.),noise(q*1.7+13.))+.35*vec3(noise(q*6.),noise(q*6.+7.),noise(q*6.+13.));float a=abs(noise(q)-.5),b=abs(noise(q*2.3+4.)-.5);
 float c=abs(noise(q*5.1+11.)-.5);return pow(1.-min(1.,a*6.5),6.)*1.1+pow(1.-min(1.,b*7.),6.)*.6+pow(1.-min(1.,c*7.),6.)*.25;}
void main(){
 vec3 P=vWorld,E=uEye-P;float dist=length(E);vec3 Vw=E/dist;vec3 N=normalize(vNor);if(vMat<30&&dot(N,Vw)<0.)N=-N;vec3 G0=N;
 float near=smoothstep(110.,8.,dist);vec3 fd=normalize(vec3(-Vw.x,.03,-Vw.z));vec3 fdF=uFireP.xyz-P;float fire=1./(1.+dot(fdF,fdF)*uFireP.w);vec3 fL=normalize(fdF);
 vec3 base=vCol,glow=vec3(0.);float rough=.9,thin=0.,ao=1.;
 float under=uUnder.w*smoothstep(uUnder.z,uUnder.z*.72,length(P.xz-uUnder.xy));
 if(vMat==27){o=vec4(vCol,1.);return;}
 if(vMat==30){
  float r=noise(P*.35),fine=noise(P*4.),f2=fbm(vec3(P.x*.045,1.,P.z*.045));
  base=mix(vec3(.60,.43,.25),vec3(.47,.31,.18),smoothstep(.35,.7,f2))*(.80+.22*r+.16*fine*near);
  float peb=smoothstep(.70,.80,noise(P*3.4+3.))*smoothstep(45.,8.,dist);base=mix(base,mix(vec3(.30,.22,.16),vec3(.66,.52,.38),noise(P*.9)),peb*.7);
  float g=smoothstep(uGreen.z,uGreen.z*.35,length(P.xz-uGreen.xy))*uGreen.w*smoothstep(.36,.62,fbm(vec3(P.x*.13,3.,P.z*.13))+.12*fine);base=mix(base,mix(vec3(.13,.19,.06),vec3(.26,.27,.10),noise(P*1.7))*(.7+.5*fine),g*.85);
  float q=length((P.xz-vec2(${POOL[0]}.,${POOL[1]}.))/vec2(${POOL[2]}.,${POOL[3]}.));base*=1.-.45*smoothstep(1.35,1.,q);
  // La manne : une couche fine comme du givre, par plaques.
  float fr=uFrost*smoothstep(.40,.56,fbm(vec3(P.x*.16,5.,P.z*.16))+.10*noise(P*5.));base=mix(base,vec3(.93,.94,.92)*(.85+.25*noise(P*9.)),fr*.8);glow+=uSunC*fr*pow(noise(P*14.+Vw*3.),14.)*.9*near;
  float rip=sin(P.z*1.1+fbm(vec3(P.x*.2,0.,P.z*.2))*9.)*.5+.5;N=bump(N,P,(rip*.05+fine*.03+r*.10)*near);
 }
 else if(vMat==22||vMat==23||vMat==24){
  vec3 L=vLocal;float a=fbm(L*.045),b=fbm(L*.16+3.),c=noise(L*.9),band=noise(vec3(L.x*.02,L.y*.33+a*3.,L.z*.02));
  base=mix(vec3(.30,.155,.095),vec3(.56,.34,.21),a*.9+.35*(band-.3))*(.55+.75*b)*(.85+.3*c);
  float slope=vNor.y,low=smoothstep(64.,6.,L.y);
  if(vMat!=24){float g=low*(vMat==22?.0:1.)*smoothstep(.55,.82,slope)*smoothstep(.40,.58,b+.12*c);base=mix(base,mix(vec3(.12,.18,.06),vec3(.27,.28,.11),c),g*.8*(1.-.6*uBurn));}
  N=bump(N,P,(b*3.2+c*.35*near+band*.8)*(vMat==24?.8:1.));
  if(vMat>22){float v=veins(L)*smoothstep(.30,.62,fbm(L*.028+vec3(5.,-uTime*.01,2.)))*(.55+.7*b),up=vMat==24?1.:mix(.35,1.,smoothstep(10.,95.,L.y));
  glow+=mix(vec3(1.,.13,.015),vec3(1.,.55,.16),v*v)*v*uBurn*up*(vMat==24?2.4:3.4)*(.75+.35*noise(vec3(L.xz*.08,uTime*.9)));
  glow+=vec3(1.,.42,.12)*uBurn*uBurn*(vMat==24?0.:smoothstep(66.,112.,L.y))*1.6*(.6+.7*noise(L*.12-vec3(0.,uTime*1.2,0.)));}
  if(vMat==24)ao=.55;under=0.;
 }
 else if(vMat==20){float g=fbm(P*.9);base*=.6+.8*g;N=bump(N,P,g*.35*near);}
 else if(vMat==25){thin=.35;rough=.4;}
 else if(vMat==28){base*=.75+.4*noise(P*2.);thin=.45;}
 else if(vMat==7){float w=noise(P*vec3(4.,1.2,4.)),q=noise(P*26.);base*=.80+.26*w+.12*q*near;thin=.22;N=bump(N,P,w*.05*near);}
 else if(vMat==8){thin=.15;rough=.6;}
 else if(vMat==9){float w=noise(P*vec3(9.,2.,9.));base*=.6+.6*w;thin=.3;}
 else if(vMat==6){float w=noise(P*vec3(2.,7.,2.));base*=.65+.55*w;}
 vec3 col;
 if(vMat==26){
  float r1=noise(vec3(P.xz*1.1,uTime*.7)),r2=noise(vec3(P.xz*3.1+uTime*.3,uTime*1.1));N=normalize(vec3((r1-.5)*.22+(r2-.5)*.10,1.,(noise(vec3(P.zx*1.2+5.,uTime*.7))-.5)*.26));
  float nv=clamp(dot(N,Vw),.02,1.),fr=.03+.97*pow(1.-nv,5.);vec3 R=reflect(-Vw,N);
  vec3 body=mix(vec3(.10,.085,.03)*(.7+.6*r1),vec3(.03,.24,.27)*(.8+.4*r1),uSweet)*(uHor*.6+uZen*.8+uSunC*.18);
  float scum=(1.-uSweet)*smoothstep(.52,.68,fbm(vec3(P.xz*.45,uTime*.05)));body=mix(body,vec3(.30,.27,.10)*(uHor*.5+uSunC*.12),scum*.7);
  col=mix(body,skyLite(normalize(vec3(R.x,abs(R.y)+.02,R.z))),fr*mix(.45,1.,uSweet));vec3 H=normalize(uSun+Vw);col+=uSunC*pow(max(dot(N,H),0.),300.)*4.*mix(.3,1.,uSweet);
 }else{
  float NL=dot(N,uSun),sh=vMat>=22&&vMat<=24?1.:shadowAt(P,G0*sign(dot(G0,uSun)+1e-4)),NV=clamp(dot(N,Vw),.03,1.);sh*=1.-under;
  vec3 amb=mix(uGnd,mix(uHor,uZen,.42),N.y*.5+.5)*ao*(1.-.72*under);
  vec3 diff=amb+uSunC*max(NL,0.)*sh*.9*(vMat==24?.1:1.)+uSunC*thin*(max(-NL,0.)*.6*mix(.4,1.,sh)+.05)*(1.-under)+uFireC*fire*(max(dot(N,fL),0.)*.9+.10+thin*.3);
  vec3 H=normalize(uSun+Vw);float s=pow(max(dot(N,H),0.),mix(60.,10.,rough))*(1.-rough*.7);
  col=base*diff*.9+uSunC*sh*s*.18+(vMat<20?pow(1.-NV,3.)*(uHor*.18+uSunC*.05*sh+uFireC*fire*.25):vec3(0.));
 }
 float fog=1.-exp(-pow(dist*uFog,1.4));col=mix(col,skyLite(fd)*.92,fog)+glow*(1.-fog*.6);
 o=vec4(min(col,vec3(30.)),1.);
}`;
    const swap = (s, a, b) => { if (!s.includes(a)) throw new Error('programme du ciel ou des bouffées : ' + a); return s.split(a).join(b); };
    // Le ciel se couvre avec uStorm ; uHalo (une direction et une force) : une grande clarté, avec des rayons.
    let skyFs = swap(S.shaders.skyFs, 'uniform float uShift;', 'uniform float uShift;uniform float uStorm;uniform vec4 uHalo;uniform vec3 uHaloC;');
    skyFs = swap(skyFs, 'smoothstep(.62,.95,n)', 'smoothstep(mix(.62,.16,uStorm),mix(.95,.60,uStorm),n)');
    skyFs = swap(skyFs, 'c=mix(c,cc,cov*', 'cc*=mix(1.,.45+.75*n,uStorm);c=mix(c,cc,cov*');
    skyFs = swap(skyFs, 'o=vec4(c,1.);', 'if(uHalo.w>0.){float q=max(dot(d,uHalo.xyz),0.),t=atan(dot(d-uHalo.xyz,uRight),dot(d-uHalo.xyz,uUp));float ray=noise(vec3(cos(t)*4.,sin(t)*4.,uTime*.12))*.6+noise(vec3(cos(t)*11.,sin(t)*11.,uTime*.2))*.4;c+=uHaloC*uHalo.w*(pow(q,7.)*.35+pow(q,40.)*.8)*(.35+1.2*ray*ray);}o=vec4(c,1.);');
    // La nuée : la même que la colonne de « La mer s’ouvre », mais le feu y dépend de uBlaze, pas de la nuit.
    const puffFs = swap(swap(SEA.shaders.puffFs, 'uNight', 'uBlaze'), 'uniform vec3 uPillarC;', 'uniform vec3 uPillarC;uniform float uBlaze;');
    const shaders = Object.assign({}, S.shaders, { sceneVs, sceneFs, skyFs, puffFs });

    // --- Le sol, en JavaScript (pareil que `ground` plus haut) ------------------------------------------------------------------------------------------------
    const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a, b, k) => a + (b - a) * k;
    function ground(x, z) {
        let h = 0.5 * sin(x * 0.05 + 1) * sin(z * 0.043) + 0.16 * sin(x * 0.31 + z * 0.23) * sin(z * 0.17 - 1);
        h += smooth(110, 280, Math.abs(x)) * (6 + 4 * sin(x * 0.021 + z * 0.017) + 2.5 * sin(x * 0.05 - z * 0.031));
        const q = Math.hypot((x - POOL[0]) / POOL[2], (z - POOL[1]) / POOL[3]);
        return mix(h * smooth(1, 2.4, q), -1.9, smooth(1.12, 0.5, q));
    }

    // --- Les reliefs : des formes calculées une fois --------------------------------------------------------------------------------------------------------------
    const cell = (i, j) => { const s = sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
    function noise(x, y) { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return mix(mix(cell(i, j), cell(i + 1, j), u), mix(cell(i, j + 1), cell(i + 1, j + 1), u), v); }
    const ridge = (x, y) => { let s = 0, a = 0.55; for (let k = 0; k < 5; k++) { s += a * (1 - Math.abs(2 * noise(x, y) - 1)); const q = x * 1.62 - y * 1.21; y = x * 1.21 + y * 1.62 + 3.7; x = q + 5.1; a *= 0.5; } return s; };
    // Les hautes montagnes autour de la plaine, de `r0` à `r1` ; `top` : la hauteur des sommets.
    function range(r0, r1, top, seed, size) {
        return new M().style([1, 1, 1], MAT.peak).sheet((u, v) => {
            const a = u * Math.PI * 2, q = Math.pow(v, 1.25), r = mix(r0, r1, q) * (1 + 0.05 * sin(a * 5 + seed)), x = cos(a) * r, z = sin(a) * r, k = ridge(x * size + seed * 9, z * size);
            return [x, -5 + top * smooth(0, 0.42, q) * (0.18 + 1.15 * Math.pow(k, 1.7)) * (0.75 + 0.4 * sin(a * 3 + seed * 2)), z];
        }, 260, 34);
    }
    // Le Sinaï : une montagne peu élevée, ravinée, au sommet arrondi. `edge` : son pied, dans chaque direction ; `rise` : sa hauteur à la fraction q du chemin entre le sommet (0) et le pied (1).
    const edge = a => 122 * (1 + 0.07 * sin(a * 3 + 1.2) + 0.045 * sin(a * 7 + 0.4) + 0.02 * sin(a * 17));
    function rise(a, q) {
        const r = q * edge(a), x = cos(a) * r, z = sin(a) * r, k = ridge(x * 0.021 + 2.3, z * 0.021 + 7.9), side = Math.min(1, 4 * q * (1 - q));
        let h = HIGH * (0.93 * Math.pow(1 - Math.pow(q, 1.35), 1.18) + 0.5 * (k - 0.52) * side + 0.1 * side * sin(a * 2 + 2.2) + 0.03 * (noise(x * 0.12, z * 0.12) - 0.5));
        const S0 = 13, n = Math.floor(h / S0), f = h / S0 - n; h = mix(h, (n + smooth(0.2, 0.75, f)) * S0, 0.6 * smooth(0, 0.15, q));
        return h * smooth(1, 0.93, q) - 4 * smooth(0.93, 1, q);
    }
    const sinaiY = (x, z) => { const a = Math.atan2(z - MOUNT[1], x - MOUNT[0]), q = Math.hypot(x - MOUNT[0], z - MOUNT[1]) / edge(a); return q >= 1 ? ground(x, z) : Math.max(rise(a, q), ground(x, z)); };
    function sinai() {
        const m = new M().style([1, 1, 1], MAT.mount);
        m.sheet((u, v) => { const a = u * Math.PI * 2, r = v * edge(a); return [cos(a) * r, rise(a, v), sin(a) * r]; }, 230, 84);
        // Le dessous, creux comme une cuve retournée : on ne le voit que lorsqu'elle se soulève.
        m.style([1, 1, 1], MAT.vault).sheet((u, v) => { const a = u * Math.PI * 2, q = 1 - v, r = q * edge(a), x = cos(a) * r, z = sin(a) * r, d = Math.sqrt(Math.max(0, 1 - q * q)); return [x, Math.min(-4 + d * (44 + 26 * (ridge(x * 0.03, z * 0.03 + 4) - 0.55)), rise(a, q) - (q < 0.99 ? 3 : 0)), z]; }, 120, 34);
        return m;
    }

    // --- La foule : des groupes de trente-deux personnes, vues de dos ou de loin --------------------------------------------------------------------------------------------
    const ROBES = ['#b98f5a', '#d6c6a2', '#8d9a6a', '#7b3648', '#4d7391', '#efe9da', '#6e7f86', '#c47a45', '#5a2f56', '#2f7f86', '#a4552f', '#e3d3ae', '#38597d', '#94443a'].map(lin), VEILS = ['#efe3c8', '#d9c08f', '#f3eee2', '#cbb489', '#8c4a34', '#d8c9a4'].map(lin);
    function crowd(seed) {
        const m = new M();
        for (let k = 0; k < 32; k++) {
            const r = n => cell(k * 3 + n, seed * 17), x = (k % 8 - 3.5) * 1.75 + 0.8 * (r(1) - 0.5), z = (Math.floor(k / 8) - 1.5) * 2.4 + 1.3 * (r(2) - 0.5), kid = r(3) > 0.76, s = kid ? 0.58 + 0.16 * r(4) : 0.93 + 0.12 * r(4), at = r(5), p = q => q.map(c => [c[0] * s, c[1] * s]);
            m.style(ROBES[Math.floor(r(6) * ROBES.length)], 7, at, 0).lathe(x, z, p([[0.5, 0.02], [0.41, 1.1], [0.35, 1.7], [0.44, 2.35], [0.16, 2.72]]), 8, 1.12);
            m.style(S.COL.skin, 8, at, 0).lathe(x, z - 0.03, p([[0.1, 2.68], [0.2, 2.86], [0.235, 3.03], [0.15, 3.24]]), 7);
            const c = VEILS[Math.floor(r(7) * VEILS.length)];
            // Un voile ou un foulard qui tombe sur la nuque, ou une calotte pour les enfants.
            if (kid) m.style(lin('#3a2416'), 9, at, 0).lathe(x, z + 0.05 * s, p([[0.2, 2.86], [0.26, 3.04], [0.24, 3.16]]), 7).style(c, 7, at, 0).lathe(x, z + 0.04 * s, p([[0.255, 3.14], [0.2, 3.28], [0, 3.36]]), 7);
            else m.style(c, 7, at, 0).lathe(x, z + 0.07 * s, p(r(8) > 0.5 ? [[0.46, 1.9], [0.36, 2.5], [0.28, 2.95], [0.27, 3.15], [0.16, 3.3], [0, 3.35]] : [[0.34, 2.5], [0.27, 2.95], [0.27, 3.15], [0.16, 3.3], [0, 3.35]]), 8);
        }
        return m;
    }

    // --- Les objets ----------------------------------------------------------------------------------------------------------------------------------------------------------
    const wood = lin('#6d4a2e'), stone = lin('#b99a78');
    function rough(m, x, y, z, w, h, d, seed) { return m.sheet((u, v) => { const a = u * Math.PI * 2, f = (v - 0.5) * Math.PI, r = 1 + 0.09 * sin(a * 3 + seed) * cos(f) + 0.06 * sin(a * 5 + f * 3 + seed * 2), k = 0.55; const e = q => Math.sign(q) * Math.pow(Math.abs(q), k); return [x + e(cos(a)) * e(cos(f)) * w * r, y + e(sin(f)) * h * r, z + e(sin(a)) * e(cos(f)) * d * r]; }, 16, 9); }
    // L'autel : un cube de pierres non taillées (Exode 20:22), avec une rampe.
    function altar() { const m = new M(); for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) for (let i = 0; i < 4; i++) { if (j < 3 && k > 0 && k < 3 && i > 0 && i < 3) continue; m.style(stone.map(q => q * (0.8 + 0.35 * cell(i + j * 5, k))), MAT.rock); rough(m, (i - 1.5) * 1.25, 0.55 + j * 1.05, (k - 1.5) * 1.25, 0.66, 0.56, 0.66, i + j * 3 + k * 7); } return m.style(stone.map(q => q * 0.85), MAT.rock).sheet((u, v) => { const t = v * 6, y = 4.2 * (1 - v); return [(u - 0.5) * 2.6, y + 0.05 + 0.08 * sin(u * 20 + v * 17), 2.4 + t]; }, 8, 10).sheet((u, v) => [-1.3, 4.2 * (1 - u) * v, 2.4 + u * 6], 8, 3).sheet((u, v) => [1.3, 4.2 * (1 - u) * v, 2.4 + u * 6], 8, 3); }
    function stele(seed) { return new M().style(lin('#c3a784'), MAT.rock).sheet((u, v) => { const a = u * Math.PI * 2, r = (0.95 - 0.22 * v) * (1 + 0.1 * sin(a * 2 + seed) + 0.06 * sin(a * 5 + v * 6 + seed)) * (v > 0.9 ? Math.sqrt(Math.max(0, 1 - Math.pow((v - 0.9) / 0.1, 2))) : 1); return [cos(a) * r, v * 4.6 - 0.2, sin(a) * r * 0.62]; }, 20, 16); }
    // Une borne : un piquet dans un tas de pierres, avec une bande de laine rouge.
    function bound() { const m = new M(); for (let k = 0; k < 9; k++) { const a = k * 2.399, r = k < 6 ? 0.75 : 0.32; m.style(stone.map(q => q * (0.7 + 0.4 * cell(k, 3))), MAT.rock); rough(m, cos(a) * r, k < 6 ? 0.3 : 0.75, sin(a) * r, 0.42, 0.32, 0.38, k); } return m.style(wood, 6).rod([0, 0, 0], [0.05, 4.4, 0], 0.11, 7).style(lin('#b3262f'), 7).lathe(0.04, 0, [[0.14, 3.5], [0.17, 3.55], [0.17, 3.95], [0.14, 4]], 9).sheet((u, v) => [0.15 + u * 1.7, 3.95 - v * 0.55 - 0.15 * u, 0.12 * sin(u * 5)], 8, 3); }
    function palm(seed) {
        const m = new M(), lean = 0.8 * sin(seed * 2.3), H = 10.5 + 1.4 * sin(seed * 5);
        m.style(S.COL.bark || wood, 6).tube([[0, -0.5, 0], [lean * 0.4, H * 0.35, 0], [lean * 0.8, H * 0.7, 0.1], [lean, H, 0.1]], t => 0.56 - 0.16 * t + 0.05 * sin(t * 90), 8).style(lin('#5d7f3a'), MAT.leaf);
        for (let k = 0; k < 17; k++) { const a = k * 2.399 + seed, up = 1.4 - (k / 17) * 2.5, L = 5.8; m.sheet((u, v) => { const r = u * L, w = (v - 0.5) * 1.5 * sin(Math.PI * Math.min(1, 0.12 + u * 0.88)); return [lean + cos(a) * r - sin(a) * w, H + up * u * 2.2 - u * u * 3.6 - Math.abs(w) * 0.5, 0.1 + sin(a) * r + cos(a) * w]; }, 7, 2); }
        m.style(lin('#a2521c'), 9); for (let k = 0; k < 3; k++) { const a = k * 2.1 + seed; m.ball(lean + cos(a) * 0.9, H - 1.3, sin(a) * 0.9, 0.42, 8, 1.7); }
        return m;
    }
    // Une source : un petit bassin de pierres, et l'eau qui affleure.
    function spring() { const m = new M(); for (let k = 0; k < 13; k++) { const a = k / 13 * 6.283; m.style(stone.map(q => q * (0.65 + 0.4 * cell(k, 9))), MAT.rock); rough(m, cos(a) * 2.2, 0.15, sin(a) * 1.8, 0.62, 0.42, 0.5, k * 2); } return m.style([1, 1, 1], MAT.water).lathe(0, 0, [[0, 0.24], [1.1, 0.24], [2.15, 0.24]], 22, 1.15); }
    const disc = () => new M().style([1, 1, 1], MAT.water).lathe(0, 0, [[0, 0], [5, 0], [10, 0], [17, 0]], 40, 1.35);
    function branch() { const m = new M().style(lin('#7d5a3a'), 6).tube([[-1.9, 0, 0], [-0.6, 0.12, 0.05], [0.8, 0.02, -0.05], [2, 0.16, 0.05]], t => 0.2 - 0.06 * t, 8); [[-0.6, 1], [0.5, -1], [1.2, 1]].forEach(q => m.tube([[q[0], 0.08, 0], [q[0] + 0.35, 0.3, q[1] * 0.4], [q[0] + 0.8, 0.34, q[1] * 0.75]], t => 0.09 - 0.04 * t, 6)); return m.style(lin('#6f8a3f'), 9).ball(1.35, 0.42, 0.8, 0.22, 7, 0.6).ball(1.9, 0.3, 0.1, 0.2, 7, 0.6); }
    // Un petit tas de manne : des grains blancs et ronds « comme de la graine de coriandre » (Exode 16:31).
    function manna() { const m = new M(); for (let k = 0; k < 46; k++) { const a = k * 2.399, r = 0.17 * Math.sqrt(k); m.style([0.93, 0.92, 0.86].map(q => q * (0.85 + 0.15 * cell(k, 2))), MAT.frost).ball(cos(a) * r, 0.1 + 0.32 * Math.max(0, 1 - r / 1.2), sin(a) * r, 0.1 + 0.05 * cell(k, 4), 6, 0.85); } return m; }
    // Une couronne de lumière : un simple cercle, sans pointe.
    // Un cercle d’or et huit pointes.
    function crown() { const m = new M(), ring = [], tips = []; for (let k = 0; k <= 32; k++) { const a = k / 32 * Math.PI * 2, r = k % 4 === 2 ? 0.33 : 0.3; ring.push([cos(a) * 0.3, 0, sin(a) * 0.3]); tips.push([cos(a) * r, 0.05 + 0.22 * [0, 0.45, 1, 0.45][k % 4], sin(a) * r]); } return m.style([2.1, 1.25, 0.35], MAT.light).tube(ring, 0.05, 6).tube(tips, 0.032, 5); }
    function bird() { const m = new M().style(lin('#4a4038'), 9).tube([[0, 0, -0.7], [0, 0.04, -0.4], [0, 0, 0.3], [0, 0.02, 0.9]], t => [0.04, 0.17, 0.15, 0.03][Math.round(t * 3)], 6); [-1, 1].forEach(s => m.style(lin('#5a4e44'), 9, s, 0).sheet((u, v) => [s * u * 1.7, 0.1 + 0.4 * u * (1 - u), (v - 0.5) * 0.75 * (1 - 0.7 * u) + 0.25 * u], 5, 2)); return m; }

    const F = SEA.FORMS, FORMS = {};
    ['boy', 'girl', 'moshe', 'manA', 'manB', 'manC', 'womanA', 'womanB', 'kid', 'singA', 'lamb', 'goat', 'tent1', 'tent2', 'bush', 'rock1', 'rock2'].forEach(k => { FORMS[k] = F[k]; });
    Object.assign(FORMS, { sinai, peaks: () => range(345, 1080, 330, 1, 0.0042), hills: () => range(150, 620, 120, 4, 0.0095), crowd1: () => crowd(1), crowd2: () => crowd(2), crowd3: () => crowd(3), altar, stele1: () => stele(1), stele2: () => stele(4), bound, palm1: () => palm(1), palm2: () => palm(2.4), spring, disc, branch, manna, crown, bird });

    // --- Les ciels, par nom (le champ `sky` des étapes). `storm` : le ciel couvert ; `blaze` : le feu dans la nuée. -------------------------------------------------------------------
    const SKIES = {
        day: { sun: [0.55, 0.52, 0.62], sunC: [3.2, 2.45, 1.6], zen: [0.14, 0.32, 0.66], hor: [0.64, 0.64, 0.62], gnd: [0.25, 0.18, 0.13], exp: 0.68, night: 0, storm: 0, blaze: 0 },
        dawn: { sun: [0.5, 0.2, 0.9], sunC: [3, 1.75, 0.95], zen: [0.17, 0.28, 0.52], hor: [0.84, 0.56, 0.42], gnd: [0.2, 0.15, 0.13], exp: 0.76, night: 0, storm: 0.15, blaze: 0 },
        gold: { sun: [0.62, 0.32, 0.72], sunC: [3.1, 2, 1.1], zen: [0.15, 0.28, 0.56], hor: [0.76, 0.6, 0.48], gnd: [0.23, 0.17, 0.12], exp: 0.7, night: 0, storm: 0.1, blaze: 0 },
        night: { sun: [-0.45, 0.6, 0.6], sunC: [0.13, 0.17, 0.28], zen: [0.01, 0.017, 0.05], hor: [0.04, 0.05, 0.095], gnd: [0.014, 0.016, 0.026], exp: 1.8, night: 1, storm: 0.1, blaze: 0 },
        storm: { sun: [0.35, 0.5, 0.75], sunC: [0.62, 0.5, 0.44], zen: [0.055, 0.06, 0.095], hor: [0.19, 0.165, 0.19], gnd: [0.075, 0.06, 0.055], exp: 1.12, night: 0, storm: 1, blaze: 0.1 },
        fire: { sun: [0.3, 0.6, 0.7], sunC: [0.32, 0.25, 0.25], zen: [0.03, 0.028, 0.06], hor: [0.17, 0.085, 0.07], gnd: [0.05, 0.034, 0.03], exp: 1.12, night: 0.12, storm: 0.85, blaze: 1 },
        after: { sun: [0.45, 0.62, 0.6], sunC: [2.1, 1.75, 1.35], zen: [0.14, 0.24, 0.46], hor: [0.58, 0.55, 0.55], gnd: [0.2, 0.15, 0.12], exp: 0.78, night: 0, storm: 0.55, blaze: 0.12 },
        heaven: { sun: [0.2, 0.7, -0.6], sunC: [2.6, 2, 1.35], zen: [0.1, 0.24, 0.62], hor: [1.05, 0.78, 0.52], gnd: [0.6, 0.5, 0.46], exp: 0.74, night: 0, storm: 0, blaze: 0 }
    };
    // Un ciel entre deux autres (k de 0 à 1).
    function blend(a, b, k) { const out = {}; Object.keys(b).forEach(n => { out[n] = Array.isArray(b[n]) ? b[n].map((q, i) => mix(a[n][i], q, k)) : mix(a[n], b[n], k); }); return out; }

    root.SinaiGameScene = { shaders, STEP: SEA.STEP, MOUNT, HIGH, PLACES, POOL, WATER, land: SEA.land, ground, sinaiY, FORMS, SKIES, blend, pillar: SEA.pillar };
}(self));
