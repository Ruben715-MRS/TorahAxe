// =========================================================================
// === TORAHAXE — « LA ROUE DE L'ANNÉE » : LE DÉCOR EN 3D (la roue, Nissan) ===
// =========================================================================
// PROTOTYPE. Même repère que js/yearWheelCore.js. Une grande maquette de bois et de laiton, posée au-dessus des nuages : tout est calculé, rien à télécharger.
// Chaque mois est dessiné comme s'il était au nord (x = v, z = -u), puis tourné à sa place : `month(i)` donne son sol et ses grands objets. Le détail est à part, `NISAN` pour
// Nissan et js/yearWheelMonths.js pour les autres (la tour est dans js/yearWheelTower.js) : des morceaux que l'écran ne fabrique que lorsqu'on s'en approche, et rend quand on s'en éloigne.
// Les personnes, les palmiers et la lumière viennent de « La montée à Jérusalem », de « La mer s'ouvre » et du « Don de la Torah ».
(function (root) {
    'use strict';
    const G = root.Gl3d, M = G.Mesh, V = G.V, C = root.YearWheelCore, S = root.AliyaGameScene, W = root.YearWheelWonders, B = S.shaders, lin = S.lin;
    const MAT = Object.assign({}, S.MAT, { sea: 30, sign: 31, matsa: 32, ashlar: 33, cloud: 34, gem: 36, glow: 39, wing: 40, letters: 45, stitched: 46, flag: 49, print: 52, bloom: 56, bark: 57, leaves: 58, trail: 59, brook: 60, bank: 61 }, W.MAT);
    const { sin, cos, PI, max, min, abs, hypot } = Math, TAU = PI * 2, R = C.R, T = C.TOWER;
    const mix = (a, b, k) => a + (b - a) * k, smooth = C.smooth, noise = C.noise;
    const COL = { stone: lin('#e6c288'), wood: lin('#94602f'), dark: lin('#4a2d1b'), brass: [0.86, 0.6, 0.24], brick: lin('#c9a679'), pale: lin('#e4cfa6'), red: lin('#8f1f1a'), linen: lin('#f2ead9'), silver: [0.86, 0.87, 0.9], gem: [0.03, 0.55, 0.5], parchment: lin('#ecdcb4'), leaf: lin('#5f8a3c') };
    // Le sol de chaque mois, dans l'ordre de l'année : [herbe ou terre, seconde teinte].
    const SOIL = [['#d8bd86', '#b9b46a'], ['#c9b063', '#8fa24e'], ['#7fa052', '#a7b565'], ['#cdaa6a', '#b58a4c'], ['#a08468', '#7f6350'], ['#c58f52', '#a9753f'], ['#c9a04f', '#94903f'], ['#8c6a45', '#6f5a3c'], ['#5d6f8c', '#7b8aa0'], ['#dfe5ea', '#b4c0c9'], ['#9db86f', '#c9cf9a'], ['#a06a9a', '#c29a63']].map(q => q.map(lin));

    // --- Les programmes de la carte graphique ------------------------------------------------------------------------------------------------------------
    const sceneVs = `
in vec3 aPos;in vec3 aNor;in vec3 aCol;in float aMat;in vec2 aAnim;in vec2 aUv;
uniform mat4 uVP;uniform float uTime;uniform vec4 uPlace;uniform vec4 uGait;uniform vec3 uRight;uniform vec3 uEye;
out vec3 vWorld;out vec3 vNor;out vec3 vCol;out vec2 vUv;out float vAppear;flat out int vMat;
void main(){
 vec3 p=aPos,n=aNor;vCol=aCol;vUv=aUv;vMat=int(aMat+.5);vAppear=1.;${W.glsl.rainVs}
 if(uGait.y>0.){
  // La marche. Une jambe (pivot à 1.5) se plie au genou pendant qu'elle revient vers l'avant ; l'étoffe a les mêmes nombres, elle suit la jambe qu'elle couvre.
  if(aAnim.y>1.&&aAnim.y<1.7){float k=max(0.,cos(uGait.x)*aAnim.x)*uGait.y*1.5*smoothstep(1.,.62,p.y),c=cos(-k),s=sin(-k);p.y-=.82;p.yz=vec2(p.y*c-p.z*s,p.y*s+p.z*c);p.y+=.82;n.yz=vec2(n.y*c-n.z*s,n.y*s+n.z*c);}
  if(aAnim.x!=0.){float a=sin(uGait.x)*uGait.y*aAnim.x,c=cos(a),s=sin(a);p.y-=aAnim.y;p.yz=vec2(p.y*c-p.z*s,p.y*s+p.z*c);p.y+=aAnim.y;n.yz=vec2(n.y*c-n.z*s,n.y*s+n.z*c);}
  p.y-=(1.-cos(uGait.y*1.1*sin(uGait.x)));
 }
 if(uGait.z>0.)p*=uGait.z;
 // La mer : la houle sur le dessus, un tremblement le long des murs.
 if(vMat==30){float k=smoothstep(0.,14.,p.y);p.y+=k*(.55*sin(p.x*.21+uTime*1.1)+.4*sin(p.z*.27-uTime*1.4));p.x+=k*.35*sin(p.z*.33+p.y*.3-uTime*1.7);}
 // Un drapeau au vent : aUv.x va du mât (0) au bord libre (1). L'onde court vers le bord, s'y amplifie, et le vent souffle par bouffées.
 if(vMat==49){float x=aUv.x,g=.75+.25*sin(uTime*.7)+.12*sin(uTime*1.9),w=x*9.5-uTime*5.2+aUv.y*.9,a=smoothstep(0.,.3,x)*(.8+1.1*x)*g,b=x*17.-uTime*8.3-aUv.y*1.6;
  p.z+=a*(sin(w)+.28*sin(b));p.y-=x*x*(1.5-.8*g)+.16*a*sin(w*.6+2.);p.x-=x*x*.9;float d=a*(9.5*cos(w)+4.8*cos(b))/19.25;n=normalize(vec3(-d,-a*(.9*cos(w)-.45*cos(b))/14.,1.));}
 float c=cos(uPlace.w),s=sin(uPlace.w);p=vec3(p.x*c-p.z*s,p.y,p.x*s+p.z*c)+uPlace.xyz;n=vec3(n.x*c-n.z*s,n.y,n.x*s+n.z*c);
 if(vMat==4||vMat==58)p+=vec3(.06,.02,.05)*sin(uTime*1.4+p.x*.7+p.z*.5+p.y*.9);
 vNor=n;vWorld=p;gl_Position=uVP*vec4(p,1.);
}`;
    const sceneFs = `
in vec3 vWorld;in vec3 vNor;in vec3 vCol;in vec2 vUv;in float vAppear;flat in int vMat;out vec4 o;
uniform mat4 uLightVP;uniform sampler2DShadow uShadow;uniform float uTexel;uniform float uFog;uniform vec3 uFireP;uniform vec3 uFireC;uniform sampler2D uAtlas;uniform sampler2D uPhoto;
vec3 bump(vec3 N,vec3 P,float h){vec3 a=dFdx(P),b=dFdy(P);vec3 r1=cross(b,N),r2=cross(N,a);float d=dot(a,r1);vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(d)*N-g+N*1e-9);}
float shadowAt(vec3 P,vec3 N,float off){vec4 q=uLightVP*vec4(P+N*off,1.);vec3 s=q.xyz*.5+.5;vec2 e=abs(s.xy-.5);float edge=smoothstep(.5,.42,max(e.x,e.y));if(edge<=0.||s.z>1.)return 1.;
 float a=0.;s.z-=.0008;for(int k=0;k<9;k++){vec2 d=vec2(float(k%3)-1.,float(k/3)-1.)*uTexel*1.15;a+=texture(uShadow,vec3(s.xy+d,s.z));}return mix(1.,a/9.,edge);}
vec2 blocks(vec2 p,vec2 size){p/=size;float row=floor(p.y);p.x+=hash(vec3(row,3.,7.))*3.;vec2 i=floor(p),f=fract(p);vec2 e=min(f,1.-f)*size;return vec2(smoothstep(.02,.16,min(e.x,e.y)),hash(vec3(i,1.)));}
${W.glsl.top}void main(){
 vec3 P=vWorld,E=uEye-P;float dist=length(E);vec3 Vw=E/dist;vec3 N=normalize(vNor);if(vMat!=5&&vMat!=34&&vMat!=56&&vMat!=58&&dot(N,Vw)<0.)N=-N;vec3 G0=N;
 vec3 base=vCol,extra=vec3(0.),fires=vec3(0.);float metal=0.,rough=.85,thin=0.,ao=1.,near=smoothstep(110.,12.,dist);
 vec2 face=abs(N.y)>.6?P.xz:abs(N.x)>abs(N.z)?P.zy:P.xy;
 if(vMat==42){o=vec4(uHor*.85+uZen*.35+uSunC*.05+.05,1.);return;}
 if(vMat==54){float r=length(vUv)*(1.+.22*sin(atan(vUv.y,vUv.x)*6.));if(r>1.)discard;o=vec4(vCol*(uHor*.5+uSunC*.4+.75)*mix(1.,.8,r*r),1.);return;}
 if(vMat==39){o=vec4(base*(vUv.x>0.?1.+.12*sin(uTime*7.+P.x*3.):1.),1.);return;}
 if(vMat==45){
  // Le parchemin du Séfer Torah : une clarté qui bouge lentement, et des lettres noires (« feu noir sur feu blanc »). vUv.x < 0 : le dos, sans lettres.
  float g=vUv.x<0.?0.:smoothstep(.2,.65,texture(uAtlas,vUv).r),f=fbm(P*.16+vec3(0.,-uTime*.22,0.));
  vec3 c=mix(vec3(3.1,2.3,1.25),vec3(5.2,4.4,3.),smoothstep(.25,.75,f))*(.86+.14*abs(dot(N,Vw)))*mix(.62,1.15,smoothstep(20.,170.,dist));c=mix(c,vec3(.035,.014,.006),g);
  float w=1.-exp(-pow(dist*uFog,1.35));o=vec4(mix(c,skyLite(normalize(vec3(-Vw.x,.03,-Vw.z)))*.92,w*.6),1.);return;}
 if(vMat==1||vMat==15||vMat==48){metal=1.;float g=noise(P*2.);rough=.3+.16*g;base*=.82+.25*g;N=bump(N,P,g*.03*near);}
 else if(vMat==2||vMat==14||vMat==11||vMat==16||vMat==47){vec2 size=vMat==14?vec2(5.2,3.6):vMat==16?vec2(2.2,1.1):vec2(4.6,2.1);vec2 b=blocks(vMat==14?vUv:face,size);float far=smoothstep(420.,90.,dist),g=fbm(P*.8);
  base*=mix(1.,.8+.34*b.y,far)*(.82+.34*g);base*=mix(1.,mix(.58,1.,b.x),far);N=bump(N,P,(b.x*.09+g*.06)*near);rough=vMat==11||vMat==47?.4:.85;}
 else if(vMat==3){float g=fbm(P*.8);base*=.78+.4*g;N=bump(N,P,g*.1*near);}
 else if(vMat==4){float n=noise(P*5.3),q=noise(P*11.);float rim=clamp(dot(normalize(vNor),Vw),-1.,1.);if(dist<160.&&n*.65+q*.35>.42+abs(rim)*.75)discard;base*=.45+.75*n+.35*q;thin=.45;N=normalize(N+(vec3(noise(P*4.1),noise(P*4.7+9.),noise(P*4.3+4.))-.5)*1.5);ao=.55+.45*smoothstep(-.6,.7,vNor.y);}
 else if(vMat==56){
  // Un bouquet d'amandier : neuf cases, une fleur à cinq pétales dans chacune ; de loin, une simple touche claire.
  if(vNor.y<.999&&abs(dot(normalize(cross(dFdx(P),dFdy(P))),Vw))<.16)discard;
  vec2 l=vUv-vec2(8.*floor(vUv.x/8.+.5),0.);float w=max(fwidth(l.x),fwidth(l.y)),h=hash(vec3(floor(vUv+.5),3.)),h2=hash(vec3(floor(vUv+.5),11.));
  vec2 f=vUv-floor(vUv+.5)-(vec2(h,h2)-.5)*.3;float r=length(f),petal=.3+.17*abs(cos(atan(f.y,f.x)*2.5+h*6.));
  float shape=h2>(vNor.y<.999?.14:.62)?petal-r:-1.,blur=1.25*(.6+.5*hash(vec3(floor(vUv*2.),5.)))-length(l);if(mix(shape,blur,smoothstep(.25,.6,w))<0.)discard;
  base*=.86+.2*h;base=mix(base,mix(vec3(.62,.1,.2),base,smoothstep(.06,.24,r)),smoothstep(.5,.15,w));if(r<.055&&w<.2)base=vec3(.75,.5,.12);
  N=normalize(N+(vec3(h,h2,fract(h*7.))-.5)*.7);thin=.75;rough=.8;ao=1.05+.45*smoothstep(-.7,.8,vNor.y);}
 else if(vMat==59){
  // Un sentier de terre battue, de la terre du chemin rond : ses bords et ses deux bouts se perdent. vUv.x : de -1 à 1, d'un bord à l'autre ; vUv.y : la distance au bout le plus proche.
  float r=noise(P*1.3),f=noise(P*3.1),e=abs(vUv.x)+.9*smoothstep(3.2,.4,vUv.y)+(noise(P*.55)-.5)*.5+(f-.5)*.3;if(e>.7+.22*noise(P*9.)+.14*hash(vec3(floor(gl_FragCoord.xy),1.)))discard;
  base=vec3(.64,.485,.3)*(.74+.26*noise(P*.35)+.1*r+.2*f*near)*mix(mix(.84,1.04,smoothstep(.1,.5,abs(vUv.x))),1.,smoothstep(8.,2.,vUv.y));N=bump(N,P,f*.06*near);rough=.95;}
 else if(vMat==60){
  // L'eau du ruisseau : on devine les cailloux du fond, des rides descendent le courant, et le bord s'éclaire. vUv.x : le chemin depuis la source ; vUv.y : la distance au bord (négative dans l'eau).
  // Dans la mare (après 111 coudées), plus de courant : de petites rides qui vont en tous sens.
  float q=vUv.x*.55-uTime*1.1,calm=smoothstep(104.,114.,vUv.x),a=mix(noise(vec3(q,vUv.y*1.6,uTime*.25)),noise(vec3(P.xz*.75+uTime*.12,uTime*.45)),calm),b=mix(noise(vec3(q*2.7,vUv.y*3.7,uTime*.5+7.)),noise(vec3(P.xz*2.1-uTime*.2,uTime*.7)),calm),bed=noise(vec3(P.xz*1.9,4.)),in2=smoothstep(0.,-1.7,vUv.y);
  base=mix(vec3(.2,.2,.13),vec3(.02,.11,.12),in2)*(.7+.6*smoothstep(.45,.62,bed)*(1.-.6*in2));float foam=smoothstep(.62,.78,a*.6+b*.4)*.55*near*(1.-.85*calm)+smoothstep(-.4,.05,vUv.y+(a-.5)*.5)*.35;
  // La source (vUv.x négatif) : un filet qui tombe, blanc d'écume, aux bords déchirés.
  if(vUv.x<0.){float s1=noise(vec3(vUv.y*5.,P.y*1.3+uTime*5.,2.)),s2=noise(vec3(vUv.y*13.,P.y*2.6+uTime*8.,9.));if(-vUv.y<.25+.55*s1)discard;foam=.35+.75*smoothstep(.35,.7,s1*.6+s2*.4);}
  base=mix(base,vec3(.8,.9,.9),clamp(foam,0.,.85));
  N=bump(N,P,(a*.22+b*.08)*max(near,.15));rough=mix(.07,.6,clamp(foam,0.,1.));float f=pow(1.-max(dot(N,Vw),0.),3.);extra=(uHor*.55+uZen*.45)*(.1+.65*f)*(1.-foam*.6);}
 else if(vMat==61){
  // La berge : de la terre humide et du gravier au bord de l'eau, de l'herbe au-dessus. vUv.x : la distance à l'eau.
  float r=noise(P*.35),f=noise(P*2.7),p=noise(P*4.3);vec3 mud=mix(vec3(.2,.145,.09),vec3(.42,.34,.24),smoothstep(-.2,.7,vUv.x+(r-.5)*.6))*(.7+.5*p);vec3 grass=vCol*vec3(.37,.5,.17)*(.66+.42*fbm(P*.08)+.22*r+.16*f);
  base=mix(mud,grass,smoothstep(.55,1.05,vUv.x+(f-.5)*.7));if(vUv.x>1.35+.5*f)discard;N=bump(N,P,p*.07*near);rough=.95;}
 else if(vMat==58){
  if(vNor.y<.999&&dist<6.+3.*hash(vec3(floor(gl_FragCoord.xy),1.)))discard;   // une branche devant la caméra ne bouche pas la vue
  // Le feuillage (js/yearWheelForest.js) : vUv.y dit la découpe (0 aiguilles, 1 feuilles étroites, 2 ovales, 3 à cinq lobes, 4 très fines, 5 des épis debout, 6 ovales et fleurs blanches).
  float kind=floor(vUv.y/8.+.5);vec2 l=vUv-8.*floor(vUv/8.+.5);float flatOn=step(.999,vNor.y),shape,h,ww=0.;
  if(kind==5.){
   vec2 q=vec2(l.x*4.,l.y);float id=floor(q.x);h=hash(vec3(id,floor(vUv.x/8.+.5),2.));float top=.75+.7*h,x=fract(q.x)-.5+(h-.5)*.3+.12*sin(l.y*1.6+h*6.),w=fwidth(q.x);ww=w;
   float ear=smoothstep(top-.85,top-.6,l.y)*step(l.y,top);shape=l.y>top?-1.:mix(.075,.3-.1*abs(fract(l.y*6.)-.5),ear)+w*.35-abs(x);base*=mix(.72,1.12,ear)*(.8+.3*h)*mix(.55,1.,smoothstep(-1.5,.2,l.y));
  }else{
   if(flatOn<.5&&abs(dot(normalize(cross(dFdx(P),dFdy(P))),Vw))<.13)discard;
   vec2 g=kind==4.?l*2.2+20.:kind==6.?l*1.35+20.:kind==1.?l*1.6+20.:l+20.;vec2 c=floor(g+.5);ww=max(fwidth(g.x),fwidth(g.y));h=hash(vec3(c,kind+floor(vUv.x/8.+.5)*.37));float h2=hash(vec3(c,11.+kind));
   vec2 f=g-c-(vec2(h,h2)-.5)*.34;float a=h*6.283,r=length(f),t=atan(f.y,f.x);vec2 q=vec2(cos(a)*f.x+sin(a)*f.y,cos(a)*f.y-sin(a)*f.x);float vein=1.;
   if(kind==0.)shape=.5*(.3+.7*abs(cos(t*5.5+a)))-r;
   else if(kind==1.){vec2 p=vec2(.36*q.x+.93*q.y,.36*q.y-.93*q.x);shape=max(1.-length(q/vec2(.56,.13)),1.-length(p/vec2(.52,.12)))*.3;}
   else if(kind==3.){shape=.37+.13*cos(t*5.+a)-r;vein=.8+.2*smoothstep(0.,.05,abs(sin(t*2.5+a*.5))*r);}
   else{shape=(1.-length(q/vec2(.56,kind==4.?.3:.33)))*.3;vein=.82+.18*smoothstep(0.,.05,abs(q.y));}
   if(flatOn>.5&&h2<.55)shape=-1.;
   base*=(.74+.5*h)*mix(1.,vein,near);
   if(kind==6.&&h2>.84&&r<.4){base=r<.1?vec3(.8,.62,.2):vec3(.92,.93,.88);shape=.27+.1*cos(t*5.)-r;}
   float blur=1.55*(.55+.5*hash(vec3(floor(vUv*2.),5.)))-length(l);shape=mix(shape,blur,smoothstep(.3,.75,ww));
  }
  if(shape<0.)discard;N=normalize(N+(vec3(h,fract(h*7.),fract(h*13.))-.5)*.6);thin=.55;rough=.75;ao=.78+.34*smoothstep(-.6,.8,vNor.y);}
 else if(vMat==57){
  // L'écorce de l'amandier : sombre, fendue dans la longueur.
  if(dist<6.+3.*hash(vec3(floor(gl_FragCoord.xy),1.)))discard;
  float a=noise(P*vec3(1.7,.3,1.7)),b=noise(P*vec3(5.,1.1,5.)),crack=smoothstep(.3,.56,a*.6+b*.4);base*=mix(.34,1.12,crack)*(.82+.34*noise(P*8.));N=bump(N,P,crack*.24*near);rough=.95;}
 else if(vMat==5){
  // Le sol d'un mois ; vUv.x : la distance au chemin rond ; vUv.y : l'herbe (0) ou la roche (1).
  float r=noise(P*.35),f=noise(P*2.7),f2=fbm(P*.08);base*=.66+.42*f2+.22*r+.16*f*near;
  vec3 dust=vec3(.66,.5,.31)*(.76+.26*r+.2*f*near);dust=mix(dust,vec3(.7,.6,.44),smoothstep(.72,.78,noise(P*1.6))*near*.45);
  base=mix(dust,base,smoothstep(6.,8.6,abs(vUv.x)+(r-.5)*2.6));
  float steep=smoothstep(.88,.6,N.y);float rock=noise(P*vec3(.5,1.4,.5));base=mix(base,vec3(.68,.5,.34)*(.55+.75*rock),steep);
  N=bump(N,P,f*.06*near+r*.14*near+steep*rock*.5*near);rough=.95;}
 else if(vMat==6){
  float w=noise(P*vec3(2.,7.,2.));base*=.65+.55*w;float h=w*.05;
  N=bump(N,P,h*near);}
 else if(vMat==33){
  // La pierre de Jérusalem, dorée : de grands blocs taillés, un bord lisse autour d'un cœur plus rugueux. vUv : un bloc par unité, un rang par unité ; un bloc est deux fois plus long que haut.
  vec2 q=vUv;q.x+=hash(vec3(floor(q.y),3.,7.))*3.;vec2 i=floor(q),f=fract(q),e=min(f,1.-f)*vec2(2.,1.);float d=min(e.x,e.y),far=smoothstep(.5,.1,fwidth(vUv.y)),t=hash(vec3(i,1.)),c=hash(vec3(i,5.)),g=fbm(P*.55),r=noise(P*3.1)*.6+noise(P*7.3)*.4;
  float joint=smoothstep(.012,.045,d),heart=smoothstep(.1,.15,d);
  base*=mix(vec3(1.),mix(vec3(1.06,.98,.86),vec3(.95,1.,1.08),c)*(.84+.3*t),far)*(.74+.46*g)*(.9+.2*r*near);base*=mix(1.,mix(.5,1.,joint)*mix(1.1,1.,heart),far);
  N=bump(N,P,(joint*.14+heart*(.09+.05*r))*smoothstep(190.,20.,dist));rough=.88;ao=1.9;}   // la pierre claire garde de la lumière à l'ombre
 else if(vMat==7){float w=noise(P*vec3(4.,1.2,4.)),q=noise(P*26.);base*=.78+.26*w+.12*q*near;thin=.15;N=bump(N,P,w*.05*near);}
 else if(vMat==8){thin=.12;rough=.6;base*=.94+.1*noise(P*7.);}
 else if(vMat==9){float w=noise(P*vec3(9.,2.,9.));base*=.6+.6*w;thin=.35;N=bump(N,P,w*.05*near);}
 else if(vMat==12){if(dist<5.+2.*hash(vec3(floor(gl_FragCoord.xy),1.)))discard;float w=noise(P*5.);base*=.78+.36*w;rough=.36;thin=.12;}
 else if(vMat==13){vec2 q=vUv*vec2(1.,1.);float over=step(.5,fract((floor(q.x)+floor(q.y))*.5));vec2 f=fract(q)-.5;float h=over>.5?1.-2.*abs(f.y):1.-2.*abs(f.x)*.8;base*=.45+.7*h;N=bump(N,P,h*.12*near);rough=.7;}
 else if(vMat==30){
  // L'eau : sombre en bas, claire en haut ; elle ruisselle le long des murs, et l'écume suit la crête (vUv.x : le bord 0 à 1).
  float t=vUv.x,fall=noise(vec3(vUv.y*.9,P.y*.22+uTime*.9,3.))*.6+noise(vec3(vUv.y*2.6,P.y*.5+uTime*1.7,8.))*.4;float up=clamp(P.y/25.,0.,1.);
  vec3 deep=vec3(.004,.07,.1),lit=vec3(.03,.42,.42);base=mix(deep,lit,up*up*.8+.25*fall);
  float crest=smoothstep(.075,.0,abs(t-.37)),lace=noise(P*vec3(.5,.9,.5)+vec3(0.,0.,uTime*.3))*.6+noise(P*1.9)*.4;float foam=max(smoothstep(.5,.85,crest*.75+fall*.35+lace*.12),smoothstep(.66,.8,lace)*.55*step(.4,t));foam=max(foam,smoothstep(1.6,.2,P.y)*.8*step(.5,fall+.2));
  base=mix(base,vec3(.86,.95,.95),foam);rough=mix(.1,.8,foam);thin=.5;extra=lit*.22*up*(1.-foam);N=bump(N,P,fall*.5*near+.12*noise(P*2.4)*near);}
 else if(vMat==31){
  // Une plaque de laiton gravée : l'atlas des noms (js/app/year-wheel.js) donne le creux des lettres.
  float g=texture(uAtlas,vUv).r;metal=1.-g*.85;rough=.32+.16*noise(P*1.3);base=mix(vec3(.86,.6,.25)*(.8+.3*noise(P*.9)),vec3(.045,.022,.01),g);N=bump(N,P,-g*.16*smoothstep(260.,30.,dist));
  // Bleu nuit, les lettres et le filet dorés : elle se détache de la pierre, au soleil comme à l'ombre.
  if(vCol.r<.1){metal=g*.35;rough=.55;base=mix(vec3(.012,.026,.11)*(.85+.3*noise(P*.7)),vec3(.95,.66,.24),g);extra=mix(vec3(.004,.01,.045),vec3(.5,.33,.1),g);N=normalize(vNor);}}
 else if(vMat==32){
  // La matsa : piquée de petits trous, avec des cloques brunies.
  float b=noise(P*1.7+3.)*.6+noise(P*4.1)*.4,h=noise(P*.6);base=mix(vec3(.86,.68,.4),vec3(.93,.82,.6),h);base=mix(base,vec3(.32,.14,.045),smoothstep(.62,.8,b));vec2 q=fract(vec2(vUv.x*26.,length(vUv)*0.+vUv.y))-.5;
  vec2 d=fract(P.xz*.62)-.5;float hole=smoothstep(.2,.08,length(d))*step(.7,abs(vNor.y));base*=1.-.65*hole*near;N=bump(N,P,(b*.3-hole*.12)*near);rough=.8;}
 else if(vMat==34){
  // La mer de nuages, sous la roue.
  float t=uTime*.6;vec3 q=vec3(P.x*.0052+t*.004,0.,P.z*.0052);float n=fbm(q),n2=fbm(q*3.3+vec3(0.,t*.01,0.));float h=n+.32*n2,l=clamp((h-fbm(q+vec3(uSun.x,0.,uSun.z)*.12)-.32*n2)*3.2+.55,0.,1.);
  base=mix(uZen*.55+uHor*.6,uHor*.8+uSunC*.34,l)*(.8+.5*h);float fogc=1.-exp(-pow(dist*.00052,1.6));
  // Au loin, elle prend exactement la couleur du ciel au même endroit (voir skyFs, plus bas) : on ne voit pas où elle s'arrête.
  float up=-Vw.y;o=vec4(mix(base,skyLite(vec3(-Vw.x,.5*(up+sqrt(up*up+.0016)),-Vw.z)),fogc),1.);return;}
 // La photo du 3 Tamouz (js/app/year-wheel.js) : ses couleurs, éclairées quand le soleil est derrière.
 else if(vMat==55){base=texture(uPhoto,vUv).rgb;rough=.9;extra=base*mix(1.5,0.,smoothstep(0.,.35,dot(N,uSun)));}
 else if(vMat==46){float g=texture(uAtlas,vUv).r;base=mix(base*(.8+.3*noise(P*5.)),vec3(.86,.6,.25),g);metal=g*.8;rough=mix(.85,.4,g);N=bump(N,P,g*.05*near);}
 // Une page imprimée : le titre et les refrains à l'encre rouge (vUv.x y vaut 2 de plus), le reste et le cadre à l'encre noire. vUv.x < 0 : du papier sans texte.
 else if(vMat==52){float rub=step(1.5,vUv.x),tx=vUv.x-2.*rub,px=fract(tx*2.),t=texture(uAtlas,vec2(tx,vUv.y)).r,g=vUv.x<0.?0.:smoothstep(.12,.75,t);rub*=step(.075,px)*step(px,.925);base*=.9+.1*noise(P*2.3)+.05*noise(P*9.)*near;base=mix(base,mix(vec3(.022,.016,.012),vec3(.42,.022,.02),rub),g);rough=.92;}
 else if(vMat==49){
  // Le drapeau d'Israël, aux mesures officielles (220 sur 160) : deux bandes, et l'étoile faite de deux triangles.
  vec2 q=vec2(vUv.x*220.,vUv.y*160.),c=vec2(abs(q.x-110.),q.y-80.);float w=max(fwidth(q.y),fwidth(q.x))*.7+.05,t=abs(abs(c.y)-52.5)-12.5;
  float u=abs(max(-c.y,.866*c.x+.5*c.y)-14.57)-2.75,d=abs(max(c.y,.866*c.x-.5*c.y)-14.57)-2.75,ink=smoothstep(w,-w,min(t,min(u,d)));
  float f=noise(P*3.);base=mix(vec3(.93,.94,.96),vec3(.0,.055,.62),ink)*(.93+.1*f);thin=.45;rough=.8;}
 else if(vMat==36){rough=.08;extra=base*(.25+.35*pow(1.-clamp(dot(N,Vw),0.,1.),2.));}
${W.glsl.matter}${W.glsl.scorch} float NV=clamp(dot(N,Vw),.03,1.),NL=dot(N,uSun);float sh=shadowAt(P,G0*sign(dot(G0,uSun)+1e-4),vMat==5?.3:.16);
 vec3 amb=mix(uGnd*.8,mix(uHor,uZen,.42),N.y*.5+.5)*ao;
 vec3 diff=amb+uSunC*max(NL,0.)*sh+uSunC*thin*(max(-NL,0.)*.6*mix(.4,1.,sh)+.04);
 vec3 fd0=uFireP-P;diff+=uFireC/(1.+dot(fd0,fd0)*.02)*(max(dot(N,normalize(fd0)),0.)*.9+.1);
 vec3 F0=mix(vec3(.04),base,metal);float a=rough*rough;vec3 H=normalize(uSun+Vw);float nl=max(NL,0.),nh=clamp(dot(N,H),0.,1.),a2=a*a+.0005,dd=nh*nh*(a2-1.)+1.;
 float D=a2/(3.14159*dd*dd),vis=.25/(mix(nl,1.,a*.5)*mix(NV,1.,a*.5)+.01);vec3 F=F0+(1.-F0)*pow(1.-clamp(dot(H,Vw),0.,1.),5.);
 vec3 spec=uSunC*sh*F*min(D*vis,18.)*nl;
 vec3 Rf=reflect(-Vw,N);vec3 env=skyLite(normalize(mix(Rf,N,rough*.6)));env=mix(env,uGnd*1.2,smoothstep(.15,-.1,Rf.y)*.5);
 vec3 Fe=F0+(max(vec3(1.-rough),F0)-F0)*pow(1.-NV,5.);
 vec3 col=base*(1.-metal)*diff*.85+spec+env*Fe*mix(.1+.5*(1.-rough),1.,metal)+base*metal*diff*.2+extra*(diff*.5+.1);
 float fog=1.-exp(-pow(dist*uFog,1.35));col=mix(col,skyLite(normalize(vec3(-Vw.x,.03,-Vw.z)))*.92,fog)+fires*(1.-fog*.5);
 o=vec4(min(col,vec3(30.)),1.);
}`;
    // La nuée est blanche sous ce ciel très bleu.
    const puffFs = B.puffFs.replace('mix(uZen*.6+uHor*.5,uHor*.45+uSunC*.42,l*l)', 'mix(uZen*.22+uHor*.8,uHor*.6+uSunC*.4,l)').replace('l=mix(uHor,uZen,.4)', 'l=mix(uHor,uZen,.1)')
        // Le feu dans la nuée du Sinaï (genre 2,3) : pas dans les autres nuages.
        .replace('uniform vec3 uPillarC;', 'uniform vec3 uPillarC;uniform float uBlaze;').replace('(.3+4.2*fire),uNight)', '(.3+4.2*fire),uBlaze*step(2.2,vK.x))')
        // Un grand feu monte plus vite, et ses langues s'étirent et se tassent.
        .replace('y*2.6-uTime*2.6,vK.y*31.+uTime*.6));q.x+=(n-.5)*.75*y;', 'y*2.6-uTime*4.4,vK.y*31.+uTime*1.1));y=min(1.,y/(.72+.5*noise(vec3(uTime*3.1,vK.y*53.,2.))));q.x+=(n-.5)*1.05*y;')
        // Un confetti (genre 4) : un petit rectangle de papier qui tourne sur lui-même et montre tantôt sa tranche, tantôt sa face.
        .replace(' if(vK.x<.5||vK.x>4.5){', ' if(vK.x>3.5&&vK.x<4.5){float t=uTime*(2.+3.*fract(vK.y*3.7))+vK.y*47.,c=cos(t*.6),s=sin(t*.6),w=cos(t*1.7);vec2 q=mat2(c,-s,s,c)*vQ;if(abs(q.x)>.78||abs(q.y)>.12+.42*abs(w))discard;o=vec4(vC.rgb*(uSunC*(.2+.16*abs(w))+uHor*.5)*vC.a,vC.a);}\n else if(vK.x<.5||vK.x>4.5){')
        // La flamme d'une bougie (genre 1,3), dans W.glsl.candle.
        .replace('else if(vK.x<1.5){', 'else if(vK.x>1.2&&vK.x<1.5){${CANDLE}}\n else if(vK.x<1.5){'.replace('${CANDLE}', W.glsl.candle));
    // Le ciel couvert (uStorm) et la grande clarté (uHalo) viennent du « Don de la Torah ».
    // Le ciel : le même que celui du Sinaï, mais il passe en douceur sous l'horizon, sans ligne, là où la mer de nuages le rejoint.
    const HORIZON = 'vec3(d.x,max(d.y,0.),d.z)', skyFs = root.SinaiGameScene.shaders.skyFs.replace(HORIZON, 'vec3(d.x,.5*(d.y+sqrt(d.y*d.y+.0016)),d.z)');
    if (skyFs === root.SinaiGameScene.shaders.skyFs) throw new Error('programme du ciel : ' + HORIZON);
    const shaders = Object.assign({}, B, { sceneVs, sceneFs, puffFs, skyFs });

    // --- Des outils de sculpteur ----------------------------------------------------------------------------------------------------------------------------------
    // Pose une petite forme dans une grande : `draw(m)` la fait autour de l'origine ; `o` : { yaw, tilt (vers l'avant), roll, size }.
    function put(m, draw, at, o) {
        const q = o || {}, sub = new M(); draw(sub);
        const s = q.size || 1, cy = cos(q.yaw || 0), sy = sin(q.yaw || 0), ct = cos(q.tilt || 0), st = sin(q.tilt || 0), cr = cos(q.roll || 0), sr = sin(q.roll || 0), from = m.n;
        const turn = (x, y, z) => { let a = x * cr - y * sr, b = x * sr + y * cr, c = z; const b2 = b * ct - c * st, c2 = b * st + c * ct; return [a * cy - c2 * sy, b2, a * sy + c2 * cy]; };
        for (let k = 0; k < sub.v.length; k += 14) {
            const p = turn(sub.v[k] * s, sub.v[k + 1] * s, sub.v[k + 2] * s), n = turn(sub.v[k + 3], sub.v[k + 4], sub.v[k + 5]);
            m.v.push(p[0] + at[0], p[1] + at[1], p[2] + at[2], n[0], n[1], n[2]); for (let j = 6; j < 14; j++) m.v.push(sub.v[k + j]);
        }
        // Ce que l'on traverse dans l'objet posé se traverse encore une fois posé.
        if (sub.soft) { const base = m.i.length; m.soft = (m.soft || []).concat(sub.soft.map(q => [q[0] + base, q[1] + base])); }
        m.n += sub.n; for (let k = 0; k < sub.i.length; k++) m.i.push(sub.i[k] + from);
        if (sub.flames) m.flames = (m.flames || []).concat(sub.flames.map(f => { const p = turn(f[0] * s, f[1] * s, f[2] * s); return [p[0] + at[0], p[1] + at[1], p[2] + at[2], f[3] * s]; }));
        return m;
    }
    // Une bande autour du centre : f(angle, t) → [rayon, hauteur], de a0 à a1.
    const around = (m, a0, a1, f, na, nt, uv) => m.sheet((q, t) => { const a = mix(a0, a1, q), p = f(a, t); return [sin(a) * p[0], p[1], -cos(a) * p[0]]; }, na, nt, uv);

    // --- Les noms gravés ----------------------------------------------------------------------------------------------------------------------------------------------
    // Un atlas de 4 colonnes : une case par nom. L'écran le dessine avec la police de l'application, puis l'envoie à la carte graphique (engine.texture).
    // Une case est dessinée sur `w` par `h`, puis serrée à `tall` points de haut : toute l'image tient en 4096 points, ce que tous les téléphones acceptent.
    const NAMES = C.MONTHS.map(q => q.he).concat(['אדר ב׳', 'פסח', 'ספירת העומר', 'שבועות', 'ראש השנה', 'סוכות', 'שבת', 'ים סוף',
        'ל״ג בעומר', 'פסח שני', 'א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ז׳', 'ח׳', 'ט׳', 'י׳', 'רות', 'ביכורים', 'י״ז בתמוז', 'ט׳ באב', 'סליחות', 'כיפור', 'שמחת תורה', 'רחל', 'נח', 'י״ט בכסלו', 'נ', 'ג', 'ה', 'ש', 'ח׳ בטבת', 'ט׳ בטבת', 'י׳ בטבת', 'אסתר', 'ט״ו בשבט', 'פורים', 'ז׳ באדר', 'יום העצמאות', 'ט״ו באב', 'שבת קודש', 'ארז', 'ברוש', 'שיטה', 'הדס', 'זית', 'חרוב',
        'מצרים', 'גושן', 'פיתום', 'רעמסס', 'פרעה']);   // les cinq derniers : le pays d'Égypte (js/egyptGameScene.js)
    const ATLAS = { cols: 4, rows: Math.ceil(NAMES.length / 4), w: 512, h: 160, tall: 141, page: 980, prayer: 700 };
    // Sous les noms, la page du Séfer Torah (js/yearWheelTower.js), sur toute la largeur et haute de `page` ; `names` : la part de l'image qui revient aux noms.
    ATLAS.high = ATLAS.rows * ATLAS.tall + ATLAS.page + ATLAS.prayer; ATLAS.names = ATLAS.rows * ATLAS.tall / ATLAS.high;
    // Tout en bas, les deux pages du livre des Seli'hot (js/yearWheelMonths.js). `book` : où elles commencent.
    ATLAS.book = (ATLAS.rows * ATLAS.tall + ATLAS.page) / ATLAS.high;
    const spot = (name, a, b) => { const k = NAMES.indexOf(name); return [(k % ATLAS.cols + 0.004 + a * 0.992) / ATLAS.cols, (Math.floor(k / ATLAS.cols) + 0.99 - b * 0.98) / ATLAS.rows * ATLAS.names]; };
    // Une plaque de largeur w, face vers +z ; ses clous et son cadre. `look` : rien, le laiton ; 'night', le bleu nuit aux lettres dorées (la tour et les noms des mois, sur la pierre).
    function plate(m, name, w, look) {
        const h = w * ATLAS.h / ATLAS.w;
        m.style(COL.brass, MAT.gold).box(-w / 2 - h * 0.06, -h * 0.56, -h * 0.1, w / 2 + h * 0.06, h * 0.56, -0.02, h * 0.05);
        m.style(look === 'night' ? [0, 0, 0] : [1, 1, 1], MAT.sign).sheet((a, b) => [mix(-w / 2, w / 2, a), mix(-h / 2, h / 2, b), 0.03], 1, 1, (a, b) => spot(name, a, b));
        m.style(COL.brass, MAT.gold); [-1, 1].forEach(s => m.ball(s * w * 0.47, 0, 0.05, h * 0.055, 8));
        return m;
    }

    // --- Le sol, le bord et les portes ---------------------------------------------------------------------------------------------------------------------------------
    function soil(m, i) {
        const half = C.SECTOR / 2, [nu, nv] = C.GRID(i), prev = SOIL[(i + 11) % 12], own = SOIL[i], next = SOIL[(i + 1) % 12];
        const at = (a, b) => { const u = mix(R.plaza, R.rim, a), t = mix(-half, half, b); return [u, t, u * cos(t), u * sin(t)]; };
        const first = m.n, e = 0.4;
        for (let a = 0; a <= nu; a++) for (let b = 0; b <= nv; b++) {
            const q = at(a / nu, b / nv), u = q[2], v = q[3], low = (x, w) => C.relief(i, x, w) - (i === 2 && C.sinaiRise(x, w) ? 1.5 : 0), y = low(u, v);
            const n = V.norm([-(low(u, v + e) - y) / e, 1, (low(u + e, v) - y) / e]);
            const patch = smooth(0.35, 0.65, noise(u / 13 + i * 5, v / 13)), side = q[1] / half, w = smooth(0.86, 1, abs(side)) * 0.5, other = side > 0 ? prev : next;
            let c = V.mix(own[0], own[1], patch); c = V.mix(c, V.mix(other[0], other[1], patch), w);
            // Le fond de la mer est mouillé ; le passage, d'un sable clair.
            if (i === 0) c = V.mix(c, lin('#b59768'), smooth(330, 346, u) * smooth(74, 60, abs(v)));
            m.style(c, MAT.ground).vertex([v, y, -u], n, q[0] - R.path, 0);
        }
        for (let a = 0; a < nu; a++) for (let b = 0; b < nv; b++) { const q = first + a * (nv + 1) + b; m.quad(q, q + 1, q + nv + 2, q + nv + 1); }
        // Le joint de laiton entre deux mois.
        const s = half, side = C.JOINT.slice(1).reverse().map(q => [-q[0], q[1]]).concat(C.JOINT), last = side.length - 1;
        m.style(COL.brass, MAT.gold).sheet((a, b) => { const x = (1 - b) * last, k = min(last - 1, Math.floor(x)), q = [0, 1].map(c => mix(side[k][c], side[k + 1][c], x - k)), r = mix(R.plaza, R.rim, a); return [-sin(s) * r + cos(s) * q[0], q[1], -cos(s) * r - sin(s) * q[0]]; }, 24, last);
        return m;
    }
    // Le bord de la roue : la pierre dorée de la tour, un filet de laiton, et le nom du mois, debout sur le dessus, tourné vers le centre.
    const SIGN = { w: 62, y: 18.6, r: 444, tilt: 0.3 };   // la plaque du mois : sa largeur, la hauteur et la distance de son milieu, son penchant
    function rimPart(i) {
        const m = new M(), half = C.SECTOR / 2, cut = 10.5 / R.rim, a0 = -half + (i === 11 ? cut : 0), a1 = half - (i === 0 ? cut : 0), L = a => a * 440;
        const band = (pts, mat, color, reps) => pts.slice(1).forEach((p, k) => { const o = pts[k], len = hypot(p[0] - o[0], p[1] - o[1]); m.style(color, mat); around(m, a0, a1, (a, t) => [mix(o[0], p[0], t), mix(o[1], p[1], t)], 26, 1, (q, t) => { const a = mix(a0, a1, q); return reps ? [a / C.SECTOR * Math.round(C.SECTOR * 440 * reps / len / 2), 0.001 + t * reps * 0.999] : [L(a), t * len]; }); });
        band([[R.rim - 1, -1], [R.rim - 1, 5.4]], MAT.ashlar, COL.stone, 2);
        band([[R.rim - 1, 5.4], [R.rim, 6.4], [R.rim + 2.4, 6.6]], MAT.gold, COL.brass);
        band([[R.rim + 2.4, 6.6], [R.out - 3, 6.6]], MAT.ashlar, COL.stone, 1);
        band([[R.out - 3, 6.6], [R.out - 1, 6.2], [R.out, 4.6]], MAT.gold, COL.brass);
        band([[R.out, 4.6], [R.out, -9]], MAT.ashlar, COL.stone, 3); band([[R.out, -9], [R.out - 4, -11], [R.out - 10, -24]], MAT.wood, COL.dark);
        // Une grande plaque presque droite, à peine penchée en arrière, au-dessus du bord, sur trois pieds de laiton : rien ne la coupe, ni de près ni de loin.
        put(m, s => plate(s, C.MONTHS[i].he, SIGN.w, 'night'), [0, SIGN.y, -SIGN.r], { tilt: -SIGN.tilt });
        const deep = SIGN.w * ATLAS.h / ATLAS.w * 0.1 + 0.05; put(m, s => plate(s, C.MONTHS[i].he, SIGN.w, 'night'), [0, SIGN.y - deep * sin(SIGN.tilt), -SIGN.r - deep * cos(SIGN.tilt)], { yaw: PI, tilt: SIGN.tilt });   // et au dos, pour qui regarde la roue du dehors
        m.style(COL.brass, MAT.gold); [-24, 0, 24].forEach(x => m.lathe(x, -SIGN.r + 2.1, [[2.4, 6.5], [2.4, 7.1], [0.95, 7.6], [0.9, 8.5]], 14));
        m.style(COL.gem, MAT.gem); [-1, 1].forEach(s => { const a = s * 0.165; m.ball(sin(a) * 443, 7, -cos(a) * 443, 2.3, 14, 0.7); });
        return m;
    }
    // La porte entre deux mois, sur le chemin : on lit le nom du mois où l'on entre. Dessinée au nord, à la limite entre le mois i - 1 et le mois i.
    function gate(i) {
        const m = new M(), z = -R.path;
        [-13, 13].forEach(q => {
            m.style(COL.pale, MAT.stone).box(-2.3, -1, z + q - 2.3, 2.3, 3, z + q + 2.3, 0.3).box(-1.6, 3, z + q - 1.6, 1.6, 20, z + q + 1.6, 0.2);
            m.style(COL.brass, MAT.gold).box(-2.1, 19.4, z + q - 2.1, 2.1, 21, z + q + 2.1, 0.3).ball(0, 25.6, z + q, 1.5, 12);
            m.style(COL.gem, MAT.gem); [-1, 1].forEach(s => m.ball(s * 1.65, 12, z + q, 0.75, 10));
        });
        m.style(COL.wood, MAT.wood).box(-1.7, 20.6, z - 16, 1.7, 24.4, z + 16, 0.3);
        // Dans le sens de l'année, on marche vers -x : la face tournée vers +x annonce le mois i, l'autre le mois d'avant.
        put(m, s => plate(s, C.MONTHS[i].he, 21, 'night'), [1.8, 17.2, z], { yaw: -PI / 2 }); put(m, s => plate(s, C.MONTHS[(i + 11) % 12].he, 21, 'night'), [-1.8, 17.2, z], { yaw: PI / 2 });
        return m;
    }
    function plaza() {
        const m = new M(), n = 60, ring = (r0, r1, mat, color, y) => { m.style(color, mat); around(m, 0, TAU, (a, t) => [mix(r0, r1, t), y || 0], n, 2, (q, t) => [q * 520, mix(r0, r1, t)]); };
        ring(T.r0 - 2, 127, MAT.paving, COL.pale); ring(127, 130, MAT.gold, COL.brass, 0.06); ring(130, 155, MAT.paving, lin('#d3b98c')); ring(155, 158, MAT.gold, COL.brass, 0.06); ring(158, R.plaza, MAT.paving, COL.pale); ring(R.plaza - 0.8, R.plaza + 0.8, MAT.gold, COL.brass, 0.12);
        // Douze rayons de laiton, un par mois.
        for (let k = 0; k < 12; k++) { const a = k * C.SECTOR, s = sin(a), c = -cos(a); m.style(COL.brass, MAT.gold).tube([[s * 130, 0.02, c * 130], [s * 155, 0.02, c * 155]], 0.4, 6); m.style(COL.gem, MAT.gem).ball(s * 142.5, 0.05, c * 142.5, 1.7, 12, 0.35); }
        return m;
    }
    const clouds = () => new M().style([1, 1, 1], MAT.cloud).lathe(0, 0, [[0, -62], [500, -62], [1500, -62], [4600, -70]], 40);
    // Le balcon d'Adar II ; sa porte de bois reste fermée les années de douze mois.
    function balcony(leap) {
        const m = new M(), U = C.BALCONY.u, r = C.BALCONY.r;
        m.style(COL.wood, MAT.wood).lathe(0, -U, [[0, -16], [8, -16], [r * 0.7, -8], [r + 1.5, -2.2], [r + 1.5, -0.05]], 36).style(lin('#a8729f'), MAT.paving).sheet((a, b) => { const q = a * TAU, p = b * r; return [sin(q) * p, 0.02, -U - cos(q) * p]; }, 36, 3, (a, b) => [a * 90, b * r]);
        m.style(COL.brass, MAT.gold); for (let k = 0; k <= 22; k++) { const a = mix(-2.45, 2.45, k / 22); m.rod([sin(a) * r, 0, -U - cos(a) * r], [sin(a) * r, 3.4, -U - cos(a) * r], 0.25, 6); }
        const rail = []; for (let k = 0; k <= 44; k++) { const a = mix(-2.45, 2.45, k / 44); rail.push([sin(a) * r, 3.5, -U - cos(a) * r]); } m.tube(rail, 0.42, 7);
        [-1, 1].forEach(s => { m.style(COL.pale, MAT.stone).box(s * 11.6 - 1.7, -1, -R.rim - 1.7, s * 11.6 + 1.7, 17, -R.rim + 1.7, 0.2).style(COL.brass, MAT.gold).ball(s * 11.6, 18.4, -R.rim, 1.5, 12); m.style(COL.wood, MAT.wood).box(s * 10.5 - 0.6, 0, -R.out, s * 10.5 + 0.6, 6.6, -R.rim, 0.1); });
        m.style(COL.pale, MAT.paving).box(-10, -1.5, -R.out, 10, 0.03, -R.rim + 1);
        m.style(COL.wood, MAT.wood).box(-13, 14.4, -R.rim - 1.2, 13, 17.4, -R.rim + 1.2, 0.2); put(m, s => plate(s, 'אדר ב׳', 17, 'night'), [0, 12.4, -R.rim + 1.5], {});
        if (!leap) { m.style(COL.dark, MAT.wood).box(-10, 0, -R.rim - 0.5, 10, 11, -R.rim + 0.3, 0.1).style(COL.brass, MAT.gold); [-6, 0, 6].forEach(x => m.box(x - 0.5, 0.4, -R.rim + 0.2, x + 0.5, 10.6, -R.rim + 0.7, 0.1)); }
        // Le pont du train, par-dessus le passage.
        m.style(COL.wood, MAT.wood).box(-11, 5.75, -438.7, 11, 6.56, -433.3, 0.08).style(COL.brass, MAT.gold).box(-11, 5.95, -433.32, 11, 6.35, -433.16).box(-11, 5.95, -438.84, 11, 6.35, -438.68);
        put(m, s => scroll(s, 1), [0, 8.2, -U - 12], { tilt: -0.6 }); m.style(COL.wood, MAT.wood).lathe(0, -U - 12, [[5.4, 0], [5, 1], [1.4, 1.6], [1.2, 4], [3.6, 4.6], [0, 4.7]], 18); if (leap) root.YearWheelQuests.CANNONS2.forEach(p => put(m, cannon, [p[0], 0, p[1]]));
        return m;
    }

    // --- Des objets ------------------------------------------------------------------------------------------------------------------------------------------------------------
    function sheaf(m, x, y, z, s, seed) {
        m.style(lin('#d9ae4c').map(q => q * (0.85 + 0.3 * noise(seed, 2))), MAT.straw).lathe(x, z, [[1.05 * s, y], [0.85 * s, y + 0.9 * s], [0.5 * s, y + 2 * s], [0.95 * s, y + 3.3 * s], [1.35 * s, y + 4.2 * s], [0.7 * s, y + 4.7 * s], [0, y + 4.9 * s]], 9);
        for (let k = 0; k < 7; k++) { const a = k * 0.9 + seed; m.tube([[x + cos(a) * 0.6 * s, y + 3.2 * s, z + sin(a) * 0.6 * s], [x + cos(a) * 1.3 * s, y + 4.7 * s, z + sin(a) * 1.3 * s], [x + cos(a) * 1.75 * s, y + 5.2 * s, z + sin(a) * 1.75 * s]], t => (0.2 - 0.14 * abs(t - 0.6)) * s, 4); }
        return m.style(lin('#a5682a'), MAT.wicker).lathe(x, z, [[0.58 * s, y + 1.75 * s], [0.68 * s, y + 2 * s], [0.58 * s, y + 2.25 * s]], 9);
    }
    // Un parchemin ouvert sur ses deux rouleaux, face vers +z.
    function scroll(m, s) {
        // Le texte est du côté des rouleaux, comme sur un vrai Séfer Torah : la page passe derrière eux.
        const back = x => -0.62 - 0.14 * cos(x / 4.7 * PI / 2); m.style(COL.parchment, MAT.cloth).sheet((u, v) => { const x = mix(-4.7, 4.7, u); return [x * s, mix(-2.6, 2.6, v) * s, back(x) * s]; }, 14, 2);
        m.style(lin('#3a2a1c'), MAT.plain); for (let k = 0; k < 9; k++) [-1, 1].forEach(c => m.box((c * 2 - 1.5) * s, (1.95 - k * 0.45) * s, -0.8 * s, (c * 2 + (k % 3 === 2 ? 0.9 : 1.5)) * s, (2.1 - k * 0.45) * s, -0.57 * s));
        [-1, 1].forEach(c => { const x = c * 4.7 * s; m.style(COL.parchment, MAT.cloth).tube([[x, -2.6 * s, 0], [x, 2.6 * s, 0]], 0.75 * s, 12); m.style(COL.wood, MAT.wood).tube([[x, -4.3 * s, 0], [x, -3.3 * s, 0], [x, -2.7 * s, 0]], t => (t > 0.6 ? 1.05 : 0.36) * s, 10).tube([[x, 2.7 * s, 0], [x, 3.3 * s, 0], [x, 4.3 * s, 0]], t => (t < 0.4 ? 1.05 : 0.36) * s, 10); });
        return m;
    }
    const { crown, shofar } = W;
    const goblet = (m, x, y, z, s, color) => { m.style(color || COL.silver, MAT.gold).lathe(x, z, [[0, y], [1.1 * s, y], [1.1 * s, y + 0.18 * s], [0.28 * s, y + 0.5 * s], [0.22 * s, y + 1.5 * s], [0.4 * s, y + 1.7 * s], [1.05 * s, y + 2.2 * s], [1.2 * s, y + 3.4 * s], [1.1 * s, y + 3.4 * s], [0.95 * s, y + 3.1 * s]], 18); return m.style([0.19, 0.008, 0.02], MAT.fruit).lathe(x, z, [[0, y + 3.12 * s], [1.02 * s, y + 3.12 * s]], 18); };
    // Une bougie. Allumée, elle retient la place de sa flamme (m.flames : [x, y, z, taille]) : la flamme est vivante, puffs() la dessine à chaque image.
    function candle(m, x, y, z, s, lit) { m.style(COL.linen, MAT.plain).lathe(x, z, [[0.55 * s, y], [0.55 * s, y + 3.6 * s], [0, y + 3.7 * s]], 12).style(COL.dark, MAT.plain).lathe(x, z, [[0.07 * s, y + 3.6 * s], [0.05 * s, y + 4.05 * s], [0, y + 4.06 * s]], 5); if (lit) (m.flames = m.flames || []).push([x, y + 3.75 * s, z, s * 1.5]); return m; }
    const tablets = (m, s) => { m.style(lin('#b9b2a4'), MAT.plaster); [-1, 1].forEach(c => m.box(c * 2.05 * s - 1.95 * s, 0, -0.5 * s, c * 2.05 * s + 1.95 * s, 6.4 * s, 0.5 * s, 0.25 * s)); m.style(lin('#4d463b'), MAT.plain); [-1, 1].forEach(c => { for (let k = 0; k < 5; k++) m.box((c * 2.05 - 1.2) * s, (5.4 - k * 1.12) * s, 0.5 * s, (c * 2.05 + 1.2) * s, (5.62 - k * 1.12) * s, 0.55 * s); }); return m; };
    // Un mur de ville, ses créneaux ; `gap` : [début, fin] d'une brèche, de 0 à 1.
    function cityWall(m, w, h, d, gap, seed) {
        const n = Math.round(w / 6); for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, x = mix(-w / 2, w / 2, t), low = gap ? 1 - 0.82 * smooth(gap[0] - 0.12, gap[0], t) * smooth(gap[1] + 0.12, gap[1], t) : 1, y = h * low * (low < 1 ? 0.85 + 0.3 * noise(k, seed) : 1);
            m.style(COL.pale, MAT.stone).box(x - 3.05, -2, -d / 2, x + 3.05, y, d / 2, 0.1); if (low > 0.97) m.box(x - 1.6, y, d / 2 - 1.8, x + 1.6, y + 2.6, d / 2, 0.15); }
        [-1, 1].forEach(s => m.style(COL.brick, MAT.stone).box(s * w / 2 - 5, -2, -d / 2 - 1.5, s * w / 2 + 5, h + 6, d / 2 + 1.5, 0.2)); return m;
    }

    // --- Les onze mois : leurs grands objets, vus de toute la roue. Ce que l'on regarde de près est dans js/yearWheelMonths.js ----------------------------------------------------------------------------------------------------------------------------------------------
    // Un socle de bois sous l'objet principal, comme sur une maquette.
    const stand = (m, r, y) => m.style(COL.wood, MAT.wood).lathe(0, 0, [[0, 0], [r, 0], [r, y * 0.6], [r * 0.93, y], [0, y]], 28).style(COL.brass, MAT.gold).lathe(0, 0, [[r + 0.05, y * 0.3], [r + 0.3, y * 0.42], [r + 0.05, y * 0.54]], 28);
    // Un coussin de velours rouge, avec son galon d'or, sous une couronne.
    const cushion = (m, r, y) => { m.style(lin('#7a1420'), MAT.cloth).lathe(0, 0, [[0, y], [r * 0.92, y], [r, y + 0.7], [r * 0.99, y + 1.2], [r * 0.86, y + 1.9], [0, y + 2.05]], 40); const line = []; for (let k = 0; k <= 48; k++) { const a = k / 48 * TAU; line.push([sin(a) * r, y + 0.85, cos(a) * r]); } return m.style(COL.brass, MAT.gold).tube(line, 0.2, 6); };
    // Une partie du Temple de « La montée à Jérusalem », dans ses coudées à elle. Sans la vigne d'or, au fond de l'entrée : on ne la voit pas d'ici, et elle a plus de dix mille faces.
    function temple(s, id) {
        const q = S.CHUNKS[id][0](), burnt = { 11: MAT.scorched, 1: MAT.seared }, vine = k => q.v[k * 14] > -109.5 && q.v[k * 14] < -104 && q.v[k * 14 + 1] > 163 && q.v[k * 14 + 1] < 173 && abs(q.v[k * 14 + 2] + 317.5) < 10.4;
        s.v = q.v.slice(); s.n = q.n; s.i = []; if (id === 'sanctuary') for (let k = 9; k < s.v.length; k += 14) s.v[k] = burnt[s.v[k]] || s.v[k];
        for (let k = 0; k < q.i.length; k += 3) if (id !== 'sanctuary' || !(vine(q.i[k]) && vine(q.i[k + 1]) && vine(q.i[k + 2]))) s.i.push(q.i[k], q.i[k + 1], q.i[k + 2]);
        return s;
    }
    // Un champ labouré, d'un seul tenant : il suit le sol, une crête et un creux par sillon. La crête a séché au soleil, le fond reste humide et sombre.
    function ploughed(m, plot, k) {
        const F = C.FIELD, step = F.step / 4, nu = Math.ceil((F.u1 - F.u0) / step) + 2, nv = Math.ceil((plot[1] - plot[0]) / 2.4) + 2, first = m.n, high = (u, v) => C.monthGround(7, u, v) + C.tilth(u, v);
        const wet = lin(k ? '#4a2e1b' : '#40271a'), dry = lin(k ? '#93683f' : '#845a37');
        for (let a = 0; a <= nu; a++) for (let b = 0; b <= nv; b++) {
            const u = F.first + step * (Math.round((F.u0 - F.first) / step) - 1 + a), v = mix(plot[0] - 1, plot[1] + 1, b / nv), t = C.tilth(u, v), n = V.norm([-(high(u, v + 0.3) - high(u, v - 0.3)) / 0.6, 1, (high(u + 0.3, v) - high(u - 0.3, v)) / 0.6]);
            m.style(V.mix(wet, dry, min(1, smooth(0.08, 0.5, t) * (0.7 + 0.5 * noise(u / 3, v / 4)))), MAT.ground).vertex([v, C.monthGround(7, u, v) + t, -u], n, 50, 0);
        }
        for (let a = 0; a < nu; a++) for (let b = 0; b < nv; b++) { const q = first + a * (nv + 1) + b; m.quad(q, q + 1, q + nv + 2, q + nv + 1); }
    }
    function flagpole(m) {
        m.style(COL.pale, MAT.stone).lathe(0, 0, [[5.4, -1], [5.4, 0.7], [4.2, 0.7], [4.2, 1.4], [3, 1.4], [3, 2.1], [0, 2.1]], 8);
        m.style(lin('#e9ecef'), MAT.plaster).lathe(0, 0, [[0.6, 2.1], [0.52, 14], [0.34, 34.4], [0, 34.5]], 14).style(COL.brass, MAT.gold).lathe(0, 0, [[1.1, 2.1], [1.1, 2.6], [0.7, 3.2]], 16).ball(0, 35.1, 0, 0.8, 14);
        [19.8, 33].forEach(y => m.style(COL.brass, MAT.gold).rod([0, y, 0], [0.9, y, 0], 0.13, 6)); m.style(COL.linen, MAT.plain).rod([0.72, 3, 0.1], [0.62, 34, 0.1], 0.06, 4);
        return m.style([1, 1, 1], MAT.flag).sheet((u, v) => [0.85 + u * 19.25, 19.4 + v * 14, 0], 44, 12, (u, v) => [u, v]);
    }
    const DRAW = {
        1(m) {   // Iyar : les gerbes de l'Omer, et le feu de Lag BaOmer
            for (let k = 0; k < 33; k++) { const row = k % 3, u = 348 + row * 20, v = 58 - Math.floor(k / 3) * 11.6 - (row % 2) * 5; sheaf(m, v, C.monthGround(1, u, v), -u, 1.7, k); }
            // Le 5 Iyar : le drapeau d'Israël, en haut d'un mât. C'est la carte graphique qui le fait bouger (MAT.flag).
            put(m, flagpole, [C.FLAG.v, C.monthGround(1, C.FLAG.u, C.FLAG.v), -C.FLAG.u]);
            put(m, s => { for (let k = 0; k < 9; k++) { const a = k * 0.7; s.style(COL.dark, MAT.wood).rod([cos(a) * 6, 0, sin(a) * 6], [cos(a) * -1, 9, sin(a) * -1], 0.7, 7); } }, [0, 0, -240]);
        },
        2(m) { put(m, s => { stand(s, 9, 1.6); put(s, q => tablets(q, 2), [0, 1.6, 0]); }, [0, 0, -240], { yaw: PI }); },   // Sivan : le Sinaï est dans le relief, les tables devant
        3(m) { put(m, s => cityWall(s, 128, 26, 7, [0.4, 0.6], 4), [0, 0, -372]); for (let k = 0; k < 16; k++) { const v = (noise(k, 7) - 0.5) * 34, u = 352 + noise(k, 3) * 14; m.style(COL.brick, MAT.stone).box(v - 2, -1, -u - 1.6, v + 2, 0.7 + 1.6 * noise(k, 1), -u + 1.6, 0.3, k); } },   // Tamouz : la brèche
        4(m) {   // Av : l'esplanade et le Beth Hamikdach, celui de « La montée à Jérusalem » (Michna Middot) ; ses murs prennent la suie (W.glsl.scorch), W.blaze y met le feu
            const P = C.TEMPLE; m.style(COL.pale, MAT.paving); for (let k = 0; k < 4; k++) m.box(-P.wide + (3 - k) * 0.5, -2, -P.back, P.wide - (3 - k) * 0.5, P.floor * (k + 1) / 4, -(P.front - 2.1 + k * 0.7), 0.05);
            const at = [P.from[2] * P.size, P.floor - P.from[1] * P.size, -P.foot - P.from[0] * P.size]; ['altar', 'sanctuary'].forEach(id => put(m, s => temple(s, id), at, { yaw: PI / 2, size: P.size }));
        },
        5(m) { put(m, s => { stand(s, 15, 4); W.cradle(s, 1.9, 9.6, 4); put(s, q => shofar(q, 1.9), [0, 9.6, 0]); }, [0, 0, -366], { yaw: 0.3 }); put(m, root.YearWheelScene.book, [0, 0, -236]); },   // Elloul
        6(m) {   // Tichri : la soucca, la balance, la couronne
            put(m, s => { [[-13, -10], [13, -10], [-13, 10], [13, 10]].forEach(p => s.style(COL.wood, MAT.wood).box(p[0] - 0.9, 0, p[1] - 0.9, p[0] + 0.9, 18, p[1] + 0.9, 0.2)); s.style(COL.linen, MAT.cloth).box(-13, 1, -10.4, 13, 16, -10, 0.1).box(-13.4, 1, -10, -13, 16, 10, 0.1).box(13, 1, -10, 13.4, 16, 10, 0.1); for (let k = 0; k < 13; k++) s.style(COL.wood, MAT.wood).rod([-16, 18.3, -11 + k * 1.85], [16, 18.3, -11 + k * 1.85], 0.32, 6); s.style(COL.leaf, MAT.straw); for (let k = 0; k < 44; k++) { const x = -15 + noise(k, 1) * 30, z = -11 + noise(k, 5) * 22, a = noise(k, 9) * 6; s.sheet((u, v) => [x + cos(a) * u * 7 - sin(a) * (v - 0.5) * 2 * sin(PI * min(1, u + 0.1)), 19 + 1.2 * sin(u * 3), z + sin(a) * u * 7 + cos(a) * (v - 0.5) * 2 * sin(PI * min(1, u + 0.1))], 4, 1); } [[-7, '#a52422'], [-1, '#d6a92c'], [5, '#5a2b52']].forEach(q => s.style(lin(q[1]), MAT.fruit).ball(q[0], 15.6, 2, 1.2, 10)); }, [C.SOUCCA.v, 0, -C.SOUCCA.u]);
            put(m, s => { stand(s, 9, 3); s.style(COL.brass, MAT.gold).lathe(0, 0, [[2.2, 3], [0.9, 5], [0.8, 26], [1.6, 27], [0, 29]], 14).tube([[-13, 24.4, 0], [0, 26, 0], [13, 24.4, 0]], 0.6, 8); [-1, 1].forEach(c => { [0, 2.1, 4.2].forEach(a => s.rod([c * 13, 24.4, 0], [c * 13 + cos(a) * 4.6, 12, sin(a) * 4.6], 0.12, 4)); s.lathe(c * 13, 0, [[0, 10.4], [3.4, 10.9], [5, 12.2], [4.8, 12.3], [3, 11.3], [0, 10.8]], 20); }); }, [40, 0, -372]);
            put(m, s => { stand(s, 13, 4); cushion(s, 7.4, 4); put(s, q => crown(q, 2.1), [0, 6, 0]); }, [0, 0, -236]);
        },
        7(m) { C.FIELD.plots.forEach((p, k) => ploughed(m, p, k)); },   // 'Hechvan : les pluies et les labours
        8(m) {   // Kislev : une 'hanoukia, les huit lumières sur une même ligne et le chamach plus haut
            put(m, s => { s.style(COL.wood, MAT.wood).box(-39, 0, -6, 39, 3.6, 6, 0.4).style(COL.brass, MAT.gold).lathe(0, 0, [[7, 3.6], [6, 5], [1.7, 7], [1.5, 34], [2.6, 35], [0, 35.2]], 18); [1, 2, 3, 4].forEach(k => { const r = k * 8, pts = []; for (let q = 0; q <= 20; q++) { const a = PI * q / 20; pts.push([-cos(a) * r, 28 - sin(a) * r * 0.62, 0]); } s.tube(pts, 0.9, 9); [-1, 1].forEach(c => { s.lathe(c * r, 0, [[0.9, 27.6], [2.1, 29], [2.1, 29.6], [0, 29.7]], 12); }); }); [1, 2, 3, 4].forEach(k => [-1, 1].forEach(c => candle(s, c * k * 8, 29.6, 0, 1.7))); candle(s, 0, 35, 0, 1.9, true); }, [0, 0, -368]);
            put(m, root.YearWheelScene.house770, [C.HOUSE770.v, 0, -C.HOUSE770.u]);   // le 19 Kislev (js/yearWheel770.js)
        },
        9(m) { put(m, s => cityWall(s, 120, 22, 8, null, 9), [0, 0, -372]); for (let k = 0; k < 9; k++) { const v = -56 + k * 14; m.style(lin('#6e5b48'), MAT.cloth).lathe(v, -(336 + 5 * sin(k * 2)), [[4.4, 0], [0.4, 7], [0, 7.4]], 8); } },   // Tévet : Jérusalem assiégée, les tentes devant
        10(m) { put(m, root.YearWheelScene.giantAlmond, [0, C.monthGround(10, 366, 0), -366]); },   // Chevat : l'amandier en fleur (js/yearWheelTrees.js)
        11(m) { put(m, s => { s.style(COL.wood, MAT.wood).box(-32, 0, -10, 32, 4, 10, 0.4); put(s, q => scroll(q, 5.2), [0, 26, 0], { tilt: -0.12 }); }, [0, 0, -370]); put(m, s => { stand(s, 10, 4); cushion(s, 7.4, 4); put(s, q => crown(q, 2.1), [0, 6, 0]); }, [0, 0, -236]); }   // Adar : la méguila et la couronne
    };
    // `hard` : à partir d'où la forme arrête le marcheur (le sol, lui, est dans YearWheelCore) ; `soft` : ce que l'on traverse, comme l'herbe.
    function month(i) { const m = soil(new M(), i); m.hard = m.i.length; if (DRAW[i]) DRAW[i](m); return m; }
    function soft(m, draw) { const from = m.i.length; draw(m); (m.soft = m.soft || []).push([from, m.i.length]); return m; }

    // --- Nissan, fini ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
    // Le mur d'eau d'un côté du passage : il se dresse, déferle vers l'intérieur, puis redescend en houle jusqu'au bord du mois.
    function seaSide(s) {
        const m = new M().style([1, 1, 1], MAT.sea), Q = C.SEA;
        const rise = u => Math.pow(smooth(Q.u0 - 2, Q.u0 + 30, u), 0.7), crest = u => Q.high * rise(u) * (0.93 + 0.14 * noise(u / 9, s * 5));
        return m.sheet((a, t) => {
            const u = mix(Q.u0 - 2, R.rim, a), H = crest(u), curl = 4.6 * rise(u) * (0.8 + 0.5 * noise(u / 7, s * 3 + 9)); let v, y;
            if (t < 0.36) { const k = t / 0.36; y = H * sin(k * PI / 2 * 0.98); v = Q.half + 3.4 * sin(k * PI) * (1 - k * 0.4) - curl * k * k * k; }
            else if (t < 0.46) { const k = (t - 0.36) / 0.1; y = H * (1 + 0.05 * sin(k * PI)); v = Q.half - curl + (curl + 4) * k; }
            else { const k = (t - 0.46) / 0.54; y = H * (1 - smooth(0.35, 1, k)) * (1 + 0.1 * sin(k * 14 + u * 0.14)) - 1.2 * k; v = Q.half + 4 + (Q.wide - Q.half - 1) * k; }
            return [s * v, y - 0.4, -u];
        }, 54, 40, (a, t) => [t, mix(Q.u0, R.rim, a)]);
    }
    const bubbles = (m, n, f) => { for (let k = 0; k < n; k++) f(k, k * 2.399, Math.sqrt((k + 0.5) / n)); return m; };
    // Une matsa ronde de rayon r. `seed` : ses creux et ses bosses ; `rim` : son bord. Dans une pile, elles ont toutes les mêmes creux : elles s'emboîtent sans se traverser.
    function matsa(m, r, seed, rim) {
        const n = 30, first = m.n, k0 = min(1, 0.3 + r * 0.1), hem = rim === undefined ? seed : rim, wave = (a, q) => k0 * (0.34 * sin(a * 3 + seed) * q + 0.3 * noise(cos(a) * q * 3 + seed * 5, sin(a) * q * 3) * q), edge = a => r * (1 + 0.035 * sin(a * 5 + hem) + 0.03 * sin(a * 11 + hem * 2));
        m.style([1, 1, 1], MAT.matsa); [0, 0.55, 0.92, 1].forEach((q, k) => { for (let j = 0; j <= n; j++) { const a = j / n * TAU; m.vertex([cos(a) * edge(a) * q, (k === 3 ? 0.18 : 0.42) * k0 + wave(a, q), sin(a) * edge(a) * q], k === 3 ? [cos(a), 0.3, sin(a)] : [0, 1, 0], q, a); } });
        for (let k = 0; k < 3; k++) for (let j = 0; j < n; j++) { const q = first + k * (n + 1) + j; m.quad(q, q + 1, q + n + 2, q + n + 1); }
        return m.sheet((a, b) => { const q = a * TAU; return [cos(q) * edge(q) * b, wave(q, b) - 0.02 * k0, sin(q) * edge(q) * b]; }, 24, 2);
    }
    // Les matsot de la corbeille, une par une : cinq à plat, puis trois qui s'appuient sur la pile, en étoile, le pied sur le linge.
    const MATSOT = [0, 1, 2, 3, 4].map(k => m => put(m, s => matsa(s, 7.3 - 0.12 * (k % 3), 2, k * 1.7), [0.14 * sin(k * 2.1), 7.25 + k * 0.56, 0.14 * cos(k * 2.1)]))
        .concat([0.45, 0.45 + TAU / 3, 0.45 + TAU * 2 / 3].map((a, k) => m => put(m, s => put(s, q => matsa(q, 6.5, k * 3 + 1), [7.3, 12.3, 0], { roll: -PI / 4 }), [0, 0, 0], { yaw: a })));
    function basket(m) {
        const r = 14.4, H = 7.2, prof = [[0, 0.3], [r * 0.82, 0.3], [r * 0.95, H * 0.5], [r, H], [r * 0.93, H], [r * 0.87, H * 0.5], [r * 0.76, 0.8]];
        m.style(lin('#d9a35c'), MAT.wicker).sheet((u, v) => { const a = u * TAU, q = v * (prof.length - 1), k = min(prof.length - 2, Math.floor(q)), f = q - k, rr = mix(prof[k][0], prof[k + 1][0], f); return [cos(a) * rr, mix(prof[k][1], prof[k + 1][1], f), sin(a) * rr]; }, 44, 18, (u, v) => [u * 72, v * 26]);
        // Le bord tressé : deux cordons enroulés.
        [0, PI].forEach(o => { const pts = []; for (let k = 0; k <= 150; k++) { const a = k / 150 * TAU, q = a * 24 + o; pts.push([cos(a) * (r - 0.4 + 0.55 * cos(q)), H + 0.5 + 0.55 * sin(q), sin(a) * (r - 0.4 + 0.55 * cos(q))]); } m.style(lin(o ? '#c08a4a' : '#8e5d2c'), MAT.straw).tube(pts, 0.55, 6); });
        // Un linge blanc, puis les matsot rondes, faites à la main.
        m.style(COL.linen, MAT.cloth).sheet((u, v) => { const a = u * TAU, k = 0.9 + 0.1 * sin(a * 9) * v; return v < 0.75 ? [cos(a) * r * 0.9 * v / 0.75, 5.4 + 2 * v, sin(a) * r * 0.9 * v / 0.75] : [cos(a) * r * (0.9 + (v - 0.75) * 0.75) * (0.96 + 0.04 * k), 7 + 1.6 * sin((v - 0.75) * 4 * PI) - (v - 0.75) * 11 * (0.7 + 0.5 * noise(cos(a) * 3 + 4, sin(a) * 3)), sin(a) * r * (0.9 + (v - 0.75) * 0.75)]; }, 60, 14);
        MATSOT.forEach(q => put(m, q, [0, 0, 0]));
        return m;
    }
    // Le plateau : zeroa, œuf, maror, 'harosset, karpas et 'hazeret, à leur place (YearWheelCore.PLATE). `reader` : du côté de la place, vers +z.
    const FOOD = {
        zeroa: s => { s.style(lin('#7a4426'), MAT.fruit).tube([[-2.2, 0.7, 0.2], [-0.6, 0.75, 0], [1.1, 0.8, -0.1]], t => 0.42 + 0.75 * smooth(0.45, 1, t), 10).ball(1.3, 0.85, -0.1, 1.15, 12, 0.85); s.style(lin('#eadfca'), MAT.plain).tube([[-3.3, 0.7, 0.3], [-2.2, 0.7, 0.2]], 0.34, 8).ball(-3.4, 0.7, 0.1, 0.45, 8).ball(-3.4, 0.7, 0.55, 0.42, 8); },
        beitsa: s => s.style(lin('#c99a6b'), MAT.fruit).lathe(0, 0, [[0, 0.2], [0.8, 0.45], [1.3, 1.2], [1.28, 1.9], [0.9, 2.8], [0.45, 3.2], [0, 3.35]], 18),
        maror: s => bubbles(s, 13, (k, a, q) => { s.style(lin(k % 2 ? '#6f9440' : '#86a94e'), MAT.leaf); s.sheet((u, v) => { const r = q * 1.4 + u * 1.5, w = (v - 0.5) * 1.9 * sin(PI * min(1, u + 0.18)); return [cos(a) * r - sin(a) * w, 0.3 + (1 - q) * 1.6 + sin(u * 2.6) * 0.9 + abs(w) * 0.35, sin(a) * r + cos(a) * w]; }, 5, 3); }),
        harosset: s => bubbles(s, 24, (k, a, q) => s.style(lin(['#5a2c16', '#7a4322', '#43200f'][k % 3]), MAT.fruit).ball(cos(a) * q * 1.7, 0.6 + (1 - q * q) * 1.1, sin(a) * q * 1.7, 0.55, 7)),
        karpas: s => { s.style(lin('#8fae58'), MAT.fruit); for (let k = 0; k < 7; k++) s.tube([[-2, 0.5 + 0.1 * k, -0.7 + k * 0.22], [0.2, 0.7 + 0.1 * k, -0.6 + k * 0.2]], 0.2, 6); s.style(lin('#5f9a3c'), MAT.cloth); bubbles(s, 22, (k, a, q) => { const x = 1 + cos(a) * q, z = sin(a) * q * 1.2, y = 0.9 + (1 - q) * 0.9; s.sheet((u, v) => { const w = (v - 0.5) * 1.1 * sin(PI * min(1, u + 0.12)); return [x + cos(a) * u * 1.1 - sin(a) * w, y + sin(u * 2.4) * 0.6 + 0.12 * sin(v * 20), z + sin(a) * u * 1.1 + cos(a) * w]; }, 3, 4); }); },
        hazeret: s => { for (let k = 0; k < 6; k++) { const o = (k - 2.5) * 0.42; s.style(lin(k % 2 ? '#a9c06a' : '#7fa148'), MAT.cloth).sheet((u, v) => { const w = (v - 0.5) * 2 * (0.35 + 1.1 * sin(PI * min(1, u * 0.85 + 0.1))); return [mix(-2.6, 2.4, u), 0.4 + k * 0.16 + 0.5 * sin(u * 2.4) + abs(w) * 0.42 + 0.12 * sin(u * 24) * abs(w), o + w]; }, 14, 4); } }
    };
    function sederTable(m) {
        const N = C.NISAN.table;
        m.style(COL.wood, MAT.wood).lathe(0, 0, [[0, 0], [12, 0], [12.6, 0.8], [11, 1.2]], 30);
        m.style(COL.linen, MAT.cloth).sheet((u, v) => { const a = u * TAU; return v < 0.7 ? [cos(a) * N.r * v / 0.7, N.top, sin(a) * N.r * v / 0.7] : [cos(a) * (N.r + 0.25 * sin(a * 26) * (v - 0.7) * 3), N.top - (v - 0.7) * 6.4, sin(a) * (N.r + 0.25 * sin(a * 26) * (v - 0.7) * 3)]; }, 104, 10);
        m.style(COL.brass, MAT.gold).lathe(0, 0, [[N.r - 0.9, N.top + 0.04], [N.r - 0.7, N.top + 0.09], [N.r - 0.5, N.top + 0.04]], 48);
        const y = N.top, P = 10.6;
        m.style(COL.silver, MAT.gold).lathe(0, 1.4, [[0, y + 0.5], [P * 0.86, y + 0.5], [P * 0.93, y + 0.9], [P, y + 1.25], [P * 1.02, y + 1.15], [P * 0.9, y + 0.1], [0, y + 0.05]], 48); for (let k = 0; k < 24; k++) { const a = k / 24 * TAU; m.ball(cos(a) * P * 0.97, y + 1.2, 1.4 + sin(a) * P * 0.97, 0.3, 7); }
        C.PLATE.forEach(q => { const x = q[1] * 8.4, z = 1.4 - q[2] * 8.4; m.style(COL.silver, MAT.gold).lathe(x, z, [[0, y + 0.62], [2.4, y + 0.66], [2.9, y + 1.2], [2.75, y + 1.22], [2.2, y + 0.8]], 22); put(m, FOOD[q[0]], [x, y + 0.7, z], { size: 0.88 }); });
        // Les quatre coupes.
        [-1.05, -0.36, 0.36, 1.05].forEach(a => goblet(m, sin(a) * 14.6, y, -cos(a) * 14.6 + 1, 1.15));
        return m;
    }
    // Une maison d'Égypte en briques de terre, le signe sur le linteau et les deux montants (Chemot 12:7).
    function house(m, w, d, h) {
        m.style(COL.brick, MAT.plaster).box(-w / 2, -2, -d / 2, w / 2, h, d / 2, 0.3); m.style(lin('#b98f60'), MAT.plaster).box(-w / 2 - 0.4, h - 0.2, -d / 2 - 0.4, w / 2 + 0.4, h + 0.5, d / 2 + 0.4, 0.2);
        [[0, -1], [0, 1], [1, 0], [-1, 0]].forEach(q => (q[0] ? m.box(q[0] * w / 2 - 0.5, h, -d / 2, q[0] * w / 2 + 0.5, h + 1.8, d / 2, 0.2) : m.box(-w / 2, h, q[1] * d / 2 - 0.5, w / 2, h + 1.8, q[1] * d / 2 + 0.5, 0.2)));
        m.style(COL.dark, MAT.wood); for (let k = 0; k < 6; k++) m.rod([mix(-w / 2 + 2, w / 2 - 2, k / 5), h - 1.4, d / 2], [mix(-w / 2 + 2, w / 2 - 2, k / 5), h - 1.4, d / 2 + 1.5], 0.34, 7);
        m.style([0.028, 0.017, 0.01], MAT.plain).box(-2.1, 0, d / 2, 2.1, 7.2, d / 2 + 0.12); m.style(COL.dark, MAT.wood).box(-1.95, 0, d / 2 + 0.05, 0.2, 7, d / 2 + 0.3, 0.05);
        m.style(lin('#d8b98a'), MAT.plaster).box(-3.1, 0, d / 2 - 0.1, -2.1, 7.2, d / 2 + 0.6, 0.1).box(2.1, 0, d / 2 - 0.1, 3.1, 7.2, d / 2 + 0.6, 0.1).box(-3.3, 7.2, d / 2 - 0.1, 3.3, 8.4, d / 2 + 0.7, 0.1);
        const mark = (x, y, a, b, k) => m.style(COL.red, MAT.plaster).sheet((u, v) => [x + (u - 0.5) * a * (1 + 0.35 * sin(v * 9 + k)), y + (v - 0.5) * b + 0.1 * sin(u * 8 + k), d / 2 + 0.74 - (abs(x) > 2 ? 0.1 : 0)], 5, 5);
        mark(-2.6, 5.4, 0.55, 2.6, 1); mark(2.6, 5.2, 0.55, 2.9, 4); mark(0.1, 7.8, 3.6, 0.6, 2);
        m.style([0.02, 0.013, 0.01], MAT.plain).box(w / 2 - 5.4, 6.4, d / 2, w / 2 - 3.8, 8.6, d / 2 + 0.1);
        [[w / 2 - 2.4, 1.2], [w / 2 - 4.6, 0.95]].forEach(q => m.style(lin('#a8643c'), MAT.plaster).lathe(q[0], d / 2 + 2.2, [[0.6, 0], [1.3, 0.8], [1.45, 1.7], [0.8, 2.6], [0.6, 3], [0.85, 3.3]].map(p => [p[0] * q[1], p[1] * q[1]]), 14));
        return m;
    }
    // La maison ouverte : la fournée de matsot sur la table basse, le four, et la bougie de la recherche.
    function court(m) {
        const N = C.NISAN.court, w = N.w, d = N.d, h = N.h, wall = (x0, z0, x1, z1) => m.style(COL.brick, MAT.plaster).box(x0, -1, z0, x1, h, z1, 0.25);
        wall(-w / 2 - 0.6, d / 2 - 0.6, w / 2 + 0.6, d / 2 + 0.6); wall(-w / 2 - 0.6, -d / 2, -w / 2 + 0.6, d / 2); wall(w / 2 - 0.6, -d / 2, w / 2 + 0.6, d / 2);
        m.style(lin('#d3b184'), MAT.plaster).box(-w / 2, -1, -d / 2 - 2, w / 2, 0.05, d / 2, 0.05); m.style(lin('#a5302a'), MAT.cloth).box(-7, 0.02, -5, 7, 0.16, 4, 0.05); m.style(COL.brass, MAT.gold).box(-7, 0.03, -5.4, 7, 0.17, -5, 0.02).box(-7, 0.03, 4, 7, 0.17, 4.4, 0.02);
        m.style(lin('#b06a40'), MAT.plaster).lathe(-8.6, 4.6, [[2.8, 0], [3, 1.6], [2.5, 3.6], [1.5, 4.7], [1.2, 4.7], [1.3, 3.4]], 18); m.style([5, 1.5, 0.3], MAT.glow).lathe(-8.6, 4.6, [[0, 3.6], [1.3, 3.6]], 12);
        m.style(lin('#a8713f'), MAT.wood).box(5.4, 0, 3, 11.4, 2.2, 6.6, 0.2); put(m, s => matsa(s, 1.5, 2), [7.2, 2.3, 4.8]); put(m, s => matsa(s, 1.5, 2, 5), [7.4, 2.54, 4.72]); candle(m, 10.2, 2.2, 4.8, 0.45, true);
        m.style(COL.dark, MAT.wood); [-8, 0, 8].forEach(x => m.box(x - 0.3, h - 1.6, d / 2 - 1, x + 0.3, h - 1.1, d / 2 - 0.5));
        // La banderole : « פסח כשר ושמח ». Elle pend un peu entre ses trois crochets. On la lit depuis la cour, face vers -z : la droite du texte est du côté de -x.
        const B = C.BANNER; m.style([1, 1, 1], MAT.photo).sheet((u, v) => [mix(-B.w / 2, B.w / 2, u), h - 1.2 - B.h * v - 0.3 * Math.pow(sin(u * PI * 2), 2), d / 2 - 1.12 + 0.1 * sin(u * 26) * (0.3 + 0.7 * v)], 48, 4, (u, v) => [mix(B.uv[2] - 0.002, B.uv[0] + 0.002, u), mix(B.uv[1] + 0.003, B.uv[3] - 0.003, v)]);
        return m;
    }
    // Le foyer où l'on brûle le 'hamets, sur trois pierres.
    function hearth(m) { m.style(COL.brick, MAT.stone).lathe(0, 0, [[0, 0], [4.6, 0], [4.6, 0.5], [3.4, 0.6]], 20).style(COL.copper || S.COL.copper, MAT.copper).lathe(0, 0, [[0.7, 0.6], [0.6, 1.4], [2.2, 1.9], [2.9, 2.9], [2.7, 3], [1.9, 2.3], [0, 2.1]], 22); for (let k = 0; k < 6; k++) { const a = k * 1.05; m.style(COL.dark, MAT.wood).rod([cos(a) * 2.1, 2.7, sin(a) * 2.1], [-cos(a) * 0.9, 3.7, -sin(a) * 0.9], 0.3, 6); } return m; }
    // La porte qui mène à « La mer s'ouvre » : au bout du passage, sur l'autre rive, le jour se lève.
    function seaDoor(m) {
        [-1, 1].forEach(s => { m.style(COL.pale, MAT.stone).box(s * 6.4 - 1.3, 0, -1.4, s * 6.4 + 1.3, 13, 1.4, 0.2).style(COL.brass, MAT.gold).box(s * 6.4 - 1.6, 12.4, -1.7, s * 6.4 + 1.6, 13.6, 1.7, 0.2); });
        const arch = []; for (let k = 0; k <= 18; k++) { const a = PI * k / 18; arch.push([-cos(a) * 6.4, 13.2 + sin(a) * 5, 0]); } m.style(COL.pale, MAT.stone).tube(arch, 1.35, 10);
        m.style([2.6, 1.9, 1.05], MAT.glow).sheet((u, v) => { const x = mix(-5.2, 5.2, u); return [x, v * (13 + 4.4 * Math.sqrt(max(0, 1 - x * x / 28))), -0.4]; }, 14, 4);
        put(m, s => plate(s, 'ים סוף', 13), [0, 21, 1.6], {});
        return m;
    }
    function hamets() {
        const m = new M(); m.style(COL.linen, MAT.cloth).sheet((u, v) => { const a = u * TAU, r = 1.25 * v * (1 + 0.12 * sin(a * 4)); return [cos(a) * r, 0.1 + 0.1 * sin(a * 7) * v, sin(a) * r]; }, 24, 4);
        m.style(lin('#b5702f'), MAT.fruit).box(-0.62, 0.15, -0.45, 0.62, 0.95, 0.45, 0.28, 0.4); return m.style(lin('#efd9a6'), MAT.plaster).box(0.42, 0.24, -0.36, 0.68, 0.84, 0.36, 0.1, 0.4);
    }
    // Les morceaux de Nissan. `fire` : le foyer est à part, on l'allume.
    const at = (o, y) => [o.v, y || 0, -o.u];
    const NISAN = {
        water1: () => seaSide(-1), water2: () => seaSide(1),
        food: () => { const m = new M(), N = C.NISAN; put(m, basket, at(N.basket)); put(m, sederTable, at(N.table)); put(m, hearth, at(N.fire)); return m; },
        houses: () => { const m = new M(), N = C.NISAN; N.houses.forEach(h => put(m, s => house(s, h.w, h.d, h.h), at(h), { yaw: h.yaw + PI })); put(m, court, at(N.court)); put(m, seaDoor, [0, 0, -(N.door.u + 6)]);
            // Des roseaux et des pierres au bord de l'eau, un peu d'herbe ailleurs.
            soft(m, () => {
            for (let k = 0; k < 90; k++) { const s = k % 2 ? 1 : -1, v = s * (14 + noise(k, 1) * 58), u = 322 + noise(k, 4) * 13, y = C.monthGround(0, u, v); if (k % 5 === 0) m.style(lin('#a08f76'), MAT.plaster).ball(v, y, -u, 0.6 + noise(k, 8) * 1.1, 8, 0.6); else for (let q = 0; q < 4; q++) { const a = q * 1.7 + k, t = 3.4 + noise(k, q) * 3; m.style(lin(q % 2 ? '#7f9448' : '#5f7a3a'), MAT.straw).tube([[v + cos(a) * 0.4, y - 0.3, -u + sin(a) * 0.4], [v + cos(a) * 0.7, y + t * 0.6, -u + sin(a) * 0.7], [v + cos(a) * 1.4, y + t, -u + sin(a) * 1.4]], z => 0.13 - 0.08 * z, 4); } }
            for (let k = 0; k < 120; k++) { const u = 178 + noise(k, 21) * 100, v = (noise(k, 33) - 0.5) * u * 0.48, y = C.monthGround(0, u, v); if (hypot(u - 194, v + 2) < 19 || hypot(u - 232, v + 33) < 16 || hypot(u - 226, v - 31) < 19 || hypot(u - 264, v) < 6) continue; m.style(lin(k % 3 ? '#8f9a4c' : '#6f8740'), MAT.straw); for (let q = 0; q < 3; q++) { const a = q * 2.1 + k; m.tube([[v, y - 0.1, -u], [v + cos(a) * 0.5, y + 0.9, -u + sin(a) * 0.5]], z => 0.12 - 0.09 * z, 4); } if (k % 6 === 0) m.style(lin(['#c33b32', '#e8d9c4', '#d9a93a'][k % 3]), MAT.fruit).ball(v, y + 1, -u, 0.28, 6); }
            });
            return m; }
    };

    // --- Les personnes, la lumière, les bouffées ---------------------------------------------------------------------------------------------------------------------------------------------------------
    const F = root.SeaGameScene.FORMS, dress = root.SeaGameScene.dress, PEOPLE = {}; ['girl', 'manA', 'womanA', 'kid', 'manB', 'womanB', 'manC'].forEach(id => { PEOPLE[id] = () => dress(F[id](), id === 'kid'); });
    PEOPLE.boy = F.boy;   // déjà habillé, comme dans tous les jeux
    // Tou BéAv : les jeunes filles, toutes en blanc (Michna Taanit 4:8) ; seules la ceinture et la couleur des cheveux changent.
    [['whiteA', '#4a2b18', '#c9a24a'], ['whiteB', '#241712', '#8fb0c9'], ['whiteC', '#7a4a26', '#b9788a']].forEach(q => { PEOPLE[q[0]] = () => dress(F.girl({ robe: lin('#f4f1e8'), hair: lin(q[1]), belt: lin(q[2]) })); });
    // Les habits qui marchent. Le bas d'une robe suit la jambe qu'il couvre ; un garçon porte une tunique courte sur un pantalon.
    // Pourim : ceux qui lèvent leur coupe, les tambourins, et les enfants déguisés (un roi, une reine, un bouffon).
    const P = root.AliyaGameScene.person, toast = o => () => { const m = dress(P(Object.assign({ arms: 'greet' }, o))); m.style(COL.brass, MAT.gold, 2.2, 2.4).lathe(0.66, -0.4, [[0, 3.12], [0.09, 3.12], [0.03, 3.18], [0.03, 3.3], [0.13, 3.4], [0.16, 3.58], [0.13, 3.58], [0, 3.42]], 9); return m; };
    const circlet = m => { m.style([1, 0.66, 0.22], MAT.gold).lathe(0, 0.03, [[0.285, 3.18], [0.3, 3.2], [0.3, 3.32], [0.285, 3.34], [0.27, 3.32], [0.27, 3.2]], 16); for (let k = 0; k < 7; k++) { const a = k / 7 * TAU, x = cos(a) * 0.285, z = 0.03 + sin(a) * 0.285; m.rod([x, 3.3, z], [x * 1.15, 3.52, z * 1.15], 0.045, 5).ball(x * 1.17, 3.54, z * 1.17, 0.05, 6); } return m; };
    Object.assign(PEOPLE, {
        toastA: toast({ robe: lin('#2f6f8f'), mantle: lin('#d9b04a'), beard: 0.32, headColor: lin('#f3eee2') }), toastB: toast({ robe: lin('#8a3a3a'), beard: 0.44, hair: lin('#b8b2a8'), belt: lin('#e0b04a'), headColor: lin('#e9dcc0') }),
        reader: () => dress(P({ robe: lin('#efe9da'), mantle: lin('#2b3f73'), beard: 0.46, hair: lin('#cfc9bf'), arms: 'reach', reach: 2.2, headColor: lin('#f4f1e8') })),
        king: () => circlet(dress(P({ robe: lin('#6a2f8a'), mantle: lin('#c33b32'), belt: lin('#f2c14e'), head: 'none', hair: lin('#3a2416') }))),
        queen: () => circlet(dress(F.girl({ robe: lin('#d9538f'), hair: lin('#5a2f1a'), belt: lin('#f2c14e') }))),
        jester: () => {
            const m = dress(P({ robe: lin('#e8a21f'), mantle: lin('#2f8f6a'), belt: lin('#c33b32'), arms: 'greet', head: 'none', hair: lin('#8a4a22') })), hat = [lin('#c33b32'), lin('#2f6fb0'), lin('#7b2f8b')];
            m.style(hat[0], MAT.cloth).lathe(0, 0.03, [[0.3, 3.14], [0.31, 3.2], [0.26, 3.36], [0, 3.44]], 14); [-1, 0, 1].forEach((s, k) => { const x = s * 0.5, z = s ? 0.02 : 0.5; m.style(hat[(k + 1) % 3], MAT.cloth).tube([[x * 0.25, 3.28, 0.03 + z * 0.2], [x * 0.62, 3.62, z * 0.6], [x, 3.5, z], [x * 1.12, 3.32, z * 1.1]], t => 0.17 * (1 - 0.8 * t) + 0.02, 8).style([1, 0.72, 0.25], MAT.gold).ball(x * 1.12, 3.28, z * 1.1, 0.07, 7); });
            return m;
        }
    });
    // Sim'hat Torah : des rabbins, en long manteau noir, chemise blanche, chapeau noir et barbe. Ils se tiennent par la main : chaque main arrive à mi-chemin du voisin (Q.HORA).
    const coat = lin('#17181d'), felt = lin('#0d0d10'), SKIN = lin('#c79672');
    function rabbi(beard, long, wide) {
        const m = P({ robe: coat, hair: lin(beard), skin: SKIN, beard: long, wide, arms: 'join', head: 'none' }), v = m.v, H = root.YearWheelQuests.HORA, half = PI / H.count, hand = [sin(half) * H.r, 2.42, -(1 - cos(half)) * H.r];
        for (let k = 0; k < v.length; k += 14) if (v[k + 9] === MAT.skin && v[k + 1] < 1.2) { v[k + 6] = felt[0]; v[k + 7] = felt[1]; v[k + 8] = felt[2]; v[k + 9] = MAT.cloth; }   // les bas et les chaussures
        dress(m); const chest = y => -0.735 * mix(0.36, 0.42, smooth(1.95, 2.35, y)) * mix(1, 0.88, smooth(2.35, 2.58, y)) - 0.012;
        m.style([0.86, 0.85, 0.82], MAT.cloth).sheet((a, b) => { const y = mix(1.75, 2.62, b), x = (a - 0.5) * mix(0.03, 0.3, b); return [x, y, chest(y) + abs(x) * 0.12]; }, 4, 6);
        m.style(lin(beard), MAT.straw).ball(0, 3.07, 0.055, 0.243, 14, 1.08);   // les cheveux, derrière et sur les tempes
        // Le chapeau de feutre : un large bord, un ruban, le dessus creusé.
        m.style(felt, MAT.cloth).lathe(0, 0.03, [[0.24, 3.2], [0.47, 3.17], [0.5, 3.2], [0.49, 3.225], [0.285, 3.235], [0.28, 3.42], [0.25, 3.56], [0.17, 3.58], [0, 3.52]], 24); m.style([0.002, 0.002, 0.003], MAT.plain).lathe(0, 0.03, [[0.291, 3.235], [0.289, 3.32]], 24);
        [-1, 1].forEach(s => {
            const elbow = [s * mix(0.36, hand[0], 0.52), 2.12, hand[2] * 0.5 + 0.02], wrist = [s * mix(0.36, hand[0], 0.9), 2.36, hand[2] * 0.9];
            m.style(coat, MAT.cloth).tube([[s * 0.3, 2.47, 0], [s * 0.46, 2.4, 0], elbow, wrist], t => 0.165 - 0.045 * t, 9); m.style([0.86, 0.85, 0.82], MAT.cloth).tube([wrist, wrist.map((q, j) => mix(q, [s * hand[0], hand[1], hand[2]][j], 0.2))], 0.1, 8);
            m.style(SKIN, MAT.skin).tube([wrist, [s * hand[0], hand[1], hand[2]]], 0.07, 7).ball(s * hand[0], hand[1], hand[2], 0.1, 8);
        });
        return m;
    }
    [['rabbiA', '#2a1c12', 0.5, 1], ['rabbiB', '#d8d4cb', 0.66, 1.08], ['rabbiC', '#7a4a26', 0.44, 1], ['rabbiD', '#8d877d', 0.6, 1.12], ['rabbiE', '#15110d', 0.36, 0.96]].forEach(q => { PEOPLE[q[0]] = () => rabbi(q[1], q[2], q[3]); });
    ['danceA', 'danceB', 'danceC'].forEach(id => { PEOPLE[id] = () => dress(F[id]()); });
    // La même forme en bien plus léger, pour ceux que l'on voit de loin : les points d'une même petite case n'en font plus qu'un.
    function thin(m, cell) {
        const out = new M(), of = {}, to = [], v = m.v;
        for (let k = 0; k < v.length; k += 14) {
            const key = [0, 1, 2].map(q => Math.round(v[k + q] / cell)).concat(v[k + 9], Math.round(v[k + 6] * 50), Math.round(v[k + 7] * 50), Math.sign(Math.round(v[k + 10] * 4))).join();
            if (of[key] === undefined) { of[key] = out.n++; for (let q = 0; q < 14; q++) out.v.push(v[k + q]); } else { const o = of[key] * 14; for (let q = 3; q < 6; q++) out.v[o + q] += v[k + q]; }
            to.push(of[key]);
        }
        for (let o = 0; o < out.v.length; o += 14) { const n = V.norm([out.v[o + 3], out.v[o + 4], out.v[o + 5]]); for (let q = 0; q < 3; q++) out.v[o + 3 + q] = Number.isFinite(n[q]) ? n[q] : q === 1 ? 1 : 0; }
        const seen = {}; for (let k = 0; k < m.i.length; k += 3) { const a = to[m.i[k]], b = to[m.i[k + 1]], c = to[m.i[k + 2]], key = [a, b, c].sort().join(); if (a === b || b === c || a === c || seen[key]) continue; seen[key] = 1; out.i.push(a, b, c); }
        return out;
    }
    // Un canon à confettis : un tube rayé sur un socle, pointé vers le ciel. Sa bouche est à Q.CANNON_MOUTH.
    function cannon(m) {
        m.style(lin('#7b2f6b'), MAT.wood).lathe(0, 0, [[1.1, 0], [1.1, 0.4], [0.5, 0.7], [0, 0.7]], 18); ['#c33b32', '#e0b030', '#2f7f9e', '#e0b030', '#c33b32', '#4f8f3a'].forEach((c, k) => { const y = 0.6 + k * 0.4, r = 0.42 + k * 0.05; m.style(lin(c), MAT.fruit).lathe(0, 0, [[r, y], [r + 0.05, y + 0.4]], 18); });
        return m.style([1, 0.66, 0.22], MAT.gold).lathe(0, 0, [[0.66, 2.96], [0.8, 3.02], [0.8, 3.1], [0.66, 3.14], [0.6, 3], [0.3, 0.8], [0, 0.8]], 18);
    }
    const palm = k => root.SinaiGameScene.FORMS['palm' + k] || root.SinaiGameScene.FORMS.palm;
    // Un matin clair. Le soleil est à l'est, un peu au nord : il éclaire la porte de la tour, et traverse la mer par derrière.
    const LIGHT = { sun: V.norm([-0.74, 0.86, -0.3]), sunC: [4.9, 3.9, 2.65], zen: [0.09, 0.3, 0.78], hor: [0.62, 0.72, 0.86], gnd: [0.4, 0.32, 0.21], exp: 0.6 };
// Un ciel couvert : `gloom` de 0 (le matin clair) à 1 ; `fire` : l'orage du Sinaï, plus sombre et plus chaud que celui de la pluie.
    const RAINY = { sunC: [1.5, 1.4, 1.25], zen: [0.1, 0.15, 0.24], hor: [0.36, 0.41, 0.48], gnd: [0.22, 0.19, 0.15], exp: 0.74 }, STORMY = { sunC: [1.15, 0.86, 0.68], zen: [0.05, 0.06, 0.11], hor: [0.24, 0.2, 0.22], gnd: [0.12, 0.09, 0.075], exp: 0.95 };
    // À l'accueil, on regarde la roue d'en haut : on ne voit que le bas du ciel, le plus pâle. On lui donne un vrai bleu.
    const ABOVE = Object.assign({}, LIGHT, { zen: [0.03, 0.3, 1.25], hor: [0.36, 0.74, 1.4] });
    function light(gloom, fire, above) { if (above) return ABOVE; if (!gloom) return LIGHT; const out = { sun: LIGHT.sun }; ['sunC', 'zen', 'hor', 'gnd'].forEach(k => { out[k] = V.mix(LIGHT[k], V.mix(RAINY[k], STORMY[k], fire), gloom); }); out.exp = mix(LIGHT.exp, mix(RAINY.exp, STORMY.exp, fire), gloom); return out; }
    // `s` : { near : on voit Nissan de près, burn (0 à 1), marks : [[x, y, z, taille]], peak (0 à 1 : on est au sommet de la tour) }.
    // Les couleurs des confettis, et combien de secondes vit une gerbe.
    const PAPER = ['#e0392f', '#f2b21f', '#2f8fd9', '#a044c0', '#4cab3c', '#f07ab0'].map(lin), BURST = 6;
    function puffs(t, s) {
        const out = [], N = C.NISAN, w = (u, v) => C.toWorld(0, u, v);
        // La clarté du Séfer Torah, au sommet de la tour, la lueur sous lui, dans le vide où il flotte, et des étincelles qui montent en tournant.
        out.push([0, T.scroll, 0, 78, 1.5, 0.98, 0.42, (0.6 - 0.54 * (s.peak || 0)) + 0.03 * sin(t * 0.9), 3, 0], [0, T.scroll - 19, 0, 20, 1.5, 1.05, 0.5, 0.2 + 0.05 * sin(t * 0.7), 3, 0]);
        for (let k = 0; k < 28; k++) { const q = (t * 0.045 + k * 0.618) % 1, a = k * 2.399 + t * 0.16, r = 25 + 5 * sin(k * 1.7); out.push([cos(a) * r, T.scroll - 18 + q * 44, sin(a) * r, 0.45 + 0.25 * sin(k * 3 + t * 2), 1.9, 1.35, 0.55, 0.85 * sin(q * PI), 3, 0]); }
        if (s.near) {
            // La colonne de nuée, à l'entrée de la mer, puis l'embrun au pied des murs.
            for (let k = 0; k < 26; k++) { const h = k / 25, a = k * 2.4 + t * 0.12, p = w(400 + cos(a) * (3 + h * 5), 28 + sin(a) * (3 + h * 5)); out.push([p[0], 30 + h * 58, p[1], 6 + h * 5, 1, 1, 1, 0.75, 2, k * 0.13]); }
            for (let k = 0; k < 34; k++) { const c = k % 2 ? 1 : -1, q = (t * 0.16 + k * 0.618) % 1, p = w(344 + (k * 0.382 % 1) * 78, c * (6.9 - q * 0.9)); out.push([p[0], 0.7 + q * 1.4, p[1], 1.1 + q * 1.3, 1.2, 1.28, 1.32, 0.11 * sin(q * PI), 0, k * 0.17]); }
            { const p = w(N.fire.u, N.fire.v), b = 0.55 + s.burn; for (let k = 0; k < 5; k++) out.push([p[0] + cos(k * 2.4) * 0.8, 4.2 + 0.7 * b, p[1] + sin(k * 2.4) * 0.8, 1.5 * b + 0.25 * k % 1, 3, 2.4, 1.8, 0.95, 1, k * 0.21 + 0.05]); for (let k = 0; k < 12; k++) { const a = (t * 0.09 + k / 12) % 1; out.push([p[0] + a * 4, 5.5 + a * 26, p[1] + sin(a * 6 + k) * 0.8, 1 + a * 3.4, 0.55, 0.52, 0.5, (0.16 + 0.2 * s.burn) * (1 - a) * min(1, a * 8), 0, k * 0.19]); } }
            { const p = w(N.court.u + 4.6 - 9.2, -10.6); out.push([p[0], 5.2, p[1], 1.6, 1.2, 0.5, 0.15, 0.5, 3, 0]); }
        }
        // Un feu : ses flammes, puis sa fumée. `fires` : [[x, y, z, taille], …].
        (s.fires || []).forEach((p, n) => {
            const z = p[3]; if (z < 0.05) return;
            for (let k = 0; k < 9; k++) out.push([p[0] + cos(k * 2.4) * z * 0.75, p[1] + (0.4 + (k % 3) * 0.55 + 0.12 * sin(t * 5.3 + k * 2.1)) * z, p[2] + sin(k * 2.4) * z * 0.75, z * (1.35 - (k % 3) * 0.25), 3, 2.4, 1.8, 0.95, 1, k * 0.21 + 0.05 + n * 0.3]);
            out.push([p[0], p[1] + z, p[2], z * 3.4, 1.4, 0.7, 0.2, 0.45 + 0.05 * sin(t * 7), 3, 0]);
            if (z > 1.5) for (let k = 0; k < 14; k++) { const a = (t * 0.08 + k / 14) % 1; out.push([p[0] + a * 5, p[1] + (1.5 + a * 9) * z, p[2] + sin(a * 6 + k), z * (0.5 + a * 1.4), 0.55, 0.52, 0.5, 0.2 * (1 - a) * min(1, a * 8), 0, k * 0.19]); }
        });
        // Les bougies et les lampes : [[x, y, z, taille, éclat], …], y au pied de la flamme. La lueur vacille avec elle.
        (s.candles || []).forEach(p => { const z = p[3], seed = W.seedOf(p); if (z < 0.03) return; out.push([p[0], p[1] + z, p[2], z, 1, 1, 1, 1, 1.3, seed], [p[0], p[1] + z * 0.8, p[2], z * 2.6 * (p[4] || 1), 1.4, 0.72, 0.24, 0.34 * W.flicker(t, seed), 3, 0]); });
        // Les nuages de 'Hechvan : [[x, y, z, taille], …].
        (s.steam || []).forEach(p => out.push([p[0], p[1], p[2], p[3], 1.05, 1.05, 1.08, p[4], 0, p[5]]));
        (s.clouds || []).forEach((p, n) => { for (let k = 0; k < 11; k++) { const a = k * 2.399, r = Math.sqrt(k / 11) * p[3]; out.push([p[0] + cos(a) * r * 1.3, p[1] + sin(k * 2) * p[3] * 0.12, p[2] + sin(a) * r * 0.8, p[3] * (0.75 - 0.3 * k / 11), 0.86, 0.9, 0.97, 0.8, 2, k * 0.13 + n * 0.3]); } });
        // Les éclats de la pluie autour du personnage ; la nuée, le feu et les éclairs du Sinaï.
        if (s.rain) out.push(...W.splashes(t, s.rain.x, s.rain.z, s.rain.much));
        if (s.sinai) out.push(...W.sinai(t, s.sinai));
        if (s.blaze) out.push(...W.blaze(t, s.blaze));
        // Pourim : des confettis, qui tombent (`party`) ou qu'un canon vient de lancer (`bursts` : [{ x, y, z, age, seed, much }, …]). Ils montent d'un coup, freinent, puis redescendent en voletant.
        (s.bursts || []).forEach(b => {
            const age = b.age, slow = (1 - Math.exp(-1.7 * age)) / 1.7; if (age < 0.16) out.push([b.x, b.y + 0.6, b.z, 4.5 * (1 - age / 0.2), 2.2, 1.6, 0.6, 0.7, 3, 0]);
            for (let k = 0; k < 95 * b.much; k++) {
                const n = q => noise(k * 1.7 + b.seed * 3.1, q * 5.3 + b.seed), a = n(1) * TAU * 2 + k, wide = (1.5 + 8 * n(2)) * slow, y = b.y + (11 + 12 * n(3)) * slow - 2.3 * max(0, age - 0.35), c = PAPER[k % PAPER.length], sway = 0.5 * smooth(0.5, 1.5, age);
                if (y > 0.1) out.push([b.x + cos(a) * wide + sway * sin(t * 2.3 + k), y, b.z + sin(a) * wide + sway * cos(t * 1.9 + k * 2), 0.3, c[0], c[1], c[2], smooth(BURST, BURST - 1.2, age), 4, k * 0.137]);
            }
        });
        if (s.party) for (let k = 0; k < 130 * s.party.much; k++) { const a = k * 2.399 + sin(t + k) * 0.05, r = 2 + Math.sqrt(k / 130) * 17, q = (t * 0.16 + k * 0.618) % 1, c = PAPER[k % PAPER.length]; out.push([s.party.x + cos(a) * r + sin(t * 2 + k), (s.party.y || 0) + 21 * (1 - q), s.party.z + sin(a) * r, 0.3, c[0], c[1], c[2], 0.95, 4, k * 0.137]); }
        (s.marks || []).forEach(p => { for (let k = 0; k < 5; k++) out.push([p[0], p[1] + k * 0.6, p[2], (1 - k * 0.12) * p[3], 1.5, 0.98, 0.28, 0.34 + 0.1 * sin(t * 4 - k), 3, 0]); });
        return out;
    }

    root.YearWheelScene = { KIT: { dress, put, plate, spot, cannon, around, stand, scroll, shofar, goblet, candle, tablets, crown, sheaf, matsa, soft, house, COL, MAT }, shaders, NAMES, ATLAS, month, rimPart, gate, plaza, clouds, balcony, NISAN, MATSOT, PEOPLE, thin, BURST, palm, hamets, light, puffs, mount: W.mount, drops: W.drops, flakes: W.flakes, SIGN };
}(self));
