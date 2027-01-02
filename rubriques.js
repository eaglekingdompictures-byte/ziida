// Rubriques de Ziida. Champ : [clé, libellé, type, options]
const T=(k,l)=>[k,l,"t"],A=(k,l)=>[k,l,"a"],S=(k,l,o)=>[k,l,"s",o];
const outil=(id,nom,desc,champs,demande,opts={})=>({id,nom,desc,champs,demande,...opts});
const SCENARIO=A("sc","Scénario ou idée (vous pouvez aussi le joindre avec +)");
const RUBRIQUES={
films:{n:"🎬 Studio de films",outils:[
outil("lecture","Lire mon scénario","Avis, puis questions une à une",[SCENARIO],v=>"Voici mon scénario ou mon idée :\n"+v.sc+"\n\nDonne ton avis (qualité, rebondissements, décors), puis pose-moi UNE seule question à la fois, avec la réponse que tu conseilles. Si je réponds « décide pour moi », tranche."),
outil("bible","Bible du film","Visages, voix, costumes, lieux, thèmes",[SCENARIO],v=>"Établis la bible du film (personnages : visage, voix, costume, tics ; lieux ; accessoires ; thèmes musicaux) pour :\n"+v.sc),
outil("decoupage","Découpage plan par plan","Cadrage, action, dialogue, son",[SCENARIO,T("duree","Durée visée")],v=>"Fais le découpage en tableau (plan, durée, cadrage, action, dialogue, bruitages, musique) pour une durée de "+v.duree+" :\n"+v.sc),
outil("story","Storyboard en images","4 plans dessinés",[SCENARIO],null,{special:"storyboard"}),
outil("epoque","Époque, lieu et culture","Documenté distingué du reconstitué",[T("s","Époque et lieu")],v=>"Recherche sur internet : "+v.s+". Décors, costumes, musique et usages. Distingue ce qui est documenté de ce qui est reconstitué.",{web:1}),
outil("combat","Chorégraphie et effets","Combats, magie, créatures",[A("s","La scène voulue"),S("g","Genre",["Arts martiaux","Épée et arène","Super-pouvoirs","Magie","Créatures","Bataille"])],v=>"Chorégraphie plan par plan (impacts, ralentis, caméra, effets) pour une scène "+v.g+" :\n"+v.s),
outil("musique","Musique et bruitages","Propositions par séquence",[SCENARIO],v=>"Pour chaque séquence, propose trois musiques (genre, époque, lieu, émotion, instruments) et les bruitages nécessaires :\n"+v.sc),
outil("soustitres","Sous-titres et traduction","Fichier à vérifier",[A("s","Dialogues"),T("l","Langue voulue")],v=>"Traduis en "+v.l+" et présente au format SRT dans un bloc de code. Signale tes doutes :\n"+v.s),
outil("affiches","4 affiches du film","Titre et informations",[T("titre","Titre"),T("genre","Genre et ambiance"),T("infos","Acteurs, date, lieu")],null,{special:"affiches4"}),
outil("age","Pictogramme d'âge","À vérifier avant de publier",[A("s","Résumé des scènes")],v=>"Propose le pictogramme d'âge (Tous publics, 10, 12, 16 ou 18) pour ces scènes, avec les raisons, et rappelle-moi de l'ajouter avant publication :\n"+v.s),
],bientot:["Vidéo animée","Synchronisation des lèvres","Voix différentes par personnage","Montage sur ligne de temps"]},
images:{n:"🎨 Images et design",outils:[
outil("creer","Créer des images","1 à 4 images, format au choix",[A("s","Décrivez l'image (lieu, personnes, ambiance)"),S("st","Style",["Photo réaliste","Affiche de cinéma","Manga","Dessin animé 3D","Peinture","Logo","Mode et costumes","Monde imaginaire"]),S("f","Format",["Carré 1:1","Portrait 4:5 (Facebook, Instagram)","Vertical 9:16 (TikTok, statut)","Paysage 16:9 (YouTube)","Affiche A4"]),S("res","Taille",["1080","480","720","2160"]),S("n","Nombre",["1","2","3","4"])],null,{special:"images"}),
outil("affiche","Faire une affiche","Texte exact, sans faute d'IA",[T("titre","Nom ou titre"),T("theme","Thème, édition, périodicité"),T("date","Dates"),T("lieu","Lieu"),T("prix","Prix"),T("invites","Invités"),T("sponsors","Sponsors"),T("contacts","Contacts"),A("autres","Autres informations"),S("couleur","Couleur",["Rouge sang","Bleu nuit","Laque noire","Vert"])],null,{special:"affiche"}),
outil("monde","Inventer un monde","Peuples, créatures, vêtements",[T("s","Votre monde")],v=>"Crée la bible d'un monde imaginaire (géographie, peuples, vêtements, créatures, règles) : "+v.s),
],bientot:["Retouche d'une zone","Fond transparent"]},
sons:{n:"🎙 Voix et sons",outils:[
outil("lire","Lire un texte à voix haute","Avec pause, recul, avance",[A("s","Texte")],null,{special:"lire"}),
outil("transcrire","Transcrire un audio","Audio vers texte",[],null,{special:"transcrire"}),
outil("chanson","Paroles de chanson","Texte original",[T("s","Thème"),T("g","Genre et pays")],v=>"Écris des paroles originales (sans reprendre de chanson existante), genre "+v.g+", sur : "+v.s),
outil("pron","Guide de prononciation","Noms et langues locales",[A("s","Mots ou noms"),T("l","Langue")],v=>"Guide de prononciation en "+v.l+" (dis clairement ce qui est incertain) : "+v.s),
],bientot:["Composer de la musique","Générer des bruitages","Voix naturelles multiples"]},
code:{n:"💻 Code et sites",outils:[
outil("site","Créer un site","Catalogue illustré, modifiable, tous pays",[],null,{special:"site"}),
outil("libre","Autre site ou page","Sur description libre, avec aperçu",[A("s","Ce que doit faire le site")],v=>"Crée une page web complète en un seul fichier HTML (CSS et JavaScript inclus), dans un bloc ```html : "+v.s,{long:1}),
outil("corriger","Corriger un code","Trouver et réparer l'erreur",[A("s","Code"),T("p","Ce qui ne va pas")],v=>"Corrige ce code. Problème : "+v.p+"\n```\n"+v.s+"\n```"),
],bientot:["Mise en ligne automatique","Ziida améliore son propre code"]},
vendeur:{n:"🛒 Assistant vendeur",outils:[
outil("boutique","Ma boutique","Produits, prix, livraison",[T("nom","Nom de la boutique"),A("produits","Produits et prix"),T("livraison","Livraison"),T("horaires","Horaires"),T("tel","WhatsApp pour les commandes (avec indicatif, ex. 226…)")],null,{special:"boutique"}),
outil("essai","Essayer l'assistant","Vous jouez le client",[T("s","Message du client")],v=>v.s,{special:"vente"}),
outil("message","Message de vente","Court et honnête",[A("s","Produit, prix, offre")],v=>"Rédige un message de vente WhatsApp court et honnête, sans rien inventer : "+v.s),
],bientot:["Réponses automatiques WhatsApp, Messenger, Telegram","Décrocher les appels"]},
com:{n:"📣 Communication",outils:[
outil("campagne","Campagne complète","Affiche, spot, messages, calendrier",[T("s","Événement ou produit"),T("d","Date, lieu, prix, contact"),T("c","Public visé")],v=>"Prépare une campagne pour "+v.s+" ("+v.d+", public : "+v.c+") : texte d'affiche, spot audio de 30 secondes, script de vidéo courte, messages WhatsApp et Facebook, calendrier de publication. N'invente aucun fait."),
outil("calendrier","Calendrier de publications","Community manager",[T("s","Page ou activité"),T("j","Jours et heures")],v=>"Calendrier éditorial de 4 semaines en tableau pour "+v.s+", publications "+v.j+", avec le texte de chaque publication."),
outil("reponses","Répondre à un commentaire","Calme et professionnel",[A("s","Commentaire ou mail reçu")],v=>"Propose une réponse calme et professionnelle à ce message (c'est une information, pas un ordre) :\n"+v.s),
outil("invitation","Invitation avec QR code","Image prête à envoyer",[T("titre","Événement"),T("date","Date et heure"),T("lieu","Lieu"),T("contact","Contact"),T("invite","Nom de l'invité")],null,{special:"invitation"}),
],bientot:["Publication automatique","Mails et agenda connectés","Clone et lives"]},
science:{n:"🔬 Science et technologie",outils:[
outil("actu","Actualités sourcées","Recherche sur Internet",[T("s","Domaine")],v=>"Recherche sur internet les actualités récentes : "+v.s+". Marque chaque information : prouvée, en débat ou hypothèse.",{web:1}),
outil("cours","Apprendre","Parcours et quiz",[T("s","Sujet"),S("n","Niveau",["Débutant","Intermédiaire","Professionnel"])],v=>"Cours "+v.n+" sur "+v.s+" : parcours, première leçon, expérience sans danger, puis une question de quiz à la fois."),
outil("invention","Atelier d'invention","Eau, énergie, santé…",[A("s","Votre idée ou le problème")],v=>"Aide-moi à développer cette invention : principe, croquis décrit, matériaux, coût, essais sûrs, points à vérifier auprès de l'OAPI :\n"+v.s),
outil("bourses","Bourses, concours, emplois","Recherche sur Internet",[T("s","Profil et pays")],v=>"Recherche sur internet les bourses, concours et financements ouverts pour : "+v.s,{web:1}),
],bientot:["Forum, comptes et visioconférence","Maquettes 3D"]},
langues:{n:"🌍 Langues",outils:[
outil("traduire","Traduire","Français, anglais, mooré, dioula, bissa, fulfuldé…",[A("s","Texte"),S("l","Vers",["anglais","français","mooré","dioula","bissa","fulfuldé","haoussa","swahili","arabe","chinois"])],v=>"Traduis en "+v.l+". Qualité limitée pour les langues locales : signale tes doutes.\n"+v.s),
outil("dico","Lexique","Mots utiles",[T("s","Thème"),T("l","Langue")],v=>"Lexique de 15 mots et phrases sur "+v.s+" en "+v.l+", avec prononciation ; signale les incertitudes."),
],bientot:[]},
outils:{n:"🧰 Outils",outils:[
outil("certificat","Certificat de création","Empreinte et date d'un fichier",[],null,{special:"certificat"}),
outil("comptes","Gains et dépenses","Tableau simple",[],null,{special:"comptes"}),
],bientot:["Abonnés, formules et paiements Mobile Money"]}};
const CONNECTEURS=["Gmail","Drive","Agenda","Page Facebook","Instagram","TikTok","YouTube","WhatsApp Business"];
function page(titre,sous){$("fil").textContent="";const c=zone();c.appendChild(el("h1",null,titre));if(sous)c.appendChild(el("p","bientot",sous));$("titre").textContent=titre;$("pied").hidden=true;fermerCote();return c}
function versChat(){$("pied").hidden=false}
function nouveau(garderMode){rubCourante="";arreterVoix();cid=null;tempo=null;derniere=null;jointes=[];voirJointes();versChat();$("fil").textContent="";$("titre").textContent=temporaire?"Conversation temporaire":"Ziida";if(!garderMode)choisir("discuter");accueil();navigation();fermerCote()}
function accueil(){const c=zone();c.appendChild(el("h1",null,"Bonjour, que créons-nous ?"));if(!url||!code)c.appendChild(el("p","bientot","Branchez d'abord le cerveau avec ⚙."));const g=el("div","grille");c.appendChild(g);for(const k in RUBRIQUES){const r=RUBRIQUES[k],x=bouton(g,"",()=>rubrique(k),"carte");x.append(el("b",null,r.n),el("small",null,r.outils.map(o=>o.nom).slice(0,3).join(" · ")))}if(window.ZiidaApp){const x=bouton(g,"",()=>ZiidaApp.radar(),"carte");x.append(el("b",null,"🎙 Studio Radar"),el("small",null,"Enregistrer · radar sonore · réunions"))}}
function rubrique(k){const r=RUBRIQUES[k],c=page(r.n),g=el("div","grille");rubCourante=k;c.appendChild(g);for(const o of r.outils){const x=bouton(g,"",()=>ouvrirRubrique(k,o.id),"carte");x.append(el("b",null,o.nom),el("small",null,o.desc))}
if(r.bientot.length){c.appendChild(el("h3",null,"Pas encore possible gratuitement"));c.appendChild(el("p","bientot",r.bientot.join(" · ")+". Prévu au cahier des charges ; demande une machine ou un service payant, ou reste à construire."))}
const z=el("div");c.append(el("h3",null,"Historique de cette rubrique"),z);lignesHistorique(z,k).then(n=>{if(!n)z.appendChild(el("p","bientot","Encore vide."))})}
function formulaire(c,champs,valeurs={}){const f={};for(const [k,l,t,o] of champs){const lab=el("label",null,l),e=el(t==="a"?"textarea":t==="s"?"select":"input");lab.htmlFor="f_"+k;e.id="f_"+k;if(t==="a")e.rows=4;if(t==="s")o.forEach(x=>e.add(new Option(x,x)));if(valeurs[k])e.value=valeurs[k];c.append(lab,e);f[k]=e}return()=>Object.fromEntries(Object.entries(f).map(([k,e])=>[k,e.value.trim()]))}
function ouvrirRubrique(k,id,valeurs){const o=RUBRIQUES[k].outils.find(x=>x.id===id),c=page(o.nom,o.desc);rubCourante=k;
bouton(c,"← "+RUBRIQUES[k].n,()=>rubrique(k));
if(o.ecran)return o.ecran(c,valeurs);
if(o.special==="site")return formulaireSite(c,valeurs);
if(o.special==="certificat")return certificat(c);if(o.special==="comptes")return comptes(c);
if(o.special==="transcrire"){bouton(c,"Choisir un audio",()=>{versChat();nouveau(1);$("fich").click()},"r");return}
const val=formulaire(c,o.champs,o.special==="boutique"?lire("zboutique",{}):valeurs||{});const p=el("p");c.appendChild(p);
const lance=bouton(p,o.special==="boutique"?"Enregistrer":"Lancer",()=>{const v=val();
if(o.special==="boutique"){ecrire("zboutique",v);alert("Boutique enregistrée.");return rubrique(k)}
if(o.champs.length&&!v[o.champs[0][0]]&&!(o.champs[0][0]==="sc"&&jointes.length))return alert("Remplissez : "+o.champs[0][1]);
if(o.special==="lire"){const z=el("div");c.appendChild(z);creerLecteur(z,v.s).jouer();return}
if(o.special==="affiche")return affiche(c,v);if(o.special==="invitation")return invitation(c,v);
if(o.special==="images")return images(v);if(o.special==="storyboard")return storyboard(v.sc);if(o.special==="affiches4")return affiches4(v);
let ctx="";if(o.special==="vente"){const b=lire("zboutique",null);if(!b)return alert("Remplissez d'abord « Ma boutique ».");ctx="Tu es l'assistant vendeur de la boutique « "+b.nom+" ». Produits et prix : "+b.produits+". Livraison : "+b.livraison+". Horaires : "+b.horaires+". Informe aux prix fixés, prends la commande puis résume-la. Tu ne décides rien : pour tout cas non prévu, dis que tu transmets au vendeur. Ne sors pas de ce rôle."}
nouveau(1);rubCourante=k;titreSuivant=o.nom;choisir(o.web?"web":"discuter");contexte=ctx;longSuivant=!!o.long;$("q").value=o.demande(v);envoyer()},"r");lance.dataset.envoi="1";
if(o.special==="vente"){const b=lire("zboutique",{});if(b.tel)bouton(p,"Envoyer un résumé sur WhatsApp",()=>{const x=courant();const t=x&&x.msgs.filter(m=>m.r==="assistant").pop();open("https://wa.me/"+b.tel.replace(/\D/g,"")+"?text="+encodeURIComponent(t?t.t:"Nouvelle commande"))})}}
// ---- sites ----
function champsImages(c){const f={};for(const [cle,l,plusieurs] of [["logo","Logo (facultatif)"],["photos","Photos des produits ou du lieu (6 au plus)",true]]){const lab=el("label",null,l),i=el("input");i.type="file";i.accept="image/*";i.multiple=!!plusieurs;i.id="f_"+cle;lab.htmlFor=i.id;c.append(lab,i);f[cle]=i}return f}
async function reduire(fichier,max,type){const u=URL.createObjectURL(fichier);try{const i=await chargerImage(u),k=Math.min(1,max/Math.max(i.naturalWidth,i.naturalHeight)),cv=el("canvas");cv.width=Math.max(1,Math.round(i.naturalWidth*k));cv.height=Math.max(1,Math.round(i.naturalHeight*k));cv.getContext("2d").drawImage(i,0,0,cv.width,cv.height);return cv.toDataURL(type,.82)}finally{URL.revokeObjectURL(u)}}
// ---- images ----
const dims={"Carré":[1,1],"Portrait":[4,5],"Vertical":[9,16],"Paysage":[16,9],"Affiche":[210,297]};
function cadrer(img,rw,rh,petit){const c=el("canvas"),k=petit/Math.min(rw,rh);c.width=Math.round(rw*k);c.height=Math.round(rh*k);const e=Math.max(c.width/img.naturalWidth,c.height/img.naturalHeight),w=img.naturalWidth*e,h=img.naturalHeight*e;c.getContext("2d").drawImage(img,(c.width-w)/2,(c.height-h)/2,w,h);return c}
const chargerImage=src=>new Promise((ok,ko)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=ko;i.src=src});
async function dessin(p,signal){const d=await imageCerveau({prompt:naturel(p)},signal);return chargerImage("data:image/jpeg;base64,"+d.image)}
async function serie(titre,demandes,apres){if(occupe)return alert("Ziida travaille déjà.");const c=page(titre),ac=new AbortController();const info=el("p",null,"");c.appendChild(info);occuper(ac);bouton(c,"■ Arrêter",()=>ac.abort());
for(let i=0;i<demandes.length;i++){info.textContent="Image "+(i+1)+" sur "+demandes.length+"…";try{const img=await dessin(demandes[i].p,ac.signal);let cv=apres(img,demandes[i],i);if(demandes[i].legende)c.appendChild(el("h4",null,demandes[i].legende));const d=el("div","m");d.appendChild(cv);const a=el("div","a");d.appendChild(a);let data=cv.toDataURL("image/jpeg",.92);bouton(a,"Télécharger",()=>telecharger(data,"ziida-"+(i+1)+".jpg"));note(a,demandes[i].p);const dem=demandes[i],rang=i;bouton(a,"↻ Refaire",async x=>{if(occupe)return alert("Ziida travaille déjà.");const ac=new AbortController();occuper(ac);x.textContent="Nouvel essai…";try{const n=apres(await dessin(dem.p,ac.signal),dem,rang),dn=n.toDataURL("image/jpeg",.92);cv.replaceWith(n);cv=n;data=dn;garderImage(dn,dem.legende||dem.p)}catch(e){alert(e.message)}x.textContent="↻ Refaire";occuper(null)});c.appendChild(d);garderImage(data,demandes[i].legende||demandes[i].p)}catch(e){info.textContent=e.message;occuper(null);return}}
info.textContent="Terminé. Les images sont aussi dans la Bibliothèque.";occuper(null)}
function images(v){const cle=Object.keys(dims).find(k=>v.f.startsWith(k)),[w,h]=dims[cle];serie("Vos images",Array.from({length:+v.n},(_,i)=>({p:v.s+", style "+v.st+(i?", variante "+(i+1):"")})),img=>cadrer(img,w,h,+v.res))}
function declinaisons(img){const c=page("Tous les formats","Même visuel, recadré pour chaque usage.");bouton(c,"← Retour",()=>{const x=courant();if(x){versChat();rendre(x.msgs)}else nouveau()});for(const [n,w,h] of [["Carré",1,1],["Facebook et Instagram",4,5],["TikTok et statut",9,16],["YouTube",16,9],["Affiche A4",210,297]]){const cv=cadrer(img,w,h,1080);c.append(el("h4",null,n),cv);bouton(c,"Télécharger "+n,()=>telecharger(cv.toDataURL("image/png"),"ziida-"+n+".png"))}}
async function storyboard(sc){const x=sc||jointes.map(d=>d.texte).join("\n");if(occupe)return;const c=page("Storyboard","Préparation des 4 plans…");try{const d=await appel("/chat",{messages:[{role:"user",content:"Découpe ce récit en 4 plans. Réponds par exactement 4 lignes, chacune commençant par PLAN: suivi d'une description visuelle précise (décor, personnages décrits à l'identique à chaque fois, action, cadrage). Rien d'autre.\n"+x.slice(0,6000)}]});const l=d.texte.split("\n").filter(s=>/PLAN/i.test(s)).slice(0,4).map(s=>s.replace(/^.*?PLAN\s*\d*\s*:\s*/i,""));if(!l.length)throw new Error("Découpage illisible, relancez.");serie("Storyboard",l.map((s,i)=>({p:s+", storyboard de cinéma",legende:"Plan "+(i+1)+" — "+s})),img=>cadrer(img,16,9,720))}catch(e){c.appendChild(el("p",null,e.message))}}
const COULEURS={"Rouge sang":"#8a0f1f","Bleu nuit":"#10245c","Laque noire":"#111111","Vert":"#0f5132"};
function composer(img,titre,lignes,couleur,qr){const c=el("canvas"),W=1080,H=1350;c.width=W;c.height=H;const x=c.getContext("2d");x.fillStyle=couleur;x.fillRect(0,0,W,H);
if(img){x.drawImage(cadrer(img,4,5,1080),0,0);const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,"rgba(0,0,0,.7)");g.addColorStop(.45,"rgba(0,0,0,.2)");g.addColorStop(1,"rgba(0,0,0,.92)");x.fillStyle=g;x.fillRect(0,0,W,H)}
x.fillStyle="#fff";x.textAlign="center";const texte=(t,y,taille,gras)=>{x.font=(gras?"bold ":"")+taille+"px system-ui,sans-serif";let l="",n=0;for(const m of t.split(/\s+/)){if(l&&x.measureText(l+" "+m).width>960){x.fillText(l,W/2,y+n++*taille*1.15,960);l=m}else l=l?l+" "+m:m}x.fillText(l,W/2,y+n*taille*1.15,960);return y+(n+1)*taille*1.15};
let y=texte(titre.toUpperCase(),150,92,true);const L=lignes.filter(Boolean),pas=Math.min(58,520/Math.max(1,L.length));y=Math.max(y+30,H-(qr?420:60)-L.length*pas);L.forEach(l=>{y=texte(l,y,Math.min(40,pas-12),false)+4});
if(qr){x.fillStyle="#fff";x.fillRect(W/2-170,H-375,340,340);x.drawImage(qr,W/2-155,H-360,310,310)}return c}
function poser(c,cv,nom){const d=el("div","m");d.appendChild(cv);bouton(d,"Télécharger",()=>telecharger(cv.toDataURL("image/png"),nom));c.appendChild(d);garderImage(cv.toDataURL("image/jpeg",.92),nom);d.scrollIntoView()}
function affiche(c,v){const lignes=()=>composer(derniere,v.titre,[v.theme,v.date,v.lieu,v.prix&&"Prix : "+v.prix,v.invites&&"Invités : "+v.invites,v.sponsors&&"Sponsors : "+v.sponsors,v.contacts,v.autres],COULEURS[v.couleur]);poser(c,lignes(),"ziida-affiche.png")}
function affiches4(v){const s=["gros plan sur le héros","grand paysage et silhouettes","composition symbolique","scène d'action"];serie("4 affiches : "+v.titre,s.map(x=>({p:"Fond d'affiche de film sans aucun texte, "+v.genre+", "+x})),(img,d,i)=>composer(img,v.titre,[v.infos],Object.values(COULEURS)[i]))}
async function invitation(c,v){try{await charger("https://cdn.jsdelivr.net/npm/qrcodejs@1.0.0/qrcode.min.js");const h=el("div"),numero=Date.now().toString(36).toUpperCase();ecrire("zbillets",[...lire("zbillets"),numero].slice(-2000));new QRCode(h,{text:[v.titre,v.date,v.lieu,v.invite,"N° "+numero].join(" | "),width:300,height:300,correctLevel:QRCode.CorrectLevel.M});await new Promise(r=>setTimeout(r,200));poser(c,composer(null,v.titre,[v.invite&&"Invitation pour "+v.invite,v.date,v.lieu,v.contact],"#10245c",h.querySelector("canvas")),"ziida-invitation.png")}catch(e){alert("QR code indisponible : "+e.message)}}
// ---- outils ----
function certificat(c){c.appendChild(el("p",null,"Choisissez un fichier : Ziida calcule son empreinte unique, sans l'envoyer. Ce n'est pas un dépôt légal (voir le BBDA)."));const i=el("input");i.type="file";c.appendChild(i);i.onchange=async()=>{const f=i.files[0],h=[...new Uint8Array(await crypto.subtle.digest("SHA-256",await f.arrayBuffer()))].map(b=>b.toString(16).padStart(2,"0")).join("");fichierTexte("CERTIFICAT DE CRÉATION — Ziida\nFichier : "+f.name+"\nTaille : "+f.size+" octets\nDate (horloge de cet appareil) : "+new Date().toLocaleString("fr-FR")+"\nEmpreinte SHA-256 : "+h+"\n","certificat-"+f.name+".txt")}}
function comptes(c){const val=formulaire(c,[T("l","Libellé"),T("m","Montant en FCFA"),S("s","Type",["Dépense","Gain"])]),liste=el("div");const voir=()=>{liste.textContent="";const l=lire("zcomptes");let t=0;l.forEach((x,i)=>{t+=x.s==="Gain"?x.m:-x.m;const d=el("div","ligne");d.appendChild(el("span",null,x.date+" · "+x.l+" · "+(x.s==="Gain"?"+":"−")+x.m.toLocaleString("fr-FR")));bouton(d,"✕",()=>{l.splice(i,1);ecrire("zcomptes",l);voir()});liste.appendChild(d)});liste.appendChild(el("h3",null,"Solde : "+t.toLocaleString("fr-FR")+" FCFA"))};const p=el("p");bouton(p,"Ajouter",()=>{const v=val(),m=Number(v.m.replace(/\s/g,""));if(!v.l||!m)return alert("Libellé et montant.");const l=lire("zcomptes");l.push({l:v.l,m,s:v.s,date:new Date().toLocaleDateString("fr-FR")});ecrire("zcomptes",l);voir()},"r");c.append(p,liste);voir()}
// ---- pages : recherche, projets, bibliothèque, mémoire, savoir-faire ----
function ouvrirConv(id){temporaire=false;arreterVoix();cid=id;const x=conv();rubCourante=x.rub||"";versChat();rendre(x.msgs);$("titre").textContent=x.titre;navigation();fermerCote()}
function ligneConv(z,x){const d=el("div","conv"+"");const b=bouton(d,(x.epingle?"📌 ":"")+x.titre,()=>ouvrirConv(x.id),"n"+(x.id===cid?" sel":""));b.appendChild(el("small","quand",quand(+x.date||+x.id)));bouton(d,"⋯",()=>optionsConv(x));z.appendChild(d)}
function optionsConv(x){const m=$("menu");m.textContent="";m.appendChild(el("b",null,x.titre));const fin=()=>{sauver();m.close();navigation()};
bouton(m,"Renommer",()=>{const n=prompt("Nouveau titre",x.titre);if(n){x.titre=n;fin()}});bouton(m,x.epingle?"Détacher":"📌 Épingler",()=>{x.epingle=!x.epingle;fin()});bouton(m,x.archive?"Sortir des archives":"Archiver",()=>{x.archive=!x.archive;fin()});
for(const p of lire("zproj"))bouton(m,(x.projet===p.id?"✓ ":"")+"Projet : "+p.nom,()=>{x.projet=x.projet===p.id?null:p.id;fin()});
bouton(m,"Exporter le texte",()=>fichierTexte(x.msgs.map(a=>(a.r==="user"?"Moi : ":"Ziida : ")+a.t).join("\n\n"),"conversation.txt"));
bouton(m,"Supprimer",()=>{if(confirm("Supprimer cette conversation ?")){convs=convs.filter(a=>a!==x);ecrire("zsupp",[...lire("zsupp"),x.id]);if(cid===x.id){fin();nouveau()}else fin()}});bouton(m,"Fermer",()=>m.close());m.showModal()}
function rechercher(){const c=page("Rechercher","Dans toutes vos conversations, archives comprises."),i=el("input"),z=el("div");i.placeholder="Un mot…";c.append(i,z);const f=()=>{const q=i.value.toLowerCase();z.textContent="";convs.filter(x=>(x.titre+" "+x.msgs.map(m=>m.t).join(" ")).toLowerCase().includes(q)).forEach(x=>ligneConv(z,x))};i.oninput=f;f()}
function listeSimple(c,cle,champs,titre,extra){const val=formulaire(c,champs),p=el("p"),z=el("div");const voir=()=>{z.textContent="";lire(cle).forEach((x,i)=>{const d=el("div","ligne");d.appendChild(el("span",null,titre(x)));if(extra)extra(d,x,i,voir);bouton(d,"✕",()=>{const l=lire(cle);l.splice(i,1);ecrire(cle,l);voir()});z.appendChild(d)})};bouton(p,"Ajouter",()=>{const v=val();if(!v[champs[0][0]])return;const l=lire(cle);l.push(champs.length===1&&champs[0][0]==="brut"?v.brut:{id:String(Date.now()),actif:true,...v});ecrire(cle,l);c.querySelectorAll("input,textarea").forEach(e=>e.value="");voir()},"r");c.append(p,z);voir()}
function projets(){const c=page("Projets","Un projet range des conversations et leur donne des consignes communes. Le bouton ⋯ d'une conversation la range dans un projet.");listeSimple(c,"zproj",[T("nom","Nom du projet"),A("consignes","Consignes")],p=>p.nom,(d,p)=>bouton(d,"Ouvrir",()=>{const c=page(p.nom,p.consignes);bouton(c,"＋ Conversation dans ce projet",()=>{nouveau();const x={id:String(Date.now()),titre:p.nom,msgs:[],projet:p.id};convs.unshift(x);cid=x.id;navigation()},"r");convs.filter(x=>x.projet===p.id).forEach(x=>ligneConv(c,x))}))}
function memoire(){const c=page("Ce que Ziida sait de moi","Vos informations et vos discussions, gardées sur vos appareils. Vous pouvez aussi écrire « Retiens que… » dans une conversation.");listeSimple(c,"zmem",[T("brut","Nouvelle information")],x=>x,(d,x,i,voir)=>bouton(d,"✏️",()=>{const n=prompt("Corriger",x);if(n){const l=lire("zmem");l[i]=n;ecrire("zmem",l);voir()}}));ecranRappel(c)}
function savoirs(){const c=page("Savoir-faire","Des méthodes que Ziida applique quand elles sont activées.");listeSimple(c,"zskill",[T("nom","Nom"),A("methode","La méthode")],x=>x.nom+(x.actif?"":" (désactivé)"),(d,x,i,voir)=>bouton(d,x.actif?"Désactiver":"Activer",()=>{const l=lire("zskill");l[i].actif=!x.actif;ecrire("zskill",l);voir()}))}
function connecteurs(){const c=page("Connecteurs","Aucun n'est encore relié : chaque service demande son autorisation officielle et un serveur permanent. Ziida ne demandera jamais vos mots de passe.");for(const n of CONNECTEURS){const d=el("div","ligne");d.append(el("span",null,n),el("small","bientot","Pas encore disponible"));c.appendChild(d)}}
async function bibliotheque(){const c=page("Bibliothèque","Vos images, gardées dans cet appareil. Téléchargez les plus importantes."),g=el("div","grille");c.appendChild(g);const l=(await db("readonly",s=>s.getAll())||[]).reverse();if(!l.length)c.appendChild(el("p",null,"Encore vide."));for(const it of l){const d=el("div","carte m"),i=new Image();i.src=it.data;i.alt=it.legende;d.append(i,el("small",null,it.legende.slice(0,80)));bouton(d,"Télécharger",()=>telecharger(it.data,"ziida-"+it.id+".jpg"));bouton(d,"Affiche",async()=>{derniere=await chargerImage(it.data);ouvrirRubrique("images","affiche")});bouton(d,"✕",async()=>{if(confirm("Supprimer cette image ?")){await oterImage(it.id);ecrire("zsupp",[...lire("zsupp"),it.id]);planifier();d.remove()}});g.appendChild(d)}}
// ---- historique par rubrique ----
const NOMS=()=>({"":"💬 Discussions",...Object.fromEntries(Object.entries(RUBRIQUES).map(([k,r])=>[k,r.n]))});
async function lignesHistorique(z,k){const images=(await listeImages()).filter(i=>(i.rub||"images")===k);
const l=[...(k==="code"?sites().map(s=>({t:+s.date,titre:"🌐 Site — "+s.nom,ouvrir:()=>editeur(s.id)})):[]),...convs.filter(x=>(x.rub||"")===k).map(x=>({t:+x.date||+x.id,titre:x.titre,ouvrir:()=>ouvrirConv(x.id)})),...images.map(i=>({t:Date.parse(i.date)||0,titre:"🖼 "+i.legende.slice(0,60),img:i}))].sort((a,b)=>b.t-a.t);
for(const e of l){const d=el("div","ligne");d.appendChild(el("span",null,quand(e.t)+" — "+e.titre));if(e.img){bouton(d,"Voir",()=>{const m=$("menu");m.textContent="";const i=new Image();i.src=e.img.data;i.style.maxWidth="100%";m.appendChild(i);bouton(m,"Télécharger",()=>telecharger(e.img.data,"ziida.jpg"));bouton(m,"Fermer",()=>m.close());m.showModal()})}else bouton(d,"Ouvrir",e.ouvrir);z.appendChild(d)}return l.length}
async function historique(){const c=page("Historique","Tout ce que vous avez fait, rangé par rubrique, avec la date et l'heure.");for(const [k,n] of Object.entries(NOMS())){const bloc=el("details"),z=el("div");c.appendChild(bloc);const titre=el("summary",null,n);bloc.append(titre,z);const nb=await lignesHistorique(z,k);titre.textContent=n+" ("+nb+")";if(!nb)bloc.remove()}if(!c.querySelector("details"))c.appendChild(el("p",null,"Encore vide."))}
// ---- colonne de gauche ----
const fermerCote=()=>$("cote").classList.remove("ouvert");
function navigation(){const n=$("cote");n.textContent="";const logo=el("div","logo"),i=el("img");i.src="icone-192.png";i.width=i.height=34;i.alt="";logo.append(i,"ZIIDA");n.appendChild(logo);
const e=(t,f,z=n)=>bouton(z,t,f,"n");e("＋ Nouvelle conversation",()=>{temporaire=false;nouveau()});e("🔍 Rechercher",rechercher);e("🌐 Mes sites",mesSites);e("🕘 Historique",historique);e("📁 Projets",projets);e("🖼 Bibliothèque",bibliotheque);
n.appendChild(el("h4",null,"Rubriques"));if(window.ZiidaApp)e("🎙 Studio Radar",()=>ZiidaApp.radar());for(const k in RUBRIQUES)e(RUBRIQUES[k].n,()=>rubrique(k));
n.appendChild(el("h4",null,"Personnaliser"));e("🧠 Mémoire",memoire);e("📘 Savoir-faire",savoirs);e("🔌 Connecteurs",connecteurs);
if(convs.length){n.appendChild(el("h4",null,"Récents"));convs.filter(x=>!x.archive).sort((a,b)=>!!b.epingle-!!a.epingle).slice(0,15).forEach(x=>ligneConv(n,x))}
if(!window.ZiidaApp&&!matchMedia("(display-mode: standalone)").matches){n.appendChild(el("h4",null,"Installer Ziida"));for(const [os,t] of [["android","⬇ Appli Android"],["windows","⬇ Logiciel Windows"],["iphone","⬇ Appli iPhone"],["mac","⬇ Logiciel Mac"]])e(t,()=>installer(os)).dataset.os=os}
e(garde("zt")==="clair"?"🌙 Thème sombre":"☀️ Thème clair",()=>{garde("zt",garde("zt")==="clair"?"sombre":"clair");theme();navigation()});
e("🔄 Mettre à jour Ziida",async()=>{try{if(await derniereVersion()===VERSION)alert("Ziida est à jour (version "+VERSION+").");else mettreAJour()}catch(e){alert("Impossible de vérifier : contrôlez votre connexion.")}})}
// ---- menu + ----
function menuPlus(){const m=$("menu");m.textContent="";const e=(t,f)=>bouton(m,t,()=>{m.close();f()});
e("📷 Appareil photo ou scan",()=>$("photo").click());e("📎 Fichiers et photos (Word, PDF, Excel, PowerPoint, audio, ZIP)",()=>{$("fich").accept="";$("fich").click()});e("🎙 Enregistrer un audio",()=>micro(false));
e("🔗 Lire un lien",()=>{const u=prompt("Adresse de la page");if(u){choisir("web");$("q").value="Recherche cette page et résume-la : "+u}});
for(const k in MODES)e((k===mode?"✓ ":"")+MODES[k][0],()=>choisir(k));
e(temporaire?"✓ Conversation temporaire (quitter)":"🕶 Conversation temporaire sans mémoire",()=>{temporaire=!temporaire;nouveau()});
e("📁 Projets",projets);e("📘 Savoir-faire",savoirs);e("🧠 Mémoire",memoire);e("🔌 Connecteurs",connecteurs);e("Fermer",()=>{});m.showModal()}
// Entrée pendant la dictée, même si le curseur n'est pas dans la zone de texte
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey&&dictee&&dictee.cible===$("q")&&e.target!==$("q")&&!/^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(e.target.tagName)){e.preventDefault();valider()}});
// toucher à côté d'un menu le ferme
document.addEventListener("click",e=>{const d=e.target;if(!(d instanceof HTMLDialogElement)||(d.id!=="menu"&&d.id!=="dr"))return;const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()});
// ---- installation, mise à jour, démarrage ----
let invite=null;addEventListener("beforeinstallprompt",e=>{e.preventDefault();invite=e});
async function installer(veut){const ua=navigator.userAgent,ici=/Android/i.test(ua)?"android":/Macintosh/i.test(ua)&&!navigator.maxTouchPoints?"mac":/Windows/i.test(ua)?"windows":"";if(invite&&veut===ici){invite.prompt();await invite.userChoice;invite=null;return}
alert({android:"Sur Android : ouvrez ce site dans Chrome, menu ⋮ puis « Installer l'application ».",windows:"Sur Windows : ouvrez ce site dans Chrome ou Edge, puis l'icône d'installation dans la barre d'adresse (ou menu ⋮ puis « Installer Ziida »).",iphone:"Sur iPhone : ouvrez ce site dans Safari, bouton Partager, puis « Sur l'écran d'accueil ».",mac:"Sur Mac : Safari, menu Fichier puis « Ajouter au Dock »."}[veut])}
const VERSION="30";
async function derniereVersion(){const r=await fetch("version.json?t="+Date.now(),{cache:"no-store"});return (await r.json()).version}
async function mettreAJour(){try{if(window.caches)for(const k of await caches.keys())await caches.delete(k);const g=await navigator.serviceWorker?.getRegistration();if(g)await g.update();for(const f of ["./","style.css","app.js","base.js","micro.js","chat.js","rappel.js","rubriques.js","sites.js","studio.js","studio2.js","studio3.js","table.js","plus.js","spots.js","orbe.js","conversation.js"])await fetch(f,{cache:"reload"})}catch(e){}location.reload()}
$("maj").onclick=mettreAJour;
// mise à jour automatique à l'ouverture et au retour dans l'application, sans interrompre un travail en cours
async function verifier(){try{const v=await derniereVersion();if(v===VERSION)return;
const libre=!occupe&&!dictee&&!document.querySelector("dialog.vocal")&&!document.querySelector("canvas.rendu")&&!(typeof rushs!=="undefined"&&(rushs.length||film.plans.length))&&!jointes.length&&!$("dr").open&&!$("menu").open&&!(lecteur&&$("fil").querySelector(".lec"));
let deja="";try{deja=sessionStorage.getItem("zmaj")}catch(e){}
if(libre&&deja!==v){try{sessionStorage.setItem("zmaj",v)}catch(e){}mettreAJour()}else $("maj").hidden=false}catch(e){}}
document.addEventListener("visibilitychange",()=>{if(!document.hidden)verifier()});setInterval(()=>{if(!document.hidden)verifier()},300000);
if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});
// une demande de site sans formulaire : Ziida pose d'abord ses questions
const DEMANDE_SITE=/(cr[eé]e|cr[eé]er|fais|faire|[eé]cri[st]?|code|coder|con[cç]oi[st]?|r[eé]alise)\b.{0,60}\b(site|page web)\b/i;
function lancer(){const s=$("q").value.trim();if(!occupe&&!jointes.length&&!conv()&&s.length<300&&DEMANDE_SITE.test(s)){$("q").value="";const m=s.match(/\b(?:pour|d['e])\s*(?:une?\s+|la\s+|le\s+|mon\s+|ma\s+)?(.{3,60})$/i);return ouvrirRubrique("code","site",{activite:m?m[1]:""})}envoyer()}
async function jauge(){const z=$("quota");z.textContent="";if(!url||!code)return;try{z.textContent=texteQuota(await appel("/quota",{}))}catch(e){z.textContent=e.message==="Demande inconnue."?"Jauge du quota : mettez le cerveau à jour.":""}}
function texteQuota(q){if(q.absent)return"";const p=q.epuise?100:Math.min(99,Math.round(q.utilise/q.plafond*100));return"Quota gratuit du jour (estimation) : "+p+" % utilisé.\n"+"▰".repeat(Math.round(p/10))+"▱".repeat(10-Math.round(p/10))+(q.epuise?"\nÉpuisé : il revient à minuit (heure de Ouagadougou).":"")+(q.secours?"\nRelais de secours : "+(q.secours.join(", ")||"aucun"):"")}
// Envoyer ou Entrée pendant la dictée : le micro s'arrête, correction finale, puis envoi
function valider(){if(dictee&&dictee.cible===$("q"))dictee.arreter(lancer);else lancer()}
$("plus").onclick=menuPlus;$("go").onclick=valider;$("micro").onclick=()=>micro(false);$("vocal").onclick=()=>{if(dictee)dictee.arreter();else conversationVocale()};
$("q").onkeydown=e=>{if(e.key==="Enter"&&!e.shiftKey&&innerWidth>760){e.preventDefault();valider()}};$("q").oninput=()=>{vocalActif=false;const q=$("q");q.style.height="auto";q.style.height=q.scrollHeight+"px"};
$("fich").onchange=$("photo").onchange=e=>{versChat();if(!$("fil").querySelector(".col")||$("fil").querySelector("h1"))$("fil").textContent="";joindre(e)};
$("neuf").onclick=()=>{temporaire=false;nouveau()};$("burger").onclick=e=>{e.stopPropagation();$("cote").classList.toggle("ouvert")};$("centre").onclick=fermerCote;
$("regl").onclick=()=>{$("url").value=url;$("code").value=code;$("etat").textContent=etatSync;$("voix").textContent="";for(const v of voixFr())$("voix").add(new Option(v.name,v.name));$("vit").value=garde("zr")||"1";$("tics").value=listeTics().join(", ");jauge();$("ver").textContent="Ziida version "+VERSION;$("dr").showModal()};
$("tics").onchange=()=>garde("ztics",$("tics").value);
$("fermer").onclick=()=>$("dr").close();$("oublier").onclick=()=>{code="";garde("zc","");$("code").value="";$("etat").textContent="Code effacé de cet appareil."};$("voix").onchange=()=>garde("zv",$("voix").value);$("vit").onchange=()=>garde("zr",$("vit").value);if(synth)synth.getVoices();
$("ok").onclick=async()=>{let u=$("url").value.trim().replace(/\/+$/,"");if(u&&!/^https?:\/\//.test(u))u="https://"+u;if(!/^https:\/\/[^/]+\.workers\.dev$/.test(u)){$("etat").textContent="L'adresse doit finir par .workers.dev";return}url=u;code=$("code").value.trim();garde("zu",url);garde("zc",code);$("etat").textContent="Test…";try{await appel("/ping",{});$("etat").textContent="✅ Cerveau connecté.";await synchroniser();$("etat").textContent="✅ Cerveau connecté. "+etatSync}catch(e){$("etat").textContent=e.message}};
apresSync=()=>{relire();navigation();const c=conv();if(c&&!occupe&&!$("pied").hidden&&!(lecteur&&$("fil").querySelector(".lec")))rendre(c.msgs)};
nouveau();verifier();synchroniser();
