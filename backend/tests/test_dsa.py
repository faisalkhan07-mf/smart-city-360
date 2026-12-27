import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from dsa_engine import run_structure, city_graph, AVL, HashTable

def test_bst_inorder_sorted():
    assert run_structure("bst",[50,30,70,20,40],40)["result"]["inorder"]==[20,30,40,50,70]
def test_avl_balanced_rotations():
    r=run_structure("avl",[10,20,30,40,50,60,70],50)["result"]
    assert r["inorder"]==[10,20,30,40,50,60,70] and r["found"] and r["rotations"]>0
def test_priority_order():
    assert run_structure("priority",[5,1,3,2,4])["result"]["served_order"]==[1,2,3,4,5]
def test_hash_lookup():
    ht=HashTable();ht.put("Central");assert ht.get("Central")=="Central"
def test_dijkstra_route():
    path,dist=city_graph().dijkstra("Central","Station")
    assert path[0]=="Central" and path[-1]=="Station" and dist>0
def test_queue_fifo():
    r=run_structure("queue",["A","B","C"])["result"];assert r["dequeued"]=="A"
def test_stack_lifo():
    r=run_structure("stack",["A","B","C"])["result"];assert r["popped"]=="C"
def test_sort_search():
    assert run_structure("sort:merge",[9,3,7,1])["result"]["sorted"]==[1,3,7,9]
    assert run_structure("search",[9,3,7,1],7)["result"]["search_index"]==2
def test_api_health_and_dashboard(tmp_path, monkeypatch):
    import main
    assert main.health()["ok"]
    d=main.dashboard();assert d["parking_free"]>0 and d["alerts"]
