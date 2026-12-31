// Saisie vocale : courbe animée, texte qui s'écrit pendant qu'on parle, ponctuation.
// L'application fournit transcrire(base64, ponctuer) -> Promise<texte>.
let dictee=null;
function champChange(c){c.dispatchEvent(new Event("input",{bubbles:true}))}
const b64=blob=>new Promise((ok,ko)=>{const f=new FileReader();f.onload=()=>ok(f.result.split(",")[1]);f.onerror=ko;f.readAsDataURL(blob)});
// Le texte déjà écrit n'est jamais réécrit : chaque morceau (coupé à une respiration) est transcrit une seule fois puis ajouté à la suite.
// L'application fournit aussi corriger(texte) -> Promise<texte> (orthographe, accords, ponctuation, sans reformuler).
const motsDe=t=>t.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g," ").trim().split(" ").filter(Boolean).map(m=>m.slice(0,4));
function fidele(avant,apres){const a=motsDe(avant),b=motsDe(apres);if(!a.length||!b.length)return false;
let l=new Array(b.length+1).fill(0);for(const x of a){const n=[0];for(let j=0;j<b.length;j++)n.push(x===b[j]?l[j]+1:Math.max(n[j],l[j+1]));l=n}
return l[b.length]>=.8*Math.max(a.length,b.length)}
// Tics de langage et phrases parasites (discussion seulement : jamais dans vos textes de création).
const TICS="c'est parti, et donc, bon ben";
const PARASITES=/^\W*(sous[- ]?titr(es|age)\b.*|merci d'avoir regardé.*|abonnez[- ]vous.*|.*amara\.org.*)\W*$/i;
function listeTics(){let t=null;try{t=localStorage.getItem("ztics")}catch(e){}return (t===null?TICS:t).split(",").map(x=>x.trim()).filter(Boolean)}
function sansTics(t){if(PARASITES.test(t))return "";
let r=t.replace(/(^|[\s,])(euh+|heu+|hum+)(?=$|[\s,.!?…])[,…]*/gi,"$1");
const tics=listeTics().map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,"\\$&").replace(/['’]/g,"['’]"));
if(tics.length){const re=new RegExp("(^|[.!?…]\\s+)(?:(?:"+tics.join("|")+")(?=$|[\\s,.!?…])[\\s,.!…]*)+","gi");r=r.replace(re,"$1")}
r=r.replace(/\s{2,}/g," ").trim();return r===t?t:r.replace(/(^|[.!?…]\s+)(\p{Ll})/gu,(_,a,l)=>a+l.toUpperCase())}
const enDiscussion=c=>(c.id==="q"&&!(typeof mode!=="undefined"&&mode==="atelier"))||c.id==="dem";
const vite=(p,ms)=>Promise.race([p,new Promise((_,ko)=>setTimeout(()=>ko(new Error("lent")),ms))]);
async function dicterDans(cible,btn,apres){
if(dictee){dictee.arreter();return}
let flux;try{dictee={cible,arreter(){}};flux=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}})}catch(e){dictee=null;alert("Autorisez le micro pour dicter.");return}
const icone=btn.textContent,boite=document.createElement("div");boite.className="onde";
const rond=(cls,signe,nom)=>{const x=document.createElement("button");x.type="button";x.className=cls;x.textContent=signe;x.setAttribute("aria-label",nom);x.title=nom;return x};
const non=rond("onde-non","✕","Annuler"),pause=rond("onde-pause","⏸","Pause et correction"),oui=rond("onde-oui","✓","Valider"),brut=rond("onde-brut","↺ Texte brut","Revenir au texte sans correction");
const toile=document.createElement("canvas"),temps=document.createElement("span"),info=document.createElement("small");
temps.className="onde-temps";temps.textContent="0:00";info.className="onde-info";info.setAttribute("aria-live","polite");toile.setAttribute("aria-label","Ziida vous écoute");brut.hidden=true;boite.append(toile,non,temps,pause,oui,info,brut);
if(cible.id==="q")cible.after(boite);else (btn.previousElementSibling===cible?btn:cible).after(boite);
btn.disabled=true;
const ac=new (window.AudioContext||window.webkitAudioContext)(),an=ac.createAnalyser();an.fftSize=512;ac.createMediaStreamSource(flux).connect(an);if(ac.state==="suspended")ac.resume();
const onde=new Uint8Array(an.fftSize),g=toile.getContext("2d"),barres=[];let anim=0,dernierPas=0,duree=0,dernier=Date.now();
const origine=cible.value;let base=cible.value.trim(),depuis="",avantCorrection=null;
let rec=null,morceaux=[],debutPart=0,silence=0,parle=false,enPause=false,fini=false,annule=false,file=Promise.resolve(),echec=null;
const poser=t=>{cible.value=t;champChange(cible)};
// ajoute à la suite de ce qui est à l'écran (y compris vos retouches à la main)
const ajouter=t=>{const v=cible.value.replace(/\s+$/,"");poser((v?v+" ":"")+t);depuis=(depuis+" "+t).trim()};
function traiter(blob){file=file.then(async()=>{if(annule||blob.size<1200)return;try{let t=(await transcrire(await b64(blob),false)).trim();if(PARASITES.test(t))return;if(enDiscussion(cible))t=sansTics(t);
if(t&&!annule)ajouter(t)}catch(e){echec=e;info.textContent=e.message}})}
function ouvrir(){const r=new MediaRecorder(flux),sac=[];rec=r;debutPart=Date.now();silence=0;parle=false;r.ondataavailable=e=>{if(e.data.size)sac.push(e.data)};r.stopped=new Promise(ok=>r.onstop=()=>{if(r.parle)traiter(new Blob(sac,{type:r.mimeType}));ok()});r.start(500)}
function fermer(){if(!rec)return Promise.resolve();const r=rec;rec=null;r.parle=parle;if(r.state!=="inactive")r.stop();return r.stopped}
async function corrige(delai=15000){await file;if(annule||!depuis||typeof corriger!=="function")return;
const ecran=cible.value.replace(/\s+$/,"");if(!ecran.endsWith(depuis))return; // vous avez retouché : on ne touche à rien
info.textContent="Je corrige l'orthographe et la ponctuation…";
try{const t=(await Promise.race([corriger(depuis),new Promise((_,ko)=>setTimeout(()=>ko(new Error("lent")),delai))])).trim();
if(t&&t!==depuis&&fidele(depuis,t)&&cible.value.replace(/\s+$/,"")===ecran){avantCorrection=ecran;poser(ecran.slice(0,ecran.length-depuis.length)+t);brut.hidden=false}depuis="";info.textContent=""}
catch(e){info.textContent="Correction indisponible : votre texte est gardé tel quel."}}
brut.onclick=()=>{if(avantCorrection!==null){poser(avantCorrection);avantCorrection=null;brut.hidden=true;info.textContent="Texte brut remis."}};
function dessine(){anim=requestAnimationFrame(dessine);const maintenant=Date.now(),dt=maintenant-dernier;dernier=maintenant;
an.getByteTimeDomainData(onde);let somme=0;for(const x of onde)somme+=(x-128)*(x-128);const niveau=Math.sqrt(somme/onde.length),fort=Math.min(1,niveau/30);
if(!enPause&&!fini){duree+=dt;if(niveau>4){parle=true;silence=0}else silence+=dt;
const age=maintenant-debutPart;if(rec&&((parle&&silence>800&&age>2500)||age>15000)){fermer();ouvrir()}
if(maintenant-dernierPas>70){dernierPas=maintenant;barres.push(fort);if(barres.length>200)barres.shift()}}
const l=toile.clientWidth,h=toile.clientHeight,r=window.devicePixelRatio||1;if(!l)return;if(toile.width!==Math.round(l*r)){toile.width=Math.round(l*r);toile.height=Math.round(h*r)}
g.setTransform(r,0,0,r,0,0);g.clearRect(0,0,l,h);g.lineCap="round";g.lineWidth=5;g.strokeStyle=enPause?"#8a7a55":"#F2B134";
const n=Math.floor(l/10);for(let i=0;i<n;i++){const v=barres[barres.length-n+i]||0,t=Math.max(1,v*(h-8)),x=i*10+5;g.beginPath();g.moveTo(x,(h-t)/2);g.lineTo(x,(h+t)/2);g.stroke()}
const s=Math.floor(duree/1000);temps.textContent=Math.floor(s/60)+":"+String(s%60).padStart(2,"0")}
const ranger=()=>{fini=true;cancelAnimationFrame(anim);ac.close();flux.getTracks().forEach(t=>t.stop());boite.remove();btn.textContent=icone;btn.disabled=false;dictee=null};
pause.onclick=async()=>{if(fini)return;if(!enPause){enPause=true;pause.textContent="▶";pause.title="Reprendre";pause.disabled=true;info.textContent="En pause…";await fermer();await corrige();pause.disabled=false}
else{enPause=false;pause.textContent="⏸";pause.title="Pause et correction";info.textContent="";brut.hidden=true;avantCorrection=null;ouvrir()}};
async function terminer(suite){if(fini)return;fini=true;oui.disabled=non.disabled=pause.disabled=true;const envoi=typeof suite==="function";
// Envoyer : le micro et le voyant s'arrêtent à l'instant, sans pause ni validation
if(envoi){cancelAnimationFrame(anim);boite.classList.add("envoi");info.textContent="J'envoie…"}else info.textContent="Un instant…";
const coupe=fermer().then(()=>flux.getTracks().forEach(t=>t.stop()));await coupe;
let pret=true;try{await vite(file,envoi?15000:60000)}catch(e){pret=false}
if(pret)await corrige(envoi?6000:15000);ranger();if(echec&&cible.value===origine)alert(echec.message);else if(typeof suite==="function")suite();else if(apres)apres();else cible.focus()}
dictee={cible,arreter:terminer};oui.onclick=()=>terminer();non.onclick=()=>{annule=true;fermer();poser(origine);ranger()};ouvrir();dessine()}
// toucher « Créer », « Ajouter », « Enregistrer »… pendant la dictée : le micro s'arrête, correction, puis l'action part
document.addEventListener("click",e=>{const b=e.target&&e.target.closest&&e.target.closest("button[data-envoi]");if(!b||!dictee||b.disabled)return;e.preventDefault();e.stopImmediatePropagation();dictee.arreter(()=>b.click())},true);
// un micro sur chaque champ de saisie, et des zones qui s'agrandissent avec le texte
function grandir(t){if(t.tagName!=="TEXTAREA")return;const max=t.closest(".saisie")?220:420;t.style.height="auto";t.style.height=Math.min(max,t.scrollHeight+2)+"px";t.style.overflowY=t.scrollHeight>max?"auto":"hidden"}
document.addEventListener("input",e=>grandir(e.target));
// micro seulement là où l'on écrit un prompt : zones de texte et champs marqués data-dictee
function micros(racine){for(const c of racine.querySelectorAll("textarea,input[data-dictee]")){if(c.dataset.micro||c.id==="q"||c.id==="url"||c.id==="hf"||c.closest("#porte"))continue;c.dataset.micro="1";const b=document.createElement("button");b.type="button";b.className="mc";b.textContent="🎤";b.title="Dicter";b.setAttribute("aria-label","Dicter dans ce champ");b.onclick=()=>dicterDans(c,b);c.after(b);grandir(c)}}
new MutationObserver(()=>micros(document.body)).observe(document.body,{childList:true,subtree:true});micros(document.body);
