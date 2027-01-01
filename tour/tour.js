const $=i=>document.getElementById(i);
let conso=null,url="",jeton="",etat={},minuterie,journal=[],range=true;
try{url=localStorage.getItem("tu")||""}catch(e){}
$("url").value=url;
const transcrire=async(audio,ponctuer)=>(await appel("/admin/transcrire",{audio,ponctuer})).texte;
const corriger=async texte=>(await appel("/admin/corriger",{texte})).texte;
function el(t,c,x){const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e}
async function appel(chemin,corps){const h={"Content-Type":"application/json"};if(jeton)h["X-Jeton"]=jeton;let r;try{r=await fetch(url+chemin,{method:"POST",headers:h,body:JSON.stringify(corps),referrerPolicy:"no-referrer"})}catch(e){throw new Error("Cerveau injoignable (a-t-il été mis à jour ?).")}
const d=await r.json().catch(()=>({}));if(!r.ok||d.erreur){if(jeton&&r.status===401)sortir();throw new Error(d.erreur||"Erreur "+r.status)}return d}
// une seule rubrique affichée à la fois
function ouvrir(p){if(p==="liens")etatLiens();if(p==="reseaux")social({});for(const s of document.querySelectorAll("[data-page]"))s.hidden=s.dataset.page!==p;for(const b of document.querySelectorAll("[data-p]")){if(b.dataset.p===p){b.setAttribute("aria-current","page");$("titre").textContent=b.textContent}else b.removeAttribute("aria-current")}scrollTo(0,0)}
for(const b of document.querySelectorAll("[data-p]"))b.onclick=()=>ouvrir(b.dataset.p);
function accueil(){const z=$("tuiles");z.textContent="";const tuile=(p,nom,valeur,note)=>{const b=el("button");b.append(el("span",null,nom),el("b",null,valeur),el("small",null,note));b.onclick=()=>ouvrir(p);z.appendChild(b)};
const t=etat.taches||[],ici=new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,16),proche=t.find(x=>x.q&&x.q>=ici),rates=journal.filter(x=>/mauvais|bloqu/i.test(x.texte)&&Date.now()-new Date(x.date)<864e5).length;
tuile("secu","État de Ziida",etat.stop?"Arrêtée":"En marche",etat.stop?"Touchez pour la relancer":"Arrêt d'urgence disponible");
tuile("secu","Alertes (24 h)",String(rates),rates?"Vérifiez le journal":"Aucune tentative ratée");
tuile("nadege","Tâches",String(t.length),proche?"Prochaine : "+quand(proche.q)+" · "+proche.t:"Aucune échéance à venir");
tuile("carnet","Idées notées",String((etat.idees||[]).length),"Carnet d'amélioration");
tuile("regles","Mes consignes",etat.principes||etat.consignes?"Définies":"À écrire",etat.romance?"Mode Romance activé":"Mode Romance désactivé");
if(conso&&!conso.absent)tuile("secu","Quota gratuit du jour",(conso.epuise?100:Math.min(99,Math.round(conso.utilise/conso.plafond*100)))+" %",conso.epuise?"Épuisé : revient à minuit (Ouagadougou)":"Utilisé (estimation)");
const r=$("recents");r.textContent=journal.length?"":"Aucun événement.";for(const x of journal.slice(-4).reverse())r.appendChild(el("div","ligne",quand(x.date)+" · "+x.texte));
$("pastille").textContent=etat.stop?"● Ziida arrêtée":"● Ziida en marche";$("pastille").className="pastille"+(etat.stop?" arret":"")}
function sortir(){if(typeof viderSocial==="function")viderSocial();if(window.viderAuto)viderAuto();conso=null;journal=[];jeton="";etat={};$("tuiles").textContent=$("recents").textContent="";$("dedans").hidden=true;$("porte").hidden=false;$("securite").textContent=$("taches").textContent=$("idees").textContent=$("rep").textContent="";for(const i of ["charte","principes","consignes","dem","idee","tache","evTitre","evQuand","mA","mObjet","mTexte"])$(i).value="";for(const i of ["reEtat","tgEtat","gEtat","gRetour","gListe"])$(i).textContent="";$("tgLien").hidden=$("gLien").hidden=true}
function inactif(){clearTimeout(minuterie);minuterie=setTimeout(()=>{if(jeton)sortir()},600000)}
document.addEventListener("click",inactif);document.addEventListener("keydown",inactif);
$("sortir").onclick=sortir;
$("entrer").onclick=async()=>{let u=$("url").value.trim().replace(/\/+$/,"");if(!/^https?:/.test(u))u="https://"+u;if(!/^https:\/\/[^/]+\.workers\.dev$/.test(u)){$("etat").textContent="Adresse en .workers.dev attendue.";return}url=u;$("etat").textContent="Vérification…";
try{const d=await appel("/admin/entrer",{admin:$("admin").value.trim(),totp:$("totp").value.trim()});jeton=d.jeton;try{localStorage.setItem("tu",url)}catch(e){}$("admin").value=$("totp").value="";$("etat").textContent="";const l=await appel("/admin/lire",{});etat=l.etat||{};$("porte").hidden=true;$("dedans").hidden=false;ouvrir("accueil");voir(l);inactif();appel("/admin/quota",{}).then(q=>{conso=q;accueil()}).catch(()=>{})}catch(e){$("etat").textContent=e.message}};
$("cle").onclick=()=>{const a="ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";$("clef").textContent=[...crypto.getRandomValues(new Uint8Array(32))].map(b=>a[b%32]).join("")};
const quand=t=>t?new Date(t).toLocaleString("fr-FR",{dateStyle:"medium",timeStyle:"short"}):"sans date";
async function sauver(){try{await appel("/admin/ecrire",{etat});return true}catch(e){alert(e.message);return false}}
function liste(id,cle,titre){const z=$(id);z.textContent="";(etat[cle]||[]).forEach((x,i)=>{const d=el("div","ligne");d.appendChild(el("span",null,titre(x)));const b=el("button",null,"✕");b.onclick=()=>{etat[cle].splice(i,1);sauver();voir()};d.appendChild(b);z.appendChild(d)})}
let charteDefaut="";
function voir(l){if(l&&l.charteDefaut)charteDefaut=l.charteDefaut;$("charte").value=etat.charte||charteDefaut;$("principes").value=etat.principes||"";$("consignes").value=etat.consignes||"";$("romance").checked=!!etat.romance;$("stop").textContent=etat.stop?"▶ Relancer Ziida":"⛔ Arrêter Ziida";liste("taches","taches",x=>quand(x.q)+" · "+x.t);liste("idees","idees",x=>x);
if(l){journal=l.securite||[];range=!!l.rangement;const z=$("securite");z.textContent="";if(!l.rangement)z.textContent="Rangement DONNEES absent : réglages et journal non conservés.";for(const x of (l.securite||[]).slice(-15).reverse())z.appendChild(el("div","ligne",quand(x.date)+" · "+x.texte))}
accueil()}
$("stop").onclick=async()=>{if(!etat.stop&&!confirm("Arrêter Ziida sur tous les appareils ?"))return;etat.stop=!etat.stop;if(!(await sauver()))etat.stop=!etat.stop;voir()};
$("enreg").onclick=async()=>{const ch=$("charte").value.trim();Object.assign(etat,{charte:ch===charteDefaut?"":ch,principes:$("principes").value.trim(),consignes:$("consignes").value.trim(),romance:$("romance").checked});if(await sauver())alert("Enregistré.")};
$("ajout").onclick=()=>{if(!$("tache").value.trim())return;(etat.taches=etat.taches||[]).push({t:$("tache").value.trim(),q:$("quand").value});etat.taches.sort((a,b)=>(a.q||"9").localeCompare(b.q||"9"));sauver();$("tache").value="";voir()};
$("ics").onclick=()=>{const d=s=>s.replace(/[-:]/g,"")+"00";const ev=(etat.taches||[]).filter(x=>x.q).map((x,i)=>["BEGIN:VEVENT","UID:ziida-"+i+"-"+d(x.q),"DTSTAMP:"+new Date().toISOString().replace(/[-:]|\.\d+/g,""),"DTSTART:"+d(x.q),"SUMMARY:"+x.t.replace(/[,;\\]/g," "),"BEGIN:VALARM","TRIGGER:-PT30M","ACTION:DISPLAY","DESCRIPTION:Rappel","END:VALARM","END:VEVENT"].join("\r\n"));if(!ev.length)return alert("Aucune tâche avec une date.");const a=el("a");a.href=URL.createObjectURL(new Blob([["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Ziida//FR",...ev,"END:VCALENDAR"].join("\r\n")],{type:"text/calendar"}));a.download="nadege.ics";document.body.appendChild(a);a.click();a.remove()};
async function nadege(q,web){if(!q)return;$("rep").textContent="Nadège réfléchit…";const t=(etat.taches||[]).map(x=>quand(x.q)+" : "+x.t).join("\n")||"aucune";try{const d=await appel("/admin/chat",{messages:[{role:"user",content:"Nous sommes le "+new Date().toLocaleString("fr-FR")+". Mes tâches :\n"+t.slice(0,5000)},{role:"assistant",content:"Compris."},{role:"user",content:q}],web});$("rep").style.whiteSpace="pre-wrap";$("rep").textContent=d.texte}catch(e){$("rep").textContent=e.message}}
$("nad").onclick=()=>{const va=()=>nadege($("dem").value.trim(),false);if(typeof dictee!=="undefined"&&dictee&&dictee.cible===$("dem"))dictee.arreter(va);else va()};$("point").onclick=()=>nadege("Fais le point du jour : urgences, programme et conseils.",false);
$("fin").onclick=()=>nadege("Recherche sur internet des financements ouverts (subventions, prêts) au Burkina Faso pour : "+($("dem").value.trim()||"une entreprise culturelle et numérique")+". Donne les dates limites et les liens.",true);
$("noter").onclick=()=>{if(!$("idee").value.trim())return;(etat.idees=etat.idees||[]).push($("idee").value.trim());sauver();$("idee").value="";voir()};

// rappels : la tour ouverte prévient quand une tâche arrive à échéance
const rappeles=new Set();
setInterval(()=>{if(!jeton)return;const n=Date.now();for(const x of etat.taches||[]){if(!x.q)continue;const d=new Date(x.q).getTime(),k=x.t+x.q;if(d<=n&&n-d<36e5&&!rappeles.has(k)){rappeles.add(k);try{if(window.Notification&&Notification.permission==="granted")new Notification("Nadège : rappel",{body:x.t})}catch(e){}alert("Nadège vous rappelle : "+x.t)}}},30000);
document.addEventListener("click",e=>{if(e.target&&e.target.id==="ajout"&&window.Notification&&Notification.permission==="default")Notification.requestPermission()});

// connecteurs : Telegram et Google
async function lien(chemin,corps,zone){try{return await appel(chemin,corps)}catch(e){$(zone).textContent=e.message==="Demande inconnue."?"Mettez d'abord le cerveau à jour dans Cloudflare.":e.message;return null}}
function montrerTg(d){if(!d)return;$("tgEtat").textContent=d.manque?"Secret TELEGRAM_TOKEN absent dans Cloudflare.":d.relie?"Relié à @"+d.robot+". Seul votre compte reçoit des réponses.":"Robot @"+d.robot+" prêt, pas encore relié."}
function montrerG(d){if(!d)return;$("gEtat").textContent=d.manque?"Secrets GOOGLE_ID et GOOGLE_SECRET absents dans Cloudflare.":d.relie?"Relié.":"Pas encore relié.";$("gRetour").textContent=d.relie?"":"Adresse de retour à donner à Google : "+d.retour}
async function etatLiens(){$("tgEtat").textContent=$("gEtat").textContent="Vérification…";montrerTg(await lien("/admin/telegram",{},"tgEtat"));montrerG(await lien("/admin/google",{},"gEtat"))}
$("tgRelier").onclick=async()=>{const d=await lien("/admin/telegram",{action:"relier"},"tgEtat");if(!d)return;if(!d.adresse)return montrerTg(d);$("tgLien").href=d.adresse;$("tgLien").hidden=false;$("tgEtat").textContent="Touchez le lien ci-dessous, puis « Démarrer » dans Telegram. Ne partagez pas ce lien."};
$("tgOter").onclick=async()=>{if(!confirm("Délier Telegram ?"))return;$("tgLien").hidden=true;montrerTg(await lien("/admin/telegram",{action:"retirer"},"tgEtat"));etatLiens()};
$("gRelier").onclick=async()=>{const d=await lien("/admin/google",{action:"lien"},"gEtat");if(!d)return;if(!d.adresse)return montrerG(d);$("gLien").href=d.adresse;$("gLien").hidden=false;$("gEtat").textContent="Touchez le lien ci-dessous (valable 10 minutes)."};
$("gOter").onclick=async()=>{if(!confirm("Délier Google ?"))return;$("gLien").hidden=true;$("gListe").textContent="";montrerG(await lien("/admin/google",{action:"retirer"},"gEtat"))};
function lignes(l,vide,ligne){const z=$("gListe");z.textContent=l.length?"":vide;for(const x of l){const d=el("div","ligne");ligne(d,x);z.appendChild(d)}}
async function voirG(action,cle,vide,ligne){$("gListe").textContent="Lecture…";const d=await lien("/admin/google",{action},"gListe");if(!d)return;if(!d[cle]){$("gListe").textContent="Google n'est pas encore réglé.";return}lignes(d[cle],vide,ligne)}
$("gAgenda").onclick=()=>voirG("agenda","agenda","Rien pour les 7 prochains jours.",(d,x)=>d.appendChild(el("span",null,(x.debut.length===10?x.debut:quand(x.debut))+" · "+x.titre)));
$("gMails").onclick=()=>voirG("mails","mails","Boîte vide.",(d,x)=>{d.appendChild(el("span",null,x.de.replace(/<.*>/,"").trim()+" · "+x.objet));const b=el("button",null,"Lire");b.onclick=async()=>{const r=await lien("/admin/google",{action:"mail",id:x.id},"gListe");if(!r||!r.mail)return;const t=el("div","t",r.mail.texte);t.style.whiteSpace="pre-wrap";d.after(t);b.remove()};d.appendChild(b)});
$("gDrive").onclick=()=>voirG("drive","fichiers","Aucun fichier.",(d,x)=>{const a=el("a",null,x.nom);if(/^https:/.test(x.lien)){a.href=x.lien;a.target="_blank";a.rel="noopener noreferrer"}d.appendChild(a)});
$("evOk").onclick=async()=>{const t=$("evTitre").value.trim(),q=$("evQuand").value;if(!t||!q)return alert("Donnez un titre et une date.");if(!confirm("Ajouter « "+t+" » le "+quand(q)+" à votre agenda Google ?"))return;try{const d=await appel("/admin/google",{action:"evenement",titre:t,debut:new Date(q).toISOString()});if(!d.fait)return alert("Google n'est pas encore réglé.");$("evTitre").value=$("evQuand").value="";alert("Ajouté.")}catch(e){alert(e.message)}};
$("mOk").onclick=async()=>{try{const d=await appel("/admin/google",{action:"brouillon",a:$("mA").value,objet:$("mObjet").value,texte:$("mTexte").value});if(!d.fait)return alert("Google n'est pas encore réglé.");$("mA").value=$("mObjet").value=$("mTexte").value="";alert("Brouillon prêt dans Gmail.")}catch(e){alert(e.message)}};

$("reTest").onclick=async()=>{$("reEtat").textContent="Essai en cours…";const d=await lien("/admin/relais",{},"reEtat");if(d)$("reEtat").textContent=d.relais.map(r=>(r.nom==="groq"?"Groq":"Gemini")+" : "+(r.absent?"pas de clé":r.ok?"✓ répond ("+r.modele+")":"✗ "+r.erreur)).join("\n")};
