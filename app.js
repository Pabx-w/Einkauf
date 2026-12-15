(function () {
  "use strict";

  var LIST_KEY = "einkauf.v4";
  var SET_KEY = "einkauf.einstellungen.v4";
  var STANDARD = {
    name: "Einkaufsliste", benutzer: "", farbe: "#1c6a4e", darstellung: "dunkel", schrift: "normal",
    favoriten: [], abgehakteNachUnten: true, wachBleiben: false, lustigeSprueche: true, leereZeilen: 5
  };

  var SPRUECHE_FERTIG = [
    "Alles erledigt – Kasse ruft!",
    "Mission Einkaufswagen erfolgreich beendet.",
    "Voller Zettel abgehakt – jetzt schmeckt's!"
  ];
  var SPRUECHE_OFFEN = [
    "Wagen rollt – noch nichts vergessen?",
    "Schritt für Schritt Richtung Feierabend-Snack.",
    "Kurzer Gang-Check: alles im Blick?"
  ];
  var SPRUECHE_LETZTER = [
    "Letzter Artikel im Wagen – die Kasse wartet schon!",
    "Boom, alles abgehakt! Zeit für den Rückweg zum Kühlschrank.",
    "Liste durchgespielt – heute wird kein Gang mehr ausgelassen!",
    "Fertig! Hoffentlich hast du nichts für den Feierabend vergessen."
  ];
  var spruchIndex = 0;

  function naechsterSpruch() {
    var spruch = SPRUECHE_LETZTER[spruchIndex % SPRUECHE_LETZTER.length];
    spruchIndex++;
    return spruch;
  }

  var $ = function (id) { return document.getElementById(id); };
  var list = $("list"), input = $("newItem"), clearBtn = $("clearAll"), dialog = $("settings");
  var catDialog = $("catalog");
  var pickedId = null;

  var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var standalone = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;

  /* ---------- Speichern ---------- */
  function read(key, fallback) {
    try {
      var value = JSON.parse(localStorage.getItem(key));
      return value === null ? fallback : value;
    } catch (e) { return fallback; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); }
    catch (e) { toast("Dieser Browser speichert nicht. Beim Schließen geht die Liste verloren."); }
  }
  function normQty(q) {
    var n = parseInt(q, 10);
    return Number.isFinite(n) && n >= 1 ? n : 1;
  }
  function loadItems() {
    var data = read(LIST_KEY, []);
    if (!Array.isArray(data)) return [];
    return data
      .filter(function (x) { return x && typeof x.text === "string" && x.text.trim(); })
      .map(function (x) {
        return { id: x.id || newId(), text: x.text.trim(), done: !!x.done, qty: normQty(x.qty) };
      });
  }
  function save() { write(LIST_KEY, items); }

  /* ---------- Einstellungen ---------- */
  function clean(s) {
    var out = {};
    if (!s || typeof s !== "object") return out;
    if (typeof s.name === "string" && s.name.trim()) out.name = s.name.trim();
    if (typeof s.benutzer === "string") out.benutzer = s.benutzer.trim();
    if (/^#[0-9a-f]{6}$/i.test(s.farbe)) out.farbe = s.farbe.toLowerCase();
    if (["auto", "hell", "dunkel"].indexOf(s.darstellung) > -1) out.darstellung = s.darstellung;
    if (["normal", "gross", "sehr-gross"].indexOf(s.schrift) > -1) out.schrift = s.schrift;
    if (Array.isArray(s.favoriten)) {
      out.favoriten = s.favoriten.map(function (x) { return String(x).trim(); }).filter(Boolean);
    }
    if (typeof s.abgehakteNachUnten === "boolean") out.abgehakteNachUnten = s.abgehakteNachUnten;
    if (typeof s.wachBleiben === "boolean") out.wachBleiben = s.wachBleiben;
    if (typeof s.lustigeSprueche === "boolean") out.lustigeSprueche = s.lustigeSprueche;
    if (Number.isInteger(s.leereZeilen) && s.leereZeilen >= 0 && s.leereZeilen <= 30) out.leereZeilen = s.leereZeilen;
    return out;
  }

  var defaults = Object.assign({}, STANDARD, clean(window.VORGABEN));
  var own = clean(read(SET_KEY, {}));
  var settings = Object.assign({}, defaults, own);
  var items = loadItems();

  function inkFor(hex) {
    var n = parseInt(hex.slice(1), 16);
    var c = [n >> 16, (n >> 8) & 255, n & 255].map(function (v) {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2] > 0.3 ? "#101418" : "#ffffff";
  }

  function apply() {
    settings = Object.assign({}, defaults, own);
    var root = document.documentElement;
    root.style.setProperty("--user", settings.farbe);
    root.style.setProperty("--user-ink", inkFor(settings.farbe));
    if (settings.darstellung === "auto") root.removeAttribute("data-theme");
    else root.setAttribute("data-theme", settings.darstellung === "dunkel" ? "dark" : "light");
    root.setAttribute("data-size", settings.schrift);
    var themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) themeMeta.content = settings.farbe;
    document.title = settings.name;
    $("title").textContent = settings.name;
    var greet = $("greeting");
    if (greet) {
      greet.textContent = settings.benutzer ? "Hallo " + settings.benutzer + "!" : "";
      greet.hidden = !settings.benutzer;
    }
    syncWakeLock();
    renderFavorites();
    render();
  }

  /* ---------- Liste & Spaß-Features ---------- */
  function newId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

  function findByText(text) {
    var wanted = text.toLowerCase();
    return items.find(function (x) { return x.text.toLowerCase() === wanted; });
  }

  function splitLine(line) {
    return line.split(/;|,\s+/)
      .map(function (s) { return s.replace(/^\s*[-*•]\s+/, "").replace(/,$/, "").trim(); })
      .filter(Boolean);
  }

  function parse(raw) {
    var lines = raw.replace(/\uFE0F/g, "").split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
    var boxed = /^(?:[-*•]\s*)?(☐|☑|✅|✓|✔|\[\s?\]|\[[xX]\])\s*/;
    var firstBox = lines.findIndex(function (l) { return boxed.test(l); });
    var out = [];
    lines.forEach(function (line, i) {
      var m = line.match(boxed);
      if (m) {
        var text = line.slice(m[0].length).trim();
        if (text) out.push({ text: text, done: !/^(☐|\[\s?\])$/.test(m[1]), qty: 1 });
        return;
      }
      if (i < firstBox) return;
      splitLine(line).forEach(function (t) { out.push({ text: t, done: false, qty: 1 }); });
    });
    return out;
  }

  function addSingleItem(name, incrementExisting) {
    var cleanName = String(name || "").trim();
    if (!cleanName) return;
    var found = findByText(cleanName);
    if (found) {
      var wasDone = !!found.done;
      found.done = false;
      if (incrementExisting && !wasDone) found.qty = normQty(found.qty) + 1;
      else if (wasDone) found.qty = 1;
      save();
      render();
      toast(incrementExisting && !wasDone
        ? "„" + found.text + "“ auf " + found.qty + " erhöht."
        : "„" + found.text + "“ auf die Liste gelegt.");
      return;
    }
    items.push({ id: newId(), text: cleanName, done: false, qty: 1 });
    save();
    render();
    toast("„" + cleanName + "“ hinzugefügt.");
  }

  function addTyped(raw) {
    var parts = parse(raw);
    if (!parts.length) return;
    var added = 0;
    parts.forEach(function (p) {
      var found = findByText(p.text);
      if (found && !found.done) {
        if (parts.length === 1) toast("„" + p.text + "“ steht schon auf der Liste.");
        return;
      }
      if (found) { found.done = false; found.qty = normQty(p.qty); added++; }
      else { items.push({ id: newId(), text: p.text, done: p.done, qty: normQty(p.qty) }); added++; }
    });
    if (added) { save(); render(); }
  }

  function importText(raw) {
    var added = 0, updated = 0;
    parse(raw).forEach(function (p) {
      var found = findByText(p.text);
      if (!found) { items.push({ id: newId(), text: p.text, done: p.done, qty: 1 }); added++; }
      else if (found.done !== p.done) { found.done = p.done; updated++; }
    });
    save();
    render();
    if (added || updated) toast(added + " Artikel eingefügt" + (updated ? ", " + updated + " Haken übernommen" : ""));
    else toast("Alles steht schon auf der Liste.");
  }

  function addFavorite(name) {
    addSingleItem(name, true);
  }

  function changeQty(id, delta) {
    var item = items.find(function (x) { return x.id === id; });
    if (!item) return;
    item.qty = Math.max(1, normQty(item.qty) + delta);
    save();
    render();
  }

  function pickRandomOpen() {
    var open = items.filter(function (x) { return !x.done; });
    if (!open.length) {
      toast("Keine offenen Artikel übrig – bereit für die Kasse!");
      return;
    }
    var chosen = open[Math.floor(Math.random() * open.length)];
    pickedId = chosen.id;
    render();
    toast("Würfel sagt: Hol als Nächstes „" + chosen.text + "“!");
  }

  function sorted() {
    if (!settings.abgehakteNachUnten) return items;
    return items.slice().sort(function (a, b) { return (a.done ? 1 : 0) - (b.done ? 1 : 0); });
  }

  function el(tag, cls) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    return node;
  }

  function box() {
    var span = el("span", "box");
    span.setAttribute("aria-hidden", "true");
    span.innerHTML = '<svg viewBox="0 0 34 34"><path pathLength="1" d="M7 19 C10 21 12 24 14 28 C18 18 24 10 32 4"/></svg>';
    return span;
  }

  function render() {
    list.textContent = "";
    sorted().forEach(function (item) {
      var q = normQty(item.qty);
      var li = el("li", "item" + (item.id === pickedId && !item.done ? " picked" : ""));
      var label = el("label");
      var check = el("input");
      check.type = "checkbox";
      check.checked = !!item.done;
      check.dataset.id = item.id;
      var text = el("span", "text");
      text.textContent = item.text;
      label.append(check, box(), text);

      var qtyBox = el("div", "qty-box");
      var minus = el("button", "qty-btn");
      minus.type = "button";
      minus.textContent = "−";
      minus.dataset.id = item.id;
      minus.dataset.delta = "-1";
      minus.disabled = q <= 1;
      minus.setAttribute("aria-label", item.text + " Menge verringern");

      var num = el("span", "qty-num");
      num.textContent = String(q);
      num.setAttribute("aria-label", "Menge " + q);

      var plus = el("button", "qty-btn");
      plus.type = "button";
      plus.textContent = "+";
      plus.dataset.id = item.id;
      plus.dataset.delta = "1";
      plus.setAttribute("aria-label", item.text + " Menge erhöhen");

      qtyBox.append(minus, num, plus);

      var del = el("button", "del");
      del.type = "button";
      del.textContent = "×";
      del.dataset.id = item.id;
      del.setAttribute("aria-label", item.text + " löschen");
      li.append(label, qtyBox, del);
      list.append(li);
    });
    for (var i = 0; i < settings.leereZeilen; i++) {
      var blank = el("li", "item blank");
      blank.setAttribute("aria-hidden", "true");
      var label = el("label");
      label.append(box());
      blank.append(label);
      list.append(blank);
    }
    list.classList.toggle("two", items.length > 18);
    updateStatus();
  }

  function updateStatus() {
    var done = items.filter(function (x) { return x.done; }).length;
    $("empty").hidden = items.length > 0;
    var countEl = $("count");
    if (!items.length) {
      countEl.textContent = "";
      countEl.classList.remove("done-celebrate");
    } else if (done === items.length) {
      var extra = settings.lustigeSprueche
        ? " – " + SPRUECHE_FERTIG[done % SPRUECHE_FERTIG.length]
        : "";
      countEl.textContent = "Alles abgehakt" + extra;
      countEl.classList.add("done-celebrate");
    } else {
      countEl.classList.remove("done-celebrate");
      var openCount = items.length - done;
      var hint = settings.lustigeSprueche && openCount <= 2
        ? " (" + SPRUECHE_OFFEN[openCount % SPRUECHE_OFFEN.length] + ")"
        : "";
      countEl.textContent = done + " von " + items.length + " abgehakt" + hint;
    }
    $("removeDone").disabled = done === 0;
    $("shareBtn").disabled = items.length === 0;
    clearBtn.disabled = items.length === 0;
  }

  function renderFavorites() {
    var favs = $("favs");
    favs.textContent = "";
    settings.favoriten.forEach(function (name) {
      var b = el("button");
      b.type = "button";
      b.textContent = "+ " + name;
      b.addEventListener("click", function () { addFavorite(name); });
      favs.append(b);
    });
    favs.hidden = !settings.favoriten.length;
  }

  /* ---------- Katalog (Kategorien -> Unterkategorien -> Artikel) ---------- */
  var catalogData = Array.isArray(window.ARTIKEL_KATALOG) ? window.ARTIKEL_KATALOG : [];
  var activeCatId = catalogData.length ? catalogData[0].id : null;
  var activeSubName = "alle";

  function getActiveCategory() {
    return catalogData.find(function (c) { return c.id === activeCatId; }) || catalogData[0] || null;
  }

  function renderCatalog() {
    var nav = $("catNav");
    var body = $("catBody");
    if (!nav || !body) return;
    nav.textContent = "";
    body.textContent = "";

    if (!catalogData.length) {
      body.textContent = "Kein Katalog geladen.";
      return;
    }

    catalogData.forEach(function (cat) {
      var chip = el("button", "cat-chip" + (cat.id === activeCatId ? " active" : ""));
      chip.type = "button";
      chip.textContent = cat.name;
      chip.addEventListener("click", function () {
        activeCatId = cat.id;
        activeSubName = "alle";
        renderCatalog();
      });
      nav.append(chip);
    });

    var currentCat = getActiveCategory();
    if (!currentCat) return;

    var subBar = el("div", "cat-nav");
    var allBtn = el("button", "cat-chip" + (activeSubName === "alle" ? " active" : ""));
    allBtn.type = "button";
    allBtn.textContent = "Alle Unterkategorien";
    allBtn.addEventListener("click", function () {
      activeSubName = "alle";
      renderCatalog();
    });
    subBar.append(allBtn);

    (currentCat.unterkategorien || []).forEach(function (sub) {
      var sb = el("button", "cat-chip" + (activeSubName === sub.name ? " active" : ""));
      sb.type = "button";
      sb.textContent = sub.name;
      sb.addEventListener("click", function () {
        activeSubName = sub.name;
        renderCatalog();
      });
      subBar.append(sb);
    });
    body.append(subBar);

    (currentCat.unterkategorien || []).forEach(function (sub) {
      if (activeSubName !== "alle" && activeSubName !== sub.name) return;
      var sec = el("section", "cat-sub");
      var h3 = el("h3");
      h3.textContent = sub.name;
      var grid = el("div", "cat-grid");
      (sub.artikel || []).forEach(function (artName) {
        var btn = el("button", "cat-item-btn");
        btn.type = "button";
        btn.textContent = "+ " + artName;
        btn.addEventListener("click", function () {
          addSingleItem(artName, true);
        });
        grid.append(btn);
      });
      sec.append(h3, grid);
      body.append(sec);
    });
  }

  /* ---------- Hinweise ---------- */
  var toastTimer;
  function toast(message) {
    var t = $("toast");
    t.textContent = message;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("show"); }, 5000);
  }

  function dateText() {
    return new Date().toLocaleDateString("de-DE", { weekday: "long", day: "2-digit", month: "2-digit", year: "numeric" });
  }
  function today() { $("date").textContent = dateText(); }

  /* ---------- Bildschirm anlassen ---------- */
  var wakeLock = null;
  function syncWakeLock() {
    if (!("wakeLock" in navigator)) return;
    if (settings.wachBleiben && !document.hidden) {
      if (!wakeLock) {
        navigator.wakeLock.request("screen").then(function (wl) {
          wakeLock = wl;
          wl.addEventListener("release", function () { wakeLock = null; });
        }).catch(function () {});
      }
    } else if (wakeLock) {
      wakeLock.release().catch(function () {});
      wakeLock = null;
    }
  }

  /* ---------- Teilen ---------- */
  function formatEntry(x) {
    var q = normQty(x.qty);
    return (q > 1 ? q + "× " : "") + x.text;
  }

  function listText() {
    return settings.name + "\n" + sorted().map(function (x) { return (x.done ? "☑ " : "☐ ") + formatEntry(x); }).join("\n");
  }

  function copyOldWay(text) {
    var area = el("textarea", "sr");
    area.value = text;
    document.body.append(area);
    area.select();
    var ok = document.execCommand("copy");
    area.remove();
    return ok ? Promise.resolve() : Promise.reject(new Error("copy"));
  }

  function share() {
    var text = listText();
    if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
      navigator.share({ text: text }).catch(function () {});
      return;
    }
    var copied = navigator.clipboard && navigator.clipboard.writeText
      ? navigator.clipboard.writeText(text).catch(function () { return copyOldWay(text); })
      : copyOldWay(text);
    copied.then(
      function () { toast("Liste kopiert. Schick sie dir per Mail oder Messenger und füge sie am anderen Gerät ein."); },
      function () { toast("Kopieren ging in diesem Browser nicht."); }
    );
  }

  /* ---------- Drucken ---------- */
  function wrap(ctx, text, width) {
    var lines = [], line = "";
    text.split(/\s+/).forEach(function (word) {
      var next = line ? line + " " + word : word;
      if (ctx.measureText(next).width <= width) { line = next; return; }
      if (line) lines.push(line);
      line = "";
      Array.from(word).forEach(function (ch) {
        if (ctx.measureText(line + ch).width > width) { lines.push(line); line = ""; }
        line += ch;
      });
    });
    if (line) lines.push(line);
    return lines;
  }

  function drawList() {
    var W = 1240, M = 90, GAP = 60, BOX = 36, LINE = 40, TOP = 215;
    var textFont = "400 32px Barlow, sans-serif";
    var entries = sorted().map(function (x) {
      return { text: formatEntry(x), done: !!x.done };
    });
    for (var i = 0; i < settings.leereZeilen; i++) entries.push({ text: "", done: false });
    var two = items.length > 18;
    var colW = two ? (W - 2 * M - GAP) / 2 : W - 2 * M;

    var canvas = document.createElement("canvas");
    var ctx = canvas.getContext("2d");
    ctx.font = textFont;
    var rows = entries.map(function (e) {
      var lines = wrap(ctx, e.text, colW - BOX - 24);
      return { item: e, lines: lines, h: Math.max(66, lines.length * LINE + 26) };
    });
    var total = rows.reduce(function (sum, r) { return sum + r.h; }, 0);
    var columns = [rows];
    if (two) {
      var n = 0, used = 0;
      while (n < rows.length && used + rows[n].h / 2 < total / 2) used += rows[n++].h;
      columns = [rows.slice(0, n), rows.slice(n)];
    }
    var tallest = Math.max.apply(null, columns.map(function (c) {
      return c.reduce(function (sum, r) { return sum + r.h; }, 0);
    }));
    canvas.width = W;
    canvas.height = Math.max(1754, TOP + tallest + M);

    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#000";
    ctx.textBaseline = "alphabetic";
    ctx.font = "400 30px Barlow, sans-serif";
    var date = dateText();
    var dateWidth = ctx.measureText(date).width;
    ctx.textAlign = "right";
    ctx.fillText(date, W - M, 150);
    ctx.textAlign = "left";
    var size = 68;
    do { ctx.font = "700 " + size + "px 'Barlow Kopf', sans-serif"; size -= 2; }
    while (size > 30 && ctx.measureText(settings.name).width > W - 2 * M - dateWidth - 30);
    ctx.fillText(settings.name, M, 150);
    ctx.fillRect(M, 176, W - 2 * M, 4);

    columns.forEach(function (column, c) {
      var x = M + c * (colW + GAP), y = TOP;
      column.forEach(function (r) {
        var by = y + (r.h - BOX) / 2;
        ctx.strokeStyle = "#000";
        ctx.lineWidth = 3;
        ctx.strokeRect(x, by, BOX, BOX);
        ctx.font = textFont;
        ctx.textBaseline = "middle";
        var ty = y + r.h / 2 - ((r.lines.length - 1) * LINE) / 2;
        r.lines.forEach(function (line) {
          ctx.fillStyle = r.item.done ? "#555" : "#000";
          ctx.fillText(line, x + BOX + 24, ty);
          if (r.item.done) ctx.fillRect(x + BOX + 24, ty, ctx.measureText(line).width, 2);
          ty += LINE;
        });
        if (r.item.done) {
          ctx.lineWidth = 5;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(x + 6, by + 18);
          ctx.lineTo(x + 15, by + 29);
          ctx.lineTo(x + 40, by - 6);
          ctx.stroke();
        }
        ctx.fillStyle = "#999";
        ctx.fillRect(x, y + r.h - 1, colW, 1);
        y += r.h;
      });
    });
    return canvas;
  }

  function printByShare() {
    var data = atob(drawList().toDataURL("image/png").split(",")[1]);
    var bytes = new Uint8Array(data.length);
    for (var i = 0; i < data.length; i++) bytes[i] = data.charCodeAt(i);
    var file = new File([bytes], "Einkaufsliste.png", { type: "image/png" });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      toast("Wähle im Menü „Drucken“.");
      navigator.share({ files: [file] }).catch(function () {});
    } else {
      toast("Drucken geht hier nicht. Teile die Liste und drucke sie am Computer.");
    }
  }

  /* ---------- Bedienung ---------- */
  $("addForm").addEventListener("submit", function (e) {
    e.preventDefault();
    addTyped(input.value);
    input.value = "";
    input.focus();
  });

  if ($("openCatalog") && catDialog) {
    $("openCatalog").addEventListener("click", function () {
      renderCatalog();
      catDialog.showModal();
    });
  }
  if ($("closeCatalog") && catDialog) {
    $("closeCatalog").addEventListener("click", function () {
      catDialog.close();
    });
  }

  if ($("pickRandom")) {
    $("pickRandom").addEventListener("click", pickRandomOpen);
  }

  input.addEventListener("paste", function (e) {
    var text = e.clipboardData ? e.clipboardData.getData("text") : "";
    if (text.indexOf("\n") === -1) return;
    e.preventDefault();
    importText(text);
  });

  var moveTimer;
  list.addEventListener("change", function (e) {
    var item = items.find(function (x) { return x.id === e.target.dataset.id; });
    if (!item) return;
    var wasDone = !!item.done;
    item.done = e.target.checked;
    if (item.done && item.id === pickedId) pickedId = null;
    save();
    updateStatus();

    var openLeft = items.filter(function (x) { return !x.done; }).length;
    if (!wasDone && item.done && items.length > 0 && openLeft === 0 && settings.lustigeSprueche) {
      toast(naechsterSpruch());
    }

    clearTimeout(moveTimer);
    if (settings.abgehakteNachUnten) moveTimer = setTimeout(render, 500);
  });

  list.addEventListener("click", function (e) {
    var qtyBtn = e.target.closest(".qty-btn");
    if (qtyBtn) {
      e.preventDefault();
      changeQty(qtyBtn.dataset.id, Number(qtyBtn.dataset.delta));
      return;
    }
    var btn = e.target.closest(".del");
    if (!btn) return;
    items = items.filter(function (x) { return x.id !== btn.dataset.id; });
    if (pickedId === btn.dataset.id) pickedId = null;
    save();
    render();
  });

  $("removeDone").addEventListener("click", function () {
    items = items.filter(function (x) { return !x.done; });
    save();
    render();
  });

  var armed;
  function disarm() {
    clearTimeout(armed);
    armed = null;
    clearBtn.textContent = "Liste leeren";
  }
  clearBtn.addEventListener("click", function () {
    if (!armed) {
      clearBtn.textContent = "Wirklich löschen?";
      armed = setTimeout(disarm, 4000);
      return;
    }
    disarm();
    items = [];
    pickedId = null;
    save();
    render();
  });

  $("printBtn").addEventListener("click", function () {
    today();
    if (isIOS && standalone) printByShare();
    else window.print();
  });
  $("shareBtn").addEventListener("click", share);
  $("pasteBtn").addEventListener("click", function () {
    var help = function () { toast("Tippe lange in das Eingabefeld und wähle „Einfügen“."); input.focus(); };
    if (!navigator.clipboard || !navigator.clipboard.readText) { help(); return; }
    navigator.clipboard.readText().then(function (text) {
      if (text.trim()) importText(text);
      else toast("Die Zwischenablage ist leer.");
    }, help);
  });

  /* ---------- Einstellungsfenster ---------- */
  function check(name, value) {
    document.querySelectorAll('input[name="' + name + '"]').forEach(function (r) { r.checked = r.value === value; });
  }
  function fillSettings() {
    if ($("setUser")) $("setUser").value = settings.benutzer;
    $("setName").value = settings.name;
    check("farbe", settings.farbe);
    $("setColor").value = settings.farbe;
    check("darstellung", settings.darstellung);
    check("schrift", settings.schrift);
    $("setFavs").value = settings.favoriten.join("\n");
    $("setBottom").checked = settings.abgehakteNachUnten;
    if ($("setWake")) $("setWake").checked = settings.wachBleiben;
    if ($("setFun")) $("setFun").checked = settings.lustigeSprueche;
    var blank = $("setBlank");
    var value = String(settings.leereZeilen);
    if (!Array.from(blank.options).some(function (o) { return o.value === value; })) {
      blank.add(new Option(value, value));
    }
    blank.value = value;
  }
  function change(key, value) {
    var checked = clean(Object.fromEntries([[key, value]]));
    if (key in checked) own[key] = checked[key];
    else delete own[key];
    write(SET_KEY, own);
    apply();
  }

  $("openSettings").addEventListener("click", function () { fillSettings(); dialog.showModal(); });
  if ($("setUser")) {
    $("setUser").addEventListener("input", function (e) { change("benutzer", e.target.value); });
  }
  $("setName").addEventListener("input", function (e) { change("name", e.target.value); });
  $("setColor").addEventListener("input", function (e) { change("farbe", e.target.value); check("farbe", e.target.value); });
  ["farbe", "darstellung", "schrift"].forEach(function (name) {
    document.querySelectorAll('input[name="' + name + '"]').forEach(function (r) {
      r.addEventListener("change", function () {
        change(name, r.value);
        if (name === "farbe") $("setColor").value = r.value;
      });
    });
  });
  $("setFavs").addEventListener("input", function (e) { change("favoriten", e.target.value.split("\n")); });
  $("setBottom").addEventListener("change", function (e) { change("abgehakteNachUnten", e.target.checked); });
  if ($("setWake")) {
    $("setWake").addEventListener("change", function (e) { change("wachBleiben", e.target.checked); });
  }
  if ($("setFun")) {
    $("setFun").addEventListener("change", function (e) { change("lustigeSprueche", e.target.checked); });
  }
  $("setBlank").addEventListener("change", function (e) { change("leereZeilen", Number(e.target.value)); });
  $("resetSettings").addEventListener("click", function () {
    own = {};
    write(SET_KEY, own);
    apply();
    fillSettings();
  });

  /* ---------- Installieren ---------- */
  var installPrompt = null;
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    installPrompt = e;
    $("installBox").hidden = false;
    $("installBtn").hidden = false;
    $("installHint").hidden = true;
  });
  $("installBtn").addEventListener("click", function () {
    if (!installPrompt) return;
    installPrompt.prompt();
    installPrompt = null;
    $("installBox").hidden = true;
  });
  window.addEventListener("appinstalled", function () { $("installBox").hidden = true; });
  if (isIOS && !standalone) {
    $("installBox").hidden = false;
    $("installBtn").hidden = true;
    $("installHint").textContent = "Als App: in Safari auf „Teilen“ tippen, dann „Zu Home-Bildschirm hinzufügen“.";
  }

  /* ---------- Start ---------- */
  window.addEventListener("beforeprint", today);
  window.addEventListener("storage", function (e) {
    if (e.key === LIST_KEY) { items = loadItems(); render(); }
    if (e.key === SET_KEY) { own = clean(read(SET_KEY, {})); apply(); }
  });
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) today();
    syncWakeLock();
  });

  today();
  apply();
  if (document.fonts) {
    document.fonts.load("400 32px Barlow");
    document.fonts.load("700 64px 'Barlow Kopf'");
  }
  if (!window.VORGABEN) toast("In einstellungen.js steckt ein Tippfehler. Die App nutzt die Standardwerte.");
  if (standalone && navigator.storage && navigator.storage.persist) navigator.storage.persist();
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    navigator.serviceWorker.register("sw.js").catch(function () {});
  }
})();
