const KEY='instrumentHub_v3';
const USERS={admin:{password:'Admin123!',role:'admin',name:'Administrator'},viewer:{password:'Viewer123!',role:'viewer',name:'Inventory Viewer'}};
let currentUser=null;
const isAdmin=()=>currentUser?.role==='admin';
const empty={instruments:[],borrowers:[],history:[]};
let db=JSON.parse(localStorage.getItem(KEY)||'null')||empty;
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const save=()=>{localStorage.setItem(KEY,JSON.stringify(db));render()};
const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]));
const dateNow=()=>new Date().toLocaleString();
const unitLabel=u=>u==='meters'?'meters':u==='rolls'?'rolls':u==='sets'?'sets':'pieces';
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2200)}
function nav(view){$$('.view').forEach(x=>x.classList.toggle('active',x.id===view));$$('.nav').forEach(x=>x.classList.toggle('active',x.dataset.view===view));$('#pageTitle').textContent=view[0].toUpperCase()+view.slice(1);if(innerWidth<850)$('.sidebar').classList.remove('open');render()}
$$('.nav').forEach(b=>b.onclick=()=>nav(b.dataset.view));$$('[data-go]').forEach(b=>b.onclick=()=>nav(b.dataset.go));$('#menuBtn').onclick=()=>$('.sidebar').classList.toggle('open');$('#today').textContent=new Date().toLocaleDateString(undefined,{weekday:'long',month:'short',day:'numeric',year:'numeric'});

function badge(s){return `<span class="badge ${s.toLowerCase()}">${esc(s)}</span>`}
function render(){
 const borrowed=db.borrowers.reduce((n,x)=>n+Number(x.quantity||0),0);
 const defective=db.instruments.filter(x=>x.status==='Defective').reduce((n,x)=>n+Number(x.quantity||0),0);
 const missing=db.instruments.filter(x=>x.status==='Missing').reduce((n,x)=>n+Number(x.quantity||0),0);
 const total=db.instruments.reduce((n,x)=>n+Number(x.quantity||0),0)+borrowed;
 const available=Math.max(0,total-borrowed-defective-missing);
 $('#totalCount').textContent=total;$('#availableCount').textContent=available;$('#borrowedCount').textContent=borrowed;$('#defectiveCount').textContent=defective;$('#missingCount').textContent=missing;
 const q=($('#inventorySearch')?.value||'').toLowerCase(), sf=$('#statusFilter')?.value||'';
 $('#inventoryTable').innerHTML=db.instruments.filter(x=>(!q||[x.name,x.category,x.serial,x.brand].join(' ').toLowerCase().includes(q))&&(!sf||x.status===sf)).map(x=>`<tr><td><b>${esc(x.name)}</b><br><small>${esc(x.brand||'')}</small></td><td>${esc(x.category||'—')}</td><td><b>${esc(x.quantity??0)}</b></td><td>${esc(unitLabel(x.unit))}</td><td>${esc(x.serial||'—')}</td><td>${badge(x.status)}</td><td>${esc(x.borrower||'—')}</td><td>${isAdmin()?`<button class="action-btn" onclick="editInstrument('${x.id}')">Edit</button><button class="action-btn" onclick="removeInstrument('${x.id}')">Remove</button>`:'View only'}</td></tr>`).join('')||`<tr><td colspan="8" class="empty">No inventory found.</td></tr>`;
 $('#borrowerTable').innerHTML=db.borrowers.map(b=>`<tr><td>${esc(b.instrument)}</td><td>${esc(b.quantity)} ${esc(unitLabel(b.unit))}</td><td><b>${esc(b.name)}</b></td><td>${esc(b.contact||'—')}</td><td>${esc(b.borrowed)}</td><td>${esc(b.returnDate||'—')}</td><td>${isAdmin()?`<button class="action-btn" onclick="returnItem('${b.id}')">Mark Returned</button>`:'View only'}</td></tr>`).join('')||`<tr><td colspan="7" class="empty">No active borrowers.</td></tr>`;
 const defects=db.instruments.filter(x=>x.status==='Defective');
 const missingItems=db.instruments.filter(x=>x.status==='Missing');
 $('#defectiveTable').innerHTML=defects.map(x=>`<tr><td><b>${esc(x.name)}</b><br><small>${esc(x.serial||'')}</small></td><td>${esc(x.quantity??0)}</td><td>${esc(unitLabel(x.unit))}</td><td>${esc(x.issue||'Defective')}</td><td>${esc(x.defectDate||'—')}</td><td>${esc(x.notes||'—')}</td><td>${isAdmin()?`<button class="action-btn" onclick="repair('${x.id}')">Mark Repaired</button><button class="action-btn" onclick="removeInstrument('${x.id}')">Remove</button>`:'View only'}</td></tr>`).join('')||`<tr><td colspan="7" class="empty">No defective inventory.</td></tr>`;
 $('#missingTable').innerHTML=missingItems.map(x=>`<tr><td><b>${esc(x.name)}</b><br><small>${esc(x.serial||'')}</small></td><td>${esc(x.quantity??0)}</td><td>${esc(unitLabel(x.unit))}</td><td>${esc(x.missingDate||'—')}</td><td>${esc(x.notes||'—')}</td><td>${isAdmin()?`<button class="action-btn" onclick="recoverMissing('${x.id}')">Mark Recovered</button><button class="action-btn" onclick="removeInstrument('${x.id}')">Remove</button>`:'View only'}</td></tr>`).join('')||`<tr><td colspan="6" class="empty">No missing inventory.</td></tr>`;
 $('#historyTable').innerHTML=db.history.slice().reverse().map(h=>`<tr><td>${esc(h.date)}</td><td>${esc(h.instrument)}</td><td>${esc(h.borrower||'—')}</td><td>${esc(h.action)}</td><td>${esc(h.details||'')}</td></tr>`).join('')||`<tr><td colspan="5" class="empty">No history yet.</td></tr>`;
 $('#borrowedPreview').innerHTML=db.borrowers.slice(0,5).map(b=>`<div class="activity"><b>${esc(b.instrument)}</b> → ${esc(b.name)}<small>${esc(b.quantity)} ${esc(unitLabel(b.unit))} · Due: ${esc(b.returnDate||'Not set')}</small></div>`).join('')||'<div class="empty">Nothing is currently borrowed.</div>';
 $('#activityPreview').innerHTML=db.history.slice().reverse().slice(0,5).map(h=>`<div class="activity"><b>${esc(h.action)}</b> — ${esc(h.instrument)}<small>${esc(h.date)}</small></div>`).join('')||'<div class="empty">No recent activity.</div>';
}
function openModal(title,html,onSubmit){$('#modalTitle').textContent=title;$('#modalForm').innerHTML=html;$('#modal').classList.add('show');$('#modalForm').onsubmit=e=>{e.preventDefault();onSubmit(new FormData(e.target));$('#modal').classList.remove('show')}}
$('#closeModal').onclick=()=>$('#modal').classList.remove('show');$('#modal').onclick=e=>{if(e.target.id==='modal')$('#modal').classList.remove('show')};

const instrumentForm=(x={})=>`<div class="form-grid">
<div class="field"><label>Item / Instrument Name *</label><input name="name" required value="${esc(x.name)}" placeholder="Guitar, XLR Cable..."></div>
<div class="field"><label>Category *</label><input name="category" required value="${esc(x.category)}" placeholder="Instrument, Cable, Accessory..."></div>
<div class="field"><label>Quantity *</label><input name="quantity" type="number" min="0" step="0.01" required value="${esc(x.quantity??1)}"></div>
<div class="field"><label>Unit *</label><select name="unit"><option value="pieces" ${x.unit==='pieces'||!x.unit?'selected':''}>Pieces</option><option value="rolls" ${x.unit==='rolls'?'selected':''}>Rolls</option><option value="sets" ${x.unit==='sets'?'selected':''}>Sets</option><option value="meters" ${x.unit==='meters'?'selected':''}>Meters</option></select></div>
<div class="field"><label>Brand</label><input name="brand" value="${esc(x.brand)}"></div>
<div class="field"><label>Serial / Asset ID</label><input name="serial" value="${esc(x.serial)}"></div>
<div class="field"><label>Status</label><select name="status"><option ${x.status==='Available'?'selected':''}>Available</option><option ${x.status==='Borrowed'?'selected':''}>Borrowed</option><option ${x.status==='Defective'?'selected':''}>Defective</option></select></div>
<div class="field"><label>Notes</label><input name="notes" value="${esc(x.notes)}"></div>
<div class="form-actions field full"><button type="button" class="secondary" onclick="$('#modal').classList.remove('show')">Cancel</button><button class="primary">Save Item</button></div></div>`;

function addInstrument(){if(!isAdmin())return;openModal('Add Inventory Item',instrumentForm({status:'Available',quantity:1,unit:'pieces'}),f=>{const x=Object.fromEntries(f);x.id=crypto.randomUUID();x.quantity=Number(x.quantity);db.instruments.push(x);db.history.push({date:dateNow(),instrument:x.name,action:'Added',details:`${x.quantity} ${unitLabel(x.unit)} · ${x.category}`});save();toast('Item added')})}
function editInstrument(id){if(!isAdmin())return;const x=db.instruments.find(i=>i.id===id);openModal('Edit Inventory Item',instrumentForm(x),f=>{const d=Object.fromEntries(f);d.quantity=Number(d.quantity);Object.assign(x,d);db.history.push({date:dateNow(),instrument:x.name,action:'Updated',details:`Quantity: ${x.quantity} ${unitLabel(x.unit)}`});save();toast('Item updated')})}
function removeInstrument(id){if(!isAdmin())return;const x=db.instruments.find(i=>i.id===id);if(!confirm(`Remove ${x.name}?`))return;if(db.borrowers.some(b=>b.instrumentId===id))return alert('Return all borrowed quantity first.');db.instruments=db.instruments.filter(i=>i.id!==id);db.history.push({date:dateNow(),instrument:x.name,action:'Removed',details:`${x.quantity} ${unitLabel(x.unit)}`});save();toast('Item removed')}

function borrowForm(){
 const avail=db.instruments.filter(x=>!['Defective','Missing'].includes(x.status)&&Number(x.quantity||0)>0);
 return `<div class="form-grid"><div class="field full"><label>Item *</label><select name="instrumentId" required>${avail.map(x=>`<option value="${x.id}">${esc(x.name)} — ${esc(x.quantity)} ${esc(unitLabel(x.unit))} available</option>`).join('')}</select></div><div class="field"><label>Quantity *</label><input name="quantity" type="number" min="0.01" step="0.01" required value="1"></div><div class="field"><label>Borrower Name *</label><input name="name" required></div><div class="field"><label>Contact</label><input name="contact"></div><div class="field"><label>Borrow Date</label><input type="date" name="borrowed" value="${new Date().toISOString().slice(0,10)}"></div><div class="field"><label>Expected Return</label><input type="date" name="returnDate"></div><div class="field full"><label>Notes</label><textarea name="notes"></textarea></div><div class="form-actions field full"><button type="button" class="secondary" onclick="$('#modal').classList.remove('show')">Cancel</button><button class="primary">Save Borrowing</button></div></div>`;
}
function recordBorrow(){if(!isAdmin())return;
 const avail=db.instruments.filter(x=>!['Defective','Missing'].includes(x.status)&&Number(x.quantity||0)>0);
 if(!avail.length)return alert('No available stock.');
 openModal('Record Borrowing',borrowForm(),f=>{
   const d=Object.fromEntries(f),x=db.instruments.find(i=>i.id===d.instrumentId),qty=Number(d.quantity||0),available=Number(x.quantity||0);
   if(qty<=0||qty>available)return alert(`Quantity must be between 0 and ${available}.`);
   x.quantity=available-qty;
   x.status=x.quantity===0?'Borrowed':'Available';
   const b={...d,quantity:qty,unit:x.unit,id:crypto.randomUUID(),instrument:x.name,instrumentId:x.id};
   db.borrowers.push(b);
   db.history.push({date:dateNow(),instrument:x.name,borrower:d.name,action:'Borrowed',details:`${qty} ${unitLabel(x.unit)} · ${x.quantity} remaining`});
   save();toast('Borrowing recorded');
 });
}
function returnItem(id){if(!isAdmin())return;
 const b=db.borrowers.find(x=>x.id===id),x=db.instruments.find(i=>i.id===b.instrumentId);
 x.quantity=Number(x.quantity||0)+Number(b.quantity||0);x.status='Available';x.borrower='';
 db.borrowers=db.borrowers.filter(z=>z.id!==id);
 db.history.push({date:dateNow(),instrument:x.name,borrower:b.name,action:'Returned',details:`${b.quantity} ${unitLabel(x.unit)} returned`});
 save();toast('Stock returned');
}
function defectiveForm(){
 const avail=db.instruments.filter(x=>!['Defective','Missing'].includes(x.status)&&Number(x.quantity||0)>0);
 return `<div class="form-grid"><div class="field full"><label>Item *</label><select name="instrumentId" required>${avail.map(x=>`<option value="${x.id}">${esc(x.name)} — ${esc(x.quantity)} ${esc(unitLabel(x.unit))}</option>`).join('')}</select></div><div class="field"><label>Defective Quantity *</label><input name="quantity" type="number" min="0.01" step="0.01" required value="1"></div><div class="field"><label>Issue *</label><input name="issue" required placeholder="Damaged, no power, broken..."></div><div class="field full"><label>Notes</label><textarea name="notes"></textarea></div><div class="form-actions field full"><button type="button" class="secondary" onclick="$('#modal').classList.remove('show')">Cancel</button><button class="primary">Report Defective</button></div></div>`;
}
function addDefective(){if(!isAdmin())return;
 const avail=db.instruments.filter(x=>!['Defective','Missing'].includes(x.status)&&Number(x.quantity||0)>0);
 if(!avail.length)return alert('No available stock to mark defective.');
 openModal('Report Defective Stock',defectiveForm(),f=>{
   const d=Object.fromEntries(f),x=db.instruments.find(i=>i.id===d.instrumentId),qty=Number(d.quantity||0);
   if(qty<=0||qty>Number(x.quantity||0))return alert('Invalid defective quantity.');
   x.quantity=Number(x.quantity)-qty;x.status=x.quantity===0?'Defective':'Available';
   db.history.push({date:dateNow(),instrument:x.name,action:'Marked Defective',details:`${qty} ${unitLabel(x.unit)} · ${d.issue}`});
   // If only part of a stock item is defective, keep the remaining stock as the original item
   if(x.quantity===0){x.issue=d.issue;x.notes=d.notes;x.defectDate=new Date().toLocaleDateString();}
   else {
     const defective={...x,id:crypto.randomUUID(),quantity:qty,status:'Defective',issue:d.issue,notes:d.notes,defectDate:new Date().toLocaleDateString(),borrower:''};
     x.quantity=Number(x.quantity);db.instruments.push(defective);
   }
   save();toast('Defective stock recorded');
 });
}
function repair(id){if(!isAdmin())return;const x=db.instruments.find(i=>i.id===id);x.status='Available';x.issue='';x.defectDate='';db.history.push({date:dateNow(),instrument:x.name,action:'Repaired',details:`${x.quantity} ${unitLabel(x.unit)} returned to stock`});save();toast('Item repaired')}

function missingForm(){
 const avail=db.instruments.filter(x=>!['Defective','Missing'].includes(x.status)&&Number(x.quantity||0)>0);
 return `<div class="form-grid"><div class="field full"><label>Item *</label><select name="instrumentId" required>${avail.map(x=>`<option value="${x.id}">${esc(x.name)} — ${esc(x.quantity)} ${esc(unitLabel(x.unit))}</option>`).join('')}</select></div><div class="field"><label>Missing Quantity *</label><input name="quantity" type="number" min="0.01" step="0.01" required value="1"></div><div class="field full"><label>Notes</label><textarea name="notes" placeholder="Location, circumstances, remarks..."></textarea></div><div class="form-actions field full"><button type="button" class="secondary" onclick="$('#modal').classList.remove('show')">Cancel</button><button class="primary">Report Missing</button></div></div>`;
}
function addMissing(){if(!isAdmin())return;const avail=db.instruments.filter(x=>!['Defective','Missing'].includes(x.status)&&Number(x.quantity||0)>0);if(!avail.length)return alert('No available stock to mark missing.');openModal('Report Missing Inventory',missingForm(),f=>{const d=Object.fromEntries(f),x=db.instruments.find(i=>i.id===d.instrumentId),qty=Number(d.quantity||0);if(qty<=0||qty>Number(x.quantity||0))return alert('Invalid missing quantity.');x.quantity=Number(x.quantity)-qty;x.status=x.quantity===0?'Missing':'Available';db.history.push({date:dateNow(),instrument:x.name,action:'Marked Missing',details:`${qty} ${unitLabel(x.unit)}`});if(x.quantity===0){x.missingDate=new Date().toLocaleDateString();x.notes=d.notes;}else{const missing={...x,id:crypto.randomUUID(),quantity:qty,status:'Missing',missingDate:new Date().toLocaleDateString(),notes:d.notes,borrower:''};db.instruments.push(missing);}save();toast('Missing inventory recorded')});}
function recoverMissing(id){if(!isAdmin())return;const x=db.instruments.find(i=>i.id===id);if(!x)return;x.status='Available';x.missingDate='';db.history.push({date:dateNow(),instrument:x.name,action:'Recovered Missing',details:`${x.quantity} ${unitLabel(x.unit)} returned to available stock`});save();toast('Missing item recovered')}

$('#quickAdd').onclick=addInstrument;$('#addBtn').onclick=addInstrument;$('#borrowBtn').onclick=recordBorrow;$('#addDefectiveBtn').onclick=addDefective;$('#addMissingBtn').onclick=addMissing;
$('#inventorySearch').oninput=render;$('#statusFilter').onchange=render;
$('#borrowerSearch').oninput=()=>{const q=$('#borrowerSearch').value.toLowerCase();$$('#borrowerTable tr').forEach(r=>r.style.display=r.textContent.toLowerCase().includes(q)?'':'none')};
$('#exportBtn').onclick=()=>{const blob=new Blob([JSON.stringify(db,null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`instrument-inventory-${new Date().toISOString().slice(0,10)}.json`;a.click();URL.revokeObjectURL(a.href);toast('Backup exported')};
$('#importFile').onchange=e=>{const file=e.target.files[0];if(!file)return;const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);if(!d.instruments||!d.borrowers||!d.history)throw 0;db=d;save();toast('Backup imported')}catch{alert('Invalid backup file')}};r.readAsText(file)};
$('#clearBtn').onclick=()=>{if(confirm('Delete ALL inventory and history?')){db={instruments:[],borrowers:[],history:[]};save();toast('All data cleared')}};

function login(e){e.preventDefault();const u=document.querySelector('#username').value.trim(),p=document.querySelector('#password').value,found=USERS[u];if(!found||found.password!==p){document.querySelector('#loginError').textContent='Invalid username or password';return}currentUser={username:u,...found};document.querySelector('#loginScreen').classList.add('hidden');document.querySelector('#appShell').classList.remove('hidden');document.querySelector('#userInfo').textContent=`${currentUser.name} · ${currentUser.role==='admin'?'Admin':'Viewer'}`;document.querySelector('#settingsNav').style.display=isAdmin()?'block':'none';if(!isAdmin()){['#quickAdd','#addBtn','#borrowBtn','#addDefectiveBtn','#addMissingBtn'].forEach(x=>document.querySelector(x).style.display='none')}render()}
function logout(){currentUser=null;document.querySelector('#appShell').classList.add('hidden');document.querySelector('#loginScreen').classList.remove('hidden');document.querySelector('#password').value='';document.querySelector('#loginError').textContent=''}
document.querySelector('#loginForm').onsubmit=login;document.querySelector('#logoutBtn').onclick=logout;
render();