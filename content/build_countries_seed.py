"""Build a compact SQL seed of countries with EN/PT/IT names and familiarity.

Data: world-countries (mledoze/countries, ODbL). Familiarity: wordfreq Zipf
score of the country's common name in each language (higher = more familiar).

Usage: python3 -I build_countries_seed.py path/to/countries.json > seed_countries.sql
"""
import json
import re
import sys

from wordfreq import zipf_frequency

KEEP_EXTRA = {"VAT", "PSE"}  # UN observer states accepted as countries
USED_LANGS = {"spa", "por", "fra", "ara", "eng"}
# Common names the dataset misses, accepted as exact matches in any language.
EXTRA = {
    "CZE": ["Czech Republic", "Republica Checa", "Tchequia", "Repubblica Ceca"],
    "USA": ["Stati Uniti", "America", "EUA", "EEUU"],
    "NLD": ["Olanda", "Paises Baixos"],
    "TUR": ["Turkey", "Turquia", "Turchia", "Turkiye"],
    "MKD": ["Macedonia", "Macedonia do Norte"],
    "TLS": ["East Timor", "Timor Leste", "Timor Est"],
    "SWZ": ["Swaziland", "Suazilandia", "Swaziland"],
    "MMR": ["Burma", "Birmania"],
    "CIV": ["Cote d Ivoire", "Costa do Marfim", "Costa d Avorio"],
    "CPV": ["Cabo Verde"],
    "COD": ["RDC", "Congo Kinshasa"],
    "COG": ["Congo Brazzaville"],
    "IRQ": ["Irak"],
    "GBR": ["Britain", "Gran Bretagna", "Gra Bretanha"],
    "KOR": ["South Korea", "Coreia do Sul", "Corea del Sud"],
    "PRK": ["North Korea", "Coreia do Norte", "Corea del Nord"],
    "VAT": ["Vatican", "Vaticano", "Holy See", "Santa Se"],
    "ARE": ["UAE", "Emirates", "Emirados Arabes", "Emirati Arabi"],
}
# Dataset "alt spellings" that are adjectives or fragments, not names.
JUNK_ALIASES = {"Togolese", "Portuguesa", "República Portuguesa", "Saudi", "Thai", "Prathet"}
LANGS = {"en": None, "pt": "por", "it": "ita"}


def q(s: str) -> str:
    return "'" + s.replace("'", "''") + "'"


def arr(items) -> str:
    return "array[" + ",".join(q(i) for i in items) + "]" if items else "'{}'"


def main(path: str) -> None:
    data = json.load(open(path, encoding="utf-8"))
    countries = [c for c in data if c.get("unMember") or c["cca3"] in KEEP_EXTRA]
    codes = {c["cca3"] for c in countries}
    rows = []
    for c in countries:
        names = {"en": c["name"]["common"]}
        for lang, key in LANGS.items():
            if key:
                names[lang] = c["translations"][key]["common"]
        # Exact-match aliases in any language: short alternative spellings and
        # native names. Long official forms are skipped; nobody types them in 25 s.
        formal = re.compile(r"^(republic|kingdom|state|federa|union|commonwealth|grand|principality|democratic|islamic|people)|\b(of|de|di|da|du)\b|r[eé]publi|republika|reino|royaume|regno|k[oö]nig|estado|stato|ministan", re.I)
        latin = re.compile(r"[A-Za-z\u00C0-\u024F\u1E00-\u1EFF' .-]+")
        cands = [a for a in c.get("altSpellings", []) if (3 <= len(a) <= 20 or a in ("US", "UK")) and not formal.search(a)]
        cands += [nat["common"] for nat in c["name"].get("native", {}).values()]
        cands = [a for a in cands if latin.fullmatch(a) and not formal.search(a)]
        alts = []
        for a in cands:
            if a not in alts and a not in names.values() and len(alts) < 3:
                alts.append(a)
        alts = [a for a in alts if a not in JUNK_ALIASES]
        for a in EXTRA.get(c["cca3"], []):
            if a not in alts and a not in names.values():
                alts.append(a)
        # Familiarity per language: the most familiar of the primary name and its
        # aliases, so "Türkiye" doesn't look rare in English because "Turkey" is used.
        fam = {lang: round(max([zipf_frequency(n, lang)] + [zipf_frequency(a, lang) for a in alts]), 1)
               for lang, n in names.items()}
        rows.append(
            "(" + ",".join([
                q(c["cca3"]), q(names["en"]), q(names["pt"]), q(names["it"]),
                str(fam["en"]), str(fam["pt"]), str(fam["it"]),
                arr(alts), q(c["region"]), q(c.get("subregion", "")),
                "true" if c["landlocked"] else "false",
                arr([b for b in c.get("borders", []) if b in codes]),
                arr(sorted(k for k in c.get("languages", {}) if k in USED_LANGS)),
            ]) + ")"
        )
    print("insert into public.countries (code,name_en,name_pt,name_it,fam_en,fam_pt,fam_it,alts,region,subregion,landlocked,borders,langs) values")
    print(",\n".join(rows) + "\non conflict (code) do nothing;")


if __name__ == "__main__":
    main(sys.argv[1])
