from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
im=Image.new('RGB',(2600,1800),'#f8faf6');d=ImageDraw.Draw(im)
fontroot=Path('C:/Windows/Fonts')
def font(size,bold=False):
 try:return ImageFont.truetype(str(fontroot/('arialbd.ttf' if bold else 'arial.ttf')),size)
 except:return ImageFont.load_default()
d.text((85,45),'CampusFind — MongoDB / Prisma ERD',font=font(45,True),fill='#243c32')
d.text((85,110),'11 models · ObjectId entity keys · roles USER / STAFF / ADMIN · persisted account-owned records',font=font(24),fill='#647260')
boxes={
 'Account':(80,210,['id PK','userId FK → User','provider','providerAccountId','UNIQUE(provider, providerAccountId)']),
 'User':(800,210,['id PK · email UNIQUE','name · passwordHash','role · active','createdAt']),
 'Image':(1850,210,['id PK','ownerId FK → User','data (binary) · mime','createdAt']),
 'Category':(80,650,['id PK','name UNIQUE']),
 'Item':(800,650,['id PK · ownerId FK → User','categoryId FK → Category','title · description · location','status · occurredAt · image','tagIds[] ↔ Tag.itemIds[]','createdAt · updatedAt']),
 'Tag':(1850,650,['id PK · name UNIQUE','itemIds[] ↔ Item.tagIds[]']),
 'SavedItem':(80,1090,['id PK','userId FK → User','itemId FK → Item','UNIQUE(userId, itemId)','createdAt']),
 'Claim':(800,1090,['id PK · itemId FK → Item','claimantId FK → User','reviewerId FK → User (optional)','message · status · reviewNote','UNIQUE(itemId, claimantId)','createdAt · updatedAt']),
 'AuditLog':(1850,1090,['id PK','actorId FK → User','action · targetId','createdAt']),
 'ContactMessage':(80,1510,['id PK · name · email','message · resolved · createdAt']),
 'RateLimit':(1850,1510,['id PK (hashed limiter key)','count · expiresAt'])}
W=610
H={name:100+len(fields)*32 for name,(_,_,fields) in boxes.items()}
def line(points,label,loc,color='#8b9e7d'):
 d.line(points,fill=color,width=4,joint='curve');x,y=points[-1];px,py=points[-2];dx,dy=x-px,y-py
 if abs(dx)>abs(dy):poly=[(x,y),(x-14*(1 if dx>0 else -1),y-8),(x-14*(1 if dx>0 else -1),y+8)]
 else:poly=[(x,y),(x-8,y-14*(1 if dy>0 else -1)),(x+8,y-14*(1 if dy>0 else -1))]
 d.polygon(poly,fill=color);bbox=d.textbbox(loc,label,font=font(20));d.rectangle((bbox[0]-6,bbox[1]-4,bbox[2]+6,bbox[3]+4),fill='#f8faf6');d.text(loc,label,font=font(20),fill='#506545')
line([(800,320),(690,320)],'1 → many accounts',(360,505))
line([(1410,320),(1850,320)],'1 → many images',(1500,275))
line([(1105,438),(1105,650)],'1 → many reports',(1130,520))
line([(690,750),(800,750)],'1 → many',(690,710))
line([(1410,780),(1850,780)],'many ↔ many',(1520,735))
line([(1105,942),(1105,1090)],'1 → many claims',(1130,1000))
line([(800,860),(720,860),(720,1190),(690,1190)],'1 → many saves',(710,970))
line([(820,420),(740,420),(740,1320),(690,1320)],'User → saves',(490,1450))
line([(1390,420),(1490,420),(1490,1220),(1410,1220)],'User → claimant / reviewer',(1450,540))
line([(1410,360),(1690,360),(1690,1200),(1850,1200)],'User → audit events',(1660,955))
for name,(x,y,fields) in boxes.items():
 h=H[name];d.rounded_rectangle((x,y,x+W,y+h),radius=15,fill='white',outline='#bac8ae',width=3);d.rounded_rectangle((x,y,x+W,y+61),radius=15,fill='#365b43');d.rectangle((x,y+35,x+W,y+61),fill='#365b43');d.text((x+20,y+14),name,font=font(27,True),fill='white')
 for i,f in enumerate(fields):d.text((x+20,y+78+i*32),f,font=font(21),fill='#31442d')
d.text((800,1570),'PK = primary key   FK = relation scalar',font=font(22,True),fill='#365b43');d.text((800,1610),'SavedItem is the User ↔ Item join model.',font=font(21),fill='#647260');d.text((800,1645),'Item ↔ Tag uses reciprocal ObjectId arrays.',font=font(21),fill='#647260');d.text((800,1680),'ContactMessage and RateLimit are independent.',font=font(21),fill='#647260')
Path('docs').mkdir(exist_ok=True);im.save('docs/erd.png');print('Created docs/erd.png')
