# Nagemaakte dashboardfoto's met EXIF-tijd en GPS om de herkenning te testen.
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import piexif, random, math
import os
HERE=os.path.dirname(os.path.abspath(__file__))
# DejaVu-lettertype (Linux); geef op een Mac een ander pad mee via FONT en FONT_BOLD.
F=os.environ.get('FONT','/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'); FB=os.environ.get('FONT_BOLD','/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf')
def dms(x):
    x=abs(x); d=int(x); m=int((x-d)*60); s=round(((x-d)*60-m)*60*100)
    return ((d,1),(m,1),(s,100))
def make(name, odo, trip, clock, rng, when, lat, lon, style=0, seed=1):
    random.seed(seed)
    W,H=1600,1200
    img=Image.new('RGB',(W,H),(14,16,20)); d=ImageDraw.Draw(img)
    # dashboardbehuizing en vage achtergrond
    d.rounded_rectangle([60,120,W-60,H-160],radius=90,fill=(24,27,33),outline=(50,54,62),width=6)
    d.ellipse([140,250,700,810],outline=(70,80,95),width=10); d.ellipse([900,250,1460,810],outline=(70,80,95),width=10)
    for k in range(9):
        a=math.radians(140+k*32); d.line([(420+230*math.cos(a),530+230*math.sin(a)),(420+270*math.cos(a),530+270*math.sin(a))],fill=(150,160,170),width=6)
    d.text((330,470),'62',font=ImageFont.truetype(FB,120),fill=(235,240,245)); d.text((360,610),'km/h',font=ImageFont.truetype(F,40),fill=(150,160,170))
    d.text((1060,480),f'{rng} km',font=ImageFont.truetype(FB,80),fill=(120,200,255))
    d.text((1120,600),'bereik',font=ImageFont.truetype(F,38),fill=(150,160,170))
    d.text((W/2-70,170),clock,font=ImageFont.truetype(F,56),fill=(220,220,220))
    d.text((W/2-60,240),'4°C',font=ImageFont.truetype(F,44),fill=(170,170,170))
    fo=ImageFont.truetype(FB if style==0 else F,64)
    d.text((420,870),f'TRIP A {trip}',font=ImageFont.truetype(F,46),fill=(170,175,180))
    txt=f'ODO {odo} km' if style==0 else f'{odo:,} km'.replace(',','.')
    d.text((900,860),txt,font=fo,fill=(240,240,235))
    # foto-achtig: draaien, vervagen, ruis, schittering
    img=img.rotate(random.uniform(-4,4),resample=Image.BICUBIC,fillcolor=(10,10,12))
    g=Image.new('L',(W,H),0); gd=ImageDraw.Draw(g); gd.ellipse([200,-300,1100,500],fill=60); g=g.filter(ImageFilter.GaussianBlur(120))
    img=Image.composite(Image.new('RGB',(W,H),(255,255,255)),img,g)
    img=img.filter(ImageFilter.GaussianBlur(1.6))
    px=img.load()
    for _ in range(90000):
        x,y=random.randrange(W),random.randrange(H); r,gg,b=px[x,y]; n=random.randint(-25,25); px[x,y]=(max(0,min(255,r+n)),max(0,min(255,gg+n)),max(0,min(255,b+n)))
    ex={'0th':{piexif.ImageIFD.Make:b'Apple',piexif.ImageIFD.Model:b'iPhone'},'Exif':{piexif.ExifIFD.DateTimeOriginal:when.encode(),piexif.ExifIFD.OffsetTimeOriginal:b'+01:00'},'GPS':{}}
    if lat is not None:
        ex['GPS']={piexif.GPSIFD.GPSLatitudeRef:b'N' if lat>=0 else b'S',piexif.GPSIFD.GPSLatitude:dms(lat),piexif.GPSIFD.GPSLongitudeRef:b'E' if lon>=0 else b'W',piexif.GPSIFD.GPSLongitude:dms(lon)}
    img.save(os.path.join(HERE,'photos',name),'JPEG',quality=85,exif=piexif.dump(ex))
# Thuis, klant en kantoor op verzonnen plekken
make('1-thuis-vertrek.jpg',18662,'0.0','08:05',412,'2026:12:11 08:05:10',52.15607,5.38777,0,1)
make('2-klant.jpg',18749,'87.2','09:12',331,'2026:12:11 09:12:44',52.09080,5.12140,1,2)
make('3-kantoor.jpg',18790,'128.0','13:40',290,'2026:12:11 13:40:02',51.98480,5.89880,0,3)
make('4-thuis-aankomst.jpg',18806,'144.1','17:22',268,'2026:12:11 17:22:30',52.15615,5.38785,1,4)
make('5-zonder-gps.jpg',18806,'0.0','07:58',268,'2026:12:12 07:58:00',None,None,0,5)
print('ok')
