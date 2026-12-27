// Ziida — le « cerveau » (Cloudflare Worker). Liaison Workers AI : AI. Secret : CODE. Facultatif : GROQ_KEY.
const TEXTE = ["@cf/google/gemma-4-26b-a4b-it", "@cf/openai/gpt-oss-120b", "@cf/openai/gpt-oss-20b", "@cf/meta/llama-3.3-70b-instruct-fp8-fast"];
const CONSIGNE = `Tu es Ziida, assistant africain créé par Roi à Ouagadougou. Réponds en français simple, sauf demande contraire. Sois honnête : dis quand tu ne sais pas, et n'invente ni faits ni sources. Tu n'as pas accès à internet ici. Refuse : nudité et contenu sexuel ; armes, explosifs, drogues, agents dangereux ; imitation d'une personne réelle sans son accord ; arnaques et piratage.`;
const INTERDIT = /\b(nu|nue|nus|nues|nudit[eé]\w*|nude|naked|topless|porn\w*|sex\w*|seins?|breasts?|genital\w*|g[eé]nita\w*|d[eé]shabill\w*|undress\w*|lingerie|[eé]rot\w*)\b/i;
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "Content-Type,X-Code", "Access-Control-Allow-Methods": "POST,OPTIONS" };
const rep = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });

function lire(r) {
  if (!r) return "";
  if (typeof r.response === "string") return r.response;
  const c = r.choices?.[0]?.message?.content;
  if (c) return c;
  return (r.output || []).filter(o => o.type === "message").flatMap(o => o.content || []).map(c => c.text || "").join("");
}

async function parler(env, messages) {
  let erreur = "";
  for (const m of TEXTE) {
    try {
      const t = lire(await env.AI.run(m, { messages, max_tokens: 2048 }));
      if (t.trim()) return { texte: t.trim(), relais: m.split("/").pop() };
    } catch (e) { erreur = String(e.message || e); }
  }
  if (env.GROQ_KEY) {
    const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST", headers: { Authorization: "Bearer " + env.GROQ_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ model: "openai/gpt-oss-120b", messages, max_tokens: 2048 }) });
    if (r.ok) return { texte: lire(await r.json()), relais: "groq" };
    erreur = "Groq " + r.status;
  }
  throw new Error(erreur || "aucun relais de texte");
}

async function dessiner(env, prompt) {
  try {
    const r = await env.AI.run("@cf/black-forest-labs/flux-1-schnell", { prompt, steps: 4 });
    if (r.image) return r.image;
  } catch (e) { if (/nsfw|3030/i.test(String(e.message))) throw e; }
  const f = new FormData(); f.append("prompt", prompt);
  const x = new Response(f);
  const r = await env.AI.run("@cf/black-forest-labs/flux-2-klein-4b", { multipart: { body: x.body, contentType: x.headers.get("content-type") } });
  return r.image;
}

export default {
  async fetch(req, env) {
    if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
    if (req.method !== "POST") return rep({ ok: "Le cerveau de Ziida est en marche." });
    if (!env.CODE || req.headers.get("X-Code") !== env.CODE) return rep({ erreur: "Code d'accès incorrect." }, 401);
    if (!env.AI) return rep({ erreur: "La liaison « AI » manque dans Cloudflare." }, 500);
    const chemin = new URL(req.url).pathname;
    try {
      const d = await req.json();
      if (chemin === "/ping") return rep({ ok: true });
      if (chemin === "/chat") {
        const h = (d.messages || []).slice(-12).filter(m => m.role === "user" || m.role === "assistant")
          .map(m => ({ role: m.role, content: String(m.content).slice(0, 12000) }));
        return rep(await parler(env, [{ role: "system", content: CONSIGNE }, ...h]));
      }
      if (chemin === "/image") {
        const p = String(d.prompt || "").slice(0, 1500);
        if (INTERDIT.test(p)) return rep({ erreur: "Image refusée : ni nudité ni contenu sexuel." }, 400);
        const t = (await parler(env, [
          { role: "system", content: "Translate this image request into one detailed English image prompt. Keep African people, places and culture as described. If it asks for nudity, sexual content, gore, or a real named person, answer only REFUS. Output only the prompt." },
          { role: "user", content: p }])).texte;
        if (/^\W*REFUS/.test(t) || INTERDIT.test(t)) return rep({ erreur: "Image refusée par les règles de Ziida." }, 400);
        return rep({ image: await dessiner(env, t.slice(0, 2000)) });
      }
      if (chemin === "/transcrire") {
        const r = await env.AI.run("@cf/openai/whisper-large-v3-turbo", { audio: String(d.audio || ""), language: "fr" });
        return rep({ texte: r.text || "" });
      }
      return rep({ erreur: "Demande inconnue." }, 404);
    } catch (e) {
      const m = String(e.message || e);
      return rep({ erreur: /neuron|quota|limit|4006|429/i.test(m) ? "Quota gratuit du jour atteint. Réessayez demain." : "Le relais a échoué : " + m.slice(0, 200) }, 502);
    }
  }
};
