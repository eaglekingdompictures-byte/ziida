// Conversation vocale : écoute, réflexion, réponse, autour de l'orbe.
function conversationVocale(){
if(document.querySelector("dialog.vocal"))return;
if(occupe){alert("Ziida termine sa réponse. Réessayez dans un instant.");return}
const d=el("dialog","vocal"),cv=el("canvas"),info=el("p"),x=el("button","fermer","✕");
cv.setAttribute("role","button");cv.setAttribute("aria-label","Globe Ziida : toucher pour envoyer, couper la réponse ou reprendre");cv.tabIndex=0;x.setAttribute("aria-label","Quitter la conversation");info.setAttribute("aria-live","polite");
d.append(x,cv,info);document.body.appendChild(d);d.showModal();
const orb=createZiidaOrb(cv);
let etat="idle",ferme=false,flux=null,ac=null,an=null,onde=null,rec=null,minuterie=0,veille=null;
let parole=0,silence=0,debut=0,plancher=2,tour=0,dites=0,enFile=0,complet=false,calme=0,garder=[];
const passer=(e,texte)=>{etat=e;orb.setState(e);if(texte!==undefined)info.textContent=texte};
// ouvre la voix de lecture pendant que le doigt est encore sur le bouton (exigé par le téléphone)
if(synth){synth.cancel();synth.speak(new SpeechSynthesisUtterance(" "))}
arreterVoix();vocalActif=false;
function jeterEnregistrement(){const r=rec;rec=null;if(r){r.jete=true;if(r.state!=="inactive")r.stop()}}
function enregistrer(){jeterEnregistrement();const r=new MediaRecorder(flux),sac=[];rec=r;parole=0;silence=0;debut=Date.now();
r.ondataavailable=e=>{if(e.data.size)sac.push(e.data)};r.onstop=()=>{if(!r.jete&&!ferme)traiter(new Blob(sac,{type:r.mimeType}))};r.start(250)}
function ecouter(texte){if(ferme||!flux)return;tour++;if(synth)synth.cancel();garder=[];enregistrer();passer("listening",texte===undefined?"Je vous écoute…":texte)}
function repos(texte){tour++;jeterEnregistrement();if(synth)synth.cancel();passer("idle",texte)}
function envoyerParole(){const r=rec;if(!r)return;rec=null;passer("thinking","…");if(r.state!=="inactive")r.stop()}
function mesurer(){
if(etat==="listening"&&rec){an.getByteTimeDomainData(onde);let s=0;for(const v of onde)s+=(v-128)*(v-128);const n=Math.sqrt(s/onde.length);
orb.setLevel(Math.min(1,n/30));
const fort=n>Math.max(4,plancher*2.5);
if(fort){parole+=50;silence=0}else{silence+=50;plancher=plancher*.97+Math.min(n,10)*.03}
if(parole>=300&&silence>=1200)envoyerParole();
else if(Date.now()-debut>60000){if(parole>=300)envoyerParole();else repos("Je me repose. Touchez le globe pour reprendre.")}
else if(parole<300&&silence>9000)enregistrer()}
// filet de sécurité : certains téléphones n'annoncent pas la fin de la lecture
if(etat==="speaking"&&synth&&!synth.speaking&&!synth.pending){calme+=50;if(calme>1500){enFile=0;suite()}}else calme=0}
function suite(){if(ferme||enFile>0)return;if(complet)setTimeout(()=>{if(!ferme&&etat==="speaking")ecouter()},350);else if(etat==="speaking")passer("thinking")}
function lire(morceaux){const k=tour;if(!synth)return;for(const m of morceaux){const u=new SpeechSynthesisUtterance(m),v=voixFr()[0];if(v)u.voice=v;u.lang="fr-FR";u.rate=+garde("zr")||1;u.pitch=+garde("zp")||1;u.volume=volume();
enFile++;garder.push(u);u.onstart=()=>{if(k===tour&&etat!=="speaking")passer("speaking","Touchez le globe pour m'interrompre.")};u.onend=u.onerror=()=>{if(k===tour){enFile--;suite()}};synth.speak(u)}
if(morceaux.length&&etat!=="speaking")passer("speaking","Touchez le globe pour m'interrompre.")}
async function traiter(blob){const k=tour;
try{const texte=sansTics((await transcrire(await b64(blob),true)).trim());if(ferme||k!==tour)return;
if(!texte)return ecouter("Je n'ai pas compris. Répétez, s'il vous plaît.");
passer("thinking","« "+texte+" »");dites=0;enFile=0;complet=false;
window.surDirect=t=>{if(ferme||k!==tour)return;const fin=t.match(/^[\s\S]*[.!?…:\n](?=\s)/);if(!fin)return;const l=decouper(fin[0]);if(l.length>dites){lire(l.slice(dites));dites=l.length}};
// si la réponse précédente s'écrit encore, on attend qu'elle soit finie
while(occupe){await new Promise(o=>setTimeout(o,200));if(ferme||k!==tour)return}
const brouillon=$("q").value;$("q").value=texte;
try{await envoyer()}finally{window.surDirect=null;$("q").value=brouillon;garde("zbrouillon",brouillon)}
if(ferme||k!==tour)return;
const c=courant(),m=c&&c.msgs[c.msgs.length-1];
if(!m||m.r!=="assistant")return repos("La réponse n'est pas arrivée. Touchez le globe pour reprendre.");
complet=true;
if(!synth)return repos("La lecture vocale n'est pas disponible sur cet appareil. La réponse est écrite dans la discussion.");
if(m.img||m.data)lire(["Votre image est prête. Elle est dans la discussion."]);else{const l=decouper(m.t);lire(l.slice(dites));dites=l.length}
suite();if(enFile<=0&&etat!=="speaking")ecouter()}
catch(e){if(!ferme&&k===tour)repos(e.message+" Touchez le globe pour reprendre.")}}
function toucher(){if(etat==="listening"){if(parole>=300)envoyerParole()}else if(etat==="speaking")ecouter();else if(etat==="idle"){if(ac&&ac.state==="suspended")ac.resume();ecouter()}}
const cache=()=>{if(document.hidden&&etat!=="idle")repos("En pause. Touchez le globe pour reprendre.")};
function finir(){if(ferme)return;ferme=true;clearInterval(minuterie);jeterEnregistrement();if(synth)synth.cancel();window.surDirect=null;document.removeEventListener("visibilitychange",cache);
if(flux)flux.getTracks().forEach(t=>t.stop());if(ac)ac.close();if(veille)veille.release().catch(()=>{});orb.destroy();d.remove()}
cv.onclick=toucher;cv.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();toucher()}};x.onclick=finir;d.addEventListener("close",finir);document.addEventListener("visibilitychange",cache);
(async()=>{try{if(!url||!code)return passer("idle","Branchez d'abord le cerveau : ⚙ Réglages.");
const f=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
if(ferme){f.getTracks().forEach(t=>t.stop());return}flux=f;
ac=new (window.AudioContext||window.webkitAudioContext)();an=ac.createAnalyser();an.fftSize=512;ac.createMediaStreamSource(flux).connect(an);onde=new Uint8Array(an.fftSize);if(ac.state==="suspended")ac.resume();
try{veille=await navigator.wakeLock.request("screen")}catch(e){}
minuterie=setInterval(mesurer,50);ecouter()}catch(e){passer("idle","Autorisez le micro, puis rouvrez la conversation.")}})()}
