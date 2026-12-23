"""Renders the hero picture: an ordered crystal whose points diffuse into a gas.
Usage: python scripts/entropy.py  (needs numpy and Pillow)"""
import os
import numpy as np
from PIL import Image
def splat(x,y,r,a,W,H):
    img=np.zeros((H,W),np.float32); 
    # anti-aliased discs, small radii: accumulate as 1-prod(1-a)
    R=int(np.ceil(r.max()+1)); ix=np.floor(x).astype(int); iy=np.floor(y).astype(int)
    L=np.zeros((H,W),np.float32)
    for dy in range(-R,R+1):
        for dx in range(-R,R+1):
            px=ix+dx; py=iy+dy; d=np.hypot(px+.5-x,py+.5-y)
            c=np.clip(r-d+.5,0,1)*a; m=(c>0)&(px>=0)&(px<W)&(py>=0)&(py<H)
            np.add.at(L,(py[m],px[m]),-np.log1p(-np.minimum(c[m],.985)))
    return 1-np.exp(-L)
def rot(P,yaw,pitch):
    c,s=np.cos(yaw),np.sin(yaw); P=P@np.array([[c,0,-s],[0,1,0],[s,0,c]])
    c,s=np.cos(pitch),np.sin(pitch); return P@np.array([[1,0,0],[0,c,s],[0,-s,c]])
def sphere(W,H,cx,cy,s,name,n=40,yaw=.35,up=.35,rk=1.0):
    rng=np.random.default_rng(11)
    g=np.linspace(-1,1,n); X,Y,Z=np.meshgrid(g,g,g,indexing='ij'); P=np.c_[X.ravel(),Y.ravel(),Z.ravel()]
    P=P[np.linalg.norm(P,axis=1)<1]; u=np.array([.85,.5,.05]) if up<.6 else np.array([.55,.8,.05]); u=u/np.linalg.norm(u)
    t=np.clip((P@u+.12)/1.12,0,None); sig=.62*t**1.7
    heavy=np.sqrt(4/np.maximum(rng.chisquare(4,len(P)),.4))   # long tail: a few atoms get far
    P=P+rng.normal(size=P.shape)*(sig*heavy)[:,None]+np.array([.95*u[0],.8*u[1],0])*(t**1.8)[:,None]*1.05
    Q=rot(P,yaw,.3); z=np.clip(Q[:,2],-3,3); f=5/(5-z)
    x=cx*W+Q[:,0]*f*s; y=cy*H-Q[:,1]*f*s; d=np.clip((z+1)/2,0,1.15)
    keep=(x>.46*W)|(d<0) if name=='entropy-wide' else y>-9; x,y,d=x[keep],y[keep],d[keep]
    cov=splat(x,y,(1.15+3.0*d**1.6)*rk,.3+.65*np.minimum(d,1),W,H)
    v=(255-(255-30)*cov); v=(np.round(v/255*31)/31*255).astype(np.uint8)
    path=f'assets/{name}.webp'; Image.fromarray(v).convert('RGB').save(path,lossless=True,method=6)
    print(path,os.path.getsize(path)//1024,'KB')
sphere(2880,1800,.705,.51,560,'entropy-wide')
sphere(1290,1500,.42,.62,440,'entropy-tall',up=.8,rk=.85)
