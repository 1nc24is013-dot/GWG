# Grow With Gyan: Data Dictionary

## 1. Relational Entities & Data Schema

### `users`
| Column | Type | Nullable | Description |
|---|---|---|---|
| `id` | Integer | No | Primary Key |
| `full_name` | String(200) | No | Student or administrator name |
| `email` | String(200) | No | Unique email address |
| `password_hash` | String(300) | No | Bcrypt / PBKDF2 hashed password |
| `phone` | String(30) | Yes | Optional contact phone number |
| `role` | String(30) | No | Role: `student` or `admin` |
| `preferred_language` | String(10) | No | `en` (English) or `kn` (Kannada) |
| `created_at` | DateTime | No | Account creation timestamp (UTC) |

### `student_profiles`
| Column | Type | Nullable | Description |
|---|---|---|---|
| `id` | Integer | No | Primary Key |
| `user_id` | Integer | No | Foreign Key -> `users.id` |
| `puc_completion_year` | Integer | Yes | Year of completing PUC / 12th standard |
| `kcet_rank` | Integer | Yes | Student's official KCET engineering rank |
| `kcet_exam_year` | Integer | No | Examination year (e.g., 2026) |
| `category_code` | String(20) | No | Reservation category code (GM, 2A, 3A, SC, etc.) |
| `annual_budget` | Float | No | Annual financial budget in Indian rupees (INR) |
| `budget_scope` | String(50) | No | `tuition_only` or `total_annual` |
| `preferred_districts_raw`| Text | No | JSON array of preferred Karnataka districts |
| `willing_to_relocate` | Boolean | No | True if willing to study anywhere in Karnataka |
| `preferred_branches_raw` | Text | No | JSON array of preferred engineering branches |

### `categories`
| Column | Type | Nullable | Description |
|---|---|---|---|
| `id` | Integer | No | Primary Key |
| `category_code` | String(20) | No | Official KEA code (e.g. GM, 1G, 2AG, 3AG, S1G, STG) |
| `category_name` | String(100) | No | Full descriptive name |
| `description` | String(300) | Yes | Explanatory description |
| `applicable_exam_year` | Integer | No | Examination year of applicability |
| `source_reference` | String(200) | No | Official Government/KEA reservation order |

### `colleges`
| Column | Type | Nullable | Description |
|---|---|---|---|
| `id` | Integer | No | Primary Key |
| `college_code` | String(20) | No | Unique KEA college code (e.g. E001, E005, E091) |
| `official_name` | String(300) | No | Registered institutional title |
| `comedk_code` | String(50) | Yes | COMEDK institution code if affiliated |
| `district` | String(100) | No | Karnataka district (e.g., Bengaluru Urban, Mysuru, Dharwad) |
| `college_type` | String(100) | No | Government, Private Autonomous, Affiliated, etc. |
| `affiliation` | String(100) | No | University affiliation (e.g., VTU, Autonomous) |
| `nirf_rank` | Integer | Yes | National Institutional Ranking Framework position |
| `verification_status` | String(30) | No | `VERIFIED`, `UNVERIFIED`, `DEMO` |

### `branches`
| Column | Type | Nullable | Description |
|---|---|---|---|
| `id` | Integer | No | Primary Key |
| `branch_code` | String(20) | No | Standard branch abbreviation (CS, IS, EC, EE, ME, CV, AI) |
| `official_branch_name` | String(200) | No | Exact title from source records |
| `normalized_branch_name`| String(200) | No | Cleaned standard discipline name for matching |

### `kcet_cutoffs`
| Column | Type | Nullable | Description |
|---|---|---|---|
| `id` | Integer | No | Primary Key |
| `college_id` | Integer | No | Foreign Key -> `colleges.id` |
| `branch_id` | Integer | No | Foreign Key -> `branches.id` |
| `category_code` | String(20) | No | Applicable reservation category |
| `closing_rank` | Float | No | Historical closing rank threshold |
| `counselling_round`| String(20) | No | Counselling round (Round 1, Round 2) |
| `seat_type` | String(50) | No | Seat quota (Rest of Karnataka, Hyderabad-Karnataka) |
| `source_name` | String(200) | No | Verified document / archive source provenance |

### `college_fees`
| Column | Type | Nullable | Description |
|---|---|---|---|
| `id` | Integer | No | Primary Key |
| `college_id` | Integer | No | Foreign Key -> `colleges.id` |
| `branch_id` | Integer | Yes | Foreign Key -> `branches.id` |
| `tuition_fee` | Float | No | Annual government quota tuition in INR |
| `mandatory_annual_fees`| Float | No | Lab, library, and university registration fees |
| `hostel_fee` | Float | No | Estimated hostel room rent in INR |
| `mess_fee` | Float | No | Estimated annual food and mess charges in INR |
| `private_fee` | Float | Yes | Reference fee under COMEDK / Management route |
| `snq_fee` | Float | Yes | Reference Supernumerary Quota fee (e.g. ₹4,500) |
