/* Splits item banks into one small file per grade (dist/banks/{name}-{grade}.js), so a phone loads only the grade it needs.
   The page keeps a light entry per bank (instruction, lesson family); F / C / E items load on first use (dist/bank-loader.js).
   Used by build-filipino.js, build-mapeh.js and build-tle.js. */
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const root=path.join(__dirname,'..'),dir=path.join(root,'dist/banks');
/* name: 'fil' | 'mapeh' | 'tle'; banks: {key:{instr,fam,F,C,E}}; extras: {lessonId:{act,dq,tip,hw}}; gradeOf(key), gradeOfExtra(id).
   Returns the code for the page: store = the variable that holds the banks, pre = key prefix in that store. */
exports.split=(name,{banks,extras={},gradeOf,gradeOfExtra,store,pre=''})=>{
  fs.mkdirSync(dir,{recursive:true});
  for(const f of fs.readdirSync(dir))if(f.startsWith(name+'-'))fs.unlinkSync(path.join(dir,f));
  const by={},at=g=>{if(!(g>=1&&g<=12))throw new Error(name+': no grade');return by[g]=by[g]||{b:{},x:{}}};
  for(const k in banks){const {F,C,E,...head}=banks[k];const d={F,C,E};
    JSON.stringify(banks[k],(q,v)=>{if(typeof v==='function')throw new Error(name+': a bank with code cannot be split: '+k);return v});
    at(gradeOf(k)).b[k]=[d,head]}
  for(const id in extras)at(gradeOfExtra(id)).x[id]=extras[id];
  const heads=[],hi=h=>{const s=JSON.stringify(h);let i=heads.indexOf(s);if(i<0)i=heads.push(s)-1;return i},files={};
  for(const g in by){const file=name+'-'+g,o={b:{},x:by[g].x};const idx={};
    for(const k in by[g].b){const [d,h]=by[g].b[k];o.b[k]=d;(idx[hi(h)]=idx[hi(h)]||[]).push(k)}
    const body='GPB.put('+JSON.stringify(file)+','+JSON.stringify(o)+')\n';fs.writeFileSync(path.join(dir,file+'.js'),body);
    files[file]={v:crypto.createHash('md5').update(body).digest('hex').slice(0,8),b:idx,x:Object.keys(by[g].x)}}
  const sw=fs.readFileSync(path.join(root,'dist/sw.js'),'utf8');for(const f in files)if(!new RegExp('[\'" ]'+f+'[\'" ]').test(sw)){console.error('Add '+f+' to EXTRA in dist/sw.js, or it will not work without internet');process.exit(1)}
  const sizes=Object.keys(files).map(f=>f+' '+Math.round(fs.statSync(path.join(dir,f+'.js')).size/1024)+' KB').join(', ');
  console.log('dist/banks: '+sizes);
  return 'GPB.index('+store+','+JSON.stringify(pre)+',['+heads.join(',')+'],'+JSON.stringify(files)+');\n'};
