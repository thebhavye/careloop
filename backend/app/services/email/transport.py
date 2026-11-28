"""Delivery. The default records to the database outbox only; SMTP is opt-in."""

from __future__ import annotations

import logging
import smtplib
from email.message import EmailMessage

from app.config import settings
from app.services.email.render import RenderedEmail

logger = logging.getLogger(__name__)


def deliver(*, to_email: str, rendered: RenderedEmail) -> str:
    """Send one email and return the resulting event status.

    ``logged``: EMAIL_TRANSPORT=outbox (default); nothing left the machine.
    ``sent``: the SMTP server accepted the message.
    ``failed``: the SMTP server rejected it or was unreachable.
    """
    if settings.email_transport != "smtp":
        logger.info("lifecycle_email_logged", extra={"subject": rendered.subject})
        return "logged"
    message = EmailMessage()
    message["From"] = settings.email_from
    message["To"] = to_email
    message["Subject"] = rendered.subject
    if rendered.list_unsubscribe_url:
        # RFC 8058 one-click unsubscribe, shown by Gmail and Apple Mail.
        message["List-Unsubscribe"] = f"<{rendered.list_unsubscribe_url}>"
        message["List-Unsubscribe-Post"] = "List-Unsubscribe=One-Click"
    message.set_content(rendered.text)
    message.add_alternative(rendered.html, subtype="html")
    try:
        with smtplib.SMTP(settings.smtp_host, settings.smtp_port, timeout=10) as client:
            if settings.smtp_starttls:
                client.starttls()
            if settings.smtp_username:
                client.login(settings.smtp_username, settings.smtp_password or "")
            client.send_message(message)
        return "sent"
    except (OSError, smtplib.SMTPException) as exc:
        logger.warning("lifecycle_email_failed", extra={"error_type": type(exc).__name__})
        return "failed"
