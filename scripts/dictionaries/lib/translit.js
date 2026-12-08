// Transcription automatique des mots hébreux du dictionnaire (voir scripts/dictionaries/README.md).
// Transcription simplifiée du dictionnaire hébreu : ch = ש, kh = כ, ḥ = ח, ʿ = ע ; sans distinction des consonnes doublées.
const CONS={'א':'','ב':'v','ג':'g','ד':'d','ה':'h','ו':'v','ז':'z','ח':'ḥ','ט':'t','י':'y','כ':'kh','ך':'kh','ל':'l','מ':'m','ם':'m','נ':'n','ן':'n','ס':'s','ע':'ʿ','פ':'f','ף':'f','צ':'ts','ץ':'ts','ק':'q','ר':'r','ש':'ch','ת':'t'};
const HARD={'ב':'b','כ':'k','פ':'p','ך':'k'};
const V={'ִ':'i','ֵ':'é','ֶ':'e','ַ':'a','ָ':'a','ֹ':'o','ֺ':'o','ֻ':'ou','ֲ':'a','ֱ':'e','ֳ':'o','ׇ':'o'};
function letters(w){const out=[];for(const ch of w){if(/[א-ת]/.test(ch))out.push({c:ch,v:'',shva:false,dag:false,sin:false,shin:false});else if(out.length){const l=out[out.length-1];if(ch==='ְ')l.shva=true;else if(ch==='ּ')l.dag=true;else if(ch==='ׁ')l.shin=true;else if(ch==='ׂ')l.sin=true;else if(V[ch]!==undefined&&ch!=='ֺ'||ch==='ֺ')l.v=ch;}}return out;}
function translit(word){
  const L=letters(word.replace(/־/g,' ').replace(/[֑-֯]/g,''));
  let s='';
  for(let i=0;i<L.length;i++){
    const l=L[i],next=L[i+1],prev=L[i-1];
    const last=i===L.length-1;
    if(l.c==='ו'&&!l.v&&!l.shva&&(l.dag)&&prev&&true){ s+='ou'; continue; }       // shuruq
    if(l.c==='ו'&&l.v==='ֹ'&&false){}
    if(l.c==='ו'&&!l.v&&!l.shva&&!l.dag&&prev&&prev.v==='ֹ'){ continue; }
    let cons=CONS[l.c];
    if(l.c==='ש')cons=l.sin?'s':'ch';
    if(l.dag&&HARD[l.c])cons=HARD[l.c];
    if(l.c==='ה'){ // h final muet (mater) si pas de mappiq
      if(last&&!l.dag&&!l.v)cons=''; else if(last&&!l.dag&&l.v)cons='h';
    }
    if(l.c==='א')cons='';
    // matres lectionis : yod/vav sans voyelle après voyelle compatible
    if(l.c==='י'&&!l.v&&!l.shva&&prev&&['ִ','ֵ','ֶ'].includes(prev.v)){ if(prev.v==='ִ'||prev.v==='ֵ'||prev.v==='ֶ'){ if(!(last===false&&false)) cons=''; } }
    if(l.c==='ו'&&!l.v&&!l.shva&&!l.dag&&prev&&prev.v==='ֹ')cons='';
    let v=l.v?V[l.v]:'';
    if(l.v==='ֻ')v='ou';
    if(l.shva&&!l.v){ v=(i===0)?'e':''; }
    if(l.c==='ו'&&l.v==='ֹ'){ s+='o'; continue; }
    // patah furtif : ח ע ה final avec patah après voyelle longue → a avant la consonne ; ignoré (cas rare)
    if(last&&l.v==='\u05B7'&&'חע'.includes(l.c)&&prev&&prev.c!=='י'&&!l.shva){ s+='a'+cons; continue; }
    s+=cons+v;
    // yod mater après holam? (non)
  }
  return s;
}
module.exports={translit};
