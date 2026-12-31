/* Écrit dans le dépôt du blog par l'API GitHub. Tout part en un seul enregistrement : rien n'est en ligne à moitié. */
const GH = (() => {
  const OWNER = 'elias75015', REPO = 'elias75015.github.io', BRANCH = 'master', ROOT = 'voyage-coree/', KEY = '2m-coree-cle';
  const FORME = /^github_pat_\w{20,}$/; // seulement une clé limitée à un dépôt : les anciennes clés « ghp_ » ouvrent tout le compte
  const cle = () => { try { const k = localStorage.getItem(KEY) || ''; if (!k || FORME.test(k)) return k; localStorage.removeItem(KEY); } catch {} return ''; };
  class Souci extends Error { constructor(msg, code) { super(msg); this.code = code; } }

  async function api(path, {method = 'GET', body, raw, key = cle()} = {}) {
    let r;
    try {
      r = await fetch(`https://api.github.com/repos/${OWNER}/${REPO}${path}`, {method, cache: 'no-store', signal: AbortSignal.timeout(method === 'POST' && path === '/git/blobs' ? 120000 : 30000),
        headers: {Authorization: 'Bearer ' + key, Accept: raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', ...(body ? {'Content-Type': 'application/json'} : {})}, body: body && JSON.stringify(body)});
    } catch { throw new Souci('Pas de réseau, ou trop faible. Rien n’est perdu : réessaie plus tard.', 'reseau'); }
    if (r.ok) return raw ? r.text() : r.status === 204 ? null : r.json();
    const t = await r.json().catch(() => ({}));
    if (r.status === 401) throw new Souci('La clé GitHub est refusée : elle a sans doute expiré. Crée-en une nouvelle dans Réglages.', 'cle');
    if (r.status === 429 || r.status === 403 && /rate limit/i.test(t.message || '')) throw new Souci('GitHub demande une pause. Réessaie dans quelques minutes.', 'pause');
    if (r.status === 403 || r.status === 404 && method !== 'GET') throw new Souci('La clé n’a pas le droit d’écrire dans le blog. Vérifie « Contents : Read and write » et le dépôt choisi.', 'droit');
    throw new Souci(`GitHub a répondu : ${t.message || r.status}`, r.status);
  }
  const base64 = blob => new Promise((ok, no) => { const f = new FileReader(); f.onload = () => ok(f.result.slice(f.result.indexOf(',') + 1)); f.onerror = () => no(f.error); f.readAsDataURL(blob); });
  const envoyer = async blob => (await api('/git/blobs', {method: 'POST', body: {content: await base64(blob), encoding: 'base64'}})).sha;
  const lire = async (path, ref = BRANCH) => { try { return JSON.parse(await api(`/contents/${ROOT}${path}?ref=${ref}`, {raw: true})); } catch (e) { if (e.code === 404) return null; throw e; } };

  // vérifie que la clé lit et écrit : un petit objet isolé, sans effet sur le site
  async function essayer(key) { await api('', {key}); await api('/git/blobs', {method: 'POST', key, body: {content: 'essai', encoding: 'utf-8'}}); }

  /* prepare(contenu) reçoit la version en ligne à l'instant et rend {fichiers:{chemin: texte|{sha}}, effacer:[chemins], message} */
  async function publier(prepare) {
    for (let k = 0; ; k++) {
      const head = (await api(`/git/ref/heads/${BRANCH}`)).object.sha, tree = (await api(`/git/commits/${head}`)).tree.sha, contenu = await lire('contenu.json', head);
      if (!contenu) throw new Souci('Le fichier du blog est introuvable dans le dépôt.', 'contenu');
      const {fichiers, effacer, message} = await prepare(contenu);
      const items = Object.entries({...fichiers, 'contenu.json': JSON.stringify(contenu, null, 1) + '\n'}).map(([p, v]) => ({path: ROOT + p, mode: '100644', type: 'blob', ...(typeof v === 'string' ? {content: v} : {sha: v.sha})}));
      const make = extra => api('/git/trees', {method: 'POST', body: {base_tree: tree, tree: [...items, ...extra]}});
      let neuf;
      try { neuf = await make(effacer.map(p => ({path: ROOT + p, mode: '100644', type: 'blob', sha: null}))); }
      catch (e) { if (e.code !== 422 || !effacer.length) throw e; neuf = await make([]); } // un fichier à effacer n'existait déjà plus
      const c = await api('/git/commits', {method: 'POST', body: {message, tree: neuf.sha, parents: [head]}});
      try { await api(`/git/refs/heads/${BRANCH}`, {method: 'PATCH', body: {sha: c.sha, force: false}}); return contenu; }
      catch (e) { if (e.code !== 422 || k >= 4) throw e; } // quelqu'un a publié entre-temps : on repart de sa version
    }
  }
  return {api, lire, envoyer, essayer, publier, cle, FORME, garder: k => localStorage.setItem(KEY, k), oublier: () => localStorage.removeItem(KEY), Souci, OWNER, REPO};
})();
