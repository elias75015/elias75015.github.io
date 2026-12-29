"""Traduit en espagnol les articles du blog Corée, avec un modèle libre qui tourne dans la machine de GitHub.

Règles : on ne touche jamais à un texte espagnol écrit ou corrigé à la main. Un texte traduit ici porte à côté
l'empreinte du français d'origine (« esAuto », « titreEsAuto », « legendeEsAuto ») : si le français change, il est retraduit.
  traduire.py reste          nombre de textes à traduire
  traduire.py traduire OUT   traduit et écrit les résultats dans OUT
  traduire.py poser OUT      range les résultats dans les articles, seulement là où le français n'a pas bougé
  traduire.py essai          traduit un petit texte et l'affiche"""
import difflib, glob, hashlib, json, os, re, sys, time, unicodedata, urllib.request

MODELE = os.environ.get('MODELE', 'translategemma:12b')
TETE = """You are a professional French (fr) to Spanish (es) translator. Your goal is to accurately convey the meaning and nuances of the original French text while adhering to Spanish grammar, vocabulary, and cultural sensitivities.
"""
RECIT = """The text comes from the travel blog of a couple visiting South Korea: French "on" means "we" (nosotros). Use the Spanish of Spain, address readers as "vosotros", and keep proper nouns. Translate faithfully, sentence by sentence: never add greetings, comments, exclamations or information that are not in the French text, even if it is short, unclear or meaningless.
"""
COURT = """The text is only a short title or photo caption from a travel blog. Translate just these few words, on one line, keeping proper nouns. Never turn them into a sentence and never add anything.
"""
FIN = """Produce only the Spanish translation, without any additional explanations or commentary. Please translate the following French text into Spanish:


"""
empreinte = lambda s: hashlib.sha256(('v3 ' + s.strip()).encode()).hexdigest()[:10]  # changer « v3 » fait refaire toutes les traductions automatiques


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


RETOUR = """You are a professional Spanish (es) to French (fr) translator.
Produce only the French translation, without any additional explanations or commentary. Please translate the following Spanish text into French:


"""


def demander(t, essai=0, court=False, retour=False):
    corps = {'model': MODELE, 'stream': False, 'keep_alive': '30m', 'messages': [{'role': 'user', 'content': (RETOUR if retour else TETE + (COURT if court else RECIT) + FIN) + t}],
             'options': {'temperature': 0 if not essai else .4, 'seed': essai, 'num_ctx': 4096, 'num_predict': 2000}}
    r = urllib.request.Request('http://127.0.0.1:11434/api/chat', json.dumps(corps).encode(), {'Content-Type': 'application/json'})
    with urllib.request.urlopen(r, timeout=900) as x: s = json.load(x)['message']['content'].strip()
    if len(s) > 2 and s[0] + s[-1] in ('""', '«»', '“”', '**') and t[0] != s[0]: s = s[1:-1].strip()
    if '*' not in t: s = re.sub(r'\*+', '', s)
    if t.rstrip()[-1].isalnum() and s.endswith('.') and not s.endswith('..'): s = s[:-1]  # titres et légendes : pas de point ajouté
    return s


def fidele(t, s):  # une traduction a à peu près la longueur de l'original : au-delà, le modèle a brodé
    return bool(s) and s.count('\n') <= t.count('\n') + 2 and .45 * len(t) - 6 < len(s) < 1.45 * len(t) + 14


def revient(t, s):  # un ou deux mots : on retraduit vers le français, et on doit retomber sur l'original
    r = plat(demander(s, retour=True)); o = plat(t); return o in r or difflib.SequenceMatcher(None, o, re.sub('^(le|la|les|un|une)(?=...)', '', r)).ratio() > .6


def morceau(t, court=False):
    if court and len(t.split()) == 1 and t[0].isupper() and plat(t) in NOMS: return NOMS[plat(t)]
    for k in range(4):
        s = demander(t, k, court)
        if fidele(t, s) and (len(t.split()) > 2 or plat(s) == plat(t) or revient(t, s)): return s
    raise ValueError('traduction inutilisable : ' + t[:60])


plat = lambda t: ''.join(c for c in unicodedata.normalize('NFKD', t.lower()) if c.isalnum())
NOMS = {'seoul': 'Seúl', 'coree': 'Corea', 'coreedusud': 'Corea del Sur'}  # un titre d'un seul mot laisse le modèle sans repère


def titre(t):  # titres et légendes : quelques mots, rien de plus ; faute de mieux, on garde le français
    t = t.strip()
    try: return morceau(t, True)
    except ValueError: return t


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
            try: faits.append({'f': f, 'fr': fr, 'e': empreinte(s), 'es': texte(s) if fr == 'v' else titre(s)}); print(f'{f} {fr} : {len(s)} signes en {time.time() - debut:.0f} s', flush=True)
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
        t = time.time(); [print(repr(x), '->', repr(titre(x))) for x in ('Premiers pas à Séoul', 'Seoul', 'Invadaejon', 'Test perso je suis disponible', 'Où en est', 'Sapin', 'La cour du palais, au lever du jour', 'Marché')]; print(texte(ESSAI) + '\n\n' + texte('Très bon état de santé de mon côté je vais essayer de passer')); print(f'({time.time() - t:.0f} s)')
