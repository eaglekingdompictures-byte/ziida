// Outils communs à Ziida (site et tour de contrôle)
const $=i=>document.getElementById(i);
const garde=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k)||"";localStorage.setItem(k,v)}catch(e){return""}};
const lire=(k,d=[])=>{try{return JSON.parse(garde(k))||d}catch(e){return d}};
const ecrire=(k,v)=>garde(k,JSON.stringify(v));
let url=garde("zu"),code=garde("zc");
function el(tag,cls,texte){const e=document.createElement(tag);if(cls)e.className=cls;if(texte!==undefined)e.textContent=texte;return e}
function bouton(z,n,f,cls){const b=el("button",cls,n);b.type="button";b.onclick=()=>f(b);z.appendChild(b);return b}
function telecharger(lien,nom){const a=el("a");a.href=lien;a.download=nom;document.body.appendChild(a);a.click();a.remove()}
const fichierTexte=(t,nom,type="text/plain")=>telecharger(URL.createObjectURL(new Blob([t],{type:type+";charset=utf-8"})),nom);
async function appel(chemin,corps,signal){if(!url||!code)throw new Error("Mon cerveau n'est pas encore branché : ouvrez ⚙ et entrez l'adresse et le code.");
let r;try{r=await fetch(url+chemin,{method:"POST",headers:{"Content-Type":"application/json","X-Code":code},body:JSON.stringify(corps),signal})}catch(e){if(e.name==="AbortError")throw new Error("Demande arrêtée.");throw new Error("Cerveau injoignable. Vérifiez internet et l'adresse dans ⚙.")}
const d=await r.json().catch(()=>({}));if(!r.ok||d.erreur)throw new Error(d.erreur||"Erreur "+r.status);return d}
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
