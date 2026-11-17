"""Markdown document discovery, extraction, and stable source identity."""

from dataclasses import dataclass
from hashlib import sha256
from pathlib import Path
from uuid import UUID, uuid5

DOCS_ROOT = Path(__file__).resolve().parents[4] / "docs" / "flowbase"
DOCUMENT_NAMESPACE = UUID("09906fe7-a236-49e6-8375-14f1782d8284")


@dataclass(frozen=True)
class SourceDocument:
    id: UUID
    source_path: str
    title: str
    content: str
    content_hash: str
    metadata: dict[str, str]


def clean_text(text: str) -> str:
    """Normalize whitespace while retaining Markdown headings and paragraphs."""
    lines = [line.rstrip() for line in text.replace("\r\n", "\n").split("\n")]
    cleaned: list[str] = []
    blank = False
    for line in lines:
        if not line.strip():
            if not blank:
                cleaned.append("")
            blank = True
        else:
            cleaned.append(line.strip())
            blank = False
    return "\n".join(cleaned).strip()


def load_markdown_documents(root: Path = DOCS_ROOT) -> list[SourceDocument]:
    """Load Markdown documents recursively in stable relative-path order."""
    documents = []
    for path in sorted(root.rglob("*.md")):
        content = clean_text(path.read_text(encoding="utf-8"))
        if not content:
            continue
        relative = path.relative_to(root).as_posix()
        first_heading = next(
            (line.lstrip("# ").strip() for line in content.splitlines() if line.startswith("# ")),
            path.stem.replace("-", " ").title(),
        )
        documents.append(
            SourceDocument(
                id=uuid5(DOCUMENT_NAMESPACE, relative),
                source_path=f"docs/flowbase/{relative}",
                title=first_heading,
                content=content,
                content_hash=sha256(content.encode("utf-8")).hexdigest(),
                metadata={"format": "markdown", "source": f"docs/flowbase/{relative}"},
            )
        )
    return documents
