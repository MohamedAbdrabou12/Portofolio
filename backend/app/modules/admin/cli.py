"""Admin account management. Passwords are read with hidden input and never echoed or logged.

python -m app.modules.admin.cli create-admin --email you@example.com
python -m app.modules.admin.cli set-password --email you@example.com
python -m app.modules.admin.cli list-admins
"""

from __future__ import annotations

import argparse
import asyncio
import getpass
import sys

from sqlalchemy import func, select

import app.db.models  # noqa: F401  (register every mapper before querying)
from app.core.config import get_settings
from app.db.session import Database
from app.modules.admin.models import AdminUser
from app.modules.admin.security import hash_password, validate_password


def _prompt_password() -> str:
    first = getpass.getpass("New admin password (min 12 chars): ")
    validate_password(first)
    if getpass.getpass("Repeat password: ") != first:
        raise ValueError("Passwords do not match.")
    return first


async def _run(command: str, email: str | None) -> int:
    db = Database(get_settings())
    try:
        async with db.sessionmaker() as session:
            if command == "list-admins":
                for user in await session.scalars(select(AdminUser).order_by(AdminUser.id)):
                    print(
                        f"{user.id}\t{user.email}\tactive={user.is_active}\tlast_login={user.last_login_at}"
                    )
                return 0
            assert email
            existing = await session.scalar(
                select(AdminUser).where(func.lower(AdminUser.email) == email.lower())
            )
            if command == "create-admin":
                if existing:
                    print(
                        f"An admin with email {email} already exists; use set-password.",
                        file=sys.stderr,
                    )
                    return 1
                session.add(AdminUser(email=email, password_hash=hash_password(_prompt_password())))
                await session.commit()
                print(f"Created admin {email}.")
                return 0
            if existing is None:
                print(f"No admin with email {email}.", file=sys.stderr)
                return 1
            existing.password_hash = hash_password(_prompt_password())
            existing.token_version += 1  # sign out every existing session
            await session.commit()
            print(f"Password updated for {email}; existing sessions were revoked.")
            return 0
    finally:
        await db.dispose()


def main() -> None:
    parser = argparse.ArgumentParser(
        description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter
    )
    parser.add_argument("command", choices=["create-admin", "set-password", "list-admins"])
    parser.add_argument("--email")
    args = parser.parse_args()
    if args.command != "list-admins" and not args.email:
        parser.error("--email is required")
    try:
        raise SystemExit(asyncio.run(_run(args.command, args.email)))
    except ValueError as exc:
        print(str(exc), file=sys.stderr)
        raise SystemExit(2) from exc


if __name__ == "__main__":
    main()
