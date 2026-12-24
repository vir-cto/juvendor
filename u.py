from pathlib import Path
import shutil

ROOT = Path(__file__).resolve().parent
BACKUP = ROOT / "ui-color-backup"
SKIP = {"node_modules", ".next", ".git", "ui-color-backup", "dist", "build", "android"}

# old hex -> one JuOne palette
COLORS = {
    "#f97316": "#F47B20",
    "#F97316": "#F47B20",
    "#ea580c": "#D96510",
    "#EA580C": "#D96510",
    "#c2410c": "#D96510",
    "#fb923c": "#F47B20",
    "#fff7ed": "#FFFAF6",
    "#FFF7ED": "#FFFAF6",
    "#fff1e6": "#FFF1E4",
    "#292524": "#242424",
    "#57534e": "#444444",
    "#78716c": "#666666",
    "#a8a29e": "#777777",
    "#e7e5e4": "#E8DDD4",
    "#eee7e0": "#F0E5DC",
    "#f5f5f4": "#FFF8F2",
    "#fafaf9": "#FFFAF6",
}

def main() -> None:
    changed = 0
    for path in ROOT.rglob("*"):
        if not path.is_file():
            continue
        if any(part in SKIP for part in path.relative_to(ROOT).parts):
            continue
        if path.suffix.lower() not in {".tsx", ".ts", ".css"}:
            continue
        text = path.read_text(encoding="utf-8")
        updated = text
        for old, new in COLORS.items():
            updated = updated.replace(old, new)
        if updated == text:
            continue
        target = BACKUP / path.relative_to(ROOT)
        target.parent.mkdir(parents=True, exist_ok=True)
        if not target.exists():
            shutil.copy2(path, target)
        path.write_text(updated, encoding="utf-8")
        changed += 1
        print(path.relative_to(ROOT))
    print(f"Updated {changed} files. Originals are in ui-color-backup/")

if __name__ == "__main__":
    main()