"""Build SQL for non-geography answer lists in EN/PT/IT.

Sources: language names from Unicode CLDR (via babel); elements, planets, zodiac
signs and Greek letters written out here. Familiarity: wordfreq Zipf score.

Usage: python3 -I build_lists_seed.py > ../supabase/migrations/<ts>_lists_seed.sql
"""
from babel import Locale
from wordfreq import zipf_frequency

# symbol, English, Portuguese (pt-PT), Italian
ELEMENTS = [
    ("H", "Hydrogen", "Hidrogénio", "Idrogeno"), ("He", "Helium", "Hélio", "Elio"),
    ("Li", "Lithium", "Lítio", "Litio"), ("Be", "Beryllium", "Berílio", "Berillio"),
    ("B", "Boron", "Boro", "Boro"), ("C", "Carbon", "Carbono", "Carbonio"),
    ("N", "Nitrogen", "Azoto", "Azoto"), ("O", "Oxygen", "Oxigénio", "Ossigeno"),
    ("F", "Fluorine", "Flúor", "Fluoro"), ("Ne", "Neon", "Néon", "Neon"),
    ("Na", "Sodium", "Sódio", "Sodio"), ("Mg", "Magnesium", "Magnésio", "Magnesio"),
    ("Al", "Aluminium", "Alumínio", "Alluminio"), ("Si", "Silicon", "Silício", "Silicio"),
    ("P", "Phosphorus", "Fósforo", "Fosforo"), ("S", "Sulfur", "Enxofre", "Zolfo"),
    ("Cl", "Chlorine", "Cloro", "Cloro"), ("Ar", "Argon", "Árgon", "Argon"),
    ("K", "Potassium", "Potássio", "Potassio"), ("Ca", "Calcium", "Cálcio", "Calcio"),
    ("Sc", "Scandium", "Escândio", "Scandio"), ("Ti", "Titanium", "Titânio", "Titanio"),
    ("V", "Vanadium", "Vanádio", "Vanadio"), ("Cr", "Chromium", "Crómio", "Cromo"),
    ("Mn", "Manganese", "Manganês", "Manganese"), ("Fe", "Iron", "Ferro", "Ferro"),
    ("Co", "Cobalt", "Cobalto", "Cobalto"), ("Ni", "Nickel", "Níquel", "Nichel"),
    ("Cu", "Copper", "Cobre", "Rame"), ("Zn", "Zinc", "Zinco", "Zinco"),
    ("Ga", "Gallium", "Gálio", "Gallio"), ("Ge", "Germanium", "Germânio", "Germanio"),
    ("As", "Arsenic", "Arsénio", "Arsenico"), ("Se", "Selenium", "Selénio", "Selenio"),
    ("Br", "Bromine", "Bromo", "Bromo"), ("Kr", "Krypton", "Crípton", "Kripton"),
    ("Rb", "Rubidium", "Rubídio", "Rubidio"), ("Sr", "Strontium", "Estrôncio", "Stronzio"),
    ("Y", "Yttrium", "Ítrio", "Ittrio"), ("Zr", "Zirconium", "Zircónio", "Zirconio"),
    ("Nb", "Niobium", "Nióbio", "Niobio"), ("Mo", "Molybdenum", "Molibdénio", "Molibdeno"),
    ("Tc", "Technetium", "Tecnécio", "Tecnezio"), ("Ru", "Ruthenium", "Ruténio", "Rutenio"),
    ("Rh", "Rhodium", "Ródio", "Rodio"), ("Pd", "Palladium", "Paládio", "Palladio"),
    ("Ag", "Silver", "Prata", "Argento"), ("Cd", "Cadmium", "Cádmio", "Cadmio"),
    ("In", "Indium", "Índio", "Indio"), ("Sn", "Tin", "Estanho", "Stagno"),
    ("Sb", "Antimony", "Antimónio", "Antimonio"), ("Te", "Tellurium", "Telúrio", "Tellurio"),
    ("I", "Iodine", "Iodo", "Iodio"), ("Xe", "Xenon", "Xénon", "Xeno"),
    ("Cs", "Caesium", "Césio", "Cesio"), ("Ba", "Barium", "Bário", "Bario"),
    ("La", "Lanthanum", "Lantânio", "Lantanio"), ("Ce", "Cerium", "Cério", "Cerio"),
    ("Pr", "Praseodymium", "Praseodímio", "Praseodimio"), ("Nd", "Neodymium", "Neodímio", "Neodimio"),
    ("Pm", "Promethium", "Promécio", "Promezio"), ("Sm", "Samarium", "Samário", "Samario"),
    ("Eu", "Europium", "Európio", "Europio"), ("Gd", "Gadolinium", "Gadolínio", "Gadolinio"),
    ("Tb", "Terbium", "Térbio", "Terbio"), ("Dy", "Dysprosium", "Disprósio", "Disprosio"),
    ("Ho", "Holmium", "Hólmio", "Olmio"), ("Er", "Erbium", "Érbio", "Erbio"),
    ("Tm", "Thulium", "Túlio", "Tulio"), ("Yb", "Ytterbium", "Itérbio", "Itterbio"),
    ("Lu", "Lutetium", "Lutécio", "Lutezio"), ("Hf", "Hafnium", "Háfnio", "Afnio"),
    ("Ta", "Tantalum", "Tântalo", "Tantalio"), ("W", "Tungsten", "Tungsténio", "Tungsteno"),
    ("Re", "Rhenium", "Rénio", "Renio"), ("Os", "Osmium", "Ósmio", "Osmio"),
    ("Ir", "Iridium", "Irídio", "Iridio"), ("Pt", "Platinum", "Platina", "Platino"),
    ("Au", "Gold", "Ouro", "Oro"), ("Hg", "Mercury", "Mercúrio", "Mercurio"),
    ("Tl", "Thallium", "Tálio", "Tallio"), ("Pb", "Lead", "Chumbo", "Piombo"),
    ("Bi", "Bismuth", "Bismuto", "Bismuto"), ("Po", "Polonium", "Polónio", "Polonio"),
    ("At", "Astatine", "Ástato", "Astato"), ("Rn", "Radon", "Rádon", "Radon"),
    ("Fr", "Francium", "Frâncio", "Francio"), ("Ra", "Radium", "Rádio", "Radio"),
    ("Ac", "Actinium", "Actínio", "Attinio"), ("Th", "Thorium", "Tório", "Torio"),
    ("Pa", "Protactinium", "Protactínio", "Protoattinio"), ("U", "Uranium", "Urânio", "Uranio"),
    ("Np", "Neptunium", "Neptúnio", "Nettunio"), ("Pu", "Plutonium", "Plutónio", "Plutonio"),
    ("Am", "Americium", "Amerício", "Americio"), ("Cm", "Curium", "Cúrio", "Curio"),
    ("Bk", "Berkelium", "Berquélio", "Berkelio"), ("Cf", "Californium", "Califórnio", "Californio"),
    ("Es", "Einsteinium", "Einsténio", "Einsteinio"), ("Fm", "Fermium", "Férmio", "Fermio"),
    ("Md", "Mendelevium", "Mendelévio", "Mendelevio"), ("No", "Nobelium", "Nobélio", "Nobelio"),
    ("Lr", "Lawrencium", "Laurêncio", "Laurenzio"), ("Rf", "Rutherfordium", "Rutherfórdio", "Rutherfordio"),
    ("Db", "Dubnium", "Dúbnio", "Dubnio"), ("Sg", "Seaborgium", "Seabórgio", "Seaborgio"),
    ("Bh", "Bohrium", "Bóhrio", "Bohrio"), ("Hs", "Hassium", "Hássio", "Hassio"),
    ("Mt", "Meitnerium", "Meitnério", "Meitnerio"), ("Ds", "Darmstadtium", "Darmstácio", "Darmstadtio"),
    ("Rg", "Roentgenium", "Roentgénio", "Roentgenio"), ("Cn", "Copernicium", "Copernício", "Copernicio"),
    ("Nh", "Nihonium", "Nihónio", "Nihonio"), ("Fl", "Flerovium", "Fleróvio", "Flerovio"),
    ("Mc", "Moscovium", "Moscóvio", "Moscovio"), ("Lv", "Livermorium", "Livermório", "Livermorio"),
    ("Ts", "Tennessine", "Tenesso", "Tennesso"), ("Og", "Oganesson", "Oganésson", "Oganesson"),
]
# Extra spellings accepted in any language.
ELEMENT_ALTS = {
    "N": ["Nitrogénio", "Nitrogenio", "Nitrogeno"], "Al": ["Aluminum"], "S": ["Sulphur"],
    "Cs": ["Cesium"], "Cr": ["Cromo"], "Ne": ["Neônio", "Neonio"], "Ar": ["Argônio", "Argonio"],
    "Kr": ["Criptônio", "Criptonio", "Cripton"], "Xe": ["Xenônio", "Xenonio"], "Rn": ["Radônio", "Radonio"],
    "W": ["Wolfram", "Volfrâmio", "Volframio"], "I": ["Iodo"],
}
NOBLE = {"He", "Ne", "Ar", "Kr", "Xe", "Rn", "Og"}
HALOGEN = {"F", "Cl", "Br", "I", "At", "Ts"}

PLANETS = [
    ("mercury", "Mercury", "Mercúrio", "Mercurio"), ("venus", "Venus", "Vénus", "Venere"),
    ("earth", "Earth", "Terra", "Terra"), ("mars", "Mars", "Marte", "Marte"),
    ("jupiter", "Jupiter", "Júpiter", "Giove"), ("saturn", "Saturn", "Saturno", "Saturno"),
    ("uranus", "Uranus", "Úrano", "Urano"), ("neptune", "Neptune", "Neptuno", "Nettuno"),
]
ZODIAC = [
    ("aries", "Aries", "Carneiro", "Ariete"), ("taurus", "Taurus", "Touro", "Toro"),
    ("gemini", "Gemini", "Gémeos", "Gemelli"), ("cancer", "Cancer", "Caranguejo", "Cancro"),
    ("leo", "Leo", "Leão", "Leone"), ("virgo", "Virgo", "Virgem", "Vergine"),
    ("libra", "Libra", "Balança", "Bilancia"), ("scorpio", "Scorpio", "Escorpião", "Scorpione"),
    ("sagittarius", "Sagittarius", "Sagitário", "Sagittario"), ("capricorn", "Capricorn", "Capricórnio", "Capricorno"),
    ("aquarius", "Aquarius", "Aquário", "Acquario"), ("pisces", "Pisces", "Peixes", "Pesci"),
]
ZODIAC_ALTS = {"aries": ["Áries", "Aries"], "cancer": ["Câncer", "Cancer"], "virgo": ["Virgo"], "libra": ["Libra"]}
GREEK = ["Alpha", "Beta", "Gamma", "Delta", "Epsilon", "Zeta", "Eta", "Theta", "Iota", "Kappa", "Lambda", "Mu",
         "Nu", "Xi", "Omicron", "Pi", "Rho", "Sigma", "Tau", "Upsilon", "Phi", "Chi", "Psi", "Omega"]
GREEK_PT = ["Alfa", "Beta", "Gama", "Delta", "Épsilon", "Zeta", "Eta", "Teta", "Iota", "Capa", "Lambda", "Miu",
            "Niu", "Csi", "Ómicron", "Pi", "Ró", "Sigma", "Tau", "Ípsilon", "Fi", "Qui", "Psi", "Ómega"]
GREEK_IT = ["Alfa", "Beta", "Gamma", "Delta", "Epsilon", "Zeta", "Eta", "Theta", "Iota", "Kappa", "Lambda", "Mi",
            "Ni", "Xi", "Omicron", "Pi", "Rho", "Sigma", "Tau", "Ipsilon", "Phi", "Chi", "Psi", "Omega"]
GREEK_ALTS = {"Mu": ["Mi", "Mu"], "Nu": ["Ni", "Nu"], "Kappa": ["Kapa", "Capa"], "Rho": ["Ro"], "Chi": ["Khi", "Qui"],
              "Upsilon": ["Ypsilon"], "Theta": ["Teta"], "Phi": ["Fi"]}


def q(s: str) -> str:
    return "'" + s.replace("'", "''") + "'"


def arr(items) -> str:
    return "array[" + ",".join(q(i) for i in items) + "]" if items else "'{}'"


def fam(names):
    return [round(zipf_frequency(n, lang), 1) for n, lang in zip(names, ("en", "pt", "it"))]


rows = []


def add(lst, key, en, pt, it, alts=(), tags=()):
    f = fam((en, pt, it))
    alts = [a for a in dict.fromkeys(alts) if a not in (en, pt, it)]
    rows.append(f"({q(lst)},{q(key)},{q(en)},{q(pt)},{q(it)},{f[0]},{f[1]},{f[2]},{arr(alts)},{arr(tags)})")


for sym, en, pt, it in ELEMENTS:
    tags = (["noble"] if sym in NOBLE else []) + (["halogen"] if sym in HALOGEN else []) + (["onesym"] if len(sym) == 1 else [])
    add("elements", sym, en, pt, it, [sym] + ELEMENT_ALTS.get(sym, []), tags)

for key, en, pt, it in PLANETS:
    add("planets", key, en, pt, it)

for key, en, pt, it in ZODIAC:
    add("zodiac", key, en, pt, it, ZODIAC_ALTS.get(key, []))

for en, pt, it in zip(GREEK, GREEK_PT, GREEK_IT):
    add("greek", en.lower(), en, pt, it, GREEK_ALTS.get(en, []))

L = {code: Locale(code).languages for code in ("en", "pt", "it")}
for code, en in sorted(L["en"].items()):
    if len(code) != 2 or code not in L["pt"] or code not in L["it"]:
        continue
    pt, it = L["pt"][code].capitalize(), L["it"][code].capitalize()
    # Skip languages almost nobody has heard of in any of the three languages.
    if max(fam((en, pt, it))) < 2.0:
        continue
    add("languages", code, en, pt, it)

print("-- Generated by content/build_lists_seed.py")
print("insert into public.list_items (list,key,name_en,name_pt,name_it,fam_en,fam_pt,fam_it,alts,tags) values")
print(",\n".join(rows))
print("on conflict (list, key) do update set name_en=excluded.name_en, name_pt=excluded.name_pt, name_it=excluded.name_it,")
print("  fam_en=excluded.fam_en, fam_pt=excluded.fam_pt, fam_it=excluded.fam_it, alts=excluded.alts, tags=excluded.tags;")
