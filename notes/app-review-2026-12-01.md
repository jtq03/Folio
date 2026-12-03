# App review, Dec 1, 2026: changes

Source: the team's 56 minute app review recording and its transcript (Teams, Dec 1, 2026). The team walked the live site (GitHub Pages, `main`) in this order: portal, adult view, teen app. Every change below was agreed in that meeting. Branch: `review-dec1-changes`, cut from `main`.

## Portal

| # | Change | What the team said |
|---|---|---|
| P1 | Remove "Needs attention". Patients are Ready to advance or On track. Home gets a "No visit booked" tile in its place. | "If we have no definition of what needs attention is, let's just remove that entirely." The no-visit count came from "six patients who do not have an appointment coming up". |
| P2 | Portal opens in light mode by default. Dark only if chosen in Settings. | The meeting started in dark mode, switched to light, and agreed it is "more digestible". |
| P3 | Patients list shows Last visit and Next visit in place of Last note, sorted by next visit. Patient photos show in the list. | "We don't care about the notes, but we keep it last visit, next visit." |
| P4 | Visit mode: one short sentence per skill, no level intro paragraph, no "What the clinic sees" lines. A red notice explains what to tick when the confirm button is disabled. | "Minimal, minimal, minimal text." "Tells you with a little red notice." |
| P5 | Cards: remove the Pilot tags section. Copy link becomes a small icon. Cards ship to the clinic. | "You can remove the pilot tags, this whole section." |
| P6 | Add patient: choose the card shape and issue the card as the last step. | "We can just add this exact screen to the add patient part." |
| P7 | Levels and skills: remove Rules for moving up, How to move up and the proposal text. Five areas moves to the bottom. Add the patients-per-level chart. | "This is purely just like, we're still working on this." |
| P8 | Insights: remove clinician time savings and Patients by phase. Show enrolled, capacity used, patients per level. Charts with a purpose. | "Charts that actually have a purpose and not just charts for the sake of it." |
| P9 | Resources: no "Needs educator review" pills. Video type gets a video link field. Built-in resources can only be unpublished. Clinic-added ones can be deleted. | "They can unpublish it for their people, but they shouldn't be able to delete it." |
| P10 | Patient profile: remove "Where X may need support in a visit". Card shape no longer in brackets above the name. | "Remove where Jake may need support in a visit section." |

## Adult view

| # | Change | What the team said |
|---|---|---|
| A1 | The patient approves before a clinician opens the profile. The adult view asks for name and clinic, sends a request, and waits. The teen app shows Allow or Don't allow. Demo mode has an "Approve as Maya (demo)" button. | "When you scan, the patient gets a notice on their app and they have to then verify that that person can access it." This answers "what's stopping my friend at school tapping it". |
| A2 | Stronger heading hierarchy. Order unchanged (it came from user testing). | "Nothing is drawing my attention." "Make the headers a little more noticeable." |

## Teen app

| # | Change | What the team said |
|---|---|---|
| T1 | Remove the parent view: the parent path in setup, the parent line on the privacy step, "What my parent can see" in About me, and the parent banner on Home. | "Let's just remove the parent view." |
| T2 | Welcome headline: "Take over your care, one step at a time." | "We're not going to focus on diabetes." |
| T3 | Make it yours: the three progress styles get one short line each. | "Why is that one so long?" |
| T4 | Home: cut the "You said" and "your care team checks it" lines under the next step. | "Cut this section." |
| T5 | Levels: less subtext. In sticker mode, stickers first, then To reach the next level, then Already on your own. | "Stickers... should be up." |
| T6 | Skill counts agree everywhere (Home said 2 of 4, Levels said 2 of 5). | Found in the Dec 1 walkthrough before the meeting. |
| T7 | Resources: placeholder videos, checklists and guides so nothing opens blank. Clinician video links play in the app. | "This is just a proof of concept." |

## Kept on purpose

- "Folio team: open the demo" on the welcome screen stays. The team uses it in presentations.
- The readiness check stays in setup. The team walked it and kept it.
- Access log, Team and Settings had no changes.
- Per-patient or per-level resource access was discussed but not decided. It is not built.

## Not in this round

- The Nov 18 first-run edits (check moved to Home, "I don't have my number", demo link behind `?demo=1`) are stashed on `Sams-working-branch`. The meeting kept the check in setup and the demo link visible, so they were not merged.
