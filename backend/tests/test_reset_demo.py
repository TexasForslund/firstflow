"""Återställningen av demot: allt raderas och demodatan skapas på nytt."""

from collections.abc import Callable

import pytest
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.user import User
from scripts import reset_demo
from scripts.seed_demo import DOMAIN


def test_reset_removes_everything_and_reseeds(db: Session, make_user: Callable[..., User]) -> None:
    make_user(email="ny@skola.se")
    reset_demo.reset(db)
    assert db.scalar(select(User).where(User.email == "ny@skola.se")) is None
    assert db.scalar(select(User).where(User.email == f"larare.kramfors@{DOMAIN}")) is not None


def test_reset_refuses_without_demo_mode(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(settings, "demo_mode", False)
    with pytest.raises(SystemExit):
        reset_demo.main()


def test_reset_refuses_in_production(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(settings, "demo_mode", True)
    monkeypatch.setattr(settings, "environment", "production")
    with pytest.raises(SystemExit):
        reset_demo.main()
