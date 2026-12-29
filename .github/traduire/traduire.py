"""Traduit en espagnol les articles du blog Corée, avec un modèle libre qui tourne dans la machine de GitHub.

Règles : on ne touche jamais à un texte espagnol écrit ou corrigé à la main. Un texte traduit ici porte à côté
l'empreinte du français d'origine (« esAuto », « titreEsAuto », « legendeEsAuto ») : si le français change, il est retraduit.
  traduire.py reste          nombre de textes à traduire
  traduire.py traduire OUT   traduit et écrit les résultats dans OUT
  traduire.py poser OUT      range les résultats dans les articles, seulement là où le français n'a pas bougé
  traduire.py essai          traduit un petit texte et l'affiche"""
import glob, hashlib, json, os, re, sys, time, urllib.request

MODELE = os.environ.get('MODELE', 'translategemma:12b')
CONSIGNE = """You are a professional French (fr) to Spanish (es) translator. Your goal is to accurately convey the meaning and nuances of the original French text while adhering to Spanish grammar, vocabulary, and cultural sensitivities.
The text comes from the travel blog of a couple visiting South Korea, written in the first person plural: French "on" means "we" (nosotros), and sentences without a subject are about them. Use the Spanish of Spain, informal and lively, and keep proper nouns.
Produce only the Spanish translation, without any additional explanations or commentary. Please translate the following French text into Spanish:


"""
empreinte = lambda s: hashlib.sha256(s.strip().encode()).hexdigest()[:10]


def lire(f):
    with open(f, encoding='utf-8') as x: return json.load(x)


def champs(a):  # (objet, clé du français, clé de l'espagnol) pour tout ce qui se traduit dans un article
    yield a, 'titre', 'titreEs'
    for b in a.get('blocs', []): yield (b, 'v', 'es') if b.get('t') == 'texte' else (b, 'legende', 'legendeEs')


def a_faire(o, fr, es):
    s = (o.get(fr) or '').strip()
    if not s or not re.search(r'[^\W\d_]{2}', s): return False
    if not (o.get(es) or '').strip(): return True
    return es + 'Auto' in o and o[es + 'Auto'] != empreinte(s)


def articles():
    try:
        if lire('voyage-coree/contenu.json').get('traduire') is False: return
    except FileNotFoundError: return
    for f in sorted(glob.glob('voyage-coree/articles/*.json')): yield f, lire(f)


def demander(t, essai=0):
    corps = {'model': MODELE, 'stream': False, 'keep_alive': '30m', 'messages': [{'role': 'user', 'content': CONSIGNE + t}],
             'options': {'temperature': 0 if not essai else .4, 'seed': essai, 'num_ctx': 4096, 'num_predict': 2000}}
    r = urllib.request.Request('http://127.0.0.1:11434/api/chat', json.dumps(corps).encode(), {'Content-Type': 'application/json'})
    with urllib.request.urlopen(r, timeout=900) as x: s = json.load(x)['message']['content'].strip()
    if len(s) > 2 and s[0] + s[-1] in ('""', '«»', '“”', '**') and t[0] != s[0]: s = s[1:-1].strip()
    if '*' not in t: s = re.sub(r'\*+', '', s)
    if t.rstrip()[-1].isalnum() and s.endswith('.') and not s.endswith('..'): s = s[:-1]  # titres et légendes : pas de point ajouté
    return s


def morceau(t):
    for k in range(3):
        s = demander(t, k)
        if s and (len(t) < 40 or .5 < len(s) / len(t) < 1.9): return s
    raise ValueError('traduction inutilisable : ' + t[:60])


def texte(t):  # paragraphe par paragraphe, en gardant les retours à la ligne
    out = []
    for p in re.split(r'\n{2,}', t.strip()):
        s = morceau(p); n = p.count('\n')
        if n and s.count('\n') != n: s = '\n'.join(morceau(l) if l.strip() else l for l in p.split('\n'))
        out.append(re.sub(r'\n{2,}', '\n', s))
    return '\n\n'.join(out)


def traduire(sortie):
    faits, rates = [], 0
    for f, a in articles():
        for o, fr, es in champs(a):
            if not a_faire(o, fr, es): continue
            s = o[fr].strip(); debut = time.time()
            try: faits.append({'f': f, 'fr': fr, 'e': empreinte(s), 'es': texte(s)}); print(f'{f} {fr} : {len(s)} signes en {time.time() - debut:.0f} s', flush=True)
            except Exception as x: rates += 1; print(f'::warning::{f} {fr} : {x}', flush=True)
    with open(sortie, 'w', encoding='utf-8') as x: json.dump(faits, x, ensure_ascii=False)
    if rates and not faits: sys.exit(1)


def poser(entree):
    n = 0; dispo = {(x['f'], x['fr'], x['e']): x['es'] for x in lire(entree)}
    for f, a in articles():
        touche = False
        for o, fr, es in champs(a):
            t = a_faire(o, fr, es) and dispo.get((f, fr, empreinte(o[fr])))
            if t: o[es] = t; o[es + 'Auto'] = empreinte(o[fr]); touche = True; n += 1
        if touche:
            with open(f, 'w', encoding='utf-8') as x: x.write(json.dumps(a, ensure_ascii=False, indent=1) + '\n')
    print(n)


ESSAI = """Réveil à cinq heures, encore dans le brouillard du décalage horaire. On descend prendre un café au coin de la rue, et la patronne nous offre deux gâteaux de riz sans dire un mot.

Le Gyeongbokgung ouvre à neuf heures. On a loué des hanboks : Clara est superbe, moi j'ai l'air d'un rideau.
Demain, cap sur Busan en KTX !

Montée au Seoraksan sous la pluie : 800 marches, zéro vue, mais une mamie de 75 ans nous a doublés en claquettes. Du coup on s'est offert un jeon et du makgeolli en bas, histoire de se remettre. Franchement, ça valait le coup."""

if __name__ == '__main__':
    c = sys.argv[1]
    if c == 'reste': print(sum(a_faire(*x) for _, a in articles() for x in champs(a)))
    elif c == 'traduire': traduire(sys.argv[2])
    elif c == 'poser': poser(sys.argv[2])
    elif c == 'essai':
        t = time.time(); print(texte('Premiers pas à Séoul') + '\n\n' + texte(ESSAI) + '\n\n' + texte('La cour du palais, au lever du jour')); print(f'({time.time() - t:.0f} s)')
