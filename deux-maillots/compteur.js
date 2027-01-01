// Deux maillots, un joueur. Copyright (C) 2026 elias75015. SPDX-License-Identifier: AGPL-3.0-or-later
// Compteur anonyme (GoatCounter) : une visite, ou une partie lancée en solo, en duel ou en salon. Rien d'autre.
// Aucun script externe, aucun cookie. Ni prénom, ni score, ni code de partie : l'adresse de la page n'est jamais envoyée.
{
const SITES = ['deux-maillots', 'elias75015']; // noms GoatCounter : celui du jeu, et la vue d'ensemble du site ; vide : rien n'est envoyé. À reporter aussi dans connect-src (index.html)
let exclu = false; try { exclu = localStorage.getItem('sans-compteur') === '1'; } catch {} // réglage du propriétaire du site, voir common/js/compteur.js
const on = !exclu && SITES.length && location.hostname === 'elias75015.github.io' && !navigator.webdriver;
const send = o => { for (const s of SITES) try { navigator.sendBeacon(`https://${s}.goatcounter.com/count?` + new URLSearchParams({...o, rnd: Math.random().toString(36).slice(2, 8)})); } catch {} };
window.compte = mode => { if (on && ['solo', 'duel', 'salon'].includes(mode)) send({p: 'partie-' + mode, t: 'Partie ' + mode, e: 'true', ns: 'true'}); }; // ns : chaque partie compte, même rejouée
if (on) { send({p: '/deux-maillots/', t: 'Deux maillots'}); addEventListener('DOMContentLoaded', () => { const e = document.getElementById('cpt'); if (e) e.hidden = false; }); }
}
