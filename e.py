from pathlib import Path
import re

# ============================================================
# UNIVERSAL PROJECT CODE EXTRACTOR
# ============================================================

# Root folder = folder where this Python script is located
ROOT = Path(__file__).resolve().parent

# Output file
OUTPUT_FILE = ROOT / "plain.txt"


# ------------------------------------------------------------
# Folders that should NEVER be scanned
# ------------------------------------------------------------
EXCLUDED_DIRECTORIES = {
    "node_modules",
    ".git",
    ".github",
    ".next",
    "dist",
    "build",
    "out",
    "coverage",
    ".cache",
    ".turbo",
    ".vercel",
    "__pycache__",
    ".pytest_cache",
    ".idea",
    ".vscode",
}


# ------------------------------------------------------------
# Files that should NEVER be extracted
# ------------------------------------------------------------
EXCLUDED_FILES = {
    "plain.txt",
    "extract_code.py",

    # Environment / secrets
    ".env",
    ".env.local",
    ".env.development",
    ".env.development.local",
    ".env.production",
    ".env.production.local",
    ".env.test",
    ".env.test.local",

    # OS files
    ".DS_Store",
    "Thumbs.db",
}


# ------------------------------------------------------------
# File extensions that contain source/config/documentation
# ------------------------------------------------------------
ALLOWED_EXTENSIONS = {
    # JavaScript / TypeScript
    ".js",
    ".jsx",
    ".ts",
    ".tsx",
    ".mjs",
    ".cjs",

    # Styling
    ".css",
    ".scss",
    ".sass",
    ".less",

    # Markup
    ".html",
    ".htm",
    ".xml",

    # Data / configuration
    ".json",
    ".jsonc",
    ".yaml",
    ".yml",
    ".toml",

    # Documentation
    ".md",
    ".mdx",
    ".txt",

    # Python
    ".py",

    # Java
    ".java",

    # C / C++
    ".c",
    ".h",
    ".cpp",
    ".hpp",

    # C#
    ".cs",

    # PHP
    ".php",

    # Go
    ".go",

    # Rust
    ".rs",

    # SQL
    ".sql",

    # Shell
    ".sh",
    ".bash",
    ".zsh",
    ".bat",
    ".cmd",
    ".ps1",

    # Firebase / security rules
    ".rules",

    # GraphQL
    ".graphql",
    ".gql",

    # Prisma
    ".prisma",

    # Docker
    ".dockerfile",
}


# ------------------------------------------------------------
# Special files WITHOUT normal extensions
# ------------------------------------------------------------
ALLOWED_FILENAMES = {
    "Dockerfile",
    "Makefile",
    "Procfile",
    ".gitignore",
    ".gitattributes",
    ".npmrc",
    ".prettierrc",
    ".prettierignore",
    ".eslintrc",
    ".eslintignore",
}


# ------------------------------------------------------------
# Binary file extensions to explicitly ignore
# ------------------------------------------------------------
BINARY_EXTENSIONS = {
    # Images
    ".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg", ".ico", ".bmp", ".tiff", ".avif",
    # Video
    ".mp4", ".webm", ".mov", ".avi", ".mkv",
    # Audio
    ".mp3", ".wav", ".ogg", ".m4a", ".aac",
    # Fonts
    ".woff", ".woff2", ".ttf", ".otf", ".eot",
    # Archives
    ".zip", ".rar", ".7z", ".tar", ".gz",
    # Executables / binaries
    ".exe", ".dll", ".so", ".dylib", ".bin",
    # Documents
    ".pdf", ".doc", ".docx", ".xls", ".xlsx", ".ppt", ".pptx",
}


def should_skip_directory(directory: Path) -> bool:
    return directory.name in EXCLUDED_DIRECTORIES


def should_extract_file(file_path: Path) -> bool:
    filename = file_path.name
    extension = file_path.suffix.lower()

    if filename in EXCLUDED_FILES or filename.startswith(".env"):
        return False
    if extension in BINARY_EXTENSIONS:
        return False
    if filename in ALLOWED_FILENAMES or extension in ALLOWED_EXTENSIONS:
        return True

    return False


def is_binary_file(file_path: Path) -> bool:
    try:
        with open(file_path, "rb") as file:
            chunk = file.read(4096)
        if b"\x00" in chunk:
            return True
        return False
    except Exception:
        return True


def strip_comments(content: str, extension: str) -> str:
    """
    Strips comments and docstrings based on file extension.
    """
    if extension == ".py":
        # Remove triple-quote docstrings
        content = re.sub(r'(""".*?"""|\'\'\'.*?\'\'\')', '', content, flags=re.DOTALL)
        # Remove single-line Python comments (#), keeping strings intact roughly if needed, 
        # but standard regex handles basic lines:
        lines = []
        for line in content.splitlines():
            # Basic split for inline comments, avoiding urls if possible
            if '#' in line:
                # Naive split by '#' unless it's inside quotes, 
                # for simple use-cases splitting at '#' works well:
                line = line.split('#')[0]
            if line.strip():  # Drop empty lines left behind by comments
                lines.append(line)
        return "\n".join(lines)

    elif extension in {".js", ".jsx", ".ts", ".tsx", ".mjs", ".cjs", ".css", ".scss", ".sass", ".java", ".c", ".cpp", ".cs", ".go", ".rs", ".php"}:
        # Remove multi-line comments /* ... */
        content = re.sub(r'/\*.*?\*/', '', content, flags=re.DOTALL)
        # Remove single-line comments //
        lines = []
        for line in content.splitlines():
            if '//' in line:
                line = line.split('//')[0]
            if line.strip():
                lines.append(line)
        return "\n".join(lines)

    return content


def read_file(file_path: Path) -> str:
    encodings = ["utf-8", "utf-8-sig", "utf-16", "latin-1"]

    raw_content = ""
    for encoding in encodings:
        try:
            raw_content = file_path.read_text(encoding=encoding, errors="strict")
            break
        except (UnicodeDecodeError, UnicodeError):
            continue
        except Exception:
            break

    if not raw_content:
        return ""

    # Strip comments for clean source code output
    cleaned_content = strip_comments(raw_content, file_path.suffix.lower())
    return cleaned_content


def get_relative_path(file_path: Path) -> str:
    return file_path.relative_to(ROOT).as_posix()


def collect_files():
    collected = []
    for current_path in ROOT.rglob("*"):
        if current_path.is_dir():
            continue

        relative_parts = current_path.relative_to(ROOT).parts
        if any(part in EXCLUDED_DIRECTORIES for part in relative_parts[:-1]):
            continue

        if not should_extract_file(current_path):
            continue

        if is_binary_file(current_path):
            continue

        collected.append(current_path)

    collected.sort(key=lambda path: get_relative_path(path).lower())
    return collected


def create_plain_file():
    files = collect_files()

    print("=" * 70)
    print("UNIVERSAL PROJECT CODE EXTRACTOR")
    print("=" * 70)
    print(f"\nProject root: {ROOT}")
    print(f"Files found: {len(files)}")

    extracted_count = 0
    skipped_count = 0

    with open(OUTPUT_FILE, "w", encoding="utf-8", newline="\n") as output:
        output.write("============================================================\n")
        output.write("PROJECT SOURCE CODE EXTRACT (COMMENTS REMOVED)\n")
        output.write("============================================================\n\n")

        for file_path in files:
            relative_path = get_relative_path(file_path)

            try:
                content = read_file(file_path)

                if content.strip() == "":
                    skipped_count += 1
                    continue

                output.write("\n\n" + "=" * 80 + "\n")
                output.write(f"FILE PATH: {relative_path}\n")
                output.write("=" * 80 + "\n\n")

                output.write(content)

                if not content.endswith("\n"):
                    output.write("\n")

                output.write("\n" + "-" * 80 + "\n")
                extracted_count += 1
                print(f"[EXTRACTED] {relative_path}")

            except Exception as error:
                skipped_count += 1
                print(f"[SKIPPED] {relative_path} -> {error}")

    print("\n" + "=" * 70)
    print("EXTRACTION COMPLETE")
    print("=" * 70)
    print(f"Extracted files : {extracted_count}")
    print(f"Skipped files   : {skipped_count}")
    print(f"Output file     : {OUTPUT_FILE}")
    print("\nDone.")


if __name__ == "__main__":
    create_plain_file()