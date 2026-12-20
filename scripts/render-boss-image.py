#!/usr/bin/env python3
"""DST anim 의 한 프레임을 PNG 로 합성한다 — 보스 이미지용 (#238).

사용법 (레포 루트에서, Pillow·numpy 가 있는 python 으로):
  python3 scripts/render-boss-image.py <out.png> <bank> <anim> <anim zip,...> <build zip,...> [facing] [frame]
  build 를 여러 개 주면 뒤의 것이 같은 심볼을 덮는다(게임의 AddOverrideBuild).
  bank·build·anim 이름은 screens/redux/scrapbookdata.lua 의 그 보스 줄에 있다.
예:
  ... public/images/bosses/toadstool_dark.png toadstool idle toadstool_basic toadstool_dark_build
  ... public/images/bosses/stalker.png stalker idle stalker_basic stalker_shadow_build,stalker_cave_build
  ... public/images/bosses/stalker_forest.png stalker_forest idle stalker_forest stalker_shadow_build,stalker_forest_build
"""
import sys,struct,zipfile,glob,os,importlib.util
import numpy as np
from PIL import Image
sp=importlib.util.spec_from_file_location('m','scripts/extract-skin-icons.py');m=importlib.util.module_from_spec(sp);sp.loader.exec_module(m)
A=glob.glob(os.path.expanduser('~/Library/Application Support/Steam/steamapps/common/Don*Together/dontstarve_steam.app/Contents/data/anim'))[0]
class R:
    def __init__(s,b): s.b=b;s.o=0
    def u(s,f):
        r=struct.unpack_from('<'+f,s.b,s.o);s.o+=struct.calcsize('<'+f);return r if len(r)>1 else r[0]
    def s(s):
        n=s.u('i');r=s.b[s.o:s.o+n].decode();s.o+=n;return r
def strings(r):
    d={}
    for _ in range(r.u('i')):
        k=r.u('I');d[k]=r.s()
    return d
def build(name):
    z=zipfile.ZipFile(f'{A}/{name}.zip');r=R(z.read('build.bin'));assert r.b[:4]==b'BILD';r.o=4
    ver,ns,nf=r.u('iii');bn=r.s();mats=[r.s() for _ in range(r.u('i'))]
    tex=[m.decode_ktex(z.read(t)) for t in mats];sy={}
    for _ in range(ns):
        k,n=r.u('Ii');fs=[]
        for _ in range(n): fs.append(r.u('iiffffii'))
        sy[k]=fs
    nv=r.u('i');V=np.frombuffer(r.b,'<f4',nv*6,r.o).reshape(-1,6);r.o+=nv*24
    st=strings(r);print(name,ver,bn,[t.size for t in tex],len(sy))
    return {k:(fs,V,tex) for k,fs in sy.items()},st
def anims(name):
    z=zipfile.ZipFile(f'{A}/{name}.zip')
    if 'anim.bin' not in z.namelist(): return []
    r=R(z.read('anim.bin'));assert r.b[:4]==b'ANIM';r.o=4
    ver,a,b,c,n=r.u('iiiii');out=[]
    for _ in range(n):
        nm=r.s();fc=r.u('B');bk=r.u('I');fr=r.u('f');fl=[]
        for _ in range(r.u('i')):
            r.u('ffff')
            for _ in range(r.u('i')): r.u('I')
            fl.append([r.u('IiIfffffff') for _ in range(r.u('i'))])
        out.append((nm,fc,bk,fl))
    st=strings(r);return [(nm,fc,st.get(bk,bk),fl,st) for nm,fc,bk,fl in out]
out,bank,an,az,bz=sys.argv[1:6];face=int(sys.argv[6]) if len(sys.argv)>6 else None;fi=int(sys.argv[7]) if len(sys.argv)>7 else 0
al=[a for x in az.split(',') for a in anims(x)]
c=[a for a in al if a[0]==an and str(a[2]).lower()==bank]
print('candidates',[(a[0],a[1],a[2],len(a[3])) for a in c] or sorted({(a[0],a[2]) for a in al})[:60])
a=next(x for x in c if face is None or x[1]&face);S={}
for x in bz.split(','): S.update(build(x)[0])
tris=[]
for e in sorted(a[3][fi],key=lambda e:e[9],reverse=True):
    k,f,ly,A_,B_,C_,D_,tx,ty,z=e
    if k not in S: print('missing symbol',a[4].get(k,k),'layer',a[4].get(ly,ly));continue
    fs,V,tex=S[k];fr=next((q for q in fs if q[0]<=f<q[0]+q[1]),None)
    if fr is None: print('missing frame',a[4].get(k,k),f);continue
    v=V[fr[6]:fr[6]+fr[7]]
    tris.append((np.c_[A_*v[:,0]+C_*v[:,1]+tx,B_*v[:,0]+D_*v[:,1]+ty],v[:,3],v[:,4],v[:,5],tex))
P=np.concatenate([t[0] for t in tris]);lo=np.floor(P.min(0))-2;W,H=(np.ceil(P.max(0))+2-lo).astype(int)
cv=np.zeros((H,W,4))
for p,u,vv,w,tex in tris:
    p=p-lo
    lay=np.zeros((H,W,4))
    for i in range(0,len(p),3):
        T=p[i:i+3];im=np.asarray(tex[int(round(w[i]))]).astype(float)/255;th,tw=im.shape[:2]
        x0,y0=np.maximum(np.floor(T.min(0)).astype(int),0);x1,y1=np.minimum(np.ceil(T.max(0)).astype(int)+1,[W,H])
        den=(T[1,1]-T[2,1])*(T[0,0]-T[2,0])+(T[2,0]-T[1,0])*(T[0,1]-T[2,1])
        if abs(den)<1e-6 or x1<=x0 or y1<=y0: continue
        X,Y=np.meshgrid(np.arange(x0,x1)+.5,np.arange(y0,y1)+.5)
        l0=((T[1,1]-T[2,1])*(X-T[2,0])+(T[2,0]-T[1,0])*(Y-T[2,1]))/den;l1=((T[2,1]-T[0,1])*(X-T[2,0])+(T[0,0]-T[2,0])*(Y-T[2,1]))/den;l2=1-l0-l1
        ins=(l0>=-1e-6)&(l1>=-1e-6)&(l2>=-1e-6)
        U=(l0*u[i]+l1*u[i+1]+l2*u[i+2])*tw-.5;Q=(1-(l0*vv[i]+l1*vv[i+1]+l2*vv[i+2]))*th-.5
        xf=np.floor(U).astype(int);yf=np.floor(Q).astype(int);fx=(U-xf)[...,None];fy=(Q-yf)[...,None]
        g=lambda yy,xx:im[np.clip(yy,0,th-1),np.clip(xx,0,tw-1)]
        s=(g(yf,xf)*(1-fx)+g(yf,xf+1)*fx)*(1-fy)+(g(yf+1,xf)*(1-fx)+g(yf+1,xf+1)*fx)*fy
        lay[y0:y1,x0:x1][ins]=s[ins]
    # Klei 텍스처는 premultiplied alpha
    cv=lay+cv*(1-lay[...,3:4])
al_=cv[...,3:4];rgb=np.where(al_>1e-4,cv[...,:3]/np.maximum(al_,1e-4),0)
im=Image.fromarray((np.clip(np.concatenate([rgb,al_],2),0,1)*255+.5).astype('uint8'),'RGBA');im=im.crop(im.getchannel('A').point(lambda x:255 if x>8 else 0).getbbox());print(im.size);im.save(out)
