import {useEffect,useMemo,useState} from 'react'
const NAV=[['dashboard','Dashboard'],['traffic','Traffic'],['parking','Parking'],['emergencies','Emergency'],['complaints','Complaints'],['waste','Waste'],['energy','Energy'],['citymap','City Map'],['dsa','DSA Lab'],['analytics','Analytics'],['decision','Decision Engine'],['crisis','Crisis Simulator'],['about','About']]
const META={dashboard:['City Command Dashboard','Live traffic, parking, emergencies, complaints, waste and energy — one command center.'],traffic:['Traffic Control','Junction congestion and live traffic flow.'],parking:['Smart Parking','Free slots across city parking zones.'],emergencies:['Emergency Response','Most critical case first.'],complaints:['Citizen Complaints','Tracked from report to resolution.'],waste:['Waste Management','Collection routes and recycling points.'],energy:['Energy Grid','Feeder load and generation monitored live.'],citymap:['City Map','Pick start and destination for the fastest route.'],dsa:['DSA Lab','Sixteen structures executed for real in the Python backend — animated visualizer included.'],analytics:['City Analytics','Zone load ranking from live department data.'],decision:['Decision Engine','Which zone needs attention first?'],crisis:['Crisis Simulator','Simulate flood, fire, power failure or accident.'],about:['About','Student, supervisor and how Data Structures are implemented.']}
const LABEL={traffic:'Congestion %',parking:'Free Slots',emergencies:'ETA (min)',complaints:'Affected',waste:'Progress %',energy:'Load %'}
async function api(p,o){const r=await fetch(p,o);if(!r.ok)throw new Error(await r.text());return r.json()}
export default function App(){
 const[page,setPage]=useState(()=>location.hash.slice(1)||'dashboard')
 const[theme,setTheme]=useState(()=>localStorage.getItem('sc360-theme')||'dark')
 const[online,setOnline]=useState(null)
 useEffect(()=>{const f=()=>setPage(location.hash.slice(1)||'dashboard');addEventListener('hashchange',f);return()=>removeEventListener('hashchange',f)},[])
 useEffect(()=>{document.documentElement.dataset.theme=theme;localStorage.setItem('sc360-theme',theme)},[theme])
 useEffect(()=>{api('/api/health').then(()=>setOnline(true)).catch(()=>setOnline(false))},[page])
 const go=p=>location.hash=p;const[title,sub]=META[page]||META.dashboard
 return <div className="shell"><aside>
  <div className="brand"><img src="/images/university-logo.png" alt="University of Layyah"/><div><b>SMART CITY 360</b><span>City Command Center</span></div></div>
  <nav>{NAV.map(([id,l])=><button key={id} className={page===id?'active':''} onClick={()=>go(id)}>{l}</button>)}</nav>
  <div className="sidefoot"><span className={online?'dot on':'dot'}></span>{online?'Backend connected':'Backend offline — run run.bat'}
   <button className="ghost" onClick={()=>setTheme(theme==='dark'?'light':'dark')}>{theme==='dark'?'☀ White Liquid Theme':'☾ Dark Theme'}</button>
   <button className="ghost" onClick={async()=>{await api('/api/reset',{method:'POST'});location.reload()}}>Reset seed data</button></div></aside>
  <main><header className="hero"><div className="eyebrow">UNIVERSITY OF LAYYAH · DATA STRUCTURES PROJECT</div><h1>{title}</h1><p>{sub}</p>
   {page==='dashboard'&&<div className="rowbtns"><button onClick={()=>go('dsa')}>Open DSA Lab →</button><button className="ghost light" onClick={()=>go('citymap')}>View City Map</button></div>}</header>
   {page==='dashboard'&&<Dashboard go={go}/>}
   {LABEL[page]&&<ModulePage key={page} module={page}/>}
   {page==='citymap'&&<CityMap/>}{page==='dsa'&&<DsaLab/>}{page==='analytics'&&<Analytics/>}
   {page==='decision'&&<Decision/>}{page==='crisis'&&<Crisis/>}{page==='about'&&<About/>}
   <footer>SMART CITY 360 · React + Vite · FastAPI + SQLite · Real DSA engine in Python</footer></main></div>
}
function Dashboard({go}){const[d,setD]=useState(null);const[e,setE]=useState('')
 useEffect(()=>{api('/api/dashboard').then(setD).catch(()=>setE('Backend offline. Start with run.bat, then refresh.'))},[])
 if(e)return <div className="card warn">{e}</div>;if(!d)return <div className="card">Loading live city data…</div>
 const cards=[['Avg Traffic Congestion',d.avg_traffic+'%','traffic'],['Parking Slots Free',d.parking_free,'parking'],['Open Complaints',d.open_complaints,'complaints'],['Energy Peak Load',d.energy_peak+'%','energy'],['Active Emergencies',d.counts.emergencies,'emergencies'],['Waste Routes',d.counts.waste,'waste']]
 return <><section className="grid cards">{cards.map(([l,v,p])=><button className="stat" key={l} onClick={()=>go(p)}><span>{l}</span><b>{v}</b><em>Open module →</em></button>)}</section>
 <section className="grid two"><div className="card"><h2>Priority Alerts <small>most urgent first</small></h2>
  {d.alerts.map((a,i)=><div className="row" key={i}><span className={'pill p'+a.priority}>P{a.priority}</span><div><b>{a.title}</b><small>{a.module} · {a.zone} · {a.status}</small></div></div>)}</div>
  <div className="card imgcard"><img src="/images/hero.webp" alt="Smart city"/><div><h2>City Snapshot</h2><p>College Road carries the heaviest traffic, Central Plaza has the most parking, and the North feeder is near capacity.</p><button onClick={()=>go('decision')}>Where to act first?</button></div></div></section>
 <section className="grid tiles">{NAV.slice(1,9).map(([id,l])=><button key={id} className="tile" onClick={()=>go(id)}><b>{l}</b><span>Open →</span></button>)}</section></>}
function ModulePage({module}){const[items,setItems]=useState([]);const[q,setQ]=useState('');const[sort,setSort]=useState('priority')
 const[form,setForm]=useState({title:'',zone:'Central',status:'Open',priority:3,value:50,detail:''});const[edit,setEdit]=useState(null)
 const load=()=>api('/api/'+module).then(setItems).catch(()=>{});useEffect(()=>{load()},[module])
 const shown=useMemo(()=>items.filter(i=>(i.title+i.zone+i.status).toLowerCase().includes(q.toLowerCase())).sort((a,b)=>sort==='value'?b.value-a.value:a.priority-b.priority),[items,q,sort])
 const submit=async e=>{e.preventDefault();const body={...form,priority:+form.priority,value:+form.value}
  await api(edit?`/api/${module}/${edit}`:'/api/'+module,{method:edit?'PUT':'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
  setForm({title:'',zone:'Central',status:'Open',priority:3,value:50,detail:''});setEdit(null);load()}
 return <><div className="toolbar"><input placeholder="Search…" value={q} onChange={e=>setQ(e.target.value)}/>
  <select value={sort} onChange={e=>setSort(e.target.value)}><option value="priority">Sort: Priority</option><option value="value">Sort: Value</option></select>
  <a className="btn" href={`/api/export/${module}.csv`}>⬇ Export CSV</a></div>
  <section className="grid two"><div className="card"><h2>Records <small>{shown.length} shown</small></h2>
   <table><thead><tr><th>Pri</th><th>Title</th><th>Zone</th><th>Status</th><th>{LABEL[module]}</th><th></th></tr></thead><tbody>
   {shown.map(i=><tr key={i.id}><td><span className={'pill p'+i.priority}>P{i.priority}</span></td><td><b>{i.title}</b><small>{i.detail}</small></td><td>{i.zone}</td><td>{i.status}</td>
   <td><b className="cyan">{i.value}</b><div className="bar"><i style={{width:Math.min(100,i.value)+'%'}}/></div></td>
   <td className="acts"><button onClick={()=>{setForm(i);setEdit(i.id)}}>Edit</button><button onClick={async()=>{await api(`/api/${module}/${i.id}`,{method:'DELETE'});load()}}>Delete</button></td></tr>)}</tbody></table></div>
  <form className="card" onSubmit={submit}><h2>{edit?'Edit Record':'Add Record'}</h2>
   <label>Title<input required value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/></label>
   <label>Zone<select value={form.zone} onChange={e=>setForm({...form,zone:e.target.value})}>{['Central','Old City','North','South','East'].map(z=><option key={z}>{z}</option>)}</select></label>
   <label>Status<input value={form.status} onChange={e=>setForm({...form,status:e.target.value})}/></label>
   <div className="grid two tight"><label>Priority<input type="number" min="1" max="5" value={form.priority} onChange={e=>setForm({...form,priority:e.target.value})}/></label>
   <label>{LABEL[module]}<input type="number" value={form.value} onChange={e=>setForm({...form,value:e.target.value})}/></label></div>
   <label>Detail<textarea value={form.detail} onChange={e=>setForm({...form,detail:e.target.value})}/></label>
   <button className="primary">{edit?'Save Changes':'Add Record'}</button><img className="sideimg" src="/images/hero.webp" alt=""/></form></section></>}
function CityMap(){const[start,setStart]=useState('Central');const[goal,setGoal]=useState('Station');const[g,setG]=useState(null)
 useEffect(()=>{api(`/api/citymap/graph?start=${start}&goal=${goal}`).then(setG)},[start,goal])
 if(!g)return <div className="card">Loading map…</div>;const pos=Object.fromEntries(g.nodes.map(n=>[n.id,n]))
 const onP=(a,b)=>g.path.some((p,i)=>i<g.path.length-1&&((p===a&&g.path[i+1]===b)||(p===b&&g.path[i+1]===a)))
 return <section className="grid two"><div className="card"><h2>City Zone Map</h2><svg viewBox="0 0 820 620" className="map">
  {g.edges.map((e,i)=><g key={i}><line x1={pos[e.from].x} y1={pos[e.from].y} x2={pos[e.to].x} y2={pos[e.to].y} className={onP(e.from,e.to)?'edge path':'edge'}/><text x={(pos[e.from].x+pos[e.to].x)/2} y={(pos[e.from].y+pos[e.to].y)/2-4} className="w">{e.weight}</text></g>)}
  {g.nodes.map(n=><g key={n.id} onClick={e=>e.altKey?setGoal(n.id):setStart(n.id)} className="node"><circle cx={n.x} cy={n.y} r="24" className={n.id===start?'start':n.id===goal?'goal':g.path.includes(n.id)?'onpath':''}/><text x={n.x} y={n.y+4}>{n.id}</text></g>)}</svg></div>
  <div className="card"><h2>Fastest Route Finder</h2><label>Start<select value={start} onChange={e=>setStart(e.target.value)}>{g.nodes.map(n=><option key={n.id}>{n.id}</option>)}</select></label>
  <label>Destination<select value={goal} onChange={e=>setGoal(e.target.value)}>{g.nodes.map(n=><option key={n.id}>{n.id}</option>)}</select></label>
  <div className="route">{g.path.join(' → ')}</div><p>Distance score: <b className="cyan">{g.distance}</b></p>
  <h3>Reachable from {start}</h3><p className="mono">{g.bfs.join(' · ')}</p><img className="sideimg" src="/images/hero.webp" alt=""/></div></section>}
const STRUCTURES=[['array','Array','10, 20, 30, 40','30'],['singly','Singly Linked List','5, 15, 25, 35','25'],['doubly','Doubly Linked List','5, 15, 25, 35','15'],['stack','Stack','A, B, C, D',''],['queue','Queue','Citizen1, Citizen2, Citizen3',''],['circular','Circular Queue','R1, R2, R3, R4',''],['priority','Priority Queue','5, 1, 3, 2, 4',''],['hash','Hash Table (djb2)','Central, North, East, Bazaar','North'],['minheap','Min Heap','40, 10, 30, 5, 20',''],['maxheap','Max Heap','40, 10, 30, 5, 20',''],['bst','Binary Search Tree','50, 30, 70, 20, 40, 60, 80','40'],['avl','AVL Tree','10, 20, 30, 40, 50, 60, 70','50'],['graph','Graph','Central','Station'],['bfs','BFS Traversal','Central','Station'],['dfs','DFS Traversal','Central','Station'],['dijkstra','Dijkstra Shortest Path','Central','Station'],['sort:merge','Merge Sort','9, 3, 7, 1, 8, 2',''],['sort:quick','Quick Sort','9, 3, 7, 1, 8, 2',''],['sort:heap','Heap Sort','9, 3, 7, 1, 8, 2',''],['search','Binary Search','9, 3, 7, 1, 8, 2','7']]
function DsaLab(){const[sel,setSel]=useState(STRUCTURES[10]);const[vals,setVals]=useState(STRUCTURES[10][2]);const[target,setTarget]=useState(STRUCTURES[10][3]);const[out,setOut]=useState(null);const[step,setStep]=useState(0)
 const parse=v=>v.split(',').map(x=>x.trim()).filter(Boolean).map(x=>isNaN(+x)?x:+x)
 const run=async(s=sel,v=vals,t=target)=>{try{setOut(await api('/api/dsa/run',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({structure:s[0],values:parse(v),target:t===''?null:(isNaN(+t)?t:+t)})}));setStep(0)}catch(e){setOut({error:'Backend offline — start with run.bat.'})}}
 useEffect(()=>{run()},[])
 const frames=useMemo(()=>{const a=parse(vals);return a.map((v,i)=>({caption:`Insert ${v} into ${sel[1]}`,items:a.slice(0,i+1)}))},[vals,sel])
 useEffect(()=>{if(step>=frames.length-1)return;const t=setTimeout(()=>setStep(s=>s+1),800);return()=>clearTimeout(t)},[step,frames])
 const f=frames[Math.min(step,frames.length-1)]||{caption:'',items:[]}
 return <section className="grid dsa"><div className="card"><h2>16 Structures + Sorting/Searching</h2>
  <div className="chips">{STRUCTURES.map(s=><button key={s[0]} className={sel[0]===s[0]?'chip active':'chip'} onClick={()=>{setSel(s);setVals(s[2]);setTarget(s[3]);run(s,s[2],s[3])}}>{s[1]}</button>)}</div>
  <label>Values<input value={vals} onChange={e=>setVals(e.target.value)}/></label>
  <label>Target<input value={target} onChange={e=>setTarget(e.target.value)}/></label>
  <button className="primary big" onClick={()=>run()}>▶ Run {sel[1]} in Backend</button><img className="sideimg" src="/images/hero.webp" alt=""/></div>
  <div className="card"><h2>{sel[1]} — Animated Visualizer</h2>
  <div className="vizstage"><div className="boxes">{f.items.map((v,i)=><span key={i} className={'vbox '+(i===f.items.length-1?'active':'')}>{v}</span>)}</div></div>
  <p className="vizcap">{f.caption} · Step {Math.min(step+1,frames.length)}/{frames.length}</p>
  <div className="rowbtns"><button onClick={()=>setStep(0)}>⏮ Replay</button><button onClick={()=>setStep(s=>Math.max(0,s-1))}>◀ Step</button><button onClick={()=>setStep(s=>Math.min(frames.length-1,s+1))}>Step ▶</button></div>
  {out?.error?<p className="warn">{out.error}</p>:out?<><p>{out.description}</p><p className="complexity">{out.complexity}</p>{out.steps.map((s,i)=><p className="step" key={i}>▸ {s}</p>)}<pre>{JSON.stringify(out.result,null,2)}</pre></>:<p>Running…</p>}</div></section>}
function Analytics(){const[a,setA]=useState(null);useEffect(()=>{api('/api/analytics/summary').then(setA)},[])
 if(!a)return <div className="card">Loading…</div>;const max=Math.max(...a.zone_load.map(z=>z.load),1)
 return <section className="grid two"><div className="card"><h2>Zone Load Ranking</h2>{a.zone_load.map(z=><div className="barrow" key={z.zone}><span>{z.zone}</span><div className="bar big"><i style={{width:z.load/max*100+'%'}}/></div><b>{z.load}</b></div>)}
 <h3>Traffic levels</h3><p className="mono">{a.traffic_sorted.join(' · ')}</p></div>
 <div className="card imgcard"><img src="/images/hero.webp" alt=""/><div><h2>Priority Distribution</h2>{Object.entries(a.priority_distribution).map(([p,c])=><div className="row" key={p}><span className={'pill p'+p}>P{p}</span><b>{c} records</b></div>)}</div></div></section>}
function Decision(){const[d,setD]=useState(null);useEffect(()=>{api('/api/decision/recommend').then(setD)},[])
 if(!d)return <div className="card">Scoring zones…</div>
 return <section className="grid two"><div className="card"><h2>Where to act first?</h2><p>{d.method}</p>{d.ranked_zones.map((z,i)=><div className="row" key={z.zone}><span className="rank">{i+1}</span><div><b>{z.zone} — score {z.score}</b><small>{z.action}</small></div></div>)}</div>
 <div className="card imgcard"><img src="/images/hero.webp" alt=""/><div><h2>How it decides</h2><p>Emergencies count most, then complaints, congestion, energy load and waste backlog.</p></div></div></section>}
function Crisis(){const[form,setForm]=useState({scenario:'flood',origin:'Old City',severity:3});const[r,setR]=useState(null)
 const run=async()=>setR(await api('/api/crisis/simulate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...form,severity:+form.severity})}))
 useEffect(()=>{run()},[])
 return <section className="grid two"><div className="card"><h2>Simulate a Crisis</h2>
 <label>Scenario<select value={form.scenario} onChange={e=>setForm({...form,scenario:e.target.value})}><option value="flood">Flood</option><option value="fire">Fire</option><option value="power">Power Failure</option><option value="accident">Major Accident</option></select></label>
 <label>Origin<select value={form.origin} onChange={e=>setForm({...form,origin:e.target.value})}>{['Central','Old City','North','South','East','Bazaar','Station'].map(z=><option key={z}>{z}</option>)}</select></label>
 <label>Severity<input type="range" min="1" max="5" value={form.severity} onChange={e=>setForm({...form,severity:e.target.value})}/><b>{form.severity}</b></label>
 <button className="primary big" onClick={run}>▶ Run Simulation</button><img className="sideimg" src="/images/hero.webp" alt=""/></div>
 <div className="card"><h2>Simulation Result</h2>{r?<><p><b className="cyan">{r.scenario.toUpperCase()}</b> from {r.origin} · ≈ {r.estimated_people.toLocaleString()} people affected</p>
 <h3>Affected zones</h3><p className="mono">{r.affected_zones_bfs.join(' → ')}</p><h3>Evacuation route to Hospital</h3><div className="route">{r.evacuation_route_dijkstra.join(' → ')}</div>
 <p>Route cost: <b className="cyan">{r.route_cost}</b></p>{r.actions.map((a,i)=><p className="step" key={i}>▸ {a}</p>)}</>:<p>Running…</p>}</div></section>}
function About(){return <section className="grid two">
 <div className="card aboutcard"><img className="avatar" src="/images/faisal.jpg" alt="M Faisal Khan"/><h2>M Faisal Khan</h2>
 <table><tbody><tr><td>Roll Number</td><td><b>BSAI-A-25-29</b></td></tr>
 <tr><td>Program</td><td>BS Artificial Intelligence · 3rd Semester · Section A</td></tr>
 <tr><td>Department</td><td>Department of Computer Science</td></tr>
 <tr><td>Supervisor</td><td><b>Muhammad Arshad</b></td></tr>
 <tr><td>Email</td><td>faisalkhan0033071@gmail.com</td></tr>
 <tr><td>Project</td><td>SMART CITY 360 — City Command Center</td></tr></tbody></table>
 <div className="rowbtns"><a className="btn primary" href="https://github.com/faisalkhan07-mf" target="_blank" rel="noreferrer">GitHub</a>
 <a className="btn" href="https://www.linkedin.com/in/m-faisal-khan-312941458/" target="_blank" rel="noreferrer">LinkedIn</a></div></div>
 <div className="card"><img className="unilogo" src="/images/university-logo.png" alt="University of Layyah"/>
 <h2>University of Layyah</h2><p>Data Structures implementation project. Every module is driven by a real structure written from scratch in <span className="mono">backend/dsa_engine.py</span>: queues dispatch emergencies, a hash table indexes records, heaps rank priorities, BST/AVL organise searchable data, and a weighted graph with BFS, DFS and Dijkstra powers the city map, crisis spread and evacuation routing.</p>
 <h3>Structures Used</h3><p className="mono">Array · Singly & Doubly Linked List · Stack · Queue · Circular Queue · Priority Queue · Hash Table (djb2) · Min/Max Heap · BST · AVL · Graph · BFS · DFS · Dijkstra · Sorting · Searching</p>
 <img className="sideimg" src="/images/hero.webp" alt="Smart city"/></div></section>}
