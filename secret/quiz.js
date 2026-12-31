/* Le test avant l'invitation, en français et en espagnol. Sans bibliothèque extérieure. */
(() => {
  const TX = {
    fr: {valider: 'C\'est mon dernier mot !', choisir: 'Il faut se décider !', question: 'Pose nous ta question ici :', panne: 'Ca n\'a pas marché...Appelle nous, ou essaye encore.',
      essais: {3: 'il va falloir faire un p\'tit effort', 4: 'Mais...tu fais exprès de répondre faux ?', 5: 'Mais...même au hasard tu aurais dû réussir !', 6: 'Bon j\'abandonne : bravo, t\'as gagné ! '}},
    es: {valider: 'Esa es mi respuesta !', choisir: 'Tienes que escoger una opcion !', question: 'Escribe tu pregunta aqui :', panne: 'El servicio esta colapsado...Llamanos, o vuélvelo a intentar mas tarde.',
      essais: {3: 'un poquito de por favor !', 4: 'Pero...Lo haces a postas ?', 5: 'Anda ! Ponle mas ganas !', 6: 'Bueno, va : enhorabuena, te salio ! '}}
  };
  const langue = document.currentScript.dataset.langue, t = TX[langue], $ = id => document.getElementById(id), ECRANS = ['bienvenue', 'questionForm', 'reponseFausse', 'reponseVraie'];
  const voir = id => { for (const e of ECRANS) $(e).style.display = e === id ? 'block' : 'none'; };
  const gagne = () => { voir('reponseVraie'); document.documentElement.style.backgroundImage = 'url("./images/pacs.png")'; };
  let count = 0, questions = [];

  function poser() { // une question au hasard
    const q = questions[Math.floor(Math.random() * questions.length)]; if (!q) return;
    voir('questionForm'); $('questionTitle').textContent = q.question;
    const img = $('questionImage'); if (q.image) img.src = q.image; else img.removeAttribute('src'); img.hidden = !q.image;
    const choix = Object.entries(q.reponses).flatMap(([k, r]) => {
      const l = document.createElement('label'), i = document.createElement('input');
      i.type = 'radio'; i.name = 'reponseQuestion'; i.id = 'reponse' + k; i.value = r.OK; l.append(i, r.texte); return [l, document.createElement('br')];
    });
    const b = document.createElement('button'); b.type = 'button'; b.id = 'valider'; b.textContent = t.valider; b.addEventListener('click', verifier);
    $('reponsesFieldset').replaceChildren(...choix, document.createElement('br'), b);
    count++;
  }
  function verifier() {
    const r = document.querySelector('input[name="reponseQuestion"]:checked'); if (!r) return alert(t.choisir);
    if (r.value === 'true') return gagne();
    voir('reponseFausse'); if (t.essais[count]) alert(t.essais[count]); if (count === 6) gagne();
  }
  $('Go').addEventListener('click', poser); $('TryAgain').addEventListener('click', poser);
  $('OkMaisInput').addEventListener('click', () => { prompt(t.question); confirm(t.panne); });
  fetch(`questions/questions-${langue}.json`).then(r => r.json()).then(q => { questions = Object.values(q); });
})();
