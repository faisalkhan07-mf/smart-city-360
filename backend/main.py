import csv, io, os, sqlite3
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import PlainTextResponse
from pydantic import BaseModel
from dsa_engine import city_graph, run_structure

DB=os.path.join(os.path.dirname(__file__),"smartcity.db")
MODULES=["traffic","parking","emergencies","complaints","waste","energy"]
SEED={
"traffic":[("College Road Junction","Central","Congested",2,82,"Peak-hour flow"),("Main Bazaar Crossing","Old City","Slow",3,68,"Market traffic"),("Bypass Interchange","East","Flowing",5,34,"Clear")],
"parking":[("Central Plaza Parking","Central","Open",3,240,"Free slots"),("University Parking","South","Open",4,96,"Free slots"),("Station Parking","East","Nearly Full",2,18,"Free slots")],
"emergencies":[("Ambulance — College Road","Central","Dispatched",1,7,"ETA minutes"),("Fire tender — Old City","Old City","On Scene",1,4,"ETA minutes"),("Rescue — Bypass","East","Dispatched",2,11,"ETA minutes")],
"complaints":[("Street lights out","North","Open",2,340,"Affected citizens"),("Water pressure low","South","In Progress",3,520,"Affected citizens"),("Road pothole","Central","Open",2,180,"Affected citizens")],
"waste":[("Route A — Central","Central","Collecting",3,64,"Progress %"),("Route B — Old City","Old City","Scheduled",4,20,"Progress %"),("Recycling Point East","East","Open",5,88,"Progress %")],
"energy":[("North Feeder","North","High Load",2,91,"Load %"),("Central Grid","Central","Normal",4,63,"Load %"),("Solar Plant South","South","Generating",5,47,"Load %")],
}
NODES=[("Central",410,300),("Old City",210,360),("North",410,110),("South",410,500),("East",620,300),
("University",255,520),("Hospital",530,205),("Station",670,430),("Bazaar",130,215),("Bypass",580,95)]

def db():
    c=sqlite3.connect(DB);c.row_factory=sqlite3.Row;return c
def init():
    c=db();c.execute("CREATE TABLE IF NOT EXISTS records(id INTEGER PRIMARY KEY,module TEXT,title TEXT,zone TEXT,status TEXT,priority INT,value INT,detail TEXT)")
    if c.execute("SELECT COUNT(*) FROM records").fetchone()[0]==0:
        for m,rows in SEED.items():
            c.executemany("INSERT INTO records(module,title,zone,status,priority,value,detail) VALUES(?,?,?,?,?,?,?)",
                [(m,*r) for r in rows])
    c.commit();c.close()
init()
app=FastAPI(title="SMART CITY 360")
app.add_middleware(CORSMiddleware,allow_origins=["*"],allow_methods=["*"],allow_headers=["*"])

class Record(BaseModel):
    title:str;zone:str="Central";status:str="Open";priority:int=3;value:int=50;detail:str=""
class DsaReq(BaseModel):
    structure:str;values:list=[];target:object=None;extra:int=99
class CrisisReq(BaseModel):
    scenario:str="flood";origin:str="Old City";severity:int=3

def rows(module=None):
    c=db();q="SELECT * FROM records"+(" WHERE module=?" if module else "")+" ORDER BY priority,id"
    out=[dict(r) for r in c.execute(q,(module,) if module else ())];c.close();return out

@app.get("/api/health")
def health(): return {"ok":True,"app":"SMART CITY 360"}
@app.post("/api/reset")
def reset():
    c=db();c.execute("DELETE FROM records");c.commit();c.close();init();return {"ok":True}
@app.get("/api/dashboard")
def dashboard():
    allr=rows();by={m:[r for r in allr if r["module"]==m] for m in MODULES}
    return {"avg_traffic":round(sum(r["value"] for r in by["traffic"])/max(1,len(by["traffic"]))),
      "parking_free":sum(r["value"] for r in by["parking"]),"open_complaints":len(by["complaints"]),
      "energy_peak":max([r["value"] for r in by["energy"]],default=0),
      "counts":{m:len(v) for m,v in by.items()},"alerts":sorted(allr,key=lambda r:r["priority"])[:5]}
@app.get("/api/{module}")
def get_module(module:str):
    if module not in MODULES: raise HTTPException(404,"module")
    return rows(module)
@app.post("/api/{module}")
def add(module:str,rec:Record):
    if module not in MODULES: raise HTTPException(404,"module")
    c=db();cur=c.execute("INSERT INTO records(module,title,zone,status,priority,value,detail) VALUES(?,?,?,?,?,?,?)",
        (module,rec.title,rec.zone,rec.status,rec.priority,rec.value,rec.detail));c.commit();c.close()
    return {"id":cur.lastrowid}
@app.put("/api/{module}/{rid}")
def update(module:str,rid:int,rec:Record):
    c=db();c.execute("UPDATE records SET title=?,zone=?,status=?,priority=?,value=?,detail=? WHERE id=? AND module=?",
        (rec.title,rec.zone,rec.status,rec.priority,rec.value,rec.detail,rid,module));c.commit();c.close();return {"ok":True}
@app.delete("/api/{module}/{rid}")
def delete(module:str,rid:int):
    c=db();c.execute("DELETE FROM records WHERE id=? AND module=?",(rid,module));c.commit();c.close();return {"ok":True}
@app.get("/api/export/{module}.csv")
def export(module:str):
    buf=io.StringIO();w=csv.DictWriter(buf,fieldnames=["id","module","title","zone","status","priority","value","detail"]);w.writeheader();w.writerows(rows(module))
    return PlainTextResponse(buf.getvalue(),media_type="text/csv")
@app.get("/api/citymap/graph")
def graph(start:str="Central",goal:str="Station"):
    g=city_graph();path,dist=g.dijkstra(start,goal);edges=[];seen=set()
    for a,ns in g.adj.items():
        for b,w in ns:
            if (b,a) not in seen: edges.append({"from":a,"to":b,"weight":w});seen.add((a,b))
    return {"nodes":[{"id":n,"x":x,"y":y} for n,x,y in NODES],"edges":edges,"path":path,"distance":dist,"bfs":g.bfs(start)}
@app.post("/api/dsa/run")
def dsa(req:DsaReq):
    try: return run_structure(req.structure,req.values,req.target)
    except Exception as e: raise HTTPException(400,str(e))
@app.get("/api/analytics/summary")
def analytics():
    allr=rows();zones={}
    for r in allr: zones[r["zone"]]=zones.get(r["zone"],0)+(6-r["priority"])*10+r["value"]//10
    pri={}
    for r in allr: pri[str(r["priority"])]=pri.get(str(r["priority"]),0)+1
    return {"zone_load":sorted([{"zone":z,"load":v} for z,v in zones.items()],key=lambda x:-x["load"]),
      "traffic_sorted":sorted(r["value"] for r in allr if r["module"]=="traffic"),
      "priority_distribution":pri,"module_counts":{m:len(rows(m)) for m in MODULES}}
@app.get("/api/decision/recommend")
def decision():
    a=analytics();ranked=[{"zone":z["zone"],"score":z["load"],
      "action":"Deploy teams here first" if i==0 else "Monitor and prepare support"} for i,z in enumerate(a["zone_load"])]
    return {"method":"Weighted live score: urgency, congestion, load and backlog.","ranked_zones":ranked}
@app.post("/api/crisis/simulate")
def crisis(req:CrisisReq):
    g=city_graph();path,cost=g.dijkstra(req.origin,"Hospital")
    return {"scenario":req.scenario,"origin":req.origin,"severity":req.severity,
      "estimated_people":req.severity*4200,"affected_zones_bfs":g.bfs(req.origin)[:3+req.severity],
      "evacuation_route_dijkstra":path,"route_cost":cost,
      "actions":["Alert citizens in affected zones","Dispatch nearest rescue teams","Open evacuation route to Hospital","Monitor live dashboard"]}
