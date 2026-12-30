import numpy as np
from PIL import Image
M=np.array([[.4124,.3576,.1805],[.2126,.7152,.0722],[.0193,.1192,.9505]]);W=np.array([.9505,1,1.089])
def lab(r):
    r=np.asarray(r,float)/255;l=np.where(r>.04045,((r+.055)/1.055)**2.4,r/12.92);X=l@M.T/W;f=np.where(X>.008856,np.cbrt(np.maximum(X,0)),7.787*X+16/116);return np.stack([116*f[...,1]-16,500*(f[...,0]-f[...,1]),200*(f[...,1]-f[...,2])],-1)
def rgb(L):
    L=np.asarray(L,float);y=(L[...,0]+16)/116;f=np.stack([y+L[...,1]/500,y,y-L[...,2]/200],-1);X=np.where(f**3>.008856,f**3,(f-16/116)/7.787)*W;l=np.clip(X@np.linalg.inv(M).T,0,1);return np.clip(np.where(l>.0031308,1.055*l**(1/2.4)-.055,12.92*l)*255,0,255)
hx=lambda r:'#%02x%02x%02x'%tuple(int(round(x)) for x in r)
