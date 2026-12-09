"""Notification email content. Visitor input is escaped in HTML and kept out of headers."""

from __future__ import annotations

from html import escape

from app.modules.contact.models import Submission
from app.modules.notifications.providers import EmailMessage

KIND_LABELS = {
    "contact": "New message",
    "collaboration": "New project inquiry",
    "feedback": "New site feedback",
}


def _rows(submission: Submission) -> list[tuple[str, str]]:
    rows: list[tuple[str, str]] = [
        ("Type", submission.kind),
        ("Received", submission.created_at.strftime("%Y-%m-%d %H:%M UTC")),
    ]
    if submission.name:
        rows.append(("Name", submission.name))
    if submission.email:
        rows.append(("Email", submission.email))
    if submission.subject:
        rows.append(("Subject", submission.subject))
    for key, value in (submission.details or {}).items():
        if value not in (None, ""):
            rows.append((key.replace("_", " ").capitalize(), str(value)))
    return rows


def render(submission: Submission, recipient: str, admin_url: str | None) -> EmailMessage:
    label = KIND_LABELS.get(submission.kind, "New submission")
    subject = f"[Mohamed Abdrabou.ai] {label} #{submission.id}"
    if submission.subject:
        subject += f": {submission.subject[:80]}"
    rows = _rows(submission)
    link = f"{admin_url.rstrip('/')}/admin/submissions/{submission.id}" if admin_url else None

    text = "\n".join(
        [f"{label} (#{submission.id})", ""]
        + [f"{k}: {v}" for k, v in rows]
        + ["", "Message:", submission.message]
        + (["", f"Open in the dashboard: {link}"] if link else [])
    )
    table = "".join(
        f'<tr><td style="padding:4px 12px 4px 0;color:#5b6b8c">{escape(k)}</td>'
        f'<td style="padding:4px 0">{escape(v)}</td></tr>'
        for k, v in rows
    )
    html = (
        '<div style="font-family:system-ui,sans-serif;font-size:14px;color:#0b1220">'
        f'<h2 style="font-size:18px">{escape(label)} '
        f'<span style="color:#5b6b8c">#{submission.id}</span></h2>'
        f"<table>{table}</table>"
        '<p style="margin-top:16px;color:#5b6b8c">Message</p>'
        f'<div style="white-space:pre-wrap;border-left:3px solid #4f8cff;padding-left:12px">'
        f"{escape(submission.message)}</div>"
        + (
            f'<p style="margin-top:20px"><a href="{escape(link)}">Open in the dashboard</a></p>'
            if link
            else ""
        )
        + "</div>"
    )
    # Replying goes straight to the visitor (header value is sanitized by the provider).
    return EmailMessage(
        to=recipient, subject=subject, text=text, html=html, reply_to=submission.email
    )
