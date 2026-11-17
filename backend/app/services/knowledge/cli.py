"""Command line entry point for indexing and searching Flowbase docs."""

import argparse
import json

from app.db.session import SessionLocal
from app.services.knowledge.ingestion import ingest_documents
from app.services.knowledge.retrieval import retrieve


def main() -> None:
    parser = argparse.ArgumentParser(description="Flowbase knowledge base tools")
    commands = parser.add_subparsers(dest="command", required=True)
    commands.add_parser("ingest", help="Index Markdown files under docs/flowbase")
    search = commands.add_parser("search", help="Retrieve the most relevant chunks")
    search.add_argument("query")
    search.add_argument("--top-k", type=int)
    args = parser.parse_args()

    with SessionLocal() as session:
        if args.command == "ingest":
            summary = ingest_documents(session)
            print(json.dumps(summary.__dict__, indent=2))
        else:
            results = retrieve(session, args.query, top_k=args.top_k)
            print(json.dumps([result.__dict__ for result in results], indent=2, ensure_ascii=True))


if __name__ == "__main__":
    main()
