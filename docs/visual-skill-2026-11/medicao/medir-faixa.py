from PIL import Image
import sys
im=Image.open(sys.argv[1]).convert('RGB'); s=im.size[0]/390
x0,y0,x1,y1=[int(v*s) for v in (8,377,340,457)]
def L(c):
  c=[x/255 for x in c];c=[x/12.92 if x<=.03928 else ((x+.055)/1.055)**2.4 for x in c];return .2126*c[0]+.7152*c[1]+.0722*c[2]
fg=L((240,240,240)); worst=99
for x in range(x0,x1,2):
  for y in range(y0,y1,2):
    p=im.getpixel((x,y)); b=[round(.22*c+.78*23) for c in p]
    worst=min(worst,(fg+.05)/(L(b)+.05))
print('pior ponto com a faixa:',round(worst,2))
