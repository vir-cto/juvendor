
from pathlib import Path

# Project root = folder containing this Python script
PROJECT_ROOT = Path(__file__).resolve().parent
OUTPUT_FILE = PROJECT_ROOT / "plain.txt"

# File extensions to collect
INCLUDE_EXTENSIONS = {
    ".ts", ".tsx", ".js", ".jsx",
    ".css", ".scss", ".html",
    ".json", ".py", ".md",
    ".txt", ".yml", ".yaml",
    ".sql", ".prisma", ".sh",
    ".bat", ".ps1", ".env.example",
    ".mjs", ".cjs", ".xml", ".svg"
}

# Folders that should not be included
EXCLUDED_DIRS = {
    "node_modules",
    ".next",
    ".git",
    ".vercel",
    "dist",
    "build",
    "coverage",
    "__pycache__",
    ".venv",
    "venv"
}

# Files that should never be copied
EXCLUDED_FILES = {
    "plain.txt",
    "create_plain.py",
    ".env",
    ".env.local",
    ".env.development",
    ".env.production",
    "package-lock.json",
    "pnpm-lock.yaml",
    "yarn.lock"
}

def should_include(file_path: Path) -> bool:
    if file_path.name in EXCLUDED_FILES:
        return False

    if file_path.suffix.lower() in INCLUDE_EXTENSIONS:
        return True

    # Include common configuration files without extensions
    if file_path.name in {
        "Dockerfile",
        "Makefile",
        ".gitignore",
        ".npmrc",
        ".prettierrc",
        ".eslintrc"
    }:
        return True

    return False


def main():
    collected_files = []
    total_files = 0
    errors = []

    for path in PROJECT_ROOT.rglob("*"):
        if not path.is_file():
            continue

        # Skip excluded folders anywhere in the project
        relative_path = path.relative_to(PROJECT_ROOT)

        if any(part in EXCLUDED_DIRS for part in relative_path.parts):
            continue

        if should_include(path):
            collected_files.append(path)

    collected_files.sort(
        key=lambda p: str(p.relative_to(PROJECT_ROOT)).lower()
    )

    with OUTPUT_FILE.open("w", encoding="utf-8") as output:
        output.write("PROJECT SOURCE CODE EXPORT\n")
        output.write(f"Project: {PROJECT_ROOT.name}\n")
        output.write("=" * 80 + "\n\n")

        for file_path in collected_files:
            relative_path = file_path.relative_to(PROJECT_ROOT)

            try:
                content = file_path.read_text(
                    encoding="utf-8",
                    errors="replace"
                )

                output.write("\n\n")
                output.write("=" * 80 + "\n")
                output.write(f"FILE: {relative_path}\n")
                output.write("=" * 80 + "\n\n")
                output.write(content)
                output.write("\n")

                total_files += 1

            except OSError as error:
                errors.append(f"{relative_path}: {error}")

        output.write("\n\n" + "=" * 80 + "\n")
        output.write(f"TOTAL FILES EXPORTED: {total_files}\n")

        if errors:
            output.write("\nFILES THAT COULD NOT BE READ:\n")
            output.write("\n".join(errors))

    print(f"\nSuccess! Created: {OUTPUT_FILE}")
    print(f"Total files exported: {total_files}")

    if errors:
        print(f"Files skipped because of read errors: {len(errors)}")


if __name__ == "__main__":
    main()
