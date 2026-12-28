// Sites de Ziida : Ziida propose le contenu, le client garde, modifie ou supprime ce qu'il veut.
const PAYS=[["Burkina Faso","226","FCFA"],["Côte d'Ivoire","225","FCFA"],["Mali","223","FCFA"],["Niger","227","FCFA"],["Sénégal","221","FCFA"],["Togo","228","FCFA"],["Bénin","229","FCFA"],["Guinée","224","GNF"],["Ghana","233","GHS"],["Nigéria","234","NGN"],["Cameroun","237","FCFA"],["Gabon","241","FCFA"],["Tchad","235","FCFA"],["Congo","242","FCFA"],["RD Congo","243","CDF"],["Centrafrique","236","FCFA"],["Mauritanie","222","MRU"],["Maroc","212","DH"],["Algérie","213","DA"],["Tunisie","216","DT"],["Kenya","254","KES"],["Rwanda","250","RWF"],["Afrique du Sud","27","ZAR"],["France","33","€"],["Belgique","32","€"],["Canada ou États-Unis","1","$"],["Autre (écrire l'indicatif avec +)","",""]];
const TYPES=["Boutique ou commerce","Restaurant ou alimentation","Services et artisans","Entreprise (site vitrine)","Événement","Portfolio d'artiste","École ou formation","Association, église ou communauté"];
const TEINTES={"Jaune":"#f2b705","Rouge sang":"#8a0f1f","Bleu nuit":"#10245c","Vert":"#0f6b45","Orange":"#d9640a","Noir":"#151515","Violet":"#56217a"};
const pays=n=>PAYS.find(p=>p[0]===n)||PAYS[0];
function numero(saisi,paysNom){const brut=String(saisi||"").trim();let n=brut.replace(/\D/g,"");if(!n)return"";const ind=pays(paysNom)[1];
if(brut.startsWith("+"))return n;if(brut.startsWith("00"))return n.slice(2);if(ind&&n.startsWith(ind)&&n.length>=ind.length+8)return n;
if(["33","32","233","234","212","213","254","27","250","243"].includes(ind))n=n.replace(/^0/,"");return ind+n}
const sites=()=>lire("zsites");
function enregistrerSite(s){const l=sites().filter(x=>x.id!==s.id);s.maj=Date.now();l.unshift(s);ecrire("zsites",l.slice(0,30))}
const imageDe=async id=>{if(!id)return"";if(actifsMemoire[id])return actifsMemoire[id];const it=await db("readonly",x=>x.get(id));return it?it.data:""};
async function garderPhoto(data,legende){let id=await garderImage(data,legende);if(!id){id="tmp-"+Math.random().toString(36).slice(2);actifsMemoire[id]=data}return id}
function formulaireSite(c,valeurs={}){
const val=formulaire(c,[S("type","Type de site",TYPES),S("pays","Pays",PAYS.map(p=>p[0])),T("nom","Nom"),T("activite","Activité (ex. quincaillerie)"),T("adresse","Adresse et ville"),T("tel","Téléphones (séparés par / )"),T("wa","WhatsApp pour les commandes"),T("email","E-mail"),T("horaires","Horaires"),A("produits","Vos produits ou services, un par ligne, avec le montant si vous voulez (facultatif)"),S("teinte","Couleur",Object.keys(TEINTES)),A("s","Autres informations")],valeurs);
const f=champsImages(c),p=el("p");c.appendChild(p);bouton(p,"Créer mon site",()=>creerSite(val(),f),"r");
const l=sites();if(l.length){c.appendChild(el("h3",null,"Mes sites"));for(const s of l){const d=el("div","ligne");d.appendChild(el("span",null,s.nom+" — "+quand(s.date)));bouton(d,"Modifier",()=>editeur(s.id));bouton(d,"Aperçu",async()=>apercu(await pageSite(s)));bouton(d,"✕",()=>{if(confirm("Supprimer ce site ?")){ecrire("zsites",sites().filter(x=>x.id!==s.id));ouvrirRubrique("code","site")}});c.appendChild(d)}}}
function lireJSON(t){try{return JSON.parse(t.slice(t.indexOf("{"),t.lastIndexOf("}")+1))}catch(e){return null}}
async function creerSite(v,f){if(!v.nom)return alert("Donnez au moins le nom.");if(occupe)return alert("Ziida travaille déjà.");
const c=page("Création de votre site","Ziida prépare le contenu…"),ac=new AbortController();occuper(ac);bouton(c,"■ Arrêter",()=>ac.abort());rubCourante="code";
const s={id:String(Date.now()),date:Date.now(),...v,slogan:"",apropos:"",articles:[],galerie:[]};delete s.produits;delete s.s;
try{
if(f.logo.files[0])s.logo=await garderPhoto(await reduire(f.logo.files[0],400,"image/png"),v.nom+" — logo");
for(const x of [...f.photos.files].slice(0,6))s.galerie.push(await garderPhoto(await reduire(x,900,"image/jpeg"),v.nom+" — photo"));
}catch(e){occuper(null);return alert("Une image est illisible : essayez une photo JPG ou PNG.")}
const siens=(v.produits||"").split("\n").map(x=>x.trim()).filter(Boolean).slice(0,30);
let d=null,panne="";
try{const r=await appel("/chat",{long:true,messages:[{role:"user",content:"Tu prépares le contenu d'un site. Type : "+v.type+". Nom : "+v.nom+". Activité : "+(v.activite||v.type)+". Pays : "+v.pays+". Précisions : "+(v.s||"aucune")+".\n"+(siens.length?"Articles du client (garde-les tous, sans en ajouter) :\n"+siens.join("\n"):"Propose 12 articles, produits ou services typiques et concrets de cette activité, répartis en 3 ou 4 catégories.")+"\nRéponds uniquement par un objet JSON : {\"slogan\":\"…\",\"apropos\":\"2 phrases\",\"titre\":\"titre de la liste\",\"articles\":[{\"nom\":\"…\",\"categorie\":\"…\",\"description\":\"une courte phrase\",\"montant\":\"seulement s'il est donné par le client, sinon vide\",\"visuel\":\"description de la photo de l'objet\"}]}. N'invente aucun montant, avis, date, ancienneté ni promesse."}]},ac.signal);d=lireJSON(sansSources(r.texte))}catch(e){panne=e.message}
if(ac.signal.aborted){occuper(null);return ouvrirRubrique("code","site",v)}
if(!d||!Array.isArray(d.articles)){if(!siens.length){occuper(null);alert("Ziida n'a pas pu préparer le contenu. "+(panne||"Réessayez."));return ouvrirRubrique("code","site",v)}d={articles:siens.map(x=>({nom:x}))}}
s.slogan=String(d.slogan||"").slice(0,160);s.apropos=String(d.apropos||"").slice(0,600);s.titre=String(d.titre||"Nos produits et services").slice(0,60);
s.articles=d.articles.slice(0,30).map((a,i)=>({id:s.id+"-"+i,nom:String(a.nom||"").slice(0,80),categorie:String(a.categorie||"").slice(0,40),description:String(a.description||"").slice(0,200),montant:siens.length||/\d/.test(v.produits||"")?String(a.montant||"").slice(0,30):"",visuel:String(a.visuel||a.nom||"").slice(0,200),img:"",propre:false})).filter(a=>a.nom);
enregistrerSite(s);occuper(null);await editeur(s.id);illustrerSite(s.id)}
async function illustration(a,signal){const d=await appel("/image",{prompt:"Photo de catalogue, réaliste, objet seul bien cadré sur fond clair, sans aucun texte ni marque : "+a.visuel},signal);
const i=await chargerImage("data:image/jpeg;base64,"+d.image);return cadrer(i,4,3,420).toDataURL("image/jpeg",.8)}
let siteOuvert=null,illustrationEnCours=false;
async function illustrerSite(id){if(illustrationEnCours)return;illustrationEnCours=true;const faits=new Set();
for(;;){let s=sites().find(x=>x.id===id);const a=s&&s.articles.slice(0,12).find(x=>!x.img&&!faits.has(x.id));if(!a)break;faits.add(a.id);
const info=$("etatSite");if(info&&siteOuvert===id)info.textContent="Illustrations provisoires : "+faits.size+" en cours…";
try{const img=await garderPhoto(await illustration(a),a.nom);s=sites().find(x=>x.id===id);const b=s&&s.articles.find(x=>x.id===a.id);if(!b)continue;if(!b.img){b.img=img;enregistrerSite(s)}const v=$("v_"+a.id);if(v&&siteOuvert===id)v.src=await imageDe(b.img)}
catch(e){const i=$("etatSite");if(i&&siteOuvert===id)i.textContent="Illustrations interrompues : "+e.message;illustrationEnCours=false;return}}
illustrationEnCours=false;const info=$("etatSite");if(info&&siteOuvert===id)info.textContent="Illustrations prêtes. Remplacez-les par vos propres photos quand vous voulez."}
function choisirPhoto(suite){const i=el("input");i.type="file";i.accept="image/*";i.hidden=true;document.body.appendChild(i);i.onchange=async()=>{try{await suite(i.files[0])}catch(e){alert("Photo illisible : essayez JPG ou PNG.")}i.remove()};i.click()}
async function editeur(id){const s=sites().find(x=>x.id===id);if(!s)return;siteOuvert=id;rubCourante="code";
const c=page("Mon site — "+s.nom,"Gardez, modifiez ou supprimez. Tout est enregistré automatiquement.");
const maj=f=>{const x=sites().find(y=>y.id===id);f(x);enregistrerSite(x)};
const barre=el("div","a");c.appendChild(barre);
bouton(barre,"👁 Aperçu",async()=>apercu(await pageSite(sites().find(x=>x.id===id))),"r");
bouton(barre,"Télécharger le site",async()=>fichierTexte(await pageSite(sites().find(x=>x.id===id)),"site.html","text/html"));
bouton(barre,"← Mes sites",()=>ouvrirRubrique("code","site"));
const etat=el("p","bientot");etat.id="etatSite";c.appendChild(etat);
const champ=(z,libelle,valeur,suite,long)=>{const lab=el("label",null,libelle),e=el(long?"textarea":"input");e.value=valeur||"";e.setAttribute("aria-label",libelle);e.onchange=()=>suite(e.value.trim());z.append(lab,e);return e};
for(const [k,l,long] of [["nom","Nom"],["slogan","Slogan"],["apropos","Présentation (à relire)",true],["titre","Titre de la liste"],["adresse","Adresse"],["tel","Téléphones"],["wa","WhatsApp"],["email","E-mail"],["horaires","Horaires"]])champ(c,l,s[k],v=>maj(x=>x[k]=v),long);
const teinte=el("select");Object.keys(TEINTES).forEach(t=>teinte.add(new Option(t,t)));teinte.value=s.teinte;teinte.onchange=()=>maj(x=>x.teinte=teinte.value);c.append(el("label",null,"Couleur"),teinte);
const p=el("div","a");c.appendChild(p);bouton(p,s.logo?"Changer le logo":"Ajouter un logo",()=>choisirPhoto(async f=>{const img=await garderPhoto(await reduire(f,400,"image/png"),s.nom+" — logo");maj(x=>x.logo=img);editeur(id)}));
bouton(p,"Ajouter une photo du lieu ("+s.galerie.length+")",()=>choisirPhoto(async f=>{const img=await garderPhoto(await reduire(f,900,"image/jpeg"),s.nom+" — photo");maj(x=>x.galerie.push(img));editeur(id)}));
if(s.galerie.length)bouton(p,"Retirer les photos du lieu",()=>{maj(x=>x.galerie=[]);editeur(id)});
c.appendChild(el("h3",null,"Articles ("+s.articles.length+")"));
const g=el("div","grille");c.appendChild(g);
for(const a of s.articles){const d=el("div","carte art"),img=el("img");img.id="v_"+a.id;img.alt=a.nom;const data=await imageDe(a.img);if(data)img.src=data;d.appendChild(img);
const art=f=>maj(x=>{const y=x.articles.find(z=>z.id===a.id);if(y)f(y)});
champ(d,"Article",a.nom,v=>art(y=>y.nom=v));champ(d,"Montant ("+(pays(s.pays)[2]||"devise")+")",a.montant,v=>art(y=>y.montant=v));champ(d,"Catégorie",a.categorie,v=>art(y=>y.categorie=v));champ(d,"Description",a.description,v=>art(y=>y.description=v),true);
const act=el("div","a");d.appendChild(act);
bouton(act,"📷 Ma photo",()=>choisirPhoto(async f=>{const n=await garderPhoto(await reduire(f,600,"image/jpeg"),a.nom);art(y=>{y.img=n;y.propre=true});img.src=await imageDe(n)}));
bouton(act,"↻ Illustration",async b=>{b.disabled=true;b.textContent="…";try{const x=sites().find(y=>y.id===id).articles.find(y=>y.id===a.id);const n=await garderPhoto(await illustration(x),x.nom);art(y=>{y.img=n;y.propre=false});img.src=await imageDe(n)}catch(e){alert(e.message)}b.disabled=false;b.textContent="↻ Illustration"});
bouton(act,"🗑 Supprimer",()=>{maj(x=>x.articles=x.articles.filter(z=>z.id!==a.id));d.remove()});
g.appendChild(d)}
bouton(c,"＋ Ajouter un article",()=>{const nom=prompt("Nom de l'article ou du service");if(!nom)return;maj(x=>x.articles.push({id:id+"-"+Date.now(),nom,categorie:"",description:"",montant:"",visuel:nom,img:"",propre:false}));editeur(id)})}
async function pageSite(s){const e=echappe,col=TEINTES[s.teinte]||"#10245c",clair=["Jaune","Orange"].includes(s.teinte),sur=clair?"#141414":"#ffffff",accent=s.teinte==="Jaune"?"#8a6500":col,dev=pays(s.pays)[2];
const wa=numero(s.wa,s.pays),lienWa=t=>"https://wa.me/"+wa+"?text="+encodeURIComponent(t);
const ext=(h,t,cls)=>'<a'+(cls?' class="'+cls+'"':"")+' href="'+e(h)+'" target="_blank" rel="noopener noreferrer">'+t+"</a>";
const cats=[...new Set(s.articles.map(a=>a.categorie||""))];let liste="",illus=false;
for(const k of cats){if(k)liste+="<h3>"+e(k)+"</h3>";liste+='<div class="g">';for(const a of s.articles.filter(x=>(x.categorie||"")===k)){const img=await imageDe(a.img);if(img&&!a.propre)illus=true;const m=a.montant?a.montant+(/^[\d\s.,]+$/.test(a.montant)&&dev?" "+dev:""):"";
liste+='<div class="c">'+(img?'<img src="'+img+'" alt="'+e(a.nom)+'">':"")+"<div><b>"+e(a.nom)+"</b>"+(a.description?"<p>"+e(a.description)+"</p>":"")+(m?"<em>"+e(m)+"</em>":"")+(wa?ext(lienWa("Bonjour "+s.nom+", je suis intéressé par : "+a.nom+(m?" ("+m+")":"")),"Commander","b"):"")+"</div></div>"}liste+="</div>"}
const logo=await imageDe(s.logo);let photos="";for(const p of s.galerie){const i=await imageDe(p);if(i)photos+='<img src="'+i+'" alt="">'}
const tels=(s.tel||"").split(/[\/;,]/).map(x=>x.trim()).filter(Boolean).map(x=>'<a href="tel:+'+numero(x,s.pays)+'">'+e(x)+"</a>").join(" / ");
const contact=[s.adresse&&"📍 "+ext("https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(s.adresse+", "+s.pays),e(s.adresse)),tels&&"📞 "+tels,s.email&&'✉️ <a href="mailto:'+e(s.email)+'">'+e(s.email)+"</a>",s.horaires&&"🕘 "+e(s.horaires)].filter(Boolean).map(x=>"<p>"+x+"</p>").join("");
return '<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+e(s.nom)+'</title><style>*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;font:16px/1.55 "Segoe UI",Roboto,Arial,sans-serif;color:#1b1b1f;background:#fafafa}header{background:'+col+";color:"+sur+';text-align:center;padding:34px 16px}header img{height:88px;max-width:70%;object-fit:contain;background:#fff;border-radius:14px;padding:6px}h1{margin:8px 0 0;font-size:clamp(26px,6vw,42px)}nav{position:sticky;top:0;background:#fff;box-shadow:0 1px 6px #0002;text-align:center;padding:10px;z-index:2}nav a{margin:0 10px;color:#222;text-decoration:none;font-weight:600}section{max-width:1040px;margin:auto;padding:26px 16px}h2{color:'+accent+';margin:0 0 12px}h3{margin:22px 0 10px}.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:14px}.c{background:#fff;border-radius:14px;overflow:hidden;box-shadow:0 2px 10px #0001;display:flex;flex-direction:column}.c>img{width:100%;aspect-ratio:4/3;object-fit:cover}.c>div{padding:12px;display:flex;flex-direction:column;gap:6px;flex:1}.c p{margin:0;color:#555;font-size:14px}em{font-style:normal;font-weight:700}.b{display:inline-block;margin-top:auto;background:'+col+";color:"+sur+';padding:9px 16px;border-radius:9px;text-decoration:none;font-weight:700;text-align:center}.ph{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px}.ph img{width:100%;border-radius:12px}footer{background:#17171b;color:#ddd;text-align:center;padding:18px;font-size:13px}a{color:inherit}</style></head><body><header>'+(logo?'<img src="'+logo+'" alt="Logo"><br>':"")+"<h1>"+e(s.nom)+"</h1>"+(s.slogan?"<p>"+e(s.slogan)+"</p>":"")+"</header><nav><a href=\"#l\" onclick=\"document.getElementById('l').scrollIntoView();return false\">"+e(s.titre||"Catalogue")+"</a><a href=\"#c\" onclick=\"document.getElementById('c').scrollIntoView();return false\">Contact</a></nav>"+(s.apropos?"<section><h2>Qui sommes-nous</h2><p>"+e(s.apropos)+"</p></section>":"")+(photos?'<section><div class="ph">'+photos+"</div></section>":"")+'<section id="l"><h2>'+e(s.titre||"Catalogue")+"</h2>"+liste+(illus?"<p><small>Certaines images sont des illustrations, non les articles exacts.</small></p>":"")+'</section><section id="c"><h2>Contact</h2>'+contact+(wa?ext(lienWa("Bonjour "+s.nom),"Écrire sur WhatsApp","b"):"")+"</section><footer>"+e(s.nom)+" · "+e(s.pays)+"</footer></body></html>"}
