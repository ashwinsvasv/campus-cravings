# Campus Cravings survey — build prompt

## v1 (first draft)

> Build a mobile web survey for IIM Lucknow students about campus food habits for the Swiggy Food for Thought 2.0 case competition. Ask how often they order, their pain points and their preferences. Use Swiggy's colours and icons. Add 3 open-ended questions and a swipe game where students choose between two options. Send responses to a Google Sheet. Host on GitHub Pages.

## Engagement check on v1 (score out of 5)

| What makes a survey engaging | v1 | Problem |
|---|---|---|
| Hook in the first 10 seconds | 1 | No reason to care, no time promise, no payoff |
| Sense of progress | 1 | Nothing says how far along you are |
| Variety of interaction | 2 | "Swipe game" is mentioned but not designed; rest is forms |
| Effort per screen | 2 | Doesn't say one question per screen / tap-to-answer |
| Personal payoff at the end | 0 | Respondent gets nothing back |
| Voice and tone | 1 | "Pain points and preferences" is consultant-speak; no campus flavour |
| Shareability (snowball reach) | 0 | No share step, so the sample stays small |
| Data quality | 1 | "How often do you…" invites guesses; no attention check; open-ended items are vague |
| Honesty about who runs it | 0 | Swiggy look-and-feel with no disclaimer could pass as an official Swiggy survey |

**Total: 8 / 45.** v1 gets a form, not a game.

## v2 (rewritten — this is what was built)

> Build a single-file, mobile-first web survey called **"Campus Cravings"** for IIM Lucknow students, hosted on GitHub Pages, ~5 minutes long.
>
> **Purpose:** evidence for slide 1 of our Food for Thought 2.0 entry — where students eat at different moments, what kills a delivery order (fees, wait, taste, trust), how often orders are solo vs group, and which trade-offs they make (speed vs price, on-demand vs a fixed campus delivery slot, pay now vs add to mess bill).
>
> **Hook:** open with "Help figure out what Swiggy should build for students — based on how IIML actually eats." Promise: ~5 min, anonymous, 6 levels + a swipe game, and **your food personality at the end**. State clearly that it's a student project, not run by or affiliated with Swiggy.
>
> **Structure as a food order:** a tracker bar at the top with a scooter that moves through 7 stages (Order placed → Cooking → Swipe Showdown → Night owl → Seal check → Squad → Last bite).
>
> **Questions:** one per screen, tap-to-answer, auto-advance on single choice. Ask about *the last time* something happened, not "usually". Icon tiles for options. Tap-to-rank for decision factors. Demographics last.
>
> **Swipe Showdown:** a student's day from 8:45 AM to Sunday, 14 cards. Each card is a real campus moment with two balanced options (e.g. "Order now, ₹520, ~45 min" vs "Join the 10:30 PM campus drop, ₹420, arrives on time"). Swipe or tap. Record choice and decision time. Include one attention-check card.
>
> **Open-ended (3, optional):** the last time you wanted food but didn't order; the dish from home you miss and where you get close to it; one thing you'd change if you ran Swiggy for students for a week.
>
> **Look:** Swiggy orange (#FF5200 / #FC8019) on warm cream, dark ink #282C3F, rounded geometric font, Snehal Patil's Swiggy icons floating gently in the background (still for reduced-motion users). Small credit line linking to snehalpatil.in/swiggy-icons.html.
>
> **Payoff:** end on "Order delivered!" with an icon confetti burst, a persona computed from swipes (Speed Hustler, Coupon Strategist, Squad Captain, Flavour Explorer, Midnight Planner, Room-Service Royal) and a WhatsApp share button.
>
> **Data:** POST one flat JSON row to a Google Apps Script web app that appends to a Sheet (new columns auto-added). Queue in localStorage and retry if offline. Capture `?src=` so each teammate's link can be tracked, plus duration and attention-check result for quality screening.

## Engagement check on v2

| Criterion | v2 |
|---|---|
| Hook | 4 — clear stake, time promise, payoff |
| Progress | 5 — order tracker + scooter |
| Variety | 5 — tiles, chips, tap-rank, swipe cards, short text |
| Effort per screen | 4 — one tap per screen for most |
| Payoff | 5 — shareable persona |
| Voice | 4 — campus moments, light humour |
| Shareability | 4 — WhatsApp share with the persona |
| Data quality | 4 — last-time framing, attention check, timings |
| Honesty | 5 — disclaimer on intro and footer |

**Total: 40 / 45.** Remaining gap: no incentive (a small DineCash/lucky-draw would lift response rates if the team can fund one).
