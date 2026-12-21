"""Demoläget: byt mellan demoskolans konton med ett klick (Texas plan för demot, 2026-12-18).

Bara när `DEMO_MODE=true` och aldrig i produktion (inställningarna vägrar). Annars svarar båda
adresserna 404, så att det inte syns att funktionen finns. Det går bara att logga in som de fasta
demokontona från `seed_demo`, aldrig som någon annan.
"""

from typing import Literal

from fastapi import APIRouter, HTTPException, Response, status
from pydantic import BaseModel
from sqlalchemy import select

from app.api.routes.auth import _can_log_in, start_session
from app.api.schemas import MeRead, me_read
from app.core.config import settings
from app.db.session import DbSession
from app.models.user import User
from app.services.audit import log_event, set_actor

router = APIRouter(prefix="/demo", tags=["demo"])

DemoKey = Literal["teacher", "student", "supervisor", "school_admin"]

# Ordningen är ordningen i demoraden.
DEMO_ACCOUNTS: dict[str, tuple[str, str]] = {
    "teacher": ("Lärare", "larare.kramfors@demo.firstflow.se"),
    "student": ("Elev", "hugo.karlsson.kramfors@demo.firstflow.se"),
    "supervisor": ("Handledare", "handledare@demo.firstflow.se"),
    "school_admin": ("Skoladmin", "admin.kramfors@demo.firstflow.se"),
}


class DemoAccount(BaseModel):
    key: DemoKey
    label: str
    first_name: str
    user_id: str


class DemoRead(BaseModel):
    accounts: list[DemoAccount]


class DemoLogin(BaseModel):
    key: DemoKey


def _enabled() -> None:
    if not settings.demo_mode or settings.is_production:
        raise HTTPException(status.HTTP_404_NOT_FOUND)


def _user(db: DbSession, key: str) -> User | None:
    user = db.scalar(select(User).where(User.email == DEMO_ACCOUNTS[key][1]))
    return user if _can_log_in(user) else None


@router.get("", response_model=DemoRead)
def demo_accounts(db: DbSession) -> DemoRead:
    """Demokontona som finns, för demoraden. 404 när demoläget är av."""
    _enabled()
    accounts = []
    for key, (label, _) in DEMO_ACCOUNTS.items():
        user = _user(db, key)
        if user:
            accounts.append(
                DemoAccount(
                    key=key, label=label, first_name=user.name.split(" ")[0], user_id=str(user.id)
                )
            )
    return DemoRead(accounts=accounts)


@router.post("/login", response_model=MeRead)
def demo_login(body: DemoLogin, db: DbSession, response: Response) -> MeRead:
    """Loggar in som ett demokonto, utan lösenord."""
    _enabled()
    user = _user(db, body.key)
    if user is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail="Demokontot finns inte")
    set_actor(db, None)
    log_event(db, "auth.demo_login", user.id)
    start_session(db, user, response)
    return me_read(user)
