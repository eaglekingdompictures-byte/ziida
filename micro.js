// Saisie vocale : courbe animée, texte qui s'écrit pendant qu'on parle, ponctuation.
// L'application fournit transcrire(base64, ponctuer) -> Promise<texte>.
let dictee=null;
function champChange(c){c.dispatchEvent(new Event("input",{bubbles:true}))}
const b64=blob=>new Promise((ok,ko)=>{const f=new FileReader();f.onload=()=>ok(f.result.split(",")[1]);f.onerror=ko;f.readAsDataURL(blob)});
async function dicterDans(cible,btn,apres){
if(dictee){dictee.arreter();return}
let flux;try{dictee={arreter(){}};flux=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){dictee=null;alert("Autorisez le micro pour dicter.");return}
const rec=new MediaRecorder(flux),morceaux=[],avant=cible.value.trim(),icone=btn.textContent,debut=Date.now();
const boite=document.createElement("div");boite.className="onde";const toile=document.createElement("canvas");toile.width=600;toile.height=48;toile.setAttribute("aria-label","Ziida vous écoute");const info=document.createElement("small");info.textContent="🔴 Je vous écoute… touchez ⏹ pour terminer";const stop=document.createElement("button");stop.type="button";stop.textContent="⏹ Terminer";boite.append(toile,info,stop);
(cible.closest(".saisie")||cible.parentNode).insertBefore(boite,cible.closest(".saisie")?cible.closest(".saisie").firstChild:cible);
const ac=new (window.AudioContext||window.webkitAudioContext)(),an=ac.createAnalyser();an.fftSize=512;ac.createMediaStreamSource(flux).connect(an);const ondes=new Uint8Array(an.fftSize),g=toile.getContext("2d");let anim=0;
const dessine=()=>{an.getByteTimeDomainData(ondes);g.clearRect(0,0,600,48);g.lineWidth=2.5;g.strokeStyle="#e0223c";g.beginPath();for(let i=0;i<ondes.length;i++){const x=i*600/(ondes.length-1),y=24+Math.max(-22,Math.min(22,(ondes[i]-128)*.9));i?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();anim=requestAnimationFrame(dessine)};dessine();
let occupe=false,fini=false;
const mettre=t=>{cible.value=(avant+" "+t).trim();champChange(cible)};
rec.ondataavailable=e=>{if(e.data.size)morceaux.push(e.data)};
const direct=setInterval(async()=>{if(occupe||fini||!morceaux.length||Date.now()-debut>90000)return;occupe=true;try{const t=await transcrire(await b64(new Blob(morceaux,{type:rec.mimeType})),false);if(!fini&&t)mettre(t)}catch(e){}occupe=false},4000);
rec.onstop=async()=>{fini=true;clearInterval(direct);cancelAnimationFrame(anim);ac.close();flux.getTracks().forEach(t=>t.stop());info.textContent="Je mets la ponctuation…";stop.disabled=true;btn.textContent="…";
try{const t=await transcrire(await b64(new Blob(morceaux,{type:rec.mimeType})),true);mettre(t);if(apres)apres();else cible.focus()}catch(e){alert(e.message)}
boite.remove();btn.textContent=icone;dictee=null};
dictee={arreter(){if(rec.state!=="inactive")rec.stop()}};stop.onclick=()=>dictee&&dictee.arreter();rec.start(1000);btn.textContent="⏹"}
// un micro sur chaque champ de saisie, et des zones qui s'agrandissent avec le texte
function grandir(t){if(t.tagName!=="TEXTAREA")return;const max=t.closest(".saisie")?220:420;t.style.height="auto";t.style.height=Math.min(max,t.scrollHeight+2)+"px";t.style.overflowY=t.scrollHeight>max?"auto":"hidden"}
document.addEventListener("input",e=>grandir(e.target));
function micros(racine){for(const c of racine.querySelectorAll("textarea,input")){if(c.dataset.micro||c.id==="q"||c.id==="url"||c.id==="hf"||c.closest("#porte"))continue;if(c.tagName==="INPUT"&&!["","text","search"].includes(c.getAttribute("type")||""))continue;c.dataset.micro="1";const b=document.createElement("button");b.type="button";b.className="mc";b.textContent="🎤";b.title="Dicter";b.setAttribute("aria-label","Dicter dans ce champ");b.onclick=()=>dicterDans(c,b);c.after(b);grandir(c)}}
new MutationObserver(()=>micros(document.body)).observe(document.body,{childList:true,subtree:true});micros(document.body);
