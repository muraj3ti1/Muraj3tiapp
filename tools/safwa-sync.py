#!/usr/bin/env python3
"""يولّد ملف توقيت الكلمات ومنحنى الصوت لحلقة من «الطريق إلى صفوة الحفاظ».
الاستخدام (من مجلد المشروع):   python3 tools/safwa-sync.py ep01
المتطلبات: ffmpeg و node و numpy. يقرأ نص الأقسام من safwa.js وصوت الحلقة من data/safwa/<id>.mp3
ويكتب data/safwa/<id>.sync.json. الطريقة: كشف فترات التوقف الحقيقية في الصوت وربط حدود الجمل بها."""
import sys, os, subprocess, tempfile
EP = sys.argv[1] if len(sys.argv) > 1 else "ep01"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TMP = tempfile.mkdtemp()
RAW = os.path.join(TMP, "a.raw"); EPS = os.path.join(TMP, "eps.json")
subprocess.check_call(["ffmpeg","-v","error","-y","-i",os.path.join(ROOT,"data/safwa",EP+".mp3"),"-ac","1","-ar","16000","-f","s16le",RAW])
subprocess.check_call(["node","-e","const fs=require('fs');const s=fs.readFileSync(%r,'utf8');const c=s.slice(s.indexOf('var EPISODES'),s.indexOf('/* ========== أدوات'));fs.writeFileSync(%r,JSON.stringify(new Function(c+';return EPISODES;')()))" % (os.path.join(ROOT,"safwa.js"), EPS)])
import numpy as np, json, re, math
x=np.fromfile(RAW,dtype=np.int16).astype(np.float32)/32768
HI=os.path.join(TMP,"h.raw")
subprocess.check_call(["ffmpeg","-v","error","-y","-i",os.path.join(ROOT,"data/safwa",EP+".mp3"),"-af","highpass=f=1800,highpass=f=1800,lowpass=f=4500","-ac","1","-ar","16000","-f","s16le",HI])
xh=np.fromfile(HI,dtype=np.int16).astype(np.float32)/32768
fr=160;n=len(x)//fr
rms=np.sqrt((xh[:n*fr].reshape(n,fr)**2).mean(1)); db=20*np.log10(rms+1e-6)
thr=np.percentile(db,10)+6; sp=db>thr
i=0
while i<n:   # سدّ الفجوات الصغيرة داخل الكلمة أولًا
    j=i
    while j<n and sp[j]==sp[i]: j+=1
    if not sp[i] and i>0 and j-i<16: sp[i:j]=True
    i=j
# حذف الأصوات القصيرة المعزولة (نَفَس أو طَقّة) حتى لا تُحسب بداية جملة
i=0
while i<n:
    j=i
    while j<n and sp[j]==sp[i]: j+=1
    if sp[i] and j-i<50 and not sp[max(0,i-25):i].any() and not sp[j:j+25].any(): sp[i:j]=False
    i=j
MINP=16
pauses=[];i=0
while i<n:
    if not sp[i]:
        j=i
        while j<n and not sp[j]: j+=1
        if j-i>=MINP: pauses.append((i/100,j/100))
        i=j
    else: i+=1
pm=np.zeros(n,bool)
for a,b in pauses: pm[int(a*100):int(b*100)]=True
V=np.concatenate([[0],np.cumsum(~pm)])/100.0   # voiced seconds
def Vt(t): return V[min(max(int(round(t*100)),0),n)]
def Tv(v): # inverse
    k=int(np.searchsorted(V,v)); return min(max(k,0),n)/100.0
eps=[e for e in json.load(open(EPS)) if e['id']==EP]
AR=re.compile(r'[\u0621-\u064A]')
def weight(tok):
    if tok=='*': return 0
    L=len(AR.findall(tok)); w=L+1.0
    if '{' in tok or tok.startswith('{'): w*=1.0
    return w
STRONG=re.compile(r'[.؟!]["»}]*$'); WEAK=re.compile(r'[،؛:]["»}]*$')
out={'sections':[]}
for ep in eps:
  for si,sec in enumerate(ep['sections']):
    toks=sec['text'].split()
    # verse flag
    inv=False;vflag=[]
    for t in toks:
        if '{' in t: inv=True
        vflag.append(inv)
        if '}' in t: inv=False
    W=[weight(t)*(1.35 if v else 1) for t,v in zip(toks,vflag)]
    # clauses
    cl=[];cur=[]
    for k,t in enumerate(toks):
        cur.append(k)
        if t=='*' or STRONG.search(t) or WEAK.search(t):
            cl.append(cur);cur=[]
    if cur: cl.append(cur)
    # merge clauses with tiny weight into previous
    cw=[sum(W[k] for k in c) for c in cl]
    ctype=[2 if STRONG.search(toks[c[-1]]) else (1 if (WEAK.search(toks[c[-1]]) or toks[c[-1]]=='*') else 0) for c in cl]
    K=len(cl)
    s,e=sec['start'],sec['end']
    s=max(s,sec.get('voice',s))   # بداية كلام الشيخ الفعلية (بعد موسيقى المقدمة)
    P=[p for p in pauses if p[0]>=s+0.05 and p[1]<=e-0.0]
    M=len(P)
    Vp=[Vt(s)]+[Vt(p[0]) for p in P]+[Vt(e)]
    plen=[0]+[p[1]-p[0] for p in P]+[0]
    r=(Vp[-1]-Vp[0])/sum(cw)
    INF=1e18
    f=[[INF]*(M+2) for _ in range(K+1)];bk=[[None]*(M+2) for _ in range(K+1)]
    f[0][0]=0
    for i in range(1,K+1):
        for j in range(1,M+2):
            if j==M+1 and i!=K: continue
            if i==K and j!=M+1: continue
            for d in range(1,5):
                ip=i-d
                if ip<0: break
                Wb=sum(cw[ip:i]); 
                for jp in range(0,j):
                    if f[ip][jp]>=INF: continue
                    Vd=Vp[j]-Vp[jp]; exp=r*Wb
                    c=(Vd-exp)**2/(exp+0.4)
                    c+=1.2*sum(min(plen[q],1.0) for q in range(jp+1,j))
                    c+=1.0*(d-1)
                    if j<=M:
                        t=ctype[i-1]; lp=min(plen[j],1.2)
                        c-= (1.0 if t==2 else 0.5 if t==1 else 0.0)*lp
                    v=f[ip][jp]+c
                    if v<f[i][j]: f[i][j]=v;bk[i][j]=(ip,jp)
    # backtrack
    blocks=[];i,j=K,M+1
    while i>0:
        ip,jp=bk[i][j];blocks.append((ip,i,jp,j));i,j=ip,jp
    blocks.reverse()
    wt=[None]*len(toks)
    # voiced start/end of block in V axis
    for ip,i2,jp,j2 in blocks:
        v0,v1=Vp[jp],Vp[j2]
        idx=[k for c in cl[ip:i2] for k in c]
        tw=sum(W[k] for k in idx) or 1
        acc=0
        for k in idx:
            a=v0+(acc/tw)*(v1-v0);acc+=W[k];b=v0+(acc/tw)*(v1-v0)
            wt[k]=[round(Tv(a)+ (0 if jp==0 else 0),2),round(Tv(b),2)]
    # fix: start of block after pause should start at pause end
    for ip,i2,jp,j2 in blocks:
        idx=[k for c in cl[ip:i2] for k in c]
        if jp>0 and jp<=M: wt[idx[0]][0]=round(P[jp-1][1],2)
        if j2<=M: wt[idx[-1]][1]=round(P[j2-1][0],2)

    dbs=np.convolve(db,np.ones(3)/3,'same')
    def snap(t,lo,hi):
        f0=int(t*100);best=None;bs=-1e9
        for f in range(max(9,f0-18),min(n-10,f0+19)):
            if not(lo<f/100<hi): continue
            d=min(dbs[f-8:f].max(),dbs[f+1:f+9].max())-dbs[f]
            if d<3 or dbs[f]>dbs[f-1] or dbs[f]>dbs[f+1]: continue
            sc=d-abs(f-f0)/6
            if sc>bs: bs=sc;best=f/100
        return best
    for ip,i2,jp,j2 in blocks:
        idx=[k for c in cl[ip:i2] for k in c if toks[k]!='*']
        for q in range(len(idx)-1):
            a,b=idx[q],idx[q+1]
            lo=wt[a][0]+0.12;hi=wt[b][1]-0.12
            if hi<=lo: continue
            sn=snap(wt[a][1],lo,hi)
            if sn: wt[a][1]=wt[b][0]=round(sn,2)
    for k,t in enumerate(toks):
        if t=='*': wt[k]=[wt[k-1][1],wt[k-1][1]]
        if wt[k][1]<wt[k][0]: wt[k][1]=wt[k][0]
    print(sec['title'],'clauses',K,'pauses',M,'rate %.3f'%r,'cost %.1f'%f[K][M+1],'blocks',len(blocks),'multi',sum(1 for b in blocks if b[1]-b[0]>1))
    out['sections'].append({'n':len(toks),'w':wt})
# envelope 20 fps
fe=int(16000/20); ne=len(x)//fe
e=np.sqrt((x[:ne*fe].reshape(ne,fe)**2).mean(1)); ed=20*np.log10(e+1e-6)
env=np.clip((ed+42)/30,0,1)
for ep in eps: env[:int(ep['sections'][0].get('voice',0)*20)]=0   # لا يتحرك الفم أثناء الموسيقى
env=np.round(env*99).astype(int).tolist()
out['env']=env;out['fps']=20
json.dump(out,open(os.path.join(ROOT,'data/safwa',EP+'.sync.json'),'w'),separators=(',',':'))
