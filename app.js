// Dans l'application Android Ziida seulement : le navigateur intégré ne sait ni lire à voix haute,
// ni enregistrer un fichier, ni partager. Le téléphone le fait à sa place. Sur le Web, rien ne change.
(()=>{const A=window.ZiidaApp;if(!A)return;
// ---- voix ----
const enCours=new Map();let n=0;
window.SpeechSynthesisUtterance=function(t){this.text=String(t);this.rate=1;this.pitch=1;this.volume=1;this.lang="fr-FR";this.voice=null;this.onstart=this.onend=this.onerror=null};
window.__ziidaVoix=(id,quoi)=>{const u=enCours.get(String(id));if(!u)return;if(quoi!=="start")enCours.delete(String(id));const f=u["on"+quoi];if(f)f({utterance:u})};
const synth={getVoices:()=>[{name:"Voix du téléphone",lang:"fr-FR"}],
speak(u){const id=String(++n);enCours.set(id,u);A.parler(id,u.text,Number(u.rate)||1,Number(u.pitch)||1,u.volume===undefined?1:Number(u.volume))},
cancel(){enCours.clear();A.taire()},pause(){},resume(){},
get speaking(){return enCours.size>0},get pending(){return enCours.size>1},addEventListener(){}};
Object.defineProperty(window,"speechSynthesis",{configurable:true,value:synth});
// ---- fichiers : « Télécharger » les range dans Téléchargements/Ziida ----
const base64=b=>new Promise((ok,ko)=>{const l=new FileReader();l.onload=()=>ok(l.result.slice(l.result.indexOf(",")+1));l.onerror=ko;l.readAsDataURL(b)});
let file=Promise.resolve();
const garderFichier=(lien,nom)=>{const contenu=fetch(lien).then(r=>r.blob());
file=file.then(async()=>{const b=await contenu;if(!A.debut(nom,b.type||""))return;for(let i=0;i<b.size;i+=393216)if(!A.morceau(await base64(b.slice(i,i+393216))))return;A.termine()}).catch(()=>alert("Ce fichier n'a pas pu être enregistré."));return file};
const clic=HTMLAnchorElement.prototype.click;
HTMLAnchorElement.prototype.click=function(){if(this.hasAttribute("download")&&/^(blob|data):/.test(this.href))return void garderFichier(this.href,this.download||"ziida");return clic.call(this)};
document.addEventListener("click",e=>{const a=e.target.closest&&e.target.closest("a[download]");if(a&&/^(blob|data):/.test(a.href)){e.preventDefault();garderFichier(a.href,a.download||"ziida")}},true);
// ---- partage ----
Object.defineProperty(navigator,"share",{configurable:true,value:async d=>A.partager([d.title,d.text,d.url].filter(Boolean).join("\n"))});
})();
