/* Checks that multiple-choice items do not give the answer away by length.
   An item is a "giveaway" when the right answer is more than 1.5 times as long as the longest wrong option.
   Used by the build scripts: each bank may have at most 30% giveaways, and across the subject the right answer
   should be the longest option (ties count) in under 50% of items.
   Items: [question, rightAnswer, wrong1, wrong2(, wrong3)]; strings 'question|answer' are not multiple choice. */
function mcqCheck(banks, opt) {
  opt = Object.assign({name: 'subject', maxGiveaway: 0.3, maxLongest: 0.5}, opt || {});
  const problems = [];
  let n = 0, longest = 0, give = 0;
  for (const k in banks) {
    let bn = 0, bg = 0;
    for (const L of ['F', 'C', 'E']) for (const it of banks[k][L] || []) {
      if (!Array.isArray(it) || it.length < 4) continue;
      const [, right, ...wrong] = it.map(String);
      const mx = Math.max(...wrong.map(w => w.length));
      n++; bn++;
      if (right.length >= mx) longest++;
      if (right.length > 1.5 * mx) { give++; bg++; }
    }
    if (bn && bg / bn > opt.maxGiveaway) problems.push(`${opt.name} ${k}: ${bg} of ${bn} multiple-choice items give the answer away by length (right answer > 1.5 × longest wrong option)`);
  }
  if (n && longest / n >= opt.maxLongest) problems.push(`${opt.name}: the right answer is the longest option in ${Math.round(100 * longest / n)}% of multiple-choice items (must be under ${Math.round(100 * opt.maxLongest)}%)`);
  return {problems, n, longest, give, summary: `${n} multiple-choice items; right answer longest in ${n ? Math.round(100 * longest / n) : 0}%, giveaways ${give}`};
}
module.exports = {mcqCheck};
