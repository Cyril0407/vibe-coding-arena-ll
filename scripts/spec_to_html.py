"""Génère la version HTML de la spécification à partir du Markdown (source de vérité).

Usage : python -I scripts/spec_to_html.py "<spec.md>" "<sortie.html>"
Le HTML produit est autonome (CSS et script inline) : il s'ouvre directement dans un navigateur.
"""
import html
import re
import sys
from pathlib import Path


def esc(text):
    return html.escape(text, quote=True)


def slug(text):
    s = re.sub(r"[^\w\s-]", "", text.lower(), flags=re.UNICODE)
    return re.sub(r"[\s_]+", "-", s).strip("-")


def inline(text):
    parts = re.split(r"(`[^`]+`)", text)
    out = []
    for p in parts:
        if p.startswith("`") and p.endswith("`") and len(p) > 1:
            out.append("<code>" + esc(p[1:-1]) + "</code>")
            continue
        p = esc(p)
        p = re.sub(r"\*\*\[À TRANCHER (Q\d+)\]\*\*",
                   lambda m: f'<a class="open" href="#{m.group(1).lower()}">À trancher {m.group(1)}</a>', p)
        p = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", p)
        p = re.sub(r"(?<!\w)\*(.+?)\*(?!\w)", r"<em>\1</em>", p)
        out.append(p)
    return "".join(out)


def convert(md):
    lines = md.splitlines()
    body, toc = [], []
    i = 0
    title = "Spécification"
    open_qs = []

    def list_block(start):
        # Listes à puces ou numérotées, un niveau d'imbrication (indentation de 2 espaces).
        j = start
        items = []
        ordered = bool(re.match(r"\d+\.\s", lines[j]))
        while j < len(lines):
            line = lines[j]
            top = re.match(r"(\d+\.|-)\s+(.*)", line)
            sub = re.match(r"\s{2,}-\s+(.*)", line)
            if top:
                items.append([top.group(2), []])
            elif sub and items:
                items[-1][1].append(sub.group(1))
            else:
                break
            j += 1
        tag = "ol" if ordered else "ul"
        out = [f"<{tag}>"]
        for text, subs in items:
            inner = "".join(f"<li>{inline(s)}</li>" for s in subs)
            out.append(f"<li>{inline(text)}" + (f"<ul>{inner}</ul>" if inner else "") + "</li>")
        out.append(f"</{tag}>")
        return "".join(out), j

    while i < len(lines):
        line = lines[i]
        if not line.strip():
            i += 1
            continue
        if line.startswith("```"):
            lang = line[3:].strip()
            j = i + 1
            code = []
            while not lines[j].startswith("```"):
                code.append(lines[j])
                j += 1
            body.append(f'<div class="code"><button type="button" class="copy">Copier</button>'
                        f'<pre><code data-lang="{esc(lang)}">{esc(chr(10).join(code))}</code></pre></div>')
            i = j + 1
            continue
        h = re.match(r"(#{1,3})\s+(.*)", line)
        if h:
            level, text = len(h.group(1)), h.group(2)
            if level == 1:
                title = text
            else:
                anchor = slug(text)
                if level == 2:
                    toc.append((anchor, text))
                body.append(f'<h{level} id="{anchor}">{inline(text)}</h{level}>')
            i += 1
            continue
        if line.startswith(">"):
            block = []
            while i < len(lines) and lines[i].startswith(">"):
                block.append(lines[i].lstrip(">").strip())
                i += 1
            paras = " ".join(block).replace("  ", " ")
            body.append(f'<aside class="note"><p>{inline(paras)}</p></aside>')
            continue
        if line.strip() == "---":
            i += 1
            continue
        if line.startswith("|"):
            rows = []
            while i < len(lines) and lines[i].startswith("|"):
                cells = [c.strip() for c in lines[i].strip().strip("|").split("|")]
                if not all(re.fullmatch(r":?-+:?", c) for c in cells):
                    rows.append(cells)
                i += 1
            head, data = rows[0], rows[1:]
            is_q = head[0] == "#"
            out = ['<div class="scroll"><table class="stack">', "<thead><tr>"]
            out += [f"<th>{inline(c)}</th>" for c in head]
            out.append("</tr></thead><tbody>")
            for r in data:
                rid = ""
                if is_q:
                    open_qs.append(r[0])
                    rid = f' id="{r[0].lower()}"'
                out.append(f"<tr{rid}>" + "".join(
                    f'<td data-l="{esc(head[k])}">{inline(c)}</td>' for k, c in enumerate(r)) + "</tr>")
            out.append("</tbody></table></div>")
            body.append("".join(out))
            continue
        if re.match(r"(\d+\.|-)\s", line):
            chunk, i = list_block(i)
            body.append(chunk)
            continue
        para = [line.strip()]
        i += 1
        while i < len(lines) and lines[i].strip() and not re.match(r"(#|>|\||```|-\s|\d+\.\s|---)", lines[i]):
            para.append(lines[i].strip())
            i += 1
        body.append(f"<p>{inline(' '.join(para))}</p>")
    return title, toc, body, open_qs


def tally(open_qs, total):
    # Une case par numéro de question : pleine = tranchée, surlignée = encore ouverte.
    cells = []
    for n in range(1, total + 1):
        q = f"Q{n}"
        if q in open_qs:
            cells.append(f'<a class="cell open-cell" href="#{q.lower()}" title="{q} : à trancher">{n}</a>')
        else:
            cells.append(f'<span class="cell done-cell" title="{q} : tranchée">{n}</span>')
    return "".join(cells)


def main(src, dst):
    md = Path(src).read_text(encoding="utf-8")
    title, toc, body, open_qs = convert(md)
    all_q = [int(n) for n in re.findall(r"\bQ(\d+)\b", md)]
    # Une question tranchée disparaît du Markdown : la page déjà générée garde le plus grand numéro attribué.
    if Path(dst).exists():
        all_q += [int(n) for n in re.findall(r'title="Q(\d+) :', Path(dst).read_text(encoding="utf-8"))]
    total = max(all_q)
    done = total - len(open_qs)
    nav = "".join(f'<a href="#{a}">{esc(t)}</a>' for a, t in toc)
    template = Path(__file__).with_name("spec_template.html").read_text(encoding="utf-8")
    page = (template
            .replace("{{TITLE}}", esc(title))
            .replace("{{DONE}}", str(done))
            .replace("{{OPEN}}", str(len(open_qs)))
            .replace("{{TOTAL}}", str(total))
            .replace("{{TALLY}}", tally(open_qs, total))
            .replace("{{NAV}}", nav)
            .replace("{{BODY}}", "\n".join(body)))
    Path(dst).write_text(page, encoding="utf-8")
    print(f"{dst} : {done} tranchées, {len(open_qs)} ouvertes sur {total}")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
