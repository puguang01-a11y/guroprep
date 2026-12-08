/* FIGSK(competencyId, {F:[gen,...], C:[...], E:[...]}) registers paper items with figures for a hands-on
   Mathematics competency (Grades 1–6). gen(r) gets a random function r() in [0,1) and returns
     {q, a, fig, alt}                       an open item (answer a), or
     {q, ok, no:[wrong, wrong(, wrong)], fig, alt}   a multiple-choice item (options are shuffled).
   fig is a GPFIG figure; alt describes the figure in words (used where a picture cannot be printed).
   Helpers from classroom-tools.html: ri(r,a,b) integer a..b, pick(r,list), shuf(r,list). */
const FIGX={};
function FIGSK(id,levels){FIGX[id]=levels}
