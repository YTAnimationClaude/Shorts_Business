# Per-video metrics table from the hub's uploads lines (learn job, ideas/AUTOMATION.md step 2).
# usage: research/metrics/compute.py <uploads.txt> <snapshot time UTC ISO> <out.tsv>
# BOARD_DIR = a folder of board idea JSON files (ArtifactData list with out_dir), for the series; optional.
import json,glob,re,os,sys,datetime as dt
src=sys.argv[1]; asof=dt.datetime.fromisoformat(sys.argv[2].replace('Z','+00:00'))
up={};st={};tx={}
for l in open(src):
    p=l.rstrip('\n').split('\t')
    if p[0]=='UPLOAD': up[p[1]]=p[2:]
    elif p[0]=='STATS': st[p[1]]=dict(kv.split('=') for kv in p[2:])
    elif p[0]=='TEXT': tx[p[1]]=json.loads(p[2])
id2slug={}
for f in glob.glob('videos/*/published.json'):
    d=json.load(open(f)); y=d.get('youtube',{})
    if y.get('id'): id2slug[y['id']]=f.split('/')[1]
for l in open('videos/CATALOG.md'):
    m=re.search(r'\| (\S+) \|.*youtube\.com/shorts/([\w-]+)',l)
    if m: id2slug.setdefault(m.group(2),m.group(1).strip())
board={os.path.basename(f)[:-5]:json.load(open(f)) for f in glob.glob(os.environ.get('BOARD_DIR','board/ideas')+'/*.json')}
def secs(iso):
    m=re.match(r'PT(?:(\d+)M)?(?:(\d+)S)?',iso); return int(m.group(1) or 0)*60+int(m.group(2) or 0)
rows=[]
for vid,(date,priv,length,title) in up.items():
    rel=dt.datetime.fromisoformat(date.replace('Z','+00:00'))
    age=(asof-rel).total_seconds()/86400
    if age<=0: continue
    s=st.get(vid,{}); v=int(s.get('views',0)); lk=int(s.get('likes',0)); c=int(s.get('comments',0))
    slug=id2slug.get(vid,'?'); b=board.get(slug,{})
    cet=(rel+dt.timedelta(hours=1))
    series=b.get('series','')
    if not series:
        try: series=json.load(open(f'videos/{slug}/script.json')).get('series','')
        except Exception: pass
    rows.append(dict(id=vid,slug=slug,released=date,slot=cet.strftime('%H:%M'),weekday=cet.strftime('%a'),age_days=round(age,2),secs=secs(length),views=v,likes=lk,comments=c,vpd=round(v/age,1),likes_per100=round(100*lk/v,2) if v else 0,series=series,title=title))
rows.sort(key=lambda r:-r['vpd'])
cols=['id','slug','released','slot','weekday','age_days','secs','views','likes','comments','vpd','likes_per100','series','title']
out=sys.argv[3]
with open(out,'w') as f:
    f.write('# snapshot of '+sys.argv[2]+' (from the hub uploads run log)\n'); f.write('\t'.join(cols)+'\n')
    for r in rows: f.write('\t'.join(str(r[c]) for c in cols)+'\n')
for r in rows: print(r['vpd'],r['views'],r['likes'],r['age_days'],r['secs'],r['slot'],r['weekday'],r['series'][:18],r['slug'],'|',r['title'])
