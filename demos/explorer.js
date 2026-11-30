const dataset=document.querySelector('#dataset'),metric=document.querySelector('#metric'),search=document.querySelector('#search');let catalog=[],source=[],selected,request=0,downloadUrl;
const cell=(tag,text)=>{const el=document.createElement(tag);el.textContent=text;return el};
const fmt=value=>value===''?'Missing':Number.isFinite(Number(value))?Number(value).toLocaleString('en-GB',{maximumFractionDigits:2}):value;
function clearResults(){source=[];for(const id of ['head','rows','bars'])document.querySelector('#'+id).replaceChildren();metric.replaceChildren();metric.disabled=true;search.disabled=true;const download=document.querySelector('#download');download.hidden=true;download.removeAttribute('href');if(downloadUrl){URL.revokeObjectURL(downloadUrl);downloadUrl=undefined}}
async function load(){
 const token=++request;clearResults();selected=catalog.find(d=>d.key===dataset.value);
 document.querySelector('#status').textContent='Loading data…';
 document.querySelector('#note').textContent=selected?.note||'';
 try{
  if(!selected)throw Error('Dataset is unavailable');
  const response=await fetch('demos/'+selected.key+'.json');
  if(!response.ok)throw Error('Data could not be loaded');
  const next=await response.json();if(token!==request)return;
  if(!Array.isArray(next)||!next.length||next.some(row=>!row||typeof row!=='object'||Array.isArray(row)))throw Error('Data could not be loaded: no usable source rows');
  source=next;
  Object.keys(source[0]).filter(k=>k!==selected.label&&source.some(r=>r[k]!==''&&Number.isFinite(Number(r[k])))).forEach(k=>{const option=cell('option',k.replaceAll('_',' '));option.value=k;metric.append(option)});
  metric.value=selected.metric;metric.disabled=false;search.disabled=false;search.value='';
  history.replaceState(null,'','#'+selected.key);render();document.querySelector('#download').hidden=false;
 }catch(error){if(token===request)showError(error)}
}
function render(){if(!source.length)return;const filtered=source.filter(r=>Object.values(r).join(' ').toLowerCase().includes(search.value.toLowerCase()));const columns=Object.keys(source[0]);const head=document.querySelector('#head'),body=document.querySelector('#rows'),bars=document.querySelector('#bars');head.replaceChildren();body.replaceChildren();bars.replaceChildren();const tr=document.createElement('tr');columns.forEach(k=>{const th=cell('th',k.replaceAll('_',' '));th.scope='col';tr.append(th)});head.append(tr);filtered.forEach(r=>{const tr=document.createElement('tr');columns.forEach(k=>tr.append(cell('td',fmt(r[k]))));body.append(tr)});const chart=filtered.slice(0,20);const max=Math.max(1,...chart.map(r=>Math.abs(Number(r[metric.value])||0)));chart.forEach(r=>{const row=document.createElement('div');row.className='bar-row';const label=r[selected.label]+(r.hotel?' '+r.hotel:'');row.append(cell('span',label));const track=document.createElement('div'),fill=document.createElement('div');track.className='bar-track';fill.className='bar-fill';fill.style.width=(Math.abs(Number(r[metric.value])||0)/max*100)+'%';track.append(fill);row.append(track,cell('span',fmt(r[metric.value])));bars.append(row)});document.querySelector('#status').textContent=filtered.length+' rows match. Chart shows '+chart.length+' rows; the table includes every match. Bar length represents magnitude; negative values retain their sign in the labels.';document.querySelector('#caption').textContent=selected.title+' source rows';if(downloadUrl)URL.revokeObjectURL(downloadUrl);const quote=v=>'"'+String(v??'').replaceAll('"','""')+'"';const csv=[columns,...filtered.map(row=>columns.map(key=>row[key]))].map(row=>row.map(quote).join(',')).join('\r\n');downloadUrl=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));const download=document.querySelector('#download');download.href=downloadUrl;download.download=selected.key+'-selected-rows.csv'}
dataset.addEventListener('change',load);metric.addEventListener('change',render);search.addEventListener('input',render);function showError(e){clearResults();document.querySelector('#status').textContent=e.message}
fetch('demos/catalog.json').then(r=>{if(!r.ok)throw Error('Project list could not be loaded');return r.json()}).then(list=>{catalog=list;list.forEach(d=>{const o=cell('option',d.title);o.value=d.key;dataset.append(o)});if(list.some(d=>'#'+d.key===location.hash))dataset.value=location.hash.slice(1);return load()}).catch(showError);
