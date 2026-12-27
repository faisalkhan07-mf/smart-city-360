"""Data structures implemented from scratch for SMART CITY 360."""
import heapq
from collections import deque

class Node:
    __slots__=("value","next","prev")
    def __init__(self,v): self.value=v; self.next=None; self.prev=None

class SinglyLinkedList:
    def __init__(self): self.head=None
    def append(self,v):
        n=Node(v)
        if not self.head: self.head=n; return
        c=self.head
        while c.next: c=c.next
        c.next=n
    def to_list(self):
        out=[];c=self.head
        while c: out.append(c.value);c=c.next
        return out
    def search(self,v): return self.to_list().index(v) if v in self.to_list() else -1

class DoublyLinkedList(SinglyLinkedList):
    def append(self,v):
        n=Node(v)
        if not self.head: self.head=n; return
        c=self.head
        while c.next: c=c.next
        c.next=n; n.prev=c

class Stack:
    def __init__(self): self.items=[]
    def push(self,v): self.items.append(v)
    def pop(self): return self.items.pop() if self.items else None

class Queue:
    def __init__(self): self.items=deque()
    def enqueue(self,v): self.items.append(v)
    def dequeue(self): return self.items.popleft() if self.items else None

class CircularQueue:
    def __init__(self,cap=8): self.buf=[None]*cap;self.cap=cap;self.front=0;self.size=0
    def enqueue(self,v):
        if self.size==self.cap: raise OverflowError("full")
        self.buf[(self.front+self.size)%self.cap]=v;self.size+=1
    def dequeue(self):
        if not self.size: return None
        v=self.buf[self.front];self.buf[self.front]=None;self.front=(self.front+1)%self.cap;self.size-=1;return v
    def to_list(self): return [self.buf[(self.front+i)%self.cap] for i in range(self.size)]

class HashTable:
    def __init__(self,cap=16): self.cap=cap;self.buckets=[[] for _ in range(cap)]
    def _hash(self,k):
        h=5381
        for ch in str(k): h=((h<<5)+h+ord(ch))&0xffffffff
        return h%self.cap
    def put(self,k,v=None):
        b=self.buckets[self._hash(k)]
        for i,(key,_) in enumerate(b):
            if key==k: b[i]=(k,v if v is not None else k);return
        b.append((k,v if v is not None else k))
    def get(self,k):
        for key,val in self.buckets[self._hash(k)]:
            if key==k: return val
        return None
    def stats(self):
        sizes=[len(b) for b in self.buckets]
        return {"buckets":sizes,"load_factor":round(sum(sizes)/self.cap,3),"max_chain":max(sizes or [0])}

class BSTNode:
    __slots__=("value","left","right","height")
    def __init__(self,v): self.value=v;self.left=None;self.right=None;self.height=1

class BST:
    def __init__(self): self.root=None
    def insert(self,v): self.root=self._ins(self.root,v)
    def _ins(self,n,v):
        if not n: return BSTNode(v)
        if v<n.value: n.left=self._ins(n.left,v)
        elif v>n.value: n.right=self._ins(n.right,v)
        return n
    def inorder(self,n=None,out=None):
        if out is None: n,out=self.root,[]
        if n: self.inorder(n.left,out);out.append(n.value);self.inorder(n.right,out)
        return out
    def search(self,v):
        n=self.root
        while n:
            if v==n.value: return True
            n=n.left if v<n.value else n.right
        return False

class AVL(BST):
    def __init__(self): super().__init__();self.rotations=0
    def _h(self,n): return n.height if n else 0
    def _upd(self,n): n.height=1+max(self._h(n.left),self._h(n.right))
    def _bal(self,n): return self._h(n.left)-self._h(n.right) if n else 0
    def _rot_r(self,y):
        x=y.left;t=x.right;x.right=y;y.left=t;self._upd(y);self._upd(x);self.rotations+=1;return x
    def _rot_l(self,x):
        y=x.right;t=y.left;y.left=x;x.right=t;self._upd(x);self._upd(y);self.rotations+=1;return y
    def _ins(self,n,v):
        if not n: return BSTNode(v)
        if v<n.value: n.left=self._ins(n.left,v)
        elif v>n.value: n.right=self._ins(n.right,v)
        else: return n
        self._upd(n);b=self._bal(n)
        if b>1 and v<n.left.value: return self._rot_r(n)
        if b<-1 and v>n.right.value: return self._rot_l(n)
        if b>1 and v>n.left.value: n.left=self._rot_l(n.left);return self._rot_r(n)
        if b<-1 and v<n.right.value: n.right=self._rot_r(n.right);return self._rot_l(n)
        return n

class Graph:
    def __init__(self): self.adj={}
    def add_edge(self,a,b,w):
        self.adj.setdefault(a,[]).append((b,w));self.adj.setdefault(b,[]).append((a,w))
    def bfs(self,start):
        seen={start};q=deque([start]);out=[]
        while q:
            n=q.popleft();out.append(n)
            for m,_ in self.adj.get(n,[]):
                if m not in seen: seen.add(m);q.append(m)
        return out
    def dfs(self,start):
        seen=set();out=[]
        def go(n):
            seen.add(n);out.append(n)
            for m,_ in self.adj.get(n,[]):
                if m not in seen: go(m)
        go(start);return out
    def dijkstra(self,start,goal):
        dist={start:0};prev={};pq=[(0,start)];seen=set()
        while pq:
            d,n=heapq.heappop(pq)
            if n in seen: continue
            seen.add(n)
            if n==goal: break
            for m,w in self.adj.get(n,[]):
                nd=d+w
                if nd<dist.get(m,10**9): dist[m]=nd;prev[m]=n;heapq.heappush(pq,(nd,m))
        if goal not in dist: return [],None
        path=[goal]
        while path[-1]!=start: path.append(prev[path[-1]])
        return path[::-1],dist[goal]

def city_graph():
    g=Graph()
    for a,b,w in [("North","Bypass",4),("North","Central",5),("Bypass","East",6),("Central","Hospital",3),
      ("Hospital","East",4),("Central","Old City",4),("Old City","Bazaar",3),("Bazaar","North",7),
      ("Central","South",5),("South","University",3),("University","Old City",6),("East","Station",4),
      ("Station","South",6),("Central","East",7),("Hospital","Bypass",5)]:
        g.add_edge(a,b,w)
    return g

def merge_sort(a):
    if len(a)<=1: return a
    m=len(a)//2;l=merge_sort(a[:m]);r=merge_sort(a[m:]);out=[];i=j=0
    while i<len(l) and j<len(r):
        if l[i]<=r[j]: out.append(l[i]);i+=1
        else: out.append(r[j]);j+=1
    return out+l[i:]+r[j:]

def quick_sort(a):
    if len(a)<=1: return a
    p=a[len(a)//2];return quick_sort([x for x in a if x<p])+[x for x in a if x==p]+quick_sort([x for x in a if x>p])

def run_structure(structure,values,target=None):
    s=structure;steps=[];result={}
    if s=="array":
        result={"list":values,"search_index":values.index(target) if target in values else -1}
        steps=["Append each value; index access is O(1)."];comp="Access O(1) · Search O(n) · Space O(n)"
    elif s in ("singly","doubly"):
        ll=SinglyLinkedList() if s=="singly" else DoublyLinkedList()
        for v in values: ll.append(v)
        result={"list":ll.to_list(),"search_index":ll.search(target)};steps=["Append by traversing to the tail."];comp="Search O(n) · Insert tail O(n) · Space O(n)"
    elif s=="stack":
        st=Stack()
        for v in values: st.push(v)
        result={"popped":st.pop(),"top_first":st.items[::-1]};steps=["Push all values, then pop the top (LIFO)."];comp="Push/Pop O(1) · Space O(n)"
    elif s=="queue":
        q=Queue()
        for v in values: q.enqueue(v)
        result={"dequeued":q.dequeue(),"front_first":list(q.items)};steps=["Enqueue all, dequeue the front (FIFO)."];comp="Enqueue/Dequeue O(1) · Space O(n)"
    elif s=="circular":
        q=CircularQueue(max(8,len(values)+1))
        for v in values: q.enqueue(v)
        result={"dequeued":q.dequeue(),"front_first":q.to_list()};steps=["Rear index wraps with modulo arithmetic."];comp="Enqueue/Dequeue O(1) · Space O(capacity)"
    elif s=="priority":
        pq=[]
        for i,v in enumerate(values): heapq.heappush(pq,(v,i))
        result={"served_order":[heapq.heappop(pq)[0] for _ in range(len(pq))]};steps=["Heap serves the smallest priority first."];comp="Insert/Extract O(log n) · Space O(n)"
    elif s=="hash":
        ht=HashTable()
        for v in values: ht.put(v)
        result={"lookup":ht.get(target) if target is not None else None,"stats":ht.stats()};steps=["djb2 hash chooses a bucket; collisions chain."];comp="Average lookup O(1) · Space O(n)"
    elif s in ("minheap","maxheap"):
        nums=[v for v in values if isinstance(v,(int,float))]
        h=[v if s=="minheap" else -v for v in nums];heapq.heapify(h)
        result={"extracted_order":[(heapq.heappop(h) if s=="minheap" else -heapq.heappop(h)) for _ in range(len(h))]}
        steps=["Heapify, then repeatedly extract the root."];comp="Extract O(log n) · Build O(n) · Space O(n)"
    elif s in ("bst","avl"):
        tree=AVL() if s=="avl" else BST()
        for v in values:
            if isinstance(v,(int,float)): tree.insert(v)
        result={"inorder":tree.inorder(),"found":tree.search(target) if isinstance(target,(int,float)) else None}
        if s=="avl": result["rotations"]=tree.rotations
        steps=["Insert by comparison; inorder traversal gives sorted order."];comp=("Search/Insert O(log n) balanced" if s=="avl" else "Average O(log n), worst O(n)")+" · Space O(n)"
    elif s in ("graph","bfs","dfs","dijkstra"):
        g=city_graph();start=str(values[0]) if values else "Central";goal=str(target or "Station")
        path,dist=g.dijkstra(start,goal)
        result={"bfs":g.bfs(start),"dfs":g.dfs(start),"shortest_path":path,"distance":dist}
        steps=["Graph is weighted and undirected; Dijkstra settles cheapest zone first."];comp="BFS/DFS O(V+E) · Dijkstra O((V+E) log V)"
    elif s.startswith("sort:"):
        nums=[v for v in values if isinstance(v,(int,float))]
        kind=s.split(":")[1]
        result={"sorted":merge_sort(nums) if kind=="merge" else quick_sort(nums) if kind=="quick" else sorted(nums)}
        steps=[f"{kind.title()} sort executed on the given values."];comp="O(n log n) average · Space varies"
    elif s=="search":
        nums=sorted([v for v in values if isinstance(v,(int,float))])
        lo,hi,idx=0,len(nums)-1,-1
        while lo<=hi:
            m=(lo+hi)//2
            if nums[m]==target: idx=m;break
            if nums[m]<target: lo=m+1
            else: hi=m-1
        result={"sorted":nums,"search_index":idx};steps=["Binary search halves the sorted range each step."];comp="Binary O(log n) · Linear O(n)"
    else:
        raise ValueError(f"Unknown structure {s}")
    return {"structure":s,"description":f"{s} executed for real in backend/dsa_engine.py.","complexity":comp,"steps":steps,"result":result}
