#!/usr/bin/env python3
"""Zero-dependency minifier that compiles granger-source/dev -> root production files."""
import os
import re

ROOT = os.path.dirname(os.path.abspath(__file__))

def minify_html(text: str) -> str:
    text = re.sub(r"<!--(?!\[if).*?-->", "", text, flags=re.S)
    text = re.sub(r">\s+<", "><", text)
    text = re.sub(r"\s{2,}", " ", text)
    return text.strip()

def minify_css(text: str) -> str:
    text = re.sub(r"/\*.*?\*/", "", text, flags=re.S)
    text = re.sub(r"\s+", " ", text)
    text = re.sub(r"\s*([{}:;,>])\s*", r"\1", text)
    text = text.replace(";}", "}")
    return text.strip()

def minify_js(text: str) -> str:
    # Remove single-line // comments safely (skipping URLs like https://)
    lines = []
    for line in text.splitlines():
        s = line.strip()
        if s.startswith("//"):
            continue
        lines.append(s)
    code = "\n".join(lines)
    # Remove /* */ block comments
    code = re.sub(r"/\*.*?\*/", "", code, flags=re.S)
    # Collapse safe whitespace while preserving newlines as statement separators
    code = re.sub(r"\n+", "\n", code)
    return code.strip()

def main() -> None:
    os.makedirs(os.path.join(ROOT, "assets", "css"), exist_ok=True)
    os.makedirs(os.path.join(ROOT, "assets", "js"), exist_ok=True)

    with open(os.path.join(ROOT, "dev", "index.html"), encoding="utf-8") as f:
        html = f.read()
    with open(os.path.join(ROOT, "index.html"), "w", encoding="utf-8") as f:
        f.write(minify_html(html))

    with open(os.path.join(ROOT, "dev", "assets", "css", "style.css"), encoding="utf-8") as f:
        css = f.read()
    with open(os.path.join(ROOT, "assets", "css", "style.min.css"), "w", encoding="utf-8") as f:
        f.write(minify_css(css))

    with open(os.path.join(ROOT, "dev", "assets", "js", "script.js"), encoding="utf-8") as f:
        js = f.read()
    with open(os.path.join(ROOT, "assets", "js", "script.min.js"), "w", encoding="utf-8") as f:
        f.write(minify_js(js))

    print("Minified production files built successfully.")

if __name__ == "__main__":
    main()
