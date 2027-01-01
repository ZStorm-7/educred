# EduCred Feature Enhancement Spec: Real-World Admissions, Cost & Residency Intelligence

## 1. Context & Objective
EduCred currently optimizes AP/Dual Enrollment course selections, compares loan scenarios across up to 58 colleges, and evaluates workload. Based on real-world family and counselor feedback from college admissions workshops, we are adding **Total Cost of Admissions Reality Checks**, **Residency/Visa Tuition Rules**, **Major Competitiveness Strategy**, and **Smart GPA/Workload Guardrails** so families make financially and academically sustainable decisions.

---

## 2. New Features to Implement

### Feature A: Hidden Application & Transcript Cost Calculator (Costs Page)
Extend the existing College Cost & Loan Comparison view to include upfront, non-refundable application and administrative costs:
- **Application Fee Estimator:** Auto-calculate total non-refundable fees based on the selected college list:
  - UC campuses: ~$80–$85 per campus (single UC application portal).
  - Public/Private universities: Configurable $75–$100+ per school (warn users when 10+ schools exceed ~$1,000 in non-refundable fees).
- **Official Score & Transcript Sending Fees:**
  - Automatically add estimated College Board official AP/SAT score report fees per college.
  - If the student selects **Dual Enrollment (DE)** courses, add a line item for official Community College transcript delivery ($10–$30 per college) with a clear note: *"Colleges reject self-uploaded PDFs; official transcripts must be sent directly from the community college and College Board."*
- **Out-of-State Travel & Logistics Buffer:** Add an optional toggle for Out-of-State colleges that adds an estimated annual round-trip flight/travel allowance on top of tuition and room/board.

### Feature B: Residency, Visa Status & Aid Eligibility Advisor (Profile & Costs)
Add an optional **"Residency & Aid Profile"** selector in the student setup (no PII required):
- Options: `In-State Resident (US Citizen/PR)`, `Out-of-State Resident`, `H-4 Dependent Visa`, `International/F-1 Student`. Keep this optional profile in the browser only; exclude it from shared links.
- **Actionable Guidance Rules:**
  - For an H-4 student, estimate **In-State Tuition** only for colleges in the selected home state, and explain that eligibility depends on state and campus rules. Examples include a parent's established domicile (often 12+ months of residence and state tax filings) or attending at least two years of high school in that state. Do not imply this is universally available; students must confirm with the college. F-1 students remain out-of-state/international.
  - Display a **"Billing Verification Alert"** on the Summary/Costs page: *"Universities sometimes default H-4 residents to out-of-state or international tuition on initial offers. Contact the registrar or domicile office with parent state tax returns and proof of state domicile to request in-state reclassification."*
  - For H-4, F-1, and other temporary non-immigrant statuses, configure GradBuddy to exclude federal loans. Explain that federal grants, federal work-study, and Direct Loans are unavailable, while university merit scholarships, institutional grants (often via CSS Profile), family financing, payment plans, and private loans may remain options.
  - Explain that merit scholarships and out-of-state tuition waivers or adjustments can depend on GPA, test scores, and college policies. Families can share competing financial-aid offers from peer colleges with admissions or financial-aid offices and ask whether the college can match an offer or reconsider its out-of-state rate.
  - Warn that athletic scholarships may have multi-year or renewal terms and participation/eligibility conditions; stopping participation or losing eligibility may lead to a reduced or revoked award. Advise families to review the specific offer terms with the athletics office.
  - Alongside private loans and cosigner requirements, mention parent savings and payment plans, and that some families consider employer loans or benefits or a 401(k) loan. Encourage checking plan terms and repayment, tax, and retirement consequences.
  - Explain the H-4 age-21 transition: dependent status ends at 21; families should ask whether transitioning to F-1 changes tuition classification or institutional aid.

### Feature C: College Tiering & Major Strategy Tagging
Allow students to tag each selected college as **Reach**, **Target**, or **Safety**:
- **Impacted Major Warning:** When a user pairs a **Reach** school (e.g., UC Berkeley, UCLA, UIUC, Georgia Tech) with a high-demand major (e.g., Computer Science, Business Administration), surface a strategic tip:
  - *"High-demand major at a Reach school: Consider whether an adjacent, less-impacted major (e.g., Managerial Economics, Data/Applied Math, Interdisciplinary Studies) improves admission odds, while keeping your primary major at Target/Safety schools."*
- **Class Size & Environment Note:** Display general campus context (e.g., large public flagships often have 500–1,000 student intro lectures unless bypassed via AP/DE credits—highlighting how earned AP credits let students skip giant weed-out intro lectures).

### Feature D: GPA Protection & Transfer Student Support (Planner Guardrails)
Enhance the existing workload indicator and course recommender:
- **"Protect Your GPA" Smart Rigor Check:** When a student overloads on high-difficulty APs outside their core interest area, display a guardrail: *"Taking an AP/Honors class aligned with your strengths and earning an A protects your GPA and well-being better than taking extra APs under peer pressure and earning Bs/Cs."*
- **International / Mid-High-School Transfer Toggle:** Add a checkbox for students transferring into a U.S. high school in 10th or 11th grade, providing a checklist note on submitting prior transcripts to a credential evaluation service so 9th-grade credits transfer cleanly without hurting GPA.

---

## 3. UI & Design Constraints
- Maintain the existing **sage green botanical theme** and **GSAP scroll animations**.
- Ensure all new cards, alerts, and cost breakdowns render cleanly on mobile viewports and fit within the **1-page `@media print` Counselor Summary**.
- Ensure full **Spanish (`es`) localization** parity for every new string, tooltip, and cost line item.
