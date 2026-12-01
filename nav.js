document.addEventListener('DOMContentLoaded',()=>{
 const views={home:document.getElementById('homeView'),chess:document.getElementById('chessView'),tank:document.getElementById('tankView')};
 function show(v){if(!views[v])return;Object.entries(views).forEach(([k,e])=>e.classList.toggle('active',k===v));document.querySelectorAll('.nav').forEach(n=>n.classList.toggle('active',n.dataset.view===v));}
 document.querySelectorAll('.nav[data-view]').forEach(b=>b.addEventListener('click',()=>show(b.dataset.view)));
 document.querySelectorAll('[data-open]').forEach(b=>b.addEventListener('click',()=>show(b.dataset.open)));
 document.querySelectorAll('.game-card[data-open]').forEach(b=>b.addEventListener('click',()=>show(b.dataset.open)));
});
