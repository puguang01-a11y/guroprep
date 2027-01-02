# GuroPrep server helper

One small service (`guroprep-ai`) that does four things:

1. **AI drafts** of the *L — Learning experience* steps in Classroom tools ("✨ Write with AI"). Lessons in Filipino-language subjects (Filipino, Araling Panlipunan, GMRC, Values Education, Makabansa, EPP, Mabisang Komunikasyon, PKLP, Grade 1 Language and Reading and Literacy) send `lang: "fil"`, and the draft is written in Filipino. If the teacher tapped "My class" choices (mixed levels, struggling readers, large class, multigrade, few materials, special needs), the page sends their fixed keys as `profile`; the server accepts only those keys and adds its own fixed description of each to the prompt. School details ("My school details") stay in the browser and are never sent. Teacher-approved examples are only used for drafts in the same language (drafts saved before this change count as English).
2. **Usage statistics** without cookies (`track.js` on each page → `/api/stats/event`). Visitors are counted with a hash that changes every week; raw IPs are not stored.
   To measure devices per month (the December goal: 300 devices try GuroPrep, 60 use it steadily), `track.js` keeps a small usage counter in the teacher's own browser (`localStorage` key `gpUsage`: month, weeks with use, lessons this month, which signals were already sent). The counter never leaves the device. Only three signals are sent, each at most once, with no ID: `dev_new` (first-ever use on this device), `dev_month` (first use this month) and `dev_steady` (used in 2+ weeks of the month and for 3+ lessons). The server counts each signal at most once per weekly visitor hash per day and shows the month totals at the top of admin.html. Counting starts on the day this version is first run (`deviceSince` in `stats.json`); a teacher on a phone and a laptop counts twice, and clearing the browser counts again.
   **Drop-off and AI check (December 2026).** admin.html shows a 7-day funnel (visitors → opened Classroom tools → active → came back on another day), where visitors come from (one word only: Facebook, Messenger, Google, Viber, Direct, Other) and their first page, and an AI check. `dev_back` is a fourth device signal: a device used on an earlier day is used again today (once a day). The server itself counts `ai_ok` (AI draft made) and `ai_err` (failed or no key), so "AI made" no longer depends on the page; the page also sends `ai_open` and `ai_fail`. Shares count at most 3 per visitor per day. After signing in to admin.html, that browser is no longer counted (`gpNoTrack`, can be switched off at the top of admin.html).

3. **Move Up Academy teacher applications** from `careers.html` → `/api/apply`.

5. **Anonymous teacher feedback.** `feedback.js` (loaded on every page by `track.js`) adds a Feedback button → `/api/feedback`. Messages are saved in `feedback.jsonl` without names or IPs (5 per visitor per day) and shown at the top of admin.html, where you mark them Planned or Done, add a note, or download a CSV.

6. **Report card remarks** (`remarks.html` → `/api/ai/remarks`). The page sends at most 15 learners per request, with only fixed keys (level, strengths, things to work on) and an optional short note; learners' names stay in the browser and the AI writes `[NAME]`. Nothing is saved except the day's count (`rm_ok`, shown as "AI remarks" in admin.html; "Remark lists" counts classes finished on the page, with or without AI). Separate daily limits, counted in learners: `REMARKS_PER_TEACHER` (default 200), `REMARKS_PER_NETWORK` (5 × that), `REMARKS_TOTAL` (6000). "Write without AI" uses a phrase bank in the page and needs no server.

7. **AI status (December 2026).** The card at the top of admin.html shows the model in use, the last success, and, if AI is failing, the reason (credit, key, model, network…) and how to fix it. *Test AI now* sends one tiny real request to OpenAI. The status is kept in memory only (no teacher text) and starts empty after a restart. All OpenAI calls go through `callAI()` in `ai-server.js`.

4. **AI learning loop.** The OpenAI model does not learn by itself, so GuroPrep does the learning:
   every AI draft is saved, teachers rate it (👍 / 👎 + reason), and downloads and the teacher's final edited steps are recorded.
   Each draft gets a score (👍 +2 · downloaded +1 · edited and kept +3 · 👎 −3 · removed −2). Drafts with score 3 or more become
   *teacher-approved examples* and are put into the prompt when another teacher asks for a similar lesson (same subject, grade ±1,
   similar competency). In admin.html you can see the 👍 rate with and without examples, block a bad example, pin a good one,
   and let the AI suggest new writing rules from the 👎 drafts (you approve them before they are used).
   Saved without names or IPs; the teacher's typed "idea" is never saved.

8. **GuroPrep LET totals (January 2027).** The card "GuroPrep LET" in admin.html shows the LET review site (let.guroprep.com): accounts, learners today / 7 days / 30 days, answers, study plans, timed tests, a 14-day table and answers by subject. `/api/admin/let` asks the LET server for its totals (`LET_STATS_URL`, default `http://127.0.0.1:13841/ops/summary`) with `LET_STATS_KEY`. Only counts are sent: no names, account numbers, answers or notes. Connect it once on the server:

   ```sh
   K=$(sudo docker compose -p moveuplet exec -T web cat /data/stats.key)
   sudo sed -i '/^LET_STATS_KEY=/d' /etc/guroprep/ai.env && echo "LET_STATS_KEY=$K" | sudo tee -a /etc/guroprep/ai.env > /dev/null
   sudo systemctl restart guroprep-ai
   ```

See everything at **https://guroprep.com/admin.html** (needs `ADMIN_KEY`). Data files: `/var/lib/guroprep/stats.json`, `applications.jsonl`, `ai-drafts.jsonl` (AI drafts and feedback) and `ai-rules.json` (extra writing rules).

- `ai-server.js` — small Node.js service (no packages needed). Listens on `127.0.0.1:3001`; Nginx forwards `/api/` to it.
- `setup-ai.sh` — one-time setup on the server (installs Node.js, creates the `guroprep-ai` service, connects Nginx).

## Settings (`/etc/guroprep/ai.env`, never in GitHub)

| Setting | Default | Meaning |
|---|---|---|
| `OPENAI_API_KEY` | (empty) | OpenAI key for GuroPrep |
| `OPENAI_MODEL` | `gpt-6-luna` | Model used for drafts. OpenAI removes GPT-4o and GPT-4.1 models on 14 January 2027, so if this still names one of them the server uses `gpt-6-luna` instead. |
| `DAILY_LIMIT_PER_TEACHER` | `20` | Drafts per teacher per day (Philippine time). A teacher is one browser on one internet connection: the page sends an anonymous random id, so teachers who share school Wi-Fi each get their own drafts. The older name `DAILY_LIMIT_PER_IP` still works. |
| `DAILY_LIMIT_PER_NETWORK` | 5 × the teacher limit | Drafts for one internet connection in total, so clearing the browser cannot give unlimited drafts |
| `DAILY_LIMIT_TOTAL` | `500` | Drafts for the whole site per day |
| `AI_LEARNING` | `auto` | `auto`: good drafts become examples automatically · `review`: only drafts you pin in admin.html · `off`: save and use nothing |
| `ADMIN_KEY` | (random, made by setup) | Password for admin.html |
| `LET_STATS_KEY` | (empty) | Stats key of the LET site (`/data/stats.key` in its `web` container). Empty: the LET card shows how to connect. |
| `LET_STATS_URL` | `http://127.0.0.1:13841/ops/summary` | Where the LET server answers. Change only if the LET site moves to another server (then use `https://let.guroprep.com/ops/summary`). |

After changing settings: `sudo systemctl restart guroprep-ai`

## Useful commands

- Status: `curl -s http://127.0.0.1:3001/api/ai/status`
- Logs: `sudo journalctl -u guroprep-ai -n 50`
- After `git pull`: `sudo systemctl restart guroprep-ai`
- Show admin key: `sudo grep ADMIN_KEY /etc/guroprep/ai.env`
- Back up applications: `sudo cp /var/lib/private/guroprep/applications.jsonl ~/`
- Back up what the AI has learned: `sudo cp /var/lib/private/guroprep/ai-drafts.jsonl /var/lib/private/guroprep/ai-rules.json ~/`

Teachers' text is sent to OpenAI to make the draft. The server saves the AI draft, the rating and the final steps the teacher keeps (see point 4 and the Privacy section of about.html); it does not save the teacher's typed idea, names or IP addresses.
