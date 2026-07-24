const sliderGroups={companySliders:[['fundamentals','基本面信心'],['balance','資產負債表安全度'],['moat','競爭優勢與需求持久性'],['management','管理層執行力']],valuationSliders:[['valuation','估值吸引力'],['riskReward','風險報酬是否足夠']],emotionSliders:[['fomo','FOMO 程度'],['fear','恐慌程度'],['pressure','倉位壓力']]};

Object.entries(sliderGroups).forEach(([containerId,items])=>{const box=document.getElementById(containerId);items.forEach(([id,label])=>{box.insertAdjacentHTML('beforeend',`<div class="slider-row"><div class="slider-title"><span>${label}</span><span id="${id}Value" class="slider-value">5</span></div><input id="${id}" type="range" min="0" max="10" value="5" aria-label="${label}"></div>`);document.getElementById(id).addEventListener('input',e=>document.getElementById(`${id}Value`).textContent=e.target.value)})});

const $=id=>document.getElementById(id);const num=id=>Number($(id).value||0);const text=id=>$(id).value.trim();const journalKey='p2d_market_decisions_v1';let currentReceipt=null;

function getEntries(){try{return JSON.parse(localStorage.getItem(journalKey)||'[]')}catch{return[]}}
function setEntries(entries){localStorage.setItem(journalKey,JSON.stringify(entries));renderJournal()}
function avg(values){return values.reduce((a,b)=>a+b,0)/values.length}
function clamp(n,min,max){return Math.min(max,Math.max(min,n))}
function money(n){return Number.isFinite(n)?new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(n):'—'}
function esc(value){return String(value??'').replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]))}

function buildReceipt(){
 const company=Math.round(avg([num('fundamentals'),num('balance'),num('moat'),num('management')])*10);
 const valuation=Math.round(avg([num('valuation'),num('riskReward')])*10);
 let emotion=Math.round(avg([num('fomo'),num('fear'),num('pressure')])*10);
 if($('reason').value==='price')emotion+=8;if($('reason').value==='emotion')emotion+=18;emotion=clamp(emotion,0,100);
 const structure=num('vwap')+num('gamma')+num('volume')+num('eventRisk');
 const price=num('price'),fair=num('fairValue'),position=num('positionPct');
 const upside=price>0&&fair>0?(fair/price-1)*100:null;
 const horizon=$('horizon').value,hasExit=$('exitPlan').value==='yes';
 const warnings=[],supports=[];let decision='等待';let tone='neutral';let headline='先不要急著行動';
 if(text('invalidation')==='')warnings.push('沒有定義投資邏輯失效條件，容易把被套誤認為長期投資。');
 if(position>=20)warnings.push('單一部位已達 20% 以上，短期波動會被心理和資產波動同時放大。');else if(position>=12)warnings.push('部位偏重，新增倉位需要更高安全邊際。');
 if(structure<=-2)warnings.push('短線結構偏不利，進場後可能快速失效。');if(structure>=2)supports.push('目前市場結構有利，但它只支持執行節奏，不保證方向。');
 if(upside!==null){if(upside>=20)supports.push(`你估計的合理價比現價高約 ${upside.toFixed(1)}%。`);else if(upside<5)warnings.push(`合理價相對現價空間只有約 ${upside.toFixed(1)}%，安全邊際有限。`)}
 if(emotion>=70){decision='暫停';tone='danger';headline='先暫停至少 30 分鐘';warnings.unshift('情緒干擾過高。此刻最大的風險是決策品質，不是下一根 K 線。')}
 else if(horizon!=='invest'&&!hasExit){decision='不進場';tone='danger';headline='先補上退出規則';warnings.unshift('非長期部位沒有明確退出條件，交易設定不完整。')}
 else if(company>=75&&valuation>=65&&(upside===null||upside>=12)){decision=position>=15?'持有／不追價':'小筆分批';tone='good';headline=position>=15?'邏輯可成立，但不要再放大部位':'可用小倉位分批執行';supports.unshift('公司與估值兩層同時提供較強支持。')}
 else if(company>=60&&valuation>=45){decision='觀察／小倉位';tone='neutral';headline='不是明顯錯誤，但安全邊際不足';supports.unshift('公司品質尚可，但目前證據不足以支持重倉。')}
 else{decision='避免買入';tone='danger';headline='市場結構不能補救公司或估值不足';warnings.unshift('公司層或估值層支持度偏低。')}
 return{id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),createdAt:new Date().toISOString(),ticker:text('ticker').toUpperCase(),actionType:$('actionType').value,horizon,price,fairValue:fair,positionPct:position,companyScore:company,valuationScore:valuation,emotionScore:emotion,structureScore:structure,decision,headline,tone,thesis:text('thesis'),invalidation:text('invalidation'),structureNote:text('structureNote'),reason:$('reason').value,exitPlan:hasExit,warnings,supports,inputs:{fundamentals:num('fundamentals'),balance:num('balance'),moat:num('moat'),management:num('management'),valuation:num('valuation'),riskReward:num('riskReward'),fomo:num('fomo'),fear:num('fear'),pressure:num('pressure'),vwap:num('vwap'),gamma:num('gamma'),volume:num('volume'),eventRisk:num('eventRisk')}}
}

function showReceipt(r){currentReceipt=r;$('resultCard').classList.remove('hidden');$('resultTitle').textContent=`${r.ticker} · ${r.actionType}`;$('decisionBadge').textContent=r.decision;$('decisionBadge').style.color=r.tone==='danger'?'var(--red)':r.tone==='good'?'var(--green)':'var(--accent)';[['company',r.companyScore],['valuation',r.valuationScore],['emotion',r.emotionScore]].forEach(([k,v])=>{$(`${k}Score`).textContent=`${v}/100`;$(`${k}Bar`).style.width=`${v}%`});const supportHtml=r.supports.length?`<h3>支持因素</h3><ul>${r.supports.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'';const warningHtml=r.warnings.length?`<h3>風險與缺口</h3><ul>${r.warnings.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'';$('decisionText').innerHTML=`<h3>${esc(r.headline)}</h3><p><strong>現價：</strong>${money(r.price)}　<strong>合理價：</strong>${r.fairValue?money(r.fairValue):'未填'}　<strong>部位：</strong>${r.positionPct}%</p>${supportHtml}${warningHtml}`;$('resultCard').scrollIntoView({behavior:'smooth',block:'start'})}

$('decisionForm').addEventListener('submit',e=>{e.preventDefault();showReceipt(buildReceipt())});
$('saveBtn').addEventListener('click',()=>{if(!currentReceipt)return;const entries=getEntries();entries.unshift(currentReceipt);setEntries(entries);$('saveBtn').textContent='已儲存';setTimeout(()=>$('saveBtn').textContent='儲存這次決策',1200)});
$('copyBtn').addEventListener('click',async()=>{if(!currentReceipt)return;const r=currentReceipt;const summary=`${r.ticker}｜${r.actionType}\n決策：${r.decision}\n公司層：${r.companyScore}/100\n估值層：${r.valuationScore}/100\n情緒干擾：${r.emotionScore}/100\n結論：${r.headline}`;try{await navigator.clipboard.writeText(summary);$('copyBtn').textContent='已複製'}catch{$('copyBtn').textContent='瀏覽器不允許複製'}setTimeout(()=>$('copyBtn').textContent='複製摘要',1200)});
$('resetBtn').addEventListener('click',()=>{if(confirm('清空目前輸入？')){location.reload()}});

document.querySelectorAll('.tab').forEach(btn=>btn.addEventListener('click',()=>{document.querySelectorAll('.tab,.page').forEach(x=>x.classList.remove('active'));btn.classList.add('active');$(btn.dataset.page).classList.add('active');if(btn.dataset.page==='journal')renderJournal()}));

function renderJournal(){const entries=getEntries();$('entryCount').textContent=entries.length;$('journalEmpty').style.display=entries.length?'none':'block';$('journalList').innerHTML=entries.map(r=>`<article class="journal-item"><div class="journal-item-head"><div><h3>${esc(r.ticker)} · ${esc(r.decision)}</h3><div class="meta">${new Date(r.createdAt).toLocaleString('zh-TW')} · ${esc(r.actionType)} · ${esc(r.horizon)}</div></div><strong>${money(r.price)}</strong></div><div class="chips"><span class="chip">公司 ${r.companyScore}</span><span class="chip">估值 ${r.valuationScore}</span><span class="chip">情緒 ${r.emotionScore}</span><span class="chip">部位 ${r.positionPct}%</span></div><div>${esc(r.headline)}</div>${r.thesis?`<p class="meta">投資邏輯：${esc(r.thesis)}</p>`:''}<div class="journal-actions"><button class="secondary" data-view="${r.id}">查看</button><button class="danger" data-delete="${r.id}">刪除</button></div></article>`).join('');document.querySelectorAll('[data-delete]').forEach(b=>b.onclick=()=>{if(confirm('刪除這筆紀錄？'))setEntries(entries.filter(x=>x.id!==b.dataset.delete))});document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{const r=entries.find(x=>x.id===b.dataset.view);document.querySelectorAll('.tab,.page').forEach(x=>x.classList.remove('active'));document.querySelector('[data-page="decision"]').classList.add('active');$('decision').classList.add('active');showReceipt(r)})}

function download(name,content,type){const blob=new Blob([content],{type});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),500)}
$('exportJson').onclick=()=>{const e=getEntries();if(!e.length)return alert('沒有可匯出的紀錄。');download('p2d-market-decisions.json',JSON.stringify(e,null,2),'application/json')};
$('exportCsv').onclick=()=>{const e=getEntries();if(!e.length)return alert('沒有可匯出的紀錄。');const rows=e.map(r=>({time:r.createdAt,ticker:r.ticker,action:r.actionType,horizon:r.horizon,price:r.price,fair_value:r.fairValue,position_pct:r.positionPct,company_score:r.companyScore,valuation_score:r.valuationScore,emotion_score:r.emotionScore,structure_score:r.structureScore,decision:r.decision,headline:r.headline,thesis:r.thesis,invalidation:r.invalidation}));const keys=Object.keys(rows[0]);const q=v=>`"${String(v??'').replaceAll('"','""')}"`;download('p2d-market-decisions.csv','\ufeff'+[keys.map(q).join(','),...rows.map(r=>keys.map(k=>q(r[k])).join(','))].join('\n'),'text/csv;charset=utf-8')};
$('clearJournal').onclick=()=>{if(getEntries().length&&confirm('永久清除這個瀏覽器內的全部決策紀錄？'))setEntries([])};
renderJournal();
