import json
import mimetypes
import re
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
IMAGES_DIR = ROOT / "assets" / "images"
VIDEOS_DIR = ROOT / "assets" / "videos"
VIDEO_PREVIEWS_DIR = IMAGES_DIR / "video_preview"
MANIFEST_PATH = ROOT / "assets" / "gallery-manifest.json"
IMAGE_EXTENSIONS = {".avif", ".jpeg", ".jpg", ".png", ".webp"}
VIDEO_EXTENSIONS = {".mov", ".mp4", ".ogg", ".webm"}
NUMBERED_NAME = re.compile(r"^[a-z][a-z0-9-]*_(\d+)$", re.IGNORECASE)
CATEGORY_ORDER = ("clinical_cases", "news_paper", "awards", "shankar", "consulting")
PHOTO_FILTER_CATEGORIES = {
    "clinical_cases": "surgery",
    "news_paper": "events",
    "awards": "awards",
    "shankar": "hospital",
    "consulting": "patients",
}


def display_name(value):
    return value.replace("_", " ").replace("-", " ").title()


def numbered_files(directory, extensions):
    for path in directory.iterdir():
        if not path.is_file() or path.suffix.lower() not in extensions:
            continue
        match = NUMBERED_NAME.fullmatch(path.stem)
        if match:
            yield int(match.group(1)), path


def image_categories():
    if not IMAGES_DIR.is_dir():
        return []

    folders = [
        path for path in IMAGES_DIR.iterdir()
        if path.is_dir() and path.name != VIDEO_PREVIEWS_DIR.name
    ]
    folders.sort(key=lambda path: (
        CATEGORY_ORDER.index(path.name) if path.name in CATEGORY_ORDER else len(CATEGORY_ORDER),
        path.name.lower(),
    ))

    categories = []
    number = 0
    for folder in folders:
        items = []
        category_title = display_name(folder.name)
        images = sorted(
            numbered_files(folder, IMAGE_EXTENSIONS),
            key=lambda item: (item[0], item[1].name.lower()),
        )
        for category_number, image in images:
            number += 1
            items.append({
                "src": image.relative_to(ROOT).as_posix(),
                "number": number,
                "title": f"{category_title} {category_number}",
                "alt": f"{category_title} photo {category_number}",
                "filterCategory": PHOTO_FILTER_CATEGORIES.get(folder.name.lower(), folder.name.lower()),
            })
        if items:
            categories.append({"title": category_title, "items": items})
    return categories


def video_categories():
    if not VIDEOS_DIR.is_dir():
        return []

    files = []
    for video in VIDEOS_DIR.rglob("*"):
        if not video.is_file() or video.suffix.lower() not in VIDEO_EXTENSIONS:
            continue
        match = NUMBERED_NAME.fullmatch(video.stem)
        if match:
            category = video.parent.relative_to(VIDEOS_DIR).as_posix()
            files.append((category, int(match.group(1)), video))

    files.sort(key=lambda item: (item[0].lower(), item[1], item[2].name.lower()))
    categories = {}
    for number, (folder, category_number, video) in enumerate(files, start=1):
        category_title = display_name(folder) if folder != "." else "Videos"
        poster_candidates = [
            VIDEO_PREVIEWS_DIR / folder / f"{video.stem}{extension}"
            for extension in (".avif", ".jpeg", ".jpg", ".png", ".webp")
        ] if folder != "." else []
        poster_candidates.extend(
            VIDEO_PREVIEWS_DIR / f"{video.stem}{extension}"
            for extension in (".avif", ".jpeg", ".jpg", ".png", ".webp")
        )
        if folder != ".":
            poster_candidates.extend(
                VIDEO_PREVIEWS_DIR / folder / f"vp_{category_number}{extension}"
                for extension in (".avif", ".jpeg", ".jpg", ".png", ".webp")
            )
        poster_candidates.extend(
            VIDEO_PREVIEWS_DIR / f"vp_{category_number}{extension}"
            for extension in (".avif", ".jpeg", ".jpg", ".png", ".webp")
        )
        poster = next((path for path in poster_candidates if path.is_file()), None)
        item = {
            "src": video.relative_to(ROOT).as_posix(),
            "number": number,
            "title": f"{category_title} {category_number}" if folder != "." else f"Video {number}",
            "alt": f"{category_title} video {category_number}" if folder != "." else f"Video {number}",
            "type": mimetypes.guess_type(video.name)[0] or "video/mp4",
        }
        if poster:
            item["poster"] = poster.relative_to(ROOT).as_posix()
        categories.setdefault(folder, {"title": category_title, "items": []})["items"].append(item)

    return list(categories.values())


def main():
    manifest = {
        "images": image_categories(),
        "videos": video_categories(),
    }
    MANIFEST_PATH.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n")


if __name__ == "__main__":
    main()
