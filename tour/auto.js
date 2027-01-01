// Tour : publications, analyse, tâches, sauvegarde, invités, bureau, code. Les textes reçus sont affichés, jamais interprétés.
(()=>{
const nouveau=(t,parent,texte,cls)=>{const e=el(t,cls,texte);parent.appendChild(e);return e};
const carte=(page,titre,cls)=>{const c=nouveau("div",page,undefined,"carte"+(cls?" "+cls:""));nouveau("h2",c,titre);return c};
const champ=(c,nom,type="text",choix)=>{const id="a"+Math.random().toString(36).slice(2,8),l=nouveau("label",c,nom);l.htmlFor=id;const e=nouveau(type==="area"?"textarea":type==="select"?"select":"input",c);e.id=id;
if(type==="area")e.rows=4;else if(type==="select")for(const [v,t] of choix){const o=nouveau("option",e,t);o.value=v}else{e.type=type;if(type==="text")e.setAttribute("data-dictee","")}return e};
const coche=(c,nom)=>{const l=nouveau("label",nouveau("p",c)),i=nouveau("input",l);i.type="checkbox";l.append(" "+nom);return i};
const etatDe=c=>{const p=nouveau("p",c,"","bientot");p.style.whiteSpace="pre-line";p.setAttribute("role","status");return p};
const bt=(z,nom,f,cls)=>{const b=nouveau("button",z,nom,cls);b.type="button";b.onclick=async()=>{b.disabled=true;try{await f(b)}finally{b.disabled=false}};z.append(" ");return b};
const demander=async(chemin,corps,zone)=>{zone.textContent="";try{return await appel(chemin,corps)}catch(e){zone.textContent=e.message==="Demande inconnue."?"Mettez d'abord le cerveau à jour dans Cloudflare.":e.message;return null}};
const pages=[];
function rubrique(id,nom,charger){const s=nouveau("section",$("pages"));s.dataset.page=id;s.hidden=true;
const b=el("button",null,nom);b.type="button";b.dataset.p=id;$("rubriques").insertBefore(b,$("sortir"));b.onclick=()=>{ouvrir(id);charger()};pages.push(s);return s}
const lireFichier=f=>new Promise((ok,non)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>non(new Error("Fichier illisible."));r.readAsDataURL(f)});
// les images sont converties en JPEG : c'est le format qu'Instagram accepte
async function enDonnees(f){if(f.type.startsWith("video/")){if(f.size>8e6)throw new Error("Vidéo trop lourde (8 Mo au plus).");return lireFichier(f)}
const i=await new Promise(async(ok,non)=>{const x=new Image();x.onload=()=>ok(x);x.onerror=()=>non(new Error("Image illisible."));x.src=await lireFichier(f)}),k=Math.min(1,1440/Math.max(i.width,i.height)),c=document.createElement("canvas");c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(i,0,0,c.width,c.height);return c.toDataURL("image/jpeg",.9)}
const apercu=(z,m)=>{const v=m.type.startsWith("video/"),e=nouveau(v?"video":"img",z);if(v){e.controls=true;e.preload="metadata"}else e.alt="Aperçu";e.src=url+"/m/"+m.id;e.style.maxWidth="240px";e.style.display="block"};
const versLocal=d=>new Date(new Date(d)-new Date(d).getTimezoneOffset()*6e4).toISOString().slice(0,16);
const ETATS={prevu:"Prévue",envoi:"Envoi interrompu : vérifiez sur le réseau",encours_ig:"Instagram prépare la vidéo",publie:"Publiée",manque:"Manquée",erreur:"En échec"};

// ---- publications ----
const pu=rubrique("publications","🗓 Publications",()=>publi({action:"lister"}));
const fp=carte(pu,"Nouvelle publication");const pTexte=champ(fp,"Texte","area"),pQuand=champ(fp,"Date et heure","datetime-local"),pFb=coche(fp,"Facebook"),pIg=coche(fp,"Instagram");pFb.checked=true;
const pFichier=champ(fp,"Image ou vidéo (facultatif pour Facebook)","file");pFichier.accept="image/*,video/mp4,video/webm";const pRes=champ(fp,"Ou un spot de la réserve","select",[["","Aucun"]]);const pEtat=etatDe(fp);
let enCours="";
const pOk=bt(fp,"Préparer",async()=>{const corps={action:enCours?"modifier":"ajouter",id:enCours,texte:pTexte.value,quand:pQuand.value?new Date(pQuand.value).toISOString():"",reseaux:[pFb.checked&&"Facebook",pIg.checked&&"Instagram"].filter(Boolean),reserve:pRes.value};
if(pFichier.files[0])try{corps.data=await enDonnees(pFichier.files[0])}catch(e){pEtat.textContent=e.message;return}
if(await publi(corps)){pTexte.value=pFichier.value=pRes.value="";enCours="";pOk.textContent="Préparer";pEtat.textContent="Préparée. Rien ne partira sans votre accord."}},"r");pOk.dataset.envoi="1";
const lp=carte(pu,"Calendrier");nouveau("p",lp,"Rien n'est publié sans votre accord. Sans réponse de votre part, rien ne part.","bientot");bt(lp,"✓ Valider toute la semaine",async()=>{if(confirm("Valider toutes les publications prévues dans les 7 jours ? Relisez-les d'abord."))await publi({action:"semaine"})},"r");const lEtat=etatDe(lp),liste=nouveau("div",lp);
async function publi(corps){const d=await demander("/admin/publications",corps,lEtat);if(!d){pEtat.textContent=lEtat.textContent;return null}
if(!d.relie)lEtat.textContent="Aucune Page reliée (rubrique Réseaux) : rien ne partira pour l'instant.";
const choisi=pRes.value;pRes.textContent="";for(const [v,t] of [["","Aucun"],...d.reserve.map(s=>[s.id,s.titre])]){const o=nouveau("option",pRes,t);o.value=v}pRes.value=choisi;
liste.textContent=d.publications.length?"":"Rien de prévu.";for(const p of d.publications){const c=nouveau("div",liste,undefined,"carte");nouveau("b",c,quand(p.quand)+" · "+p.reseaux.join(" + ")+" · "+(p.etat==="prevu"?(p.valide?"Validée ✓":"En attente de votre accord"):ETATS[p.etat]||p.etat));nouveau("p",c,p.texte).style.whiteSpace="pre-line";if(p.media)apercu(c,p.media);
for(const r of [p.erreur,...p.remarques].filter(Boolean))nouveau("p",c,"⚠️ "+r,"bientot");const z=nouveau("p",c);
if(p.etat==="prevu")bt(z,p.valide?"Retirer l'accord":"Valider",()=>publi({action:p.valide?"invalider":"valider",id:p.id}),p.valide?"":"r");
if(["prevu","manque","erreur"].includes(p.etat))bt(z,"Modifier",()=>{enCours=p.id;pTexte.value=p.texte;champChange(pTexte);pQuand.value=versLocal(p.quand);pFb.checked=p.reseaux.includes("Facebook");pIg.checked=p.reseaux.includes("Instagram");pOk.textContent="Enregistrer la modification";fp.scrollIntoView()});
bt(z,"Supprimer",async()=>{if(confirm("Supprimer cette publication du calendrier ? (ce qui est déjà publié reste en ligne)"))await publi({action:"supprimer",id:p.id})})}
return d}

// ---- analyse ----
const an=rubrique("analyse","📈 Analyse",()=>analyse({action:"lire"}));
const ac=carte(an,"Mon domaine");const niche=champ(ac,"Décrivez votre niche (public, sujets, objectif)","area"),aEtat=etatDe(ac);
bt(ac,"Analyser et proposer",async()=>{aEtat.textContent="Analyse en cours…";await analyse({action:"analyser",niche:niche.value})},"r").dataset.envoi="1";
const ar=carte(an,"Conseils et idées"),aDate=etatDe(ar),aTexte=nouveau("div",ar);aTexte.style.whiteSpace="pre-wrap";
async function analyse(c){const d=await demander("/admin/analyse",c,aEtat);if(!d)return;if(document.activeElement!==niche)niche.value=d.niche||"";const x=d.analyse;aDate.textContent=x?"Faite le "+quand(x.date):"Aucune analyse pour l'instant.";aTexte.textContent=x?x.texte:""}

// ---- tâches automatiques ----
const au=rubrique("auto","⏱ Automatique",()=>tache({action:"lister"}));
const tc=carte(au,"Nouvelle tâche pour Ziida");nouveau("p",tc,"Le résultat arrive sur Telegram. Heure de Ouagadougou.","bientot");
const tTexte=champ(tc,"Que doit-elle faire ?","area"),tHeure=champ(tc,"Heure","time"),tDate=champ(tc,"Date (ou jour de la semaine de référence)","date"),tRythme=champ(tc,"Rythme","select",[["une","Une fois"],["jour","Chaque jour"],["semaine","Chaque semaine"]]),tWeb=coche(tc,"Avec recherche sur Internet");
bt(tc,"Programmer",async()=>{if(await tache({action:"ajouter",texte:tTexte.value,heure:tHeure.value,date:tDate.value||undefined,rythme:tRythme.value,web:tWeb.checked}))tTexte.value=""},"r").dataset.envoi="1";const tEtat=etatDe(tc);
const tr=carte(au,"Ce qui tourne tout seul");const tMatin=coche(tr,"Point du matin à 7 h (programme, agenda, publications)"),tLundi=coche(tr,"Analyse de la niche chaque lundi"),tSauve=coche(tr,"Sauvegarde chaque jour (gardée 14 jours)");
bt(tr,"Enregistrer",()=>tache({action:"reglages",matin:tMatin.checked,analyse:tLundi.checked,sauvegarde:tSauve.checked}),"r");
const tl=nouveau("div",carte(au,"Mes tâches programmées")),tj=nouveau("div",carte(au,"Derniers résultats"));
async function tache(c){const d=await demander("/admin/auto",c,tEtat);if(!d)return null;if(!d.telegram)tEtat.textContent="Telegram n'est pas relié : les résultats resteront ici seulement.";
tMatin.checked=d.matin;tLundi.checked=d.analyse;tSauve.checked=d.sauvegarde;tl.textContent=d.taches.length?"":"Aucune.";
for(const t of d.taches){const l=nouveau("div",tl,t.heure+" · "+({une:"le "+t.date,jour:"chaque jour",semaine:"chaque semaine"})[t.rythme]+(t.actif===false?" · faite":"")+" · "+t.texte+" ","ligne");bt(l,"Retirer",()=>tache({action:"retirer",id:t.id}))}
tj.textContent=d.journal.length?"":"Rien pour l'instant.";for(const x of d.journal){const k=nouveau("details",tj);nouveau("summary",k,quand(x.date)+" · "+x.tache);nouveau("p",k,x.texte).style.whiteSpace="pre-wrap"}return d}
const sc=carte(au,"Sauvegarde et export"),sEtat=etatDe(sc);
const enregistrer=(o,nom)=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(o)],{type:"application/json"}));a.download=nom;document.body.appendChild(a);a.click();a.remove()};
bt(sc,"⬇ Tout télécharger",async()=>{const d=await demander("/admin/sauvegarde",{action:"telecharger"},sEtat);if(d&&d.contenu){enregistrer(d.contenu,"ziida-sauvegarde-"+d.contenu.date.slice(0,10)+".json");sEtat.textContent="Fichier téléchargé. Il contient vos données : gardez-le pour vous."}},"r");
bt(sc,"Sauvegarder maintenant",async()=>{const d=await demander("/admin/sauvegarde",{action:"faire"},sEtat);if(d)voirJours(d.jours)});
const sFichier=champ(sc,"Restaurer depuis un fichier","file");sFichier.accept=".json,application/json";
const restaurer=async c=>{if(!confirm("Remplacer les données actuelles par cette sauvegarde ?"))return;if(await demander("/admin/sauvegarde",{action:"restaurer",...c},sEtat))sEtat.textContent="Restaurée."};
sFichier.onchange=async()=>{const f=sFichier.files[0];if(!f)return;try{const t=await new Promise((ok,non)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=non;r.readAsText(f)});await restaurer({contenu:JSON.parse(t)})}catch(e){sEtat.textContent="Fichier illisible."}sFichier.value=""};
const sj=nouveau("div",sc);
function voirJours(l){sj.textContent=l.length?"":"Aucune sauvegarde pour l'instant.";for(const j of l){const p=nouveau("div",sj,"Sauvegarde du "+j+" ","ligne");bt(p,"Restaurer",()=>restaurer({jour:j}))}}
$("rubriques").querySelector('[data-p="auto"]').addEventListener("click",async()=>{const d=await demander("/admin/sauvegarde",{},sEtat);if(d)voirJours(d.jours)});

// ---- invités ----
const iv=rubrique("invites","🎟 Invités",()=>invite({}));
const ic=carte(iv,"Nouvel accès d'essai");nouveau("p",ic,"L'invité peut discuter, créer des images et dicter. Il ne voit jamais vos discussions, ni la tour.","bientot");
const iNom=champ(ic,"Nom de l'invité"),iJours=champ(ic,"Durée en jours","number"),iChat=champ(ic,"Messages par jour","number"),iImg=champ(ic,"Images par jour","number"),iVoix=champ(ic,"Dictées par jour","number");iJours.value=7;iChat.value=20;iImg.value=5;iVoix.value=10;
bt(ic,"Créer l'accès",async()=>{if(await invite({action:"creer",nom:iNom.value,jours:iJours.value,chat:iChat.value,image:iImg.value,voix:iVoix.value}))iNom.value=""},"r").dataset.envoi="1";const iEtat=etatDe(ic),il=nouveau("div",carte(iv,"Mes invités"));
async function invite(c){const d=await demander("/admin/invites",c,iEtat);if(!d)return null;il.textContent=d.invites.length?"":"Aucun invité.";
for(const x of d.invites){const k=nouveau("div",il,undefined,"carte");nouveau("b",k,x.nom+" · "+(x.fin<Date.now()?"terminé":"jusqu'au "+quand(x.fin)));nouveau("p",k,"Aujourd'hui : "+(x.utilise.chat||0)+"/"+x.limites.chat+" messages, "+(x.utilise.image||0)+"/"+x.limites.image+" images, "+(x.utilise.voix||0)+"/"+x.limites.voix+" dictées","bientot");
const z=nouveau("p",k);bt(z,"📋 Copier l'accès",b=>navigator.clipboard.writeText("Dans ⚙ sur le site de Ziida, adresse du cerveau : "+url+"\nCode d'accès : "+x.code).then(()=>b.textContent="✓ Copié"));bt(z,"Retirer",async()=>{if(confirm("Retirer l'accès de "+x.nom+" ?"))await invite({action:"retirer",code:x.code})})}
return d}

// ---- bureau de Nadège ----
const bu=rubrique("bureau","🗂 Bureau",()=>bureau({action:"lire"}));
const dc=carte(bu,"Dossiers");const dNom=champ(dc,"Nom du dossier"),dNotes=champ(dc,"Notes","area");let dId="";const bEtat=etatDe(dc);
bt(dc,"Enregistrer le dossier",async()=>{if(await bureau({action:"dossier",id:dId,nom:dNom.value,notes:dNotes.value})){dId="";dNom.value=dNotes.value=""}},"r").dataset.envoi="1";const dl=nouveau("div",dc);
const cc=carte(bu,"Dépenses et recettes");const cLib=champ(cc,"Libellé"),cMont=champ(cc,"Montant (F CFA)","number"),cSens=champ(cc,"Type","select",[["depense","Dépense"],["recette","Recette"]]),cDate=champ(cc,"Date","date");
bt(cc,"Ajouter",async()=>{if(await bureau({action:"compte",libelle:cLib.value,montant:cMont.value,sens:cSens.value,date:cDate.value})){cLib.value=cMont.value=""}},"r").dataset.envoi="1";const cTot=nouveau("p",cc),cl=nouveau("div",cc);
const vc=carte(bu,"Journal d'invention");nouveau("p",vc,"Chaque note est datée par le serveur et ne se modifie plus. C'est une trace utile, pas un dépôt officiel (pour cela : BBDA ou OAPI).","bientot");const vTexte=champ(vc,"Votre idée ou invention","area");
bt(vc,"Consigner",async()=>{if(await bureau({action:"invention",texte:vTexte.value}))vTexte.value=""},"r").dataset.envoi="1";const vl=nouveau("div",vc);
async function bureau(c){const d=await demander("/admin/bureau",c,bEtat);if(!d)return null;
dl.textContent=d.dossiers.length?"":"Aucun dossier.";for(const x of d.dossiers){const k=nouveau("details",dl);nouveau("summary",k,x.nom+" · "+x.maj);nouveau("p",k,x.notes).style.whiteSpace="pre-wrap";bt(k,"Modifier",()=>{dId=x.id;dNom.value=x.nom;dNotes.value=x.notes;champChange(dNotes);dc.scrollIntoView()});bt(k,"Supprimer",async()=>{if(confirm("Supprimer ce dossier ?"))await bureau({action:"retirer",liste:"dossiers",id:x.id})})}
const somme=s=>d.comptes.filter(x=>x.sens===s).reduce((t,x)=>t+x.montant,0),f=n=>n.toLocaleString("fr-FR")+" F";cTot.textContent="Recettes : "+f(somme("recette"))+" · Dépenses : "+f(somme("depense"))+" · Solde : "+f(somme("recette")-somme("depense"));
cl.textContent="";for(const x of d.comptes.slice(-40).reverse()){const l=nouveau("div",cl,x.date+" · "+(x.sens==="recette"?"+":"−")+f(x.montant)+" · "+x.libelle+" ","ligne");bt(l,"✕",async()=>{if(confirm("Supprimer cette ligne ?"))await bureau({action:"retirer",liste:"comptes",id:x.id})})}
vl.textContent="";for(const x of d.inventions.slice().reverse()){const k=nouveau("details",vl);nouveau("summary",k,quand(x.date)+" · "+x.texte.slice(0,60));nouveau("p",k,x.texte).style.whiteSpace="pre-wrap";nouveau("p",k,"Empreinte : "+x.empreinte,"bientot").style.wordBreak="break-all"}return d}

// ---- code ----
const co=rubrique("code","🛠 Code",()=>code({}));
const kc=carte(co,"Demander un changement à Ziida");nouveau("p",kc,"Elle propose, vous lisez, vous acceptez ou non. Les fichiers de sécurité et le cerveau sont protégés.","bientot");
const kF=champ(kc,"Fichier","select",[]),kD=champ(kc,"Le changement voulu","area"),kEtat=etatDe(kc);
bt(kc,"Proposer",async()=>{kEtat.textContent="Lecture du fichier et préparation…";kz.textContent="";const d=await demander("/admin/code",{action:"proposer",fichier:kF.value,demande:kD.value},kEtat);if(!d||!d.proposition)return;const p=d.proposition;
nouveau("p",kz,p.explication);if(p.alerte)nouveau("p",kz,"⚠️ "+p.alerte);for(const c of p.changements){for(const [nom,t] of [["Avant",c.cherche],["Après",c.remplace]]){nouveau("b",kz,nom);const pre=nouveau("pre",kz,t);pre.style.cssText="white-space:pre-wrap;overflow-wrap:anywhere;max-height:220px;overflow:auto"}}
bt(kz,"Accepter et enregistrer",async()=>{if(!confirm("Enregistrer ce changement dans "+p.fichier+" ?"))return;if(await demander("/admin/code",{action:"appliquer",id:p.id},kEtat)){kz.textContent="";kEtat.textContent="Enregistré. Le site se mettra à jour après le prochain déploiement. Vérifiez-le ; en cas de souci, touchez « Revenir en arrière ».";code({},true)}},"r").dataset.envoi="1";bt(kz,"Refuser",()=>{kz.textContent=""})},"r");
const kz=nouveau("div",kc),kr=carte(co,"Annuler"),krEtat=etatDe(kr),krz=nouveau("div",kr);
async function code(c,garder){const d=await demander("/admin/code",c,krEtat);if(!d)return;if(!garder&&d.manque)kEtat.textContent="Secret GITHUB_TOKEN absent dans Cloudflare.";
const avant=kF.value;kF.textContent="";for(const f of d.fichiers||[]){const o=nouveau("option",kF,f);o.value=f}if(avant)kF.value=avant;krz.textContent="";
if(d.dernier)bt(krz,"↩ Revenir en arrière ("+d.dernier+")",async()=>{if(confirm("Annuler le dernier changement ?")&&await demander("/admin/code",{action:"revenir"},krEtat)){krEtat.textContent="Version précédente remise.";code({},true)}})}

// à la sortie, rien ne reste à l'écran
window.viderAuto=()=>{for(const s of pages){for(const e of s.querySelectorAll("textarea,input:not([type=checkbox]):not([type=number])"))e.value=""}for(const z of [liste,aTexte,tl,tj,sj,il,dl,cl,vl,kz,krz])z.textContent="";cTot.textContent=""};
})();
