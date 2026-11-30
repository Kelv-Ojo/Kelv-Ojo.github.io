const select=document.querySelector('#incident-state');
const body=document.querySelector('#incident-rows');
const status=document.querySelector('#incident-status');
try {
 const response=await fetch('../labs/it-operations/report.json');
 if(!response.ok) throw new Error('Report unavailable');
 const report=await response.json();
 if(!Array.isArray(report.tickets)||!report.tickets.length) throw new Error('Report has no ticket rows');
 function render(){
  const rows=report.tickets.filter(t=>select.value==='all'||t.state===select.value);
  body.replaceChildren();
  for(const ticket of rows){
   const row=document.createElement('tr');
   for(const value of [ticket.ticket_id,ticket.asset_id||'No linked asset',ticket.state,'P'+ticket.priority,ticket.owner||'Unassigned']){
    const cell=document.createElement('td');cell.textContent=value;row.append(cell);
   }
   body.append(row);
  }
  status.textContent=`${rows.length} of ${report.tickets.length} fictional incidents shown. ${report.summary.assets} distinct assets in the SQL fixture.`;
 }
 select.disabled=false;select.addEventListener('change',render);render();
}catch(error){
 body.replaceChildren();status.textContent='The fictional report could not load. Read the source and run instructions below.';
 select.disabled=true;
}
