import pytest
from fastapi.testclient import TestClient
from backend.app.main import app

client = TestClient(app)

def test_registration_and_login():
    test_email = "test_aspirant_1@example.com"
    # Register
    reg_res = client.post("/api/auth/register", json={
        "full_name": "Ramesh Kumar",
        "email": test_email,
        "password": "Password@123",
        "phone": "9988776655",
        "preferred_language": "en",
        "accept_terms": True
    })
    assert reg_res.status_code in [200, 400] # 400 if already created in earlier run

    # Duplicate registration should be rejected
    dup_res = client.post("/api/auth/register", json={
        "full_name": "Ramesh Kumar",
        "email": test_email,
        "password": "Password@123",
        "phone": "9988776655"
    })
    assert dup_res.status_code == 400

    # Login with valid credentials
    login_res = client.post("/api/auth/login", json={
        "email": test_email,
        "password": "Password@123"
    })
    assert login_res.status_code == 200
    token = login_res.json()["access_token"]
    assert token is not None

    # Login with invalid password
    bad_login = client.post("/api/auth/login", json={
        "email": test_email,
        "password": "WrongPassword!"
    })
    assert bad_login.status_code == 401

    # Protected route /api/profile
    prof_res = client.get("/api/profile", headers={"Authorization": f"Bearer {token}"})
    assert prof_res.status_code == 200
    assert prof_res.json()["category_code"] == "GM"
