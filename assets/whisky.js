// WhiskyJacco · detailpagina van één whisky (whisky.html#237). Nieuwe opzet sinds 24 december 2026, stap voor stap gekozen in
// WJ testvoorbeeld (menu-item Notities): de naam met pijlen, het karakter, de openingszin met kleurbalkje, de achtergrond,
// de proefnotities (Kleur, Neus, Smaak, Afdronk) en de labels. Teksten: tabblad Proefnotities site van de sheet, op Nr (reserve: assets/notities.js). Zonder teksten vallen karakter
// en achtergrond weg en blijven de vier woorden van de proefnotities leeg staan (keuze Jacco: elke whisky dezelfde opzet).
// De vorige opzet (gegevens, In het kort, merk, Sterkte, Leeftijd) staat in de geschiedenis op GitHub (91d6ae8).
// Welke whisky: het nummer achter # in het adres; zonder (geldig) nummer de laatst geproefde.
(function () {
  const MEERWOORD = ["Johnnie Walker", "Jack Daniel's", "Glen Scotia", "Glen Deveron", "Glen Garioch", "Glen Keith", "Glen Talloch", "Glen Turner",
    "Big Peat", "Isle Of Skye", "Rock Island", "Four Roses", "Buffalo Trace", "Maker's Mark", "Woodford Reserve", "Jim Beam", "Chivas Regal",
    "Monkey Shoulder", "Old Pulteney", "Ben Nevis", "Ben Bracken", "Canadian Club", "Famous Grouse", "Lone Hawthorn", "Bad Na H-Achlaise",
    "Cù Bòcan", "Milk & Honey", "Great Glen", "Mac Spey", "Black Ram", "Three Ships", "Highland Park", "Port Askaig", "Elements Of Islay",
    "Loch Lomond", "Pig's Nose", "Timorous Beastie", "Canny Beat", "Old St. Andrews", "Three Scottish Brothers", "Meikle Tòir", "Frysk Hynder",
    "Gouden Carolus", "Blair Athol", "Kingston Reserve", "Amrita Mumbay", "Glasgow 1770", "Maison Lacroix", "Singleton Of Dufftown", "Temple Bar",
    "Eagle Rare", "Heart Cut"];
  const zonderThe = n => n.replace(/^the\s+/i, "");
  function merkDelen(naam) {
    const the = /^the\s+/i.test(naam), z = zonderThe(naam);
    const m = MEERWOORD.find(x => z.toLowerCase() === x.toLowerCase() || z.toLowerCase().startsWith(x.toLowerCase() + " ")) || z.split(" ")[0];
    return { merk: (the ? naam.slice(0, naam.length - z.length) : "") + z.slice(0, m.length), rest: z.slice(m.length).trim() };
  }

  let NOTITIES = {};   // op Nr; gevuld in start()
  const DELEN = [["Kleur", "kleur"], ["Neus", "neus"], ["Smaak", "smaak"], ["Afdronk", "afdronk"]];
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const link = w => `whisky.html#${w.nr}`;

  function maak(WJ) {
    const { whiskys } = WJ;
    // Merk uit de kolom Merk van de sheet; alleen als die leeg is uit de naam (MEERWOORD of eerste woord)
    whiskys.forEach(w => { w.merkUitSheet = !!w.merk; if (!w.merk) w.merk = merkDelen(w.toon).merk; });
    return { WJ, perNr: new Map(whiskys.map(w => [w.nr, w])),
      laatste: whiskys.reduce((a, b) => (b.nr > a.nr ? b : a)),
      // Op alfabet precies zoals A–Z op Whisky's ("The" telt niet mee; bij gelijke naam, zoals twee keer Ben Nevis 9 Years, de
      // volgorde van de sheet, net als daar)
      opAZ: [...whiskys].sort((a, b) => WJ.vergelijk(a.naam, b.naam)) };
  }

  // Pijlen naar de vorige en volgende whisky op alfabet (zoals A–Z op Whisky's), rechts naast de kop. Bij de eerste (Aberfeldy)
  // en de laatste blijft die plek leeg.
  function pijl(x, kant) {
    const svg = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${kant === "vorige" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"}"/></svg>`;
    return x ? `<a class="pijl ${kant}" href="${link(x)}" aria-label="${kant === "vorige" ? "Vorige" : "Volgende"} op alfabet: ${esc(x.toon)}" title="${esc(x.toon)}">${svg}</a>`
      : `<span class="pijl ${kant} leeg" aria-hidden="true"></span>`;
  }
  // De naam als kopje in drie regels: Merk (28 px), Merk 2 (20 px) en Merk 3 (16 px), met de kleurschaal eronder. Een lege kolom
  // valt weg. De hele naam is een link naar Whiskybase, zonder dat je dat ziet (sinds 24 december 2026, 20:45). Zonder Merk in de sheet (nieuwe whisky): merk uit de naam, leeftijd, rest.
  function kop(w, D) {
    let regels;
    if (w.merkUitSheet) regels = [["merk", w.merk], ["lft", w.merk2], ["rest", w.merk3]].filter(([, r]) => r);
    else {
      const d = merkDelen(w.toon);
      let rest = d.rest; regels = [["merk", d.merk]];
      const lft = rest.match(/^(\d+\s+Years?)\b\s*/i);
      if (lft) { regels.push(["lft", lft[1]]); rest = rest.slice(lft[0].length).trim(); }
      if (rest) regels.push(["rest", rest]);
    }
    const i = D.opAZ.indexOf(w);
    return `<h2 class="kop">${w.wb ? `<a class="regels" href="${w.wb}" target="_blank" rel="noopener" title="Bekijk op Whiskybase">` : `<span class="regels">`}${regels.map(([k, r]) => `<span class="${k}">${esc(r)}</span>`).join("")}${w.wb ? `<span class="sr"> op Whiskybase</span></a>` : "</span>"}<span class="pijlen">${pijl(D.opAZ[i - 1], "vorige")}${pijl(D.opAZ[i + 1], "volgende")}</span></h2>`;
  }

  const SOORT_WOORD = { "Single Malt": ["single malt", "single malts"], "Blended Malt": ["blended malt", "blended malts"], "Blend": ["blend", "blends"],
    "Bourbon": ["bourbon", "bourbons"], "Single Grain": ["single grain", "single grains"], "Tennessee": ["Tennessee whiskey", "Tennessee whiskeys"],
    "Rye": ["rye whisky", "rye whisky's"], "Single Pot Still": ["single pot still", "single pot stills"] };
  const soortWoord = (s, n) => (SOORT_WOORD[s] || [s.toLowerCase(), s.toLowerCase() + "s"])[n === 1 ? 0 : 1];
  const opsom = l => l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " en " + l[l.length - 1];
  // Lidwoord bij namen die het nodig hebben: "uit de Highlands", "de Verenigde Staten staan op plek 3"
  const MET_DE = new Set(["Verenigde Staten", "Highlands", "Lowlands", "Islands"]);
  const deNaam = x => (MET_DE.has(x) ? "de " : "") + esc(x);
  // Sterkte altijd met één cijfer achter de komma (40,0%), zoals op de rest van de site
  const abv1 = v => Number(v).toFixed(1).replace(".", ",") + "%";
  // Herkomst met voorzetsel: een eiland krijgt "van" (Islay, de eilanden), de rest "uit"
  const EILAND = { "Islay": "van het Schotse eiland Islay", "Islands": "van de Schotse eilanden" };
  const herkomst = w => w.land !== "Schotland" || !w.regio ? `uit ${deNaam(w.land)}` : EILAND[w.regio] || `uit ${deNaam(w.regio)} in Schotland`;
  // Openingszin (24 oktober 2026): korte zinnen, weinig komma's. Sinds 25 december 2026: "heeft 12 jaar gerijpt en is gebotteld op
  // 40,0% alcohol", bij een oplage "in een gelimiteerde oplage van 1.900 flessen" en bij Diageo "verscheen in 2024 als Special
  // Release van Diageo" (het bottelen krijgt dan een eigen zin, behalve als er verder niets te vertellen is).
  const oplageTekst = (w, WJ) => w.oplage ? ` in een gelimiteerde oplage van ${WJ.duizend(w.oplage)} ${w.oplage === 1 ? "fles" : "flessen"}` : "";
  function eersteZin(w, WJ) {
    const deel = [w.vintage ? (w.leeftijd ? `is in ${w.vintage} gedistilleerd` : `is gedistilleerd in ${w.vintage}`) : "",
      w.leeftijd ? `heeft ${w.leeftijd} jaar gerijpt` : "", w.sr ? `verscheen in ${w.sr} als Special Release van Diageo` : ""].filter(Boolean);
    const fles = `is gebotteld op ${abv1(w.abv)} alcohol${oplageTekst(w, WJ)}`;
    const zinnen = w.sr && deel.length > 1 ? [opsom(deel), fles] : [opsom([...deel, fles])];
    return `<b>${esc(w.toon)}</b> is een ${esc(soortWoord(w.soort, 1))} ${herkomst(w)}. ${zinnen.map(z => `Hij ${z}.`).join(" ")}`;
  }

  // Nummer klein en grijs voor de naam
  const kern = (w, WJ) => `<p class="tekst balkje"><span class="klein">#${w.nr}</span> ${eersteZin(w, WJ)}</p>`;
  const alinea = (t, klas) => t ? `<p class="tekst${klas || ""}">${esc(t)}</p>` : "";
  function notities(n) {
    const leeg = !DELEN.some(([, k]) => n[k]);   // nog geen notities: alle vier de woorden blijven staan; anders valt een leeg onderdeel weg
    return `<dl class="noten">${DELEN.filter(([, k]) => leeg || n[k]).map(([t, k]) => `<dt>${t}</dt><dd>${esc(n[k])}</dd>`).join("")}</dl>`;
  }
  function pagina(D, w) {
    const n = NOTITIES[w.nr] || {};
    return `<section class="blok bovenaan">${kop(w, D)}${alinea(n.karakter, " karakter")}${kern(w, D.WJ)}${alinea(n.achtergrond)}</section>
      <section class="blok"><h2 class="kleinkop"><span>Proefnotities</span></h2>${notities(n)}${w.tags.length ? `<div class="labels">${w.tags.map(t => D.WJ.tagHtml(w, t)).join("")}</div>` : ""}</section>`;
  }

  function start() {
    Promise.all([window.wjKlaar, window.WJ_BRON_HULP.laadNotities()]).then(([WJ, teksten]) => {
      NOTITIES = teksten;
      const D = maak(WJ);
      const main = document.getElementById("detail");
      const kies = () => D.perNr.get(parseInt(location.hash.slice(1), 10)) || D.laatste;
      let eerste = true, veeg = 0;
      const teken = () => {
        const w = kies();
        document.title = `${w.toon} · WhiskyJacco`;
        main.innerHTML = pagina(D, w);
        if (!eerste) window.scrollTo({ top: 0 });
        eerste = false;
        // Na vegen schuift de nieuwe whisky kort in beeld vanaf de kant waar hij vandaan komt
        if (veeg && main.animate && !matchMedia("(prefers-reduced-motion: reduce)").matches)
          [...main.children].forEach(el => el.animate([{ transform: `translateX(${veeg * 40}px)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 200, easing: "ease-out" }));
        veeg = 0;
      };
      teken();
      addEventListener("hashchange", teken);
      // Vegen (sinds 22 december 2026): naar links = volgende, naar rechts = vorige, dezelfde whisky's als de pijlen. Telt alleen
      // met één vinger, minstens 60 px, duidelijk meer opzij dan omhoog of omlaag en binnen 0,8 seconde. Niet vanaf de
      // schermrand (24 px, daar zit het terug-gebaar van de telefoon).
      let van = null;
      main.addEventListener("touchstart", ev => {
        const t = ev.touches[0];
        van = ev.touches.length > 1 || t.clientX < 24 || t.clientX > innerWidth - 24
          ? null : { x: t.clientX, y: t.clientY, op: ev.timeStamp };
      }, { passive: true });
      main.addEventListener("touchcancel", () => { van = null; });
      main.addEventListener("touchend", ev => {
        if (!van) return;
        const t = ev.changedTouches[0], dx = t.clientX - van.x, dy = t.clientY - van.y, duur = ev.timeStamp - van.op;
        van = null;
        if (Math.abs(dx) < 60 || Math.abs(dx) < 2 * Math.abs(dy) || duur > 800 || String(getSelection())) return;
        if (window.visualViewport && visualViewport.scale > 1.05) return;   // ingezoomd: dan schuif je over de pagina
        const pijl = main.querySelector(dx < 0 ? "a.pijl.volgende" : "a.pijl.vorige");
        if (pijl) { veeg = dx < 0 ? 1 : -1; location.hash = pijl.hash; }
      }, { passive: true });
    });
  }
  window.WJW = { start };
})();
