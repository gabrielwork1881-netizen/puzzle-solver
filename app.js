(function(){
var ORDER="URFDLB";
var COLORS={W:"#f4f4f4",Y:"#f2cc1f",R:"#d92b2b",O:"#f58220",G:"#2e9e44",B:"#2060d0"};
var NAMES={W:"white",Y:"yellow",R:"red",O:"orange",G:"green",B:"blue"};
var FACENAME={U:"top",D:"bottom",L:"left",R:"right",F:"front",B:"back"};
var DEFAULTS=["W","R","G","Y","O","B"];
var POS={U:[1,2],L:[2,1],F:[2,2],R:[2,3],B:[2,4],D:[3,2]};
var state=[],sel="W",ready=false,moves=[],step=0,baseStr="",inv={};

function solvedState(){var s=[];for(var f=0;f<6;f++)for(var i=0;i<9;i++)s.push(DEFAULTS[f]);return s}
state=solvedState();

var $=function(id){return document.getElementById(id)};
var net=$("net"),msg=$("msg");

function buildPalette(){
  var p=$("pal");p.innerHTML="";
  Object.keys(COLORS).forEach(function(k){
    var b=document.createElement("button");
    b.className="sw"+(k===sel?" on":"");b.style.background=COLORS[k];b.title=NAMES[k];b.setAttribute("aria-label",NAMES[k]);
    b.onclick=function(){sel=k;buildPalette()};
    p.appendChild(b);
  });
}

function render(arr,locked){
  net.innerHTML="";net.className="net"+(locked?" locked":"");
  for(var f=0;f<6;f++){
    var L=ORDER[f],w=document.createElement("div");
    w.style.gridRow=POS[L][0];w.style.gridColumn=POS[L][1];
    var face=document.createElement("div");face.className="face";
    for(var i=0;i<9;i++){
      var c=document.createElement("button");c.className="cell";
      c.style.background=COLORS[arr[f*9+i]];
      c.setAttribute("aria-label",FACENAME[L]+" sticker "+(i+1));
      (function(idx){c.onclick=function(){if(locked)return;state[idx]=sel;render(state,false);msg.textContent="";}})(f*9+i);
      face.appendChild(c);
    }
    var l=document.createElement("div");l.className="lbl";l.textContent=FACENAME[L];
    w.appendChild(face);w.appendChild(l);net.appendChild(w);
  }
}

function toFacelets(){
  var map={},used={};
  for(var f=0;f<6;f++){var c=state[f*9+4];if(map[c]){return {err:"Two of the center stickers are the same color. Each face needs its own center color."}}map[c]=ORDER[f]}
  var cnt={};state.forEach(function(c){cnt[c]=(cnt[c]||0)+1});
  for(var k in COLORS){if((cnt[k]||0)!==9)return {err:"Every color must appear exactly 9 times. Right now "+NAMES[k]+" appears "+(cnt[k]||0)+"."}}
  inv={};for(var c2 in map)inv[map[c2]]=c2;
  return {str:state.map(function(c){return map[c]}).join("")};
}

function describe(m){
  var f=m[0],suf=m.slice(1),n=FACENAME[f];
  if(suf==="2")return "Turn the "+n+" face a half turn (180°). Either direction works.";
  if(suf==="'")return "Turn the "+n+" face a quarter turn counter-clockwise.";
  return "Turn the "+n+" face a quarter turn clockwise.";
}
function pretty(m){return m.replace("'","′")}

function stateAt(n){
  var c=Cube.fromString(baseStr);
  for(var i=0;i<n;i++)c.move(moves[i]);
  return c.asString().split("").map(function(L){return inv[L]});
}

function showStep(){
  render(stateAt(step),true);
  var done=step>=moves.length;
  $("count").textContent=done?"":"Move "+(step+1)+" of "+moves.length;
  $("mv").textContent=done?"Solved! 🎉":pretty(moves[step]);
  $("say").textContent=done?"Every face is now a single color.":describe(moves[step]);
  $("hold").textContent="Hold the cube with the "+NAMES[state[4]]+"-center face on top and the "+NAMES[state[22]]+"-center face toward you. Keep that grip for every move.";
  $("prev").disabled=step===0;$("next").disabled=done;
  var ch=$("chips");ch.innerHTML="";
  moves.forEach(function(m,i){
    var b=document.createElement("button");
    b.className="chip"+(i===step?" on":(i<step?" done":""));b.textContent=pretty(m);
    b.onclick=function(){step=i;showStep()};ch.appendChild(b);
  });
}

function enterEdit(){
  $("sol").classList.add("hidden");$("editBtns").classList.remove("hidden");$("edit").classList.remove("hidden");
  render(state,false);msg.textContent="";
}

$("solve").onclick=function(){
  if(!ready){msg.className="err";msg.textContent="The solver is still loading. Try again in a moment.";return}
  var r=toFacelets();
  if(r.err){msg.className="err";msg.textContent=r.err;return}
  baseStr=r.str;msg.className="ok";msg.textContent="Solving…";
  setTimeout(function(){
    var sol=null;
    try{sol=Cube.fromString(baseStr).solve()}catch(e){sol=null}
    if(sol===null||sol===undefined){msg.className="err";msg.textContent="That color pattern can’t happen on a real cube. Check for a sticker you painted wrong (a swapped pair or a single twisted corner is the usual cause).";return}
    moves=sol.trim()?sol.trim().split(/\s+/):[];
    var chk=Cube.fromString(baseStr);moves.forEach(function(m){chk.move(m)});
    if(!chk.isSolved()){msg.className="err";msg.textContent="That color pattern can’t happen on a real cube. Check your stickers and try again.";return}
    if(!moves.length){msg.className="ok";msg.textContent="This cube is already solved.";return}
    step=0;msg.textContent="";
    $("edit").classList.add("hidden");$("editBtns").classList.add("hidden");$("sol").classList.remove("hidden");
    showStep();$("sol").scrollIntoView({block:"nearest"});
  },30);
};
$("next").onclick=function(){if(step<moves.length){step++;showStep()}};
$("prev").onclick=function(){if(step>0){step--;showStep()}};
$("back2edit").onclick=enterEdit;
$("reset").onclick=function(){state=solvedState();render(state,false);msg.textContent=""};
$("clear").onclick=function(){
  for(var f=0;f<6;f++)for(var i=0;i<9;i++)if(i!==4)state[f*9+i]="W";
  render(state,false);msg.textContent="";
};

buildPalette();render(state,false);
if(typeof Cube==="undefined"||!Cube.initSolver){msg.className="err";msg.textContent="The solver library didn’t load. Check your connection and reload the page."}
else setTimeout(function(){
  try{Cube.initSolver();ready=true;msg.className="ok";msg.textContent="Solver ready."}
  catch(e){msg.className="err";msg.textContent="The solver couldn’t start. Reload the page."}
},60);
})();
