// UI-objeto: globo terrestre de mesa com termômetros e fitas de anomalia.
export const paginaHTML = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8">
<title>ARA 917 · Clima &amp; Planeta</title><style>
body{margin:0;background:#10222f;font-family:Georgia,serif;color:#eaf2f8}
.mesa{max-width:920px;margin:22px auto;background:linear-gradient(#1d3a52,#16303f);border-radius:16px;padding:22px 30px 28px;box-shadow:0 18px 50px #000a}
h1{margin:0;text-align:center;font-size:33px}.sub{text-align:center;color:#a9c6da;margin:6px 0 8px}
.cena{display:flex;justify-content:center;align-items:flex-end;gap:44px;padding:8px 0 0}
.globo{width:300px;height:300px;border-radius:50%;position:relative;overflow:hidden;
 background:radial-gradient(circle at 35% 30%,#7fb8d9,#2471a3 55%,#154a6e);
 box-shadow:inset -28px -18px 50px #0007,0 14px 30px #0008;transform:rotate(-8deg)}
.continente{position:absolute;background:#7fae5a;border-radius:46% 54% 60% 40%}
.meridiano{position:absolute;inset:0;border-radius:50%;border:1px solid #ffffff33}
.suporte{width:170px;height:16px;background:#8a6b42;border-radius:8px;margin:-6px auto 0}
.haste{width:16px;height:44px;background:#8a6b42;margin:0 auto}
.termo{text-align:center}
.tubo{width:26px;height:230px;background:#eaf2f8;border:3px solid #a9c6da;border-radius:14px;margin:0 auto;position:relative;overflow:hidden}
.mercurio{position:absolute;bottom:0;left:0;right:0;background:linear-gradient(#e67e6b,#c0392b);transition:height .6s}
.bulbo{width:52px;height:52px;border-radius:50%;background:#c0392b;margin:-8px auto 0;border:3px solid #a9c6da}
.fitas{display:flex;align-items:flex-end;gap:6px;height:120px;border-bottom:3px solid #a9c6da;margin:20px 6px 0;padding:0 8px}
.fita{flex:1;border-radius:4px 4px 0 0;position:relative}
.anos{display:flex;gap:6px;padding:5px 8px 0}.anos div{flex:1;text-align:center;font-size:12px;color:#a9c6da}
.painel{background:#eaf2f8;color:#1d3a52;border-radius:10px;margin-top:18px;padding:16px 22px}
.painel h2{margin:0 0 8px;font-size:20px}
textarea{width:100%;height:92px;font-family:monospace}
button{background:#2471a3;color:#fff;border:0;border-radius:20px;padding:9px 22px;font-family:inherit;font-size:16px;cursor:pointer}
#resultado{font-weight:bold;white-space:pre-line}
.aviso{font-size:13px;color:#7a5a35}
</style></head><body><div class="mesa">
<h1>🌍 Clima &amp; Planeta</h1>
<p class="sub">globo de mesa, termômetros e fitas de anomalia · ARA 917 · local e privado</p>
<div class="cena">
 <div class="termo"><div class="tubo"><div class="mercurio" id="mercBase" style="height:55%"></div></div>
 <div class="bulbo"></div><p>linha de base<br><b id="rotBase">—</b></p></div>
 <div><div class="globo" id="globo">
   <div class="continente" style="left:16%;top:18%;width:34%;height:30%"></div>
   <div class="continente" style="left:30%;top:52%;width:20%;height:34%"></div>
   <div class="continente" style="left:58%;top:14%;width:30%;height:26%"></div>
   <div class="continente" style="left:62%;top:48%;width:18%;height:24%"></div>
   <div class="meridiano"></div>
 </div><div class="haste"></div><div class="suporte"></div></div>
 <div class="termo"><div class="tubo"><div class="mercurio" id="mercAtual" style="height:68%"></div></div>
 <div class="bulbo"></div><p>média recente<br><b id="rotAtual">—</b></p></div>
</div>
<div class="fitas" id="fitas"></div><div class="anos" id="anos"></div>
<div class="painel"><h2>Analisar sua série CSV local</h2>
<p>Formato: <code>AAAA-MM,temperatura</code> por linha. Nada sai da máquina.</p>
<textarea id="csv"></textarea>
<p><button onclick="analisar()">Calcular anomalias e graus-dia</button></p>
<p id="resultado"></p>
<p class="aviso">A série inicial é FICTÍCIA, gerada por fórmula e rotulada — não são dados climáticos reais e isto não é uma previsão climática. A tendência é apenas a reta descritiva da série fornecida.</p>
</div></div>
<script>
function desenhar(j){
  document.getElementById('rotBase').textContent=j.mediaBase.toFixed(2)+' °C ('+j.baseInicio+'–'+j.baseFim+')';
  const atual=j.mediaMovel[j.mediaMovel.length-1].valor;
  document.getElementById('rotAtual').textContent=atual.toFixed(2)+' °C';
  const escala=v=>Math.max(4,Math.min(96,(v+5)/40*100))+'%';
  document.getElementById('mercBase').style.height=escala(j.mediaBase);
  document.getElementById('mercAtual').style.height=escala(atual);
  const porAno={};
  j.anomalias.forEach(a=>{const ano=a.data.slice(0,4);(porAno[ano]=porAno[ano]||[]).push(a.anomalia);});
  const anos=Object.keys(porAno).sort();
  const medias=anos.map(ano=>porAno[ano].reduce((s,x)=>s+x,0)/porAno[ano].length);
  const max=Math.max(0.5,...medias.map(Math.abs));
  const f=document.getElementById('fitas'),r=document.getElementById('anos');
  f.innerHTML='';r.innerHTML='';
  anos.forEach((ano,i)=>{
    const d=document.createElement('div');d.className='fita';
    d.style.height=(Math.abs(medias[i])/max*105+4)+'px';
    d.style.background=medias[i]>=0?'#c0392b':'#5dade2';
    d.title=ano+': '+(medias[i]>=0?'+':'')+medias[i].toFixed(2)+' °C';
    f.appendChild(d);
    const l=document.createElement('div');l.textContent=ano;r.appendChild(l);
  });
  document.getElementById('resultado').textContent=
    j.n+' registros ('+j.periodo+') · média geral '+j.mediaGeral.toFixed(2)+' °C\\n'+
    'Meses acima da base: '+j.mesesAcimaDaBase+' de '+j.n+' · extremos '+j.minima.temp.toFixed(2)+' °C ('+j.minima.data+') a '+j.maxima.temp.toFixed(2)+' °C ('+j.maxima.data+')\\n'+
    'Graus-dia (base 18 °C): aquecimento '+j.grausDiaAquecimento.toFixed(0)+', resfriamento '+j.grausDiaResfriamento.toFixed(0)+'\\n'+
    'Tendência descritiva: '+(j.tendenciaPorDecada>=0?'+':'')+j.tendenciaPorDecada.toFixed(2)+' °C/década (não é previsão)';
}
async function analisar(){
  const r=await fetch('/api/analisar',{method:'POST',headers:{'Content-Type':'text/plain'},
    body:document.getElementById('csv').value});
  const j=await r.json();
  if(j.erro){document.getElementById('resultado').textContent=j.erro;return;}
  desenhar(j);
}
fetch('/api/demo').then(r=>r.json()).then(j=>{
  document.getElementById('csv').value='data,temperatura\\n'+j.anomalias.map(a=>a.data+','+a.temp.toFixed(2)).join('\\n');
  desenhar(j);
});
</script></body></html>`;
