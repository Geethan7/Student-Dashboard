# GrantPath — Product rationale (design review)

**Product:** GrantPath student dashboard  
**Workflow:** Scholarship applications (mid-cycle)  
**Audience:** College students juggling multiple award deadlines under time pressure

---

## Why this workflow

Scholarship applications create more acute product value than generic “student life” dashboards. The cost of failure is concrete (missed money), the work is fragmented (essays, recommenders, PDFs, portals), and students are almost always mid-process — not starting from zero. That makes a home screen uniquely useful: it should reduce anxiety by answering *what matters now*, not by dumping more search results.

Internships are also high-value, but scholarship work has clearer deadline physics and more “blocked on someone else” states (recommenders, counselors). Those blockers are where a dashboard earns its keep.

## Information hierarchy — and why

We designed the page to answer five student questions in order:

1. **What should I do next?** → Hero CTA + Next Actions (most prominent)
2. **How far along am I?** → Cycle progress bar + weekly apply goal
3. **What’s urgent?** → Deadline timeline with overdue / today / soon color coding
4. **What can wait?** → Insights + lower-urgency deadlines sorted after soon items
5. **What can I finish without leaving?** → Checkbox tasks + expandable deadline checklists

We deliberately avoided vanity metrics (profile views, “engagement,” decorative charts). Every component must earn its pixels by reducing cognitive load.

## Interactions that prove the product

- Mark a task complete → progress, activity feed, and toast update
- Filter tasks (All / Due soon / Completed) + search
- Expand a deadline → documents, notes, interactive checklist
- Optional: dark mode toggle

## Intentionally omitted (time / scope)

**Scholarship discovery / matching and recommender collaboration.** Those are high-value next bets, but they pull focus off the mid-cycle command center. For this release we optimized for decision clarity and on-page completion, not acquisition of new opportunities.

## What we’d build with another day

1. Add / edit scholarships with deadline parsing  
2. Recommender request status (requested → reminded → received)  
3. Calendar export for ≤7-day deadlines  
4. Persist state (account / local sync) across devices  
5. Light eligibility notes (“why this award fits you”)

---

*Presented as a PM design-review note: judgment first, craft second, scope as a feature.*
