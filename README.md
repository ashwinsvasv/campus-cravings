# Campus Cravings — IIM Lucknow food survey

Game-style survey for our Swiggy Food for Thought 2.0 entry.

## Files
| File | What it is |
|---|---|
| `index.html` | The whole survey: questions, swipe game, map, voice notes, lucky draw, persona, sending |
| `india-map.js` | State/UT map (36, incl. Ladakh). Data © OpenStreetMap contributors (ODbL) via vardhan-maps, aligned to the GoI depiction |
| `swiggy-icons-sprite.png` | 42 icons by Snehal Patil (snehalpatil.in/swiggy-icons.html) |
| `sounds/` | 12 UI sounds from UI SFX "rubber" pack, CC0 |
| `apps-script.gs` | Google Apps Script: writes responses, lucky-draw numbers and voice notes to your Sheet/Drive |
| `PROMPT.md` | Build prompt v1, engagement critique, rewritten v2 |

## Set up (10 minutes)
1. **Sheet:** create a Google Sheet → Extensions → Apps Script → paste `apps-script.gs` → Save.
2. **Deploy:** Deploy → New deployment → *Web app* → Execute as *Me* → Who has access *Anyone* → Deploy. Approve the permissions (Sheets + Drive, Drive is for voice notes). Copy the URL ending in `/exec`.
3. **Connect:** in `index.html`, set `ENDPOINT: "https://script.google.com/macros/s/…/exec"`.
4. **Host:** push the whole folder (keep `sounds/` and `india-map.js`) to GitHub → Settings → Pages → Deploy from branch `main`, `/root`.
5. **Test:** open `…/index.html?test=1`, finish once (try a voice note), check the *Test Responses*, *Test Voice* and *Test Draw* tabs.

If you edit the Apps Script later, use Deploy → **Manage deployments → Edit → New version**, or the URL keeps running the old code.

## Test mode: `?test=1`
- Dark bar at the top: jump to any screen, **Fill random** (fills everything and jumps to the lucky draw), **Reset**.
- Next works without answering.
- Everything goes to separate *Test …* tabs and a separate Drive folder, so real data stays clean.

## Links for each teammate
Share `…/index.html?src=yourname`. It lands in the `src` column; the share button keeps it.

## What's collected
| Tab | Contents |
|---|---|
| Responses | `q_*` answers, `q_*_voice` file names, `sw_*` swipe choice, `swms_*` swipe time (ms), `trait_*`, `persona`, `q_where` (campus/home/elsewhere), `attention_pass`, `duration_sec`, `entered_draw` |
| Lucky Draw | timestamp + phone number only. Deliberately **not** linked to answers |
| Voice | session_id, question, duration, link to the audio file |

Pick the draw winner: Apps Script editor → run `pickWinner` → View → Logs.

## Quality screening
- `attention_pass = 0` → drop.
- `duration_sec < 120` → probably speed-clicked; review.
- Most `swms_*` under ~700 ms → suspicious.
- Compare `q_where = home` vs `campus` answers before pooling them.

## Change questions
All content is in the `S` (questions) and `SWIPES` arrays in `index.html`. New keys become new Sheet columns automatically. Bump `SURVEY_VERSION` if you change wording mid-fieldwork.
