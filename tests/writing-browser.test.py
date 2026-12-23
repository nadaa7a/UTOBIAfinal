# اختبار التعرف على الكتابة برسومات مصنوعة: python3 tests/writing-browser.test.py
import pathlib
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parent.parent
JS = r'''() => {
 const line=(...p)=>{const o=[];for(let i=1;i<p.length;i++)for(let t=0;t<=10;t++)o.push([p[i-1][0]+(p[i][0]-p[i-1][0])*t/10,p[i-1][1]+(p[i][1]-p[i-1][1])*t/10]);return o};
 const dot=(x,y)=>line([x,y],[x+3,y+3]);
 const bowl=line([180,80],[175,120],[140,130],[60,130],[25,120],[20,80]);
 const S={'ب':[bowl,dot(100,165)],'ت':[bowl,dot(80,70),dot(120,70)],'ن':[line([160,70],[165,130],[130,165],[70,165],[35,130],[40,70]),dot(100,70)],
  '١':[line([100,30],[104,170])],'٧':[line([40,40],[100,170],[160,40])],'٨':[line([40,170],[100,40],[160,170])],'د':[line([80,50],[130,100],[140,140],[60,140])]};
 const make=(s,k=1,deg=0,dx=0,j=0)=>{const a=deg*Math.PI/180;return s.map(st=>st.map(([x,y],i)=>({x:100+dx+k*((x-100)*Math.cos(a)-(y-100)*Math.sin(a))+j*Math.sin(i*1.7),y:100+k*((x-100)*Math.sin(a)+(y-100)*Math.cos(a))+j*Math.cos(i*2.3)})))};
 const run=(g,strokes,mode)=>UtopiaWriting.check({glyph:g,strokes,mode,font:'bold 120px sans-serif',candidates:[...('٠١٢٣٤٥٦٧٨٩'.includes(g)?'٠١٢٣٤٥٦٧٨٩':'أبتثجحخدذرزسشصضطظعغفقكلمنهوي')]});
 const out=[];const add=(n,want,r)=>out.push({n,want,got:r.pass,why:r.verdict+' '+r.reason+' '+r.score+' '+(r.info.rival||'')});
 let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 for(const g in S)for(const m of ['trace','dotted','free']){
  add(g+' correct '+m,true,run(g,make(S[g]),m));
  add(g+' imperfect '+m,true,run(g,make(S[g],0.7,9,25,3),m));
  add(g+' scribble '+m,false,run(g,[Array.from({length:40},()=>({x:20+rnd()*160,y:20+rnd()*160}))],m));
  add(g+' point '+m,false,run(g,[[{x:100,y:100}]],m));}
 for(const [a,b] of [['ب','ت'],['ت','ب'],['ن','ب'],['١','٧'],['٧','٨'],['٨','٧'],['٧','١'],['د','ب']])add(b+' drawn for '+a,false,run(a,make(S[b]),'free'));
 add('half ب',false,run('ب',[bowl.slice(0,20)],'free'));
 const ring=line([100,40],[150,65],[160,110],[130,155],[75,155],[42,110],[50,62],[100,40]);
 const ra=line([130,60],[140,110],[115,150],[60,170]), d=S['د'][0];
 const two=[dot(80,70),dot(120,70)], three=[...two,dot(100,45)];
 for(const m of ['trace','free']){
  add('ث correct '+m,true,run('ث',make([bowl,...three]),m));
  add('ت dots as dash '+m,true,run('ت',make([bowl,line([80,70],[122,70])]),m));
  add('ت dots far apart '+m,true,run('ت',make([bowl,dot(60,55),dot(135,75)]),m));
  add('ب big dot shifted '+m,true,run('ب',make([bowl,line([125,160],[137,160],[137,170],[125,160])],1.1,-8,10,2),m));
  for(const [n,g,st] of [['ب no dot','ب',[bowl]],['ب dot above','ب',[bowl,dot(100,45)]],['ت three dots','ت',[bowl,...three]],['ث two dots','ث',[bowl,...two]],
   ['ر for ز','ز',[ra]],['ز for ر','ر',[ra,dot(130,25)]],['ذ for د','د',[d,dot(110,50)]],['circle for ب','ب',[ring]],['cross for د','د',[line([40,40],[160,160]),line([160,40],[40,160])]]])
   add(n+' '+m,false,run(g,make(st),m));}
 return out}'''
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page()
    pg.set_content('<html></html>'); pg.add_script_tag(path=str(root / 'js/writing.js'))
    res = pg.evaluate(JS); b.close()
bad = [r for r in res if r['want'] != r['got']]
for r in bad: print('FAIL', r['n'], r['why'])
print(f'{len(res)-len(bad)}/{len(res)} passed')
