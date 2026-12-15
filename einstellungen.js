/*
  DEINE VORGABEN FÜR DIE EINKAUFSLISTE

  Diese Werte gelten auf jedem Gerät. Was du in der App unter
  "Einstellungen" änderst, hat auf dem jeweiligen Gerät Vorrang.

  Ändere nur, was rechts vom Doppelpunkt steht.
  Anführungszeichen und Kommas stehen lassen.
*/
window.VORGABEN = {
  // Überschrift in der App und auf dem Ausdruck
  name: "Einkaufsliste",

  // Dein Vorname für die Begrüßung ("Hallo ...")
  benutzer: "",
  
  // Farbe: Grün #1c6a4e, Blau #1f56a8, Rot #a8322a, Orange #b85a0a, Violett #6b3fa0
  farbe: "#2F4B68",

  // "auto" (wie das Gerät), "hell" oder "dunkel"
  darstellung: "auto",

  // "normal", "gross" oder "sehr-gross"
  schrift: "gross",

  // Knöpfe zum schnellen Hinzufügen
  favoriten: ["Monster", "Milch", "Eier", "Butter", "Käse", "Wurst"],

  // true = abgehakte Artikel rutschen nach unten, false = sie bleiben stehen
  abgehakteNachUnten: true,
  wachBleiben: false,
  // Leere Zeilen auf dem Ausdruck zum Dazuschreiben
  leereZeilen: 6
};
