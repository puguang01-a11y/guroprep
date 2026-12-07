/* GuroPrep PDF font: loads "GuroPrep Sans" (a subset of Liberation Sans, same letter widths as Helvetica)
   only when a teacher makes a PDF, so Greek letters, logic signs, arrows and the peso sign print correctly.
   Built by tools/build-pdf-font.py, which also writes the COVER line below. SIL Open Font License: vendor/fonts/OFL.txt */
(function(){
const COVER="ĀāĂăĄąĆćĈĉĊċČčĎďĐđĒēĔĕĖėĘęĚěĜĝĞğĠġĢģĤĥĦħĨĩĪīĬĭĮįİıĲĳĴĵĶķĸĹĺĻļĽľĿŀŁłŃńŅņŇňŉŊŋŌōŎŏŐőŒœŔŕŖŗŘřŚśŜŝŞşŠšŢţŤťŦŧŨũŪūŬŭŮůŰűŲųŴŵŶŷŸŹźŻżŽžſƀƁƂƃƄƅƆƇƈƉƊƋƌƍƎƏƐƑƒƓƔƕƖƗƘƙƚƛƜƝƞƟƠơƢƣƤƥƦƧƨƩƪƫƬƭƮƯưƱƲƳƴƵƶƷƸƹƺƻƼƽƾƿǀǁǂǃǄǅǆǇǈǉǊǋǌǍǎǏǐǑǒǓǔǕǖǗǘǙǚǛǜǝǞǟǠǡǢǣǤǥǦǧǨǩǪǫǬǭǮǯǰǱǲǳǴǵǶǷǸǹǺǻǼǽǾǿȀȁȂȃȄȅȆȇȈȉȊȋȌȍȎȏȐȑȒȓȔȕȖȗȘșȚțȜȝȞȟȠȡȢȣȤȥȦȧȨȩȪȫȬȭȮȯȰȱȲȳȴȵȶȷȸȹȺȻȼȽȾȿɀɁɂɃɄɅɆɇɈɉɊɋɌɍɎɏʰʱʲʳʴʵʶʷʸʹʺʻʼʽʾʿˀˁ˂˃˄˅ˆˇˈˉˊˋˌˍˎˏːˑ˒˓˔˕˖˗˘˙˚˛˜˝˞˟ˠˡˢˣˤ˥˦˧˨˩˪˫ˬ˭ˮ˯˰˱˲˳˴˵˶˷˸˹˺˻˼˽˾˿̴̵̶̷̸̡̢̧̨̛̖̗̘̙̜̝̞̟̠̣̤̥̦̩̪̫̬̭̮̯̰̱̲̳̹̺̻̼͇͈͉͍͎̀́̂̃̄̅̆̇̈̉̊̋̌̍̎̏̐̑̒̓̔̽̾̿̀́͂̓̈́͆͊͋͌̕̚ͅ͏͓͔͕͖͙͚͐͑͒͗͛ͣͤͥͦͧͨͩͪͫͬͭͮͯ͘͜͟͢͝͞͠͡ʹ͵ͺͻͼͽ;΄΅Ά·ΈΉΊΌΎΏΐΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩΪΫάέήίΰαβγδεζηθικλμνξοπρςστυφχψωϊϋόύώϐϑϒϓϔϕϖϗϘϙϚϛϜϝϞϟϠϡϢϣϤϥϦϧϨϩϪϫϬϭϮϯϰϱϲϳϴϵ϶ϷϸϹϺϻϼϽϾϿᴬᴭᴮᴯᴰᴱᴲᴳᴴᴵᴶᴷᴸᴹᴺᴻᴼᴽᴾᴿᵀᵁᵂᵃᵄᵅᵆᵇᵈᵉᵊᵋᵌᵍᵎᵏᵐᵑᵒᵓᵔᵕᵖᵗᵘᵙᵚᵛᵜᵝᵞᵟᵠᵡᵢᵣᵤᵥᵦᵧᵨᵩᵪ           ​‌‍‎‏‐‒–—―‖‗‘’‚‛“”„‟†‡•…‪‫‬‭‮ ‰′″‴‹›‼‾⁄⁞⁪⁫⁬⁭⁮⁯⁴⁵⁶⁷⁸⁹ⁿ₀₁₂₃₄₅₆₇₈₉ₐₑₒₓₔ₠₡₢₣₤₥₦₧₨₩₪₫€₭₮₯₰₱₲₳₴₵₿℅ℓ№℗™Ω℮⅍ⅎ⅓⅔⅛⅜⅝⅞ↄ←↑→↓↔↕↨⇔∂∆∏∑−∕∙√∞∟∩∫≈≠≡≢≤≥■□▪▫▬▲►▼◄◊○◌●◐◑◒◓◔◕◖◗◘◙◦☺☻☼☿♀♁♂♃♄♅♆♇♠♣♥♦♩♪♫♬♯";
const covered=ch=>ch.charCodeAt(0)<=0xFF||COVER.indexOf(ch)>=0;
const SUPC='⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺ⁿᵏᵗ',SUPP='0123456789-+nkt',SUBC='₀₁₂₃₄₅₆₇₈₉₋₊ₙ',SUBP='0123456789-+n';
/* Close stand-ins for the few signs the font does not have. */
const ALT={'∧':'and','∨':'or','⇄':'↔','❤':'♥','😊':'☺','▶':'►','✕':'×','◆':'♦','∛':'cbrt','∜':'4th root','∪':'U','△':'triangle ','∠':'angle ','≅':'cong.','∅':'{ }','☐':'[  ]'};
function text(t){
  let s=String(t==null?'':t).normalize('NFC');
  s=s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺ⁿᵏᵗ]+/g,m=>{if([...m].every(covered))return m;const v=[...m].map(c=>SUPP[SUPC.indexOf(c)]).join('');return'^'+(v.length>1?'('+v+')':v)});
  s=s.replace(/[₀₁₂₃₄₅₆₇₈₉₋₊ₙ]+/g,m=>[...m].every(covered)?m:[...m].map(c=>SUBP[SUBC.indexOf(c)]).join(''));
  let out='';
  for(const ch of s){
    if(covered(ch)){out+=ch;continue}
    if(ALT[ch]!=null&&[...ALT[ch]].every(covered)){out+=ALT[ch];continue}
    const base=ch.normalize('NFD').replace(/[̀-ͯ]/g,'');
    if(base&&base!==ch&&[...base].every(covered)){out+=base;continue}
    /* anything else (emoji, variation selectors) is left out */
  }
  return out.replace(/ ?\(\s*\)/g,'');
}
function b64(buf){const u=new Uint8Array(buf);let s='';for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s)}
let loading=null;
const G={ok:false,family:'helvetica',text,covered,
  load(){
    if(G.ok)return Promise.resolve(true);
    if(loading)return loading;
    if(!window.jspdf||location.protocol==='file:')return Promise.resolve(false);
    loading=Promise.all(['regular','bold','italic'].map(k=>fetch('./vendor/fonts/gp-sans-'+k+'.ttf').then(r=>{if(!r.ok)throw new Error('font');return r.arrayBuffer()})))
      .then(bufs=>{const data=bufs.map(b64);
        window.jspdf.jsPDF.API.events.push(['addFonts',function(){['normal','bold','italic'].forEach((st,i)=>{const n='gp-sans-'+st+'.ttf';this.addFileToVFS(n,data[i]);this.addFont(n,'gpsans',st)})}]);
        G.ok=true;G.family='gpsans';return true})
      .catch(()=>{loading=null;return false});
    return loading}};
window.GP_PDF=G;
})();
