// Essai d'un petit modèle dans le navigateur (WebGPU). Rien de ce qui est écrit ici ne quitte l'appareil.
const $=i=>document.getElementById(i);
let f16=false;
async function verifier(){let a=null;try{a=navigator.gpu&&await navigator.gpu.requestAdapter()}catch(e){}
const memoire=navigator.deviceMemory?"Mémoire annoncée : "+navigator.deviceMemory+" Go ou plus.\n":"";
if(!a){$("bilan").textContent=memoire+"✗ Cet appareil ou ce navigateur ne permet pas l'essai (WebGPU absent). Mettez Chrome à jour, puis revenez. S'il reste absent, l'IA restera en ligne.";return}
f16=a.features.has("shader-f16");$("bilan").textContent=memoire+"✓ Puce graphique utilisable. Vous pouvez essayer. Le premier téléchargement pèse plusieurs centaines de Mo : faites-le en Wi-Fi.";$("essayer").hidden=false}
$("essayer").onclick=async()=>{if(!confirm("Télécharger plusieurs centaines de Mo maintenant ? De préférence en Wi-Fi."))return;$("essayer").disabled=true;$("reponse").textContent="";
try{$("etat").textContent="Chargement de l'outil…";const{pipeline}=await import("https://cdn.jsdelivr.net/npm/@huggingface/transformers@3");
const ia=await pipeline("text-generation","onnx-community/Qwen2.5-0.5B-Instruct",{device:"webgpu",dtype:f16?"q4f16":"q4",progress_callback:p=>{if(p.status==="progress"&&p.total>1e6)$("etat").textContent="Téléchargement : "+Math.round(p.progress)+" % de "+Math.round(p.total/1e6)+" Mo"}});
$("etat").textContent="L'IA réfléchit sur votre appareil…";const t=Date.now();
const r=await ia([{role:"user",content:"En deux phrases simples en français, dis pourquoi le baobab est utile."}],{max_new_tokens:90,do_sample:false});
const s=(Date.now()-t)/1000,texte=r[0].generated_text.at(-1).content;
$("reponse").textContent=texte;$("etat").textContent="Réponse en "+Math.round(s)+" secondes. Faites une capture de cette page et envoyez-la à Claude."}
catch(e){$("etat").textContent="✗ L'essai a échoué sur cet appareil.\nDétail : "+String(e&&e.message||e).slice(0,200)}$("essayer").disabled=false};
verifier();
