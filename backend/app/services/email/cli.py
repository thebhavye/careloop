"""Scheduled entry point: ``python -m app.services.email.cli run [--dry-run]``.

Run it from cron or Task Scheduler (hourly is plenty). Overlapping or repeated
runs are safe because each email has a unique dedupe key.
"""

import argparse

from app.db.session import SessionLocal
from app.services.email.engine import run_due_emails, send_feature_update


def main() -> None:
    parser = argparse.ArgumentParser(description="Careloop lifecycle email runner")
    commands = parser.add_subparsers(dest="command", required=True)
    run = commands.add_parser("run", help="Send every due welcome, nudge and offboarding email")
    run.add_argument("--dry-run", action="store_true", help="List what would send; send nothing")
    update = commands.add_parser("feature-update", help="Send the feature update to active customers")
    update.add_argument("campaign_key")
    update.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()

    with SessionLocal() as db:
        if args.command == "run":
            outcomes = run_due_emails(db, dry_run=args.dry_run)
        else:
            outcomes = send_feature_update(db, campaign_key=args.campaign_key, dry_run=args.dry_run)
    for outcome in outcomes:
        print(
            f"{outcome.status:9} customer={outcome.customer_id} "
            f"{outcome.flow_id}/{outcome.step_id}  {outcome.reason}"
        )
    print(f"{len(outcomes)} email(s) {'planned' if args.dry_run else 'processed'}.")


if __name__ == "__main__":
    main()
