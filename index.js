// Smart Study Planner
const form = document.getElementById('task-form');
const subjectInput = document.getElementById('subject');
const titleInput = document.getElementById('title');
const dueInput = document.getElementById('due');
const priorityInput = document.getElementById('priority');
const tasksList = document.getElementById('tasks-list');
const upcomingEl = document.getElementById('upcoming');
const filterStatus = document.getElementById('filter-status');
const filterSubject = document.getElementById('filter-subject');
const progressFill = document.getElementById('progress-fill');
const progressPercent = document.getElementById('progress-percent');
const taskIdInput = document.getElementById('task-id');
const clearBtn = document.getElementById('clear-btn');

let tasks = [];

// Load & Save
function loadTasks(){
  const raw = localStorage.getItem('ssp_tasks');
  tasks = raw ? JSON.parse(raw) : [];
}
function saveTasks(){
  localStorage.setItem('ssp_tasks', JSON.stringify(tasks));
}

// Helpers
function uid(){ return 't'+Date.now()+Math.floor(Math.random()*1000); }
function formatDateISO(dt){ const d=new Date(dt); return isNaN(d)?'':d.toLocaleString(); }
function daysBetween(a,b){ return Math.ceil((new Date(b)-new Date(a))/(24*3600*1000)); }

// Render tasks
function renderTasks(){
  const status=filterStatus.value, subFilter=filterSubject.value.trim().toLowerCase();
  tasksList.innerHTML='';
  const filtered=tasks.filter(t=>{
    if(status!=='all' && t.status!==status) return false;
    if(subFilter && !t.subject.toLowerCase().includes(subFilter)) return false;
    return true;
  }).sort((a,b)=> new Date(a.due)-new Date(b.due));
  
  if(filtered.length===0){ tasksList.innerHTML='<div class="small">No tasks to show</div>'; updateProgress(); renderUpcoming(); return; }

  filtered.forEach(t=>{
    const item=document.createElement('div'); item.className='task';
    const info=document.createElement('div'); info.className='info';
    info.innerHTML = `<strong>${t.title}</strong><div class="meta">${t.subject} • Due: ${formatDateISO(t.due)}</div>`;
    
    const right=document.createElement('div'); right.className='actions';
    const pri=document.createElement('div');
    pri.className=t.priority==='high'?'priority-high':t.priority==='medium'?'priority-medium':'priority-low';
    pri.textContent=t.priority;
    
    const statusDiv=document.createElement('div');
    statusDiv.className='status-chip';
    statusDiv.textContent=t.status==='todo'?'To-Do':t.status==='inprogress'?'In Progress':'Done';
    statusDiv.onclick=()=>cycleStatus(t.id);

    const edit=document.createElement('button'); edit.className='btn'; edit.textContent='Edit';
    edit.onclick=()=>loadIntoForm(t.id);
    const del=document.createElement('button'); del.className='btn'; del.textContent='Delete';
    del.onclick=()=>{ if(confirm('Delete this task?')) deleteTask(t.id); };

    right.append(pri,statusDiv,edit,del);
    item.append(info,right);
    tasksList.appendChild(item);
  });
  updateProgress(); renderUpcoming();
}

// Upcoming tasks
function renderUpcoming(){
  upcomingEl.innerHTML='';
  const now=new Date();
  const upcoming=tasks.filter(t=> new Date(t.due)>=now).sort((a,b)=>new Date(a.due)-new Date(b.due)).slice(0,7);
  if(upcoming.length===0){ upcomingEl.innerHTML='<div class="small">No upcoming tasks.</div>'; return; }
  upcoming.forEach(t=>{
    const el=document.createElement('div'); el.className='up-item';
    el.innerHTML = `<div><strong>${t.title}</strong><div class="small">${t.subject} • ${formatDateISO(t.due)}</div></div>
      <div class="small">${t.status==='done'?'✓':daysBetween(new Date(),t.due)+'d'}</div>`;
    upcomingEl.appendChild(el);
  });
}

// Progress bar
function updateProgress(){
  const total=tasks.length||0, done=tasks.filter(t=>t.status==='done').length;
  const pct=total===0?0:Math.round(done/total*100);
  progressFill.style.width=pct+'%'; progressPercent.textContent=pct+'%';
}

// CRUD
function addTask(data){ tasks.push(data); saveTasks(); renderTasks(); }
function updateTask(id,data){ const i=tasks.findIndex(t=>t.id===id); if(i>-1){ tasks[i]={...tasks[i],...data}; saveTasks(); renderTasks(); } }
function deleteTask(id){ tasks=tasks.filter(t=>t.id!==id); saveTasks(); renderTasks(); }
function cycleStatus(id){ const t=tasks.find(x=>x.id===id); if(!t) return; t.status=t.status==='todo'?'inprogress':t.status==='inprogress'?'done':'todo'; saveTasks(); renderTasks(); }
function loadIntoForm(id){ const t=tasks.find(x=>x.id===id); if(!t) return; taskIdInput.value=t.id; subjectInput.value=t.subject; titleInput.value=t.title; dueInput.value=t.due; priorityInput.value=t.priority; window.scrollTo({top:0,behavior:'smooth'}); }

// Form submit
form.addEventListener('submit', e=>{
  e.preventDefault();
  const id=taskIdInput.value||uid();
  const payload={id,subject:subjectInput.value.trim(),title:titleInput.value.trim(),due:dueInput.value,priority:priorityInput.value,status:'todo',createdAt:new Date().toISOString()};
  if(taskIdInput.value){ const prev=tasks.find(t=>t.id===id); if(prev) payload.status=prev.status; updateTask(id,payload);} else addTask(payload);
  form.reset(); taskIdInput.value='';
});
clearBtn.addEventListener('click', ()=>{ form.reset(); taskIdInput.value=''; });

// Filters
filterStatus.addEventListener('change', renderTasks);
filterSubject.addEventListener('input', renderTasks);

// Init
function init(){ loadTasks(); renderTasks(); }
init();
