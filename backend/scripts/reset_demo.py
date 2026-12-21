"""Återställer demot: tömmer hela databasen och fyller den med demodatan igen.

Körs varje natt i testmiljön, så att varje demo börjar från samma läge (Texas, 2026-12-21).
Datumen räknas om från dagens datum, så demoskolan ser alltid ut att ha pågått lika länge.

    docker compose -f docker-compose.prod.yml run --rm backend python -m scripts.reset_demo

ALLT i databasen raderas, inte bara demoskolan. Därför körs skriptet bara när DEMO_MODE är på
och aldrig i produktion.
"""

import sys

from sqlalchemy import text
from sqlalchemy.orm import Session

from app.core.config import settings
from app.db.base import Base
from app.db.session import SessionLocal
from scripts.seed_demo import seed
from scripts.seed_showcase import showcase


def reset(db: Session) -> dict[str, int]:
    tables = ", ".join(f'"{t.name}"' for t in Base.metadata.sorted_tables)
    db.execute(text(f"TRUNCATE {tables} RESTART IDENTITY CASCADE"))
    seed(db)
    return showcase(db)


def main() -> None:
    if settings.is_production or not settings.demo_mode:
        sys.exit("reset_demo körs bara med DEMO_MODE=true och aldrig i produktion.")
    with SessionLocal() as db:
        counts = reset(db)
        db.commit()
    print(f"Demot är återställt: {counts['redovisningar']} redovisningar.")


if __name__ == "__main__":
    main()
