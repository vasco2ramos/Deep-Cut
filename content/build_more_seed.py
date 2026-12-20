"""Capital cities and 2028 Olympic sports in EN/PT/IT, as list_items rows.

Capitals: world-countries (ODbL); PT/IT exonyms written out below where they
differ from English. Sports: the LA 2028 programme (en.wikipedia.org/wiki/2028_Summer_Olympics).

Usage: python3 -I build_more_seed.py path/to/countries.json
"""
import json
import sys

from wordfreq import zipf_frequency

# English capital -> (Portuguese, Italian). Missing entries keep the English name.
EXONYMS = {
    "London": ("Londres", "Londra"), "Rome": ("Roma", "Roma"), "Paris": ("Paris", "Parigi"), "Lisbon": ("Lisboa", "Lisbona"),
    "Berlin": ("Berlim", "Berlino"), "Brussels": ("Bruxelas", "Bruxelles"), "Amsterdam": ("Amesterdão", "Amsterdam"),
    "Vienna": ("Viena", "Vienna"), "Prague": ("Praga", "Praga"), "Warsaw": ("Varsóvia", "Varsavia"),
    "Moscow": ("Moscovo", "Mosca"), "Athens": ("Atenas", "Atene"), "Copenhagen": ("Copenhaga", "Copenaghen"),
    "Stockholm": ("Estocolmo", "Stoccolma"), "Helsinki": ("Helsínquia", "Helsinki"), "Dublin": ("Dublin", "Dublino"),
    "Bern": ("Berna", "Berna"), "Budapest": ("Budapeste", "Budapest"), "Bucharest": ("Bucareste", "Bucarest"),
    "Belgrade": ("Belgrado", "Belgrado"), "Ljubljana": ("Liubliana", "Lubiana"), "Kyiv": ("Kiev", "Kiev"),
    "Reykjavik": ("Reiquiavique", "Reykjavík"), "Valletta": ("Valeta", "La Valletta"), "Nicosia": ("Nicósia", "Nicosia"),
    "Luxembourg": ("Luxemburgo", "Lussemburgo"), "Monaco": ("Mónaco", "Monaco"),
    "Vatican City": ("Cidade do Vaticano", "Città del Vaticano"), "Andorra la Vella": ("Andorra-a-Velha", "Andorra la Vella"),
    "Skopje": ("Escópia", "Skopje"), "Sarajevo": ("Saraievo", "Sarajevo"), "Tbilisi": ("Tbilissi", "Tbilisi"),
    "Yerevan": ("Erevan", "Erevan"), "Ankara": ("Ancara", "Ankara"), "Beijing": ("Pequim", "Pechino"),
    "Tokyo": ("Tóquio", "Tokyo"), "Seoul": ("Seul", "Seul"), "Pyongyang": ("Pyongyang", "Pyongyang"),
    "New Delhi": ("Nova Deli", "Nuova Delhi"), "Cairo": ("Cairo", "Il Cairo"),
    "Washington D.C.": ("Washington", "Washington"), "Mexico City": ("Cidade do México", "Città del Messico"),
    "Montevideo": ("Montevidéu", "Montevideo"), "Asunción": ("Assunção", "Asunción"), "Havana": ("Havana", "L'Avana"),
    "Addis Ababa": ("Adis Abeba", "Addis Abeba"), "Algiers": ("Argel", "Algeri"), "Tunis": ("Tunes", "Tunisi"),
    "Tripoli": ("Trípoli", "Tripoli"), "Khartoum": ("Cartum", "Khartum"), "Riyadh": ("Riade", "Riad"),
    "Tehran": ("Teerão", "Teheran"), "Baghdad": ("Bagdade", "Baghdad"), "Damascus": ("Damasco", "Damasco"),
    "Beirut": ("Beirute", "Beirut"), "Jerusalem": ("Jerusalém", "Gerusalemme"), "Amman": ("Amã", "Amman"),
    "Kabul": ("Cabul", "Kabul"), "Bangkok": ("Banguecoque", "Bangkok"), "Hanoi": ("Hanói", "Hanoi"),
    "Jakarta": ("Jacarta", "Giacarta"), "Singapore": ("Singapura", "Singapore"), "Dili": ("Díli", "Dili"),
    "Kuwait City": ("Cidade do Kuwait", "Kuwait City"), "Doha": ("Doha", "Doha"), "Muscat": ("Mascate", "Mascate"),
    "Abu Dhabi": ("Abu Dhabi", "Abu Dhabi"), "Sana'a": ("Saná", "Sana'a"), "Dhaka": ("Daca", "Dacca"),
    "Kathmandu": ("Catmandu", "Katmandu"), "Ulan Bator": ("Ulan Bator", "Ulan Bator"), "Taipei": ("Taipé", "Taipei"),
    "Rabat": ("Rabat", "Rabat"), "Dakar": ("Dacar", "Dakar"), "Kinshasa": ("Kinshasa", "Kinshasa"),
    "Bern": ("Berna", "Berna"), "Brasília": ("Brasília", "Brasilia"), "Bogotá": ("Bogotá", "Bogotà"),
    "Panama City": ("Cidade do Panamá", "Panama"), "Guatemala City": ("Cidade da Guatemala", "Città del Guatemala"),
    "San José": ("São José", "San José"), "Port of Spain": ("Porto de Espanha", "Port of Spain"),
    "Copenhagen": ("Copenhaga", "Copenaghen"), "Antananarivo": ("Antananarivo", "Antananarivo"),
    "Cape Town": ("Cidade do Cabo", "Città del Capo"), "Bloemfontein": ("Bloemfontein", "Bloemfontein"),
    "Pretoria": ("Pretória", "Pretoria"), "Mogadishu": ("Mogadíscio", "Mogadiscio"), "Tashkent": ("Tasquente", "Tashkent"),
    "Ashgabat": ("Asgabate", "Aşgabat"), "Kuala Lumpur": ("Kuala Lumpur", "Kuala Lumpur"), "Manila": ("Manila", "Manila"),
}
# Extra accepted names (any language).
CAPITAL_ALTS = {"BOL": ["La Paz"], "UKR": ["Kiev", "Kyiv"], "USA": ["Washington DC", "Washington"],
                "MNG": ["Ulaanbaatar"], "CZE": ["Praha"], "ITA": ["Roma"], "DEU": ["Berlin"], "MDA": ["Chisinau", "Kishinev"]}

# English, Portuguese, Italian, extra accepted names
SPORTS = [
    ("Aquatics", "Desportos aquáticos", "Sport acquatici", ["Swimming", "Natação", "Nuoto", "Diving", "Saltos para a água", "Tuffi", "Water polo", "Polo aquático", "Pallanuoto", "Artistic swimming", "Natação artística", "Nuoto artistico"]),
    ("Archery", "Tiro com arco", "Tiro con l'arco", []),
    ("Athletics", "Atletismo", "Atletica leggera", ["Track and field", "Atletica"]),
    ("Badminton", "Badminton", "Badminton", []),
    ("Baseball and softball", "Basebol e softbol", "Baseball e softball", ["Baseball", "Softball", "Basebol", "Beisebol", "Softbol"]),
    ("Basketball", "Basquetebol", "Pallacanestro", ["Basquete", "Basket", "Basketball"]),
    ("Boxing", "Boxe", "Pugilato", ["Box", "Pugilismo"]),
    ("Canoeing", "Canoagem", "Canoa", ["Kayak", "Canoe", "Caiaque", "Canoa kayak"]),
    ("Cricket", "Críquete", "Cricket", []),
    ("Cycling", "Ciclismo", "Ciclismo", ["BMX", "Mountain bike"]),
    ("Equestrian", "Hipismo", "Equitazione", ["Equestre", "Sport equestri", "Horse riding"]),
    ("Fencing", "Esgrima", "Scherma", []),
    ("Field hockey", "Hóquei em campo", "Hockey su prato", ["Hockey", "Hóquei"]),
    ("Flag football", "Flag football", "Flag football", []),
    ("Football", "Futebol", "Calcio", ["Soccer"]),
    ("Golf", "Golfe", "Golf", []),
    ("Gymnastics", "Ginástica", "Ginnastica", ["Trampoline", "Trampolim", "Trampolino"]),
    ("Handball", "Andebol", "Pallamano", ["Handebol"]),
    ("Judo", "Judo", "Judo", ["Judô"]),
    ("Lacrosse", "Lacrosse", "Lacrosse", []),
    ("Modern pentathlon", "Pentatlo moderno", "Pentathlon moderno", ["Pentathlon", "Pentatlo"]),
    ("Rowing", "Remo", "Canottaggio", []),
    ("Rugby sevens", "Râguebi de sete", "Rugby a 7", ["Rugby", "Râguebi", "Rúgbi", "Rugby 7"]),
    ("Sailing", "Vela", "Vela", []),
    ("Shooting", "Tiro desportivo", "Tiro a segno", ["Tiro", "Tiro sportivo"]),
    ("Skateboarding", "Skate", "Skateboard", []),
    ("Sport climbing", "Escalada", "Arrampicata sportiva", ["Climbing", "Escalada desportiva", "Arrampicata"]),
    ("Squash", "Squash", "Squash", []),
    ("Surfing", "Surf", "Surf", ["Surfe"]),
    ("Table tennis", "Ténis de mesa", "Tennis tavolo", ["Ping pong", "Pingue-pongue", "Ping-pong", "Tênis de mesa"]),
    ("Taekwondo", "Taekwondo", "Taekwondo", []),
    ("Tennis", "Ténis", "Tennis", ["Tênis"]),
    ("Triathlon", "Triatlo", "Triathlon", []),
    ("Volleyball", "Voleibol", "Pallavolo", ["Vôlei", "Volley", "Beach volleyball", "Voleibol de praia", "Beach volley"]),
    ("Weightlifting", "Halterofilismo", "Sollevamento pesi", ["Levantamento de peso"]),
    ("Wrestling", "Luta", "Lotta", ["Luta livre", "Luta olímpica", "Lotta libera"]),
]

REGION_TAG = {"Europe": "europe", "Africa": "africa", "Asia": "asia", "Americas": "americas", "Oceania": "oceania"}


def q(s):
    return "'" + s.replace("'", "''") + "'"


def arr(items):
    return "array[" + ",".join(q(i) for i in items) + "]" if items else "'{}'"


def fam(en, pt, it, alts=()):
    out = []
    for name, lang in ((en, "en"), (pt, "pt"), (it, "it")):
        out.append(round(max([zipf_frequency(name, lang)] + [zipf_frequency(a, lang) for a in alts]), 1))
    return out


def main(path):
    data = json.load(open(path, encoding="utf-8"))
    rows = []
    for c in data:
        if not (c.get("unMember") or c["cca3"] in ("VAT", "PSE")) or not c.get("capital"):
            continue
        caps = c["capital"]
        en = caps[0]
        pt, it = EXONYMS.get(en, (en, en))
        alts = list(caps[1:]) + CAPITAL_ALTS.get(c["cca3"], [])
        for other in caps[1:]:
            alts += [n for n in EXONYMS.get(other, ()) if n != other]
        alts = [a for a in dict.fromkeys(alts) if a not in (en, pt, it)]
        f = fam(en, pt, it)
        tags = [REGION_TAG[c["region"]]]
        rows.append(f"('capitals',{q(c['cca3'])},{q(en)},{q(pt)},{q(it)},{f[0]},{f[1]},{f[2]},{arr(alts)},{arr(tags)})")

    for en, pt, it, alts in SPORTS:
        key = en.lower().replace(" ", "-")
        alts = [a for a in dict.fromkeys(alts) if a not in (en, pt, it)]
        f = fam(en, pt, it, alts)
        rows.append(f"('olympic_sports',{q(key)},{q(en)},{q(pt)},{q(it)},{f[0]},{f[1]},{f[2]},{arr(alts)},'{{}}')")

    print("insert into public.list_items (list,key,name_en,name_pt,name_it,fam_en,fam_pt,fam_it,alts,tags) values")
    print(",\n".join(rows))
    print("on conflict (list, key) do update set name_en=excluded.name_en, name_pt=excluded.name_pt, name_it=excluded.name_it,")
    print("  fam_en=excluded.fam_en, fam_pt=excluded.fam_pt, fam_it=excluded.fam_it, alts=excluded.alts, tags=excluded.tags;")


if __name__ == "__main__":
    main(sys.argv[1])
