# Writes questions.rows.json: what the time zones of Python say. It counts minute by minute and knows nothing of Noon.
import json,random
from zoneinfo import ZoneInfo as Z
from datetime import datetime as D,timedelta as T,timezone as U
random.seed(11); zs=["Europe/Berlin","America/New_York","America/Los_Angeles","Asia/Tokyo","Europe/London","Australia/Lord_Howe","Asia/Kathmandu","Pacific/Apia","Pacific/Kiritimati","America/Sao_Paulo","Africa/Cairo","America/St_Johns","Asia/Kolkata","Europe/Kyiv","UTC","Pacific/Chatham","America/Santiago","America/Havana","Asia/Beirut","Africa/Casablanca"]
WD=["monday","tuesday","wednesday","thursday","friday","saturday","sunday"]
o={"zones":zs,"day":[],"at":[],"next":[],"quiet":[]}
iso=lambda d:int(d.timestamp()*1000); M=T(minutes=1)
def changes(z,a,b):
    r=[];t=D(a,1,1,tzinfo=U.utc);p=t.astimezone(Z(z)).utcoffset()
    while t.year<b:
        t+=T(hours=3);q=t.astimezone(Z(z)).utcoffset()
        if q!=p:r.append(t);p=q
    return r
hhmm=lambda m:"%02d:%02d"%(m//60,m%60)
for _ in range(20000):
    z=random.choice(zs);t=D(2010,1,1,tzinfo=U.utc)+T(milliseconds=random.randrange(18*365*86400000));o["day"].append([z,iso(t),t.astimezone(Z(z)).strftime("%Y-%m-%d")])
nch=0
for z in zs:
    ch=changes(z,2010,2028);nch+=len(ch)
    spots=[(c,True) for c in ch]+[(D(2010,2,1,tzinfo=U.utc)+T(minutes=random.randrange(17*365*1440)),False) for _ in range(25)]
    for c,_ in spots:
        c=c.replace(second=0,microsecond=0); base=c-T(days=3); N=60*24*7
        loc=[(base+M*i).astimezone(Z(z)).replace(tzinfo=None) for i in range(N)]
        first={}
        def at(day,m):
            w=D(day.year,day.month,day.day,m//60,m%60)
            k=(w)
            if k not in first: first[k]=next((i for i in range(N) if loc[i]>=w),None)
            return first[k]
        cd=c.astimezone(Z(z)).date()
        for e in(-1,0,1):
            for m in random.sample(range(1440),6)+[0,120,150,30,1439]:
                i=at(cd+T(days=e),m)
                if i: o["at"].append([z,(cd+T(days=e)).isoformat(),hhmm(m),iso(base+M*i)])
        for _ in range(8):
            n=1440*2+random.randrange(1440*2);m=random.choice([random.randrange(1440),random.randrange(0,240)])
            c2=[(at(cd+T(days=e),m)) for e in range(-3,5)];c2=[x for x in c2 if x is not None and x>n and x>0]
            if c2:o["next"].append([z,iso(base+M*n),hhmm(m),iso(base+M*min(c2))])
        for _ in range(12):
            n=1440*2+random.randrange(1440*2);a=random.choice([random.randrange(1440),1320,1380,random.randrange(0,240)]);b=random.choice([random.randrange(1440),480,random.randrange(0,240)])
            q=lambda i:(lambda x:(a<=x<b) if a<=b else (x>=a or x<b))(loc[i].hour*60+loc[i].minute)
            end=None
            if q(n):
                j=n+1
                while j<N and q(j):j+=1
                if j>=N:continue
                end=iso(base+M*j)
            o["quiet"].append([z,iso(base+M*n),hhmm(a),hhmm(b),end])
json.dump(o,open(__import__("os").path.join(__import__("os").path.dirname(__import__("os").path.abspath(__file__)),"questions.rows.json"),"w"));print(nch,"clock changes 2010-2027;",{k:len(v) for k,v in o.items()})
