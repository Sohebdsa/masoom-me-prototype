"""Draws the two charts in this folder. Change the steps below, then run: python make-charts.py"""
import os,html
OUT=os.path.dirname(os.path.abspath(__file__)); E=html.escape
BR,INK,MU,LN="#2e3192","#16173a","#55577a","#c9cbe0"; FL,BA="#3b3d63","#af2a20"
ST={"start":("#e0f3ec","#0a6e51",INK,"#0a6e51"),"proc":("#fff",BR,INK,MU),"dec":("#fff",BR,INK,MU),"app":("#e9eaf8",BR,INK,MU),"flag":("#fff2d8","#8a5200",INK,"#8a5200"),"end":(BR,BR,"#fff","#dfe0ff"),"role":("#f5b800","#8a5200",INK,INK)}
class C:
    def __init__(s,N,cx,cy,w,h,dw,dh): s.N,s.cx,s.cy,s.w,s.h,s.dw,s.dh,s.o,s.segs,s.lab=N,cx,cy,w,h,dw,dh,[],[],[]
    def half(s,n): return (s.dw/2,s.dh/2) if s.N[n][2]=="dec" else (s.w/2,s.h/2)
    def p(s,n,side,off=0):
        x,y=s.cx(s.N[n][0]),s.cy(s.N[n][1]);a,b=s.half(n)
        return {"r":(x+a,y+off),"l":(x-a,y+off),"t":(x+off,y-b),"b":(x+off,y+b)}[side]
    def path(s,pts,red=False,ends=()):
        c=BA if red else FL
        s.o.append(f'<path d="M{" L".join(f"{x:.0f} {y:.0f}" for x,y in pts)}" fill="none" stroke="{c}" stroke-width="2" stroke-linejoin="round"{" stroke-dasharray=\"7 5\"" if red else ""} marker-end="url(#{"arr" if red else "ar"})"/>')
        s.segs+=[(a,b,ends) for a,b in zip(pts,pts[1:])]
    def go(s,a,b,sa,sb,mode="s",red=False,oa=0,ob=0,x=None,y=None):
        p,q=s.p(a,sa,oa),s.p(b,sb,ob)
        m={"s":[],"hv":[(q[0],p[1])],"vh":[(p[0],q[1])],"x":[(x,p[1]),(x,q[1])],"y":[(p[0],y),(q[0],y)]}[mode]
        s.path([p,*m,q],red,(a,b))
    def label(s,x,y,t,red=False):
        c=BA if red else FL;w=14+len(t)*7
        s.lab.append(f'<rect x="{x-w/2:.0f}" y="{y-11:.0f}" width="{w}" height="22" rx="11" fill="#fff" stroke="{c}"/><text x="{x:.0f}" y="{y+4.5:.0f}" font-size="13" font-weight="700" fill="{c}" text-anchor="middle">{E(t)}</text>')
    def nodes(s):
        for n,(c,r,t,L) in s.N.items():
            x,y=s.cx(c),s.cy(r);f,k,c1,c2=ST[t];a,b=s.half(n)
            s.o.append(f'<g class="nd"><polygon points="{x},{y-b} {x+a},{y} {x},{y+b} {x-a},{y}" fill="{f}" stroke="{k}" stroke-width="2"/>' if t=="dec" else f'<g class="nd"><rect x="{x-a}" y="{y-b}" width="{2*a}" height="{2*b}" rx="{b if t in("start","end") else 10}" fill="{f}" stroke="{k}" stroke-width="2"/>')
            y0=y-(len(L)-1)*8.5+5
            for i,l in enumerate(L):
                B=i==0 or t=="dec"
                s.o.append(f'<text x="{x}" y="{y0+i*17:.1f}" font-size="{14 if B else 13}" font-weight="{700 if B else 400}" fill="{c1 if B else c2}" text-anchor="middle">{E(l)}</text>')
            s.o.append('</g>')
    def check(s):
        for (x1,y1),(x2,y2),e in s.segs:
            for n in s.N:
                if n in e: continue
                x,y=s.cx(s.N[n][0]),s.cy(s.N[n][1]);a,b=s.half(n)
                if min(x1,x2)<x+a and max(x1,x2)>x-a and min(y1,y2)<y+b and max(y1,y2)>y-b: print("LINE CROSSES BOX",e,n)
def head(W,H,t,d,sub): return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" font-family="Mukta, 'Segoe UI', system-ui, sans-serif" role="img" aria-labelledby="ttl dsc"><title id="ttl">{E(t)}</title><desc id="dsc">{E(d)}</desc>
<defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="{FL}"/></marker><marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="{BA}"/></marker></defs>
<rect width="{W}" height="{H}" fill="#fff"/><text x="24" y="42" font-size="26" font-weight="800" fill="{BR}">{E(t)}</text><text x="24" y="69" font-size="16" fill="{MU}">{E(sub)}</text>'''
def key(items,y,red):
    o,x=[f'<text x="24" y="{y+5}" font-size="14" font-weight="700" fill="{MU}">Key</text>'],68
    for t,l in items:
        f,k,_,_=ST[t]
        o.append(f'<polygon points="{x+14},{y-12} {x+28},{y} {x+14},{y+12} {x},{y}" fill="{f}" stroke="{k}" stroke-width="2"/>' if t=="dec" else f'<rect x="{x}" y="{y-11}" width="28" height="22" rx="{11 if t in("start","end") else 5}" fill="{f}" stroke="{k}" stroke-width="2"/>')
        o.append(f'<text x="{x+36}" y="{y+5}" font-size="14" fill="{INK}">{l}</text>');x+=62+len(l)*7.6
    o.append(f'<path d="M{x} {y}h38" stroke="{BA}" stroke-width="2" stroke-dasharray="7 5" marker-end="url(#arr)"/><text x="{x+48}" y="{y+5}" font-size="14" fill="{INK}">{red}</text>')
    return "".join(o)
def save(name,title,svg,notes,minw):
    open(f"{OUT}/{name}.svg","w",encoding="utf-8").write(svg)
    open(f"{OUT}/{name}.html","w",encoding="utf-8").write(f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{E(title)}</title>
<style>body{{margin:0;padding:24px;background:#f3f3f9;font:16px/1.55 Mukta,'Segoe UI',system-ui,sans-serif;color:{INK}}}.chart{{background:#fff;border:1px solid #dcddeb;border-radius:14px;overflow-x:auto}}.chart svg{{display:block;width:100%;min-width:{minw}px;height:auto}}.notes{{max-width:860px;margin-top:24px}}h2{{color:{BR};font-size:19px;margin:0 0 6px}}ul{{margin:0;padding-left:22px}}li{{margin:4px 0}}a{{color:{BR}}}nav{{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:16px}}nav a{{display:flex;align-items:center;min-height:44px;padding:0 18px;border:1px solid #85889f;border-radius:10px;background:#fff;font-weight:600;text-decoration:none}}nav a:hover{{background:#e9eaf8}}nav [aria-current]{{background:#e9eaf8;border-color:{BR}}}nav .go{{background:{BR};color:#fff;border-color:{BR}}}nav .go:hover{{background:#1d2070}}a:focus-visible,.chart:focus-visible{{outline:3px solid #f5b800;outline-offset:2px}}
@media(max-width:600px){{body{{padding:12px}}}}@media print{{nav{{display:none}}body{{background:#fff;padding:0}}.chart{{border:0;overflow:visible}}.chart svg{{min-width:0;max-height:270mm}}.notes{{break-before:page}}@page{{size:A3 landscape;margin:10mm}}}}</style></head>
<body><nav aria-label="Pages"><a class="go" href="../prototype/v2/index.html">Open the app</a>{"".join(f'<a href="{n}.html"{" aria-current=\"page\"" if n==name else ""}>{l}</a>' for n,l in (("swimlane-v3","Swimlane chart"),("flowchart-v3","Flow chart")))}<a href="{name}.svg" target="_blank" rel="noopener">Full-size image</a></nav><div class="chart" tabindex="0" role="region" aria-label="{E(title)}, scrolls sideways on small screens">{svg}</div><div class="notes"><h2>Rules the chart does not show</h2><ul>{"".join(f"<li>{n}</li>" for n in notes)}</ul></div></body></html>''')

# ---------------- swimlane
LEFT,CW,LH,TOP=196,178,136,138; NC=12; W=LEFT+NC*CW+20
LANES=[("Office Admin","Staff and schools"),("Programme Head","Assigned schools"),("Programme Manager","Assigned schools"),("The app","Happens by itself"),("School Leader","Own school")]
H=TOP+5*LH+70
N={"ad1":(0,0,"start",["Add people","staff, School Leaders,","and schools"]),"ad2":(1,0,"proc",["Assign schools","to each Manager","and Head"]),
"bk":(1,2,"proc",["Keep the item lists","books, materials,","standards"]),"stu":(1,4,"proc",["Add student names","type or paste a list"]),
"snd":(2,2,"proc",["Record a delivery","add any item not","in the list"]),"cnt":(3,4,"proc",["Count each item","a difference","needs a note"]),
"stk":(4,3,"app",["Update stock","from the school's","count"]),"same":(5,3,"dec",["Same as","sent?"]),"dif":(5,2,"flag",["“Count differs”","contact the school"]),
"frm":(6,4,"proc",["Fill in a form","20 forms in","6 categories"]),"dup":(7,3,"dec",["Already","recorded?"]),"chk":(7,4,"proc",["See the warning","go back, or","save anyway"]),
"sav":(8,3,"app",["Save the record","office sees it,","stock updates"]),
"any":(9,2,"dec",["Records","this month?"]),"rem":(10,2,"proc",["Copy a reminder","send by WhatsApp","or SMS"]),"exp":(11,2,"end",["Search, filter","and download"]),
"cmp":(9,1,"proc",["Compare teams","across Programme","Managers"]),"hex":(11,1,"end",["Follow up","and download"]),
"own":(9,4,"proc",["Check own records","find a mistake"]),"cor":(10,4,"proc",["Correct it","a reason is needed"]),"his":(11,3,"end",["Keep the history","nobody can remove","a record"])}
cx=lambda c:LEFT+c*CW+CW/2; cy=lambda l:TOP+l*LH+LH/2
c=C(N,cx,cy,154,68,122,84); T="Masoom M&E: swimlane chart, version 3"
o=[head(W,H,T,"Who does what, from setting up schools to deliveries, records, follow-up and corrections, across Office Admin, Programme Head, Programme Manager, the app and School Leader.","Who does what, from setting up schools to following up and correcting records. Read from left to right.")]
for a,b,l in [(0,1,"1. Set up"),(2,5,"2. Masoom sends, the school counts"),(6,8,"3. Give out and record"),(9,11,"4. Follow up and correct")]:
    x=LEFT+a*CW;w=(b-a+1)*CW
    o.append(f'<rect x="{x+3}" y="92" width="{w-6}" height="36" rx="8" fill="{BR}"/><text x="{x+w/2}" y="115" font-size="15" font-weight="700" fill="#fff" text-anchor="middle">{l}</text>')
for i,(n,s) in enumerate(LANES):
    y=TOP+i*LH;bg=["#f6f6fc","#eff0f9","#f6f6fc","#fff","#fffaf0"][i];hd=[BR,BR,BR,"#55577a","#7a5a00"][i]
    o.append(f'<rect y="{y}" width="{W}" height="{LH}" fill="{bg}"/><rect y="{y}" width="{LEFT-12}" height="{LH}" fill="{hd}"/><text x="16" y="{y+LH/2-2}" font-size="16" font-weight="700" fill="#fff">{n}</text><text x="16" y="{y+LH/2+20}" font-size="14" fill="#fff">{s}</text><path d="M0 {y}H{W}" stroke="{LN}"/>')
for k in (2,6,9): o.append(f'<path d="M{LEFT+k*CW} {TOP}V{TOP+5*LH}" stroke="{LN}" stroke-dasharray="3 5"/>')
o.append(f'<path d="M0 {TOP+5*LH}H{W}" stroke="{LN}"/>')
bot=TOP+5*LH-13; up=TOP+2*LH+12
c.go("ad1","ad2","r","l");c.go("ad1","stu","b","l","vh");c.go("ad2","bk","b","t");c.go("bk","snd","r","l")
c.go("snd","cnt","r","t","hv");c.go("cnt","stk","r","b","hv");c.go("stk","same","r","l")
c.go("same","dif","t","b");c.label(cx(5),TOP+3*LH,"No",)
c.go("dif","cnt","t","t","y",True,ob=44,y=up);c.label(cx(4)+10,up+2,"Count again if needed",True)
c.go("same","frm","r","l","x",x=LEFT+6*CW-10);c.label(LEFT+6*CW-10,TOP+4*LH,"Yes")
c.go("stu","frm","b","b","y",y=bot,ob=-34)
c.go("frm","dup","t","l","vh");c.go("dup","chk","b","t");c.label(cx(7),TOP+4*LH,"Yes")
c.go("dup","sav","r","l");c.label((c.p("dup","r")[0]+c.p("sav","l")[0])/2-4,cy(3)-18,"No")
c.go("chk","sav","r","b","hv");c.label(cx(8),cy(4)-26,"Save anyway")
c.go("sav","any","t","l","vh");c.go("sav","cmp","t","l","vh");c.go("cmp","hex","r","l")
c.go("any","rem","r","l");c.label(cx(9)+77,cy(2)-19,"No")
c.go("any","exp","t","t","y",y=up);c.label(cx(10),up+2,"Yes")
c.go("sav","own","r","t","hv");c.go("own","cor","r","l");c.go("cor","his","r","b","hv")
xr=LEFT+11*CW-4; p=c.p("rem","b"); q=c.p("frm","b",34)
c.path([p,(p[0],TOP+3*LH+22),(xr,TOP+3*LH+22),(xr,bot),(q[0],bot),q],True,("rem","frm"));c.label(cx(8)+20,bot-1,"School fills in the missing forms",True)
c.nodes();c.check()
o+=c.o+c.lab+[key([("start","Start"),("proc","Someone does this"),("app","The app does this"),("dec","Decision"),("flag","Needs attention"),("end","Result")],H-34,"Goes back to the School Leader"),"</svg>"]
save("swimlane-v3",T,"\n".join(o),["Students, teachers and Head Masters do not sign in. The School Leader fills in every form.","Nobody at the office can approve, return or change a record.","Records save at once. There is no monthly submit or lock.","A school can give out material even while a delivery difference is being sorted out. Stock always uses what the school counted.","Stock at school = received − given + returned.","Each school has one School Leader. A new one takes over, and past records keep the old name.","The Programme Manager and the Office Admin both keep the lists of books, materials and standards. Std 1 to 10 are always there.","Before the count, the Programme Manager can change or cancel a delivery. After it, only quantities, date and note can change, with a reason.","The Programme Head can also copy reminders.",'<a href="flowchart-v3.html">See the flow chart</a> for the steps and decisions inside each role.'],1900)

# ---------------- flow chart
CP,RP,X0,Y0=216,114,24,140; W=X0*2+8*CP; H=int(Y0+10.3*RP+112)
cx=lambda c:X0+c*CP+CP/2; cy=lambda r:Y0+r*RP
N={"s":(3.5,-.2,"start",["Open the app"]),"in":(3.5,.65,"proc",["Sign in"]),"role":(3.5,1.7,"dec",["Which","role?"]),
"L":(1,2.8,"role",["School Leader","sees own school"]),"P":(4.5,2.8,"role",["Programme Manager","sees assigned schools"]),"D":(6,2.8,"role",["Programme Head","sees assigned schools"]),"A":(7,2.8,"role",["Office Admin","sees no school records"]),
"s1":(0,4,"proc",["Add or edit students","type, or paste a list"]),"s2":(0,5,"dec",["Remove one:","in a record?"]),"s3":(0,6.1,"end",["Mark as left","can still return books"]),"s4":(0,7.1,"end",["Delete the student"]),
"c1":(1,4,"proc",["A. Open the delivery","that is waiting"]),"c2":(1,5,"proc",["Count every item","0 if it did not arrive"]),"c3":(1,6,"dec",["Same as","sent?"]),"c4":(1,7.1,"proc",["Write a note","missing, extra, damaged"]),"c5":(1,8.1,"end",["Confirm the count","stock is updated"]),
"f1":(2,4,"proc",["Choose a form","20 in 6 categories"]),"f2":(2,5,"proc",["Fill it in","tick students, add details"]),"f3":(2,6,"dec",["Anything","missing?"]),"f4":(2,7.1,"dec",["Already","recorded?"]),"f5":(3,7.1,"dec",["Save","anyway?"]),"f6":(2,8.2,"proc",["Submit","the office sees it at once"]),"f7":(2,9.3,"dec",["Mistake","found later?"]),"f8":(3,9.3,"proc",["Correct the record","give a reason"]),"f9":(3,10.3,"end",["Old and new are kept","nobody can remove it"]),"f10":(2,10.3,"end",["Record is complete"]),
"d1":(4,4,"proc",["Record a delivery","school, date, items"]),"dx":(4,5,"dec",["Every item","in the list?"]),"dn":(4,6.1,"proc",["Add what is missing","book, material, standard"]),"d2":(4,7.1,"proc",["Save it","School Leader counts: A"]),"d3":(4,8.1,"dec",["To change it:","counted yet?"]),"d4":(4,9.2,"end",["Change or cancel","no reason needed"]),"d5":(4,10.2,"end",["Change the numbers","date or note, with a reason"]),
"m1":(5,4,"proc",["Choose a month","on the dashboard"]),"m2":(5,5,"dec",["School with","no records?"]),"m3":(5,6.1,"proc",["Copy a reminder","send by WhatsApp or SMS"]),"m4":(5,7.1,"proc",["Search and filter","records, stock, deliveries"]),"m5":(5,8.1,"end",["Download","open it in Excel"]),
"h1":(6,4,"proc",["Compare teams","of Programme Managers"]),
"a1":(7,4,"proc",["Add or edit","people and schools"]),"aL":(7,5,"proc",["New School Leader","takes over the school"]),"a2":(7,6,"proc",["Assign each school","to a Manager and a Head"]),"a3":(7,7,"dec",["Remove one:","has records?"]),"a4":(7,8.1,"end",["Close the school","its records are kept"]),"a5":(7,9.1,"end",["Delete the school"])}
c=C(N,cx,cy,184,62,140,88);T="Masoom M&E: flow chart, version 3"
o=[head(W,H,T,"The steps and decisions for each role after signing in.","What each person can do after signing in, and the decisions along the way. Read from top to bottom.")]
for a,b,bg in [(0,4,"#fffaf0"),(4,6,"#f3f3fb"),(6,7,"#eef7f4"),(7,8,"#f6f6f9")]:
    o.append(f'<rect x="{X0+a*CP+4}" y="{cy(2.8)-46}" width="{(b-a)*CP-8}" height="{cy(10.3)+48-cy(2.8)+46}" rx="16" fill="{bg}" stroke="{LN}"/>')
c.go("s","in","b","t");c.go("in","role","b","t")
y=cy(2.8)-58
for r in "LPDA": c.go("role",r,"b","t","y",y=y)
y=cy(3.4)
for r,k in (("L","s1"),("L","c1"),("L","f1"),("P","d1"),("P","m1")): c.go(r,k,"b","t","y",y=y)
c.go("D","h1","b","t");c.go("A","a1","b","t")
def col(*ns):
    for a,b in zip(ns,ns[1:]): c.go(a,b,"b","t")
def side(a,b,n,d=100):  # leave on the left, skip the next box
    c.go(a,b,"l","l","x",x=cx(N[a][0])-d);c.label(cx(N[a][0])-84,cy(N[a][1])-17,n)
def dn(a,b,t): c.label(cx(N[a][0]),(c.p(a,"b")[1]+c.p(b,"t")[1])/2-3,t)
col("s1","s2","s3");dn("s2","s3","Yes");side("s2","s4","No")
col("c1","c2","c3","c4","c5");dn("c3","c4","No");side("c3","c5","Yes")
col("f1","f2","f3","f4","f6","f7","f10");dn("f3","f4","No");dn("f4","f6","No");dn("f7","f10","No")
c.go("f4","f5","r","l");c.label(cx(2.5),cy(7.1)-17,"Yes")
c.go("f5","f6","b","r","vh");c.label(cx(3),cy(7.1)+62,"Yes")
c.go("f5","f2","t","r","vh",True);c.label(cx(3),cy(6)+36,"No, go back",True)
q=c.p("f3","r");c.path([q,(cx(3)-3,q[1])],True,("f3",));c.label(cx(2.5)+6,q[1]-17,"Yes",True)
c.go("f7","f8","r","l");c.label(cx(2.5)-8,cy(9.3)-17,"Yes");c.go("f8","f9","b","t")
col("d1","dx","dn","d2","d3","d4");dn("dx","dn","No");side("dx","d2","Yes");dn("d3","d4","No");side("d3","d5","Yes")
col("m1","m2","m3","m4","m5");dn("m2","m3","Yes");side("m2","m4","No")
c.go("h1","m2","b","r","vh")
col("a1","aL","a2","a3","a4");dn("a3","a4","Yes");side("a3","a5","No")
c.nodes();c.check()
o+=c.o+c.lab+[key([("start","Start"),("role","Role"),("proc","Step"),("dec","Decision"),("end","Result")],H-30,"Goes back to an earlier step"),"</svg>"]
save("flowchart-v3",T,"\n".join(o),["After any result, the person can go back to their home screen or sign out.","Leaving a half-filled form asks first, so typed work is not lost by accident.","A correction goes through the same checks as a new form: nothing missing, and a warning if it looks already recorded.","The app also warns when the same items were already sent to a school on the same date.","Counting a delivery again is allowed, with a reason.","The Programme Head sees deliveries and stock but cannot record or change them.","Removing a staff member moves their schools to another person, or leaves them unassigned.","Each school has one School Leader. A new one takes over, and past records keep the old name.","The Programme Manager and the Office Admin both keep the lists of books, materials and standards. Std 1 to 10 are always there.",'<a href="swimlane-v3.html">See the swimlane chart</a> for how the work passes between people.'],1500)
print("ok")
