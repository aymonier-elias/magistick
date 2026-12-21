[
	{
		"id": "crane",
		"nom": "Tête de mort",
		"hauteur": 12,
		"largeur": 10,
		"profondeur": 7
	},
	{
		"id": "sapin",
		"nom": "Sapin",
		"hauteur": 14,
		"largeur": 11,
		"profondeur": 3
	},
	{
		"id": "citrouille",
		"nom": "Citrouille"
	},
	{
		"id": "oeil_sauron",
		"nom": "Œil de Sauron",
		"hauteur": 7,
		"largeur": 13,
		"profondeur": 3
	},
	{
		"id": "oeil",
		"nom": "Œil de cyclope",
		"hauteur": 6,
		"largeur": 12,
		"profondeur": 3
	},
	{
		"id": "rune",
		"nom": "Rune"
	},
	{
		"id": "lune",
		"nom": "Lune"
	},
	{
		"id": "soleil",
		"nom": "Soleil"
	},
	{
		"id": "flocon",
		"nom": "Flocon",
		"hauteur": 12,
		"largeur": 11,
		"profondeur": 1.2
	},
	{
		"id": "feuille",
		"nom": "Feuille"
	},
	{
		"id": "chauve_souris",
		"nom": "Chauve-souris"
	},
	{
		"id": "fantome",
		"nom": "Fantôme"
	},
	{
		"id": "dragon",
		"nom": "Dragon"
	},
	{
		"id": "papillon",
		"nom": "Papillon"
	},
	{
		"id": "fleur",
		"nom": "Fleur"
	},
	{
		"id": "pique",
		"nom": "Pointe"
	},
	{
		"id": "as_de_pique",
		"nom": "As de pique"
	},
	{
		"id": "etoile",
		"nom": "Étoile"
	},
	{
		"id": "coeur",
		"nom": "Cœur"
	},
	{
		"id": "flamme",
		"nom": "Flamme"
	},
	{
		"id": "sphere",
		"nom": "Sphère",
		"hauteur": 14,
		"largeur": 14,
		"profondeur": 14
	},
	{
		"id": "poire",
		"nom": "Goutte"
	},
	{
		"id": "diamant",
		"nom": "Diamant"
	},
	{
		"id": "prisme",
		"nom": "Prisme"
	},
	{
		"id": "ovale",
		"nom": "Ovale"
	},
	{
		"id": "coussin",
		"nom": "Coussin"
	},
	{
		"id": "allonge",
		"nom": "Cristal allongé"
	},
	{
		"id": "sauvage",
		"nom": "Cristal brut"
	}
].map((f) => f.id);
//#endregion
//#region src/decorationDiamant.js
var MOTIFS_DIAMANT = [
	[
		"aucun",
		"Aucune décoration",
		"La pierre reste dégagée."
	],
	[
		"lames",
		"Lames torsadées",
		"Trois lames d’argent filetées d’or s’enroulent autour de la pierre, entre deux longues cornes."
	],
	[
		"anneau_epines",
		"Anneau aux épines",
		"Un anneau sombre doublé d’or, hérissé de pointes et encadré de cornes."
	],
	[
		"croissant",
		"Croissant sylvestre",
		"Des branches en croissant recourbées, avec chaînettes et pendentifs."
	],
	[
		"soleil",
		"Soleil royal",
		"Un soleil doré à double anneau et rayons alternés autour de la pierre."
	],
	[
		"couronne_cornes",
		"Couronne aux cornes",
		"Une couronne perlée portée par deux cornes de flamme recourbées."
	],
	[
		"lunaire",
		"Croissant de Sélène",
		"Un diadème lunaire et trois charmes suspendus : lune, étoile et cristal."
	],
	[
		"astrale",
		"Orrery astral",
		"Trois orbites inclinées, des satellites et une étoile pendante."
	],
	[
		"lotus",
		"Lotus impérial",
		"Six pétales galbés et nervurés, comme une fleur de joaillerie."
	],
	[
		"talismans",
		"Couronne aux talismans",
		"Une couronne à fleurons et six chaînes de petits charmes."
	],
	[
		"griffes",
		"Quatre griffes",
		"Quatre supports fins entourent la pierre."
	],
	[
		"couronne",
		"Couronne",
		"Un cercle et huit pointes sous la pierre."
	],
	[
		"berceau",
		"Berceau ajouré",
		"Une monture fine soutient le bas de la pierre."
	],
	[
		"volutes",
		"Volutes",
		"Six branches en spirales réparties autour de la pierre."
	],
	[
		"ailes",
		"Ailes sculptées",
		"Deux éventails de métal encadrent la pierre."
	],
	[
		"petales",
		"Pétales",
		"Six pétales ouverts forment une monture florale."
	],
	[
		"cage",
		"Cage d’orfèvre",
		"Six fines arches se referment au-dessus de la pierre, comme une cage précieuse."
	],
	[
		"epines",
		"Couronne d’épines",
		"Des branches de ronce hérissées d’épines enlacent la pierre."
	],
	[
		"filigrane",
		"Filigrane",
		"Une dentelle de boucles fines tout autour de la pierre."
	],
	[
		"vrilles",
		"Vrilles",
		"Trois tiges s’enroulent en spirale autour de la pierre."
	]
];
var FORMES_PIERRE = [
	[
		"coeur_taille",
		"Cœur taillé",
		"Un cœur facetté et biseauté, taillé comme un bijou."
	],
	[
		"phenix",
		"Phénix",
		"Des ailes sculptées aux couleurs de ta pierre et un corps doré."
	],
	[
		"double",
		"Pierres jumelles",
		"Deux gemmes côte à côte, réunies sur le même sceptre."
	],
	[
		"diamant",
		"Diamant facetté",
		"Une pierre à pointes symétriques."
	],
	[
		"ovale",
		"Gemme ovale",
		"Une silhouette arrondie et facettée."
	],
	[
		"allonge",
		"Cristal allongé",
		"Une longue pointe de cristal."
	],
	[
		"sauvage",
		"Cristal brut",
		"Une pierre irrégulière, plus naturelle."
	],
	[
		"amas",
		"Amas de cristaux",
		"Plusieurs cristaux réunis."
	],
	[
		"prisme",
		"Prisme hexagonal",
		"Six faces, une ceinture et une pointe taillée."
	],
	[
		"trillion",
		"Trillion",
		"Une pierre triangulaire aux côtés légèrement bombés."
	],
	[
		"lune",
		"Croissant de lune",
		"Une pierre taillée en croissant, cornes vers le ciel."
	],
	[
		"octogone",
		"Taille émeraude",
		"Un octogone à degrés, table plate et facettes en gradins."
	],
	[
		"dome",
		"Taille rose",
		"Un dôme couvert de facettes triangulaires sur une base plate."
	],
	[
		"briolette",
		"Briolette",
		"Une goutte entièrement facettée, sans table."
	]
];
//#endregion
//#region src/formesEmbout.js
var FORMES_EMBOUT_MENU = [
	["griffes", "Griffes royales"],
	["boule", "Boule"],
	["lotus", "Lotus impérial"],
	["reliquaire", "Reliquaire torsadé"]
];
var FORMES_EMBOUT_CACHEES = {
	pointe: "Pointe de lance",
	cristal: "Cristal suspendu",
	etoile: "Étoile",
	croissant: "Croissant de lune",
	spirale: "Spirale",
	cube: "Cube sur la pointe",
	flamme: "Flamme",
	coeur: "Cœur",
	goutte: "Goutte",
	cloche: "Bulbe",
	anneaux: "Anneaux empilés",
	serre: "Serre de dragon",
	crane: "Petit crâne",
	ailes: "Ailes",
	racines: "Racines",
	couronne: "Couronne",
	gemme: "Gemme taillée",
	geometrique: "Polyèdre géométrique",
	trident: "Trident",
	pyramide: "Pyramide",
	lanterne: "Lanterne",
	tulipe: "Tulipe",
	creation: "Création unique"
};
[...FORMES_EMBOUT_MENU.map(([id]) => id), ...Object.keys(FORMES_EMBOUT_CACHEES)];
var nomFormeEmbout = (id) => Object.fromEntries(FORMES_EMBOUT_MENU)[id] || FORMES_EMBOUT_CACHEES[id] || id;
//#endregion
//#region src/conversation.js
var CHOIX_MANCHE = [
	["aucun", "Bâton simple"],
	["anneaux", "Anneaux sculptés"],
	["spirale", "Liane en spirale"],
	["tresse", "Tresse à trois brins"],
	["losanges", "Losanges entrelacés"]
];
//#endregion
//#region src/manchesSignatures.js
var MANCHES_SIGNATURES = [
	[
		"simple",
		"Manche simple",
		0,
		"#70452b"
	],
	[
		"imperial",
		"Serment impérial",
		0,
		"#2f2a36"
	],
	[
		"sylvestre",
		"Gardien sylvestre",
		.08,
		"#5a3d26"
	],
	[
		"nomade",
		"Talisman nomade",
		.18,
		"#987344"
	],
	[
		"astral",
		"Voie astrale",
		0,
		"#2c3350"
	],
	[
		"royal",
		"Colonne royale",
		0,
		"#ece3d0"
	]
];
//#endregion
//#region src/tarifsSceptre.js
var TARIFS = {
	manche: {
		bois: 45,
		metal: 65,
		cristal: 85,
		verre: 70,
		pierre: 65,
		defaut: 45
	},
	taille: {
		court: -10,
		standard: 0,
		long: 15
	},
	pierre: {
		defaut: 30,
		diamant: 40,
		ovale: 35,
		poire: 38,
		coussin: 38,
		prisme: 34,
		allonge: 32,
		sauvage: 28,
		amas: 45,
		double: 55,
		marquise: 42,
		trillion: 40,
		lune: 44,
		octogone: 46,
		dome: 36,
		briolette: 48,
		coeur_taille: 50,
		rectangle: 36,
		cerf_lunaire: 90,
		phenix: 90,
		personnalisee: 65
	},
	pierreSupplementaire: 18,
	monture: {
		aucun: 0,
		defaut: 25,
		griffes: 15,
		couronne: 22,
		berceau: 18,
		volutes: 24,
		ailes: 28,
		petales: 22,
		lunaire: 35,
		astrale: 38,
		lotus: 32,
		talismans: 36,
		cage: 30,
		epines: 26,
		filigrane: 32,
		vrilles: 24,
		lames: 42,
		anneau_epines: 40,
		croissant: 44,
		soleil: 42,
		couronne_cornes: 46,
		personnalisee: 40
	},
	ornements: {
		aucun: 0,
		defaut: 15
	},
	gravure: {
		aucune: 0,
		aucun: 0,
		prenom: 12,
		runes: 18,
		symboles: 18,
		defaut: 12
	},
	embout: {
		defaut: 14,
		griffes: 12,
		boule: 10,
		creation: 24
	}
};
var prix = (table, cle) => table[cle] ?? table.defaut ?? 0;
var nomDans = (liste, id) => liste.find(([v]) => v === id)?.[1];
function recapitulatifPrix(s) {
	const forme = s.forme_cristal || "diamant", nombre = Math.max(1, Number(s.nombre_pierres) || (forme === "double" ? 2 : 1));
	const monture = s.type_deco_diamant || "aucun", ornement = s.type_ornement || "aucun", gravure = s.type_gravure || "aucune", embout = s.forme_embout || "griffes";
	const taille = s.taille_baton || "standard";
	const presentes = [
		[
			"Manche",
			`${s.style_manche && s.style_manche !== "simple" ? (nomDans(MANCHES_SIGNATURES, s.style_manche) || "") + " · " : ""}${{
				bois: "Bois",
				metal: "Métal",
				cristal: "Cristal",
				verre: "Verre",
				pierre: "Pierre"
			}[s.materiau] || "Bois"} · ${{
				court: "court",
				standard: "standard",
				long: "long"
			}[taille] || "standard"}`,
			prix(TARIFS.manche, s.materiau) + prix(TARIFS.taille, taille)
		],
		[
			"Pierre",
			`${nomDans(FORMES_PIERRE, forme) || "Pierre sur mesure"}${nombre > 1 ? " × " + nombre : ""}`,
			prix(TARIFS.pierre, forme) + (nombre > 1 && forme !== "double" ? (nombre - 1) * TARIFS.pierreSupplementaire : 0)
		],
		[
			"Monture",
			nomDans(MOTIFS_DIAMANT, monture) || (monture === "personnalisee" ? "Monture sur mesure" : "Aucune"),
			prix(TARIFS.monture, monture)
		],
		[
			"Ornements",
			nomDans(CHOIX_MANCHE, ornement) || "Aucun",
			prix(TARIFS.ornements, ornement)
		],
		[
			"Gravure",
			gravure === "prenom" ? `Prénom${s.prenom_gravure ? " « " + s.prenom_gravure + " »" : ""}` : {
				runes: "Runes",
				symboles: "Symboles"
			}[gravure] || "Aucune",
			prix(TARIFS.gravure, gravure)
		],
		[
			"Embout",
			nomFormeEmbout(embout),
			prix(TARIFS.embout, embout)
		]
	].filter(([element]) => !(element === "Monture" && monture === "aucun") && !(element === "Ornements" && ornement === "aucun") && !(element === "Gravure" && ![
		"prenom",
		"runes",
		"symboles"
	].includes(gravure)));
	return {
		lignes: presentes,
		total: presentes.reduce((t, [, , p]) => t + p, 0)
	};
}
var euros = (n) => new Intl.NumberFormat("fr-FR", {
	style: "currency",
	currency: "EUR",
	maximumFractionDigits: 0
}).format(n);
//#endregion
export { TARIFS, euros, recapitulatifPrix };
