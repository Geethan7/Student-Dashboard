# GrantPath — product rationale

Short write-up for the student dashboard exercise (scholarship workflow).

## Workflow picked — and why

**Scholarship applications** mid-cycle. Deadlines are unforgiving, requirements span essays + recommenders + docs, and students usually juggle several apps at once. That’s a perfect dashboard problem: show *what’s next*, *how far along*, and *one thing they can do now*.

## What we surface first — and why

1. **Do this next** — a single primary action (here: unblock Gates by requesting the rec letter). Students shouldn’t hunt for urgency.
2. **Progress at a glance** — pipeline submitted count, weekly apply goal, award pool still in play, blocked count.
3. **Filterable application list** with expandable checklists — status + deadline + actionable tasks on the same screen.

Research patterns we borrowed (and scoped down): action queues / deadline radar (Ready Set College, DeadlineKeeper), document readiness (Scholarship Tracker case studies), weekly apply cadence (CollegeFundTracker).

## Features included (interactive)

- Mark the primary next action complete
- Filter applications: All / In progress / Submitted / Blocked
- Expand a scholarship for checklist + next step
- Toggle checklist items (status auto-updates; blocked ↔ in progress ↔ submitted)
- Deadline radar + reusable docs readiness strip
- State persists in `localStorage`

## Deliberately left out / kept rough

- **No scholarship discovery / AI essay tools / real notifications / file vault uploads.** Those are valuable later; for a 1–2 hour ship they would dilute polish on the home-screen judgment call.
- Add-new-scholarship form and account settings are intentionally absent.

## What we’d build next

1. Add / edit scholarships with deadline parsing
2. Email or calendar reminders for ≤7-day deadlines
3. Shared recommender request status (requested → received)
4. Light matching for “why this scholarship fits you”
