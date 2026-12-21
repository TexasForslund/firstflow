"""Demoläget: byt mellan demokontona utan lösenord, bara när DEMO_MODE är på."""

from collections.abc import Callable

import pytest
from fastapi.testclient import TestClient
from pydantic import ValidationError

from app.core.config import Settings, settings
from app.models.user import User, UserRole


@pytest.fixture
def demo_on(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(settings, "demo_mode", True)


def test_demo_is_hidden_when_off(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(settings, "demo_mode", False)
    assert client.get("/api/demo").status_code == 404
    assert client.post("/api/demo/login", json={"key": "teacher"}).status_code == 404


def test_demo_is_hidden_in_production(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(settings, "demo_mode", True)
    monkeypatch.setattr(settings, "environment", "production")
    assert client.get("/api/demo").status_code == 404
    assert client.post("/api/demo/login", json={"key": "teacher"}).status_code == 404


def test_production_refuses_demo_mode() -> None:
    with pytest.raises(ValidationError, match="DEMO_MODE"):
        Settings(
            environment="production",
            demo_mode=True,
            session_cookie_secure=True,
            frontend_url="https://app.firstflow.se",
            cors_origins=["https://app.firstflow.se"],
        )


def test_demo_login_switches_account(
    client: TestClient, make_user: Callable[..., User], demo_on: None
) -> None:
    teacher = make_user(email="larare.kramfors@demo.firstflow.se", role=UserRole.TEACHER)
    student = make_user(email="hugo.karlsson.kramfors@demo.firstflow.se", role=UserRole.STUDENT)

    accounts = client.get("/api/demo").json()["accounts"]
    assert [a["key"] for a in accounts] == ["teacher", "student"]
    assert accounts[0]["user_id"] == str(teacher.id)

    assert client.post("/api/demo/login", json={"key": "teacher"}).status_code == 200
    assert client.get("/api/auth/me").json()["id"] == str(teacher.id)
    assert client.post("/api/demo/login", json={"key": "student"}).status_code == 200
    assert client.get("/api/auth/me").json()["id"] == str(student.id)


def test_demo_login_only_fixed_accounts(
    client: TestClient, make_user: Callable[..., User], demo_on: None
) -> None:
    make_user(email="larare@skola.se", role=UserRole.TEACHER)
    # Kontot finns inte i demoskolan.
    assert client.post("/api/demo/login", json={"key": "teacher"}).status_code == 404
    # Andra nycklar än demokontonas avvisas.
    assert client.post("/api/demo/login", json={"key": "superadmin"}).status_code == 422
    make_user(email="larare.kramfors@demo.firstflow.se", is_active=False)
    assert client.post("/api/demo/login", json={"key": "teacher"}).status_code == 404
