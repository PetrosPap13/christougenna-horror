# Βάφει ρούχα πάνω στις εικόνες του σώματος: κάθε τρίγωνο παίρνει ρούχο ανάλογα με το κόκαλο που το κινεί.
import json,sys,struct,numpy as np,cv2,os
src,who=sys.argv[1],sys.argv[2]
g=json.load(open(f'{src}/Superhero_{who}_FullBody.gltf'));buf=open(f"{src}/{g['buffers'][0]['uri']}",'rb').read()
CT={5120:'b',5121:'B',5122:'h',5123:'H',5125:'I',5126:'f'};NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
def acc(i):
    a=g['accessors'][i];bv=g['bufferViews'][a['bufferView']];n=NC[a['type']];dt=np.dtype('<'+CT[a['componentType']])
    off=bv.get('byteOffset',0)+a.get('byteOffset',0);st=bv.get('byteStride',dt.itemsize*n)
    raw=np.frombuffer(buf,np.uint8,count=st*(a['count']-1)+dt.itemsize*n,offset=off)
    out=np.lib.stride_tricks.as_strided(raw,shape=(a['count'],dt.itemsize*n),strides=(st,1))
    arr=np.ascontiguousarray(out).view(dt).reshape(a['count'],n).astype(np.float64)
    if a.get('normalized'): arr/= {5121:255,5123:65535}[a['componentType']]
    return arr
names=[g['nodes'][j]['name'] for j in g['skins'][0]['joints']]
def cls(n):
    if n in('Head','neck_01'):return 0            # δέρμα
    if n.startswith(('hand','index','middle','pinky','ring','thumb')):return 0
    if n.startswith(('foot','ball')):return 3      # παπούτσια
    if n.startswith(('thigh','calf')) or n=='pelvis':return 2  # παντελόνι
    return 1                                        # μπλούζα
jc=np.array([cls(n) for n in names])
prim=[p for m in g['meshes'] for p in m['primitives'] if 'Superhero' in g['materials'][p['material']]['name']][0]
uv=acc(prim['attributes']['TEXCOORD_0']);J=acc(prim['attributes']['JOINTS_0']).astype(int);W=acc(prim['attributes']['WEIGHTS_0']);idx=acc(prim['indices']).astype(int).reshape(-1,3)
vw=np.zeros((len(uv),4));
for k in range(4): np.add.at(vw,(np.arange(len(uv)),jc[J[:,k]]),W[:,k])
mat=[m for m in g['materials'] if 'Superhero' in m['name']][0];imgs=g['images'];tex=g['textures']
def path(ti): return f"{src}/{imgs[tex[ti]['source']]['uri']}"
bp,npth,rp=path(mat['pbrMetallicRoughness']['baseColorTexture']['index']),path(mat['normalTexture']['index']),path(mat['pbrMetallicRoughness']['metallicRoughnessTexture']['index'])
base=cv2.imread(bp,cv2.IMREAD_COLOR);H,Wd=base.shape[:2];S=4
lab=np.full((H,Wd),255,np.uint8)
tri=vw[idx].sum(1).argmax(1)
for c in (0,1,2,3):
    pts=[np.round(uv[t]*[Wd*S,H*S]).astype(np.int32) for t in idx[tri==c]]
    cv2.fillPoly(lab,pts,int(c),shift=2) if False else [cv2.fillConvexPoly(lab,(uv[t]*[Wd,H]*4).astype(np.int32),int(c),shift=2) for t in idx[tri==c]]
# γέμισμα των κενών ανάμεσα στα νησιά UV με το κοντινότερο ρούχο, για να μη φαίνονται ραφές
known=(lab!=255).astype(np.uint8);_,nn=cv2.distanceTransformWithLabels(1-known,cv2.DIST_L2,3,labelType=cv2.DIST_LABEL_PIXEL)
ys,xs=np.nonzero(known);lut=np.zeros(nn.max()+1,np.uint8);lut[nn[ys,xs]]=lab[ys,xs];lab=lut[nn]
gray=cv2.cvtColor(base,cv2.COLOR_BGR2GRAY).astype(np.float32)/255.;gray=cv2.GaussianBlur(gray,(0,0),6);shade=np.clip(0.9+0.25*(gray-gray.mean()),0.8,1.02)[...,None]
rng=np.random.default_rng(3);weave=cv2.GaussianBlur(rng.normal(0,1,(H,Wd)).astype(np.float32),(0,0),0.8)[...,None]*0.035+1
# Πουλόβερ και παντελόνι βάφονται ουδέτερο γκρι (τιμή 205): το χρώμα τους το δίνει το παιχνίδι την ώρα που
# τρέχει, με βάση τον χάρτη hero_mask. Τα παπούτσια μένουν μαύρα.
COL={1:(205,205,205),2:(205,205,205),3:(22,20,20)}
out=base.astype(np.float32);nrm=cv2.imread(npth,cv2.IMREAD_COLOR).astype(np.float32);rough=cv2.imread(rp,cv2.IMREAD_COLOR).astype(np.float32)
if nrm.shape[:2]!=(H,Wd): nrm=cv2.resize(nrm,(Wd,H))
if rough.shape[:2]!=(H,Wd): rough=cv2.resize(rough,(Wd,H))
flat=np.array([255,128,128],np.float32)  # BGR της επίπεδης κανονικής
for c,col in COL.items():
    m=cv2.GaussianBlur((lab==c).astype(np.float32),(0,0),1.2)[...,None]
    out=out*(1-m)+(np.array(col,np.float32)*(1.0 if c!=3 else 2.1)*shade*weave)*m
    nrm=nrm*(1-m*0.8)+flat*(m*0.8)
    r=rough.copy();r[...,1]=235 if c!=3 else 150;rough=rough*(1-m)+r*m
cv2.imwrite(bp,np.clip(out,0,255).astype(np.uint8));cv2.imwrite(npth,np.clip(nrm,0,255).astype(np.uint8));cv2.imwrite(rp,np.clip(rough,0,255).astype(np.uint8))
print(who,'texels per class',[int((lab==c).sum()) for c in range(4)],os.path.basename(bp))
cv2.imwrite(f'/tmp/ubc/dress/mask_{who}.png',cv2.resize((lab.astype(np.uint8)*85),(1024,1024),interpolation=cv2.INTER_NEAREST))
cv2.imwrite(f'/tmp/ubc/dress/preview_{who}.jpg',cv2.resize(np.clip(out,0,255).astype(np.uint8),(512,512)))
