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
- Options: `In-State Resident (US Citizen/PR)`, `Out-of-State Resident`, `Dependent Visa / Non-Citizen (e.g., H4) with 18+ Months State Residency`, `International Student`.
- **Actionable Guidance Rules:**
  - If `Dependent Visa / Non-Citizen (18+ Months State Residency)` is selected:
    1. Apply **In-State Tuition** rates in the cost calculator.
    2. Display a **"Billing Verification Alert"** on the Summary/Costs page: *"Universities sometimes default non-citizen residents to International/Out-of-State tuition on initial offers. Contact the Admissions/Residency Office with parent state tax returns and 18+ month address proof to reclassify to In-State tuition."*
    3. Update the Loan Comparison section to note that **federal FAFSA loans are unavailable** for H4/non-citizen statuses, highlighting private loan options (e.g., Sallie Mae) or family financing.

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
