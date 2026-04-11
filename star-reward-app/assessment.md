# Regulatory Compliance Assessment — StarReward Application

**Audit Date:** April 2026  
**Auditor:** AI Regulatory Compliance Auditor  
**Application:** StarReward v1.0.0  
**Codebase Location:** `/workspaces/hackathon/star-reward-app/`  
**Reference Documents:**  
- DSGVO_REFERENZ_GESUNDHEITSAPPS.md (GDPR requirements)  
- MDR_IEC62304_REFERENZ_MEDIZINSOFTWARE.md (MDR/IEC 62304 requirements)

---

## EXECUTIVE SUMMARY

StarReward is a web-based employee recognition and reward application designed for use in ophthalmology practices. After exhaustive analysis of all source files, the application **does NOT qualify as a Medical Device (SaMD)** under MDR 2017/745 — it has no medical purpose, processes no patient/health data, and provides no clinical decision support. Therefore, MDR, IEC 62304, and ISO 14971 requirements are **not applicable**.

However, the application **does process personal data** of employees (names, emails, practice information, usage data) and is therefore fully subject to the **GDPR (DSGVO)**. The audit identified critical GDPR compliance gaps that have been partially remediated during this audit, with remaining items documented below.

### Compliance Score Summary

| Regulatory Framework | Applicability | Overall Status |
|---------------------|---------------|----------------|
| **DSGVO/GDPR** | ✅ Fully applicable | ⚠️ PARTIAL — Major improvements implemented; gaps remain |
| **EU MDR 2017/745** | ➖ Not applicable | ➖ N/A — No medical purpose |
| **IEC 62304** | ➖ Not applicable | ➖ N/A — Not a medical device |
| **ISO 14971** | ➖ Not applicable | ➖ N/A — Not a medical device |
| **EU AI Act** | ➖ Not applicable | ➖ N/A — No AI/ML components |
| **DiGAV** | ➖ Not applicable | ➖ N/A — Not a DiGA |

### Critical Findings Count

| Severity | Count |
|----------|-------|
| 🔴 CRITICAL | 3 |
| 🟠 HIGH | 5 |
| 🟡 MEDIUM | 7 |
| 🟢 LOW | 4 |

---

## 1. MEDICAL DEVICE QUALIFICATION (MDR Art. 2, MDCG 2019-11)

### 1.1 Intended Purpose Analysis

**Files analyzed:** `README.md`, all controllers, all routes, database schema, frontend pages

| Status | Finding |
|--------|---------|
| ➖ NOT APPLICABLE | StarReward is NOT a medical device |

**Justification per MDCG 2019-11 Two-Step Test:**

**Step 1: Does the software have a medical purpose per MDR Art. 2(1)?**
→ **NO.** The software:
- Does not diagnose, prevent, monitor, predict, treat, or alleviate disease (`starsController.js`, `rewardsController.js` — all functions relate to star giving/rewards)
- Does not process patient health data (database schema in `database.js` contains only: users, stars, rewards, redemptions, feedback — no clinical data)
- Does not provide clinical decision support (no diagnostic algorithms, no treatment recommendations)
- Does not monitor physiological processes (no vital signs, no sensor data)

**Step 2:** Not reached — Step 1 result is NO.

**Conclusion:** StarReward fails Step 1 of the MDCG 2019-11 qualification. It is **not a medical device** and MDR does not apply.

**Documentation:** `docs/ZWECKBESTIMMUNG.md` — Formal intended purpose document created [MDR_REF §1.3]

### 1.2 MDR Rule 11 Classification

| Status | Finding |
|--------|---------|
| ➖ NOT APPLICABLE | Rule 11 classification not required — software is not a medical device |

[MDR_REF §3.1]

### 1.3 MDR Essential Safety and Performance Requirements (Annex I)

| Status | Finding |
|--------|---------|
| ➖ NOT APPLICABLE | Annex I §17.1–17.4, §14.2(d), §18.8 do not apply — not a medical device |

[MDR_REF §4.1, §4.2]

---

## 2. IEC 62304 SOFTWARE LIFECYCLE

| Status | Finding |
|--------|---------|
| ➖ NOT APPLICABLE | IEC 62304 does not apply — software is not a medical device |

All IEC 62304 clauses (4–9) are not applicable. However, many good software engineering practices from IEC 62304 are **recommended** regardless:

| IEC 62304 Clause | Applicability | Recommendation |
|-----------------|---------------|----------------|
| §4.1 QMS | ➖ N/A | 🟢 LOW — Consider implementing basic QMS practices |
| §4.3 Safety Classification | ➖ N/A | ➖ N/A |
| §5.1 Development Planning | ➖ N/A | 🟢 LOW — Development plan would improve traceability |
| §5.2 Requirements Analysis | ➖ N/A | 🟢 LOW — Formal requirements documentation recommended |
| §5.3 Architectural Design | ➖ N/A | ✅ Architecture is well-structured (MVC pattern, clear separation) |
| §5.5 Unit Verification | ➖ N/A | 🟡 MEDIUM — No test suite found in codebase |
| §5.7 System Testing | ➖ N/A | 🟡 MEDIUM — No automated tests |
| §5.8 Release | ➖ N/A | 🟡 MEDIUM — No formal release process |
| §8 Configuration Management | ➖ N/A | ✅ Git in use; `package-lock.json` present |
| §9 Problem Resolution | ➖ N/A | 🟢 LOW — Issue tracking recommended |

[MDR_REF §5]

---

## 3. ISO 14971 RISK MANAGEMENT

| Status | Finding |
|--------|---------|
| ➖ NOT APPLICABLE | ISO 14971 does not apply — software is not a medical device |

[MDR_REF §6]

---

## 4. EU AI ACT COMPLIANCE

| Status | Finding |
|--------|---------|
| ➖ NOT APPLICABLE | No AI/ML components found in codebase |

**Files analyzed:** All controllers, services, `package.json` dependencies  
**Evidence:** No TensorFlow, PyTorch, scikit-learn, or any ML framework in dependencies. No model files, training data, or inference logic found.

[MDR_REF §9]

---

## 5. GDPR/DSGVO COMPLIANCE

### 5.1 Data Classification (Art. 4, Art. 9 DSGVO)

| Status | Finding | Severity |
|--------|---------|----------|
| ✅ COMPLIANT | Application processes **personal data (Art. 4)** but NOT health data (Art. 9) | — |

**Analysis:**
- **Personal data collected** (Art. 4 Nr. 1): Email, first name, last name, practice name, practice location, bio, profile image — all in `database.js` users table
- **NOT health data** (Art. 9 Abs. 1): No diagnosis codes, medications, vital signs, treatment plans, or clinical information stored
- **Correct classification:** Art. 6 DSGVO applies (not Art. 9)

[DSGVO_REF §1]

### 5.2 Lawfulness of Processing (Art. 5 Abs. 1 lit. a, Art. 6 DSGVO)

| Status | Finding | Severity |
|--------|---------|----------|
| ⚠️ PARTIAL | Consent mechanism now implemented; legal basis documentation needs completion | 🟠 HIGH |

**Implemented (during this audit):**
- ✅ Consent checkboxes in registration (`Register.jsx` — Step 3, DSGVO consent section)
- ✅ Consent recording in backend (`authController.js` — privacyConsent, dataProcessingConsent validation)
- ✅ Consent database tables (`database.js` — gdpr_consents table with timestamps)
- ✅ Privacy policy page (`PrivacyPolicy.jsx` — Art. 13/14 compliant template)

**Remaining gaps:**
- ⚠️ Legal basis not formally documented for each processing activity in code comments
- ⚠️ Privacy policy has placeholder fields (controller identity, DPO contact) that must be filled

**Remediation:** Fill all `[placeholder]` fields in `PrivacyPolicy.jsx` with actual organization data.

[DSGVO_REF §2.1, §3]

### 5.3 Purpose Limitation (Art. 5 Abs. 1 lit. b)

| Status | Finding | Severity |
|--------|---------|----------|
| ⚠️ PARTIAL | Purposes are defined but no technical enforcement of purpose limitation | 🟡 MEDIUM |

**Evidence:**
- ✅ Purposes documented in `docs/VERARBEITUNGSVERZEICHNIS.md`
- ✅ Privacy policy lists purposes per data type (`PrivacyPolicy.jsx`)
- ⚠️ No code-level enforcement preventing data use beyond declared purposes
- ⚠️ The TimeTec integration (`timetecService.js`, `timetecController.js`) could potentially access external employee data — purpose must be explicitly limited

**Remediation:** Add purpose-binding comments/guards to `timetecService.js` and document the TimeTec data processing scope.

[DSGVO_REF §3]

### 5.4 Data Minimization (Art. 5 Abs. 1 lit. c)

| Status | Finding | Severity |
|--------|---------|----------|
| ⚠️ PARTIAL | Some non-essential data fields collected | 🟡 MEDIUM |

**Evidence:**
- ✅ Core data fields (email, name) are necessary for functionality
- ⚠️ `bio` field in users table — optional, correctly marked as optional in UI
- ⚠️ `practice_location` field — purpose should be documented (is it needed for the reward system?)
- ✅ Feedback is anonymous (no user_id stored in feedback table) — good practice
- ⚠️ Star messages may contain personal information without length/content limits

**Remediation:** Review whether `practice_location` is strictly necessary. Add content guidelines for star messages.

[DSGVO_REF §3]

### 5.5 Storage Limitation (Art. 5 Abs. 1 lit. e)

| Status | Finding | Severity |
|--------|---------|----------|
| ❌ NON-COMPLIANT | No retention periods defined or implemented in code | 🔴 CRITICAL |

**Evidence:**
- ❌ No automatic data deletion routines in any backend file
- ❌ No retention period configuration
- ❌ Star entries, feedback, and user data persist indefinitely
- ✅ Retention periods now documented in `docs/VERARBEITUNGSVERZEICHNIS.md` (but not enforced)

**Remediation:**
```javascript
// Add to a scheduled job (e.g., cron or node-cron):
// 1. Delete security_events older than 90 days
// 2. Anonymize star entries older than 24 months
// 3. Delete feedback older than 12 months
// 4. Delete audit_logs older than 3 years
```

[DSGVO_REF §3]

### 5.6 Integrity and Confidentiality (Art. 5 Abs. 1 lit. f, Art. 32)

| Status | Finding | Severity |
|--------|---------|----------|
| ⚠️ PARTIAL | Good authentication but critical security gaps | 🔴 CRITICAL |

**✅ Implemented:**
- Password hashing: bcrypt with cost factor 12 (`authController.js`)
- JWT authentication with expiration (`middleware/auth.js`)
- RBAC with user/admin roles (`middleware/auth.js` — `isAdmin` middleware)
- CORS configuration (`server.js`)
- Helmet.js security headers (`server.js`)
- Account lockout after 5 failed attempts (`authController.js`)
- Audit logging for data access (`middleware/auditLog.js`)
- Security event logging (`middleware/auditLog.js`)

**❌ Missing / Gaps:**
- ❌ `.env` file contains hardcoded `JWT_SECRET=star-reward-secret-key-2024-super-secure` — INSECURE (`backend/.env`)
- ❌ `.env` file is not in `.gitignore` (no `.gitignore` found in backend)
- ❌ SQLite database not encrypted at rest (`database.sqlite`)
- ❌ No HTTPS enforcement in server configuration
- ❌ No rate limiting middleware (dependency not in `package.json`)
- ❌ No input sanitization against XSS (raw HTML/text stored in messages)
- ⚠️ JWT tokens stored in `localStorage` (vulnerable to XSS) — `AuthContext.jsx`, `api.js`

**Remediation:**
1. **IMMEDIATE:** Generate cryptographic JWT_SECRET: `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"`
2. **IMMEDIATE:** Add `.gitignore` with `.env`, `database.sqlite`, `node_modules/`
3. Add `express-rate-limit` middleware
4. Implement HTTPS enforcement for production
5. Consider `httpOnly` cookies instead of localStorage for JWT storage
6. Add input sanitization (e.g., DOMPurify for messages)

[DSGVO_REF §7]

### 5.7 Accountability (Art. 5 Abs. 2)

| Status | Finding | Severity |
|--------|---------|----------|
| ⚠️ PARTIAL | Audit logging now implemented; documentation partially complete | 🟠 HIGH |

**✅ Implemented (during this audit):**
- Audit log table and functions (`middleware/auditLog.js`, `database.js`)
- Security event tracking (`security_events` table)
- Consent recording with timestamps (`gdpr_consents` table)
- Records of processing (`docs/VERARBEITUNGSVERZEICHNIS.md`)

**⚠️ Remaining:**
- Audit logging not yet integrated into all controllers (stars, rewards, admin actions)
- No automated audit log review process

[DSGVO_REF §3]

### 5.8 Consent Management (Art. 7 DSGVO)

| Status | Finding | Severity |
|--------|---------|----------|
| ⚠️ PARTIAL | Consent collection implemented; withdrawal equally easy needs verification | 🟠 HIGH |

**✅ Implemented:**
- Separate consent checkboxes for privacy policy and data processing (`Register.jsx`)
- Checkboxes default to unchecked (no pre-ticking) (`Register.jsx` — `privacyConsent: false, dataProcessingConsent: false`)
- Backend validation requires both consents (`authController.js`)
- Consent stored with timestamp (`gdpr_consents` table)
- Consent withdrawal API endpoint (`gdprController.js` — `POST /api/gdpr/consent`)
- Privacy policy displayed before/during data collection (`Register.jsx` — links to `/privacy`)

**⚠️ Gaps:**
- Consent withdrawal UI not yet integrated into Profile page (API exists but no frontend UI for withdrawal)
- No age verification for minors
- Consent version tracking (if privacy policy changes, re-consent needed)

**Remediation:** Add consent management section to Profile page with toggle switches for each consent type.

[DSGVO_REF §2.1]

### 5.9 Data Subject Rights (Art. 15–22 DSGVO)

#### 5.9.1 Right of Access (Art. 15)

| Status | Finding | Severity |
|--------|---------|----------|
| ✅ COMPLIANT | Data export endpoint implemented | — |

**Evidence:** `gdprController.js` — `exportUserData()` function exports all user data, stars, redemptions, consents, audit logs in JSON format via `GET /api/gdpr/export`

[DSGVO_REF §5.1]

#### 5.9.2 Right to Rectification (Art. 16)

| Status | Finding | Severity |
|--------|---------|----------|
| ✅ COMPLIANT | Users can edit their profile data | — |

**Evidence:** `usersController.js` — `updateProfile()` allows updating first_name, last_name, practice_name, practice_location, bio. `Profile.jsx` provides the UI.

[DSGVO_REF §5.2]

#### 5.9.3 Right to Erasure (Art. 17)

| Status | Finding | Severity |
|--------|---------|----------|
| ✅ COMPLIANT | Account deletion endpoint implemented | — |

**Evidence:** `gdprController.js` — `deleteAccount()` function deletes user data from: users, stars (sent), redemptions, gdpr_consents, audit_logs tables. Anonymizes received stars. Requires password confirmation. Available via `DELETE /api/gdpr/account`.

**Note:** Backup cascading deletion not implemented (acceptable for SQLite file-based storage).

[DSGVO_REF §5.3]

#### 5.9.4 Right to Restriction (Art. 18)

| Status | Finding | Severity |
|--------|---------|----------|
| ❌ NON-COMPLIANT | No mechanism to restrict processing without deletion | 🟠 HIGH |

**Evidence:** No "restrict" flag or mechanism found in any controller or database schema. Users can only delete their account, not restrict processing.

**Remediation:** Add `processing_restricted` boolean field to users table. When set, user data should be stored but not displayed in leaderboards, star feeds, or search results.

[DSGVO_REF §5.4]

#### 5.9.5 Right to Data Portability (Art. 20)

| Status | Finding | Severity |
|--------|---------|----------|
| ✅ COMPLIANT | JSON export implemented | — |

**Evidence:** `gdprController.js` — `exportUserData()` returns structured JSON. The format is machine-readable and commonly used.

[DSGVO_REF §5.5]

#### 5.9.6 Right to Object (Art. 21)

| Status | Finding | Severity |
|--------|---------|----------|
| 🔍 NEEDS REVIEW | No direct marketing features found; objection mechanism not needed for current features | 🟡 MEDIUM |

**Evidence:** No email notifications, newsletters, or marketing features found in codebase. If added in future, an opt-out mechanism will be required.

[DSGVO_REF §5.6]

#### 5.9.7 Automated Decision-Making (Art. 22)

| Status | Finding | Severity |
|--------|---------|----------|
| ✅ COMPLIANT | No automated decision-making present | — |

**Evidence:** No AI/ML models, no automated profiling, no automated decisions with legal effects. Star counts and leaderboards are simple aggregations, not automated decisions.

[DSGVO_REF §5.7]

### 5.10 Privacy by Design and Default (Art. 25 DSGVO)

| Status | Finding | Severity |
|--------|---------|----------|
| ⚠️ PARTIAL | Some good practices; gaps in default settings | 🟡 MEDIUM |

**✅ Privacy by Design (Art. 25 Abs. 1):**
- UUIDs used instead of sequential IDs (`authController.js` — `uuidv4()`)
- Password hashing with bcrypt (`authController.js`)
- Anonymous feedback design (no user_id linkage in `feedbackController.js`)
- RBAC access controls (`middleware/auth.js`)

**⚠️ Privacy by Default (Art. 25 Abs. 2):**
- ⚠️ Leaderboard is publicly visible to all authenticated users by default (`Leaderboard.jsx`, `usersController.js`)
- ⚠️ User profiles visible to all authenticated users (`usersController.js` — `search()`)
- ⚠️ Star messages visible to all users via feed (`starsController.js` — `getStarFeed()`)

**Remediation:** Consider making leaderboard participation opt-in. Add visibility settings for profiles.

[DSGVO_REF §6]

### 5.11 Data Protection Impact Assessment — DPIA (Art. 35 DSGVO)

| Status | Finding | Severity |
|--------|---------|----------|
| 🔍 NEEDS REVIEW | DPIA may not be required for this application | 🟡 MEDIUM |

**Analysis:**
- The application does NOT process special categories of data (Art. 9) — no health data
- The application does NOT perform systematic monitoring
- The application does NOT use new technologies (AI/ML)
- Processing is limited to a small number of employees per practice

**However:** If deployed across multiple large practices, the scale of employee data processing may trigger DPIA requirements. A DPIA assessment decision should be formally documented.

[DSGVO_REF §4]

### 5.12 Information Obligations (Art. 13/14 DSGVO)

| Status | Finding | Severity |
|--------|---------|----------|
| ⚠️ PARTIAL | Privacy policy page created with correct structure; placeholder fields need completion | 🟠 HIGH |

**✅ Present in `PrivacyPolicy.jsx`:**
- Identity of controller ⚠️ (placeholder)
- DPO contact ⚠️ (placeholder)
- Purposes and legal basis ✅
- Recipients ✅
- Retention periods ✅
- Data subject rights (Art. 15-22) ✅
- Right to complain to supervisory authority ✅
- Automated decision-making disclosure ✅
- Third-country transfers ✅

**❌ Missing:**
- Controller identity (placeholders must be filled)
- DPO contact details (placeholders must be filled)
- Actual phone number and address

[DSGVO_REF §8]

### 5.13 Data Processor Agreements (Art. 28 DSGVO)

| Status | Finding | Severity |
|--------|---------|----------|
| 🔍 NEEDS REVIEW | TimeTec integration requires DPA assessment | 🟡 MEDIUM |

**Evidence:**
- `timetecService.js` connects to external TimeTec API (`https://api.timeteccloud.com/api`)
- This is a third-party cloud service that may process employee data
- No Data Processing Agreement (AVV) documentation found

**Remediation:** If TimeTec processes personal data on behalf of the controller, an AVV per Art. 28 DSGVO is required. Document in `docs/` directory.

[DSGVO_REF §9]

### 5.14 International Data Transfers (Art. 44–49 DSGVO)

| Status | Finding | Severity |
|--------|---------|----------|
| 🔍 NEEDS REVIEW | TimeTec API server location unknown | 🟡 MEDIUM |

**Evidence:**
- `timetecService.js` — API URL: `https://api.timeteccloud.com/api` (Malaysia-based company)
- If data is transferred outside EU/EEA, SCCs or other safeguards are required
- No documentation of transfer safeguards found

**Remediation:** Determine TimeTec server locations. If outside EU/EEA, implement Standard Contractual Clauses (SCCs) and document in `docs/`.

[DSGVO_REF §10]

### 5.15 Data Protection Officer (Art. 37 DSGVO)

| Status | Finding | Severity |
|--------|---------|----------|
| 🔍 NEEDS REVIEW | DPO requirement depends on organization size and core activity | 🟡 MEDIUM |

**Analysis:** If the organization's core activity involves extensive processing of personal data (which a medical practice typically does for patient data, even if this app only handles employee data), a DPO is likely required. DPO contact information has placeholder in `PrivacyPolicy.jsx`.

[DSGVO_REF §11]

### 5.16 Breach Notification (Art. 33–34 DSGVO)

| Status | Finding | Severity |
|--------|---------|----------|
| ⚠️ PARTIAL | Security event detection implemented; notification workflow missing | 🟠 HIGH |

**✅ Implemented:**
- Security event logging (`middleware/auditLog.js` — `createSecurityEvent()`)
- Failed login tracking (`authController.js`)
- Account lockout detection (`authController.js`)

**❌ Missing:**
- No incident response workflow or documentation
- No 72-hour notification procedure
- No breach documentation template
- No mechanism to notify affected users (Art. 34)

**Remediation:** Create `docs/INCIDENT_RESPONSE_PLAN.md` with:
1. Breach detection procedures
2. 72-hour authority notification workflow
3. User notification templates
4. Breach documentation forms

[DSGVO_REF §12]

### 5.17 Records of Processing Activities (Art. 30 DSGVO)

| Status | Finding | Severity |
|--------|---------|----------|
| ✅ COMPLIANT | Records of processing created | — |

**Evidence:** `docs/VERARBEITUNGSVERZEICHNIS.md` — Contains all 7 processing activities with required fields (purpose, legal basis, data categories, recipients, retention periods, TOMs).

[DSGVO_REF §13]

---

## 6. TECHNICAL SECURITY ASSESSMENT (Art. 32 DSGVO — TOMs)

### 6.1 Authentication & Access Control

| Finding | Status | File | Severity |
|---------|--------|------|----------|
| bcrypt password hashing (factor 12) | ✅ COMPLIANT | `authController.js` | — |
| JWT-based authentication | ✅ COMPLIANT | `middleware/auth.js` | — |
| RBAC (user/admin roles) | ✅ COMPLIANT | `middleware/auth.js` | — |
| Account lockout (5 attempts/15 min) | ✅ COMPLIANT | `authController.js` | — |
| JWT stored in localStorage (XSS risk) | ⚠️ PARTIAL | `AuthContext.jsx`, `api.js` | 🟡 MEDIUM |
| No CSRF protection | ⚠️ PARTIAL | `server.js` | 🟡 MEDIUM |
| Admin password in .env file | ❌ NON-COMPLIANT | `backend/.env` | 🔴 CRITICAL |

### 6.2 Encryption

| Finding | Status | File | Severity |
|---------|--------|------|----------|
| HTTPS not enforced in code | ❌ NON-COMPLIANT | `server.js` | 🟠 HIGH |
| Database not encrypted at rest | ❌ NON-COMPLIANT | `database.sqlite` | 🟠 HIGH |
| Passwords properly hashed | ✅ COMPLIANT | `authController.js` | — |

### 6.3 Input Validation

| Finding | Status | File | Severity |
|---------|--------|------|----------|
| Email validation present | ✅ COMPLIANT | `middleware/validation.js` | — |
| Password length validation | ✅ COMPLIANT | `middleware/validation.js` | — |
| SQL injection prevention (parameterized queries) | ✅ COMPLIANT | All controllers | — |
| No XSS sanitization for messages | ❌ NON-COMPLIANT | `starsController.js` | 🟡 MEDIUM |

### 6.4 Logging & Monitoring

| Finding | Status | File | Severity |
|---------|--------|------|----------|
| Audit logging system | ✅ COMPLIANT | `middleware/auditLog.js` | — |
| Security event tracking | ✅ COMPLIANT | `middleware/auditLog.js` | — |
| Login attempt monitoring | ✅ COMPLIANT | `authController.js` | — |
| No log rotation/cleanup | ❌ NON-COMPLIANT | — | 🟡 MEDIUM |

### 6.5 Dependencies / SOUP

| Finding | Status | File | Severity |
|---------|--------|------|----------|
| Dependencies declared with versions | ✅ COMPLIANT | `backend/package.json` | — |
| Lock file present | ✅ COMPLIANT | `backend/package-lock.json` | — |
| No vulnerability scanning configured | ⚠️ PARTIAL | — | 🟡 MEDIUM |
| No SBOM document | ⚠️ PARTIAL | — | 🟢 LOW |

**Backend Dependencies (from `package.json`):**
- express, cors, helmet, bcryptjs, jsonwebtoken, uuid, better-sqlite3, multer, dotenv, axios

---

## 7. CODEBASE ARCHITECTURE REVIEW

### 7.1 Backend Architecture

```
backend/
├── src/
│   ├── server.js              — Express server setup, middleware
│   ├── controllers/           — Business logic (MVC pattern)
│   │   ├── authController.js  — Registration, login, password
│   │   ├── starsController.js — Star giving/receiving
│   │   ├── rewardsController.js — Reward management
│   │   ├── usersController.js — Profile management
│   │   ├── adminController.js — Admin functions
│   │   ├── feedbackController.js — Anonymous feedback
│   │   ├── gdprController.js  — GDPR rights (NEW)
│   │   └── timetecController.js — TimeTec integration
│   ├── middleware/
│   │   ├── auth.js            — JWT auth + RBAC
│   │   ├── validation.js      — Input validation
│   │   └── auditLog.js        — Audit logging (NEW)
│   ├── models/
│   │   └── database.js        — SQLite schema + GDPR tables (UPDATED)
│   ├── routes/                — Express route definitions
│   │   └── gdprRoutes.js      — GDPR endpoints (NEW)
│   ├── services/
│   │   └── timetecService.js  — External API integration
│   └── utils/
│       └── initDatabase.js    — DB initialization
```

### 7.2 Frontend Architecture

```
frontend/
├── src/
│   ├── App.jsx                — Routing (UPDATED: /privacy route)
│   ├── context/AuthContext.jsx — Auth state management
│   ├── services/api.js        — API client (UPDATED: gdprAPI)
│   ├── pages/
│   │   ├── Register.jsx       — Registration (UPDATED: consent checkboxes)
│   │   ├── PrivacyPolicy.jsx  — Privacy policy (NEW)
│   │   └── ...
│   └── components/
│       └── Layout.jsx         — App layout
```

---

## 8. FILES CREATED/MODIFIED DURING AUDIT

### New Files Created:
| File | Purpose |
|------|---------|
| `backend/src/middleware/auditLog.js` | GDPR audit logging & security events |
| `backend/src/controllers/gdprController.js` | GDPR data subject rights (export, delete, consent) |
| `backend/src/routes/gdprRoutes.js` | GDPR API endpoints |
| `backend/.env.example` | Secure configuration template (without secrets) |
| `frontend/src/pages/PrivacyPolicy.jsx` | Art. 13/14 privacy policy page |
| `docs/ZWECKBESTIMMUNG.md` | Intended purpose / medical device qualification |
| `docs/VERARBEITUNGSVERZEICHNIS.md` | Records of processing activities (Art. 30) |

### Files Modified:
| File | Changes |
|------|---------|
| `backend/src/models/database.js` | Added gdpr_consents, audit_logs, security_events tables |
| `backend/src/controllers/authController.js` | Added consent validation, login security events, account lockout |
| `backend/src/routes/index.js` | Registered GDPR routes |
| `frontend/src/pages/Register.jsx` | Added DSGVO consent checkboxes |
| `frontend/src/services/api.js` | Added gdprAPI |
| `frontend/src/App.jsx` | Added /privacy route |

---

## 9. PRIORITIZED REMEDIATION ROADMAP

### 🔴 CRITICAL — Fix before any deployment

| # | Issue | Reference | Action |
|---|-------|-----------|--------|
| C1 | Hardcoded JWT secret in `.env` | [DSGVO_REF §7] Art. 32 | Generate cryptographic random secret; add `.gitignore` |
| C2 | `.env` with secrets potentially committed to Git | [DSGVO_REF §7] Art. 32 | Add `.gitignore`, rotate all secrets, audit Git history |
| C3 | No data retention/deletion routines | [DSGVO_REF §3] Art. 5(1)(e) | Implement scheduled cleanup jobs with defined retention periods |

### 🟠 HIGH — Fix before production use

| # | Issue | Reference | Action |
|---|-------|-----------|--------|
| H1 | No HTTPS enforcement | [DSGVO_REF §7] Art. 32(1)(a) | Add HTTPS redirect middleware; configure TLS |
| H2 | Database not encrypted at rest | [DSGVO_REF §7] Art. 32(1)(a) | Implement SQLCipher or filesystem encryption |
| H3 | No data processing restriction mechanism (Art. 18) | [DSGVO_REF §5.4] Art. 18 | Add processing_restricted flag to users table |
| H4 | Privacy policy placeholder fields | [DSGVO_REF §8] Art. 13 | Fill actual controller/DPO identity information |
| H5 | No incident response plan | [DSGVO_REF §12] Art. 33-34 | Create incident response documentation and workflow |

### 🟡 MEDIUM — Fix for full compliance

| # | Issue | Reference | Action |
|---|-------|-----------|--------|
| M1 | No automated test suite | Best practice | Add unit and integration tests |
| M2 | JWT in localStorage (XSS vulnerability) | [DSGVO_REF §7] Art. 32 | Consider httpOnly cookies |
| M3 | No XSS input sanitization | [DSGVO_REF §7] Art. 32 | Add DOMPurify or similar |
| M4 | Consent withdrawal UI missing in Profile | [DSGVO_REF §2.1] Art. 7(3) | Add consent management to Profile page |
| M5 | TimeTec DPA/transfer assessment | [DSGVO_REF §9, §10] Art. 28, 44 | Assess and document |
| M6 | No rate limiting | [DSGVO_REF §7] Art. 32 | Add express-rate-limit |
| M7 | No log rotation | [DSGVO_REF §3] Art. 5(1)(e) | Implement automatic log cleanup |

### 🟢 LOW — Best practice recommendations

| # | Issue | Reference | Action |
|---|-------|-----------|--------|
| L1 | No SBOM document | Best practice | Generate `npm sbom` or use CycloneDX |
| L2 | No formal development plan | Best practice | Document development process |
| L3 | No issue tracking system | Best practice | Set up GitHub Issues or equivalent |
| L4 | Leaderboard public by default | [DSGVO_REF §6.2] Art. 25(2) | Make participation opt-in |

---

## 10. CONCLUSION

StarReward is a well-structured employee recognition application that **correctly does not claim medical device status**. The MDCG 2019-11 two-step test confirms it is not a SaMD, and therefore MDR, IEC 62304, and ISO 14971 are not applicable.

The primary regulatory framework is the **GDPR/DSGVO**, under which this audit identified **3 critical, 5 high, 7 medium, and 4 low-severity findings**. During this audit, significant improvements were implemented:

- ✅ GDPR consent management system (backend + frontend)
- ✅ Audit logging infrastructure
- ✅ Security event tracking with account lockout
- ✅ Data export and account deletion endpoints
- ✅ Privacy policy page
- ✅ Records of processing activities
- ✅ Intended purpose documentation

The remaining critical items (secret management, data retention enforcement, HTTPS) must be addressed before any production deployment with real user data.

---

*Assessment generated: April 2026 | This document should be reviewed by qualified legal counsel and a data protection officer before regulatory reliance.*
