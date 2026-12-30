// Outils communs à Ziida (site et tour de contrôle)
const $=i=>document.getElementById(i);
const garde=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k)||"";localStorage.setItem(k,v)}catch(e){return""}};
const lire=(k,d=[])=>{try{return JSON.parse(garde(k))||d}catch(e){return d}};
const CLES=["zmem","zproj","zskill","zf","zcomptes","zboutique","zsites","zpers"];
const dater=k=>{const d=lire("zdates",{});d[k]=Date.now();garde("zdates",JSON.stringify(d));planifier()};
const ecrire=(k,v)=>{garde(k,JSON.stringify(v));if(CLES.includes(k))dater(k)};
let url=garde("zu"),code=garde("zc");
const theme=()=>document.documentElement.dataset.theme=garde("zt")||"sombre";theme();
function el(tag,cls,texte){const e=document.createElement(tag);if(cls)e.className=cls;if(texte!==undefined)e.textContent=texte;return e}
function bouton(z,n,f,cls){const b=el("button",cls,n);b.type="button";b.onclick=()=>f(b);z.appendChild(b);return b}
function telecharger(lien,nom){const a=el("a");a.href=lien;a.download=nom;document.body.appendChild(a);a.click();a.remove()}
const fichierTexte=(t,nom,type="text/plain")=>telecharger(URL.createObjectURL(new Blob([t],{type:type+";charset=utf-8"})),nom);
async function poster(chemin,corps,signal){if(!url||!code)throw new Error("Mon cerveau n'est pas encore branché : ouvrez ⚙ et entrez l'adresse et le code.");
try{return await fetch(url+chemin,{method:"POST",headers:{"Content-Type":"application/json","X-Code":code},body:JSON.stringify(corps),signal})}catch(e){if(e.name==="AbortError")throw new Error("Demande arrêtée.");const x=new Error("Cerveau injoignable. Vérifiez internet et l'adresse dans ⚙.");x.coupure=true;throw x}}
async function appel(chemin,corps,signal){const r=await poster(chemin,corps,signal);
const d=await r.json().catch(()=>({}));
if(d.accord===true&&!corps.accord){if(!confirm("Image ou vidéo réaliste d'une personne vivante.\n\nOK = « J'ai son accord »."))throw new Error("Sans son accord, demandez plutôt un dessin ou une bande dessinée : c'est libre.");return appel(chemin,{...corps,accord:true},signal)}
if(!r.ok||d.erreur)throw new Error(d.erreur||"Erreur "+r.status);return d}
// réponse qui s'écrit au fur et à mesure ; un ancien cerveau répond d'un bloc, ce qui reste accepté
async function appelDirect(corps,signal,voir){const r=await poster("/chat",{...corps,flux:true},signal);
if(!/event-stream/.test(r.headers.get("Content-Type")||"")){const d=await r.json().catch(()=>({}));if(!r.ok||d.erreur)throw new Error(d.erreur||"Erreur "+r.status);return d}
const lecteur=r.body.getReader(),dec=new TextDecoder();let reste="",texte="",fin=null;
try{for(;;){const {done,value}=await lecteur.read();if(done)break;const blocs=(reste+dec.decode(value,{stream:true})).split("\n\n");reste=blocs.pop();for(const b of blocs){if(!b.startsWith("data:"))continue;const j=JSON.parse(b.slice(5));if(j.erreur)throw new Error(j.erreur);if(j.fin)fin=j.fin;else if(j.t){texte+=j.t;voir(texte)}}}}
catch(e){if(signal&&signal.aborted)throw new Error("Demande arrêtée.");if(!fin){e.coupure=e.name==="TypeError";throw e}}
if(!fin){const e=new Error("La connexion a été coupée.");e.coupure=true;throw e}return fin}
const echappe=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
// Mise en forme des réponses (titres, listes, tableaux, code, liens) — tout est échappé d'abord
function enLigne(s){return echappe(s).replace(/`([^`]+)`/g,"<code>$1</code>").replace(/\*\*([^*]+)\*\*/g,"<b>$1</b>").replace(/(^|[^*\w])\*([^*\n]+)\*(?!\w)/g,"$1<i>$2</i>").replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g,'<a href="$2" target="_blank" rel="noopener">$1</a>').replace(/(^|[\s(])(https?:\/\/[^\s<]+)/g,'$1<a href="$2" target="_blank" rel="noopener">$2</a>')}
function miseEnForme(src){const L=String(src).replace(/\r/g,"").split("\n");let h="",liste="",para=[];
const clore=()=>{if(para.length){h+="<p>"+para.join("<br>")+"</p>";para=[]}if(liste){h+="</"+liste+">";liste=""}};
for(let i=0;i<L.length;i++){const l=L[i];let m;
if(/^\s*```/.test(l)){clore();const c=[];while(++i<L.length&&!/^\s*```/.test(L[i]))c.push(L[i]);h+='<pre data-lang="'+echappe(l.trim().slice(3))+'"><code>'+echappe(c.join("\n"))+"</code></pre>";continue}
if(/^\s*\|.*\|\s*$/.test(l)){clore();const rangs=[];for(;i<L.length&&/^\s*\|.*\|\s*$/.test(L[i]);i++)if(!/^[\s|:-]+$/.test(L[i]))rangs.push(L[i].trim().slice(1,-1).split("|"));i--;h+="<table>"+rangs.map((r,k)=>"<tr>"+r.map(c=>{const t=k?"td":"th";return"<"+t+">"+enLigne(c.trim())+"</"+t+">"}).join("")+"</tr>").join("")+"</table>";continue}
if(m=l.match(/^(#{1,6})\s+(.*)/)){clore();const n=Math.min(4,Math.max(2,m[1].length));h+="<h"+n+">"+enLigne(m[2])+"</h"+n+">";continue}
if(m=l.match(/^\s*([-*•]|\d+[.)])\s+(.*)/)){const t=/\d/.test(m[1])?"ol":"ul";if(para.length||liste!==t){clore();liste=t;h+=t==="ol"?'<ol start="'+parseInt(m[1])+'">':"<ul>"}h+="<li>"+enLigne(m[2])+"</li>";continue}
if(!l.trim()||/^\s*---+\s*$/.test(l)){clore();continue}
if(liste)clore();para.push(enLigne(l))}
clore();return h}
// ---- même mémoire sur tous les appareils (rangement « DONNEES » du cerveau) ----
let minuterie=null,enSync=false,etatSync="",apresSync=()=>{};
function planifier(){clearTimeout(minuterie);minuterie=setTimeout(synchroniser,3000)}
function fusionner(a,b){const supp=[...new Set([...(a.supp||[]),...(b.supp||[])])].slice(-500);const par=new Map();
for(const c of [...(b.convs||[]),...(a.convs||[])]){const x=par.get(c.id);if(!x||(c.maj||0)>(x.maj||0))par.set(c.id,c)}
const convs=[...par.values()].filter(c=>!supp.includes(c.id)).sort((x,y)=>(y.maj||0)-(x.maj||0)||String(y.id).localeCompare(String(x.id))).slice(0,500);
const cles={},dates={};for(const k of CLES){const da=(a.dates||{})[k]||0,db=(b.dates||{})[k]||0,va=(a.cles||{})[k],vb=(b.cles||{})[k];const prendA=va!==undefined&&(vb===undefined||da>=db);cles[k]=prendA?va:vb;dates[k]=prendA?da:db}
const imgs=new Map();for(const i of [...(b.imgs||[]),...(a.imgs||[])])if(!supp.includes(i.id))imgs.set(i.id,i);
return{supp,convs,cles,dates,imgs:[...imgs.values()].sort((x,y)=>x.id.localeCompare(y.id)).slice(-200)}}
const etatLocal=()=>{const cles={};for(const k of CLES){const v=garde(k);if(v)cles[k]=v}return{supp:lire("zsupp"),convs:lire("zconv"),cles,dates:lire("zdates",{}),imgs:[]}};
const travaille=()=>typeof occupe!=="undefined"&&occupe;
async function synchroniser(){if(travaille())return planifier();if(enSync||!url||!code)return;enSync=true;
try{const r=await appel("/sync",{});if(r.absent){etatSync="Synchronisation pas encore activée dans Cloudflare.";enSync=false;return}
const loin=r.etat||{};let ici=etatLocal();const mes=typeof listeImages==="function"?await listeImages():[];ici.imgs=mes.map(x=>({id:x.id,legende:x.legende,date:x.date}));
let tout=fusionner(ici,loin);
// images : envoyer celles qui manquent au loin, recevoir celles qui manquent ici (6 à la fois)
const auLoin=new Set((loin.imgs||[]).map(x=>x.id)),iciIds=new Set(mes.map(x=>x.id));let n=0;
const envoyees=new Set(auLoin);for(const x of mes)if(!auLoin.has(x.id)&&!tout.supp.includes(x.id)&&n<6){await appel("/img",{id:x.id,data:x.data});envoyees.add(x.id);n++}
let recues=0;if(typeof poserImage==="function")for(const x of tout.imgs)if(!iciIds.has(x.id)&&envoyees.has(x.id)&&recues<6){const d=await appel("/img",{id:x.id});if(d.data){await poserImage({...x,data:d.data});recues++}}
if(typeof oterImage==="function")for(const x of mes)if(tout.supp.includes(x.id))await oterImage(x.id);
// relire juste avant d'écrire : rien de ce qui a été saisi pendant le transfert n'est perdu
if(travaille()){enSync=false;return planifier()}
ici=etatLocal();tout=fusionner(ici,tout);tout.imgs=tout.imgs.filter(x=>envoyees.has(x.id));
const avant=JSON.stringify(ici.convs)+JSON.stringify(ici.cles);
garde("zsupp",JSON.stringify(tout.supp));garde("zdates",JSON.stringify(tout.dates));for(const k in tout.cles)if(tout.cles[k]!==undefined)garde(k,tout.cles[k]);
garde("zconv",JSON.stringify(tout.convs));
if(JSON.stringify(fusionner(loin,{}))!==JSON.stringify(tout))await appel("/sync",{etat:tout});
etatSync="Synchronisé à "+new Date().toLocaleTimeString("fr-FR");
if(recues||avant!==JSON.stringify(tout.convs)+JSON.stringify(tout.cles))apresSync();
}catch(e){etatSync="Synchronisation impossible : "+e.message}enSync=false}
document.addEventListener("visibilitychange",()=>{if(!document.hidden)synchroniser()});setInterval(()=>{if(!document.hidden)synchroniser()},90000);
