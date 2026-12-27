// Datos de la demo: colores, trazos, Doodlings, retos (idénticos al original 2D).
const T=(es,en)=>({es,en});
const CN=[{es:'Rojo',en:'Red',c:'#d9534f'},{es:'Naranja',en:'Orange',c:'#ee8f33'},{es:'Amarillo',en:'Yellow',c:'#f0c53f'},{es:'Verde',en:'Green',c:'#59ae5e'},{es:'Azul',en:'Blue',c:'#4685d6'},{es:'Violeta',en:'Violet',c:'#8d63c8'},{es:'Blanco',en:'White',c:'#f3f1ea'}];
function cmult(a,b){if(a<0||a>5||b>5)return 1;const d=(b-a+6)%6;return(d===1||d===2)?1.5:(d===4||d===5)?0.67:1;}

const MV={
g:{n:T('Garabato','Scribble'),p:22,c:3,col:-1},
s:{n:T('Chupatinta','Ink Sip'),p:16,c:4,col:-1,steal:9},
wb1:{n:T('Borrón Blanco','White Smudge'),p:44,c:0,col:-1},
wb2:{n:T('Eco en Blanco','Blank Echo'),p:16,c:0,col:-1,steal:12},
wb3:{n:T('Lavado Total','Total Wash'),p:26,c:0,col:-1,all:true}};
const CM=[
[['Chispazo','Spark Stroke'],['Salpicón Carmín','Crimson Splash'],['Gran Llamarada','Big Blaze']],
[['Pincelada','Brushstroke'],['Salpicón Ocre','Amber Splat'],['Remolino Naranja','Orange Swirl']],
[['Destello','Flash Line'],['Rayo de Cera','Wax Ray'],['Sol de Tiza','Chalk Sun']],
[['Brote de Tinta','Ink Sprout'],['Espiral Verde','Green Spiral'],['Selva Dibujada','Drawn Jungle']],
[['Gota Fría','Cold Drop'],['Ola de Pluma','Quill Wave'],['Marea Añil','Indigo Tide']],
[['Sombra Suave','Soft Shade'],['Niebla Violeta','Violet Mist'],['Noche Tintada','Inked Night']]];
CM.forEach((arr,ci)=>['a','b','c'].forEach((k,i)=>{MV[ci+k]={n:T(arr[i][0],arr[i][1]),p:[34,52,74][i],c:[6,11,16][i],col:ci};}));

const SP={};
function def(id,name,col,st,shape,feat,o){SP[id]=Object.assign({id,name,col,hp:st[0],atk:st[1],def:st[2],spd:st[3],ink:st[4],shape,feat,idx:Object.keys(SP).length},o||{});}
// starters (one per colour). Their next forms exist but are locked in the demo.
def('foxquill','Foxquill',0,[40,12,9,12,34],[3,.09,0,40,32],'fox',{starter:1,evo:'calligrafox',lockedEvo:1});
def('brushog','Brushog',1,[46,10,12,8,34],[5,.1,1,40,30],'hog',{starter:1,evo:'gouachog',lockedEvo:1});
def('chalkoala','Chalkoala',2,[44,11,10,9,36],[2,.06,0,38,36],'koala',{starter:1,evo:'charcoala',lockedEvo:1});
def('palettle','Palettle',3,[48,9,13,7,34],[4,.07,2,42,30],'turtle',{starter:1,evo:'aquarettle',lockedEvo:1});
def('penguill','Penguill',4,[42,10,10,11,36],[2,.05,0,32,40],'peng',{starter:1,evo:'emperquill',lockedEvo:1});
def('inkoon','Inkoon',5,[40,12,8,12,34],[3,.08,1,38,32],'raccoon',{starter:1,evo:'noctoon',lockedEvo:1});
// second creature of each colour
def('ladyblot','Ladyblot',0,[36,10,13,9,32],[3,.05,0,38,30],'ladybug');
def('marmalizard','Marmalizard',1,[38,11,10,10,32],[3,.08,0,42,28],'lizard');
def('sunflowrite','Sunflowrite',2,[40,9,11,8,38],[4,.05,0,36,36],'flower');
def('leafrog','Leafrog',3,[37,10,10,11,32],[3,.07,1,36,32],'frog');
def('blueberrat','Blueberrat',4,[34,11,9,13,32],[2,.08,0,34,30],'rat');
def('scribbat','Scribbat',5,[34,10,9,13,34],[3,.07,2,32,30],'bat');
// two early lines: they change form at Mastery 2
def('smudgeon','Smudgeon',4,[36,9,9,12,30],[3,.06,0,34,32],'pigeon',{evo:'smudgeagle'});
def('smudgeagle','Smudgeagle',4,[52,13,12,13,38],[3,.06,0,40,36],'eagle',{evolved:1});
def('pigmoth','Pigmoth',1,[34,9,9,12,32],[4,.06,1,30,32],'moth',{evo:'pigmonarch'});
def('pigmonarch','Pigmonarch',1,[48,12,11,14,40],[4,.06,1,36,36],'monarch',{evolved:1});
// locked next forms of the starters (not obtainable in the demo)
[['calligrafox',0],['gouachog',1],['charcoala',2],['aquarettle',3],['emperquill',4],['noctoon',5]].forEach(([id,c],i)=>{const b=SP[Object.keys(SP)[i]];def(id,id[0].toUpperCase()+id.slice(1),c,[b.hp*1.35|0,b.atk*1.3|0,b.def*1.3|0,b.spd*1.2|0,b.ink*1.2|0],b.shape,b.feat,{locked:1,evolved:1});});
def('marmawhite','Marmalizard',6,[112,13,11,9,150],[3,.08,0,56,44],'lizard',{boss:1,mv:['wb1','wb2','wb3']});
const DEX=Object.keys(SP).filter(k=>!SP[k].boss);
const OBT=DEX.filter(k=>!SP[k].locked);

function cname(c){return c.nick||SP[c.sp].name;}
function S(c,k){const sp=SP[c.sp];return sp[k]*(1+.12*(c.star-1))*(c.q||1)*(c.boceto?.6:1)*(c.sc||1);}
function maxhp(c){return Math.round(S(c,'hp'));}
function maxink(c){const sp=SP[c.sp];return Math.round(sp.ink*(1+.12*(c.star-1))*(c.boceto?.7:1));}
function mk(id,o){const c=Object.assign({sp:id,nick:'',star:1,q:1,asleep:0,boceto:false,rp:0,sc:1,uid:Math.random().toString(36).slice(2)},o||{});c.hp=maxhp(c);c.ink=maxink(c);return c;}
function movesOf(c){const sp=SP[c.sp];if(sp.mv)return sp.mv;const m=[sp.col+'a',sp.col+'b',(sp.idx%2?'s':'g')];if(c.star>=2)m.push(sp.col+'c');return m;}
function retoOf(c){const sp=SP[c.sp];const k=sp.idx%3;const fast=!!sp.evo&&!sp.starter;if(k===0)return{t:'wins',n:fast?2:3};if(k===1)return{t:'adv',n:3};return{t:'m2',n:3};}
const WILD={camino:[['ladyblot',1],['leafrog',1]],primavera:[['ladyblot',3],['leafrog',3],['sunflowrite',3],['marmalizard',2],['blueberrat',2],['scribbat',2],['smudgeon',3],['pigmoth',3],['foxquill',1],['brushog',1],['chalkoala',1],['palettle',1],['penguill',1],['inkoon',1]]};

export{CN,cmult,MV,SP,DEX,OBT,cname,S,maxhp,maxink,mk,movesOf,retoOf,WILD};
