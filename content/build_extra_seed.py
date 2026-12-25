"""Build the JSON payload for extra lists (content/lists_data.py) with wordfreq familiarity.

Usage: python3 -I build_extra_seed.py [--new-since MIGRATION.sql] > out.json
With --new-since, only items and prompts that aren't already in that migration's payload are written.
Warns on stderr when two different answers in the same list normalise to the same text,
because exact matching would then be ambiguous.
"""
import json
import re
import sys
import unicodedata

from wordfreq import zipf_frequency

sys.path.insert(0, __file__.rsplit("/", 1)[0])
from lists_brands import BRANDS, WORDS  # noqa: E402
from lists_brands import PROMPTS as BRAND_PROMPTS  # noqa: E402
from lists_data import LISTS, PROMPTS  # noqa: E402


def expand(block: str) -> str:
    """'Name;alt #tag,tag' to the full 'EN|PT|IT|alts|tags' form."""
    out = []
    for line in block.strip().splitlines():
        head, _, tags = line.partition(" #")
        name, *alts = [x.strip() for x in head.split(";")]
        out.append("|".join([name, name, name, ";".join(alts), tags.strip().replace(",", ";")]))
    return "\n".join(out)


LISTS = {**LISTS, **WORDS, **{k: expand(v) for k, v in BRANDS.items()}}
PROMPTS = PROMPTS + BRAND_PROMPTS


def norm(s: str) -> str:
    s = unicodedata.normalize("NFKD", s.lower())
    s = "".join(c for c in s if not unicodedata.combining(c))
    s = re.sub(r"[^a-z0-9]+", " ", s).strip()
    return re.sub(r"^(the|o|a|os|as|il|lo|la|i|gli|le|l)\s+", "", s)


def slug(s: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", norm(s)).strip("-")


items = []
problems = 0
for lst, block in LISTS.items():
    seen: dict[str, str] = {}
    for line in block.strip().splitlines():
        parts = (line.split("|") + ["", "", "", "", ""])[:5]
        en, pt, it, alts, tags = [p.strip() for p in parts]
        alts_l = [a.strip() for a in alts.split(";") if a.strip()]
        tags_l = [t.strip() for t in tags.split(";") if t.strip()]
        key = slug(en)
        names = [en, pt, it] + alts_l
        for n in {norm(x) for x in names}:
            if n in seen and seen[n] != key:
                print(f"WARN {lst}: '{n}' used by {seen[n]} and {key}", file=sys.stderr)
                problems += 1
            seen[n] = key
        fam = []
        for name, lang in ((en, "en"), (pt, "pt"), (it, "it")):
            fam.append(round(max([zipf_frequency(name, lang)] + [zipf_frequency(a, lang) for a in alts_l]), 1))
        alts_l = [a for a in dict.fromkeys(alts_l) if a not in (en, pt, it)]
        items.append([lst, key, en, pt, it, fam[0], fam[1], fam[2], alts_l, tags_l])

prompts = [[s, "list", lst + (":" + tag if tag else ""), e, p, i] for s, lst, tag, e, p, i in PROMPTS]
if "--new-since" in sys.argv:
    old = open(sys.argv[sys.argv.index("--new-since") + 1], encoding="utf-8").read()
    old = json.loads(old.split("$seed$")[1])
    items = [i for i in items if i not in old["items"]]
    prompts = [p for p in prompts if p not in old["prompts"]]
for slug_, _, param, *_ in prompts:
    lst, _, tag = param.partition(":")
    n = sum(1 for i in items if i[0] == lst and (not tag or tag in i[9]))
    if n < 5:
        print(f"WARN {slug_}: only {n} answers", file=sys.stderr)
print(json.dumps({"items": items, "prompts": prompts}, ensure_ascii=False))
print(f"{len(items)} items, {len(prompts)} prompts, {problems} clashes", file=sys.stderr)
