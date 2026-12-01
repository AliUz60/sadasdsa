import { Chess } from "https://esm.sh/chess.js@1.2.0";

const chess = new Chess();
const boardEl = document.querySelector("#board");
const $ = (id) => document.getElementById(id);
const pieceGlyph = { w:{k:"♔",q:"♕",r:"♖",b:"♗",n:"♘",p:"♙"}, b:{k:"♚",q:"♛",r:"♜",b:"♝",n:"♞",p:"♟"} };
const pieceNames={q:"Vezir",r:"Kale",b:"Fil",n:"At"};
let selected=null, legalForSelected=[], lastMove=null, mode="bot", humanColor="w", botLevel=2, flipped=false, pendingPromotion=null, gameStarted=false, botThinking=false;
let historySan=[], captured={w:[],b:[]};
const pieceValue={p:100,n:320,b:330,r:500,q:900,k:20000};
const files="abcdefgh";
const squareName=(row,col)=>files[col]+(8-row);
const coord=(sq)=>({row:8-Number(sq[1]),col:files.indexOf(sq[0])});
function toast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2200);}
function renderBoard(){
  boardEl.innerHTML="";
  const legalDest=legalForSelected.map(m=>m.to);
  const lastSquares=lastMove?[lastMove.from,lastMove.to]:[];
  for(let row=0;row<8;row++)for(let col=0;col<8;col++){
    const r=flipped?7-row:row,c=flipped?7-col:col;
    const sq=squareName(r,c), piece=chess.get(sq);
    const tile=document.createElement("button");tile.className="square "+((r+c)%2===0?"light":"dark");
    tile.dataset.square=sq;tile.setAttribute("aria-label",sq);
    if(lastSquares.includes(sq))tile.classList.add("last-move");
    if(sq===selected)tile.classList.add("selected");
    if(legalDest.includes(sq))tile.classList.add(piece?"capture-target":"move-target");
    if(chess.isCheck()&&piece?.type==="k"&&piece.color===chess.turn())tile.classList.add("in-check");
    if(col===0)tile.insertAdjacentHTML("beforeend",`<span class="rank-label">${8-r}</span>`);
    if(r===7)tile.insertAdjacentHTML("beforeend",`<span class="file-label">${files[c]}</span>`);
    if(piece){const span=document.createElement("span");span.className=`piece ${piece.color==="w"?"white-piece":"black-piece"}`;span.textContent=pieceGlyph[piece.color][piece.type];tile.appendChild(span);}
    if(legalDest.includes(sq)&&!piece){const dot=document.createElement("span");dot.className="move-dot";tile.appendChild(dot);}
    tile.addEventListener("click",()=>onSquare(sq));boardEl.appendChild(tile);
  }
}
function onSquare(sq){
  if(!gameStarted||chess.isGameOver()||botThinking||(mode==="bot"&&chess.turn()!==humanColor))return;
  const piece=chess.get(sq);
  if(selected&&legalForSelected.some(m=>m.to===sq)){
    const candidates=legalForSelected.filter(m=>m.to===sq);
    if(candidates.some(m=>m.promotion)){showPromotion(candidates);return;}
    makeMove({from:selected,to:sq});return;
  }
  if(piece&&piece.color===chess.turn()){
    selected=sq;legalForSelected=chess.moves({square:sq,verbose:true});renderBoard();return;
  }
  selected=null;legalForSelected=[];renderBoard();
}
function showPromotion(moves){
  pendingPromotion=moves;
  const box=$("promotionOptions");box.innerHTML="";
  for(const type of ["q","r","b","n"]){
    const color=chess.turn();const btn=document.createElement("button");btn.className="promotion-piece";btn.innerHTML=`<span>${pieceGlyph[color][type]}</span><small>${pieceNames[type]}</small>`;
    btn.onclick=()=>{$("promotionModal").classList.remove("show");makeMove({from:moves[0].from,to:moves[0].to,promotion:type});pendingPromotion=null;};box.appendChild(btn);
  }
  $("promotionModal").classList.add("show");
}
function makeMove(move){
  try{
    const result=chess.move(move);
    if(!result)return;
    if(result.captured)captured[result.color].push(result.captured);
    historySan.push(result.san);lastMove={from:result.from,to:result.to};selected=null;legalForSelected=[];
    render();if(mode==="bot"&&!chess.isGameOver()&&chess.turn()!==humanColor)botMove();
  }catch(e){console.warn(e);}
}
function evalPosition(){
  if(chess.isCheckmate())return chess.turn()==="w"?-100000:100000;
  let score=0;
  const center=["d4","e4","d5","e5","c4","f4","c5","f5"];
  for(const sq of chess.board().flatMap((rank,r)=>rank.map((p,c)=>p?{p,sq:squareName(r,c)}:null).filter(Boolean))){
    const p=sq.p;let val=pieceValue[p.type];
    const {row,col}=coord(sq.sq);const centerBonus=(3.5-Math.abs(3.5-col))+(3.5-Math.abs(3.5-row));
    if(p.type==="p")val+= (p.color==="w"?(6-row):(row-1))*7;
    if(["n","b"].includes(p.type))val+=centerBonus*5;
    if(center.includes(sq.sq))val+=8;
    score+=p.color==="w"?val:-val;
  }
  return score;
}
function minimax(depth,alpha,beta,maximizing){
  if(depth===0||chess.isGameOver())return evalPosition();
  const moves=chess.moves({verbose:true});
  moves.sort((a,b)=>moveOrder(b)-moveOrder(a));
  if(maximizing){let best=-Infinity;for(const m of moves){chess.move(m);best=Math.max(best,minimax(depth-1,alpha,beta,false));chess.undo();alpha=Math.max(alpha,best);if(beta<=alpha)break;}return best;}
  let best=Infinity;for(const m of moves){chess.move(m);best=Math.min(best,minimax(depth-1,alpha,beta,true));chess.undo();beta=Math.min(beta,best);if(beta<=alpha)break;}return best;
}
function moveOrder(m){return (m.captured?pieceValue[m.captured]*10-pieceValue[m.piece]:0)+(m.promotion?800:0)+(m.san.includes("+")?40:0);}
function chooseBotMove(){
  const moves=chess.moves({verbose:true});if(!moves.length)return null;
  moves.sort((a,b)=>moveOrder(b)-moveOrder(a));
  const depth=botLevel===1?1:botLevel===2?2:3;
  let best=null,bestScore=-Infinity;
  for(const m of moves){
    chess.move(m);const score=minimax(depth-1,-Infinity,Infinity,chess.turn()==="w");chess.undo();
    // Bot seeks score from its own perspective.
    const botIsWhite=humanColor==="b";
    const adjusted=botIsWhite?score:-score;
    const noise=botLevel===1?(Math.random()*100-50):botLevel===2?(Math.random()*12-6):0;
    const final=adjusted+noise;
    if(best===null||final>bestScore){best=m;bestScore=final;}
  }
  return best;
}
function botMove(){
  if(chess.isGameOver()||chess.turn()===humanColor)return;
  botThinking=true;$("turnDetail").textContent="Bot düşünüyor…";renderStatus();
  setTimeout(()=>{const m=chooseBotMove();botThinking=false;if(m)makeMove({from:m.from,to:m.to,promotion:m.promotion});},420);
}
function render(){
  renderBoard();renderStatus();renderMoves();renderCaptured();renderPlayers();
}
function renderStatus(){
  const turn=chess.turn(), check=chess.isCheck();
  $("turnPiece").textContent=pieceGlyph[turn][ "p"];
  $("turnTitle").textContent=turn==="w"?"Beyaz oynuyor":"Siyah oynuyor";
  if(chess.isCheckmate()){$("turnTitle").textContent="Şah mat!";$("turnDetail").textContent=`${turn==="w"?"Siyah":"Beyaz"} kazandı`; $("statusMessage").textContent="Oyun şah mat ile sona erdi. Yeni oyun başlatabilirsin.";}
  else if(chess.isDraw()){$("turnTitle").textContent="Berabere";$("turnDetail").textContent=chess.isStalemate()?"Pat":"Beraberlik";$("statusMessage").textContent="Oyun berabere bitti.";}
  else {$("turnDetail").textContent=botThinking?"Bot düşünüyor…":check?"Şah!":"Hamleni seç";$("statusMessage").textContent=check?"Şah altındasın! Şahını güvene al.":botThinking?"Bot hamlesini hesaplıyor…":"Tahtada bir taş seç ve hedef kareye tıkla.";}
  $("moveCount").textContent=String(historySan.length);
}
function renderMoves(){
  const list=$("moveList");if(!historySan.length){list.innerHTML='<div class="empty-moves">İlk hamleni yap ✨</div>';return;}
  list.innerHTML="";
  for(let i=0;i<historySan.length;i+=2){const row=document.createElement("div");row.className="move-row";row.innerHTML=`<span class="move-number">${Math.floor(i/2)+1}.</span><span>${historySan[i]||""}</span><span>${historySan[i+1]||""}</span>`;list.appendChild(row);}
  list.scrollTop=list.scrollHeight;
}
function renderCaptured(){
  const glyphs=(list,color)=>list.map(p=>pieceGlyph[color][p]).join(" ")||"—";
  $("capturedWhite").textContent=glyphs(captured.b,"b");
  $("capturedBlack").textContent=glyphs(captured.w,"w");
}
function renderPlayers(){
  if(mode==="local"){
    $("topName").textContent="Oyuncu 2";$("bottomName").textContent="Oyuncu 1";$("topSub").textContent="Siyah taşlar";$("bottomSub").textContent="Beyaz taşlar";
  }else{
    $("topName").textContent=humanColor==="w"?"NEON BOT":"Sen";$("bottomName").textContent=humanColor==="w"?"Sen":"NEON BOT";
    $("topSub").textContent=humanColor==="w"?"Siyah • Bot":"Siyah taşlar";$("bottomSub").textContent=humanColor==="w"?"Beyaz taşlar":"Beyaz • Bot";
  }
}
function resetGame(){
  chess.reset();selected=null;legalForSelected=[];lastMove=null;historySan=[];captured={w:[],b:[]};flipped=false;botThinking=false;gameStarted=true;
  render();if(mode==="bot"&&humanColor==="b")botMove();
}
function undo(){
  if(!historySan.length)return;
  if(mode==="bot"&&historySan.length>=2){chess.undo();chess.undo();historySan.splice(-2);}
  else{chess.undo();historySan.pop();}
  // Rebuild capture tracking from the move history after undo.
  captured={w:[],b:[]};const temp=new Chess();
  for(const san of historySan){const m=temp.move(san);if(m.captured)captured[m.color].push(m.captured);}
  lastMove=historySan.length?(()=>{const t=new Chess();let last;historySan.forEach(s=>last=t.move(s));return {from:last.from,to:last.to};})():null;
  selected=null;legalForSelected=[];render();
}
$("undoBtn").onclick=undo;
$("flipBtn").onclick=()=>{flipped=!flipped;renderBoard();};
$("newGameBtn").onclick=()=>openModal();
$("settingsBtn").onclick=()=>openModal();
function openModal(){$("startModal").classList.add("show");}
document.querySelectorAll(".mode-card").forEach(btn=>btn.onclick=()=>{document.querySelectorAll(".mode-card").forEach(b=>b.classList.remove("selected"));btn.classList.add("selected");mode=btn.dataset.mode;$("botOptions").style.display=mode==="bot"?"block":"none";});
document.querySelectorAll("[data-color]").forEach(btn=>btn.onclick=()=>{document.querySelectorAll("[data-color]").forEach(b=>b.classList.remove("selected"));btn.classList.add("selected");humanColor=btn.dataset.color;});
document.querySelectorAll("[data-level]").forEach(btn=>btn.onclick=()=>{document.querySelectorAll("[data-level]").forEach(b=>b.classList.remove("selected"));btn.classList.add("selected");botLevel=Number(btn.dataset.level);});
$("startBtn").onclick=()=>{$("startModal").classList.remove("show");resetGame();};
render();