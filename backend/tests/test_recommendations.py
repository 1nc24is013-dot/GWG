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


def test_groq_pydantic_recommendation_insights_and_fallback(monkeypatch):
    import json
    import httpx
    from fastapi.testclient import TestClient
    from backend.app.main import app

    client = TestClient(app)
    monkeypatch.setenv("GROQ_API_KEY", "test-groq-key")

    class _DummyResponse:
        def __init__(self, status_code, payload):
            self.status_code = status_code
            self._payload = payload

        def json(self):
            return self._payload

    def _valid_groq_post(url, headers=None, json=None, timeout=None):
        user_msg = json["messages"][1]["content"]
        parsed = __import__("json").loads(user_msg)
        first = parsed["verified_candidates"][0]
        structured = {
            "summary": "Groq tailored summary for KCET rank 12,000 in GM within budget.",
            "items": [
                {
                    "college_code": first["college_code"],
                    "branch_code": first["branch_code"],
                    "rationale": (
                        f"Pydantic-validated rationale: {first['college_name']} ({first['branch_code']}) "
                        f"had closing rank {first['historical_cutoff_rank']} and cost ₹{first['estimated_annual_cost']}."
                    ),
                }
            ],
        }
        return _DummyResponse(
            200,
            {"choices": [{"message": {"content": __import__("json").dumps(structured)}}]},
        )

    monkeypatch.setattr(httpx, "post", _valid_groq_post)
    payload = {
        "kcet_rank": 12000,
        "category": "GM",
        "annual_budget": 300000,
        "budget_scope": "tuition_only",
        "preferred_branches": ["Computer Science & Engineering"],
        "preferred_districts": [],
        "willing_to_relocate": True,
        "exam_year": 2026,
    }
    res = client.post("/api/recommendations/predict", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert data["algorithm_info"]["groq_pydantic_validated"] is True
    assert "Groq AI" in data["algorithm_info"]["model_type"]
    assert data["explanation_summary"] == "Groq tailored summary for KCET rank 12,000 in GM within budget."
    assert len(data["recommendations"]) > 0
    assert data["recommendations"][0]["explanation"].startswith("Pydantic-validated rationale:")
    assert data["recommendations"][0]["historical_cutoff_rank"] >= 12000
    assert data["recommendations"][0]["estimated_annual_cost"] <= 300000

    # Malformed / schema-invalid Groq output must be rejected by Pydantic with deterministic fallback
    def _invalid_groq_post(url, headers=None, json=None, timeout=None):
        return _DummyResponse(
            200,
            {"choices": [{"message": {"content": '{"bad_field": "fails pydantic"}'}}]},
        )

    monkeypatch.setattr(httpx, "post", _invalid_groq_post)
    fallback_res = client.post("/api/recommendations/predict", json=payload)
    assert fallback_res.status_code == 200
    fb_data = fallback_res.json()
    assert fb_data["algorithm_info"]["groq_pydantic_validated"] is False
    assert fb_data["algorithm_info"]["model_type"] == "Deterministic Rule-Based Algorithm (Zero AI/ML)"
    assert len(fb_data["recommendations"]) > 0


def test_ai_recommend_prompt_filters_and_groq_pydantic(monkeypatch):
    import json
    import httpx
    from fastapi.testclient import TestClient
    from backend.app.main import app

    client = TestClient(app)

    # 1. Natural-language prompt + constraints without Groq (deterministic fallback)
    # Verify multi-exam 0 -> None normalization and SNQ/COMEDK/Government quotas
    monkeypatch.delenv("GROQ_API_KEY", raising=False)
    res = client.post(
        "/api/recommendations/ai-recommend",
        json={
            "prompt": "Looking for CS or AI & Data Science with low government fees and SNQ option",
            "district": "All",
            "quota_type": "Any",
            "category": "Not Specified",
            "kcet_rank": 38000,
            "comedk_rank": 0,
            "jee_rank": 0,
            "use_max_fee": True,
            "max_fee": 100000,
            "top_n": 5,
            "language": "en",
        },
    )
    assert res.status_code == 200
    data = res.json()
    assert data["prefer_low_fee"] is True
    assert data["prefer_snq"] is True
    assert "Computer Science" in data["detected_branches"]
    assert data["applied_filters"]["ranks"] == {"KCET": 38000}
    assert data["returned_count"] == 5
    for rec in data["recommendations"]:
        assert rec["program_id"] == f"{rec['college_code']}_{rec['branch_code']}"
        assert rec["tuition_fee"] <= 100000
        assert rec["closing_rank"] is not None
        assert 38000 <= rec["closing_rank"] * 1.15
        assert 35 <= rec["fit_score"] <= 98

    # SNQ Quota must enforce snq_seats > 0
    snq_res = client.post(
        "/api/recommendations/ai-recommend",
        json={
            "prompt": "CS",
            "quota_type": "SNQ",
            "kcet_rank": 0,
            "use_max_fee": True,
            "max_fee": 30000,
            "top_n": 3,
        },
    )
    assert snq_res.status_code == 200
    for rec in snq_res.json()["recommendations"]:
        assert rec["snq_seats"] > 0
        assert rec["tuition_fee"] <= 30000

    # 2. Stage 3 & Stage 4: Groq LLM Ranking + Post-LLM Deterministic Grounding Lookup
    monkeypatch.setenv("GROQ_API_KEY", "test-groq-key")

    class _DummyResponse:
        def __init__(self, status_code, payload):
            self.status_code = status_code
            self._payload = payload

        def json(self):
            return self._payload

    def _valid_ai_rec_groq(url, headers=None, json=None, timeout=None):
        parsed = __import__("json").loads(json["messages"][1]["content"])
        first = parsed["candidates"][0]
        return _DummyResponse(
            200,
            {
                "choices": [
                    {
                        "message": {
                            "content": __import__("json").dumps(
                                {
                                    "summary": "Groq Pydantic summary for CS & AI under ₹1,00,000.",
                                    "recommendations": [
                                        {
                                            "program_id": first["program_id"],
                                            "fit_score": 0.96,
                                            "admission_chance": "Safe",
                                            "reasoning": f"Verified {first['program_id']} fits rank 38,000 cleanly.",
                                        }
                                    ],
                                }
                            )
                        }
                    }
                ]
            },
        )

    monkeypatch.setattr(httpx, "post", _valid_ai_rec_groq)
    groq_res = client.post(
        "/api/recommendations/ai-recommend",
        json={
            "prompt": "Looking for CS or AI & Data Science with low government fees and SNQ option",
            "district": "All",
            "quota_type": "Any",
            "category": "GM",
            "kcet_rank": 38000,
            "comedk_rank": 0,
            "jee_rank": 0,
            "use_max_fee": True,
            "max_fee": 100000,
            "top_n": 3,
            "language": "en",
        },
    )
    assert groq_res.status_code == 200
    gdata = groq_res.json()
    assert gdata["groq_pydantic_validated"] is True
    assert gdata["returned_count"] == 3
    assert gdata["summary"] == "Groq Pydantic summary for CS & AI under ₹1,00,000."
    assert gdata["recommendations"][0]["fit_score"] == 96
    assert gdata["recommendations"][0]["tuition_fee"] <= 100000
    assert gdata["recommendations"][0]["explanation"].startswith("Verified ")


def test_ai_recommend_rank_selectivity_budget_and_district_accuracy(monkeypatch):
    from fastapi.testclient import TestClient
    from backend.app.main import app

    client = TestClient(app)
    monkeypatch.delenv("GROQ_API_KEY", raising=False)

    # Exact user scenario: rank 38,000, category 3AG, max_fee 120,000, district All Districts
    res = client.post(
        "/api/recommendations/ai-recommend",
        json={
            "prompt": "",
            "district": "All",
            "quota_type": "Any",
            "category": "3AG",
            "kcet_rank": 38000,
            "comedk_rank": 0,
            "jee_rank": 0,
            "use_max_fee": True,
            "max_fee": 120000,
            "top_n": 5,
            "language": "en",
        },
    )
    assert res.status_code == 200
    data = res.json()
    assert data["returned_count"] == 5
    # Verify strict fee cap and selectivity-first ranking (close to 38,000, NOT 135k at #1)
    for rec in data["recommendations"]:
        assert rec["tuition_fee"] <= 120000
        assert rec["closing_rank"] is not None
        assert 38000 <= rec["closing_rank"] * 1.15
    assert data["recommendations"][0]["closing_rank"] <= 60000

    # Bengaluru district filter must exclude mislabeled Gadag (E291) and Hassan (E274)
    blr = client.post(
        "/api/recommendations/ai-recommend",
        json={
            "prompt": "CS",
            "district": "Bengaluru Urban",
            "quota_type": "Any",
            "category": "3AG",
            "kcet_rank": 38000,
            "use_max_fee": True,
            "max_fee": 120000,
            "top_n": 10,
        },
    )
    assert blr.status_code == 200
    codes = {r["college_code"] for r in blr.json()["recommendations"]}
    assert "E291" not in codes
    assert "E274" not in codes
