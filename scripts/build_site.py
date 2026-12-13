from pathlib import Path
import shutil


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "_site"
FOOTER_PATH = ROOT / "partials" / "site-footer.html"
FOOTER_START = '<footer class="site-footer">'
FOOTER_END = "</footer>"


def build_site() -> int:
    if not FOOTER_PATH.is_file():
        raise FileNotFoundError(f"Shared footer not found: {FOOTER_PATH}")
    if OUTPUT.parent != ROOT or OUTPUT.name != "_site":
        raise RuntimeError("Refusing to build outside the repository's _site directory")

    footer = FOOTER_PATH.read_text(encoding="utf-8").strip()
    if not footer.startswith(FOOTER_START) or not footer.endswith(FOOTER_END):
        raise ValueError(f"Shared footer must start with {FOOTER_START!r} and end with {FOOTER_END!r}")

    if OUTPUT.exists():
        shutil.rmtree(OUTPUT)
    OUTPUT.mkdir()

    excluded = {".DS_Store", ".git", ".github", ".gitignore", "__pycache__", "_site", "partials", "scripts"}
    for source in ROOT.iterdir():
        if source.name in excluded:
            continue
        destination = OUTPUT / source.name
        if source.is_dir():
            shutil.copytree(source, destination)
        elif source.is_file():
            shutil.copy2(source, destination)

    pages = sorted(OUTPUT.glob("*.html"))
    if not pages:
        raise RuntimeError("No site HTML pages were copied")

    for page in pages:
        html = page.read_text(encoding="utf-8")
        if html.count(FOOTER_START) != 1:
            raise ValueError(f"Expected exactly one site footer in {page.name}")
        start = html.index(FOOTER_START)
        end = html.index(FOOTER_END, start) + len(FOOTER_END)
        page.write_text(html[:start] + footer + html[end:], encoding="utf-8")

    return len(pages)


if __name__ == "__main__":
    print(f"Built {build_site()} pages with the shared footer into {OUTPUT}")
