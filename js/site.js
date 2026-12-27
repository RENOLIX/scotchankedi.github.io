/* Ankedi Shop : aperçu du scotch en direct + formulaires de commande */
(() => {
  "use strict";
  const C = window.ANKEDI || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  // Vide un élément puis y met les nouveaux (replaceChildren manque sur les vieux téléphones)
  const remplir = (el, ...enfants) => { el.textContent = ""; el.append(...enfants); };
  // Navigateur intégré à Messenger, Facebook ou Instagram
  const integre = /FBAN|FBAV|FB_IAB|Instagram/i.test(navigator.userAgent);
  const encres = C.encres && C.encres.length ? C.encres : [{ nom: "Bleu", code: "#14208a" }];
  const STYLES = { moderne: "Moderne", classique: "Classique", manuscrit: "Manuscrit" };
  const FILMS = { blanc: "blanc", transparent: "transparent" };
  const filmPage = document.body.dataset.film; // défini sur les pages produit

  /* ---------- État du scotch, gardé d'une page à l'autre ---------- */
  const CLE = "ankedi-scotch";
  const etat = { texte: "", film: "blanc", encre: 0, style: "moderne", logo: "", ratio: 1, fichier: "" };
  try {
    const s = JSON.parse(localStorage.getItem(CLE) || "{}");
    if (typeof s.texte === "string") etat.texte = s.texte.slice(0, 24);
    if (FILMS[s.film]) etat.film = s.film;
    if (encres[s.encre]) etat.encre = s.encre;
    if (STYLES[s.style]) etat.style = s.style;
    if (/^data:image\/png;base64,[\w+/=]+$/.test(s.logo) && s.ratio > 0) {
      etat.logo = s.logo; etat.ratio = s.ratio; etat.fichier = String(s.fichier || "");
    }
  } catch { /* stockage indisponible : on repart de zéro */ }
  if (filmPage) etat.film = filmPage;
  const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch { /* sans gravité */ } };

  /* ---------- Dessin du scotch ---------- */
  function motif() {
    const m = document.createElement("span");
    m.className = "motif";
    const perso = etat.texte.trim() || etat.logo;
    if (etat.logo || !perso) {
      const l = document.createElement("i");
      l.className = "marque";
      if (etat.logo) { l.style.setProperty("--logo", `url("${etat.logo}")`); l.style.setProperty("--ratio", Math.min(etat.ratio, 4)); }
      m.append(l);
    }
    const texte = perso ? etat.texte.trim() : "Ankedi Shop";
    if (texte) {
      const t = document.createElement("span");
      const n = [...texte].length;
      t.className = `nom st-${perso ? etat.style : "moderne"}`;
      t.style.setProperty("--k", n <= 6 ? .5 : n <= 12 ? .36 : n <= 18 ? .29 : .23);
      t.textContent = texte;
      m.append(t);
    }
    return m;
  }
  function peindre() {
    for (const el of $$("[data-scotch]")) {
      el.dataset.etatFilm = el.dataset.scotch || etat.film;
      el.style.color = encres[etat.encre].code;
      const piste = $(".piste", el), modele = motif(), frag = document.createDocumentFragment();
      for (let i = 0; i < 20; i++) frag.append(modele.cloneNode(true));
      remplir(piste, frag);
    }
    for (const a of $$("[data-commander]")) {
      a.href = `scotch-${etat.film}.html#commande`;
      $("span", a).textContent = `Commander en ${etat.film}`;
    }
    for (const r of $$("[data-rouleau]")) r.dataset.rouleau = etat.film;
    for (const e of $$("[data-logo-etat]")) {
      e.hidden = !etat.fichier;
      $("b", e).textContent = etat.fichier;
      const note = $("em", e); if (note) note.hidden = !!etat.logo;
    }
  }

  /* Un logo devient une impression 1 couleur : on isole le tracé du fond */
  async function lireLogo(file) {
    const url = URL.createObjectURL(file);
    try {
      const img = new Image(); img.src = url; await img.decode();
      const w0 = img.naturalWidth || 400, h0 = img.naturalHeight || 400, z = Math.min(1, 420 / Math.max(w0, h0));
      const w = Math.max(1, Math.round(w0 * z)), h = Math.max(1, Math.round(h0 * z));
      const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
      const cx = cv.getContext("2d", { willReadFrequently: true }); cx.drawImage(img, 0, 0, w, h);
      const im = cx.getImageData(0, 0, w, h), d = im.data;
      const coins = [0, w - 1, w * (h - 1), w * h - 1].map(i => i * 4);
      const detoure = coins.filter(i => d[i + 3] < 30).length >= 2;
      const fond = [0, 1, 2].map(k => coins.reduce((s, i) => s + d[i + k], 0) / 4);
      let max = 1; const dist = new Float32Array(w * h);
      if (!detoure) for (let i = 0; i < w * h; i++) {
        const j = i * 4; dist[i] = Math.hypot(d[j] - fond[0], d[j + 1] - fond[1], d[j + 2] - fond[2]);
        if (dist[i] > max) max = dist[i];
      }
      let x0 = w, y0 = h, x1 = -1, y1 = -1;
      for (let i = 0; i < w * h; i++) {
        const j = i * 4; let a;
        if (detoure) a = d[j + 3] / 255;
        else { const t = Math.max(0, Math.min(1, (dist[i] / max - .32) / .3)); a = t * t * (3 - 2 * t); }
        d[j] = d[j + 1] = d[j + 2] = 0; d[j + 3] = a * 255;
        if (a > .4) { const x = i % w, y = (i / w) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      }
      if (x1 < x0 || max < 24 && !detoure) throw new Error("logo vide");
      cx.putImageData(im, 0, 0);
      const o = document.createElement("canvas"); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1;
      o.getContext("2d").drawImage(cv, -x0, -y0);
      return { logo: o.toDataURL("image/png"), ratio: o.width / o.height };
    } finally { URL.revokeObjectURL(url); }
  }

  /* ---------- Réglages : nom, film, encre, écriture, logo ---------- */
  $$("[data-encres]").forEach((zone, z) => {
    encres.forEach((e, i) => {
      const l = document.createElement("label"); l.className = "pastille";
      const r = Object.assign(document.createElement("input"), { type: "radio", name: `encre-${z}`, value: i, id: `encre-${z}-${i}` });
      r.dataset.lie = "encre";
      const p = document.createElement("i"); p.style.background = e.code;
      const t = document.createElement("span"); t.textContent = e.nom;
      l.append(r, p, t); zone.append(l);
    });
  });
  function synchro() {
    for (const c of $$("[data-lie]")) {
      const k = c.dataset.lie;
      if (c.type === "radio") { c.checked = String(etat[k]) === c.value; c.parentNode.classList.toggle("choisi", c.checked); }
      else if (k === "texte" && c.value !== etat.texte) c.value = etat.texte;
    }
  }
  function change() { garder(); peindre(); synchro(); }
  document.addEventListener("input", async ev => {
    const c = ev.target, k = c.dataset && c.dataset.lie;
    if (!k) return;
    if (k === "texte") etat.texte = c.value.slice(0, 24);
    else if (k === "encre") etat.encre = +c.value;
    else if (k === "logo") {
      const f = c.files[0]; if (!f) return;
      etat.fichier = f.name; etat.logo = "";
      try { Object.assign(etat, await lireLogo(f)); } catch { /* PDF, AI… : pas d'aperçu, le nom du fichier suffit */ }
      c.value = "";
    } else etat[k] = c.value;
    change(); montrerApercu(); effacerErreur(c);
  });
  document.addEventListener("click", ev => {
    if (ev.target.closest("[data-retirer-logo]")) { etat.logo = ""; etat.fichier = ""; change(); }
  });

  /* ---------- Page produit : photos / aperçu ---------- */
  const vues = $$("[data-vue]");
  function montrerVue(id) {
    for (const v of $$(".vue")) v.hidden = v.id !== id;
    for (const b of vues) b.setAttribute("aria-pressed", String(b.dataset.vue === id));
  }
  const montrerApercu = () => { if (vues.length) montrerVue("vue-apercu"); };
  vues.forEach(b => b.addEventListener("click", () => montrerVue(b.dataset.vue)));

  /* ---------- Comparateur ---------- */
  $$(".compare input").forEach(r => {
    const f = () => r.closest(".compare").style.setProperty("--p", r.value + "%");
    r.addEventListener("input", f); f();
  });

  /* ---------- Infos venant de config.js ---------- */
  const nombre = n => new Intl.NumberFormat("fr-FR").format(n);
  const prix = f => { const p = C.produits && C.produits[f] && C.produits[f].prix; return typeof p === "number" && p > 0 ? p : null; };
  $$("[data-prix]").forEach(e => {
    const p = prix(e.dataset.prix);
    e.textContent = p ? `${nombre(p)} ${C.devise} le rouleau` : "Prix selon la quantité, confirmé avant impression";
  });
  $$("[data-fiche]").forEach(e => {
    const f = (C.produits && C.produits[e.dataset.fiche] && C.produits[e.dataset.fiche].fiche) || {};
    for (const [k, v] of Object.entries(f)) if (v) {
      const l = document.createElement("div"), dt = document.createElement("dt"), dd = document.createElement("dd");
      dt.textContent = k; dd.textContent = v; l.append(dt, dd); e.append(l);
    }
  });
  const liens = {
    whatsapp: v => `https://wa.me/${v.replace(/\D/g, "")}`, telephone: v => `tel:${v.replace(/[^\d+]/g, "")}`,
    email: v => `mailto:${v}`, instagram: v => v, facebook: v => v
  };
  $$("[data-contact]").forEach(e => {
    const k = e.dataset.contact, v = (C[k] || "").trim(); if (!v) return;
    e.hidden = false;
    const a = $("a", e); if (a) a.href = liens[k](v);
    const t = $("[data-valeur]", e); if (t) t.textContent = k === "whatsapp" ? "+" + v.replace(/\D/g, "") : v;
  });
  $$("[data-annee]").forEach(e => { e.textContent = new Date().getFullYear(); });

  const wl = $("#wilayas");
  if (wl) "Adrar,Aflou,Aïn Defla,Aïn Oussara,Aïn Témouchent,Alger,Annaba,Barika,Batna,Béchar,Béjaïa,Béni Abbès,Bir El Ater,Biskra,Blida,Bordj Badji Mokhtar,Bordj Bou Arréridj,Bou Saâda,Bouira,Boumerdès,Chlef,Constantine,Djanet,Djelfa,El Abiodh Sidi Cheikh,El Aricha,El Bayadh,El Kantara,El M'Ghair,El Menia,El Oued,El Tarf,Ghardaïa,Guelma,Illizi,In Guezzam,In Salah,Jijel,Khenchela,Ksar Chellala,Ksar El Boukhari,Laghouat,M'Sila,Mascara,Médéa,Messaad,Mila,Mostaganem,Naâma,Oran,Ouargla,Ouled Djellal,Oum El Bouaghi,Relizane,Saïda,Sétif,Sidi Bel Abbès,Skikda,Souk Ahras,Tamanrasset,Tébessa,Tiaret,Timimoun,Tindouf,Tipaza,Tissemsilt,Tizi Ouzou,Tlemcen,Touggourt"
    .split(",").forEach(w => wl.append(new Option(w, w)));

  /* ---------- Quantité ---------- */
  const qte = $("#quantite");
  if (qte) {
    const maj = () => {
      const p = prix(filmPage), n = parseInt(qte.value, 10) || 0, t = $("#total");
      t.hidden = !p || n < 1; if (p) t.textContent = `Total estimé : ${nombre(p * n)} ${C.devise}`;
      $$(".rapide button").forEach(b => b.setAttribute("aria-pressed", String(+b.textContent === n)));
    };
    (C.quantites || []).forEach(n => {
      const b = Object.assign(document.createElement("button"), { type: "button", textContent: n });
      b.setAttribute("aria-label", `${n} rouleaux`);
      b.addEventListener("click", () => { qte.value = n; maj(); effacerErreur(qte); }); $(".rapide").append(b);
    });
    $$("[data-pas]").forEach(b => b.addEventListener("click", () => {
      qte.value = Math.max(1, (parseInt(qte.value, 10) || 0) + +b.dataset.pas); maj(); effacerErreur(qte);
    }));
    qte.addEventListener("input", maj); maj();
  }

  /* ---------- Formulaires ---------- */
  function effacerErreur(c) {
    const e = document.getElementById(`${c.id}-err`);
    if (c.dataset && /texte|logo/.test(c.dataset.lie || "")) { const m = $("#marque"), me = $("#marque-err"); if (m && me) { m.removeAttribute("aria-invalid"); me.textContent = ""; } }
    if (e) { c.removeAttribute("aria-invalid"); e.textContent = ""; }
  }
  function erreur(c, msg) {
    const e = document.getElementById(`${c.id}-err`);
    c.setAttribute("aria-invalid", "true"); if (e) e.textContent = msg;
  }
  const regles = {
    marque: () => etat.texte.trim() || etat.fichier ? "" : "Écrivez votre marque ou ajoutez votre logo.",
    quantite: c => parseInt(c.value, 10) >= 1 ? "" : "Indiquez au moins 1 rouleau.",
    nom: c => c.value.trim().length >= 2 ? "" : "Indiquez votre nom.",
    telephone: c => { const n = c.value.replace(/\D/g, ""); return n.length >= 9 && n.length <= 14 ? "" : "Ce numéro semble incomplet. Exemple : 0550 12 34 56."; },
    wilaya: c => c.value.trim() ? "" : "Indiquez votre wilaya.",
    commune: c => c.value.trim() ? "" : "Indiquez votre commune.",
    message: c => c.closest("[data-type=contact]") && !c.value.trim() ? "Écrivez votre question." : ""
  };
  const val = (f, id) => { const c = $("#" + id, f); return c ? c.value.trim() : ""; };

  $$("form[data-type]").forEach(f => {
    f.addEventListener("focusout", ev => {
      const c = ev.target, r = regles[c.id]; if (r && c.value && c.id !== "marque" && r(c)) erreur(c, r(c));
    });
    f.addEventListener("input", ev => effacerErreur(ev.target));
    f.addEventListener("submit", ev => {
      ev.preventDefault();
      const fautes = Object.keys(regles).map(id => $("#" + id, f)).filter(c => c && regles[c.id](c));
      fautes.forEach(c => erreur(c, regles[c.id](c)));
      if (fautes.length) { fautes[0].focus(); return; }

      const commande = f.dataset.type === "commande";
      const p = commande && prix(filmPage), n = parseInt(val(f, "quantite"), 10);
      const lignes = commande ? [
        ["Produit", `Scotch ${filmPage} personnalisé`],
        ["Texte imprimé", etat.texte.trim()], ["Écriture", etat.texte.trim() ? STYLES[etat.style] : ""],
        ["Logo", etat.fichier], ["Couleur", encres[etat.encre].nom],
        ["Quantité", `${n} rouleau${n > 1 ? "x" : ""}`], ["Total estimé", p ? `${nombre(p * n)} ${C.devise}` : ""],
        ["Nom", val(f, "nom")], ["Téléphone", val(f, "telephone")],
        ["Livraison", `${val(f, "commune")}, ${val(f, "wilaya")}`], ["Remarque", val(f, "message")]
      ] : [["Nom", val(f, "nom")], ["Téléphone", val(f, "telephone")], ["Message", val(f, "message")]];
      envoyer(f, commande, lignes.filter(l => l[1]));
    });
  });

  function envoyer(f, commande, lignes) {
    const msg = [commande ? "Bonjour Ankedi Shop, voici ma commande :" : "Bonjour Ankedi Shop,", "",
      ...lignes.map(([k, v]) => `${k} : ${v}`),
      ...(commande && etat.fichier ? ["", "Je vous envoie mon logo juste après ce message."] : [])].join("\n");
    const num = (C.whatsapp || "").replace(/\D/g, "");
    const url = `https://wa.me/${num}?text=${encodeURIComponent(msg)}`;
    const fin = $("#fin"), dl = $("dl", fin);
    remplir(dl, ...lignes.map(([k, v]) => {
      const d = document.createElement("div"), a = document.createElement("dt"), b = document.createElement("dd");
      a.textContent = k; b.textContent = v; d.append(a, b); return d;
    }));
    $("[data-ouvrir]", fin).href = url;
    $("[data-ouvrir]", fin).hidden = !num;
    $("[data-sans-numero]", fin).hidden = !!num;
    $("[data-avec-numero]", fin).hidden = !num;
    const rl = $("[data-rappel-logo]", fin); if (rl) rl.hidden = !etat.fichier;
    $("[data-copier]", fin).onclick = async ev => {
      const b = $("span", ev.currentTarget);
      try { await navigator.clipboard.writeText(msg); b.textContent = "Message copié"; } catch { b.textContent = "Copie impossible, sélectionnez le texte"; }
    };
    $("[data-modifier]", fin).onclick = () => { fin.hidden = true; f.hidden = false; $("input", f).focus(); };
    f.hidden = true; fin.hidden = false; fin.focus({ preventScroll: true });
    fin.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    // Messenger bloque les nouveaux onglets : on y ouvre WhatsApp dans la même page
    if (num && integre) location.href = url;
    else if (num) window.open(url, "_blank", "noopener");
  }

  /* ---------- Menu mobile ---------- */
  const mb = $(".menu-bouton"), nav = $("#nav");
  if (mb) {
    const fermer = () => { mb.setAttribute("aria-expanded", "false"); nav.classList.remove("ouvert"); };
    mb.addEventListener("click", () => {
      const o = mb.getAttribute("aria-expanded") !== "true";
      mb.setAttribute("aria-expanded", String(o)); nav.classList.toggle("ouvert", o);
    });
    nav.addEventListener("click", e => { if (e.target.closest("a")) fermer(); });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && nav.classList.contains("ouvert")) { fermer(); mb.focus(); } });
  }

  /* Barre « Commander » sur mobile : cachée quand le formulaire est à l'écran */
  const barre = $(".barre"), cible = $("#commande");
  if (barre && cible && "IntersectionObserver" in window) new IntersectionObserver(([e]) => barre.classList.toggle("cachee", e.isIntersecting), { rootMargin: "-10% 0px -10% 0px" }).observe(cible);

  peindre(); synchro();
})();
