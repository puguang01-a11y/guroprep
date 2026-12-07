# GuroPrep

Teacher preparation workspace and curriculum library for Philippine schools.

## Deploy

Upload the contents of `dist/` to the website's document root, keeping all filenames together. Serve the directory over HTTPS. There is no build step.

- `index.html` is the lesson workspace and includes a Classroom tools link. Edit the current lesson plan, worksheet, or answer key in the on-page editor, then download an editable DOCX or PPTX (in addition to legacy RTF/PDF).
- `classroom-tools.html` includes weekly planning, differentiated practice, class rescheduling, editable Word documents, editable teacher/worksheet PPTX presentations and downloadable offline packs. Keep the full `dist/` directory structure, including `vendor/`. Single-lesson jsPDF export loads jsPDF from cdnjs.
- `office-export.js` is the browser-only DOCX/PPTX generator. Deploy it together with `vendor/jszip.min.js`; these exports do not require a backend or AI API. The exported Word paragraphs and PowerPoint text boxes are editable. Images, complex tables and custom school PPT themes are not included in this initial version.
- PDFs in Classroom tools are made in the browser with jsPDF 2.5.1, served from `vendor/jspdf.umd.min.js` (MIT, `vendor/jspdf-LICENSE.txt`; no CDN). When a teacher makes a PDF, `pdf-font.js` loads GuroPrep Sans from `vendor/fonts/` (about 230 KB, only on that click), so Greek letters (μ, σ, Ω), logic signs, arrows, x̄ and the peso sign print. GuroPrep Sans is Liberation Sans 2 subset and renamed (same letter widths as Helvetica; SIL Open Font License, `vendor/fonts/OFL.txt`). Rebuild it with `python3 tools/build-pdf-font.py`. If the font cannot load, the PDF uses Helvetica and writes plain-text stand-ins (mu, sigma, ohm, x-bar) instead of dropping them.
- `prototype/`, `src/` and `tools/` retain the original v3 prototype, curriculum source and generation scripts. The current pilot deployment files are in `dist/`.
- `math-g11.js` adds Grade 11 General Mathematics (Strengthened SHS, all 71 Budget of Work competencies, Terms 1–3) to Classroom tools. It is generated: edit `src/math-shs/*.js`, then run `node tools/build-g11-math.js` from the repository root. Competency text comes from `dist/grade11-curriculum.js`.
- `g11-core.js` adds Grade 11 Effective Communication (44 competencies: item banks plus performance tasks with rubrics) General Science (45 competencies: item banks, activity cards and computed items) and Life and Career Skills (13 competencies, one item bank each, 234 items; families `lcs_self`, `lcs_active`, `lcs_career`, `lcs_ready`). It is generated: edit `src/shs-g11/*.js`, then run `node tools/build-g11-core.js`.
- `mapeh.js` adds MAPEH for Grades 4–10 (MATATAG, 183 competencies: 27, 26, 24, 27, 28, 25 and 26; one English item bank each, 3,294 items; families `mp_arts`, `mp_health`, `mp_pe`, chosen from the competency text). It is generated: edit `src/mapeh/*.js` (keys `grade-term-index`), then run `node tools/build-mapeh.js`.
- `tle.js` adds TLE for Grades 6–8 (MATATAG, 156 competencies: 34, 43 and 79; one English item bank each, 2,496 items, and lesson extras for every competency: class activity, discussion question, common mistake and homework, `LX[...]` in `src/tle/x*.js`). The strand is shown as the week heading: Agri-Fishery Arts (Term 1), Family and Consumer Science (Term 2) and Industrial Arts (Term 3) from the AFA / FCS / IA Budget of Work, plus ICT from its own Budget of Work; families `tle_fish`, `tle_agri`, `tle_proc`, `tle_home`, `tle_hosp`, `tle_beauty`, `tle_sew`, `tle_make`, `tle_serv`, `tle_ict`, chosen per competency in the build script (`FAMOF`). Grade 8 ICT topic-only labels and one Filipino label are rewritten as competencies in the build script (`FIX`). It is generated: edit `src/tle/*.js` (keys `grade-term-index`, and `grade-ict-term-index` for ICT), then run `node tools/build-tle.js`.
- `filipino.js` adds Filipino for Grades 2–10 (MATATAG; 130, 126, 56, 61, 58, 19, 20, 18 and 18 Budget of Work competencies) and Grade 1 Language (141) and Reading and Literacy (83), all written in Filipino: 180 item banks (3,759 items), 63 original texts with 1,158 questions, and 103 kinds of speaking, writing, form-filling and visual/multimodal tasks with rubrics. Grades 7–10 cover the literary periods and the four Obra Maestra (Ibong Adarna, Florante at Laura, Noli Me Tangere, El Filibusterismo) with question banks about the works (the works themselves are not reproduced), academic texts, visual texts and multimodal projects; very long Grade 7–10 competency labels are shortened to the competency and its content list. Lesson plans and worksheet labels for these subjects are also in Filipino. The same file also holds Araling Panlipunan for Grades 4–10 (167 competencies, one item bank each, 2,171 items, written in Filipino; lesson families `ap_heo`, `ap_kas`, `ap_sib`, `ap_eko`) and GMRC for Grades 1–6 (152 competencies, one situation-based item bank each, 1,976 items; families `gm_sarili`, `gm_kapuwa`, `gm_pananampalataya`, `gm_bayan`; faith items are written to fit any religion or belief) and Values Education for Grades 7–10 (107 competencies, one situation-based item bank each, 1,391 items, same four families; key `v{grade}{term}_{index}`) and Makabansa for Grades 1–3 (40 competencies, 520 items, simple items a teacher can read aloud; Araling Panlipunan families; key `m{grade}{term}_{index}`) and Grade 11 Mabisang Komunikasyon (Strengthened SHS, 44 competencies, 572 items; families `mb_unawa`, `mb_lahok`, `mb_pahayag`, `mb_nilay` for the four strands; key `k11{term}_{index}`) and Grade 11 Pag-aaral ng Kasaysayan at Lipunang Pilipino (19 competencies, 247 items, Araling Panlipunan families; key `p11{term}_{index}`) and EPP for Grades 4–5 (96 competencies, 1,248 items: Agrikultura, Family and Consumer Science and Industrial Arts by term, plus ICT; families `epp_agri`, `epp_fcs`, `epp_ia`, `epp_ict`; keys `e{grade}{term}_{index}` and `c{grade}{term}_{index}`). It is generated: edit `src/filipino/*.js`, then run `node tools/build-filipino.js`. Grade 1 and Grades 3–6 competencies are mapped by rules on the competency text (see `LANG`, `READ`, `G3R`, `UR` and `JR` in the build script).

Current teacher pilot: https://guroprep-teacher-pilot.puguang.chatgpt.site/

## Office export smoke test

1. Open `index.html`, prepare a lesson, edit text in the Lesson plan tab and download DOCX/PPTX. Open both in Microsoft Word/PowerPoint (or compatible software) and confirm the text is editable.
2. Repeat from Worksheet and Answer key tabs. Confirm exported material corresponds to the selected tab.
3. In `classroom-tools.html#weeklyPrep`, prepare a week and download editable teacher-plan and student-worksheet PPTX. Confirm they have separate contents; do not show answer keys to students.
4. Verify PDF, RTF, existing weekly DOCX, ZIP, local saves and import/export still work.
5. Always deploy the complete `dist/` directory. GitHub changes do not automatically update the ChatGPT Sites pilot.

## Lesson pages for Google (SEO)

`dist/lessons/` holds one static page per competency (sample ILAW plan, exit ticket, 5 worksheet questions with answers), hub pages per grade and subject, plus `dist/sitemap.xml` and `dist/robots.txt`. They are generated; rebuild after curriculum changes:

```
cd dist && python3 -m http.server 8765 &   # from the repository root
cd .. && python3 tools/seo_extract.py http://localhost:8765/classroom-tools.html /tmp/seo.json
python3 tools/seo_build.py /tmp/seo.json
python3 tools/og_cards.py /tmp/seo.json   # share-preview pictures in dist/og/
```

Each page's button opens `classroom-tools.html?grade=&subject=&comp=` with that lesson selected. After deploying, submit `https://guroprep.com/sitemap.xml` in Google Search Console.

## Sharing

- Every download (PDF, Word, PowerPoint, RTF, print, weekly pack) carries a small footer: "Made with GuroPrep · Free lesson plans and worksheets for teachers · guroprep.com".
- `share.js` adds "Share with a co-teacher" buttons (system share sheet, Messenger, Viber, Facebook, copy link) wherever a page has `<div data-share></div>`. Shares and quick starts are counted in admin.html.
- `dist/og/*.jpg` are the Facebook/Messenger preview pictures (one per grade and subject).
