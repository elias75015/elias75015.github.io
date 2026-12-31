// Globetrotters. Copyright (c) 2022-2026 Elias Couppé. Tous droits réservés. SPDX-License-Identifier: LicenseRef-Proprietary. Licence : LICENSE.txt
// Page d'installation : un seul lien, la bonne marche à suivre selon le téléphone. Aucun mot de passe ici.
(()=>{
const $=i=>document.getElementById(i),ua=navigator.userAgent;
const ios=/iPhone|iPad|iPod/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),android=!ios&&/Android/.test(ua);
// navigateur intégré à une autre application : il ne sait pas installer
const integre=/FBAN|FBAV|FB_IAB|Instagram|Snapchat|TikTok|musical_ly|BytedanceWebview|\bLine\/|LinkedInApp|; wv\)/i.test(ua);
// Pas de renvoi vers le jeu en « standalone » : la fenêtre peut être celle d'une autre appli installée du site (la page des jeux).
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
const part='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M8 7l4-4 4 4"/><path d="M7 11H5v10h14V11h-2"/></svg>';
const TX={
fr:{titre:'Installer Globetrotters',intro:'Le jeu s’ouvrira depuis une icône, en plein écran, comme les autres applications.',installer:'Installer l’application',
 chrome:'Ouvrir dans Chrome pour installer',manuel:'Rien ne s’affiche ?',menu:['Ouvrez le menu de votre navigateur (⋮ ou ☰).','Choisissez « Installer l’application » ou « Ajouter à l’écran d’accueil ».'],
 ios:['Touchez Partager '+part+'. Dans Safari, il est parfois dans le menu ⋯.','Faites défiler, puis choisissez « Sur l’écran d’accueil ».','Laissez l’option « app web » activée si elle apparaît, puis touchez « Ajouter ».'],
 mdp:'À la première ouverture, entrez le mot de passe donné par la personne qui vous invite.',
 dedansA:'Cette page est ouverte dans une autre application, qui ne permet pas d’installer le jeu.',ouvrir:'Ouvrir dans le navigateur',dedansI:'Cette page est ouverte dans une autre application. Copiez le lien, puis ouvrez-le dans Safari.',
 copier:'Copier le lien',copie:'Lien copié',fini:'Installation lancée. L’icône Globetrotters apparaît sur votre téléphone en quelques secondes.',finiO:'Globetrotters est installé.',
 ordi:'Pour jouer sur votre téléphone, ouvrez ce lien dessus :',jouer:'Jouer sans installer',lic:'Licence'},
es:{titre:'Instalar Globetrotters',intro:'El juego se abrirá desde un icono, a pantalla completa, como las demás aplicaciones.',installer:'Instalar la aplicación',
 chrome:'Abrir en Chrome para instalar',manuel:'¿No aparece nada?',menu:['Abre el menú de tu navegador (⋮ o ☰).','Elige «Instalar aplicación» o «Añadir a pantalla de inicio».'],
 ios:['Toca Compartir '+part+'. En Safari, a veces está en el menú ⋯.','Desplázate y elige «Añadir a pantalla de inicio».','Deja activada la opción «app web» si aparece y toca «Añadir».'],
 mdp:'La primera vez que lo abras, introduce la contraseña que te haya dado la persona que te invita.',
 dedansA:'Esta página está abierta dentro de otra aplicación, que no permite instalar el juego.',ouvrir:'Abrir en el navegador',dedansI:'Esta página está abierta dentro de otra aplicación. Copia el enlace y ábrelo en Safari.',
 copier:'Copiar el enlace',copie:'Enlace copiado',fini:'Instalación iniciada. El icono de Globetrotters aparecerá en tu teléfono en unos segundos.',finiO:'Globetrotters está instalado.',
 ordi:'Para jugar en tu teléfono, abre este enlace en él:',jouer:'Jugar sin instalar',lic:'Licencia'}};
let langue=null;try{langue=localStorage.getItem('gg-langue')}catch{}
if(!Object.hasOwn(TX,langue||''))langue=/^(es|ca|gl|eu)/i.test(navigator.language)?'es':'fr';
let invite=null,fini=false,aide=false;
const url=location.origin+location.pathname,versChrome=`intent://${location.host+location.pathname}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(url)};end`,liste=L=>'<ol>'+L.map(x=>'<li>'+x+'</li>').join('')+'</ol>';
function peint(){const t=TX[langue],mdp=`<p class="note">${t.mdp}</p>`,copier=`<button type="button" id="copier">${t.copier}</button>`,jouer=`<a class="b" href="./">${t.jouer}</a>`,bouton=`<button type="button" class="go" id="installer">${t.installer}</button>`;
  document.documentElement.lang=langue;document.title=$('titre').textContent=t.titre;$('lic').textContent=t.lic;
  for(const b of document.querySelectorAll('[data-l]'))b.setAttribute('aria-pressed',b.dataset.l===langue);
  $('corps').innerHTML=fini?`<p>${android?t.fini:t.finiO}</p>${mdp}`
    :integre&&android?`<p>${t.dedansA}</p><a class="b go" href="intent://${location.host+location.pathname}#Intent;scheme=https;action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;end">${t.ouvrir}</a>${copier}`
    :integre&&ios?`<p>${t.dedansI}</p>${copier}`
    :ios?`<p>${t.intro}</p>${liste(t.ios)}${mdp}${jouer}`
    :android?`<p>${t.intro}</p>${invite?bouton:`<a class="b go" href="${versChrome}">${t.chrome}</a>`}${invite&&!aide?'':`<h2>${t.manuel}</h2>${liste(t.menu)}`}${mdp}${jouer}`
    :`<p>${t.ordi}</p><p><b>${url}</b></p>${copier}${invite?bouton:''}${jouer}`;
  $('copier')?.addEventListener('click',async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText(url);b.textContent=TX[langue].copie}catch{
    let p=$('adresse');if(!p){p=document.createElement('p');p.id='adresse';b.after(p)}p.textContent=url;const r=document.createRange();r.selectNodeContents(p);getSelection().removeAllRanges();getSelection().addRange(r)}});
  // la demande du navigateur ne sert qu'une fois ; sans elle, on montre la marche à suivre
  $('installer')?.addEventListener('click',async()=>{const e=invite;invite=null;if(e)try{await e.prompt();if((await e.userChoice).outcome==='accepted')fini=true}catch{}aide=true;peint();if(!e)document.querySelector('h2')?.scrollIntoView({behavior:'smooth'})})}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();invite=e;if(!fini)peint()});
addEventListener('appinstalled',()=>{fini=true;peint()});
for(const b of document.querySelectorAll('[data-l]'))b.addEventListener('click',()=>{langue=b.dataset.l;try{localStorage.setItem('gg-langue',langue)}catch{}peint()});
peint();
})();
