// Saisie vocale : courbe animée, texte qui s'écrit pendant qu'on parle, ponctuation.
// L'application fournit transcrire(base64, ponctuer) -> Promise<texte>.
let dictee=null;
function champChange(c){c.dispatchEvent(new Event("input",{bubbles:true}))}
const b64=blob=>new Promise((ok,ko)=>{const f=new FileReader();f.onload=()=>ok(f.result.split(",")[1]);f.onerror=ko;f.readAsDataURL(blob)});
async function dicterDans(cible,btn,apres){
if(dictee){dictee.arreter();return}
let flux;try{dictee={arreter(){}};flux=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){dictee=null;alert("Autorisez le micro pour dicter.");return}
const rec=new MediaRecorder(flux),morceaux=[],avant=cible.value.trim(),icone=btn.textContent,debut=Date.now();
const boite=document.createElement("div");boite.className="onde";
const rond=(cls,signe,nom)=>{const x=document.createElement("button");x.type="button";x.className=cls;x.textContent=signe;x.setAttribute("aria-label",nom);x.title=nom;return x};
const non=rond("onde-non","✕","Annuler"),oui=rond("onde-oui","✓","Valider"),toile=document.createElement("canvas"),temps=document.createElement("span"),info=document.createElement("small");
temps.className="onde-temps";temps.textContent="0:00";info.className="onde-info";info.setAttribute("aria-live","polite");toile.setAttribute("aria-label","Ziida vous écoute");boite.append(non,toile,temps,oui,info);
if(cible.id==="q")cible.after(boite);else (btn.previousElementSibling===cible?btn:cible).after(boite);
btn.disabled=true;
const ac=new (window.AudioContext||window.webkitAudioContext)(),an=ac.createAnalyser();an.fftSize=512;ac.createMediaStreamSource(flux).connect(an);if(ac.state==="suspended")ac.resume();
const freq=new Uint8Array(an.fftSize),g=toile.getContext("2d"),N=32,niveaux=new Array(N).fill(0),calme=matchMedia("(prefers-reduced-motion: reduce)").matches;let anim=0;
const dessine=()=>{anim=requestAnimationFrame(dessine);const l=toile.clientWidth,h=toile.clientHeight,r=window.devicePixelRatio||1;if(!l)return;if(toile.width!==Math.round(l*r)){toile.width=Math.round(l*r);toile.height=Math.round(h*r)}
an.getByteTimeDomainData(freq);let somme=0;for(const x of freq)somme+=(x-128)*(x-128);const fort=Math.min(1,Math.sqrt(somme/freq.length)/28),t0=calme?0:(Date.now()-debut)/1000;g.setTransform(r,0,0,r,0,0);g.clearRect(0,0,l,h);g.lineCap="round";g.lineWidth=3;g.strokeStyle="#e8ecf6";
for(let i=0;i<N;i++){const enveloppe=.35+.65*Math.sin(Math.PI*(i+.5)/N),variation=.45+.55*Math.abs(Math.sin(i*2.3+t0*7)),but=(.08+.92*fort)*enveloppe*variation;niveaux[i]+=(but-niveaux[i])*(calme?.08:.3);const t=Math.max(2,niveaux[i]*(h-4)),x=(i+.5)*l/N;g.beginPath();g.moveTo(x,(h-t)/2);g.lineTo(x,(h+t)/2);g.stroke()}
const s=Math.floor((Date.now()-debut)/1000);temps.textContent=Math.floor(s/60)+":"+String(s%60).padStart(2,"0")};dessine();
let occupe=false,fini=false,annule=false;
const mettre=t=>{cible.value=(avant+" "+t).trim();champChange(cible)};
rec.ondataavailable=e=>{if(e.data.size)morceaux.push(e.data)};
const direct=setInterval(async()=>{if(occupe||fini||!morceaux.length||Date.now()-debut>90000)return;occupe=true;try{const t=await transcrire(await b64(new Blob(morceaux,{type:rec.mimeType})),false);if(!fini&&t)mettre(t)}catch(e){}occupe=false},4000);
const ranger=()=>{boite.remove();btn.textContent=icone;btn.disabled=false;dictee=null};
rec.onstop=async()=>{fini=true;clearInterval(direct);cancelAnimationFrame(anim);ac.close();flux.getTracks().forEach(t=>t.stop());
if(annule){cible.value=avant;champChange(cible);ranger();return}
info.textContent="Je mets la ponctuation…";oui.disabled=non.disabled=true;
try{const t=await transcrire(await b64(new Blob(morceaux,{type:rec.mimeType})),true);mettre(t);if(apres)apres();else cible.focus()}catch(e){alert(e.message)}
ranger()};
dictee={arreter(){if(rec.state!=="inactive")rec.stop()}};oui.onclick=()=>dictee&&dictee.arreter();non.onclick=()=>{annule=true;dictee&&dictee.arreter()};rec.start(1000)}
// un micro sur chaque champ de saisie, et des zones qui s'agrandissent avec le texte
function grandir(t){if(t.tagName!=="TEXTAREA")return;const max=t.closest(".saisie")?220:420;t.style.height="auto";t.style.height=Math.min(max,t.scrollHeight+2)+"px";t.style.overflowY=t.scrollHeight>max?"auto":"hidden"}
document.addEventListener("input",e=>grandir(e.target));
// micro seulement là où l'on écrit un prompt : zones de texte et champs marqués data-dictee
function micros(racine){for(const c of racine.querySelectorAll("textarea,input[data-dictee]")){if(c.dataset.micro||c.id==="q"||c.id==="url"||c.id==="hf"||c.closest("#porte"))continue;c.dataset.micro="1";const b=document.createElement("button");b.type="button";b.className="mc";b.textContent="🎤";b.title="Dicter";b.setAttribute("aria-label","Dicter dans ce champ");b.onclick=()=>dicterDans(c,b);c.after(b);grandir(c)}}
new MutationObserver(()=>micros(document.body)).observe(document.body,{childList:true,subtree:true});micros(document.body);
