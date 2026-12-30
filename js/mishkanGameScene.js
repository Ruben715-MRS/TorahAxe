// =========================================================================
// === TORAHAXE — « BÂTIS LE MICHKAN » : LE DÉCOR EN 3D (formes, matières, lumière) ===
// =========================================================================
// Tout est en coudées, dans le repère de js/mishkanGameCore.js (x vers l'est, z vers le sud, y vers le haut). Les mesures viennent de js/mishkanCore.js, elles-mêmes tirées de
// l'Exode ; ce que le texte ne dit pas suit Rachi quand il en parle : socles hauts d'une coudée (26:17), planches épaisses d'une coudée, barres du haut et du bas en deux moitiés
// (26:26), tentures de lin qui laissent deux coudées de planche visibles et celles de poil de chèvre une (26:5, 13), peaux sur le toit seulement (26:14, Rabbi Né'hémia),
// deux coudées repliées devant l'entrée (26:9), piliers de la cour tous les cinq coudées (27:10). Les kerouvim sont des formes ailées sans visage.
// Le camp : la couleur et le signe de chaque drapeau viennent de Bamidbar Rabba 2:7 (TRIBES de js/mishkanCore.js) ; les emplacements, de js/mishkanGameCore.js (CAMPS).
// Choix de dessin, sans source : la forme de la cuve, la longueur de la rampe, les motifs brodés, les tentes, les habitants et leurs bêtes, le dessin des signes et la montagne. À RELIRE PAR UN RAV.
(function (root) {
    'use strict';
    const G = root.Gl3d, M = G.Mesh, C = root.MishkanGameCore, D = root.MishkanCore;

    // Les matières (le numéro est lu par le programme de la carte graphique, plus bas).
    const MAT = { plain: 0, gold: 1, silver: 2, copper: 3, linen: 4, veil: 5, goat: 6, skin: 7, wood: 9, water: 10, sand: 12, rock: 13, flag: 14, gate: 15, ceiling: 16, tent: 17, banner: 18 };
    const COL = {
        gold: [1.0, 0.66, 0.22], silver: [0.9, 0.89, 0.86], copper: [0.82, 0.38, 0.2], linen: [0.84, 0.8, 0.7], goat: [0.13, 0.095, 0.07], ram: [0.42, 0.06, 0.035], tachash: [0.2, 0.19, 0.27],
        wood: [0.3, 0.17, 0.08], bread: [0.5, 0.24, 0.07], earth: [0.42, 0.3, 0.18], sand: [0.56, 0.36, 0.19], white: [1, 1, 1]
    };
    const lin = hex => [1, 3, 5].map(k => Math.pow(parseInt(hex.slice(k, k + 2), 16) / 255, 2.2));

    // --- Les programmes de la carte graphique (GLSL) --------------------------------------------------------------------------------------
    const common = `
uniform vec3 uEye;uniform vec3 uSun;uniform vec3 uSunC;uniform vec3 uZen;uniform vec3 uHor;uniform vec3 uGnd;uniform float uTime;uniform float uNight;
uniform vec3 uRight;uniform vec3 uUp;uniform vec3 uForward;uniform vec2 uTan;
float hash(vec3 p){p=fract(p*.3183099+vec3(.71,.113,.419));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int k=0;k<4;k++){s+=a*noise(p);p=p*2.03+vec3(7.1,3.3,1.7);a*=.5;}return s;}
vec3 skyLite(vec3 d){float h=d.y;vec3 c=mix(uHor,uZen,pow(clamp(h,0.,1.),.5));float s=max(dot(d,uSun),0.);
 c+=uSunC*(pow(s,5.)*.035+pow(s,40.)*.09);
 return mix(c,uGnd,smoothstep(.0,-.12,h));}
`;
    const sceneVs = `
in vec3 aPos;in vec3 aNor;in vec3 aCol;in float aMat;in vec2 aAnim;in vec2 aUv;
uniform mat4 uVP;uniform float uT;uniform int uMode;uniform float uTime;uniform float uWind;uniform vec4 uPlace;uniform vec4 uGait;
out vec3 vWorld;out vec3 vNor;out vec3 vCol;out vec2 vUv;out float vAppear;flat out int vMat;
void main(){
 vec3 p=aPos;vNor=aNor;vCol=aCol;vUv=aUv;vMat=int(aMat+.5);vAppear=1.;
 float t=uT-aAnim.x;
 if(uMode==1){float k=clamp(t/.65,0.,1.);float e=1.-(1.-k)*(1.-k)*(1.-k);p.y+=aAnim.y*(1.-e);vAppear=t>0.?1.:0.;}
 else if(uMode==2){vAppear=smoothstep(0.,1.7,t)*1.02-aAnim.y;}
 else if(uMode==3){float k=clamp(t/1.1,0.,1.);float e=1.-(1.-k)*(1.-k)*(1.-k);if(aAnim.y>0.)p.x+=aAnim.y*(1.-e);else p.y-=aAnim.y*(1.-e);vAppear=t>0.?1.:0.;}
 // Une pièce posée trop tôt : elle arrive, puis tombe. 4 : les murs s'ouvrent vers l'extérieur ; 5 : l'étoffe ou les barres s'affaissent. Le sable les avale à la fin.
 else if(uMode==4||uMode==5){
  float k=clamp((uT-.6-aAnim.x*.1)/.7,0.,1.);k*=k;
  if(uMode==5)p.y=mix(p.y,.12+.2*fract(p.y*.37),k);
  else{float a=1.54*k,c=cos(a),s=sin(a);
   if(aPos.x<20.02){float r=p.x-20.;p.x=20.+r*c-p.y*s;p.y=p.y*c+r*s;vNor.xy=vec2(aNor.x*c-aNor.y*s,aNor.y*c+aNor.x*s);}
   else{float d=aPos.z<25.?-1.:1.,z0=25.+5.*d,r=(p.z-z0)*d;p.z=z0+d*(r*c+p.y*s);p.y=p.y*c-r*s;float n=aNor.z*d;vNor.y=aNor.y*c-n*s;vNor.z=d*(n*c+aNor.y*s);}
   p.y=max(p.y,.05);}
  p.y+=8.*pow(1.-clamp(uT/.45,0.,1.),2.)-smoothstep(2.3,2.9,uT)*2.5;}
 float w=0.;float ph=p.x*.55+p.z*.6;
 if(vMat==4)w=.16*sin(3.14159*clamp(aUv.y/5.,0.,1.))*sin(uTime*1.3+ph);
 else if(vMat==5||vMat==15)w=.07*(1.-clamp(aUv.y/10.,0.,1.))*sin(uTime*1.1+ph*1.6);
 else if(vMat==14||vMat==18)w=aUv.x*(.22*sin(uTime*3.4-aUv.x*1.1+p.x)+.08*sin(uTime*6.1-aUv.x*2.3+aUv.y));
 p+=aNor*w*uWind;
 // Un habitant ou une bête : la même forme posée à plusieurs endroits (uPlace), à sa taille (uGait.z), qui se balance un peu (uGait.x : son moment).
 // Le personnage du joueur marche : ses pieds et ses bras tournent autour de aAnim.y (uGait.w : l'ampleur du pas ; uGait.x : où il en est).
 vec3 n=aNor;
 if(uGait.w>0.&&uGait.w>0.){
  if(aAnim.y>1.&&aAnim.y<1.7){float k=max(0.,cos(uGait.x)*aAnim.x)*uGait.w*1.5*smoothstep(1.,.62,p.y),c=cos(-k),s=sin(-k);p.y-=.82;p.yz=vec2(p.y*c-p.z*s,p.y*s+p.z*c);p.y+=.82;n.yz=vec2(n.y*c-n.z*s,n.y*s+n.z*c);}
  p.y-=1.-cos(uGait.w*1.1*sin(uGait.x));
 }
 if(uGait.w>0.&&aAnim.x!=0.){float a=sin(uGait.x)*uGait.w*aAnim.x,c=cos(a),s=sin(a);p.y-=aAnim.y;p.yz=vec2(p.y*c-p.z*s,p.y*s+p.z*c);p.y+=aAnim.y;n.yz=vec2(n.y*c-n.z*s,n.y*s+n.z*c);}
 if(uGait.z>0.){p*=uGait.z;p.x+=sin(uTime*.9+uGait.x)*.012*p.y*uGait.y;p.z+=sin(uTime*.7+uGait.x*2.)*.01*p.y*uGait.y;float c=cos(uPlace.w),s=sin(uPlace.w);p=vec3(p.x*c-p.z*s,p.y,p.x*s+p.z*c)+uPlace.xyz;vNor=vec3(n.x*c-n.z*s,n.y,n.x*s+n.z*c);}
 vWorld=p;gl_Position=uVP*vec4(p,1.);
 if(vAppear<=0.&&uMode!=2)gl_Position=vec4(2.,2.,2.,1.);
}`;
    const sceneFs = `
in vec3 vWorld;in vec3 vNor;in vec3 vCol;in vec2 vUv;in float vAppear;flat in int vMat;out vec4 o;
uniform mat4 uLightVP;uniform sampler2DShadow uShadow;uniform float uTexel;uniform float uFade;uniform float uFog;
uniform float uRoof;uniform float uDoor;uniform vec2 uRoom;uniform vec3 uLampP;uniform vec3 uLampC;uniform vec3 uFireP;uniform vec3 uFireC;uniform vec3 uPillarP;uniform vec3 uPillarC;uniform float uHalf;uniform sampler2D uSigns;
const vec3 TEKHELET=vec3(.014,.055,.25),ARGAMAN=vec3(.17,.014,.1),SHANI=vec3(.5,.022,.018),SHESH=vec3(.8,.74,.62),OR=vec3(.95,.6,.2);
vec3 bump(vec3 N,vec3 P,float h){vec3 a=dFdx(P),b=dFdy(P);vec3 r1=cross(b,N),r2=cross(N,a);float d=dot(a,r1);vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(d)*N-g+N*1e-9);}
// Le même relief, calculé sans passer par les points voisins de l'image : pas de marches dans les reflets de l'or.
vec3 dent(vec3 N,vec3 P,float f,float k){vec2 e=vec2(.06,0.);vec3 q=P*f;float n=noise(q);vec3 g=vec3(noise(q+e.xyy)-n,noise(q+e.yxy)-n,noise(q+e.yyx)-n)/e.x;return normalize(N-k*(g-N*dot(g,N)));}
float shadowAt(vec3 P,vec3 N){vec4 q=uLightVP*vec4(P+N*.09,1.);vec3 s=q.xyz*.5+.5;vec2 m=abs(s.xy-.5);float edge=smoothstep(.499,.44,max(m.x,m.y));if(edge<=0.||s.z>1.)return 1.;
 float a=0.;s.z-=.0006;for(int k=0;k<9;k++){vec2 d=vec2(float(k%3)-1.,float(k/3)-1.)*uTexel*1.15;a+=texture(uShadow,vec3(s.xy+d,s.z));}return mix(1.,a/9.,edge);}
float lightAt(vec3 P,vec3 L,float k){vec3 d=L-P;return 1./(1.+dot(d,d)*k);}
// La lumière dans la Tente couverte : un peu de jour par l'entrée, et les lampes.
vec3 innerAmbient(vec3 P){float open=uDoor*exp(-(50.-P.x)/17.);return (uHor*.5+uSunC*.075)*(.05+.13*uDoor+.5*open)+uLampC*lightAt(P,uLampP,.035)*.16;}
// Ce que reflète l'or à l'intérieur : la paroi d'en face, le plafond brodé, le sable ou l'entrée.
// (Un pli de rideau dépasse la pièce : sans borne sur t, l'exponentielle devient infinie et laisse des points blancs.)
vec3 innerMirror(vec3 P,vec3 R){vec3 lo=vec3(uRoom.x,0.,20.),hi=vec3(uRoom.y,10.,30.);vec3 inv=1./(R+vec3(1e-4));vec3 t=clamp(max((lo-P)*inv,(hi-P)*inv),0.,300.);float k=min(t.x,min(t.y,t.z));vec3 H=P+R*k;
 vec3 w=exp(-(t-vec3(k))*.55);w/=w.x+w.y+w.z;float e=smoothstep(-.25,.25,R.x),u=smoothstep(-.2,.2,R.y);
 vec3 c=OR*.8*w.z+mix(vec3(.3,.2,.11),vec3(.16,.08,.2),u)*w.y+mix(vec3(.14,.08,.22),vec3(.34,.16,.14),e)*w.x;
 vec3 l=innerAmbient(H)*1.7+uLampC*lightAt(H,uLampP,.06)*.6;vec3 r=c*l+(uHor*.8+uSunC*.09)*uDoor*e*w.x*.9*mix(1.,.45,smoothstep(20.,0.,P.x-19.));
 float g=max(dot(R,normalize(uLampP-P)),0.);r+=uLampC*(pow(g,90.)*.9+pow(g,16.)*.12);return r;}
float line(float x,float w){float f=fract(x);return smoothstep(w,0.,min(f,1.-f));}
// Les broderies : des rangs de bleu, de pourpre et d'écarlate, et un motif d'ailes déployées (parokhet, plafond) ou de fleurs (rideaux des portes).
vec3 embroidery(vec2 p,bool wings,out float gloss){
 vec3 c=TEKHELET;gloss=0.;float band=fract(p.y/2.5);
 if(band<.05||band>.95)c=SHANI;else if(band<.17||band>.88)c=ARGAMAN;
 float edge=min(min(abs(band-.05),abs(band-.95)),min(abs(band-.17),abs(band-.88)));c=mix(c,OR*.8,smoothstep(.011,.003,edge));
 vec2 cell=vec2(fract(p.x/2.)*2.-1.,(band-.55)*2.5);vec2 q=vec2(abs(cell.x),cell.y);float d;
 if(wings){float a=1.;for(int k=0;k<6;k++){float f=float(k)/5.;vec2 e=q-vec2(.05,-.5);float ang=mix(1.35,.12,f),len=mix(1.05,.72,f);vec2 dir=vec2(cos(ang),sin(ang));float al=dot(e,dir),of=dot(e,vec2(-dir.y,dir.x))+.16*al*al;
   a=min(a,max(abs(of)-.062*sqrt(max(0.,1.-pow(abs(al/len*2.-1.),4.))),max(-al,al-len)));}
  a=min(a,length((q-vec2(0.,-.5))*vec2(1.,1.4))-.1);d=a;}
 else{float r=length(q-vec2(0.,.05)),an=atan(cell.y-.05,cell.x);d=abs(r-.36-.12*cos(an*6.))-.035;d=min(d,r-.12);d=min(d,abs(length(q-vec2(1.,.05))-.2)-.03);}
 float m=smoothstep(.02,-.01,d);c=mix(c,wings?mix(SHESH,OR,.55):SHANI*1.1,m);if(!wings)c=mix(c,SHESH,smoothstep(.02,.0,abs(d)-.012));gloss=m*.35;
 return c;}
void main(){
 if(vAppear<=0.)discard;
 vec3 P=vWorld,E=uEye-P;float dist=length(E);vec3 Vw=E/dist;
 // La silhouette dorée de la pièce attendue : un point de l'image sur deux, plus vive sur les bords.
 if(uFade>1.5){if(mod(floor(gl_FragCoord.x)+floor(gl_FragCoord.y),2.)<.5)discard;float rim=1.-abs(dot(normalize(vNor),Vw)),dim=1.-.72*uRoof*step(19.9,P.x)*step(P.x,50.3)*step(20.,P.z)*step(P.z,30.);o=vec4(dim*vec3(2.6,1.45,.22)*(1.+.3*sin(uTime*3.2)+1.2*rim*rim),1.);return;}
 if(uFade>0.){float k=smoothstep(3.4,1.2,dist)*uFade;if(k>hash(vec3(gl_FragCoord.xy,1.)))discard;}
 vec3 N=normalize(vNor);if(vMat!=12&&dot(N,Vw)<0.)N=-N;vec3 G0=N;
 vec3 base=vCol;float metal=0.,rough=.85,thin=0.,ao=1.;float near=smoothstep(60.,8.,dist);
 if(vMat==1){metal=1.;float g=noise(P*vec3(5.,.7,5.));rough=.2+.14*g;N=dent(dent(N,P,.9,.07*near),P,3.3,.045*near);base*=.9+.14*g;}
 else if(vMat==2){metal=1.;rough=.3;float g=noise(P*4.);base*=.92+.1*g;N=bump(N,P,noise(P*7.)*.01*near);}
 else if(vMat==3){metal=1.;float g=fbm(P*1.7);rough=.3+.25*g;base=mix(base,vec3(.3,.12,.07),smoothstep(.45,.75,g)*.7);N=bump(N,P,noise(P*5.)*.02*near);}
 else if(vMat==4){float w=noise(vec3(vUv*vec2(9.,9.),0.));base*=.92+.1*w;thin=.5;N=bump(N,P,(sin(vUv.x*60.)*sin(vUv.y*60.))*.002*smoothstep(14.,3.,dist));ao=.75+.25*smoothstep(0.,1.2,P.y);}
 else if(vMat==5||vMat==15||vMat==16){float g;base=embroidery(vUv,vMat!=15,g);rough=.9-g;float w=noise(vec3(vUv*22.,3.));base*=.85+.25*w;thin=vMat==16?0.:.18;N=bump(N,P,w*.012*smoothstep(16.,3.,dist));}
 else if(vMat==6){float w=noise(vec3(vUv*vec2(3.,26.),1.));base*=.7+.7*w;rough=.95;N=bump(N,P,w*.03*near);base=mix(base,base*.55,line(vUv.x/4.,.02));}
 else if(vMat==7){float w=fbm(P*1.6);base*=.65+.7*w;float seam=max(line(P.x/3.,.03),line(P.z/2.5,.03));base*=1.-.45*seam;rough=.75;N=bump(N,P,(w*.12-seam*.05)*near);if(vCol.b>vCol.r)base=mix(base,mix(vec3(.42,.2,.1),vec3(.2,.34,.2),noise(P*.8)),smoothstep(.45,.7,noise(P*2.3+4.)));}
 else if(vMat==9){float w=noise(P*vec3(2.,9.,2.));base*=.7+.5*w;}
 else if(vMat==10){metal=0.;rough=.05;N=normalize(vec3(sin(P.x*9.+uTime*2.)*.03,1.,cos(P.z*8.+uTime*1.7)*.03));}
 else if(vMat==12||vMat==13){
  float rock=vMat==13?1.:smoothstep(.93,.72,N.y);float far=smoothstep(500.,40.,dist);
  float r=noise(P*vec3(.35,.35,.35)),fine=noise(P*7.);
  vec3 sand=base*(.82+.22*r+.14*fine*near);sand=mix(sand,base*vec3(.82,.76,.72),smoothstep(.55,.8,fbm(P*.06))*.6);
  float rip=sin(P.x*2.1+P.z*1.1+fbm(P*.32)*9.);
  float strata=fbm(vec3(P.x*.006,P.y*.05,P.z*.006)+fbm(P*.012)*1.2);vec3 stone=mix(vec3(.30,.135,.075),vec3(.52,.30,.17),strata);stone*=.7+.6*fbm(P*.05);
  base=mix(sand,stone,rock);rough=.95;
  vec3 N0=N;N=normalize(mix(bump(N,P,rip*.03*smoothstep(110.,10.,dist)+fine*.03*near+noise(P*2.3)*.03*smoothstep(90.,15.,dist)),bump(N,P,fbm(P*.045)*7.+fbm(P*.18)*1.6*far),rock));N=normalize(mix(N0,N,smoothstep(.1,.5,dot(N,N0))));
 }
 else if(vMat==18){
  // Le drapeau d'une tribu : son signe au milieu (une case de l'image des signes), clair ou sombre selon la couleur, et un galon.
  thin=.35;float cell=floor(vUv.y/10.);vec2 q=vec2(vUv.x,vUv.y-cell*10.),e=(q-vec2(4.5,3.))/5.+.5;float on=step(.02,e.x)*step(e.x,.98)*step(.02,e.y)*step(e.y,.98);e=clamp(e,.02,.98);
  float sign=texture(uSigns,(vec2(mod(cell,4.),floor(cell/4.))+vec2(e.x,1.-e.y))/vec2(4.,3.)).r*on;
  vec3 ink=dot(base,vec3(.3,.59,.11))>.38?vec3(.05,.045,.06):vec3(.92,.78,.45);
  float hem=min(min(q.x,9.-q.x),min(q.y,6.-q.y));base=mix(base,ink,max(sign,smoothstep(.16,.2,hem)*smoothstep(.36,.32,hem)*.8));base*=.86+.2*noise(P*vec3(4.,9.,4.));}
 else if(vMat==14||vMat==17){thin=.35;float w=noise(P*vec3(3.,9.,3.));base*=.8+.35*w;}
 float inside=(P.x>19.92&&P.x<50.3&&P.z>19.92&&P.z<30.08&&P.y<10.12)?uRoof:0.;
 // uRoom : la pièce où l'on est, d'ouest en est. La lampe n'éclaire pas l'autre côté de la parokhet ; le rideau lui-même, plissé, est toujours vu du bon côté.
 float back=vMat==5?0.:(step(P.x,uRoom.x+.05)*step(25.,uRoom.x)+step(uRoom.y-.05,P.x)*step(uRoom.y,35.))*inside;
 float NV=clamp(dot(N,Vw),.03,1.),NL=dot(N,uSun);float sh=shadowAt(P,G0*sign(dot(G0,uSun)+1e-4));
 // Ambiance : le ciel au-dessus, le sable en dessous ; plus sombre près du sol, au pied des choses.
 ao*=(vMat==12)?1.:mix(.72,1.,smoothstep(0.,1.6,P.y));
 vec3 amb=mix(uGnd*.75,mix(uHor,uZen,.45),N.y*.5+.5)*ao;
 if(inside>0.){float corner=smoothstep(0.,2.4,min(P.z-20.,30.-P.z)+.5)*.45+.55;amb=mix(amb,innerAmbient(P)*corner*(1.-.75*back),inside);}
 vec3 diff=amb+uSunC*max(NL,0.)*sh;
 diff+=uSunC*thin*max(-NL,0.)*.55+uSunC*thin*.05;
 // Les feux : les lampes de la ménorah, le feu de l'autel, la colonne de feu de la nuit.
 vec3 spec=vec3(0.);
 vec3 F0=mix(vec3(.04),base,metal);float a=rough*rough;
 for(int k=0;k<4;k++){
  vec3 L=uSun,c=uSunC*sh;
  if(k==1){vec3 d=uLampP-P;L=normalize(d);c=uLampC*lightAt(P,uLampP,.09)*mix(1.,inside*(1.-back),uRoof);}
  else if(k==2){vec3 d=uFireP-P;L=normalize(d);c=uFireC*lightAt(P,uFireP,.03)*(1.-inside);}
  else if(k==3){vec3 d=uPillarP-P;L=normalize(d);c=uPillarC*lightAt(P,uPillarP,.0011)*(1.-inside*.97);}
  float nl=max(dot(N,L),0.);
  if(k>0)diff+=c*(nl*.85+.15*thin+.05);
  vec3 H=normalize(L+Vw);float nh=clamp(dot(N,H),0.,1.),a2=a*a+.0005,dd=nh*nh*(a2-1.)+1.;
  float D=a2/(3.14159*dd*dd),vis=.25/(mix(nl,1.,a*.5)*mix(NV,1.,a*.5)+.01);vec3 F=F0+(1.-F0)*pow(1.-clamp(dot(H,Vw),0.,1.),5.);
  spec+=c*F*min(D*vis,28.)*nl;
 }
 vec3 R=reflect(-Vw,N);R.y=mix(R.y,abs(R.y),step(P.y,.1));
 vec3 env=skyLite(normalize(mix(R,N,rough*.6)));
 // Dehors, l'or voit aussi les murs clairs et la montagne à l'horizon.
 env=mix(env,uGnd*1.1,smoothstep(.22,-.05,R.y)*.45);env+=uPillarC*pow(max(dot(R,normalize(uPillarP-P)),0.),6.)*.25;
 if(inside>0.)env=mix(env,innerMirror(P,R)*(1.-.8*back),inside);
 vec3 Fe=F0+(max(vec3(1.-rough),F0)-F0)*pow(1.-NV,5.);
 float envK=mix(.12+.6*(1.-rough),1.,metal)*mix(1.,ao,.7);
 vec3 col=base*(1.-metal)*diff*.85+spec+env*Fe*envK+base*metal*diff*.1;
 if(vMat==10)col=mix(col,env*.6+vec3(.01,.04,.05),.6);
 float fog=1.-exp(-pow(dist*uFog,1.35));vec3 fd=normalize(vec3(-Vw.x,.03,-Vw.z));
 col=mix(col,skyLite(fd)*.92,fog*(1.-inside));
 o=vec4(min(col,vec3(40.)),1.);
}`;
    const skyFs = `
in vec2 vUv;out vec4 o;uniform float uShift;
void main(){
 vec2 q=vUv*2.-1.;q.y-=uShift;vec3 d=normalize(uForward+uRight*q.x*uTan.x+uUp*q.y*uTan.y);
 vec3 c=skyLite(vec3(d.x,max(d.y,0.),d.z));float s=max(dot(d,uSun),0.);
 c+=uSunC*(smoothstep(.99965,.9998,s)*mix(9.,2.4,uNight)+pow(s,900.)*.5);
 if(uNight>.01&&d.y>0.){vec3 g=d*210.;vec3 i=floor(g);float h=hash(i);vec3 f=fract(g)-.5;float st=smoothstep(.32,.0,length(f))*step(.985,h);
  float tw=.7+.3*sin(uTime*2.+h*900.);float milky=fbm(d*vec3(3.,5.,3.)+4.)*smoothstep(.45,.0,abs(dot(d,normalize(vec3(.5,.35,-.8)))));
  c+=(vec3(.9,.95,1.1)*st*tw*(1.2+3.*fract(h*77.))+vec3(.06,.07,.12)*milky)*uNight*smoothstep(0.,.2,d.y);}
 if(d.y>.01){
  vec2 p=d.xz/(d.y+.16);vec3 w=vec3(p*.95+uTime*.004,uTime*.006);
  float n=fbm(w)+.25*fbm(w*3.1);float cov=smoothstep(.62,.95,n);
  float lit=clamp((n-fbm(w+vec3(uSun.xz*.22,0.))-.25*fbm(w*3.1+vec3(uSun.xz*.22,0.)))*2.6+.55,0.,1.);
  vec3 cc=mix(uZen*.55+uHor*.35,uHor*.55+uSunC*.24,lit)+uSunC*pow(s,8.)*.25;
  c=mix(c,cc,cov*smoothstep(.01,.16,d.y)*.92);
 }
 o=vec4(c,1.);
}`;
    const puffVs = `
layout(location=0) in vec4 aP;layout(location=1) in vec4 aC;layout(location=2) in vec2 aK;
uniform mat4 uVP;uniform vec3 uRight;uniform vec3 uUp;
out vec2 vQ;out vec4 vC;out vec2 vK;out vec3 vW;
void main(){vQ=vec2(gl_VertexID%2,gl_VertexID/2)*2.-1.;vC=aC;vK=aK;vec3 u=aK.x>.5&&aK.x<1.5?vec3(0.,1.,0.):uUp;vW=aP.xyz+(uRight*vQ.x+u*vQ.y)*aP.w;gl_Position=uVP*vec4(vW,1.);}`;
    // Genres : 0 fumée et poussière, 1 flamme, 2 nuée, 3 lueur, 5 encens (éclairé par les braises).
    const puffFs = `
in vec2 vQ;in vec4 vC;in vec2 vK;in vec3 vW;out vec4 o;
uniform vec3 uPillarC;uniform vec3 uLampP;
void main(){
 float r=length(vQ);if(r>1.)discard;
 if(vK.x<.5||vK.x>4.5){float n=fbm(vec3(vQ*1.6,vK.y*37.+uTime*.25));float a=smoothstep(1.,.15,r+(n-.5)*.9)*vC.a;vec3 l=mix(uHor,uZen,.4)+uSunC*.35;if(vK.x>4.5){vec3 d=uLampP-vW;l=vec3(1.5,1.1,.72)*(.35+1./(1.+dot(d,d)*.1));}o=vec4(vC.rgb*l*a,a);}
 else if(vK.x<1.5){vec2 q=vQ;float y=q.y*.5+.5;float n=noise(vec3(q.x*2.2+vK.y*9.,y*2.6-uTime*2.6,vK.y*31.+uTime*.6));q.x+=(n-.5)*.75*y;
  float w=mix(.62,.02,pow(y,.8))*smoothstep(0.,.14,y);float f=smoothstep(w,w*.15,abs(q.x))*smoothstep(1.,.55,y+(n-.5)*.5);
  vec3 c=mix(vec3(1.,.2,.03),vec3(1.,.72,.3),f*f)*f*vC.a;o=vec4(c*vC.rgb,f*.15*vC.a);}
 else if(vK.x<2.5){
  float n=fbm(vec3(vQ*1.25-vec2(0.,uTime*.09),vK.y*41.+uTime*.11)),n2=fbm(vec3(vQ*3.1-vec2(0.,uTime*.2),vK.y*17.-uTime*.2));
  float body=1.-r+(n-.5)*.75+(n2-.5)*.3;float a=smoothstep(.12,.62,body)*vC.a;a*=smoothstep(1.5,9.,length(uEye-vW));
  vec3 nn=normalize(uRight*vQ.x+uUp*vQ.y-uForward*sqrt(max(0.,1.-r*r))+(n2-.5)*.7);
  float l=clamp(dot(nn,uSun)*.5+.5,0.,1.);vec3 c=mix(uZen*.6+uHor*.5,uHor*.45+uSunC*.42,l*l);c*=.72+.5*n;
  float fire=pow(clamp(n*1.1+n2*.55-.18,0.,1.),3.)*mix(.3,1.,smoothstep(8.,34.,vW.y));c=mix(c,c*.4+mix(vec3(1.,.16,.02),vec3(1.,.62,.2),fire)*(.3+4.2*fire),uNight);
  o=vec4(c*vC.rgb*a,a);}
 else{float a=pow(1.-r,2.5)*vC.a;o=vec4(vC.rgb*a,0.);}
}`;
    const postFs = `
in vec2 vUv;out vec4 o;uniform sampler2D uTex;uniform sampler2D uGlow;uniform float uExposure;uniform float uBloom;uniform float uFlash;uniform float uTime;
vec3 aces(vec3 x){const mat3 A=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);
 x=A*x;x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.432951)+.238081);return clamp(B*x,0.,1.);}
void main(){vec3 c=texture(uTex,vUv).rgb+texture(uGlow,vUv).rgb*uBloom;vec2 q=vUv-.5;c*=uExposure*(1.-dot(q,q)*.75);c+=uFlash;
 c=aces(c);c=pow(c,vec3(1./2.2));float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.12);
 c+=(fract(sin(dot(gl_FragCoord.xy+fract(uTime)*60.,vec2(12.9898,78.233)))*43758.5453)-.5)/200.;o=vec4(c,1.);}`;

    // --- Un hasard toujours pareil, et le relief ---------------------------------------------------------------------------------------------
    function random(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
    const cellHash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
    function noise2(x, y) {
        const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
        const a = cellHash(i, j), b = cellHash(i + 1, j), c = cellHash(i, j + 1), d = cellHash(i + 1, j + 1);
        return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
    }
    const ridge = (x, y) => { let a = 0.5, s = 0, w = 1; for (let k = 0; k < 6; k++) { let n = 1 - Math.abs(2 * noise2(x, y) - 1); n *= n * w; w = Math.min(1, n * 1.8); s += n * a; x = x * 2.07 + 3.1; y = y * 2.07 + 1.7; a *= 0.5; } return s; };
    const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    // Le campement est plat ; plus loin des dunes, puis les montagnes ; le mont Sinaï à l'ouest, derrière le Michkan.
    function ground(x, z) {
        const dx = x - 50, dz = z - 25, r = Math.hypot(dx, dz);
        if (r < 340) return 0;
        const dunes = smooth(340, 900, r) * (noise2(x / 170, z / 120) * 26 + noise2(x / 60, z / 45) * 6);
        const east = smooth(-0.2, 0.9, dx / r);
        const range = smooth(800, 1900, r) * (0.35 + 0.65 * (1 - east)) * ridge(x / 720 + 9, z / 720 + 4) * 560;
        const sd = Math.hypot(x + 1050, z + 130), sinai = Math.pow(Math.max(0, 1 - sd / 900), 1.35) * (560 + 420 * (ridge(x / 420, z / 420) - 0.35));
        return dunes + range + Math.max(0, sinai);
    }

    // --- Les formes, étape par étape --------------------------------------------------------------------------------------------------------------
    const P = C.PLACES;
    const T = D.TABERNACLE;
    // Les 48 planches : [x0, z0, x1, z1] au sol, au sud, au nord puis à l'ouest (l'ordre d'Exode 26:18-25).
    function plankRects() {
        const out = [], w = T.planks.plankWidth;
        for (let k = 0; k < T.planks.south; k++) out.push([50 - w * (k + 1), 30, 50 - w * k, 31]);
        for (let k = 0; k < T.planks.north; k++) out.push([50 - w * (k + 1), 19, 50 - w * k, 20]);
        for (let k = 0; k < T.planks.west + T.planks.corners; k++) out.push([19, 19 + w * k, 20, 19 + w * (k + 1)]);
        return out;
    }

    function sockets() {
        const m = new M().style(COL.silver, MAT.silver);
        plankRects().forEach((r, k) => {
            const alongX = r[2] - r[0] > r[3] - r[1];
            for (let h = 0; h < 2; h++) {
                m.at(k * 0.035 + h * 0.03, 9);
                if (alongX) m.box(r[0] + 0.75 * h + 0.015, 0, r[1], r[0] + 0.75 * (h + 1) - 0.015, 1, r[3], 0.05);
                else m.box(r[0], 0, r[1] + 0.75 * h + 0.015, r[2], 1, r[1] + 0.75 * (h + 1) - 0.015, 0.05);
            }
        });
        return m;
    }
    function planks() {
        const m = new M();
        plankRects().forEach((r, k) => {
            m.style(COL.gold, MAT.gold, k * 0.085, 16);
            m.box(r[0] + 0.012, 1, r[1] + (k >= 40 ? 0.012 : 0), r[2] - 0.012, 10, r[3] - (k >= 40 ? 0.012 : 0), 0.045);
        });
        return m;
    }
    function bars() {
        const m = new M().style(COL.gold, MAT.gold);
        const ring = (x, y, z, alongX) => { const p = []; for (let s = 0; s <= 10; s++) { const a = s / 10 * Math.PI * 2; p.push(alongX ? [x, y + Math.cos(a) * 0.24, z + Math.sin(a) * 0.24] : [x + Math.sin(a) * 0.24, y + Math.cos(a) * 0.24, z]); } m.tube(p, 0.05, 5); };
        [[31.22, 0], [18.78, 0.35]].forEach(side => [2.5, 7.5].forEach((y, k) => {
            m.at(side[1] + k * 0.25, 26).rod([34.98, y, side[0]], [49.7, y, side[0]], 0.15);
            m.at(side[1] + k * 0.25 + 0.1, 40).rod([19.3, y, side[0]], [35.02, y, side[0]], 0.15);
            m.at(side[1], -8);
            for (let x = 20.75; x < 50; x += 3) ring(x, y, side[0], true);
        }));
        [2.5, 7.5].forEach((y, k) => { m.at(1 + k * 0.2, -14).rod([18.78, y, 19.3], [18.78, y, 25.02], 0.15).rod([18.78, y, 24.98], [18.78, y, 30.7], 0.15); for (let z = 19.75; z < 31; z += 1.5) ring(18.78, y, z, false); });
        // La barre du milieu passe dans l'épaisseur des planches : on ne la voit qu'arriver.
        [30.5, 19.5].forEach((z, k) => m.at(1.2 + k * 0.3, 34).rod([19.6, 5, z], [49.9, 5, z], 0.16));
        return m;
    }
    function pillar(m, x, z, h, delay, base) {
        m.style(base, base === COL.silver ? MAT.silver : MAT.copper, delay, 10).box(x - 0.42, 0, z - 0.42, x + 0.42, 0.7, z + 0.42, 0.07);
        m.style(COL.gold, MAT.gold, delay + 0.08, 14).lathe(x, z, [[0, 0.7], [0.3, 0.7], [0.27, 0.9], [0.24, 1.1], [0.23, h - 0.9], [0.3, h - 0.7], [0.23, h - 0.55], [0.34, h - 0.2], [0.34, h], [0, h]], 14);
    }
    function pillars() {
        const m = new M();
        [21.2, 23.7, 26.3, 28.8].forEach((z, k) => pillar(m, 30.5, z, 9.6, k * 0.16, COL.silver));
        [21, 23, 25, 27, 29].forEach((z, k) => pillar(m, 50.1, z, 9.6, 0.7 + k * 0.16, COL.copper));
        return m;
    }

    // Une tenture jetée sur le Michkan d'un côté à l'autre : le toit, puis `side` coudées qui tombent. `lift` : de combien elle s'écarte des parois.
    function covering(m, lift, side, x0, x1) {
        const total = 12 + 2 * lift + 2 * side, corner = 0.25;
        const profile = s => {
            const d = Math.abs(s) - 6 - lift, z = s < 0 ? -1 : 1;
            if (d < -corner) return [25 + s, 10 + lift + 0.05 * Math.cos(s * 1.2)];
            if (d < corner) { const a = (d + corner) / (2 * corner) * Math.PI / 2; return [25 + z * (6 + lift - corner + Math.sin(a) * corner), 10 + lift - corner + Math.cos(a) * corner]; }
            return [25 + z * (6 + lift), 10 + lift - d];
        };
        m.sheet((u, v) => {
            const s = (v - 0.5) * total, p = profile(s), x = x1 + (x0 - x1) * u, low = Math.max(0, 10 - p[1]) / 9;
            const fold = low * (0.12 * Math.sin(x * 2.3) + 0.08 * Math.sin(x * 5.1 + 1));
            return [x, p[1], p[0] + (s < 0 ? -1 : 1) * Math.max(0, fold + low * 0.12)];
        }, 90, 56, (u, v) => [(x1 - x0) * u, v * total], u => u);
    }
    // Ce qui pend derrière, à l'ouest.
    function backFlap(m, lift, bottom) {
        m.sheet((u, v) => { const y = 10 + lift - v * (10 + lift - bottom), z = 19 - lift + u * (12 + 2 * lift); return [19 - lift - v * (0.1 + 0.12 * Math.sin(z * 2.4)), y, z]; }, 40, 14, (u, v) => [u * 12, 30 + v * 9], () => 0.98);
    }
    function tent() {
        const m = new M();
        m.style(COL.white, MAT.ceiling, 0); covering(m, 0.04, 8, 19, 50); backFlap(m, 0.04, 1);
        m.style(COL.goat, MAT.goat, 1.5); covering(m, 0.2, 9, 19, 50.4); backFlap(m, 0.2, 0.1);
        // Deux coudées repliées devant l'entrée, « comme une fiancée qui voile son visage » (Rachi, 26:9).
        m.sheet((u, v) => [50.4 + 0.62 * Math.sin(Math.min(1, v * 4) * 1.57) + 0.07 * Math.sin(u * 40) * v, 10.22 - v * 2, 18.8 + u * 12.4], 60, 6, (u, v) => [u * 12, v * 2], () => 0.02);
        m.style(COL.ram, MAT.skin, 3); roofSkin(m, 10.36, 6.25, 19, 50.3);
        m.style(COL.tachash, MAT.skin, 4.2); roofSkin(m, 10.6, 5.7, 19.6, 49.7);
        return m;
    }
    function roofSkin(m, y, half, x0, x1) {
        m.sheet((u, v) => {
            const s = (v - 0.5) * 2, e = Math.max(0, Math.abs(s) - 0.92) / 0.08;
            return [x1 + (x0 - x1) * u, y + 0.07 * Math.sin(u * 47) * Math.cos(v * 9) - e * e * 0.3, 25 + s * half + 0.08 * Math.sin(u * 60) * e];
        }, 60, 24, null, u => u);
    }

    function poles(m, x, y, z, half, gap, alongX, r) {
        [-1, 1].forEach(s => (alongX ? m.rod([x - half, y, z + s * gap], [x + half, y, z + s * gap], r) : m.rod([x + s * gap, y, z - half], [x + s * gap, y, z + half], r)));
    }
    // Une couronne d'or autour d'un bord.
    function crown(m, x, y, z, w, d, h) {
        const e = 0.035;
        m.box(x - w / 2 - e, y, z - d / 2 - e, x + w / 2 + e, y + h * 0.45, z - d / 2 + e, 0.02).box(x - w / 2 - e, y, z + d / 2 - e, x + w / 2 + e, y + h * 0.45, z + d / 2 + e, 0.02);
        m.box(x - w / 2 - e, y, z - d / 2, x - w / 2 + e, y + h * 0.45, z + d / 2, 0.02).box(x + w / 2 - e, y, z - d / 2, x + w / 2 + e, y + h * 0.45, z + d / 2, 0.02);
        const spike = (px, pz) => m.lathe(px, pz, [[0.045, y + h * 0.4], [0.02, y + h * 0.75], [0.03, y + h * 0.85], [0, y + h]], 6);
        for (let q = -w / 2; q <= w / 2 + 0.01; q += w / Math.round(w / 0.17)) { spike(x + q, z - d / 2); spike(x + q, z + d / 2); }
        for (let q = -d / 2; q <= d / 2 + 0.01; q += d / Math.round(d / 0.17)) { spike(x - w / 2, z + q); spike(x + w / 2, z + q); }
    }
    // Un keroub : une forme drapée, sans visage, les ailes levées au-dessus du couvercle, tournée vers l'autre (`face` : +1 vers le sud).
    function keruv(m, x, y, z, face) {
        m.lathe(x, z, [[0, y], [0.2, y], [0.19, y + 0.1], [0.13, y + 0.42], [0.15, y + 0.6], [0.09, y + 0.74], [0, y + 0.76]], 14);
        m.ball(x, y + 0.86, z + face * 0.03, 0.105, 12);
        [-1, 1].forEach(s => {
            for (let k = 0; k < 11; k++) {
                const reach = 1.0 - k * 0.05, raise = 0.88 - k * 0.062, r0 = 0.066 - k * 0.002;
                const pts = [];
                for (let q = 0; q <= 8; q++) { const t = q / 8; pts.push([x + s * (0.1 + 0.24 * Math.sin(t * 2.2) + k * 0.008), y + 0.58 - k * 0.022 + raise * Math.sin(t * 1.62), z + face * (reach * t * t * 0.92 - 0.12 * Math.sin(t * 3.1))]); }
                m.tube(pts, t => 0.012 + r0 * Math.sin(Math.PI * Math.min(1, 0.18 + t * 0.8)), 6);
            }
        });
    }
    function ark() {
        const m = new M(), p = P.ark, b = 0.35;
        m.style(COL.gold, MAT.gold, 0, 6).box(p.x - p.w / 2, b, p.z - p.d / 2, p.x + p.w / 2, b + 1.5, p.z + p.d / 2, 0.05);
        [-1, 1].forEach(s => [-1, 1].forEach(q => m.box(p.x + s * 0.68 - 0.1, 0, p.z + q * 1.15 - 0.1, p.x + s * 0.68 + 0.1, b, p.z + q * 1.15 + 0.1, 0.03)));
        crown(m, p.x, b + 1.5, p.z, p.w, p.d, 0.22);
        // Les barres, d'est en ouest, sur les petits côtés : elles n'en sortent jamais (25:15).
        m.at(0.9, 6); poles(m, p.x, b + 1.15, p.z, 4.6, p.d / 2 + 0.17, true, 0.09);
        m.at(1.7, 8).box(p.x - p.w / 2 + 0.03, b + 1.5, p.z - p.d / 2 + 0.03, p.x + p.w / 2 - 0.03, b + 1.68, p.z + p.d / 2 - 0.03, 0.04);
        keruv(m, p.x, b + 1.67, p.z - 0.98, 1); keruv(m, p.x, b + 1.67, p.z + 0.98, -1);
        return m;
    }
    // Un rideau tendu du nord au sud, qui se déroule de haut en bas. `folds` : la profondeur des plis.
    function curtain(m, x, z0, z1, top, folds) {
        m.sheet((u, v) => { const z = z0 + (z1 - z0) * u, y = top * v; return [x + folds * (Math.sin(z * 4.2) * 0.7 + Math.sin(z * 9.1 + 1) * 0.3) * (1.15 - 0.55 * v), Math.max(0.04, y), z]; }, Math.round((z1 - z0) * 9), 16, (u, v) => [(z1 - z0) * u, top * v], (u, v) => 1 - v);
    }
    function parokhet() { const m = new M().style(COL.white, MAT.veil); curtain(m, 30, 20.05, 29.95, 9.7, 0.13); m.style(COL.gold, MAT.gold, 0, 0); m.sheet((u, v) => [30 + 0.09 * Math.cos(v * 6.28), 9.7 + 0.09 * Math.sin(v * 6.28), 20.02 + 9.96 * u], 2, 8, null, () => 0); return m; }
    function massakh() { const m = new M().style(COL.white, MAT.gate); curtain(m, 50.6, 19.2, 30.8, 9.8, 0.14); return m; }

    function table() {
        const m = new M(), p = P.table;
        m.style(COL.gold, MAT.gold, 0, 5);
        [-1, 1].forEach(s => [-1, 1].forEach(q => m.lathe(p.x + s * 0.88, p.z + q * 0.4, [[0, 0], [0.085, 0], [0.09, 0.08], [0.06, 0.16], [0.055, 1.3], [0.075, 1.4]], 10)));
        m.box(p.x - 0.95, 1.12, p.z - 0.45, p.x + 0.95, 1.29, p.z + 0.45, 0.02).box(p.x - 1, 1.4, p.z - 0.5, p.x + 1, 1.5, p.z + 0.5, 0.03);
        crown(m, p.x, 1.5, p.z, 2, 1, 0.14);
        poles(m, p.x, 1.2, p.z, 2, 0.58, true, 0.05);
        // Douze pains en deux piles de six, tenus par des montants d'or.
        [-0.48, 0.48].forEach((dx, pile) => {
            m.style(COL.gold, MAT.gold, 0.8, 5);
            [-1, 1].forEach(q => m.box(p.x + dx - 0.05, 1.5, p.z + q * 0.52 - 0.025, p.x + dx + 0.05, 2.85, p.z + q * 0.52 + 0.025, 0.02));
            for (let k = 0; k < 6; k++) {
                const y = 1.53 + k * 0.215;
                m.style(COL.bread, MAT.plain, 1.1 + (k * 2 + pile) * 0.12, 3);
                m.box(p.x + dx - 0.4, y, p.z - 0.46, p.x + dx + 0.4, y + 0.09, p.z + 0.46, 0.045).box(p.x + dx - 0.4, y, p.z - 0.49, p.x + dx + 0.4, y + 0.155, p.z - 0.41, 0.035).box(p.x + dx - 0.4, y, p.z + 0.41, p.x + dx + 0.4, y + 0.155, p.z + 0.49, 0.035);
            }
        });
        return m;
    }
    // Les sept lampes, d'est en ouest : leur place sert aussi aux flammes.
    const LAMPS = [-3, -2, -1, 0, 1, 2, 3].map(k => [P.menorah.x + k * 0.29, 3.02, P.menorah.z]);
    function menorah() {
        const m = new M().style(COL.gold, MAT.gold, 0, 5), x = P.menorah.x, z = P.menorah.z;
        const cup = (cx, y, s) => m.lathe(cx, z, [[0.028 * s, y - 0.05], [0.05 * s, y], [0.075 * s, y + 0.07], [0.055 * s, y + 0.07], [0.03 * s, y + 0.03]], 10);
        const knob = (cx, y, s) => m.ball(cx, y, z, 0.062 * s, 10, 0.8);
        [0, 1, 2].forEach(k => { const a = k / 3 * Math.PI * 2 + 0.5; m.tube([[x, 0.42, z], [x + Math.cos(a) * 0.2, 0.34, z + Math.sin(a) * 0.2], [x + Math.cos(a) * 0.36, 0.12, z + Math.sin(a) * 0.36], [x + Math.cos(a) * 0.48, 0.02, z + Math.sin(a) * 0.48]], t => 0.06 - 0.018 * t, 8).ball(x + Math.cos(a) * 0.48, 0.05, z + Math.sin(a) * 0.48, 0.06, 8); });
        m.lathe(x, z, [[0, 0.3], [0.2, 0.32], [0.15, 0.45], [0.075, 0.55], [0.055, 0.8], [0.055, 2.95]], 14);
        // Trois paires de branches droites, en diagonale, jusqu'à la hauteur de la tige : la plus basse est la plus longue (Rachi, 25:32).
        [[1.5, 3], [1.83, 2], [2.16, 1]].forEach(b => {
            knob(x, b[0], 1.5);
            [-1, 1].forEach(s => {
                const end = s * b[1] * 0.29, at = t => [x + end * t, b[0] + (2.9 - b[0]) * t, z];
                m.tube([at(0), at(0.5), at(0.97), [x + end, 2.96, z]], 0.042, 8);
                [0.55, 0.72, 0.88].forEach(t => { const q = at(t); knob(q[0], q[1], 1); });
                cup(x + end, 2.9, 1.1);
            });
        });
        [0.95, 1.25, 2.45, 2.68].forEach(y => cup(x, y, 1.2)); knob(x, 1.08, 1.4); knob(x, 2.55, 1.3); cup(x, 2.9, 1.1);
        LAMPS.forEach(l => m.lathe(l[0], l[2], [[0, 2.94], [0.06, 2.95], [0.1, 3.0], [0.095, 3.03], [0.05, 3.01], [0, 3.0]], 10));
        return m;
    }
    function horns(m, x, y, z, half, s) { [-1, 1].forEach(a => [-1, 1].forEach(b => m.box(x + a * (half - s / 2) - s / 2, y, z + b * (half - s / 2) - s / 2, x + a * (half - s / 2) + s / 2, y + s, z + b * (half - s / 2) + s / 2, s * 0.12))); }
    function goldAltar() {
        const m = new M().style(COL.gold, MAT.gold, 0, 5), p = P.goldAltar;
        m.box(p.x - 0.46, 0, p.z - 0.46, p.x + 0.46, 1.8, p.z + 0.46, 0.03).box(p.x - 0.5, 0, p.z - 0.5, p.x + 0.5, 0.14, p.z + 0.5, 0.03).box(p.x - 0.5, 1.72, p.z - 0.5, p.x + 0.5, 1.85, p.z + 0.5, 0.02);
        crown(m, p.x, 1.85, p.z, 1, 1, 0.13); horns(m, p.x, 1.85, p.z, 0.5, 0.17);
        m.at(0.5, 5); poles(m, p.x, 1.55, p.z, 1.7, 0.56, true, 0.045);
        m.style([0.9, 0.12, 0.02], MAT.plain, 0.4, 5).ball(p.x, 1.86, p.z, 0.2, 10, 0.35);
        return m;
    }
    // La pelle d'or et ses braises, posée entre les barres de l'arche (la visite de Kippour).
    function pan() {
        const m = new M(), p = C.INNER.pan;
        m.style(COL.gold, MAT.gold, 0, 0).lathe(p.x, p.z, [[0, 0.06], [0.34, 0.06], [0.42, 0.3], [0.45, 0.3], [0.38, 0.02], [0, 0.02]], 20);
        m.tube([[p.x + 0.42, 0.26, p.z], [p.x + 0.7, 0.32, p.z], [p.x + 1.15, 0.36, p.z]], 0.045, 8);
        m.style([0.9, 0.16, 0.03], MAT.plain, 0, 0);
        for (let k = 0; k < 22; k++) { const a = k * 2.399, r = 0.068 * Math.sqrt(k); m.ball(p.x + Math.cos(a) * r, 0.2 + 0.03 * Math.sin(k * 5), p.z + Math.sin(a) * r, 0.075, 6); }
        return m;
    }
    function altar() {
        const m = new M(), p = P.altar, r = P.ramp;
        m.style(COL.copper, MAT.copper, 0, 9).box(p.x - 2.5, 0, p.z - 2.5, p.x + 2.5, 2.9, p.z + 2.5, 0.06);
        m.box(p.x - 2.62, 1.55, p.z - 2.62, p.x + 2.62, 1.72, p.z + 2.62, 0.05).box(p.x - 2.58, 2.82, p.z - 2.58, p.x + 2.58, 3, p.z + 2.58, 0.05);
        horns(m, p.x, 3, p.z, 2.5, 0.75);
        // La grille de cuivre sous le contour (27:4-5).
        m.at(0.5, 9);
        for (let k = 0; k <= 10; k++) {
            const q = -2.5 + k * 0.5;
            [-1, 1].forEach(s => { m.rod([p.x + q, 0.35, p.z + s * 2.58], [p.x + q, 1.5, p.z + s * 2.58], 0.045, 5).rod([p.x + s * 2.58, 0.35, p.z + q], [p.x + s * 2.58, 1.5, p.z + q], 0.045, 5); });
        }
        for (let y = 0.35; y < 1.6; y += 0.38) [-1, 1].forEach(s => { m.rod([p.x - 2.5, y, p.z + s * 2.6], [p.x + 2.5, y, p.z + s * 2.6], 0.045, 5).rod([p.x + s * 2.6, y, p.z - 2.5], [p.x + s * 2.6, y, p.z + 2.5], 0.045, 5); });
        // Le bois, puis la rampe au sud, sans marches.
        m.style(COL.wood, MAT.wood, 0.8, 7);
        for (let k = 0; k < 5; k++) { m.rod([p.x - 1.5, 3.14, p.z - 1.2 + k * 0.6], [p.x + 1.5, 3.14, p.z - 1.2 + k * 0.6], 0.16, 7).rod([p.x - 1.2 + k * 0.6, 3.42, p.z - 1.5], [p.x - 1.2 + k * 0.6, 3.42, p.z + 1.5], 0.16, 7); }
        m.style(COL.earth, MAT.rock, 0.3, -0.01);
        const z0 = r.z - r.d / 2, z1 = r.z + r.d / 2, x0 = r.x - r.w / 2, x1 = r.x + r.w / 2;
        m.drop = 6;
        m.sheet((u, v) => [x0 + (x1 - x0) * u, 2.9 * (1 - v) + 0.02, z0 + (z1 - z0) * v], 4, 12);
        [x0, x1].forEach(x => m.sheet((u, v) => [x, (2.9 * (1 - u) + 0.02) * v, z0 + (z1 - z0) * u], 12, 2));
        return m;
    }
    function laver() {
        const m = new M().style(COL.copper, MAT.copper, 0, 6), x = P.laver.x, z = P.laver.z;
        m.lathe(x, z, [[0, 0], [0.95, 0], [1, 0.1], [0.85, 0.25], [0.4, 0.45], [0.3, 0.8], [0.42, 1.1], [0, 1.12]], 24);
        m.lathe(x, z, [[0, 1.1], [0.55, 1.15], [1.05, 1.5], [1.24, 2.05], [1.2, 2.45], [1.32, 2.6], [1.24, 2.62], [1.12, 2.45], [1.1, 2.3]], 30);
        [0, Math.PI].forEach(a => m.tube([[x + Math.cos(a) * 1.05, 1.65, z + Math.sin(a) * 1.05], [x + Math.cos(a) * 1.4, 1.62, z + Math.sin(a) * 1.4], [x + Math.cos(a) * 1.52, 1.4, z + Math.sin(a) * 1.52]], 0.08, 8));
        m.style([0.05, 0.14, 0.16], MAT.water, 0, 6).lathe(x, z, [[0, 2.36], [1.12, 2.36]], 24);
        return m;
    }

    // La cour : un pilier toutes les cinq coudées, les toiles entre eux, la porte à l'est.
    function court() {
        const m = new M(), H = 5, posts = [];
        for (let k = 0; k < 20; k++) posts.push([100 - k * 5, 50]);
        for (let k = 0; k < 10; k++) posts.push([0, 50 - k * 5]);
        for (let k = 0; k < 20; k++) posts.push([k * 5, 0]);
        for (let k = 0; k < 10; k++) posts.push([100, k * 5]);
        posts.forEach((p, k) => {
            const d = k * 0.035;
            m.style(COL.copper, MAT.copper, d, -6).box(p[0] - 0.35, 0, p[1] - 0.35, p[0] + 0.35, 0.4, p[1] + 0.35, 0.05);
            m.style(COL.wood, MAT.wood, d, -6).lathe(p[0], p[1], [[0.16, 0.4], [0.14, H + 0.1]], 10);
            m.style(COL.silver, MAT.silver, d, -6).lathe(p[0], p[1], [[0.17, H - 0.35], [0.19, H - 0.3], [0.19, H - 0.1], [0.17, H - 0.05]], 10).lathe(p[0], p[1], [[0.17, H + 0.05], [0.25, H + 0.15], [0.22, H + 0.35], [0, H + 0.42]], 10);
            // Le piquet de cuivre et sa corde (27:19).
            const out = p[1] === 50 ? [0, 1] : p[1] === 0 ? [0, -1] : p[0] === 0 ? [-1, 0] : [1, 0];
            if (!(p[0] === 100 && p[1] > 15 && p[1] < 35)) { m.style([0.4, 0.32, 0.22], MAT.wood, d + 0.4, -6).rod([p[0], H, p[1]], [p[0] + out[0] * 3, 0.25, p[1] + out[1] * 3], 0.03, 4); m.style(COL.copper, MAT.copper, d + 0.4, -6).rod([p[0] + out[0] * 3.1, 0, p[1] + out[1] * 3.1], [p[0] + out[0] * 2.95, 0.5, p[1] + out[1] * 2.95], 0.06, 5); }
        });
        return m;
    }
    // Les toiles (à part : elles se déroulent de haut en bas).
    function hangings() {
        const m = new M(), H = 5;
        const run = (a, b, delay) => {
            const len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / len, -(b[0] - a[0]) / len];
            m.style(COL.linen, MAT.linen, delay);
            m.sheet((u, v) => { const s = u * len, wave = 0.16 * Math.sin(s * 2.6) + 0.09 * Math.sin(s * 6.3 + 1), sag = 0.12 * Math.sin((s % 5) / 5 * Math.PI) * v; return [a[0] + (b[0] - a[0]) * u + n[0] * wave * (1.1 - 0.7 * v), Math.max(0.05, v * (H - 0.05) - sag), a[1] + (b[1] - a[1]) * u + n[1] * wave * (1.1 - 0.7 * v)]; }, Math.round(len * 5), 8, (u, v) => [u * len, v * H], (u, v) => 1 - v);
        };
        run([100, 50], [0, 50], 0.6); run([0, 50], [0, 0], 1); run([0, 0], [100, 0], 1.4); run([100, 0], [100, 15], 1.8); run([100, 35], [100, 50], 1.8);
        return m;
    }
    function gate() { const m = new M().style(COL.white, MAT.gate, 2.2); curtain(m, 100.2, 15, 35, 4.95, 0.16); return m; }

    // Le sable et les montagnes : des anneaux de plus en plus larges.
    function land() {
        const m = new M().style(COL.sand, MAT.sand), A = 320, B = 120, pos = [];
        const at = (r, a) => { const x = 50 + Math.cos(a) * r, z = 25 + Math.sin(a) * r; return [x, ground(x, z), z]; };
        for (let b = 0; b <= B; b++) for (let a = 0; a < A; a++) pos.push(at(4200 * Math.pow(b / B, 2.1) + 0.01, a / A * Math.PI * 2));
        pos.forEach(p => {
            const r = Math.hypot(p[0] - 50, p[2] - 25), e = Math.max(4, r * 0.012);
            const n = r < 330 ? [0, 1, 0] : G.V.norm([ground(p[0] - e, p[2]) - ground(p[0] + e, p[2]), 2 * e, ground(p[0], p[2] - e) - ground(p[0], p[2] + e)]);
            m.vertex(p, n, 0, 0);
        });
        for (let b = 0; b < B; b++) for (let a = 0; a < A; a++) { const n = (a + 1) % A; m.quad(b * A + a, b * A + n, (b + 1) * A + n, (b + 1) * A + a); }
        return m;
    }
    // --- Le camp -------------------------------------------------------------------------------------------------------------------------------------
    const CLOTH = [[0.15, 0.1, 0.066], [0.24, 0.155, 0.095], [0.1, 0.075, 0.056], [0.36, 0.27, 0.18], [0.2, 0.115, 0.07]];
    const RUGS = ['#8c2f2a', '#2f4f6b', '#7a5a2c', '#5a2f4a', '#3d6048'].map(lin);
    // Une tente de poil de chèvre, longue et basse, tenue par des piquets et des cordes. `a` : le long de la tente ; `b` : de l'avant (vers le Michkan) à l'arrière.
    function tentShape(m, c, t, tint) {
        const w = t.w, d = t.deep, big = t.kind === 'prince' ? 1.32 : 1, front = 3.9 * big, ridge = 5.5 * big, back = 2.5 * big, bays = big > 1 ? 4 : 3;
        const at = (a, y, b) => { const q = c.at(t.u + a, t.d + b); return [q.x, y, q.z]; };
        const pick = Math.floor(t.seed * 997), cloth = big > 1 ? lin('#e4d6b4') : CLOTH[pick % CLOTH.length], half = d / 2;
        const roofY = (a, b) => {
            const f = b < 0 ? -b / half : b / half, low = b < 0 ? front : back, e = Math.abs(Math.sin((a / w + 0.5) * bays * Math.PI));
            return ridge + (low - ridge) * Math.pow(Math.min(1.1, f), 0.86) - (0.16 + 0.34 * f) * Math.pow(e, 0.8) * big;
        };
        m.style(cloth, MAT.goat).sheet((u, v) => { const a = (u - 0.5) * w, b = -half - 0.7 + v * (d + 1); return at(a, roofY(a, b), b); }, bays * 5, 8, (u, v) => [v * d, u * w]);
        // Une bande aux couleurs de la tribu, au bord du toit.
        if (tint) m.style(tint, MAT.tent).sheet((u, v) => { const a = (u - 0.5) * w; return at(a, roofY(a, -half - 0.7) - v * 0.55 * big - 0.12 * Math.abs(Math.sin(a * 3.1)) * v, -half - 0.72); }, bays * 5, 1);
        // Le fond et les côtés, puis le devant : deux pans de toile qui laissent une porte, tantôt à droite, tantôt à gauche.
        const wall = (f, n, color, mat) => m.style(color, mat).sheet(f, n, 3, (u, v) => [v * 4, u * w]);
        const dark = cloth.map(q => q * 0.8);
        wall((u, v) => { const a = (u - 0.5) * w; return at(a, 0.02 + v * (roofY(a, half) - 0.05), half + 0.12 * Math.sin(a * 3) * (1 - v) + 0.35 * (1 - v)); }, bays * 4, dark, MAT.goat);
        [-1, 1].forEach(s => wall((u, v) => { const b = (u - 0.5) * d; return at(s * (w / 2 - 0.08 + 0.25 * (1 - v)), 0.02 + v * (roofY(s * w / 2, b) - 0.05), b); }, 6, dark, MAT.goat));
        const door = (pick % 2 ? 1 : -1) * w * 0.2, gap = 1.35 * big, curtain = big > 1 ? lin('#efe6cf') : CLOTH[(pick + 3) % CLOTH.length].map(q => q * 1.35);
        [[-w / 2, door - gap], [door + gap, w / 2]].forEach(q => wall((u, v) => { const a = q[0] + (q[1] - q[0]) * u; return at(a, 0.04 + v * (roofY(a, -half) - 0.06), -half + 0.13 * Math.sin(a * 5.2) * (1.1 - 0.7 * v)); }, Math.max(4, Math.round((q[1] - q[0]) * 2.2)), curtain, MAT.tent));
        // Le pan de la porte, relevé sur le côté, et l'intérieur dans l'ombre.
        m.style(curtain.map(q => q * 0.9), MAT.tent).sheet((u, v) => { const a = door + gap - u * (0.35 + 1.5 * v * v); return at(a, 0.4 + v * (roofY(a, -half) - 0.5), -half - 0.14 - 0.12 * Math.sin(u * 9)); }, 6, 5);
        const rug = RUGS[pick % RUGS.length];
        m.style(rug, MAT.tent).sheet((u, v) => at((u - 0.5) * (w - 0.8), 0.05, -half - 1.7 * v + (1 - v) * (d - 0.8)), 1, 1);
        m.style(rug.map(q => q * 0.5 + 0.12), MAT.tent).sheet((u, v) => at(door + (u - 0.5) * 2.2 * big, 0.07, -half - 1.5 + v * 1.1), 1, 1);
        // Les piquets, les cordes et leurs chevilles.
        m.style(COL.wood, MAT.wood);
        for (let k = 0; k <= bays; k++) { const a = (k / bays - 0.5) * (w - 0.3), y = roofY(a, -half - 0.6); m.rod(at(a, 0, -half - 0.6), at(a, y + 0.3, -half - 0.6), 0.075 * big, 5); }
        m.style([0.42, 0.34, 0.23], MAT.plain);
        for (let k = 0; k <= bays; k++) { const a = (k / bays - 0.5) * (w - 0.3); if (Math.abs(a - door) > gap || big > 1) m.rod(at(a, roofY(a, -half - 0.6) + 0.1, -half - 0.6), at(a * 1.03, 0.05, -half - 2.7), 0.028, 3); m.rod(at(a, roofY(a, half), half), at(a * 1.05, 0.05, half + 1.9), 0.028, 3); }
        // Une jarre près de la porte.
        const j = at(door - (door > 0 ? 1 : -1) * (gap + 0.9), 0, -half - 0.55), s = 0.8 + 0.3 * t.seed;
        m.style(lin('#a8643c'), MAT.plain).lathe(j[0], j[2], [[0, 0], [0.24, 0], [0.4, 0.45], [0.42, 0.75], [0.2, 1.1], [0.17, 1.2], [0.24, 1.3]].map(q => [q[0] * s, q[1] * s]), 10);
    }
    // Le drapeau d'une tribu, face au Michkan ; celui de la tribu de tête est plus grand. La case de son signe est rangée dans les coordonnées de l'étoffe.
    function flagShape(m, c) {
        const k = D.TRIBES.indexOf(c.tribe), z = c.head ? 1.3 : 1, o = C.OUT[c.side], top = 17.5 * z, x = c.flag.x, y = c.flag.z;
        m.style(COL.wood, MAT.wood).lathe(x, y, [[0.26, 0], [0.24, 1], [0.17, top], [0, top + 0.05]], 8).style(COL.gold, MAT.gold).ball(x, top + 0.2, y, 0.34, 8, 1.3);
        m.style(lin(c.tribe.color).map(q => q * 1.1 + 0.012), MAT.banner).sheet((u, v) => { const a = 0.15 + u * 9 * z, b = top - 6.3 * z + v * 6 * z; return o[0] ? [x, b, y + a] : [x + a, b, y]; }, 16, 6, (u, v) => [u * 9, k * 10 + v * 6]);
        for (let n = 0; n < 7; n++) { const a = n * 0.9; m.style([0.4, 0.3, 0.2], MAT.rock).ball(x + Math.cos(a) * 0.55, 0.12, y + Math.sin(a) * 0.55, 0.3, 6, 0.7); }
    }
    function campMesh(c) {
        const m = new M(), tint = c.tribe ? lin(c.tribe.color).map(q => q * 0.9 + 0.02) : null;
        c.tents.forEach(t => tentShape(m, c, t, tint));
        if (c.flag) flagShape(m, c);
        if (c.fire) {
            const f = c.fire;
            for (let n = 0; n < 12; n++) { const a = n / 12 * 6.283; m.style([0.3, 0.22, 0.16].map(q => q * (0.8 + 0.4 * cellHash(n, 2))), MAT.rock).ball(f.x + Math.cos(a) * 1.25, 0.14, f.z + Math.sin(a) * 1.25, 0.3 + 0.08 * cellHash(n, 5), 7, 0.8); }
            m.style(COL.wood.map(q => q * 0.6), MAT.wood); for (let n = 0; n < 6; n++) { const a = n / 6 * 6.283; m.rod([f.x + Math.cos(a) * 0.95, 0.08, f.z + Math.sin(a) * 0.95], [f.x - Math.cos(a) * 0.12, 0.62, f.z - Math.sin(a) * 0.12], 0.11, 6); }
            m.style([0.9, 0.14, 0.02], MAT.plain).ball(f.x, 0.08, f.z, 0.55, 9, 0.35);
        }
        return m;
    }
    // Au loin, derrière les campements que l'on visite, d'autres tentes toutes simples : le camp continue.
    function camp() {
        const m = new M(), rnd = random(11);
        const small = (x, z, size, side) => {
            const turn = (rnd() - 0.5) * 0.3 + side, c = Math.cos(turn), s = Math.sin(turn), w = size * (0.85 + rnd() * 0.4), l = size * (1.1 + rnd() * 0.5), h = size * (0.62 + rnd() * 0.2), y0 = ground(x, z);
            const at = (a, y, b) => [x + a * c + b * s, y + y0, z - a * s + b * c], base = CLOTH[Math.floor(rnd() * CLOTH.length)].map(q => q * 1.3);
            m.style(base, MAT.tent).sheet((u, v) => { const a = (u - 0.5) * 2; return at(a * w, h * (1 - Math.pow(Math.abs(a), 0.82)) - 0.12 * h * Math.sin(v * Math.PI) * (1 - Math.abs(a)), (v - 0.5) * 2 * l); }, 6, 2);
            m.style(base.map(q => q * 0.55), MAT.plain); [-1, 1].forEach(e => m.sheet((u, v) => { const a = (u - 0.5) * 2; return at(a * w * 0.94, (h * (1 - Math.pow(Math.abs(a), 0.82))) * v, e * l * 0.92); }, 4, 1));
        };
        C.CAMPS.filter(c => c.tribe).forEach(c => { for (let d = 112; d < 235; d += 17) for (let u = -46; u < 50; u += 15.5) { if (rnd() < 0.2) continue; const q = c.at(u + (rnd() - 0.5) * 6, d + (rnd() - 0.5) * 6); small(q.x, q.z, 3.9 + rnd() * 0.9, C.OUT[c.side][0] ? Math.PI / 2 : 0); } });
        return m;
    }

    // Les habitants et les bêtes : quelques formes, chacune posée à plusieurs endroits. Elles viennent de « La montée à Jérusalem » et du « Service de Kippour », lus après ce fichier.
    // Leurs matières y ont d'autres numéros : on ne garde que le bois et l'étoffe.
    function figures() {
        const A = root.AliyaGameScene, K = root.KippurGameScene.FORMS, P1 = A.person, hex = lin, wood = A.MAT.wood, cloth = A.MAT.cloth;
        const plain = (m, walks) => { for (let k = 0; k < m.v.length; k += 14) { const q = m.v[k + 9]; m.v[k + 9] = q === wood ? MAT.wood : q === cloth ? MAT.tent : MAT.plain; if (!walks) m.v[k + 10] = m.v[k + 11] = 0; } return m; };
        const out = {
            man0: P1({ robe: hex('#b98f5a'), mantle: hex('#6b3a2a'), beard: 0.34, belt: hex('#5a2f1c'), headColor: hex('#e8dcc0') }), man1: P1({ robe: hex('#d8cba8'), mantle: hex('#38597d'), beard: 0.3, belt: hex('#38597d'), headColor: hex('#c9a868') }),
            woman0: P1({ robe: hex('#8a3b3a'), head: 'veil', headColor: hex('#ead9b4'), belt: hex('#d9b45c'), wide: 1.08 }), woman1: P1({ robe: hex('#2f6f78'), head: 'veil', headColor: hex('#f0e6d0'), belt: hex('#a4552f'), wide: 1.08 }),
            elder0: P1({ robe: hex('#e3d8bd'), mantle: hex('#5a4a6a'), beard: 0.62, hair: hex('#d9d4ca'), headColor: hex('#f3eee2') }), prince0: P1({ robe: hex('#efe6d0'), mantle: hex('#5a2348'), beard: 0.45, belt: hex('#d9a53a'), head: 'turban', headColor: hex('#f3eee2'), arms: 'greet' }),
            girl0: P1({ robe: hex('#c47a45'), head: 'veil', headColor: hex('#f0dcae'), belt: hex('#7b3648') }), boy0: P1({ robe: hex('#7f9a6a'), head: 'cap', headColor: hex('#ead9b4'), belt: hex('#4a3320') }), boy1: P1({ robe: hex('#a9764a'), head: 'cap', headColor: hex('#f3eee2'), belt: hex('#2f4f6b'), arms: 'greet' }),
            levi0: P1({ robe: hex('#ded6c0'), mantle: hex('#8a7a5c'), beard: 0.36, belt: hex('#7a5a2c'), headColor: hex('#f3eee2') }), lamb0: K.lamb(), goat0: K.goat()
        };
        Object.keys(out).forEach(id => plain(out[id]));
        const heroes = GameHero.forms(['down']);
        Object.keys(heroes).forEach(id => { out[id] = plain(heroes[id], true); });
        return out;
    }
    // Où poser chaque habitant et chaque bête d'un campement : { form, place, gait }.
    function folk(c) {
        const o = C.OUT[c.side], kinds = { man: 2, woman: 2, boy: 2 }, k0 = C.CAMPS.indexOf(c), out = [];
        c.people.forEach((p, k) => {
            const a = c.at(p[0], p[1]), b = c.at(p[2], p[3]), kid = p[4] === 'boy' || p[4] === 'girl';
            out.push({ form: p[4] + (k0 + k) % (kinds[p[4]] || 1), place: [a.x, 0, a.z, Math.atan2(b.x - a.x, a.z - b.z)], gait: [k0 * 3 + k * 1.7, 1, kid ? 0.62 + 0.05 * (k % 3) : 0.98 + 0.03 * (k % 3), 0] });
        });
        c.sheep.forEach((s, k) => { const a = c.at(s[0], s[1]); out.push({ form: s[3] > 0.62 ? 'goat0' : 'lamb0', place: [a.x, 0, a.z, s[2] + o[0]], gait: [k * 2.1, 0.5, (s[3] > 0.62 ? 0.62 : 0.85) + 0.25 * s[3], 0] }); });
        return out;
    }
    // Les signes des douze drapeaux (Bamidbar Rabba 2:7), dans l'ordre de TRIBES : blanc sur noir, quatre par ligne. [f] une forme pleine, [l] un trait, [k] un trait noir par-dessus.
    const LEGS = 'M17 38v15M25 40v13M37 40v13M44 38v15';
    const SIGNS = {
        juda: [['l', LEGS, 5], ['l', 'M11 36Q2 34 5 19', 3], ['f', 'M5 12q6 5 2 10q-7 0-2-10z'], ['f', 'M10 34q0-11 14-11h16q8 6 6 16q-6 6-20 5q-16 0-16-10z'], ['k', 'M46 6q17 0 17 18t-17 18t-17-18t17-18z', 3], ['f', 'M46 5l5 3l6-1l2 6l5 3l-1 6l2 6l-5 4l-1 6l-6 0l-5 4l-5-3l-6 1l-2-6l-5-3l1-6l-3-5l5-5l1-6l6 0z'], ['k', 'M46 14q9 0 9 9t-9 11t-9-11t9-9z', 2], ['k', 'M42 21v1M50 21v1', 3], ['k', 'M46 27v3M43 31q3 1 3-1q0 2 3 1', 1.6]],
        issakhar: [['f', 'M21 18a11 11 0 1 0 .1 0z'], ['l', 'M21 8v5M21 45v5M0 29h5M37 29h4M6 14l4 4M36 14l-4 4M6 44l4-4M36 44l-4-4', 3], ['f', 'M53 12a17 17 0 1 0 8 30a15 15 0 1 1-8-30z']],
        zabulon: [['f', 'M4 40h56q-4 13-14 13H18Q8 53 4 40z'], ['l', 'M32 4v36', 2.6], ['f', 'M35 7q18 10 20 28H35z'], ['f', 'M29 12Q16 22 12 35h17z'], ['k', 'M8 45h48', 1.4]],
        gad: [['f', 'M32 8L8 48h48z'], ['f', 'M12 26L0 48h10l8-12zM52 26l12 22H54l-8-12z'], ['k', 'M32 26l-8 22h16z', 2.4], ['l', 'M32 8l-4-5M32 8l4-5M0 51h64', 2]],
        simeon: [['f', 'M4 52V26h5v-5h5v5h4v-5h5v5h3V12h4V7h4v5h4V7h4v5h2v14h3v-5h5v5h4v-5h5v5h3v26z'], ['k', 'M27 52V41q5-8 10 0v11M4 33h20M42 33h22M32 20v5', 2]],
        ruben: [['l', 'M32 30Q24 14 10 12M32 30Q40 14 54 12M32 30Q30 12 32 4M32 30Q18 24 4 28M32 30Q46 24 60 28', 6], ['f', 'M22 34a8 8 0 1 0 .1 0zM42 34a8 8 0 1 0 .1 0zM32 40a8 8 0 1 0 .1 0z'], ['k', 'M19 37l3 2l3-2M39 37l3 2l3-2M29 43l3 2l3-2', 1.6], ['k', 'M32 40a8 8 0 1 0 .1 0z', 1.4]],
        ephraim: [['l', 'M14 38v15M22 40v13M36 40v13M43 36v17', 6], ['l', 'M8 28Q1 34 4 46', 2.6], ['f', 'M6 32q-1-12 12-12q14-8 26-3q6 8 4 18q-6 10-18 9q-22 3-24-12z'], ['f', 'M42 20q8-7 14 0q6 10 5 16q-4 4-9 1q-8-5-10-17z'], ['l', 'M46 18q-9-3-7-12M54 18q9-2 8-11', 3.4], ['k', 'M52 25v1', 3], ['k', 'M43 20q0 12 8 17', 1.6]],
        manasse: [['l', 'M14 39v14M21 40v13M36 40v13M42 38v15', 4.6], ['l', 'M9 28L3 38', 2.6], ['f', 'M7 34q-1-10 11-11q12-7 22-2q8 5 6 14q-6 8-17 7q-20 3-22-8z'], ['f', 'M39 26l7-10q8-3 11 4l3 9q-3 4-7 1l-5-3l-5 10z'], ['l', 'M47 15Q40 2 22 3M53 15Q50 0 34-2', 3], ['k', 'M51 21v1', 2.6]],
        benjamin: [['l', 'M16 38v15M23 39v14M37 39v14M43 37v16', 4], ['f', 'M12 36Q-2 36 0 52q8-2 15-9z'], ['f', 'M10 34q2-9 14-9h15l8-9l1-10l5 7l6 2l5 8l-10 2q-4 8-7 15q-6 5-17 3q-20 4-20-9z'], ['k', 'M53 17v1', 2.6], ['k', 'M57 22l6 1', 1.4]],
        naphtali: [['l', 'M15 34l-3 19M21 35l1 18M37 34l-1 19M41 33l4 20', 3], ['f', 'M10 30q0-7 12-7h14l9-14l2-7l3 6l8-2l-5 5l7 7l-2 4l-9-1l-5 13q-5 7-14 5q-20 3-20-9z'], ['l', 'M10 28l-3-4', 3], ['k', 'M52 13v1', 2.4], ['k', 'M18 29v1M25 28v1M31 30v1M23 34v1', 2.2]],
        acher: [['l', 'M32 54Q28 44 32 34M32 40l-8-9M32 38l9-9', 6], ['l', 'M22 54h20', 3], ['f', 'M32 2q10-1 13 6q11 0 11 10q5 9-5 13q-6 6-13 2q-6 5-13 0q-9 3-12-5q-7-7 1-13q0-9 9-8q3-5 9-5z'], ['k', 'M20 17v2M28 11v2M38 12v2M46 19v2M25 25v2M35 22v2M42 28v1', 3.4]],
        dan: [['l', 'M6 48q10 7 20 0t18-2q12-4 6-12t-20-3t-17-7q-2-9 10-11h16', 6.4], ['f', 'M36 6q12-3 17 6q-5 9-17 7z'], ['l', 'M53 12h6M59 12l4-3M59 12l4 3', 1.6], ['k', 'M45 10v1', 2.6]]
    };
    function signs() {
        const cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.width = 1024; cv.height = 768; g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 768); g.lineCap = g.lineJoin = 'round';
        D.TRIBES.forEach((t, k) => {
            g.setTransform(3.4, 0, 0, 3.4, (k % 4) * 256 + 19, Math.floor(k / 4) * 256 + 32);
            SIGNS[t.id].forEach(q => { const p = new Path2D(q[1]); g.fillStyle = '#fff'; g.strokeStyle = q[0] === 'k' ? '#000' : '#fff'; if (q[0] === 'f') g.fill(p); else { g.lineWidth = q[2]; g.stroke(p); } });
        });
        return cv;
    }

    // Chaque étape : ses formes, comment elles arrivent (1 : tomber, 2 : se dérouler, 3 : glisser) et la durée de l'arrivée, en secondes.
    const PARTS = {
        sockets: { make: [[sockets, 1]], time: 2.6 }, planks: { make: [[planks, 1]], time: 4.9 }, bars: { make: [[bars, 3]], time: 2.8 }, pillars: { make: [[pillars, 1]], time: 2.2 }, tent: { make: [[tent, 2]], time: 6 },
        ark: { make: [[ark, 1]], time: 2.5 }, parokhet: { make: [[parokhet, 2]], time: 1.8 }, table: { make: [[table, 1]], time: 3.2 }, menorah: { make: [[menorah, 1]], time: 1.6 }, goldAltar: { make: [[goldAltar, 1]], time: 1.6 },
        massakh: { make: [[massakh, 2, 1]], time: 1.8 }, altar: { make: [[altar, 1]], time: 1.8 }, laver: { make: [[laver, 1]], time: 0.9 }, court: { make: [[court, 1], [hangings, 2], [gate, 2, 1]], time: 4.2 }
    };

    // Les points de vue de la partie : [œil, cible, ouverture en degrés]. `place` : pour choisir l'endroit ; `show` : une fois posé.
    const VIEWS = {
        start: [[92, 8, 52], [36, 5, 25], 42],
        sockets: { show: [[64, 9, 44], [34, 1.5, 25], 44] }, planks: { show: [[72, 6.5, 55], [33, 6, 25], 44] }, bars: { show: [[58, 5, 49], [33, 6, 28], 46] }, pillars: { show: [[64, 8, 28.5], [36, 4, 25], 46] },
        tent: { show: [[72, 15.5, 53], [33, 7, 25], 44] },
        ark: { place: [[49.3, 6.6, 25], [32, 0.9, 25], 56], show: [[31, 3.9, 25], [25, 2.3, 25], 56] },
        parokhet: { show: [[43.5, 4.6, 26.6], [30, 4.4, 24.8], 58] },
        table: { place: [[47.5, 6.4, 25], [34.5, 0.4, 25], 56], show: [[37.6, 3.3, 26.9], [33.8, 2.1, 23], 50] },
        menorah: { place: [[49.3, 6.6, 25], [36, 0.6, 25], 58], show: [[36.6, 2.9, 23.9], [33.9, 2.3, 27.5], 52] },
        goldAltar: { place: [[49.6, 6.8, 25], [38, 0.4, 25], 60], show: [[42, 3.4, 26.4], [35.6, 2.3, 24.9], 50] },
        massakh: { show: [[69, 4.5, 32], [50, 6, 25], 46] },
        altar: { place: [[88, 19, 52], [55, 0, 20], 48], show: [[73, 6.5, 37], [62, 2, 26], 46] },
        laver: { place: [[97, 12, 45], [68, 1, 26], 48], show: [[60.9, 5, 38.4], [55.3, 1.7, 31.6], 46] },
        court: { show: [[146, 13.5, 60], [48, 9, 24], 40] },
        end: [[128, 11, 44], [40, 13, 24], 50]
    };

    // La photo de chaque pièce, pour les cartes à choisir : seule sur le sable. [œil, cible, ouverture], pour une image de trois sur deux.
    const PICTURES = {
        sockets: [[52.5, 4.2, 37.5], [47, 0.4, 30.6], 30], planks: [[66, 15, 56], [34, 4, 25], 34], bars: [[55, 7, 38.5], [45, 5, 28.5], 44], pillars: [[76, 11, 38], [43, 4.4, 25], 34], tent: [[72, 20, 58], [34, 5, 25], 34],
        ark: [[32, 5.2, 30], [25, 2, 25], 38], parokhet: [[48, 6, 30], [30, 4.8, 25], 38], table: [[39, 4.6, 28], [34, 1.6, 22.5], 36], menorah: [[35.6, 3.2, 34.2], [34, 1.75, 27.5], 34], goldAltar: [[42, 4, 29], [37, 1.4, 25], 30],
        massakh: [[72, 6, 32], [50.6, 4.8, 25], 38], altar: [[84, 13, 48], [62.5, 2, 28], 40], laver: [[62, 4.6, 38], [55.3, 1.6, 32], 34], court: [[172, 46, 86], [50, 0, 25], 36]
    };

    // --- La lumière selon l'heure (0 : le matin, 1 : la nuit) -------------------------------------------------------------------------------------------
    const DAY = { sun: G.V.norm([0.74, 0.44, 0.56]), sunC: [4.9, 3.75, 2.45], zen: [0.07, 0.2, 0.58], hor: [0.5, 0.56, 0.68], gnd: [0.34, 0.225, 0.13] };
    const NIGHT = { sun: G.V.norm([0.45, 0.62, 0.55]), sunC: [0.16, 0.22, 0.4], zen: [0.006, 0.013, 0.045], hor: [0.03, 0.045, 0.1], gnd: [0.02, 0.022, 0.035] };
    function light(night) {
        const mix = k => G.V.mix(DAY[k], NIGHT[k], night), dusk = Math.sin(Math.PI * night);
        const l = { sun: G.V.norm(mix('sun')), sunC: mix('sunC'), zen: mix('zen'), hor: mix('hor'), gnd: mix('gnd') };
        l.hor = G.V.add(l.hor, [0.35 * dusk, 0.1 * dusk, 0]);
        return l;
    }

    // --- Fumées, flammes, nuée et poussière ---------------------------------------------------------------------------------------------------------------
    const rnd = random(5);
    const CLOUD = [];
    for (let k = 0; k < 46; k++) CLOUD.push({ x: 18 + rnd() * 34, y: 11.5 + rnd() * 3.5, z: 18.5 + rnd() * 13, s: 4.2 + rnd() * 2.6, seed: rnd(), order: 0.35 + rnd() * 0.5 });
    // La colonne : ses volutes montent sans s'arrêter, en tournant lentement, puis se défont tout en haut (`p` : où en est chacune, de 0 à 1) ; une autre naît alors en bas.
    const COLUMN = [];
    for (let k = 0; k < 116; k++) COLUMN.push({ p: k / 116, a: rnd() * 6.28, r: Math.sqrt(rnd()), s: rnd(), seed: rnd() });
    function column(s, out) {
        COLUMN.forEach(c => {
            const p = (c.p + s.time * 0.018) % 1, y = 15 + 200 * (0.6 * p + 0.4 * p * p), low = Math.min(1, (y - 15) / 66), up = Math.max(0, (y - 81) / 134);
            const a = Math.min(1, Math.max(0, (s.cloud - 0.33 * (1 - low)) / 0.4)), e = 1 - (1 - a) * (1 - a);
            // `s.high` efface le haut de la nuée quand on regarde d'en haut, sinon elle cacherait le camp.
            const show = e * smooth(0, 0.05, p) * (1 - smooth(0.62, 1, p)) * (1 + (s.high - 1) * smooth(68, 92, y));
            if (show < 0.01) return;
            const turn = c.a + s.time * 0.05 + p * 4, r = c.r * (5 + 8 * low + 4 * up) * (1 + 0.12 * Math.sin(s.time * 0.21 + c.seed * 30)), lean = low * low * (1 + up);
            out.push([32 + Math.cos(turn) * r + 1.8 * lean * Math.sin(s.time * 0.16 - y * 0.03), y + (1 - e) * 45, 25 + Math.sin(turn) * r + 1.5 * lean * Math.cos(s.time * 0.13 - y * 0.025), (6 + 7 * low + 7 * up + 3 * c.s) * (0.6 + 0.4 * e), 1, 1, 1, 0.82 * show, 2, c.seed]);
        });
    }
    // `s.incense` : depuis quand l'encens brûle dans le Saint des saints (-1 : pas encore).
    // `s` : { time, built(id) (secondes depuis la pose, ou -1), cloud (0 à 1), high (0 à 1 : le haut de la nuée), night, dust: [{ x, y, z, born, size }] }.
    function puffs(s) {
        const out = [], t = s.time;
        s.dust.forEach(d => { const a = (t - d.born) / 1.4; if (a < 0 || a > 1) return; out.push([d.x + d.dx * a, d.y + 0.9 * a, d.z + d.dz * a, d.size * (0.5 + a * 1.3), 0.62, 0.46, 0.3, 0.42 * (1 - a) * (1 - a), 0, d.seed]); });
        if (s.built('menorah') > 1.6) LAMPS.forEach((l, k) => { const on = Math.min(1, Math.max(0, (s.built('menorah') - 1.6 - k * 0.22) * 3)); if (!on) return; const f = 0.9 + 0.1 * Math.sin(t * 9 + k * 2.1); out.push([l[0], l[1] + 0.17 * f, l[2], 0.19 * f * on, 5, 4.4, 3.4, on, 1, k * 0.13 + 0.1], [l[0], l[1] + 0.16, l[2], 0.55, 0.5, 0.27, 0.09, 0.55 * on * f, 3, 0]); });
        if (s.built('goldAltar') > 1.4) for (let k = 0; k < 12; k++) { const a = ((t * 0.11 + k / 12) % 1); out.push([P.goldAltar.x + 0.18 * Math.sin(a * 7 + k) * a * 3, 2 + a * 7.4, P.goldAltar.z + 0.2 * Math.cos(a * 6 + k) * a * 2, 0.16 + a * 1.1, 0.95, 0.93, 1, 0.34 * (1 - a) * Math.min(1, a * 9), 0, k * 0.17]); }
        if (s.built('altar') > 1.6) {
            for (let k = 0; k < 15; k++) { const q = k * 2.399, r = 0.28 * Math.sqrt(k); out.push([P.altar.x + Math.cos(q) * r, 4.2 + 0.2 * Math.sin(k), P.altar.z + Math.sin(q) * r, 0.95 + 0.35 * ((k * 7) % 5) / 5, 3.4, 2.7, 2, 0.9, 1, k * 0.21 + 0.05]); }
            out.push([P.altar.x, 4.4, P.altar.z, 5, 0.5, 0.2, 0.05, 0.35 + 0.05 * Math.sin(t * 11), 3, 0]);
            for (let k = 0; k < 16; k++) { const a = ((t * 0.055 + k / 16) % 1); out.push([P.altar.x + a * 2.5 * Math.sin(k * 1.7), 5 + a * 26, P.altar.z + a * 2 * Math.cos(k * 2.3), 0.8 + a * 3.6, 0.42, 0.4, 0.4, 0.3 * (1 - a) * Math.min(1, a * 6), 0, k * 0.13]); }
            for (let k = 0; k < 10; k++) { const a = ((t * 0.4 + k * 0.137) % 1); out.push([P.altar.x + Math.sin(k * 5.1 + a * 4) * (0.6 + a), 4 + a * 6, P.altar.z + Math.cos(k * 3.7 + a * 3) * (0.6 + a), 0.07, 8, 3, 0.6, 1 - a, 3, 0]); }
        }
        if (s.incense >= 0) {
            const p = C.INNER.pan, full = Math.min(1, s.incense / 9);
            out.push([p.x, 0.36, p.z, 0.6, 0.9, 0.22, 0.03, 0.5 + 0.08 * Math.sin(t * 7), 3, 0]);
            // La colonne qui monte droit, puis la fumée qui s'étale sous le plafond et redescend (Yoma 53a).
            for (let k = 0; k < 16; k++) { const a = (t * 0.13 + k / 16) % 1; if (s.incense < a * 7) continue; out.push([p.x + 0.12 * Math.sin(a * 9 + k), 0.4 + a * 8.6, p.z + 0.12 * Math.cos(a * 8 + k), 0.14 + a * 0.9, 0.4, 0.4, 0.4, 0.36 * (1 - a * 0.7) * Math.min(1, a * 9), 5, k * 0.17]); }
            for (let k = 0; k < 26; k++) { const h = (k * 0.618) % 1, on = Math.min(1, Math.max(0, full * 1.6 - (1 - h))); if (!on) continue; out.push([21.4 + (k * 0.382 % 1) * 5.6 + 0.3 * Math.sin(t * 0.2 + k), 1.4 + h * 7.6, 21.6 + (k * 0.755 % 1) * 6.8 + 0.3 * Math.cos(t * 0.17 + k), 2.1, 0.36, 0.36, 0.36, 0.34 * on, 5, k * 0.11]); }
        }
        // Les feux de camp que l'on voit : des flammes de près, un filet de fumée de loin.
        (s.fires || []).forEach((f, n) => {
            if (f.near) for (let k = 0; k < 6; k++) out.push([f.x + 0.3 * Math.cos(k * 2.4), 0.75 + 0.1 * Math.sin(k), f.z + 0.3 * Math.sin(k * 2.4), 0.62 + 0.12 * (k % 3), 3, 2.3, 1.6, 0.85, 1, k * 0.21 + n * 0.07]);
            out.push([f.x, 0.9, f.z, 2.4, 0.5, 0.2, 0.05, 0.4 + 0.05 * Math.sin(t * 9 + n), 3, 0]);
            const puffs = f.near ? 9 : 5; for (let k = 0; k < puffs; k++) { const a = (t * 0.07 + k / puffs + n * 0.13) % 1; out.push([f.x + a * 2.6 * Math.sin(n + 1), 1.4 + a * 15, f.z + a * 1.8 * Math.cos(n * 2), 0.4 + a * 2, 0.5, 0.47, 0.45, 0.24 * (1 - a) * Math.min(1, a * 7), 0, k * 0.17 + n * 0.05]); }
        });
        // La nuée posée sur la Tente roule doucement sur elle-même ; la colonne monte au-dessus.
        if (s.cloud > 0) {
            CLOUD.forEach(c => { const a = Math.min(1, Math.max(0, (s.cloud - c.order * 0.6) / 0.4)); if (!a) return; const e = 1 - (1 - a) * (1 - a), q = c.seed * 20; out.push([c.x + Math.sin(t * 0.27 + q) * 1.7, c.y + (1 - e) * 45 + Math.sin(t * 0.33 + q * 2) * 0.7, c.z + Math.cos(t * 0.23 + q * 1.4) * 1.5, c.s * (0.6 + 0.4 * e) * (1 + 0.08 * Math.sin(t * 0.4 + q)), 1, 1, 1, 0.82 * e, 2, c.seed]); });
            column(s, out);
        }
        return out;
    }

    // Là où une étape soulève de la poussière : { x, z, delay }.
    function dustOf(id) {
        const out = [];
        if (id === 'sockets' || id === 'planks') plankRects().forEach((r, k) => { if (k % 2 === 0) out.push({ x: (r[0] + r[2]) / 2, z: (r[1] + r[3]) / 2 + (r[1] >= 30 ? 0.8 : r[1] < 19.5 && r[2] > 20 ? -0.8 : 0), delay: 0.55 + k * (id === 'planks' ? 0.085 : 0.035) }); });
        else if (P[id]) for (let k = 0; k < 8; k++) out.push({ x: P[id].x + Math.cos(k * 0.785) * P[id].w * 0.6, z: P[id].z + Math.sin(k * 0.785) * P[id].d * 0.6, delay: 0.55 });
        return out;
    }

    root.MishkanGameScene = { shaders: { common, sceneVs, sceneFs, skyFs, puffVs, puffFs, postFs }, PARTS, VIEWS, PICTURES, pan, land, camp, campMesh, figures, folk, signs, light, puffs, dustOf, LAMPS };
}(self));
