"""Create the configured PostgreSQL database if it is missing, then report its properties.

    python -m app.db.provision            # check, and create only if missing
    python -m app.db.provision --check    # report only, never create

Safety: this command never drops, truncates or alters an existing database. Credentials come from
settings (DATABASE_* / DATABASE_URL in backend/.env or the environment, or the pgpass file), and the
password is never printed.

The requested owner configuration (docs/DEPLOYMENT.md#local-postgresql):
    ENCODING 'UTF8', LC_COLLATE/LC_CTYPE 'en-US', LOCALE_PROVIDER libc, TABLESPACE pg_default.
"""

from __future__ import annotations

import argparse
import asyncio
import sys
from dataclasses import dataclass

import asyncpg
from sqlalchemy.engine import make_url

from app.core.config import get_settings

ENCODING = "UTF8"
LOCALE = "en-US"


@dataclass(frozen=True)
class DatabaseInfo:
    name: str
    owner: str
    encoding: str
    collate: str
    ctype: str
    locale_provider: str
    server_version: str


def _quote_ident(name: str) -> str:
    return '"' + name.replace('"', '""') + '"'


def _quote_literal(value: str) -> str:
    return "'" + value.replace("'", "''") + "'"


async def _connect(database: str) -> asyncpg.Connection:
    url = make_url(get_settings().database_url)
    if not url.drivername.startswith("postgresql"):
        raise SystemExit(
            f"DATABASE_URL is not PostgreSQL ({url.drivername}); nothing to provision."
        )
    return await asyncpg.connect(
        host=url.host or "localhost",
        port=url.port or 5432,
        user=url.username,
        password=url.password or None,  # None lets asyncpg use the pgpass file
        database=database,
        timeout=10,
    )


async def inspect(conn: asyncpg.Connection, name: str) -> DatabaseInfo | None:
    row = await conn.fetchrow(
        """
        SELECT d.datname, pg_get_userbyid(d.datdba) AS owner,
               pg_encoding_to_char(d.encoding) AS enc, d.datcollate, d.datctype,
               CASE d.datlocprovider WHEN 'c' THEN 'libc' WHEN 'i' THEN 'icu'
                    ELSE 'builtin' END AS prov
        FROM pg_database d WHERE d.datname = $1
        """,
        name,
    )
    if row is None:
        return None
    version = await conn.fetchval("SHOW server_version")
    return DatabaseInfo(
        row["datname"],
        row["owner"],
        row["enc"],
        row["datcollate"],
        row["datctype"],
        row["prov"],
        version,
    )


async def provision(create: bool) -> int:
    url = make_url(get_settings().database_url)
    name = url.database
    if not name:
        print("DATABASE_NAME / database in DATABASE_URL is not set.", file=sys.stderr)
        return 2
    try:
        conn = await _connect("postgres")
    except (OSError, asyncpg.PostgresError) as exc:
        print(
            f"cannot connect to PostgreSQL at {url.host}:{url.port or 5432} as {url.username!r}: "
            f"{type(exc).__name__}: {exc}\n"
            "Set the password with: pwsh -File backend/scripts/set-db-password.ps1",
            file=sys.stderr,
        )
        return 2
    try:
        info = await inspect(conn, name)
        if info is None and create:
            owner = url.username or "postgres"
            sql = (
                f"CREATE DATABASE {_quote_ident(name)} WITH OWNER = {_quote_ident(owner)} "
                f"ENCODING = {_quote_literal(ENCODING)} LC_COLLATE = {_quote_literal(LOCALE)} "
                f"LC_CTYPE = {_quote_literal(LOCALE)} LOCALE_PROVIDER = 'libc' "
                "TABLESPACE = pg_default CONNECTION LIMIT = -1 IS_TEMPLATE = False "
                "TEMPLATE = template0"
            )
            try:
                await conn.execute(sql)
                print(f"created database {name!r}")
            except asyncpg.PostgresError as exc:
                # Typically an unsupported locale on this OS: report it, do not silently fall back.
                print(f"could not create {name!r} as requested: {exc}", file=sys.stderr)
                return 1
            info = await inspect(conn, name)
        if info is None:
            print(f"database {name!r} does not exist (run without --check to create it)")
            return 1
        print(
            f"database={info.name} owner={info.owner} encoding={info.encoding} "
            f"collate={info.collate} ctype={info.ctype} provider={info.locale_provider} "
            f"server={info.server_version}"
        )
        mismatches = [
            label
            for label, actual, expected in (
                ("encoding", info.encoding, ENCODING),
                ("collate", info.collate, LOCALE),
                ("ctype", info.ctype, LOCALE),
            )
            if actual != expected
        ]
        if mismatches:
            print(f"note: differs from the requested configuration in: {', '.join(mismatches)}")
        return 0
    finally:
        await conn.close()


def main() -> None:
    parser = argparse.ArgumentParser(
        description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter
    )
    parser.add_argument("--check", action="store_true", help="report only; never create")
    args = parser.parse_args()
    raise SystemExit(asyncio.run(provision(create=not args.check)))


if __name__ == "__main__":
    main()
