(function () {
  "use strict";

  window.ARTIKEL_KATALOG = [
    {
      id: "tk",
      name: "Tiefkühlkost",
      unterkategorien: [
        {
          name: "Pizza & Flammkuchen",
          artikel: [
            "Pizza Margherita", "Pizza Salami", "Pizza Tonno", "Pizza Funghi",
            "Pizza Quattro Formaggi", "Flammkuchen Elsässer Art", "Mini-Pizzen", "Calzone"
          ]
        },
        {
          name: "Fertiggerichte",
          artikel: [
            "Lasagne", "Bami Goreng", "Nasi Goreng", "Cordon Bleu", "Hähnchen-Frikassee",
            "Chili con Carne", "Rouladen", "Gulasch", "Maultaschen", "Spätzle-Pfanne"
          ]
        },
        {
          name: "Pommes & Kartoffeln",
          artikel: [
            "Pommes frites", "Backofen-Pommes", "Kroketten", "Kartoffelpuffer / Reibekuchen",
            "Rösti", "Süßkartoffel-Pommes", "Kartoffelspalten"
          ]
        },
        {
          name: "Gemüse & Kräuter (TK)",
          artikel: [
            "Rahmspinat", "Blattspinat", "Erbsen", "Brokkoli", "Blumenkohl",
            "Kaisergemüse", "Bohnen (grün)", "Suppengemüse TK", "TK-Kräutermischung", "Dill TK"
          ]
        },
        {
          name: "Fleisch, Fisch & Geflügel (TK)",
          artikel: [
            "Fischstäbchen", "Lachsfilet TK", "Seelachsfilet TK", "Garnelen / Shrimps TK",
            "Hähnchenbrustfilet TK", "Chicken Nuggets", "Rinderhackfleisch TK", "Bratwürstchen TK"
          ]
        },
        {
          name: "Eis & Desserts (TK)",
          artikel: [
            "Vanilleeis", "Schokoladeneis", "Erdbeereis", "Eis am Stiel",
            "Fruchteis / Sorbet", "Waffeln TK", "Apfelstrudel TK", "Himbeeren TK"
          ]
        }
      ]
    },
    {
      id: "haushalt",
      name: "Haushaltsmittel",
      unterkategorien: [
        {
          name: "Waschen & Weichspüler",
          artikel: [
            "Vollwaschmittel", "Colorwaschmittel", "Feinwaschmittel",
            "Weichspüler", "Fleckenspray / Fleckenentferner", "Waschmaschinen-Reiniger"
          ]
        },
        {
          name: "Spülen & Küche",
          artikel: [
            "Spülmittel", "Geschirrspültabs", "Klarspüler", "Spülmaschinensalz",
            "Schwämme", "Scheuerschwämme", "Geschirrtücher", "Backpapier",
            "Frischhaltefolie", "Alufolie", "Gefrierbeutel", "Müllbeutel"
          ]
        },
        {
          name: "Putzen & Bad",
          artikel: [
            "Allzweckreiniger", "WC-Reiniger", "Badreiniger", "Glasreiniger",
            "Entkalker", "Rohreiniger", "Mikrofasertücher", "Einweghandschuhe"
          ]
        },
        {
          name: "Papierwaren & Kerzen",
          artikel: [
            "Toilettenpapier", "Küchenrolle", "Taschentücher", "Servietten",
            "Teelichter", "Stabkerzen", "Streichhölzer / Feuerzeug"
          ]
        }
      ]
    },
    {
      id: "obst-gemuese",
      name: "Obst & Gemüse",
      unterkategorien: [
        {
          name: "Obst",
          artikel: [
            "Äpfel", "Bananen", "Orangen", "Mandarinen / Clementinen", "Trauben",
            "Erdbeeren", "Heidelbeeren", "Birnen", "Zitronen", "Limetten",
            "Avocado", "Mango", "Kiwi", "Melone"
          ]
        },
        {
          name: "Gemüse & Salat",
          artikel: [
            "Tomaten", "Cherrytomaten", "Gurke", "Paprika", "Karotten / Möhren",
            "Zwiebeln", "Rote Zwiebeln", "Knoblauch", "Kartoffeln", "Zucchini",
            "Aubergine", "Champignons", "Eisbergsalat", "Feldsalat", "Rucola"
          ]
        },
        {
          name: "Frische Kräuter",
          artikel: [
            "Petersilie", "Schnittlauch", "Basilikum", "Koriander", "Minze", "Rosmarin"
          ]
        }
      ]
    },
    {
      id: "kuehlregal",
      name: "Kühlregal & Milchprodukte",
      unterkategorien: [
        {
          name: "Milch, Butter & Eier",
          artikel: [
            "Vollmilch", "Haltbare Milch (H-Milch)", "Hafermilch", "Butter",
            "Margarine", "Eier", "Schlagsahne", "Schmand", "Saure Sahne"
          ]
        },
        {
          name: "Joghurt, Quark & Dessert",
          artikel: [
            "Naturjoghurt", "Fruchtjoghurt", "Griechischer Joghurt", "Speisequark",
            "Magerquark", "Schichtkäse", "Pudding", "Milchreis"
          ]
        },
        {
          name: "Käse",
          artikel: [
            "Gouda", "Emmentaler", "Bergkäse", "Camembert", "Feta / Hirtenkäse",
            "Mozzarella", "Frischkäse", "Parmesan / Hartkäse", "Schmelzkäse"
          ]
        },
        {
          name: "Wurst, Aufschnitt & Frischfleisch",
          artikel: [
            "Kochschinken", "Rohschinken / Serrano", "Salami", "Geflügelaufschnitt",
            "Leberwurst", "Wiener Würstchen", "Hackfleisch (gemischt)", "Hähnchenbrust",
            "Schweineschnitzel", "Rumpsteak / Rindfleisch"
          ]
        }
      ]
    },
    {
      id: "brot-backen",
      name: "Brot, Backwaren & Frühstück",
      unterkategorien: [
        {
          name: "Brot & Brötchen",
          artikel: [
            "Mischbrot", "Vollkornbrot", "Sauerteigbrot", "Toastbrot",
            "Brötchen", "Laugenbrötchen / Brezeln", "Croissants", "Knäckebrot"
          ]
        },
        {
          name: "Müsli, Brotaufstrich & Honig",
          artikel: [
            "Haferflocken", "Müsli", "Cornflakes", "Nuss-Nougat-Creme",
            "Marmelade / Konfitüre", "Honig", "Erdnussbutter"
          ]
        }
      ]
    },
    {
      id: "vorrat",
      name: "Vorrat, Nudeln, Reis & Konserven",
      unterkategorien: [
        {
          name: "Nudeln, Reis & Getreide",
          artikel: [
            "Spaghetti", "Penne / Rigatoni", "Fusilli", "Reis (Basmati / Jasmin)",
            "Risottoreis", "Couscous", "Linsen", "Kichererbsen"
          ]
        },
        {
          name: "Konserven, Saucen & Gewürze",
          artikel: [
            "Passierte Tomaten", "Gehackte Tomaten", "Tomatenmark", "Mais (Dose)",
            "Kidneybohnen", "Thunfisch (Dose)", "Olivenöl", "Sonnenblumenöl",
            "Essig", "Salz", "Pfeffer", "Brühe (Gemüse / Rind)", "Ketchup", "Senf", "Mayonnaise"
          ]
        },
        {
          name: "Backzutaten",
          artikel: [
            "Weizenmehl", "Zucker", "Brauner Zucker", "Backpulver",
            "Trockenhefe", "Vanillezucker", "Backkakao"
          ]
        }
      ]
    },
    {
      id: "getraenke",
      name: "Getränke & Kaffee",
      unterkategorien: [
        {
          name: "Wasser, Saft & Limo",
          artikel: [
            "Mineralwasser mit Kohlensäure", "Stilles Wasser", "Apfelsaft", "Orangensaft",
            "Cola", "Cola Zero / Light", "Limonade", "Eistee", "Tonic Water"
          ]
        },
        {
          name: "Kaffee & Tee",
          artikel: [
            "Kaffeebohnen", "Filterkaffee", "Instantkaffee / Löslicher Kaffee",
            "Schwarztee", "Kräutertee", "Grüner Tee", "Kakao / Trinkschokolade"
          ]
        },
        {
          name: "Bier, Wein & Spirituosen",
          artikel: [
            "Pils / Bier", "Weizenbier", "Alkoholfreies Bier", "Rotwein",
            "Weißwein", "Sekt / Prosecco"
          ]
        }
      ]
    },
    {
      id: "drogerie",
      name: "Drogerie & Körperpflege",
      unterkategorien: [
        {
          name: "Duschen, Haare & Zahnpflege",
          artikel: [
            "Duschgel", "Shampoo", "Spülung / Conditioner", "Zahnpasta",
            "Zahnbürsten", "Mundspülung", "Deo", "Handseife", "Bodylotion", "Gesichtscreme"
          ]
        },
        {
          name: "Rasur, Pflege & Apotheke",
          artikel: [
            "Rasierer / Rasierklingen", "Rasierschaum / Rasiergel", "Lippenpflege",
            "Pflaster", "Schmerztabletten (Vorrat)", "Desinfektionsmittel"
          ]
        }
      ]
    },
    {
      id: "snacks",
      name: "Snacks, Süßes & Knabbereien",
      unterkategorien: [
        {
          name: "Chips, Nüsse & Salzgebäck",
          artikel: [
            "Kartoffelchips", "Tortilla-Chips / Nachos", "Erdnüsse / Nussmischung",
            "Salzstangen", "Popcorn"
          ]
        },
        {
          name: "Schokolade, Gummibärchen & Kekse",
          artikel: [
            "Tafelschokolade", "Pralinen / Schokoriegel", "Fruchtgummi / Gummibärchen",
            "Kekse / Butterkekse", "Waffeln"
          ]
        }
      ]
    },
    {
      id: "sonstiges",
      name: "Haustier & Sonstiges",
      unterkategorien: [
        {
          name: "Haustierbedarf",
          artikel: [
            "Katzenfutter (Nass)", "Katzenfutter (Trocken)", "Katzenstreu",
            "Hundefutter", "Leckerlis"
          ]
        },
        {
          name: "Batterien & Kleinkram",
          artikel: [
            "Batterien AA", "Batterien AAA", "Glühbirnen / LED-Lampen"
          ]
        }
      ]
    }
  ];
})();
