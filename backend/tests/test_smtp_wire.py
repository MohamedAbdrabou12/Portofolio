"""Drives the real SmtpProvider over a socket against a minimal in-process SMTP server."""

from __future__ import annotations

import socket
import threading
from email import message_from_bytes
from email.message import Message

from app.core.config import Settings
from app.modules.notifications.providers import EmailMessage, SmtpProvider


class _FakeSmtp:
    def __init__(self) -> None:
        self.sock = socket.socket()
        self.sock.bind(("127.0.0.1", 0))
        self.sock.listen(1)
        self.port: int = self.sock.getsockname()[1]
        self.envelope: dict[str, object] = {}
        self.thread = threading.Thread(target=self._serve, daemon=True)
        self.thread.start()

    def _serve(self) -> None:
        conn, _ = self.sock.accept()
        f = conn.makefile("rb")

        def reply(line: str) -> None:
            conn.sendall(line.encode() + b"\r\n")

        reply("220 fake ESMTP")
        rcpts: list[str] = []
        while raw := f.readline():
            cmd = raw.decode().strip()
            verb = cmd.split(" ")[0].upper()
            if verb in ("EHLO", "HELO"):
                reply("250 fake")
            elif verb == "MAIL":
                self.envelope["from"] = cmd
                reply("250 OK")
            elif verb == "RCPT":
                rcpts.append(cmd)
                reply("250 OK")
            elif verb == "DATA":
                reply("354 go ahead")
                data = b""
                while (chunk := f.readline()) != b".\r\n":
                    data += chunk
                self.envelope["data"] = data
                self.envelope["rcpt"] = rcpts
                reply("250 queued")
            elif verb == "QUIT":
                reply("221 bye")
                break
            else:
                reply("250 OK")
        conn.close()
        self.sock.close()


async def test_smtp_provider_speaks_real_smtp() -> None:
    server = _FakeSmtp()
    settings = Settings(
        email_provider="smtp",
        smtp_host="127.0.0.1",
        smtp_port=server.port,
        smtp_starttls=False,
        email_from="Mohamed Abdrabou.ai <owner@example.com>",
    )
    message_id = await SmtpProvider(settings).send(
        EmailMessage(
            to="owner@example.com",
            subject="New message\r\nBcc: evil@example.com",
            text="plain body",
            html="<p>html body</p>",
            reply_to="visitor@example.com",
        )
    )
    server.thread.join(timeout=5)
    assert message_id
    mail: Message = message_from_bytes(server.envelope["data"])  # type: ignore[arg-type]
    assert mail["To"] == "owner@example.com"
    assert mail["Reply-To"] == "visitor@example.com"
    assert mail["Bcc"] is None  # header injection was neutralized
    assert "Bcc:" in mail["Subject"]  # folded into the subject text instead
    assert [r.upper() for r in server.envelope["rcpt"]] == ["RCPT TO:<OWNER@EXAMPLE.COM>"]  # type: ignore[attr-defined]
    assert mail.is_multipart()
