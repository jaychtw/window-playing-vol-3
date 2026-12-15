"""Blender source for the five display miniatures. Run in repo root with blender -b -P studio/kits.py."""
import bpy as b, math, json, os
from math import sin,cos,pi,sqrt
from mathutils import Vector,Matrix
b.ops.wm.read_factory_settings(use_empty=True)
b.context.preferences.filepaths.save_version=0
palette=dict(skin='bac2c6',belly='a3afb4',olive='626341',glass='719ba7',frame='555f56',rubber='232328',seat='875d40',dark='263137',rim='939b9c',gold='ffc333',red='be392b',white='eeeada',green='27956e',bronze='79503b')
materials={}
for name,col in palette.items():
 m=b.data.materials.new(name);m.diffuse_color=(*[pow(i/255,2.2) for i in bytes.fromhex(col)],1);materials[name]=m
data=[];cache={}
def add(label,v,f,c,p=(0,0,0),rot=None,key=None):
 if key is None or key not in cache:
  mesh=b.data.meshes.new(label);mesh.from_pydata(v,[],f);mesh.update()
  import bmesh
  bm=bmesh.new();bm.from_mesh(mesh);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(mesh);bm.free()
  for face in mesh.polygons:face.use_smooth=True
  if label=="Horizontal tail":assert max(a.co.y for a in mesh.vertices)<-2 and min(abs(a.co.x) for a in mesh.vertices)<.01
  mesh.materials.append(materials[c])
  mesh.calc_loop_triangles()
  idx=len(geos);geos.append([[round(k,5) for a in mesh.vertices for k in a.co],[k for t in mesh.loop_triangles for k in t.vertices]])
  if key:cache[key]=(mesh,idx)
 else:mesh,idx=cache[key]
 ob=b.data.objects.new(label,mesh);collection.objects.link(ob);ob.parent=root;ob.location=p
 ob.rotation_mode='QUATERNION'
 if rot:ob.rotation_quaternion=rot
 ob['control']=action
 parts.append([idx,c,list(p),[round(i,6) for i in ob.rotation_quaternion],action])
 return ob
def loft(label,rows,c='skin',axis=1,n=28):
 # each section is station, horizontal center, height center, half width, half height
 v=[];f=[]
 for y,x,z,w,h in rows:
  for i in range(n):
   a=i*2*pi/n;u=x+w*cos(a);q=z+h*sin(a)
   if label=='Glazing':q=z+h*max(-.035,sin(a))
   if axis==0:q=z+h*sin(a)*(1+.42*cos(a))
   v.append([(y,u,q),(u,y,q),(u,q,y)][axis])
 for j in range(len(rows)-1):
  for i in range(n):
   a=j*n+i;d=j*n+(i+1)%n;f.append((a,d,d+n,a+n))
 f+=[tuple(range(n)),tuple(range(len(v)-n,len(v)))]
 return add(label,v,f,c)
def oval(p,r,c='dark',n=16):
 key=(r,c,n)
 if key in cache:return add(c,[],[],c,p,key=key)
 v=[];f=[]
 for j in range(11):
  a=pi*(j/10-.5)
  for i in range(n):
   t=i*2*pi/n;v.append((r[0]*cos(t)*cos(a),r[1]*sin(t)*cos(a),r[2]*sin(a)))
   if j:
    k=j*n+i;l=j*n+(i+1)%n;f.append((k,l,l-n,k-n))
 return add(c,v,f,c,p,key=key)
def rod(a,d,r,c='rim',end=None):
 delta=Vector(d)-Vector(a);L=delta.length;key=(r,round(L,5),end,c)
 v=[];f=[];n=16
 for h,w in [(0,r*.94),(.025,r),(.975,end or r),(1,(end or r)*.94)]:
  for i in range(n):
   t=2*pi*i/n;v.append((cos(t)*w,sin(t)*w,h*L))
   if h:
    k=len(v)-1;l=k+1 if i<n-1 else k-n+1;f.append((k,l,l-n,k-n))
 f.extend([tuple(range(n)),tuple(range(3*n,4*n))])
 return add(c,v,f,c,a,delta.to_track_quat('Z','Y'),key)
def arch(x,y,z,w,h,r,c='frame'):
 last=None
 for i in range(13):
  a=i*pi/12;p=(x+w*cos(a),y,z+h*sin(a))
  if last:rod(last,p,r,c)
  last=p
def cockpit(y,z,w,L,h,framed=False):
 global action
 oval((0,y,z),(w*.99,L*.49,.085),'dark')
 oval((0,y-.19*L,z+.14*h),(w*.65,.10*L,.51*h),'seat')
 oval((0,y-.2*L,z+.56*h),(w*.36,.05*L,.22*h),'rubber')
 oval((0,y+L*.26,z),(w*.86,.07*L,h*.44),'frame')
 rows=[(-.5,.06,.05),(-.4,.61,.42),(-.24,.92,.87),(0,1,1),(.255,.91,.89),(.43,.68,.33),(.5,.22,.03)]
 for j,group in enumerate((rows[:5],rows[4:])):
  action='hood' if not j and kit!=4 else ''
  loft('Glazing',[(y+a*L,0,z,w*g,h*k) for a,g,k in group],'glass')
  for a,g,k in group:
   if a==.255 or framed and a in [-.24,0,.43]:arch(0,y+a*L,z,w*g,h*k,.021*S)
  for s in [-1,1]:
   for (a,g,k),(d,u,t) in zip(group,group[1:]):
    rod((s*w*g,y+a*L,z),(s*w*u,y+d*L,z),.025*S)
    if framed:rod((s*w*g*.68,y+a*L,z+h*k*.735),(s*w*u*.68,y+d*L,z+h*t*.735),.018*S,'frame')
 action=''
def wheel(x,y,z,dx,dy,H,r):
 global action
 action='gear'+str(len(pivots));pivots[action]=[x,y,z]
 a=(x,y,z);d=(x+dx,y+dy,z-H);X,Y,Z=d
 rod(a,d,.135*r);rod(a,Vector(a).lerp(Vector(d),.65),.21*r,'frame')
 rod((x,y-.32*H,z),Vector(a).lerp(Vector(d),.68),.07*r)
 oval(d,(r*.39,r,r),'rubber',24)
 for s in [-1,1]:
  for wid,size,c in [(.34,.59,'rim'),(.373,.42,'dark'),(.39,.24,'rim')]:
   oval((X+r*wid*s,Y,Z),(.055*r,size*r,size*r),c)
  for i in range(8):
   a=i*pi/4;oval((X+r*.423*s,Y+.325*r*cos(a),Z+.325*r*sin(a)),(r*.017,r*.048,r*.048),'rim',8)
 if x:oval((X+math.copysign(.46*r,x),Y-dy*.45,Z+.62*H),(.035*S,.68*r,H*.56),'belly')
 action=''
def prop(x,y,z,R,num):
 global action
 action='prop'+str(len(pivots));pivots[action]=[x,y,z]
 for i in range(num):
  t=2*pi*i/num+.48;u=Vector((sin(t),0,cos(t)));p=Vector((x,y,z))
  for a,d,w,c in [(.08,.96,.068,'rubber'),(.915,.998,.042,'gold')]:
   ob=oval(p+u*(a+d)*R/2,(R*w,.027*R,R*(d-a)/2),c)
   ob.rotation_quaternion=(Matrix.Rotation(t,3,'Y')@Matrix.Rotation(.42,3,'Z')).to_quaternion()
   parts[-1][3]=list(ob.rotation_quaternion)
  oval(p+u*R*.44+Vector((0,.033*R,0)),(.024,.012,.024),'gold')
 r=.225*R if kit!=4 else .12*R
 for j,(a,d,w,k) in enumerate([(0,.4,1,.91),(.4,1.22,.91,.52),(1.22,1.52,.52,.04)]):
  c=[['rim']*3,['rubber','white','rubber'],['red','gold','red'],['rim']*3,['rim']*3][kit][j]
  rod((x,y+a*r,z),(x,y+d*r,z),r*w,c,r*k)
 action=''
def surfaces(rows,fin,offset=0):
 for s in [-1,1]:
  loft('Horizontal tail',[(s*x,y,z,w,h) for x,y,z,w,h in rows],axis=0)
 loft('Fin',[(z,offset,y,w,h) for z,y,w,h in fin],axis=2)
def start(i):
 global kit,S,collection,root,parts,action,pivots,geos
 kit=i;S=[1,1,1,1.18,1.85][i];action='';parts=[];pivots={};geos=[];cache.clear()
 collection=b.data.collections.new(['Me 262','Bf 109','P-51D','P-38','B-17G'][i]);b.context.scene.collection.children.link(collection)
 root=b.data.objects.new(collection.name,None);collection.objects.link(root);root.location=(0,i*27,0)
 data.append(dict(id=i,geometry=geos,parts=parts,pivots=pivots))
def hull(rows,x=0):
 loft('Body',[(y,x,z,w,h) for y,z,w,h in rows],n=44)
def wings(rows):
 for s in [-1,1]:loft('Wing',[(x*s,y,z,w,h) for x,y,z,w,h in rows],axis=0,n=40)
def lights(x,y,z):
 for sign,col in [(-1,'red'),(1,'green')]:
  oval((sign*(x-.048*S),y,z),(.067*S,.129*S,.05*S),col)
def fighter(i):
 start(i);m=i==2
 hull([(-5.14,0,.04,.08),(-4.85,.02,.14,.22),(-3.8,.02,.235,.33),(-2.2,.02,.38,.5),(-1,.01,.485,.59),(-.35,0,.54,.62),(.6,0,.55,.63),(1.7,0,.51,.61),(2.95,0,.46,.54),(3.65,.02,.39,.46),(4.1,.06,.35,.35)])
 wings([(0,.56,-.33,1.47,.19),(.66,.56,-.32,1.47,.18),(1.32,.53,-.27,1.18,.16),(4.86 if m else 4.42,.25,-.02,.71,.078),(5.45 if m else 4.82,.21,.03,.62 if m else .43,.055),(5.64 if m else 4.96,.22,.06,.42 if m else .07,.025)])
 surfaces([(0,-4.22,.13,.89,.11),(1.62,-4.52,.23,.51,.055),(1.92,-4.63,.25,.37,.04),(1.98,-4.64,.26,.08,.013)],[(0,-4.05,.13,1.04),(.45,-4.32,.095,.78),(1.35,-4.62,.055,.48),(1.54,-4.68,.04,.36),(1.59,-4.68,.015,.24)])
 lights(5.64 if m else 4.96,.41 if m else .24,.06)
 if not m:
  rod((0,-.85,.54),(0,-.92,1.31),.041,'frame',.016)
  rod((0,-.92,1.31),(0,-4.57,1.56),.008,'dark')
  oval((-.573,2,.01),(.12,.47,.13),'frame')
 if m:
  loft('Scoop',[(-2.05,0,-.38,.22,.065),(-1.5,0,-.48,.36,.28),(-.78,0,-.53,.43,.39),(-.14,0,-.61,.42,.29),(.18,0,-.69,.365,.17)],'belly')
  oval((0,.19,-.69),(.315,.025,.129))
 else:
  oval((0,3,-.43),(.31,.67,.27),'belly')
  for s in [-1,1]:oval((s*.51,1.68,.27),(.105,.39,.15),'skin')
 for s in [-1,1]:
  for j in range(6):
   y=2+j*.205;x=s*(.52-.014*j)
   rod((x*.84,y,.115),(x,y-.12,.145),.065,'bronze');oval((x,y-.125,.145),(.048,.024,.046))
  wheel(s*(1.65 if m else .66),1.12,-.31,s*(.1 if m else .47),.38,1.16,.337)
 wheel(0,-4.24,-.19,0,-.1,.34,.156)
 cockpit(.03,.535,.416,2.32 if m else 1.78,.53,not m)
 prop(0,4.11,.06,1.66 if m else 1.49,4 if m else 3)
fighter(2)
fighter(1)
start(0)
hull([(-5.73,.05,.045,.06),(-5,.04,.18,.21),(-3,.02,.39,.39),(-1,0,.665,.65),(.5,0,.72,.7),(1.8,0,.657,.66),(3.4,-.06,.46,.48),(4.4,-.12,.24,.28),(4.78,-.13,.076,.104),(4.85,-.13,.01,.01)])
wings([(0,0,-.33,1.47,.18),(1.97,-.26,-.23,1.19,.155),(5.99,-1.32,.16,.63,.06),(6.2,-1.39,.19,.5,.035),(6.25,-1.4,.2,.34,.015)])
surfaces([(0,-4.85,.64,.8,.103),(1.93,-5.32,.8,.38,.047),(2.05,-5.35,.81,.25,.018)],[(0,-4.38,.18,1.23),(.46,-4.61,.12,.98),(1.86,-5.02,.067,.57),(2,-5.1,.034,.4)])
for s in [-1,1]:
 x=s*2
 loft('Pod',[(y,x,-.63,r,r) for y,r in [(-1.98,.24),(-1.55,.37),(-.8,.45),(.74,.5),(1.68,.465),(1.93,.403),(1.97,.37)]])
 for y,d in [(1.98,1),(-2,-1)]:
  r=.343 if d==1 else .23
  oval((x,y,-.63),(r,.046,r),'rubber')
  rod((x,y,-.63),(x,y+.22*d,-.63),.146,'rim',.019)
  if d==1:
   for j in range(20):
    t=j*pi/10;rod((x,2.029,-.63),(x+.312*sin(t),2.012,-.63+.312*cos(t)),.012,'frame')
 wheel(s*1.23,-.31,-.29,s*.13,.05,1.28,.35)
wheel(0,3.34,-.36,0,.24,1.28,.274)
lights(6.25,-1.15,.2)
cockpit(.32,.597,.43,2.35,.49,True)
start(3)
hull([(-2.4,.02,.02,.03),(-1,.01,.43,.47),(.55,0,.667,.75),(2.1,0,.647,.71),(3.6,0,.457,.46),(4.22,0,.21,.23),(4.42,0,.03,.03)])
wings([(0,.37,0,1.94,.29),(2.57,.38,0,1.58,.26),(7.38,.51,.39,.755,.08),(7.79,.5,.42,.48,.05),(7.925,.49,.43,.05,.017)])
for s in [-1,1]:
 x=s*2.53
 hull([(-6.96,.15,.058,.09),(-6.45,.16,.18,.215),(-4,.1,.292,.34),(-2.7,.03,.37,.46),(-.61,0,.473,.61),(.97,0,.486,.66),(2.5,-.03,.48,.73),(3.2,.025,.386,.41)],x)
 for d in [-1,1]:
  oval((x+d*.31,-2.72,.065),(.21,.79,.368),'skin')
  oval((x+d*.377,-2.16,.03),(.133,.088,.238),'dark')
 oval((x,2.56,-.424),(.44,.62,.42),'belly')
 oval((x,3.08,-.404),(.299,.088,.23))
 loft('Twin fin',[(z,x,y,w,h) for z,y,w,h in [(-.88,-6.23,.022,.09),(-.56,-6.14,.067,.65),(.2,-6.04,.108,.982),(1.24,-6.24,.064,.735),(1.63,-6.41,.039,.47),(1.69,-6.44,.02,.23)]],axis=2)
 prop(x,3.25,.085,1.74,3)
 wheel(x,.02,-.4,0,.23,1.34,.42)
wings([(0,-5.93,.22,.727,.109),(3.05,-5.93,.22,.682,.078),(3.38,-5.92,.22,.358,.035),(3.44,-5.92,.22,.05,.02)])
wheel(0,2.9,-.47,0,.29,1.37,.315)
lights(7.925,.52,.43)
cockpit(.53,.627,.542,2.88,.626,True)
start(4)
hull([(-12.6,.42,.138,.2),(-11.82,.42,.43,.57),(-9,.22,.71,.8),(-5,.04,1.05,1.12),(0,0,1.235,1.34),(4,0,1.209,1.35),(6,.01,1.136,1.23),(7.13,-.05,1.02,1),(8.82,-.09,.809,.835)])
wings([(0,.06,.1,3.18,.55),(4,.15,.39,2.61,.47),(8,.12,.75,2.15,.39),(14.85,.07,1.26,1.29,.176),(15.51,.05,1.3,.89,.11),(15.81,0,1.33,.126,.022)])
surfaces([(0,-10.17,.51,1.94,.283),(5.28,-10.82,.67,1.04,.141),(6,-10.86,.68,.701,.087),(6.14,-10.9,.68,.08,.02)],[(.2,-8.7,.357,3.65),(1.02,-9.02,.261,3.06),(1.58,-10.035,.213,1.91),(2.75,-10.58,.166,1.22),(3.39,-10.82,.105,.834),(3.54,-10.91,.061,.45)])
lights(15.81,.08,1.33)
cockpit(5.6,1.02,1,3.32,.865,True)
oval((0,8.77,-.09),(.81,1.41,.831),'glass',32)
for y,r in [(8.89,.834),(9.61,.663)]:
 for j in range(24):
  def point(a):return (r*sin(a),y,r*cos(a)-.09)
  rod(point(j*pi/12),point((j+1)*pi/12),.033,'frame')
for s in [-1,1]:
 for y,x,z in [(8,.917,.14),(7.39,.97,.14),(-5.5,.955,.19),(-6.39,.916,.19),(-9.65,.611,.29)]:
  oval((s*x,y,z),(.114,.308,.268),'frame');oval((s*(x+.065),y,z),(.081,.252,.211),'glass')
 for x,y,z in [(3.48,4.31,.318),(7.19,3.69,.64)]:
  x*=s
  loft('Cowling',[(a,x,z,r,r) for a,r in [(-2,.145),(-.4,.59),(y-2,.774),(y-.97,.869),(y-.18,.867),(y,.77)]])
  oval((x,y,z),(.726,.126,.726),'rubber')
  for j in range(14):
   t=j*pi/7;rod((x,y+.12,z),(x+.605*sin(t),y+.103,z+.605*cos(t)),.088,'frame')
  rod((x,y+.1,z),(x,y+.37,z),.27,'rim',.198)
  prop(x,y+.355,z,1.74,3)
 wheel(s*3.48,1.23,-.34,0,.48,2.06,.704)
wheel(0,-10.31,-.064,0,-.19,.856,.32)
oval((0,2.893,1.27),(.68,.68,.56),'glass')
arch(0,2.893,1.27,.68,.56,.051)
oval((0,-3.25,-1.13),(.68,.68,.68),'rim')

# Audit interactive groups before exporting.
for i in (0,1,2,3,4):
 d=next(d for d in data if d['id']==i)
 assert sum(k.startswith('prop') for k in d['pivots'])==[0,1,1,2,4][i]
 assert sum(k.startswith('gear') for k in d['pivots'])==3
# Recess and opening miniature crew door
def panel(x,y,z,w,h,c):
 v=[(x+u,y+d,z+t) for u in (-.027,.027) for d in (-w,w) for t in (-h,h)]
 return add('Door',v,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,6,7,3),(0,2,6,4),(1,3,7,5)],c)
panel(-.86,-7.58,.07,.44,.609,'dark')
for j in range(3):rod((-.901,-7.946+j*.31,-.47),(-.901,-7.946+j*.31,.61),.021,'frame')
action='door';pivots[action]=[-.92,-7.14,.07]
panel(-.929,-7.58,.07,.437,.607,'olive')
rod((-.974,-7.93,.09),(-.974,-7.733,.09),.033,'rim')
action=''
data.sort(key=lambda d:d['id'])
open('kits.js','w').write('const kits='+json.dumps(data,separators=(',',':'))+';')
b.ops.wm.save_as_mainfile(filepath=os.path.abspath('studio/Kits.blend'),compress=True)
