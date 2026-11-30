const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'../app.js'),'utf8');
// Exercise the real event-registration block without requiring the unrelated chart UI.
const start=source.indexOf("menu.querySelectorAll('a').forEach");
const end=source.indexOf('\n}));',start);
assert.ok(start>=0&&end>start,'Production navigation handler must be present');
const handler=source.slice(start,end+5);
function click(href,{target=true,modified=false}={}){
 let listener,closed=0,prevented=0,scrolled=0,hash;
 const link={href,addEventListener:(_,fn)=>{listener=fn}};
 vm.runInNewContext(handler,{
  menu:{querySelectorAll:()=>[link]},URL,
  location:{href:'https://local.test/index.html',origin:'https://local.test',pathname:'/index.html',search:''},
  document:{getElementById:()=>target?{scrollIntoView:()=>scrolled++}:null},
  closeMenu:()=>closed++,history:{replaceState:(_,__,value)=>{hash=value}},
  reducedMotion:{matches:true},requestAnimationFrame:fn=>fn()
 });
 listener({ctrlKey:modified,preventDefault:()=>prevented++});
 return {closed,prevented,scrolled,hash};
}
test('cross-page menu link keeps native navigation',()=>assert.deepEqual(click('https://local.test/it/index.html'),{closed:1,prevented:0,scrolled:0,hash:undefined}));
test('same-page fragment closes menu and scrolls',()=>assert.deepEqual(click('https://local.test/index.html#about'),{closed:1,prevented:1,scrolled:1,hash:'#about'}));
test('absent fragment destination does not throw or cancel navigation',()=>assert.equal(click('https://local.test/index.html#missing',{target:false}).prevented,0));
test('modified click retains browser new-tab behaviour',()=>assert.deepEqual(click('https://local.test/index.html#about',{modified:true}),{closed:0,prevented:0,scrolled:0,hash:undefined}));
test('external and query-changing links are not intercepted',()=>{
 assert.equal(click('https://external.example.test/').prevented,0);
 assert.equal(click('https://local.test/index.html?view=it#about').prevented,0);
});
test('Selected work filters leave supporting sections visible and counts scoped',()=>{
 const start=source.indexOf("document.querySelectorAll('[data-filter]')");
 const end=source.indexOf("document.querySelectorAll('.chart')",start);
 assert.ok(start>=0&&end>start);
 let apply;
 const button={dataset:{filter:'sql'},addEventListener:(_,fn)=>{apply=fn},setAttribute:()=>{}};
 const make=(tags,more=false)=>({dataset:{tags},hidden:false,closest:()=>more?{}:null});
 const selected=[make('sql python'),make('reporting'),make('sql',true)];
 const supporting=make('python');const summary={};const more={querySelector:()=>summary};const status={};
 vm.runInNewContext(source.slice(start,end),{document:{
  querySelectorAll:selector=>selector==='[data-filter]'?[button]:selector==='#work .project'?selected:[...selected,supporting],
  querySelector:selector=>selector==='#more-projects'?more:status
 }});
 apply();assert.equal(supporting.hidden,false);assert.equal(status.textContent,'Showing 2 projects');assert.equal(more.open,true);
 assert.equal(selected[1].hidden,true);assert.equal(summary.textContent,'More projects (1)');
});
