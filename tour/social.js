// Réseaux : Facebook et Instagram. Les textes du public sont affichés tels quels, jamais interprétés.
async function social(corps){const d=await lien("/admin/social",corps,"soEtat");if(!d)return null;
if(d.choix){const z=$("soChoix");z.textContent="Choisissez votre Page : ";for(const p of d.choix){const b=el("button",null,p.nom);b.type="button";b.onclick=()=>social({...corps,page:p.id});z.appendChild(b)}return d}
$("soChoix").textContent="";if(corps.action==="relier")$("soJeton").value="";
$("soEtat").textContent=(d.relie?"Reliée : "+d.page+(d.instagram?" + Instagram":" (Instagram professionnel non trouvé)"):d.appli?"Pas encore reliée.":"Secrets META_APP_ID et META_APP_SECRET absents dans Cloudflare.")+(d.erreur?"\n⚠️ "+d.erreur:"")+(d.bilan&&d.bilan.relie!==false?"\nVérifié : "+(d.bilan.envoyes||0)+" envoyée(s), "+(d.bilan.ajoutes||0)+" à valider.":"");
$("soEtat").style.whiteSpace="pre-line";$("soRelier").hidden=d.relie;
$("soActif").checked=d.actif;$("soAuto").checked=d.auto;if(document.activeElement!==$("soInfos"))$("soInfos").value=d.infos||"";
attenteSocial(d.attente);const j=$("soJournal");j.textContent=d.journal.length?"":"Rien pour l'instant.";for(const x of d.journal)j.appendChild(el("div","ligne",(x.auto?"Seule · ":"Validée · ")+x.reseau+" · "+x.auteur+" : « "+x.texte.slice(0,80)+" » → "+x.reponse));return d}
function attenteSocial(l){const z=$("soAttente"),saisies={};for(const t of z.querySelectorAll("textarea"))if(t.value!==t.defaultValue)saisies[t.dataset.id]=t.value;z.textContent=l.length?"":"Rien à valider.";
for(const x of l){const c=el("div","carte");c.appendChild(el("b",null,x.reseau+" · "+x.type+" de "+(x.auteur||"quelqu'un")+(x.masque?" · masqué":"")));c.appendChild(el("p",null,x.texte));
if(x.raison)c.appendChild(el("p","bientot",(x.insulte?"Indésirable : ":"")+x.raison));if(/^https:/.test(x.lien||"")){const a=el("a",null,"Voir la publication");a.href=x.lien;a.target="_blank";a.rel="noopener noreferrer";c.appendChild(a)}
const t=el("textarea");t.rows=3;t.defaultValue=x.reponse||"";t.value=saisies[x.id]!==undefined?saisies[x.id]:x.reponse||"";t.dataset.id=x.id;t.setAttribute("aria-label","Réponse préparée");c.appendChild(t);
const p=el("p");const bt=(n,f,cls)=>{const b=el("button",cls,n);b.type="button";b.onclick=f;p.append(b," ");return b};
bt("Envoyer",()=>social({action:"envoyer",id:x.id,reponse:t.value}),"r").dataset.envoi="1";bt("Ignorer",()=>social({action:"ignorer",id:x.id}));
if(x.type==="commentaire")bt(x.masque?"Réafficher":"Masquer",()=>social({action:x.masque?"reafficher":"masquer",id:x.id}));c.appendChild(p);z.appendChild(c)}}
function viderSocial(){$("soAttente").textContent=$("soJournal").textContent=$("soEtat").textContent=$("soChoix").textContent="";$("soJeton").value=$("soInfos").value=""}
$("soOk").onclick=()=>{if($("soJeton").value.trim())social({action:"relier",jeton:$("soJeton").value.trim()})};
$("soVoir").onclick=()=>{$("soEtat").textContent="Vérification…";social({action:"verifier"})};
$("soOter").onclick=()=>{if(confirm("Délier la Page Facebook ?"))social({action:"retirer"})};
$("soReg").onclick=()=>social({action:"reglages",actif:$("soActif").checked,auto:$("soAuto").checked,infos:$("soInfos").value}).then(d=>{if(d)alert("Enregistré.")});
