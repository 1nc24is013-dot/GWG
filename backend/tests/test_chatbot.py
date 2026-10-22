import pytest
from fastapi.testclient import TestClient
from backend.app.main import app

client = TestClient(app)

def test_chatbot_grounded_queries():
    # 1. Branch difference
    res = client.post("/api/chat", json={"message": "What is the difference between CSE and ECE?"})
    assert res.status_code == 200
    data = res.json()
    assert "Computer Science" in data["reply"]
    assert "Electronics & Communication" in data["reply"]
    assert data["intent"] == "branch_difference"

    # 2. Historical cutoff lookup
    res2 = client.post("/api/chat", json={"message": "What is the cutoff for E001 UVCE?"})
    assert res2.status_code == 200
    data2 = res2.json()
    assert "University of Visvesvaraya College of Engineering" in data2["reply"]
    assert "Closing Rank" in data2["reply"]
    assert data2["intent"] == "college_cutoff_lookup"

    # 3. Closing rank explanation
    res3 = client.post("/api/chat", json={"message": "What does a historical closing rank mean?"})
    assert res3.status_code == 200
    assert "lower numerical rank is better" in res3.json()["reply"]

    # 4. Unknown query safe fallback
    res4 = client.post("/api/chat", json={"message": "Can you tell me the weather in Tokyo?"})
    assert res4.status_code == 200
    assert "could not verify that specific information" in res4.json()["reply"]
