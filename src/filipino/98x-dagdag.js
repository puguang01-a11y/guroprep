/* ===================== Dagdag na aytem (Disyembre 2026) =====================
   DAGDAG({key:{F:[...],C:[...],E:[...]}}) adds items to an existing bank B[key].
   The files 98y-*.js use it: more Core (Average) and Extension (Difficult) items for
   Araling Panlipunan, GMRC, Values Education, Makabansa, EPP, Mabisang Komunikasyon and PKLP,
   so that tests have enough distinct Average and Difficult items. */
function DAGDAG(o){for(const k in o){const b=B[k];if(!b){if(typeof console!=='undefined')console.warn('DAGDAG: no bank '+k);continue}
  for(const l of ['F','C','E'])if(Array.isArray(o[k][l]))b[l]=(b[l]||[]).concat(o[k][l])}}
