"""One layout for every lifecycle email, so all four flows read as one sender."""

from __future__ import annotations

from dataclasses import dataclass
from html import escape

from app.config import settings
from app.services.email.flows import EmailStep
from app.services.email.preferences import one_click_url, unsubscribe_page_url

# Mirrors the Flowbase palette: warm paper, deep ink green, burnt orange.
PAPER = "#f6f1e7"
CARD = "#fffdf8"
INK = "#1f3a2e"
INK_SOFT = "#4c5f55"
ACCENT = "#c2571b"
RULE = "#e4dccb"


@dataclass(frozen=True)
class RenderedEmail:
    subject: str
    preheader: str
    text: str
    html: str
    # Set on non-transactional emails sent to a known customer.
    unsubscribe_url: str | None = None
    list_unsubscribe_url: str | None = None


def first_name(name: str) -> str:
    parts = name.strip().split()
    return parts[0] if parts else "there"


def render_step(step: EmailStep, *, customer_name: str, customer_id: int | None = None) -> RenderedEmail:
    """Fill a step's copy for one customer and return text and HTML parts."""
    values = {"first_name": first_name(customer_name)}
    paragraphs = [paragraph.format(**values) for paragraph in step.body]
    cta_url = f"{settings.app_base_url}{step.cta_path}"
    unsubscribe_url = None
    list_unsubscribe_url = None
    if step.transactional:
        footer = (
            "This is a service email about your Flowbase account, so it is sent even "
            "if you have unsubscribed from tips. Reply to this email to reach a person."
        )
    else:
        footer = (
            "You are receiving this because you have a Flowbase workspace. "
            "Reply to this email to reach a person."
        )
        if customer_id is not None:
            unsubscribe_url = unsubscribe_page_url(customer_id)
            list_unsubscribe_url = one_click_url(customer_id)
    unsubscribe_line = f"Don't want these emails? Unsubscribe: {unsubscribe_url}" if unsubscribe_url else None
    text = "\n\n".join(
        [*paragraphs, f"{step.cta_label}: {cta_url}", "— The Flowbase team", footer]
        + ([unsubscribe_line] if unsubscribe_line else [])
    )
    unsubscribe_html = (
        f'<br><a href="{escape(unsubscribe_url, quote=True)}" style="color:{INK_SOFT};">'
        "Unsubscribe from these emails</a>"
        if unsubscribe_url
        else ""
    )
    body_html = "".join(
        f'<p style="margin:0 0 16px;font:16px/1.6 Inter,Arial,sans-serif;color:{INK};">'
        f"{escape(paragraph)}</p>"
        for paragraph in paragraphs
    )
    html = f"""<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{escape(step.subject)}</title></head>
<body style="margin:0;padding:0;background:{PAPER};">
<span style="display:none;max-height:0;overflow:hidden;opacity:0;">{escape(step.preheader)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:{PAPER};">
<tr><td align="center" style="padding:32px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;">
<tr><td style="padding:0 4px 16px;font:600 18px Georgia,'Times New Roman',serif;color:{INK};">Flowbase</td></tr>
<tr><td style="background:{CARD};border:1px solid {RULE};border-radius:12px;padding:32px;">
<h1 style="margin:0 0 20px;font:400 26px/1.25 Georgia,'Times New Roman',serif;color:{INK};">{escape(step.subject)}</h1>
{body_html}
<p style="margin:24px 0 8px;"><a href="{escape(cta_url, quote=True)}" style="display:inline-block;background:{ACCENT};color:#ffffff;text-decoration:none;font:600 15px Inter,Arial,sans-serif;padding:12px 20px;border-radius:8px;">{escape(step.cta_label)}</a></p>
<p style="margin:24px 0 0;font:15px/1.6 Inter,Arial,sans-serif;color:{INK_SOFT};">— The Flowbase team</p>
</td></tr>
<tr><td style="padding:16px 4px 0;font:12px/1.5 Inter,Arial,sans-serif;color:{INK_SOFT};">{escape(footer)}{unsubscribe_html}</td></tr>
</table>
</td></tr>
</table>
</body>
</html>"""
    return RenderedEmail(
        subject=step.subject,
        preheader=step.preheader,
        text=text,
        html=html,
        unsubscribe_url=unsubscribe_url,
        list_unsubscribe_url=list_unsubscribe_url,
    )
