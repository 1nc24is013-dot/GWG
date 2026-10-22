# Grow With Gyan: Deterministic Recommendation Methodology

## 1. Core Principle: Zero Machine Learning in Recommendations

Admission guidance platforms have an ethical obligation not to generate imaginary cutoff ranks or probabilistic admission promises. In Grow With Gyan:

- **No generative AI, LLM, or neural network** selects or ranks the recommended colleges.
- **Ordinary relational database queries, set theory, filtering, and mathematical scoring** produce the results.
- **Same Inputs + Same Dataset = Exact Same Output**, guaranteeing scientific reproducibility and student trust.

---

## 2. Nine-Step Deterministic Workflow

### Step 1: Input Validation
The engine receives and validates:
- `student_rank`: positive integer > 0.
- `exam_year`: integer (e.g. 2026).
- `category`: reservation category code.
- `annual_budget`: positive float in INR.
- `budget_scope`: `tuition_only` or `total_annual`.
- `preferred_branches`: list of disciplines.
- `willing_to_relocate`: boolean.

### Step 2: Category Matching
Match student's category against official categories:
- GM matches `["GM", "GMK", "GMR"]`.
- 2A matches `["2AG", "2AK", "2AR"]`.
- 2B matches `["2BG", "2BK", "2BR"]`.
- 3A matches `["3AG", "3AK", "3AR"]`.
- 3B matches `["3BG", "3BK", "3BR"]`.
- Category 1 matches `["1G", "1K", "1R"]`.
- SC matches `["S1G", "S1K", "S1R", "S2G", "S2K", "S2R", "S3G", "S3K", "S3R", "S4G", "S4K", "S4R"]`.
- ST matches `["STG", "STK", "STR"]`.
- Exact sub-quotas (e.g. `2AR`, `3AK`, `GMK`) match directly.
*Rule: General Merit (GM) cutoffs are never silently substituted for reserved categories.*

### Step 3: KCET Rank Threshold Comparison
In KCET, **a lower numerical rank represents higher academic merit**.
- Threshold condition:
  $$\text{Eligible if } \text{student\_rank} \le \text{historical\_closing\_rank}$$
- Competitive margin:
  If $\text{student\_rank} > \text{closing\_rank}$, but $\text{student\_rank} \le \text{closing\_rank} \times (1.0 + 0.15)$, it is labeled as a **Competitive option** (within 15% historical margin).
- If $\text{student\_rank} > \text{closing\_rank} \times 1.15$, the candidate is excluded.

### Step 4: Strict Financial Budget Enforcement
- If `budget_scope == 'tuition_only'`:
  $$\text{tuition\_fee} + \text{mandatory\_fees} \le \text{annual\_budget}$$
- If `budget_scope == 'total_annual'`:
  $$\text{tuition\_fee} + \text{mandatory\_fees} + \text{hostel\_fee} + \text{mess\_fee} + \text{other\_cost} \le \text{annual\_budget}$$
Options exceeding the budget are strictly filtered out.

### Step 5: Branch Discipline Filtering
Filters matching candidates according to preferred disciplines (e.g., Computer Science, Electronics, Mechanical, Civil, AI/ML). If no preference is specified, all disciplines are evaluated equally.

### Step 6: Geographic Preferences
- If `willing_to_relocate` is False: Colleges outside `preferred_districts` are excluded.
- If `willing_to_relocate` is True: Statewide colleges are eligible, with an extra preference score given to preferred districts.

### Step 7: Deterministic Quality Scoring
Each eligible candidate receives an objective composite score:
$$\text{Score} = \text{Selectivity}(50\%) + \text{Quality}(30\%) + \text{LocationBonus}(20\%)$$

1. **Selectivity Score (50 points max):**
   $$\text{Selectivity} = \max\left(0, 1 - \frac{\text{closing\_rank}}{300,000}\right) \times 50$$
2. **Quality Indicator Score (30 points max):**
   - NIRF Ranked: $\max(5, \frac{250 - \min(\text{NIRF}, 250)}{250} \times 30)$
   - Government / Autonomous University: 24 points
   - Autonomous VTU College: 22 points
   - Affiliated Engineering College: 15 points
3. **District Bonus (20 points max):**
   - Matches preferred district: 20 points
   - Other Karnataka district: 15 points (when willing to relocate)

### Step 8: Consistent Tie-Breaking
Candidates are sorted deterministically:
$$\text{Score DESC} \longrightarrow \text{College Code ASC} \longrightarrow \text{Branch Code ASC}$$

### Step 9: Top 5 Selection & Explainability
- Return top 5 unique `(college_id, branch_id)` combinations.
- If fewer than 5 match, return only those supported by data without fabricating extra cards.
- Include natural language explanation of why each college was selected.
