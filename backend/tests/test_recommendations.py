import pytest
from fastapi.testclient import TestClient
from backend.app.main import app

client = TestClient(app)

def test_rule_based_matching():
    # Student with rank 12,000 and adequate budget
    res = client.post("/api/recommendations/predict", json={
        "kcet_rank": 12000,
        "category": "GM",
        "annual_budget": 150000,
        "budget_scope": "tuition_only",
        "preferred_branches": ["Computer Science & Engineering"],
        "willing_to_relocate": True
    })
    assert res.status_code == 200
    data = res.json()
    recs = data["recommendations"]
    assert len(recs) > 0
    assert len(recs) <= 5

    # Check that rank threshold is respected
    for r in recs:
        # Either historically within cutoff (rank <= cutoff) or competitive (rank <= cutoff * 1.15)
        assert 12000 <= r["historical_cutoff_rank"] * 1.15
        assert r["estimated_annual_cost"] <= 150000

def test_strict_budget_enforcement():
    # Very low budget that can only afford minimal or no tuition
    res = client.post("/api/recommendations/predict", json={
        "kcet_rank": 5000,
        "category": "GM",
        "annual_budget": 20000, # Unrealistically low tuition budget
        "budget_scope": "tuition_only",
        "preferred_branches": ["Computer Science & Engineering"],
        "willing_to_relocate": True
    })
    assert res.status_code == 200
    data = res.json()
    # Zero options should match because minimum tuition is ~43,500 - 56,500
    assert len(data["recommendations"]) == 0
    assert "No verified college options matched" in data["explanation_summary"]

def test_deterministic_identical_runs():
    payload = {
        "kcet_rank": 15000,
        "category": "3A",
        "annual_budget": 120000,
        "budget_scope": "tuition_only",
        "preferred_branches": ["Electronics & Communication Engineering"],
        "willing_to_relocate": True
    }
    run1 = client.post("/api/recommendations/predict", json=payload).json()
    run2 = client.post("/api/recommendations/predict", json=payload).json()

    assert len(run1["recommendations"]) == len(run2["recommendations"])
    for i in range(len(run1["recommendations"])):
        assert run1["recommendations"][i]["college_code"] == run2["recommendations"][i]["college_code"]
        assert run1["recommendations"][i]["branch_code"] == run2["recommendations"][i]["branch_code"]
        assert run1["recommendations"][i]["historical_cutoff_rank"] == run2["recommendations"][i]["historical_cutoff_rank"]
