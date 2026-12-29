// =========================================================================
// === TORAHAXE — « LA MER S'OUVRE » : LE DÉCOR EN 3D (la mer, les murs d'eau, le peuple) ===
// =========================================================================
// En coudées ; y = 0 est le niveau de la mer. Le rivage d'Égypte est en z = 0 et l'on va vers -z, vers l'est : le soleil se lève droit devant, quand on sort de l'eau. L'autre rive est en z = uEnd, que l'écran
// fixe quand les versets sont finis : la mer est aussi longue qu'il le faut. Le fond et l'eau sont deux nappes qui suivent la caméra ; leur forme est calculée par la carte graphique
// (`ground`, `water` plus bas), et `ground` existe aussi ici en JavaScript, pour poser les personnes et les rochers. Les deux doivent rester pareilles.
// La mer s'ouvre avec uOpen : à 0 les deux nappes se touchent, puis elles s'écartent du rivage vers le large, et leur bord devient un mur.
// Elle se referme avec uShut : tout ce qui est à l'ouest de cette ligne est refermé, et la ligne avance vers l'autre rive.
// Les personnes, le ciel, les bouffées et les couleurs finales viennent de « Bâtis le Michkan » et de « La montée à Jérusalem ».
(function (root) {
    'use strict';
    const G = root.Gl3d, M = G.Mesh, S = root.AliyaGameScene, K = root.KippurGameScene, lin = S.lin, V = G.V;
    const HALF = 15;           // la moitié de la largeur du chemin
    const MAT = { rock: 20, coral: 21, drum: 22 };

    const shape = `
uniform float uOpen;uniform float uShut;uniform float uEnd;uniform float uTime;uniform float uWind;uniform float uLevel;
float prof(float q){return q<=0.?5.*(1.-exp(q*.02)):-.2*min(q,14.)-21.2*smoothstep(10.,95.,q);}
float ground(vec2 p){float q=min(-p.y,p.y-uEnd),a=abs(p.x),land=smoothstep(0.,-40.,q);
 float h=prof(q)+.18*sin(p.x*.31+p.y*.23)*sin(p.y*.17-1.)*smoothstep(2.,14.,abs(q));
 h+=smoothstep(7.,16.,a)*1.1*(.6+.4*sin(p.y*.13))*smoothstep(14.,50.,q);
 h+=land*smoothstep(20.,90.,a)*(7.+5.*sin(p.x*.031+p.y*.021)+3.*sin(p.x*.07-p.y*.05));
 h+=smoothstep(8.,70.,p.y)*smoothstep(48.,150.,a)*(17.+9.*sin(p.x*.033+2.)+6.*sin(p.y*.041+p.x*.02))+smoothstep(90.,230.,p.y)*smoothstep(26.,130.,a)*(24.+12.*sin(p.x*.027+p.y*.013)+8.*sin(p.y*.037-p.x*.03));
 float far=smoothstep(uEnd-60.,uEnd-320.,p.y);h+=far*smoothstep(18.,170.,a)*(38.+22.*sin(p.x*.021+1.)+12.*sin(p.y*.03+p.x*.05))+smoothstep(uEnd-260.,uEnd-520.,p.y)*(34.+12.*sin(p.x*.017));
 return h;}
float shut(float z){return 1.-smoothstep(-45.,45.,z-uShut);}
float opened(float z){return smoothstep(0.,1.,(uOpen*620.+z-2.)/70.)*shut(z);}
// a : le côté (-1 ou 1), la hauteur dans le mur (0 à 1), l'éloignement du bord sur la mer.
vec3 water(vec3 a,float z){float o=opened(z),s=a.x,v=a.y,d=a.z;
 float w=${HALF}.*o+o*(.9*sin(z*.09+v*2.+uTime*.35)+.5*sin(z*.23-uTime*.6+v*4.)+1.6*(1.-v)*(1.-v)-2.6*v*v*v);
 float x=s*(w+d),t=uTime,g=ground(vec2(x,z)),k=(1.+2.2*uWind)*(.35+.65*smoothstep(0.,25.,d+20.*(1.-o)))*mix(.25,1.,smoothstep(0.,9.,-g));
 float y=uLevel+k*(.3*sin(x*.16+z*.11+t*.9)+.2*sin(-x*.21+z*.17+t*1.3)+.11*sin(x*.37+z*.4+t*2.1))+o*(2.4+.8*sin(z*.17+t*.8))*exp(-d*.16)*smoothstep(0.,5.,-g);
 // Là où la mer se referme, une grande vague se soulève.
 float c=shut(z);y+=c*(1.-c)*(26.+7.*sin(x*.3+t*3.)+5.*sin(z*.35-t*4.))*exp(-d*.07)*smoothstep(0.,12.,-g);
 float b=g-1.5;if(b>y)b=y;return vec3(x,mix(b,y,v),z);}
`;
    const sceneVs = `
in vec3 aPos;in vec3 aNor;in vec3 aCol;in float aMat;in vec2 aAnim;in vec2 aUv;
uniform mat4 uVP;uniform vec4 uPlace;uniform vec4 uGait;uniform int uMode;
${shape}
out vec3 vWorld;out vec3 vNor;out vec3 vCol;out vec2 vUv;out float vAppear;flat out int vMat;
void main(){
 vec3 p=aPos,n=aNor;vCol=aCol;vUv=aUv;vMat=int(aMat+.5);vAppear=1.;
 if(uMode==1){float z=p.z+uPlace.z;p=vec3(p.x,ground(vec2(p.x,z)),z);float e=.6;n=normalize(vec3(ground(p.xz-vec2(e,0.))-ground(p.xz+vec2(e,0.)),2.*e,ground(p.xz-vec2(0.,e))-ground(p.xz+vec2(0.,e))));vMat=30;}
 else if(uMode==2){vec3 a=vec3(p.x,aUv);float z=p.z+uPlace.z;vec3 q=water(a,z),r=water(a,z+.8);bool wall=a.y<.999;vec3 u=wall?water(vec3(a.x,a.y+.03,a.z),z):water(vec3(a.x,a.y,a.z+.8),z);
  p=q;n=cross(r-q,u-q);n=length(n)>1e-6?normalize(n)*(wall?-a.x:a.x):vec3(0.,1.,0.);if(!wall&&n.y<0.)n=-n;if(wall&&n.x*a.x>0.)n=-n;vMat=31;vUv=vec2(a.y,a.z);vCol=vec3(opened(z),ground(vec2(q.x,z)),0.);}
 else{
  if(uGait.y>0.&&aAnim.x!=0.){float a=sin(uGait.x)*uGait.y*aAnim.x,c=cos(a),s=sin(a);p.y-=aAnim.y;p.yz=vec2(p.y*c-p.z*s,p.y*s+p.z*c);p.y+=aAnim.y;n.yz=vec2(n.y*c-n.z*s,n.y*s+n.z*c);}
  if(uGait.z>0.)p*=uGait.z;
  float c=cos(uPlace.w),s=sin(uPlace.w);p=vec3(p.x*c-p.z*s,p.y,p.x*s+p.z*c)+uPlace.xyz;n=vec3(n.x*c-n.z*s,n.y,n.x*s+n.z*c);
  // Le vent : il ne touche que le bas des robes et des voiles. Les coiffures, les ceintures et les sacs ne bougent jamais.
  if(vMat==7&&aUv.y>=0.&&aUv.y<=1.)p+=n*.03*sin(uTime*3.+p.y*2.+p.x*3.)*smoothstep(1.4,.3,aPos.y);
 }
 vNor=n;vWorld=p;gl_Position=uVP*vec4(p,1.);
}`;
    const sceneFs = `
in vec3 vWorld;in vec3 vNor;in vec3 vCol;in vec2 vUv;in float vAppear;flat in int vMat;out vec4 o;
uniform mat4 uLightVP;uniform sampler2DShadow uShadow;uniform float uTexel;uniform float uFog;uniform vec3 uFireP;uniform vec3 uFireC;uniform float uOpen;uniform float uShut;uniform float uEnd;
vec3 bump(vec3 N,vec3 P,float h){vec3 a=dFdx(P),b=dFdy(P);vec3 r1=cross(b,N),r2=cross(N,a);float d=dot(a,r1);vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(d)*N-g+N*1e-9);}
float shadowAt(vec3 P,vec3 N){vec4 q=uLightVP*vec4(P+N*.16,1.);vec3 s=q.xyz*.5+.5;vec2 e=abs(s.xy-.5);float edge=smoothstep(.5,.42,max(e.x,e.y));if(edge<=0.||s.z>1.)return 1.;
 float a=0.;s.z-=.0008;for(int k=0;k<9;k++){vec2 d=vec2(float(k%3)-1.,float(k/3)-1.)*uTexel*1.15;a+=texture(uShadow,vec3(s.xy+d,s.z));}return mix(1.,a/9.,edge);}
float shut(float z){return 1.-smoothstep(-45.,45.,z-uShut);}
float opened(float z){return smoothstep(0.,1.,(uOpen*620.+z-2.)/70.)*shut(z);}
// La couleur de l'eau à travers un mur : claire et verte près de la surface, sombre au fond, dorée du côté du soleil.
vec3 deep(float y,vec3 d){float k=smoothstep(1.,-22.,y);vec3 c=mix(vec3(.10,.52,.50),vec3(.012,.12,.21),k);vec3 l=uHor*.45+uZen*.75+uSunC*.10;float s=max(dot(d,uSun),0.);
 return c*l+uSunC*vec3(.30,.55,.40)*(pow(s,4.)*.30+pow(s,24.)*.5)*(1.-.6*k);}
// Des lignes de lumière qui bougent, comme au fond d'une piscine.
float caustic(vec2 p){p+=.6*vec2(noise(vec3(p*.7,uTime*.35)),noise(vec3(p*.7+9.,uTime*.3)));float a=abs(noise(vec3(p*1.1,uTime*.45))-.5),b=abs(noise(vec3(p*1.7+4.,uTime*.4))-.5);return pow(1.-min(1.,min(a,b)*5.),3.);}
// Un poisson par case, parfois : un corps, une queue, et le chemin qu'il suit.
vec2 fish(vec2 p,float seed,float way){p.x+=uTime*way;p/=vec2(13.,5.);vec2 i=floor(p);float h=hash(vec3(i,seed));if(h<.52)return vec2(0.);vec2 f=(fract(p)-.5)*vec2(13.,5.);float s=mix(.8,1.7,fract(h*37.));f.y+=(fract(h*91.)-.5)*2.4+.25*sin(uTime*1.1+h*40.);f.x+=(fract(h*53.)-.5)*5.;f/=s;f.x*=sign(way);
 f.y+=.10*sin(f.x*2.+uTime*7.+h*30.)*smoothstep(-.5,1.6,f.x);float body=length(f*vec2(.8,2.1))-.8;float tail=max(abs(f.y)-(f.x-.75)*.55,max(.75-f.x,f.x-1.75));return vec2(smoothstep(.10,-.12,min(body,tail)),fract(h*17.));}
void main(){
 vec3 P=vWorld,E=uEye-P;float dist=length(E);vec3 Vw=E/dist;vec3 N=normalize(vNor);if(vMat<30&&dot(N,Vw)<0.)N=-N;vec3 G0=N;
 float near=smoothstep(110.,8.,dist);vec3 fd=normalize(vec3(-Vw.x,.03,-Vw.z));vec3 fdF=uFireP-P;float fire=1./(1.+dot(fdF,fdF)*.0016);vec3 fL=normalize(fdF);
 vec3 col;
 if(vMat==31){
  float wall=smoothstep(.8,.35,abs(N.y))*vCol.x;float depth=-P.y;
  vec3 q=P*vec3(.9,.9,.9);
  float r1=noise(vec3(P.x*.45+uTime*.5,P.z*.45,uTime*.5)),r2=noise(vec3(P.x*1.3,P.z*1.3+uTime*.8,uTime*.8));
  float sw=noise(vec3(P.z*.55,P.y*.10+uTime*.75,3.)),st=noise(vec3(P.z*1.9,P.y*.22+uTime*1.7,8.)),fi=noise(vec3(P.z*6.,P.y*.5+uTime*3.2,2.));
  float h=mix((r1*.5+r2*.16)*1.1,sw*1.1+st*.34+fi*.035*near,wall);N=bump(N,P,h*mix(1.,.8,wall)*smoothstep(150.,15.,dist));
  float nv=clamp(dot(N,Vw),.02,1.),fr=.03+.97*pow(1.-nv,5.);vec3 R=reflect(-Vw,N);
  vec3 D=refract(-Vw,N,.75);if(dot(D,D)<.01)D=-Vw;
  // La mer vue d'en haut.
  vec3 top=mix(vec3(.02,.13,.17),vec3(.05,.30,.31),clamp(r1*.7+.2,0.,1.))*(uHor*.5+uZen*.8+uSunC*.12)+uSunC*vec3(.05,.16,.13)*pow(max(dot(-Vw,uSun),0.),3.);
  // Le mur : la lumière qui traverse, les poissons, les filets d'eau qui coulent.
  vec3 body=deep(P.y,D);float side=sign(P.x);
  vec3 D0=refract(-Vw,G0,.75);vec3 T=D0/max(abs(D0.x),.2);vec3 q1=P+T*2.5,q2=P+T*7.;
  if(wall>.05&&dist<170.){vec2 f1=fish(q1.zy,side+2.,-2.2*side);float f2=fish(q2.zy*1.15+31.,side+7.,1.5*side).x;float seen=smoothstep(-1.,-4.,P.y)*smoothstep(-23.,-18.,P.y)*smoothstep(170.,70.,dist);
   body=mix(body,body*.38,f2*.55*seen);vec3 fc=mix(vec3(.95,.55,.20),vec3(.35,.60,.70),step(.5,f1.y));body=mix(body,fc*(uHor*.5+uZen*.5+uSunC*.12)*.9,f1.x*.8*seen);}
  body*=.78+.5*sw+.22*st;body+=deep(P.y,D)*caustic(P.zy*vec2(.35,.22))*.55*near;
  col=mix(top,body,wall);
  vec3 env=skyLite(normalize(vec3(R.x,abs(R.y)+.02,R.z)));
  // Dans le chemin, un reflet voit d'abord le mur d'en face.
  float tx=(${HALF}.+abs(P.x))/max(abs(R.x),.02),hy=P.y+R.y*tx;float inside=wall*step(R.x*P.x,0.);env=mix(env,mix(deep(hy,R)*.8,env,smoothstep(-1.,3.,hy)),inside);
  col=mix(col,env,fr*mix(.95,.55,wall));
  vec3 H=normalize(uSun+Vw);float nh=max(dot(N,H),0.);col+=uSunC*(pow(nh,260.)*4.+pow(nh,40.)*.16)*mix(1.,.55,wall);
  col+=uFireC*fire*(pow(max(dot(N,normalize(fL+Vw)),0.),60.)*1.6+.03);
  // L'écume : au bord du mur, à son pied, dans les filets les plus épais ; et la ligne du rivage.
  float crest=smoothstep(-3.4,.6,P.y)*wall+smoothstep(7.,0.,vUv.y)*vCol.x*(1.-wall);float foot=smoothstep(vCol.y+3.2,vCol.y+.2,P.y)*wall;
  float shore=smoothstep(-1.3,-.1,vCol.y-P.y)*(1.-wall);float run=smoothstep(.60,.80,st*.65+fi*.35+.14*crest)*wall;
  float seam=vCol.x*(1.-vCol.x)*4.*smoothstep(10.,0.,abs(P.x));
  float lace=noise(vec3(P.x*1.5,P.y*1.2+uTime*1.5*wall,P.z*1.5+uTime*.4))*.46+noise(vec3(P.x*3.9,P.y*3.1+uTime*2.6*wall,P.z*3.9))*.32+noise(vec3(P.x*9.7,P.y*8.+uTime*4.*wall,P.z*9.7))*.22;
  float foam=clamp(run*.42+smoothstep(.72,.35,1.-crest*.62)*smoothstep(.36,.66,lace)+foot*smoothstep(.28,.74,lace)+shore*smoothstep(.34,.60,lace+.3*sin(uTime*.8+P.x*.1))+seam*smoothstep(.3,.6,lace),0.,1.);
  vec3 white=vec3(.86,.95,.95)*(uHor*.62+uZen*.55+uSunC*(.10+.20*max(dot(N,uSun),0.)));col=mix(col,white,foam*.82);
 }else{
  vec3 base=vCol;float rough=.9,thin=0.,ao=1.;
  if(vMat==30){
   float q=min(-P.z,P.z-uEnd),sea=smoothstep(0.,6.,q),r=noise(P*.35),fine=noise(P*4.),f2=fbm(vec3(P.x*.09,1.,P.z*.09));
   vec3 sand=vec3(.60,.44,.26)*(.80+.22*r+.16*fine*near);vec3 floorC=mix(vec3(.50,.41,.28),vec3(.36,.32,.25),smoothstep(.35,.7,f2))*(.78+.26*r+.18*fine*near);
   float peb=smoothstep(.70,.80,noise(P*3.4+3.))*smoothstep(45.,8.,dist);floorC=mix(floorC,mix(vec3(.30,.28,.26),vec3(.62,.55,.45),noise(P*.9)),peb*.75);
   float moss=smoothstep(.55,.75,fbm(vec3(P.x*.22+7.,2.,P.z*.12)))*smoothstep(7.,13.,abs(P.x));floorC=mix(floorC,vec3(.10,.17,.08)*(.7+.6*fine),moss*.75);
   base=mix(sand,floorC,sea*smoothstep(-.5,-3.,P.y));float wet=smoothstep(.6,-.4,P.y)*smoothstep(-16.,-1.,q)*(1.-smoothstep(4.,14.,q));base*=1.-.35*wet;
   float steep=smoothstep(.95,.80,N.y)*(1.-sea);base=mix(base,vec3(.42,.27,.17)*(.6+.8*fbm(P*.12)),steep);
   float rip=sin(P.z*1.5+fbm(vec3(P.x*.25,0.,P.z*.25))*9.)*.5+.5;N=bump(N,P,(rip*.05+fine*.03+r*.10)*near);
   // Près des murs, la lumière qui a traversé l'eau danse sur le sable.
   float by=sea*opened(P.z)*smoothstep(-6.,-14.,P.y);ao=mix(1.,.72+.28*smoothstep(${HALF}.,9.,abs(P.x)),by);base*=1.+by*caustic(P.xz*.42)*vec3(.35,.75,.65)*smoothstep(3.,14.,abs(P.x))*1.1;
  }
  else if(vMat==20){float g=fbm(P*.9);base*=.6+.8*g;N=bump(N,P,g*.35*near);}
  else if(vMat==21){float g=noise(P*6.);base*=.7+.6*g;thin=.3;}
  else if(vMat==7){float w=noise(P*vec3(4.,1.2,4.)),q=noise(P*26.);base*=.80+.26*w+.12*q*near;thin=.22;N=bump(N,P,w*.05*near);}
  else if(vMat==8){thin=.15;rough=.6;}
  else if(vMat==9){float w=noise(P*vec3(9.,2.,9.));base*=.6+.6*w;thin=.3;}
  else if(vMat==6){float w=noise(P*vec3(2.,7.,2.));base*=.65+.55*w;}
  else if(vMat==22){thin=.35;rough=.5;}
  float NL=dot(N,uSun),sh=shadowAt(P,G0*sign(dot(G0,uSun)+1e-4)),NV=clamp(dot(N,Vw),.03,1.);
  // Au fond du chemin, le ciel n'est qu'une bande : le reste de la lumière vient de l'eau.
  float low=opened(P.z)*smoothstep(-2.,-16.,P.y);vec3 amb=mix(uGnd,mix(uHor,uZen,.42),N.y*.5+.5);amb=mix(amb,amb*.62+vec3(.10,.30,.30)*(uHor*.5+uZen*.7+uSunC*.05),low)*ao;
  vec3 diff=amb+uSunC*max(NL,0.)*sh*.9+uSunC*thin*(max(-NL,0.)*.6*mix(.4,1.,sh)+.05)+uFireC*fire*(max(dot(N,fL),0.)*.9+.08);
  vec3 H=normalize(uSun+Vw);float s=pow(max(dot(N,H),0.),mix(60.,10.,rough))*(1.-rough*.7);
  col=base*diff*.9+uSunC*sh*s*.18+(vMat<30?pow(1.-NV,3.)*(uHor*.18+uSunC*.05*sh):vec3(0.));
 }
 float fog=1.-exp(-pow(dist*uFog,1.4));col=mix(col,skyLite(fd)*.92,fog);
 o=vec4(min(col,vec3(30.)),1.);
}`;
    // La colonne : ici, la nuée bouillonne et le feu monte.
    const swap = (s, a, b) => { if (!s.includes(a)) throw new Error('bouffées : ' + a); return s.replace(a, b); };
    const puffFs = swap(swap(S.shaders.puffFs, 'vec3(vQ*1.25-vec2(0.,uTime*.09),vK.y*41.+uTime*.11)', 'vec3(vQ*1.25-vec2(0.,uTime*mix(.16,.42,uNight)),vK.y*41.+uTime*.12)'), 'vec3(vQ*3.1-vec2(0.,uTime*.2),vK.y*17.-uTime*.2)', 'vec3(vQ*3.1-vec2(0.,uTime*mix(.3,1.1,uNight)),vK.y*17.-uTime*.2)');
    const shaders = Object.assign({}, S.shaders, { sceneVs, sceneFs, puffFs });

    // --- Le sol, en JavaScript (pareil que `ground` plus haut) ------------------------------------------------------------------------------------------------
    const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, sin = Math.sin;
    const prof = q => (q <= 0 ? 5 * (1 - Math.exp(q * 0.02)) : -0.2 * Math.min(q, 14) - 21.2 * smooth(10, 95, q));
    function ground(x, z, end) {
        const q = Math.min(-z, z - end), a = Math.abs(x), land = smooth(0, -40, q);
        let h = prof(q) + 0.18 * sin(x * 0.31 + z * 0.23) * sin(z * 0.17 - 1) * smooth(2, 14, Math.abs(q));
        h += smooth(7, 16, a) * 1.1 * (0.6 + 0.4 * sin(z * 0.13)) * smooth(14, 50, q);
        h += land * smooth(20, 90, a) * (7 + 5 * sin(x * 0.031 + z * 0.021) + 3 * sin(x * 0.07 - z * 0.05));
        // Le désert se referme sur le campement (Exode 14:3) : des hauteurs de chaque côté, et une vallée d'où viennent les chars.
        h += smooth(8, 70, z) * smooth(48, 150, a) * (17 + 9 * sin(x * 0.033 + 2) + 6 * sin(z * 0.041 + x * 0.02)) + smooth(90, 230, z) * smooth(26, 130, a) * (24 + 12 * sin(x * 0.027 + z * 0.013) + 8 * sin(z * 0.037 - x * 0.03));
        const far = smooth(end - 60, end - 320, z);
        return h + far * smooth(18, 170, a) * (38 + 22 * sin(x * 0.021 + 1) + 12 * sin(z * 0.03 + x * 0.05)) + smooth(end - 260, end - 520, z) * (34 + 12 * sin(x * 0.017));
    }

    // --- Les deux nappes. Serrées près de la caméra, lâches au loin ; l'écran les déplace par pas de STEP. ---------------------------------------------------------------------
    const STEP = 4;
    const LINES = (() => { const z = []; for (let k = 26; k > 0; k--) z.push(k * STEP + (k > 16 ? Math.pow(k - 16, 2.4) * 1.6 : 0)); z.push(0); for (let k = 1; k <= 84; k++) z.push(-(k * STEP + (k > 46 ? Math.pow(k - 46, 2.25) * 0.75 : 0))); return z; })();
    function sheetOf(columns, vertex) {
        const m = new M(), n = columns.length;
        LINES.forEach(z => columns.forEach(c => { const p = vertex(c, z); m.v.push(p[0], p[1], p[2], 0, 1, 0, 1, 1, 1, 0, 0, 0, p[3] || 0, p[4] || 0); }));
        for (let j = 0; j + 1 < LINES.length; j++) for (let i = 0; i + 1 < n; i++) { const a = j * n + i; m.i.push(a, a + 1, a + n, a + 1, a + n + 1, a + n); }
        return m;
    }
    function land() { const xs = []; for (let k = -30; k <= 30; k++) { const a = Math.abs(k), s = Math.sign(k); xs.push(s * (a <= 12 ? a * 1.6 : 19.2 + Math.pow(a - 12, 2.1) * 2.6)); } return sheetOf(xs, (x, z) => [x, 0, z]); }
    function side(s) {
        const c = []; for (let k = 0; k <= 16; k++) c.push([k / 16, 0]); for (let k = 1; k <= 30; k++) c.push([1, k * 0.8 + Math.pow(k, 2.35) * 0.34]);
        return sheetOf(c, (q, z) => [s, 0, z, q[0], q[1]]);
    }

    // --- Ce qui est posé au fond --------------------------------------------------------------------------------------------------------------------------------
    const rand = seed => { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };
    function rock(seed, color) {
        const m = new M().style(color, MAT.rock), a = seed * 1.7;
        return m.sheet((u, v) => { const t = u * Math.PI * 2, f = (v - 0.5) * Math.PI, r = 1 + 0.2 * sin(t * 3 + a) * Math.cos(f) + 0.14 * sin(t * 5 + f * 4 + a * 2) + 0.12 * sin(f * 5 + a); return [Math.cos(t) * Math.cos(f) * r, 0.25 + sin(f) * 0.72 * r, sin(t) * Math.cos(f) * r * 0.85]; }, 18, 11);
    }
    // Les rochers de la course. Bas et roux, larges d'un chemin : on les saute. Hauts et sombres, en aiguille : on les contourne.
    function hurdle(seed) { const m = new M(); [[-1.5, 0.95], [0.1, 1.12], [1.55, 0.9]].forEach(([x, s], k) => m.style(lin(k === 1 ? '#b0623c' : '#96502f'), MAT.rock).sheet((u, v) => { const t = u * Math.PI * 2, f = (v - 0.5) * Math.PI, a = seed * 2.1 + k, r = s * (1 + 0.12 * sin(t * 3 + a) * Math.cos(f) + 0.1 * sin(t * 5 + f * 4 + a)); return [x + Math.cos(t) * Math.cos(f) * r * 1.05, 0.2 + sin(f) * 0.72 * r, sin(t) * Math.cos(f) * r * 0.8]; }, 14, 9)); return m; }
    function spire(seed) { const m = new M(); [[0, 0, 1.55, 5.4], [-1.35, 0.4, 0.95, 3.1], [1.3, 0.2, 1.05, 3.9]].forEach(([x, z, w, h], k) => m.style(lin('#5d5668'), MAT.rock).sheet((u, v) => { const t = u * Math.PI * 2, a = seed * 1.9 + k * 2, r = w * (1 - Math.pow(v, 1.7) * 0.86) * (1 + 0.14 * sin(t * 3 + a + v * 2) + 0.09 * sin(t * 5 + v * 9 + a)); return [x + Math.cos(t) * r + 0.3 * v * sin(a), -0.3 + v * h, z + sin(t) * r * 0.85]; }, 16, 12)); return m; }
    function coral(seed, color) {
        const m = new M().style(color, MAT.coral), r = rand(seed * 971 + 3);
        const grow = (p, d, len, w, n) => { const e = V.add(p, V.mul(V.norm(d), len)); m.tube([p, V.add(V.mix(p, e, 0.5), [r() * 0.1 - 0.05, 0, r() * 0.1 - 0.05]), e], t => w * (1 - 0.35 * t), 6); if (!n) { m.ball(e[0], e[1], e[2], w * 0.8, 6); return; } for (let k = 0; k < 2 + (r() > 0.6 ? 1 : 0); k++) grow(e, V.add(d, [r() * 1.7 - 0.85, 0.25 + r() * 0.3, r() * 1.7 - 0.85]), len * 0.78, w * 0.68, n - 1); };
        for (let k = 0; k < 3; k++) grow([r() * 0.4 - 0.2, -0.1, r() * 0.4 - 0.2], [r() * 1.2 - 0.6, 1, r() * 1.2 - 0.6], 0.62, 0.12, 3);
        return m;
    }
    function shell() { const m = new M().style(lin('#f0d9c4'), 8); return m.sheet((u, v) => { const a = (u - 0.5) * 2.5, w = 1 + 0.07 * Math.cos(u * 60); return [sin(a) * v * 0.5 * w, 0.05 + 0.2 * sin(v * Math.PI) * Math.cos(a * 0.9), -Math.cos(a) * v * 0.5 * w]; }, 40, 7); }
    function star() { const m = new M().style(lin('#d8683a'), 8); for (let k = 0; k < 5; k++) { const a = k * 1.2566; m.tube([[0, 0.08, 0], [Math.cos(a) * 0.3, 0.08, sin(a) * 0.3], [Math.cos(a + 0.1) * 0.6, 0.04, sin(a + 0.1) * 0.6]], t => 0.13 * (1 - 0.75 * t), 6); } return m; }

    // --- Le peuple. Les formes regardent vers -z, vers l'autre rive. -----------------------------------------------------------------------------------------------------
    const cream = lin('#efe3c8'), wood = lin('#6d4a2e');
    function drum(m, x, y, z, r) {
        m.style(lin('#e9dcc0'), MAT.drum).lathe(x, z, [[0, y + 0.075], [r * 0.95, y + 0.075]], 20).lathe(x, z, [[0, y - 0.02], [r * 0.95, y - 0.02]], 20);
        m.style(lin('#a4472f'), 6).lathe(x, z, [[r * 0.95, y - 0.05], [r * 1.03, y - 0.05], [r * 1.03, y + 0.1], [r * 0.95, y + 0.1]], 20);
        m.style([1, 0.66, 0.22], 0); for (let k = 0; k < 8; k++) { const a = k * 0.785; m.ball(x + Math.cos(a) * r * 1.08, y + 0.02, z + sin(a) * r * 1.08, 0.055, 6); }
        return m;
    }
    const withDrum = o => drum(S.person(Object.assign({ arms: 'shoulder' }, o)), 0.62, 3.36, -0.2, 0.42);
    function pack(m, color) { return m.style(color, 7).ball(0.02, 2.05, 0.42, 0.34, 12, 1.15).tube([[-0.2, 2.5, 0.22], [0, 2.42, 0.5], [0.24, 2.5, 0.22]], 0.05, 6); }
    // Les enfants : la même forme, plus petite à l'écran.
    // La marche : le bas du vêtement suit les jambes. `trousers` : une tunique courte sur un pantalon.
    const CLOTH = S.MAT.cloth, PLAIN = S.MAT.plain, { abs, max, min } = Math, mix = (a, b, k) => a + (b - a) * k;
    function dress(m, trousers) {
        const v = m.v, SHORT = 1.06;
        for (let k = 0; k < v.length; k += 14) {
            if (v[k + 10] || v[k + 11]) continue;
            // Le pan de la ceinture : court, il pend sans suivre les jambes.
            if (abs(v[k]) < 0.11 && v[k + 2] < -0.325 && v[k + 1] < 1.72) { v[k + 1] = max(v[k + 1], 1.28); v[k + 2] -= 0.05; continue; }
            if (trousers && v[k + 1] < 1.55) { v[k + 1] = max(SHORT, v[k + 1]); const w = 1 + 0.2 * smooth(1.55, 1.3, v[k + 1]); v[k] *= w; v[k + 2] *= w * 1.06; }
            const y = v[k + 1]; if (y < 1.5) { v[k + 10] = 1.1 * max(-1, min(1, v[k] / 0.15)) * smooth(1.5, 1.15, y); v[k + 11] = 1.5; }
        }
        if (trousers) [-1, 1].forEach(s => {
            m.style(lin('#3a4668'), CLOTH, s * 1.1, 1.5).tube([1.52, 1.4, 1.25, 1.1, 0.98, 0.88, 0.78, 0.68, 0.55, 0.4, 0.26, 0.16].map(y => [s * (0.14 + 0.06 * smooth(1.4, 0.7, y)), y, 0.01]), t => (t > 0.97 ? 0.15 : 0.16 + 0.05 * smooth(0, 0.35, t) - 0.06 * t), 12);
            m.style(lin('#5b3a22'), PLAIN, s * 1.1, 1.5).box(s * 0.2 - 0.125, -0.02, -0.33, s * 0.2 + 0.125, 0.2, 0.17, 0.09);
        });
        return m;
    }
    // Le talit katan du garçon, par-dessus sa tunique : un pan devant, un pan derrière, deux rayures bleues de chaque côté, et des tsitsit aux quatre coins. Il suit les jambes comme le bas de la tunique (`dress`).
    function talitKatan(m) {
        const from = m.v.length, WHITE = [0.93, 0.92, 0.88], BLUE = lin('#24407e'), HEM = 1.3, deep = x => Math.sqrt(1 - x * x * 4);
        // De la hauteur du pan (devant et derrière) à l'épaule : [profondeur, hauteur].
        const SIDE = [[0.47, HEM], [0.46, 1.6], [0.44, 1.9], [0.37, 2.3], [0.31, 2.5]], run = (pts, q) => { const k = min(pts.length - 2, Math.floor(q * (pts.length - 1))), f = q * (pts.length - 1) - k; return [0, 1].map(c => mix(pts[k][c], pts[k + 1][c], f)); };
        const over = x => { const d = deep(x), top = 2.77 - 0.55 * (abs(x) - 0.17), half = SIDE.map(p => [p[0] * d, p[1]]).concat([[0.17 * d, top - 0.03]]); return half.map(p => [-p[0], p[1]]).concat([[0, top]], half.slice().reverse()); };
        [-1, 1].forEach(c => [[0.17, 0.215, WHITE], [0.215, 0.245, BLUE], [0.245, 0.275, WHITE], [0.275, 0.305, BLUE], [0.305, 0.345, WHITE]].forEach(b => m.style(b[2], CLOTH).sheet((u, v) => { const x = c * mix(b[0], b[1], c > 0 ? u : 1 - u), p = run(over(x), v); return [x, p[1], p[0]]; }, 1, 24)));
        [-1, 1].forEach(z => m.style(WHITE, CLOTH).sheet((u, v) => { const x = mix(-0.17, 0.17, z < 0 ? u : 1 - u), p = run(SIDE, v); return [x, p[1], z * p[0] * deep(x)]; }, 6, 8));
        [-1, 1].forEach(x => [-1, 1].forEach(z => {
            const X = x * 0.315, Z = z * (0.47 * deep(0.315) + 0.012); m.style([0.97, 0.96, 0.92], PLAIN).rod([X, HEM + 0.06, Z], [X, HEM - 0.2, Z], 0.02, 6); for (let k = 0; k < 5; k++) m.ball(X, HEM - 0.005 - k * 0.048, Z, 0.032, 6);
            [-1.5, -0.5, 0.5, 1.5].forEach(q => m.tube([[X, HEM - 0.2, Z], [X + q * 0.022, HEM - 0.36, Z + z * 0.012], [X + q * 0.03, HEM - 0.54, Z]], 0.012, 4));
        }));
        for (let k = from; k < m.v.length; k += 14) { const y = m.v[k + 1]; if (y < 1.5) { m.v[k + 10] = 1.1 * max(-1, min(1, m.v[k] / 0.15)) * smooth(1.5, 1.15, y); m.v[k + 11] = 1.5; } }
        return m;
    }
    // Le garçon, le même dans tous les jeux : tunique courte, pantalon, et un talit katan par-dessus.
    function boy(o) { return talitKatan(dress(S.person(Object.assign({ robe: lin('#1f8a92'), head: 'cap', headColor: lin('#f3eee2'), hair: lin('#3a2416'), belt: lin('#f2c14e') }, o)), true)); }
    function girl(o) {
        const q = Object.assign({ robe: lin('#c8503f'), head: 'none', hair: lin('#4a2b18'), belt: lin('#f2c14e'), wide: 1.05 }, o), m = S.person(q);
        m.style(q.hair, 9).ball(0, 3.1, 0.06, 0.275, 12, 1.02).tube([[0, 3.05, 0.26], [0.02, 2.7, 0.4], [0, 2.35, 0.42]], t => 0.12 * (1 - 0.45 * t), 8); m.style(lin('#f2c14e'), 7).ball(0, 2.36, 0.42, 0.09, 8).lathe(0, 0, [[0.262, 3.18], [0.29, 3.2], [0.27, 3.26]], 14);
        return m;
    }
    function moshe() {
        const m = S.person({ robe: lin('#e9e1cf'), mantle: lin('#8c4a34'), beard: 0.6, hair: lin('#e6e0d4'), headColor: lin('#f3eee2'), arms: 'greet', belt: lin('#6d4a34') });
        return m.style(wood, 6).tube([[-0.62, 0, -0.35], [-0.6, 2, -0.3], [-0.58, 3.75, -0.28]], 0.055, 7).style(S.COL.skin, 8).ball(-0.55, 1.62, -0.28, 0.1, 8);
    }

    // --- Le campement et ce qui l'entoure (Exode 14:2, avec Rachi) ---------------------------------------------------------------------------------------------------------------
    // Un des deux rochers dressés de Pi-ha'Hirot : haut de 1, agrandi à l'écran.
    function crag(seed) {
        const a = seed * 2.3;
        return new M().style(lin('#a9693f'), MAT.rock).sheet((u, v) => {
            const t = u * Math.PI * 2 + Math.PI / 2, y = Math.min(1, v * 1.12), cap = v > 0.88 ? Math.sqrt(Math.max(0, 1 - Math.pow((v - 0.88) / 0.12, 2))) : 1;
            // Des pans cassés, des failles et des bancs de pierre ; la couture de la nappe est du côté caché.
            const saw = (q, s) => Math.abs(((q * s / (Math.PI * 2) + 10) % 1) - 0.5) * 2, bank = sin(y * 13 + 1.4 * sin(t * 2 + a)) + 0.6 * sin(y * 31 + 2 * sin(t * 3 + a));
            const r = (0.34 - 0.15 * Math.pow(y, 0.7)) * (1 + 0.15 * sin(t * 2 + a) + 0.13 * (saw(t, 5) - 0.5) + 0.09 * (saw(t + y * 0.35 + 0.12 * sin(y * 9 + a), 11) - 0.5) + 0.02 * sin(t * 17 + y * 19) + 0.028 * bank) * cap;
            return [Math.cos(t) * r + 0.05 * y * sin(a), y * (0.93 + 0.07 * sin(t * 2 + a)) - 0.04, sin(t) * r];
        }, 88, 72);
    }
    // Baal-Tsefon : une grande statue de pierre, sans visage. Trente coudées, socle compris.
    function idol() {
        const m = new M(), stone = lin('#b88f62'), dark = lin('#8d6a48');
        m.style(dark, MAT.rock).box(-5.4, -2, -5.4, 5.4, 1.6, 5.4, 0.25).box(-4.5, 1.6, -4.5, 4.5, 3.4, 4.5, 0.2);
        m.style(stone, MAT.rock).box(-2.5, 3.4, -2.2, -0.25, 5, 1.6, 0.4).box(0.25, 3.4, -2.2, 2.5, 5, 1.6, 0.4);
        [-1, 1].forEach(s => m.tube([[s * 1.35, 4, 0.2], [s * 1.3, 8, 0.2], [s * 1.2, 11.5, 0.2]], t => 0.95 + 0.25 * t, 12));
        m.lathe(0, 0.2, [[1.6, 9.2], [1.95, 9.4], [1.75, 12], [1.55, 13.4], [1.7, 15], [2.05, 17.4], [1.9, 18.6], [0.8, 19.4], [0.72, 20.2]], 22, 1.45);
        [-1, 1].forEach(s => { m.ball(s * 2.85, 18, 0.2, 0.95, 12); m.tube([[s * 2.95, 18, 0.2], [s * 3.2, 15, 0.2], [s * 3.1, 12.2, -0.1], [s * 2.95, 10.6, -0.4]], t => 0.72 - 0.14 * t, 10).ball(s * 2.93, 10.4, -0.45, 0.68, 10); });
        m.ball(0, 21.5, 0.1, 1.35, 18, 1.2);
        // La coiffe, les deux cornes et la haute couronne ; un collier et une ceinture peints.
        m.style(dark, MAT.rock).lathe(0, 0.35, [[1.62, 19.4], [1.72, 20.6], [1.6, 22.2], [1.3, 23], [1.1, 24.2], [0.85, 26.4], [0.5, 27.8], [0.62, 28.4], [0.4, 29], [0, 29.1]], 20);
        [-1, 1].forEach(s => m.tube([[s * 1.2, 22.8, 0], [s * 2.2, 23.1, -0.3], [s * 2.75, 24.2, -0.5], [s * 2.6, 25.4, -0.5]], t => 0.34 * (1 - 0.75 * t), 8));
        m.style(lin('#b9862f'), MAT.rock).lathe(0, 0.2, [[1.93, 17.9], [2.12, 17.7], [2.1, 17.1], [1.95, 16.9]], 22, 1.47).lathe(0, 0.2, [[1.62, 13], [1.74, 13.1], [1.74, 13.7], [1.62, 13.8]], 22, 1.47);
        return m;
    }
    // Migdol, « la tour » : un poste de guet sur une hauteur.
    function tower() {
        const m = new M().style(lin('#c39a68'), MAT.rock);
        m.box(-5, -4, -5, 5, 13, 5, 0.3).box(-5.7, 13, -5.7, 5.7, 14.2, 5.7, 0.2);
        for (let k = 0; k < 4; k++) [-1, 1].forEach(s => { const q = -5 + k * 3.33; m.box(q - 0.7, 14.2, s * 5.2 - 0.45, q + 0.7, 16, s * 5.2 + 0.45, 0.15).box(s * 5.2 - 0.45, 14.2, q - 0.7, s * 5.2 + 0.45, 16, q + 0.7, 0.15); });
        m.style([0.05, 0.035, 0.025], 0).box(-1.1, 0, -5.08, 1.1, 4.2, -4.9).box(-0.35, 8, -5.08, 0.35, 10, -4.9).box(-3.2, 8, -5.08, -2.5, 10, -4.9).box(2.5, 8, -5.08, 3.2, 10, -4.9);
        return m.style(wood, 6).rod([0, 13, 0], [0, 22, 0], 0.13, 6).style(lin('#a8322a'), 7).box(0, 20, -0.04, 3, 21.7, 0.04);
    }
    function tent(color) {
        const m = new M().style(color, 7);
        m.sheet((u, v) => { const z = v * 7 - 3.5, x = u * 8 - 4, sag = 0.35 * Math.cos(u * Math.PI * 4); return [x, Math.max(0.05, 4.1 - Math.pow(Math.abs(z), 1.1) * 0.98 + sag * (1 - Math.abs(z) / 3.5)), z]; }, 16, 12);
        [-1, 1].forEach(s => m.sheet((u, v) => { const z = u * 6.6 - 3.3; return [s * 3.9, v * Math.max(0.05, 3.9 - Math.pow(Math.abs(z), 1.1) * 0.98), z * (s > 0 && Math.abs(z) < 1 ? 1.2 : 1)]; }, 8, 4));
        m.style(wood, 6); [-4, 0, 4].forEach(x => m.rod([x, 0, 0], [x, 4.7, 0], 0.09, 6));
        [-1, 1].forEach(s => [-4, 4].forEach(x => m.rod([x, 3.6, s * 0.5], [x * 1.25, 0, s * 5], 0.03, 4)));
        return m;
    }
    function bush() { const m = new M().style(lin('#7c7a45'), 9), r = rand(77); for (let k = 0; k < 26; k++) { const a = k * 2.399, l = 0.7 + r() * 0.6, w = 0.35 + r() * 0.6; m.tube([[0, 0, 0], [Math.cos(a) * w * 0.5, l * 0.6, sin(a) * w * 0.5], [Math.cos(a) * w, l, sin(a) * w]], t => 0.035 * (1 - 0.6 * t), 4); } return m; }

    // --- L'armée d'Égypte : vue de loin, donc en formes simples, par rangées. -----------------------------------------------------------------------------------------------------------
    const linen = lin('#eee6d2'), tan = lin('#9a6238');
    function soldier(m, x, y, z, o) {
        const p = (a, q, c) => [x + a, y + q, z + c];
        if (o.walk) [-1, 1].forEach(s => m.style(tan, 8, s * 1.1, 1.4).tube([p(s * 0.17, 0.05, 0), p(s * 0.17, 1.3, 0)], 0.1, 5));
        else m.style(tan, 8).tube([p(-0.16, 0, 0), p(-0.16, 1.2, 0)], 0.1, 5).tube([p(0.16, 0, 0), p(0.16, 1.2, 0)], 0.1, 5);
        m.style(o.kilt || linen, 7).lathe(x, z, [[0.4, y + 0.85], [0.33, y + 1.4], [0.27, y + 1.75]], 9);
        m.style(o.shirt || tan, 8).lathe(x, z, [[0.27, y + 1.7], [0.3, y + 2.1], [0.36, y + 2.45], [0.12, y + 2.62], [0.11, y + 2.8]], 9, 1.15);
        m.style(tan, 8).ball(x, y + 3, z - 0.02, 0.22, 8, 1.15);
        m.style(o.cloth || linen, 7).lathe(x, z + 0.07, o.crown ? [[0.26, y + 2.95], [0.31, y + 3.2], [0.36, y + 3.5], [0.26, y + 3.8], [0, y + 3.9]] : [[0.34, y + 2.55], [0.27, y + 2.95], [0.27, y + 3.15], [0.16, y + 3.29], [0, y + 3.31]], 9);
        m.style(tan, 8).tube([p(-0.36, 2.4, 0), p(-0.5, 2, -0.15), p(-0.35, 1.8, -0.5)], 0.08, 5).tube([p(0.36, 2.4, 0), p(0.55, 2, -0.15), p(0.52, 1.95, -0.5)], 0.08, 5);
        if (o.spear) m.style(wood, 6).rod(p(0.52, 0.5, -0.5), p(0.52, 4.6, -0.5), 0.035, 4).style(lin('#c58a4a'), 8).lathe(x + 0.52, z - 0.5, [[0.08, y + 4.55], [0, y + 5]], 5);
        if (o.shield) m.style(o.shield, 6).box(x - 0.75, y + 1.1, z - 0.68, x - 0.05, y + 2.5, z - 0.58, 0.12);
    }
    function steed(m, x, color, plume) {
        m.style(color, 8).tube([[x, 2.5, 1.45], [x, 2.6, 1.2], [x, 2.55, 0.3], [x, 2.5, -0.6], [x, 2.65, -1.1], [x, 2.7, -1.3]], t => [0.12, 0.5, 0.52, 0.5, 0.42, 0.15][Math.round(t * 5)], 9);
        m.tube([[x, 2.7, -0.95], [x, 3.5, -1.5], [x, 4, -1.75]], t => 0.36 - 0.14 * t, 8).tube([[x, 4.12, -1.6], [x, 3.95, -1.95], [x, 3.6, -2.4], [x, 3.5, -2.52]], t => [0.12, 0.23, 0.15, 0.08][Math.round(t * 3)], 7);
        [[-1, -0.9, 1], [1, -0.9, 0.7], [-1, 1, -0.8], [1, 1, -1]].forEach(q => m.style(color.map(k => k * 0.8), 8, q[2], 2.2).tube([[x + q[0] * 0.27, 2.4, q[1]], [x + q[0] * 0.27, 1.2, q[1] - 0.12], [x + q[0] * 0.27, 0.05, q[1]]], t => 0.19 - 0.1 * t, 6));
        m.style(color.map(k => k * 0.35), 9).tube([[x, 4.2, -1.5], [x, 3.7, -1.2], [x, 3.05, -0.72]], 0.1, 5).tube([[x, 2.75, 1.4], [x, 2.5, 1.9], [x, 1.5, 2.05]], t => 0.13 - 0.06 * t, 5);
        m.style(plume, 7).tube([[x, 4.2, -1.75], [x, 4.7, -1.8], [x, 5, -1.55]], t => 0.12 * (1 - 0.5 * t), 5);
    }
    function wagon(m, x, o) {
        steed(m, x - 0.72, o.steed, o.plume); steed(m, x + 0.72, o.steed2 || o.steed, o.plume);
        m.style(wood, 6).rod([x, 1.4, 2.6], [x, 2.5, -0.7], 0.07, 5).rod([x - 1, 3.05, -0.75], [x + 1, 3.05, -0.75], 0.06, 5).box(x - 0.95, 1.2, 2.5, x + 0.95, 1.35, 4.2, 0.04);
        m.style(o.cab, o.gold ? 0 : 6).sheet((u, v) => { const a = -0.2 + u * (Math.PI + 0.4), y = 1.3 + v * (1.35 + 0.25 * sin(u * Math.PI)); return [x + Math.cos(a) * 0.98, y, 3.5 - sin(a) * 1.05]; }, 12, 2);
        [-1, 1].forEach(s => { const c = [x + s * 1.25, 1.12, 3.8], ring = []; for (let k = 0; k <= 14; k++) { const a = k / 14 * Math.PI * 2; ring.push([c[0], c[1] + sin(a) * 1.05, c[2] + Math.cos(a) * 1.05]); } m.style(o.wheel || wood, 6).tube(ring, 0.085, 5); for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3 + 0.2; m.rod([c[0], c[1] - sin(a), c[2] - Math.cos(a)], [c[0], c[1] + sin(a), c[2] + Math.cos(a)], 0.045, 4); } });
    }
    // Une rangée de trois chars, chacun avec son cocher et son guerrier.
    function chariots(seed) {
        const m = new M(), coat = ['#6b4226', '#3a2a20', '#a98a66', '#7d5230'].map(lin);
        for (let k = -1; k <= 1; k++) {
            const x = k * 4.7, n = seed + k + 1;
            wagon(m, x, { steed: coat[n % 4], steed2: coat[(n + 1) % 4], cab: lin(['#a8482e', '#c9953f', '#2f6d78'][n % 3]), plume: lin(['#c8372d', '#2f7fa0'][n % 2]) });
            soldier(m, x - 0.4, 1.3, 3.55, { cloth: linen }); soldier(m, x + 0.42, 1.3, 3.75, { spear: true, cloth: lin('#3f6f9a'), shield: null });
        }
        return m;
    }
    function troop() { const m = new M(), hide = ['#d8c39a', '#7a4a2c', '#c9b48c'].map(lin); for (let k = 0; k < 7; k++) soldier(m, (k - 3) * 1.95, 0, 0.12 * (k % 2), { walk: true, spear: true, shield: hide[k % 3], cloth: k % 2 ? linen : lin('#d9c9a4') }); return m; }
    function pharaoh() {
        const m = new M(), gold = [1, 0.62, 0.17];
        wagon(m, 0, { steed: lin('#efe8da'), cab: gold, gold: true, wheel: lin('#c9953f'), plume: lin('#2f62b0') });
        soldier(m, 0, 1.35, 3.6, { crown: true, cloth: lin('#2a56a8'), kilt: linen, shirt: gold.map(q => q * 0.8) });
        return m.style(wood, 6).rod([0.9, 1.3, 4.1], [0.9, 7.6, 4.1], 0.06, 5).style(gold, 0).ball(0.9, 7.8, 4.1, 0.28, 10).style(lin('#a8322a'), 7).box(0.9, 6, 4.06, 0.94, 7.3, 6);
    }
    const FORMS = {
        boy, girl, moshe, nahchon: () => S.person({ robe: lin('#2f5f8f'), beard: 0.28, headColor: lin('#e8d9b4'), belt: lin('#d9a441') }),
        manA: () => pack(S.person({ robe: lin('#b98f5a'), mantle: lin('#6d4a34'), beard: 0.34 }), lin('#d9c9a4')), manB: () => S.person({ robe: lin('#d6c6a2'), mantle: lin('#3f5f7d'), beard: 0.26, headColor: lin('#cbb489'), hair: lin('#4a3020') }), manC: () => S.person({ robe: lin('#8d9a6a'), beard: 0.48, hair: lin('#b8b2a8'), arms: 'greet', headColor: lin('#8c4a34') }),
        womanA: () => S.person({ robe: lin('#7b3648'), head: 'veil', headColor: lin('#d9c08f'), wide: 1.06 }), womanB: () => pack(S.person({ robe: lin('#4d7391'), head: 'veil', headColor: cream, wide: 1.06 }), lin('#a4552f')), kid: () => S.person({ robe: lin('#c47a45'), head: 'cap', headColor: cream, hair: lin('#3a2416') }),
        singA: () => S.person({ robe: lin('#efe9da'), mantle: lin('#5a2f56'), beard: 0.4, arms: 'greet', headColor: lin('#efe9da') }), singB: () => S.person({ robe: lin('#6e7f86'), beard: 0.3, arms: 'greet', belt: lin('#8a5a2a'), headColor: lin('#d8c9a4') }),
        miriam: () => withDrum({ robe: lin('#6b3f86'), head: 'veil', headColor: lin('#f0e4c8'), wide: 1.06, belt: lin('#e0b04a') }), danceA: () => withDrum({ robe: lin('#b8433f'), head: 'veil', headColor: lin('#f0d9a0'), wide: 1.06 }), danceB: () => withDrum({ robe: lin('#2f7f86'), head: 'veil', headColor: lin('#f3eee2'), wide: 1.06 }), danceC: () => withDrum({ robe: lin('#c78a2f'), head: 'veil', headColor: lin('#c9d9d6'), wide: 1.06 }),
        lamb: K.FORMS.lamb, goat: K.FORMS.goat,
        crag1: () => crag(1), crag2: () => crag(3), idol, tower, tent1: () => tent(lin('#4a3526')), tent2: () => tent(lin('#a58a62')), bush, chariots1: () => chariots(0), chariots2: () => chariots(2), troop, pharaoh,
        low1: () => hurdle(1), low2: () => hurdle(2), tall1: () => spire(1), tall2: () => spire(2), rock1: () => rock(1, lin('#8d8375')), rock2: () => rock(4, lin('#6f6a66')), coral1: () => coral(2, lin('#d8543f')), coral2: () => coral(5, lin('#d98a3a')), coral3: () => coral(9, lin('#a8478f')), shell, star
    };

    // --- Les heures, de -1 à 4 : l'après-midi de l'arrivée, la nuit, la fin de la nuit (la lune est passée à l'ouest), avant l'aube, l'aube, le matin ---------------------------------------------------------------------------------------------------------------
    const HOURS = [
        { sun: [0.62, 0.46, 0.62], sunC: [3.2, 2.35, 1.45], zen: [0.15, 0.32, 0.64], hor: [0.68, 0.62, 0.56], gnd: [0.24, 0.18, 0.13], exp: 0.7, night: 0 },
        { sun: [-0.35, 0.62, -0.7], sunC: [0.13, 0.17, 0.27], zen: [0.008, 0.014, 0.042], hor: [0.022, 0.036, 0.075], gnd: [0.012, 0.014, 0.022], exp: 1.75, night: 1 },
        { sun: [0.4, 0.62, 0.62], sunC: [0.2, 0.27, 0.42], zen: [0.012, 0.022, 0.06], hor: [0.034, 0.056, 0.115], gnd: [0.02, 0.022, 0.03], exp: 1.7, night: 1 },
        { sun: [0.1, 0.02, -1], sunC: [0.35, 0.2, 0.16], zen: [0.05, 0.09, 0.21], hor: [0.42, 0.24, 0.22], gnd: [0.06, 0.055, 0.07], exp: 1.15, night: 0.35 },
        { sun: [0.13, 0.17, -1], sunC: [3.1, 1.75, 0.92], zen: [0.17, 0.29, 0.54], hor: [0.86, 0.55, 0.38], gnd: [0.2, 0.16, 0.14], exp: 0.74, night: 0 },
        { sun: [0.45, 0.42, -1], sunC: [3.3, 2.65, 1.85], zen: [0.14, 0.32, 0.66], hor: [0.6, 0.67, 0.72], gnd: [0.24, 0.19, 0.14], exp: 0.7, night: 0 }
    ];
    function light(h) {
        const k = Math.max(0, Math.min(4.999, h + 1)), i = Math.floor(k), f = k - i, a = HOURS[i], b = HOURS[i + 1], v = q => V.mix(a[q], b[q], f), n = q => a[q] + (b[q] - a[q]) * f;
        return { sun: V.norm(v('sun')), sunC: v('sunC'), zen: v('zen'), hor: v('hor'), gnd: v('gnd'), exp: n('exp'), night: n('night') };
    }
    // La colonne : de nuée le jour, de feu la nuit (le programme des bouffées le sait par uNight).
    // Avec `t`, elle vit : les bouffées montent en tournant, et celles qui s'effacent en haut renaissent en bas.
    function pillar(x, y, z, size, t) {
        const out = [], q = t || 0;
        for (let k = 0; k < 26; k++) {
            const h = (k / 26 + q * 0.03) % 1, a = k * 2.399 + q * 0.32, r = size * (0.32 + 0.05 * sin(q * 0.8 + k)), lean = size * 0.16 * sin(q * 0.55 + h * 4.5);
            out.push([x + Math.cos(a) * r + lean, y + h * size * 7, z + sin(a) * r, size * (0.9 + 0.35 * sin(k * 1.9)) * (1 + 0.06 * sin(q * 1.7 + k * 2)), 1, 1, 1, 0.75 * (1 - 0.5 * h) * smooth(0, 0.07, h) * smooth(1, 0.86, h), 2, k * 0.173]);
        }
        return out;
    }

    root.SeaGameScene = { shaders, HALF, STEP, ground, land, side, FORMS, dress, light, pillar };
}(self));
