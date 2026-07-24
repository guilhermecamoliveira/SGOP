const formSpecs={
 incendio:{
  title:'Nova ocorrência — Memória do Fogo',
  fields:['Data da detecção','Hora','Base responsável','Código operacional','Local','Nível','Status','Forma de detecção','Método de combate','Equipes','Provável causa','Área estimada (ha)'],
  coords:true
 },
 base:{title:'Nova base operacional',fields:['Nome da base','Terra Indígena','Tipo','Setor','Divisão','Coordenador','Líder','Status'],coords:true},
 queima:{title:'Nova queima controlada',fields:['Data','Base','Código','Aldeia/local','Tipo','Situação','Área (ha)','Responsável'],coords:true},
 recurso:{title:'Lançar recurso — SCI 215',fields:['Data','Base','Designação de trabalho','Recurso/equipe','Situação REQ/TEM/NEC','Quantidade','Responsável','Observações']},
 demanda:{title:'Nova demanda logística',fields:['Data','Base','Demanda','Quantidade','Urgência','Status','Responsável','Observações']},
 diario:{title:'Novo registro diário',daily:true}
};
let currentViewId='painel';
const viewHistory=[];
function updateGlobalBackButton(){const b=document.getElementById('globalBackButton');if(b)b.classList.toggle('show',currentViewId!=='painel'||viewHistory.length>0);}
function go(id,options={}){
 const target=document.getElementById(id);if(!target)return;
 if(id!==currentViewId&&!options.fromBack){viewHistory.push(currentViewId);if(viewHistory.length>30)viewHistory.shift();}
 currentViewId=id;
 document.querySelectorAll('.view').forEach(x=>x.classList.toggle('active',x.id===id));
 document.querySelectorAll('aside button').forEach(x=>x.classList.toggle('active',x.dataset.v===id));
 window.scrollTo({top:0,behavior:'smooth'});updateDashboard();updateGlobalBackButton();
}
function navigateBack(){
 if(document.body.classList.contains('mapFullscreenMode')){exitMapFullscreen();return;}
 const previous=viewHistory.pop()||'painel';go(previous,{fromBack:true});
}
function toggleMapFullscreen(){document.body.classList.contains('mapFullscreenMode')?exitMapFullscreen():enterMapFullscreen();}
function enterMapFullscreen(){
 document.body.classList.add('mapFullscreenMode');
 const exit=document.getElementById('mapFullscreenExitButton');if(exit)exit.hidden=false;
 const btn=document.getElementById('mapFullscreenButton');if(btn)btn.textContent='↙ Tela normal';
 setTimeout(()=>operationalMap?.invalidateSize({pan:false}),150);
}
function exitMapFullscreen(){
 document.body.classList.remove('mapFullscreenMode');
 const exit=document.getElementById('mapFullscreenExitButton');if(exit)exit.hidden=true;
 const btn=document.getElementById('mapFullscreenButton');if(btn)btn.textContent='⛶ Tela cheia';
 setTimeout(()=>operationalMap?.invalidateSize({pan:false}),150);
}
updateGlobalBackButton();
function openMobileMenu(){document.getElementById('mobileMenuDialog')?.showModal();}
function goMobile(id){document.getElementById('mobileMenuDialog')?.close();go(id);}
function openQuickRegister(){const choice=prompt('Registrar:\n1 — Ocorrência de incêndio\n2 — Queima controlada\n3 — Atividade diária','1');if(choice==='1')openNewFireDialog();else if(choice==='2')openNewBurnDialog();else if(choice==='3')go('atividades');}
document.querySelectorAll('aside button').forEach(b=>b.onclick=()=>go(b.dataset.v));
function coordHtml(){
 return `<div class="coordBlock"><b>Coordenadas do local — padrão GMS</b><div class="coordGrid"><b>Latitude</b><label>Graus<input class="latd" type="number" min="0" max="90" oninput="updateCoord()"></label><label>Minutos<input class="latm" type="number" min="0" max="59" oninput="updateCoord()"></label><label>Segundos<input class="lats" type="number" min="0" max="59.99" step="0.01" oninput="updateCoord()"></label><label>Hemisfério<select class="lath" onchange="updateCoord()"><option>S</option><option>N</option></select></label></div><div class="coordGrid" style="margin-top:8px"><b>Longitude</b><label>Graus<input class="lond" type="number" min="0" max="180" oninput="updateCoord()"></label><label>Minutos<input class="lonm" type="number" min="0" max="59" oninput="updateCoord()"></label><label>Segundos<input class="lons" type="number" min="0" max="59.99" step="0.01" oninput="updateCoord()"></label><label>Hemisfério<select class="lonh" onchange="updateCoord()"><option>O</option><option>L</option></select></label></div><div id="coordPreview" class="coordPreview">00° 00' 00,00" S · 000° 00' 00,00" O</div><p class="note">O sistema poderá converter internamente para decimal para armazenamento e interoperabilidade.</p></div>`
}
function inputField(label,full=false){return `<label class="${full?'full':''}">${label}${['Observações','Equipes','Demanda','Dificuldades','O que'].some(x=>label.includes(x))?'<textarea rows="3"></textarea>':'<input>'}</label>`}
function openForm(type){
 const s=formSpecs[type];formTitle.textContent=s.title;
 if(s.daily){
  fields.innerHTML=`
   <div class="sectionTitle">REGISTRO DAS ATIVIDADES REALIZADAS</div>
   ${['Data do registro','Base','Setor','Divisão','Coordenador','Líder','O que foi feito e onde','Quem realizou','Como foi o deslocamento','Equipamentos e ferramentas utilizados','Dificuldades encontradas','Ocorrências registradas'].map((x,i)=>inputField(x,i>=6)).join('')}
   <div class="sectionTitle">PLANEJAMENTO D+1</div>
   ${inputField('Data em que a atividade será realizada')}
   ${inputField('O que será feito',true)}
   ${inputField('Onde será realizada a atividade',true)}
   ${inputField('Quem irá / composição da equipe',true)}
   ${inputField('Como irá / forma de deslocamento',true)}
   ${inputField('Equipamentos e ferramentas que serão utilizados',true)}
   ${coordHtml()}
   ${inputField('Demandas logísticas para a atividade',true)}
   ${inputField('Responsável pelo preenchimento')}
  `;
 }else{
  fields.innerHTML=s.fields.map((x,i)=>inputField(x,i===s.fields.length-1&&x==='Observações')).join('')+(s.coords?coordHtml():'');
 }
 formModal.showModal();updateCoord();
}
function n(sel){return Number(document.querySelector(sel)?.value||0)}
function pad(v,len=2){return String(v).padStart(len,'0')}
function updateCoord(){
 const p=document.getElementById('coordPreview');if(!p)return;
 const lat=`${pad(n('.latd'))}° ${pad(n('.latm'))}' ${n('.lats').toFixed(2).replace('.',',').padStart(5,'0')}" ${document.querySelector('.lath')?.value||'S'}`;
 const lon=`${pad(n('.lond'),3)}° ${pad(n('.lonm'))}' ${n('.lons').toFixed(2).replace('.',',').padStart(5,'0')}" ${document.querySelector('.lonh')?.value||'O'}`;
 p.textContent=lat+' · '+lon;
}
function saveDemo(){localStorage.setItem('sgop_demo_'+Date.now(),'registro');formModal.close();alert('Registro de teste salvo. Coordenadas mantidas no padrão GMS.')}
function details(){detail.showModal()}
function reloadMap(){const t=document.getElementById('mapType').value;document.getElementById('gmap').src=`https://maps.google.com/maps?q=-8.70,-53.70&z=7&t=${t}&output=embed`}
function toggleLayer(name,on){document.querySelectorAll('.layer-'+name).forEach(x=>x.style.display=on?'flex':'none')}

const MAP_ITEMS={};

const OFFLINE_KEY='sgop_core_v0_8_alpha2';
let offlineState=JSON.parse(localStorage.getItem(OFFLINE_KEY)||'null')||{trails:[],queue:[],endpoint:'',points:[],pointCounters:{}};
if(!offlineState.points) offlineState.points=[];
if(!offlineState.pointCounters) offlineState.pointCounters={};
if(!offlineState.layers) offlineState.layers=[];
if(!offlineState.fires) offlineState.fires=[];
if(!offlineState.burns) offlineState.burns=[];
if(!offlineState.divisions) offlineState.divisions=[];
if(!offlineState.logistics) offlineState.logistics=[];
if(!offlineState.users) offlineState.users=[];
if(!offlineState.operations) offlineState.operations=[];
if(!offlineState.security) offlineState.security={apiKey:'',requireKey:false,keyExpiry:''};
if(!offlineState.activeOperation) offlineState.activeOperation='';
if(!offlineState.dailyActivities) offlineState.dailyActivities=[];
if(!offlineState.paiDocuments) offlineState.paiDocuments=[];
if(!offlineState.weatherRecords) offlineState.weatherRecords=[];
let activeTrail={status:'stopped',points:[],watchId:null,startTime:null,elapsed:0,timer:null};

function persistOffline(){localStorage.setItem(OFFLINE_KEY,JSON.stringify(offlineState));renderOfflineData();if(typeof renderStorageSummary==='function')renderStorageSummary();}
function enqueueOffline(type,record){offlineState.queue.push({id:'Q-'+Date.now()+'-'+Math.random().toString(16).slice(2),type,record,createdAt:new Date().toISOString()});persistOffline()}

function openMapItem(id){
 const x=MAP_ITEMS[id];
 document.getElementById('itemTitle').textContent=x.title;
 document.getElementById('itemBody').innerHTML=`<p><span class="badge">${x.type}</span></p><p><b>Coordenadas:</b> ${x.coords}</p><div class="detailGrid">${Object.entries(x.data).map(([k,v])=>`<p><b>${k.replaceAll('_',' ')}:</b><br>${v}</p>`).join('')}</div>`;
 document.getElementById('itemDetail').showModal();
}
function locateMe(){
 if(!navigator.geolocation){alert('GPS não disponível neste aparelho.');return;}
 const btn=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Minha localização');
 if(btn){btn.disabled=true;btn.textContent='Localizando...';}
 navigator.geolocation.getCurrentPosition(p=>{
  offlineState.lastLocation={lat:p.coords.latitude,lon:p.coords.longitude,accuracy:p.coords.accuracy,at:new Date().toISOString()};persistOffline();
  const map=document.getElementById('gmap');if(map)map.src=`https://maps.google.com/maps?q=${p.coords.latitude},${p.coords.longitude}&z=17&t=k&output=embed`;
  alert(`Localização obtida (precisão aproximada: ${Math.round(p.coords.accuracy)} m):\n${toGMSValue(p.coords.latitude,true)} · ${toGMSValue(p.coords.longitude,false)}`);
 },e=>{const msg=e.code===1?'Permissão de localização negada. Autorize o GPS nas configurações do navegador.':e.code===2?'Sinal GPS indisponível. Tente em local aberto.':'Tempo esgotado ao buscar a localização.';alert(msg);},{enableHighAccuracy:true,timeout:20000,maximumAge:5000});
 setTimeout(()=>{if(btn){btn.disabled=false;btn.textContent='Minha localização';}},21000);
}
function toGMSValue(v,isLat){
 const hemi=isLat?(v<0?'S':'N'):(v<0?'O':'L');
 v=Math.abs(v); const d=Math.floor(v), m0=(v-d)*60, m=Math.floor(m0), s=(m0-m)*60;
 return `${String(d).padStart(isLat?2:3,'0')}° ${String(m).padStart(2,'0')}' ${s.toFixed(2).replace('.',',').padStart(5,'0')}" ${hemi}`;
}
function startTrailRecording(){
 if(!navigator.geolocation){alert('Geolocalização não disponível neste navegador.');return}
 activeTrail={status:'recording',points:[],watchId:null,startTime:Date.now(),elapsed:0,timer:null};
 activeTrail.watchId=navigator.geolocation.watchPosition(addTrailPoint,e=>alert('Erro de GPS: '+e.message),{enableHighAccuracy:true,maximumAge:3000,timeout:15000});
 activeTrail.timer=setInterval(updateTrailClock,1000);
 document.getElementById('trailStatus').textContent='Gravando trilha...';
 setTrailButtons();
}
function addTrailPoint(p){
 if(activeTrail.status!=='recording')return;
 activeTrail.points.push({lat:p.coords.latitude,lon:p.coords.longitude,accuracy:p.coords.accuracy,time:new Date().toISOString()});
 renderSavedTrailsOnMap(); updateTrailStats();
}
function pauseTrailRecording(){
 if(activeTrail.status!=='recording')return;
 activeTrail.status='paused';
 if(activeTrail.watchId!==null){navigator.geolocation.clearWatch(activeTrail.watchId);activeTrail.watchId=null}
 activeTrail.elapsed+=Date.now()-activeTrail.startTime;
 clearInterval(activeTrail.timer); activeTrail.timer=null;
 document.getElementById('trailStatus').textContent='Trilha pausada.';
 setTrailButtons(); updateTrailStats();
}
function resumeTrailRecording(){
 if(activeTrail.status!=='paused')return;
 activeTrail.status='recording'; activeTrail.startTime=Date.now();
 activeTrail.watchId=navigator.geolocation.watchPosition(addTrailPoint,e=>alert('Erro de GPS: '+e.message),{enableHighAccuracy:true,maximumAge:3000,timeout:15000});
 activeTrail.timer=setInterval(updateTrailClock,1000);
 document.getElementById('trailStatus').textContent='Gravação retomada.';
 setTrailButtons();
}
function stopTrailRecording(){
 if(activeTrail.status==='stopped')return;
 if(activeTrail.watchId!==null)navigator.geolocation.clearWatch(activeTrail.watchId);
 if(activeTrail.timer)clearInterval(activeTrail.timer);
 if(activeTrail.status==='recording')activeTrail.elapsed+=Date.now()-activeTrail.startTime;
 if(activeTrail.points.length){
  const name=prompt('Nome da trilha:','Trilha '+new Date().toLocaleString())||'Trilha sem nome';
  const rec={id:'TR-'+Date.now(),name,operation:offlineState.activeOperation||'Operação local',base:document.getElementById('baseContext')?.value||'Base selecionada',startedAt:activeTrail.points[0].time,endedAt:new Date().toISOString(),durationMs:activeTrail.elapsed,points:activeTrail.points,status:'Salva offline',synced:false};
  offlineState.trails.push(rec); enqueueOffline('TRILHAS',rec);
  alert('Trilha salva offline e adicionada à fila de sincronização.');
 }else alert('Nenhum ponto GPS foi registrado. A trilha não foi salva.');
 activeTrail={status:'stopped',points:[],watchId:null,startTime:null,elapsed:0,timer:null};
 clearTrailDemo(); document.getElementById('trailStatus').textContent='Nenhuma trilha em gravação.';
 setTrailButtons(); updateTrailStats(); persistOffline();
}
function setTrailButtons(){
 document.getElementById('startTrail').disabled=activeTrail.status!=='stopped';
 document.getElementById('pauseTrail').disabled=activeTrail.status!=='recording';
 document.getElementById('resumeTrail').disabled=activeTrail.status!=='paused';
 document.getElementById('stopTrail').disabled=activeTrail.status==='stopped';
}
function updateTrailClock(){updateTrailStats()}
function updateTrailStats(){
 let ms=activeTrail.elapsed+(activeTrail.status==='recording'?(Date.now()-activeTrail.startTime):0);
 const s=Math.floor(ms/1000),h=String(Math.floor(s/3600)).padStart(2,'0'),m=String(Math.floor((s%3600)/60)).padStart(2,'0'),ss=String(s%60).padStart(2,'0');
 const el=document.getElementById('trailStats'); if(el) el.textContent=`Pontos: ${activeTrail.points.length} · Tempo: ${h}:${m}:${ss}`;
}
function drawTrailDemo(){
 clearTrailDemo();
 const ov=document.getElementById('mapOverlay'), n=activeTrail.points.length; if(!n)return;
 const demo=activeTrail.points.map((p,i)=>({x:25+i*Math.min(4,40/Math.max(1,n-1)),y:70-Math.sin(i/2)*8}));
 for(let i=1;i<demo.length;i++){
  const a=demo[i-1],b=demo[i],dx=b.x-a.x,dy=b.y-a.y,len=Math.sqrt(dx*dx+dy*dy),ang=Math.atan2(dy,dx)*180/Math.PI;
  const line=document.createElement('div'); line.className='trailLine layer-trail liveTrail'; line.style.left=a.x+'%'; line.style.top=a.y+'%'; line.style.width=len+'%'; line.style.transform=`rotate(${ang}deg)`; ov.appendChild(line);
 }
 const p=document.createElement('div'); p.className='trailPoint layer-trail liveTrail'; p.style.left=demo.at(-1).x+'%'; p.style.top=demo.at(-1).y+'%'; ov.appendChild(p);
}
function clearTrailDemo(){document.querySelectorAll('.liveTrail').forEach(x=>x.remove())}
function renderOfflineData(){
 const q=document.getElementById('queueBadge'); if(q)q.textContent=offlineState.queue.length+' pendentes';
 const list=document.getElementById('savedTrails');
 if(list)list.innerHTML=offlineState.trails.length?offlineState.trails.slice().reverse().map(t=>`<div class="item"><b>${t.name}</b> <span class="badge ${t.synced?'':'warn'}">${t.synced?'Sincronizada':'Offline'}</span><br><small>${t.points.length} pontos · ${new Date(t.startedAt).toLocaleString()} · início ${toGMSValue(t.points[0].lat,true)} / ${toGMSValue(t.points[0].lon,false)}</small></div>`).join(''):'<p>Nenhuma trilha salva.</p>';
}
function showOfflineData(){
 document.getElementById('offlineBody').innerHTML=`<p><b>Trilhas:</b> ${offlineState.trails.length}</p><p><b>Registros na fila:</b> ${offlineState.queue.length}</p>${offlineState.queue.map(q=>`<div class="item"><b>${q.type}</b><br><small>${new Date(q.createdAt).toLocaleString()}</small></div>`).join('')}`;
 document.getElementById('offlineDetail').showModal();
}
function saveEndpoint(){offlineState.endpoint=document.getElementById('syncEndpoint').value.trim();persistOffline();alert('Endpoint salvo no aparelho.')}
async function syncNow(){
 if(!navigator.onLine){alert('Sem conexão. Os dados permanecerão na fila.');return}
 if(!offlineState.queue.length){alert('Não há registros pendentes.');return}
 if(!offlineState.endpoint){alert('Configure o endpoint de sincronização.');return}
 try{
  const r=await fetch(offlineState.endpoint,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({mode:'push',records:offlineState.queue})});
  if(!r.ok)throw Error('HTTP '+r.status);
  offlineState.trails.forEach(t=>t.synced=true); offlineState.queue=[]; persistOffline(); alert('Sincronização concluída.');
 }catch(e){alert('Não foi possível sincronizar: '+e.message)}
}
function updateNet(){
 const on=navigator.onLine;
 document.getElementById('netText').textContent=on?'Online':'Offline';
 document.getElementById('netDot').className=on?'dot':'offlineDot';
 const b=document.getElementById('offlineBanner'); if(b)b.style.display=on?'none':'block';
 if(on&&offlineState.endpoint&&offlineState.queue.length)syncNow();
}
window.addEventListener('online',updateNet); window.addEventListener('offline',updateNet);


function openLayerDialog(){
 document.getElementById('layerNameInput').value='';
 document.getElementById('layerSourceInput').value='';
 document.getElementById('layerGeojsonInput').value='';
 document.getElementById('layerDialog').showModal();
}
function featureCollectionFromAny(obj){
 if(!obj) throw new Error('Arquivo vazio.');
 if(obj.type==='FeatureCollection') return obj;
 if(obj.type==='Feature') return {type:'FeatureCollection',features:[obj]};
 if(['Point','MultiPoint','LineString','MultiLineString','Polygon','MultiPolygon','GeometryCollection'].includes(obj.type))
  return {type:'FeatureCollection',features:[{type:'Feature',properties:{},geometry:obj}]};
 throw new Error('Estrutura GeoJSON não reconhecida.');
}
function geometryStats(fc){
 let points=0,lines=0,polygons=0;
 function countGeom(g){
  if(!g)return;
  if(g.type==='Point'||g.type==='MultiPoint')points++;
  else if(g.type==='LineString'||g.type==='MultiLineString')lines++;
  else if(g.type==='Polygon'||g.type==='MultiPolygon')polygons++;
  else if(g.type==='GeometryCollection')(g.geometries||[]).forEach(countGeom);
 }
 (fc.features||[]).forEach(f=>countGeom(f.geometry));
 return {points,lines,polygons};
}
function saveLayerRecord(name,category,source,fc,format){
 const stats=geometryStats(fc);
 const rec={
  id:'LY-'+Date.now()+'-'+Math.random().toString(16).slice(2),
  name:name||'Camada sem nome',
  category:category||'Outra',
  source:source||'Não informada',
  format:format||'GeoJSON',
  featureCollection:fc,
  stats,
  visible:true,
  createdAt:new Date().toISOString(),
  synced:false
 };
 offlineState.layers.push(rec);
 enqueueOffline('CAMADAS_OPERACIONAIS',rec);
 renderLayerManager();
 renderImportedLayers();
}
function saveManualLayer(){
 const name=document.getElementById('layerNameInput').value.trim();
 if(!name){alert('Informe o nome da camada.');return}
 const raw=document.getElementById('layerGeojsonInput').value.trim();
 if(!raw){alert('Cole o GeoJSON da camada.');return}
 try{
  const obj=JSON.parse(raw);
  const fc=featureCollectionFromAny(obj);
  saveLayerRecord(name,document.getElementById('layerCategoryInput').value,document.getElementById('layerSourceInput').value.trim(),fc,'GeoJSON');
  document.getElementById('layerDialog').close();
  alert('Camada salva offline.');
 }catch(e){alert('Não foi possível ler o GeoJSON: '+e.message)}
}
async function importLayerFiles(event){
 const files=[...event.target.files];
 for(const file of files){
  try{
   const text=await file.text();
   let fc,format=file.name.split('.').pop().toUpperCase();
   if(format==='GEOJSON'||format==='JSON') fc=featureCollectionFromAny(JSON.parse(text));
   else if(format==='KML') fc=kmlToGeoJSON(text);
   else if(format==='GPX') fc=gpxToGeoJSON(text);
   else throw new Error('Formato não aceito.');
   saveLayerRecord(file.name.replace(/\.[^.]+$/,''),'Importada',file.name,fc,format);
  }catch(e){alert(`Erro ao importar ${file.name}: ${e.message}`)}
 }
 event.target.value='';
}
function kmlToGeoJSON(text){
 const xml=new DOMParser().parseFromString(text,'text/xml');
 if(xml.querySelector('parsererror'))throw new Error('KML inválido.');
 const features=[];
 xml.querySelectorAll('Placemark').forEach(pm=>{
  const props={name:pm.querySelector('name')?.textContent||'Sem nome'};
  const point=pm.querySelector('Point coordinates');
  const line=pm.querySelector('LineString coordinates');
  const poly=pm.querySelector('Polygon outerBoundaryIs LinearRing coordinates');
  if(point){
   const c=point.textContent.trim().split(',').map(Number);
   features.push({type:'Feature',properties:props,geometry:{type:'Point',coordinates:[c[0],c[1]]}});
  }else if(line){
   const coords=line.textContent.trim().split(/\s+/).map(x=>x.split(',').slice(0,2).map(Number));
   features.push({type:'Feature',properties:props,geometry:{type:'LineString',coordinates:coords}});
  }else if(poly){
   const ring=poly.textContent.trim().split(/\s+/).map(x=>x.split(',').slice(0,2).map(Number));
   features.push({type:'Feature',properties:props,geometry:{type:'Polygon',coordinates:[ring]}});
  }
 });
 return {type:'FeatureCollection',features};
}
function gpxToGeoJSON(text){
 const xml=new DOMParser().parseFromString(text,'text/xml');
 if(xml.querySelector('parsererror'))throw new Error('GPX inválido.');
 const features=[];
 xml.querySelectorAll('wpt').forEach(w=>{
  features.push({type:'Feature',properties:{name:w.querySelector('name')?.textContent||'Ponto GPX'},geometry:{type:'Point',coordinates:[Number(w.getAttribute('lon')),Number(w.getAttribute('lat'))]}});
 });
 xml.querySelectorAll('trk').forEach(t=>{
  const coords=[...t.querySelectorAll('trkpt')].map(p=>[Number(p.getAttribute('lon')),Number(p.getAttribute('lat'))]);
  if(coords.length)features.push({type:'Feature',properties:{name:t.querySelector('name')?.textContent||'Trilha GPX'},geometry:{type:'LineString',coordinates:coords}});
 });
 return {type:'FeatureCollection',features};
}
function renderLayerManager(){
 const total=offlineState.layers.length;
 const sums=offlineState.layers.reduce((a,l)=>({points:a.points+l.stats.points,lines:a.lines+l.stats.lines,polygons:a.polygons+l.stats.polygons}),{points:0,lines:0,polygons:0});
 document.getElementById('layerTotal').textContent=total;
 document.getElementById('layerPoints').textContent=sums.points;
 document.getElementById('layerLines').textContent=sums.lines;
 document.getElementById('layerPolygons').textContent=sums.polygons;
 const list=document.getElementById('layerList');
 if(!list)return;
 list.innerHTML=total?offlineState.layers.map(l=>`
  <div class="layerRow">
   <div class="layerName"><span class="layerIcon">${l.stats.polygons?'▱':l.stats.lines?'╱':'•'}</span><div><b>${l.name}</b><br><small>${l.category} · ${l.source}</small></div></div>
   <div><b>${l.stats.points}</b><br><small>Pontos</small></div>
   <div><b>${l.stats.lines}</b><br><small>Linhas</small></div>
   <div><b>${l.stats.polygons}</b><br><small>Polígonos</small></div>
   <div>
    <button onclick="toggleManagedLayer('${l.id}')">${l.visible?'Ocultar':'Mostrar'}</button>
    <button onclick="removeManagedLayer('${l.id}')">Excluir</button>
   </div>
  </div>`).join(''):'<p>Nenhuma camada cadastrada.</p>';
}
function toggleManagedLayer(id){
 const l=offlineState.layers.find(x=>x.id===id);if(!l)return;
 l.visible=!l.visible;persistOffline();renderLayerManager();renderImportedLayers();
}
function removeManagedLayer(id){
 if(!confirm('Excluir esta camada?'))return;
 offlineState.layers=offlineState.layers.filter(x=>x.id!==id);
 persistOffline();renderLayerManager();renderImportedLayers();
}
function allCoordinates(geom){
 if(!geom)return[];
 const out=[];
 function walk(v){
  if(Array.isArray(v)&&typeof v[0]==='number'&&typeof v[1]==='number')out.push(v);
  else if(Array.isArray(v))v.forEach(walk);
 }
 walk(geom.coordinates);
 if(geom.geometries)(geom.geometries||[]).forEach(g=>out.push(...allCoordinates(g)));
 return out;
}
function renderImportedLayers(){
 document.querySelectorAll('.savedImportedLayer').forEach(x=>x.remove());
 const overlay=document.getElementById('mapOverlay');if(!overlay)return;
 let idx=0;
 offlineState.layers.filter(l=>l.visible).forEach(layer=>{
  (layer.featureCollection.features||[]).forEach(feature=>{
   const coords=allCoordinates(feature.geometry);if(!coords.length)return;
   const avg=coords.reduce((a,c)=>[a[0]+c[0],a[1]+c[1]],[0,0]).map(v=>v/coords.length);
   const x=12+((Math.abs(avg[0]*61)+idx*9)%74);
   const y=12+((Math.abs(avg[1]*47)+idx*7)%70);
   const el=document.createElement('div');
   el.className='importedShape layer-imported savedImportedLayer';
   el.style.left=x+'%';el.style.top=y+'%';
   if(feature.geometry?.type?.includes('Point')){
    el.classList.add('importedPoint');el.textContent='•';
   }else{
    el.classList.add('importedPolygon');el.style.width=(48+(idx%3)*18)+'px';el.style.height=(34+(idx%4)*12)+'px';
   }
   el.title=`${layer.name} — ${feature.properties?.name||layer.category}`;
   el.onclick=()=>alert(`${layer.name}\n${feature.properties?.name||layer.category}\nFormato: ${layer.format}`);
   overlay.appendChild(el);idx++;
  });
 });
}
function exportLayers(){
 if(!offlineState.layers.length){alert('Não existem camadas para exportar.');return}
 const fc={type:'FeatureCollection',features:offlineState.layers.flatMap(l=>(l.featureCollection.features||[]).map(f=>({...f,properties:{...(f.properties||{}),sgop_layer:l.name,sgop_category:l.category}})))};
 const blob=new Blob([JSON.stringify(fc,null,2)],{type:'application/geo+json'});
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='camadas_operacionais_sgop.geojson';a.click();URL.revokeObjectURL(a.href);
}









const DEFAULT_WEATHER=[
 {
  id:'WX-001',
  division:'Divisão Gorotire',
  dateTime:'2026-07-21T13:00',
  temperature:34.2,
  humidity:27,
  windSpeed:18,
  windGust:31,
  windDirection:'NE',
  rain:0,
  rainProbability:10,
  fireRisk:'Muito alto',
  visibility:12,
  pressure:1008,
  fuelMoisture:7.5,
  responsible:'Responsável meteorológico',
  alertLevel:'Atenção',
  alertMessage:'Aumento das rajadas após 14h. Reavaliar atividades com uso do fogo.',
  notes:'Tendência de aumento do vento e redução gradual da umidade.'
 }
];
// Instalação limpa: nenhuma informação meteorológica é criada automaticamente.

function weatherDivisions(){
 return [...new Set((offlineState.weatherRecords||[]).map(x=>x.division).filter(Boolean))];
}
function latestWeatherForDivision(division){
 return (offlineState.weatherRecords||[])
  .filter(x=>x.division===division)
  .sort((a,b)=>new Date(b.dateTime)-new Date(a.dateTime))[0];
}
function populateWeatherDivisionSelect(){
 const select=document.getElementById('weatherDivisionSelect');if(!select)return;
 const current=select.value;
 const divisions=weatherDivisions();
 select.innerHTML=divisions.length?divisions.map(d=>`<option>${d}</option>`).join(''):'<option>Sem divisão cadastrada</option>';
 if(divisions.includes(current))select.value=current;
}
function weatherAlertClass(level){
 if(level==='Alerta alto')return 'high';
 if(level==='Informativo')return 'info';
 return '';
}
function renderWeatherPanel(){
 populateWeatherDivisionSelect();
 const select=document.getElementById('weatherDivisionSelect');
 const division=select?.value;
 const content=document.getElementById('weatherPanelContent');if(!content)return;
 const w=latestWeatherForDivision(division);
 if(!w){
  content.innerHTML='<p>Nenhum dado meteorológico cadastrado para esta divisão.</p>';
  document.getElementById('weatherUpdatedText').textContent='Última atualização: não informada';
  return;
 }
 document.getElementById('weatherUpdatedText').textContent=`Última atualização: ${new Date(w.dateTime).toLocaleString('pt-BR')} · ${w.responsible}`;
 content.innerHTML=`
  <div class="weatherCardGrid">
   <div class="weatherMetric"><b>${Number(w.temperature).toLocaleString('pt-BR')}°C</b><span>Temperatura</span></div>
   <div class="weatherMetric"><b>${w.humidity}%</b><span>Umidade relativa</span></div>
   <div class="weatherMetric"><b>${Number(w.windSpeed).toLocaleString('pt-BR')} km/h</b><span>Vento ${w.windDirection}</span></div>
   <div class="weatherMetric"><b>${Number(w.windGust).toLocaleString('pt-BR')} km/h</b><span>Rajadas</span></div>
   <div class="weatherMetric"><b>${Number(w.rain).toLocaleString('pt-BR')} mm</b><span>Precipitação</span></div>
   <div class="weatherMetric"><b>${w.rainProbability}%</b><span>Probabilidade de chuva</span></div>
   <div class="weatherMetric"><b>${w.fireRisk}</b><span>Risco de incêndio</span></div>
   <div class="weatherMetric"><b>${Number(w.fuelMoisture).toLocaleString('pt-BR')}%</b><span>Umidade combustível fino</span></div>
   <div class="weatherMetric"><b>${Number(w.visibility).toLocaleString('pt-BR')} km</b><span>Visibilidade</span></div>
   <div class="weatherMetric"><b>${Number(w.pressure).toLocaleString('pt-BR')} hPa</b><span>Pressão</span></div>
  </div>
  ${w.alertLevel!=='Sem alerta'?`<div class="weatherAlert ${weatherAlertClass(w.alertLevel)}"><b>${w.alertLevel}:</b> ${w.alertMessage||'Alerta meteorológico ativo.'}</div>`:''}
  <p><b>Observações e tendência:</b> ${w.notes||'Não informadas.'}</p>`;
}

function openNewWeatherDivisionDialog(){
 [
  'newWeatherDivisionName','newWeatherTemperature','newWeatherHumidity',
  'newWeatherWindSpeed','newWeatherWindGust','newWeatherRain',
  'newWeatherRainProbability','newWeatherVisibility','newWeatherPressure',
  'newWeatherFuelMoisture','newWeatherResponsible',
  'newWeatherAlertMessage','newWeatherNotes'
 ].forEach(id=>document.getElementById(id).value='');

 const now=new Date();
 now.setMinutes(now.getMinutes()-now.getTimezoneOffset());
 document.getElementById('newWeatherDateTime').value=now.toISOString().slice(0,16);
 document.getElementById('newWeatherWindDirection').value='N';
 document.getElementById('newWeatherFireRisk').value='Moderado';
 document.getElementById('newWeatherAlertLevel').value='Sem alerta';
 document.getElementById('newWeatherDivisionDialog').showModal();
}

function saveNewWeatherDivision(){
 const division=document.getElementById('newWeatherDivisionName').value.trim();
 const dateTime=document.getElementById('newWeatherDateTime').value;
 const responsible=document.getElementById('newWeatherResponsible').value.trim();

 if(!division){alert('Informe o nome da divisão.');return}
 if(weatherDivisions().some(d=>d.toLowerCase()===division.toLowerCase())){
  alert('Esta divisão já possui cadastro meteorológico. Use o botão Editar dados.');
  return;
 }
 if(!dateTime){alert('Informe a data e hora da observação.');return}
 if(!responsible){alert('Informe o responsável pelo lançamento.');return}

 const alertLevel=document.getElementById('newWeatherAlertLevel').value;
 const alertMessage=document.getElementById('newWeatherAlertMessage').value.trim();
 if(alertLevel!=='Sem alerta'&&!alertMessage){
  alert('Informe a mensagem do alerta.');
  return;
 }

 const rec={
  id:'WX-'+Date.now(),
  division,
  dateTime,
  temperature:Number(document.getElementById('newWeatherTemperature').value||0),
  humidity:Number(document.getElementById('newWeatherHumidity').value||0),
  windSpeed:Number(document.getElementById('newWeatherWindSpeed').value||0),
  windGust:Number(document.getElementById('newWeatherWindGust').value||0),
  windDirection:document.getElementById('newWeatherWindDirection').value,
  rain:Number(document.getElementById('newWeatherRain').value||0),
  rainProbability:Number(document.getElementById('newWeatherRainProbability').value||0),
  fireRisk:document.getElementById('newWeatherFireRisk').value,
  visibility:Number(document.getElementById('newWeatherVisibility').value||0),
  pressure:Number(document.getElementById('newWeatherPressure').value||0),
  fuelMoisture:Number(document.getElementById('newWeatherFuelMoisture').value||0),
  responsible,
  alertLevel,
  alertMessage,
  notes:document.getElementById('newWeatherNotes').value.trim(),
  createdAt:new Date().toISOString(),
  synced:false
 };

 offlineState.weatherRecords.push(rec);
 enqueueOffline('NOVA_DIVISAO_METEOROLOGICA',rec);
 populateWeatherDivisionSelect();
 document.getElementById('weatherDivisionSelect').value=division;
 renderWeatherPanel();
 document.getElementById('newWeatherDivisionDialog').close();
 alert(`Divisão ${division} cadastrada com sucesso.`);
}

function openWeatherDialog(){
 const division=document.getElementById('weatherDivisionSelect')?.value||'';
 const latest=latestWeatherForDivision(division);
 document.getElementById('weatherDivisionInput').value=division&&division!=='Sem divisão cadastrada'?division:'';
 const now=new Date();now.setMinutes(now.getMinutes()-now.getTimezoneOffset());
 document.getElementById('weatherDateTimeInput').value=now.toISOString().slice(0,16);
 [
  'weatherTemperatureInput','weatherHumidityInput','weatherWindSpeedInput','weatherWindGustInput',
  'weatherRainInput','weatherRainProbabilityInput','weatherVisibilityInput','weatherPressureInput',
  'weatherFuelMoistureInput','weatherResponsibleInput','weatherAlertMessageInput','weatherNotesInput'
 ].forEach(id=>document.getElementById(id).value='');
 document.getElementById('weatherWindDirectionInput').value=latest?.windDirection||'N';
 document.getElementById('weatherFireRiskInput').value=latest?.fireRisk||'Moderado';
 document.getElementById('weatherAlertLevelInput').value='Sem alerta';
 renderWeatherHistory(division);
 document.getElementById('weatherDialog').showModal();
}
function renderWeatherHistory(division){
 const list=document.getElementById('weatherHistoryList');if(!list)return;
 const items=(offlineState.weatherRecords||[]).filter(x=>x.division===division).sort((a,b)=>new Date(b.dateTime)-new Date(a.dateTime));
 list.innerHTML=items.length?items.map(w=>`
  <div class="weatherHistoryItem">
   <b>${new Date(w.dateTime).toLocaleString('pt-BR')}</b> · ${w.responsible}
   <p>${w.temperature}°C · UR ${w.humidity}% · Vento ${w.windDirection} ${w.windSpeed} km/h · Rajadas ${w.windGust} km/h</p>
   <p>Risco: ${w.fireRisk} · Chuva: ${w.rain} mm · Probabilidade: ${w.rainProbability}%</p>
   ${w.alertLevel!=='Sem alerta'?`<p><b>${w.alertLevel}:</b> ${w.alertMessage||''}</p>`:''}
   <p>${w.notes||''}</p>
  </div>`).join(''):'<p>Nenhum histórico para esta divisão.</p>';
}
function saveWeatherRecord(){
 const division=document.getElementById('weatherDivisionInput').value.trim();
 const dateTime=document.getElementById('weatherDateTimeInput').value;
 const responsible=document.getElementById('weatherResponsibleInput').value.trim();
 if(!division){alert('Informe a divisão.');return}
 if(!dateTime){alert('Informe a data e hora da observação.');return}
 if(!responsible){alert('Informe o responsável pelo lançamento.');return}
 const rec={
  id:'WX-'+Date.now(),
  division,
  dateTime,
  temperature:Number(document.getElementById('weatherTemperatureInput').value||0),
  humidity:Number(document.getElementById('weatherHumidityInput').value||0),
  windSpeed:Number(document.getElementById('weatherWindSpeedInput').value||0),
  windGust:Number(document.getElementById('weatherWindGustInput').value||0),
  windDirection:document.getElementById('weatherWindDirectionInput').value,
  rain:Number(document.getElementById('weatherRainInput').value||0),
  rainProbability:Number(document.getElementById('weatherRainProbabilityInput').value||0),
  fireRisk:document.getElementById('weatherFireRiskInput').value,
  visibility:Number(document.getElementById('weatherVisibilityInput').value||0),
  pressure:Number(document.getElementById('weatherPressureInput').value||0),
  fuelMoisture:Number(document.getElementById('weatherFuelMoistureInput').value||0),
  responsible,
  alertLevel:document.getElementById('weatherAlertLevelInput').value,
  alertMessage:document.getElementById('weatherAlertMessageInput').value.trim(),
  notes:document.getElementById('weatherNotesInput').value.trim(),
  createdAt:new Date().toISOString(),
  synced:false
 };
 if(rec.alertLevel!=='Sem alerta'&&!rec.alertMessage){alert('Informe a mensagem do alerta.');return}
 offlineState.weatherRecords.push(rec);
 enqueueOffline('ATUALIZACAO_METEOROLOGICA',rec);
 populateWeatherDivisionSelect();
 document.getElementById('weatherDivisionSelect').value=division;
 renderWeatherPanel();
 renderWeatherHistory(division);
 alert('Dados meteorológicos salvos offline.');
}

function dailyCoordText(){
 const latD=String(Number(document.getElementById('dailyLatD').value||0)).padStart(2,'0');
 const latM=String(Number(document.getElementById('dailyLatM').value||0)).padStart(2,'0');
 const latS=Number(document.getElementById('dailyLatS').value||0).toFixed(2).replace('.',',').padStart(5,'0');
 const lonD=String(Number(document.getElementById('dailyLonD').value||0)).padStart(3,'0');
 const lonM=String(Number(document.getElementById('dailyLonM').value||0)).padStart(2,'0');
 const lonS=Number(document.getElementById('dailyLonS').value||0).toFixed(2).replace('.',',').padStart(5,'0');
 return `${latD}° ${latM}' ${latS}" ${document.getElementById('dailyLatH').value} · ${lonD}° ${lonM}' ${lonS}" ${document.getElementById('dailyLonH').value}`;
}
function updateDailyCoordPreview(){
 const el=document.getElementById('dailyCoordPreview');if(el)el.textContent=dailyCoordText();
}
function fillDailyGMS(value,isLat){
 const hemi=isLat?(value<0?'S':'N'):(value<0?'O':'L');value=Math.abs(value);
 const d=Math.floor(value),m0=(value-d)*60,m=Math.floor(m0),s=(m0-m)*60;
 document.getElementById(isLat?'dailyLatD':'dailyLonD').value=d;
 document.getElementById(isLat?'dailyLatM':'dailyLonM').value=m;
 document.getElementById(isLat?'dailyLatS':'dailyLonS').value=s.toFixed(2);
 document.getElementById(isLat?'dailyLatH':'dailyLonH').value=hemi;
}
function useCurrentLocationForDaily(){
 navigator.geolocation.getCurrentPosition(p=>{
  fillDailyGMS(p.coords.latitude,true);fillDailyGMS(p.coords.longitude,false);updateDailyCoordPreview();
 },e=>alert('Não foi possível obter a localização: '+e.message),{enableHighAccuracy:true});
}
function pasteCoordinatesIntoDaily(){
 const text=prompt('Cole as coordenadas em GMS ou decimal:','');if(!text)return;
 try{const c=parseCoordinateText(text);fillDailyGMS(c.lat,true);fillDailyGMS(c.lon,false);updateDailyCoordPreview()}
 catch(e){alert('Não foi possível interpretar as coordenadas: '+e.message)}
}
function openDailyActivityDialog(){
 const today=new Date().toISOString().slice(0,10);
 document.getElementById('dailyDate').value=today;
 const tomorrow=new Date(Date.now()+86400000).toISOString().slice(0,10);
 document.getElementById('dailyPlanDate').value=tomorrow;
 [
  'dailyBase','dailySector','dailyDivision','dailyCoordinator','dailyLeader',
  'dailyDoneWhat','dailyDoneWho','dailyDoneHow','dailyDoneEquipment','dailyResults',
  'dailyDifficulties','dailyPlanWhat','dailyPlanWhere','dailyPlanWho','dailyPlanHow',
  'dailyPlanEquipment','dailyPlanLogistics','dailyLatD','dailyLatM','dailyLatS',
  'dailyLonD','dailyLonM','dailyLonS','dailyResponsible'
 ].forEach(id=>document.getElementById(id).value='');
 document.getElementById('dailyLatH').value='S';document.getElementById('dailyLonH').value='O';
 updateDailyCoordPreview();document.getElementById('dailyActivityDialog').showModal();
}
function saveDailyActivity(){
 const date=document.getElementById('dailyDate').value;
 const base=document.getElementById('dailyBase').value.trim();
 const done=document.getElementById('dailyDoneWhat').value.trim();
 const plan=document.getElementById('dailyPlanWhat').value.trim();
 const responsible=document.getElementById('dailyResponsible').value.trim();
 if(!date||!base||!responsible){alert('Informe data, base e responsável.');return}
 if(!done&&!plan){alert('Registre ao menos uma atividade realizada ou planejada.');return}
 const rec={
  id:'DAILY-'+Date.now(),date,base,
  sector:dailySector.value.trim(),division:dailyDivision.value.trim(),
  coordinator:dailyCoordinator.value.trim(),leader:dailyLeader.value.trim(),
  done:{what:done,who:dailyDoneWho.value.trim(),how:dailyDoneHow.value.trim(),equipment:dailyDoneEquipment.value.trim(),results:dailyResults.value.trim(),difficulties:dailyDifficulties.value.trim()},
  plan:{date:dailyPlanDate.value,what:plan,where:dailyPlanWhere.value.trim(),who:dailyPlanWho.value.trim(),how:dailyPlanHow.value.trim(),equipment:dailyPlanEquipment.value.trim(),logistics:dailyPlanLogistics.value.trim(),coords:dailyCoordText()},
  responsible,createdAt:new Date().toISOString(),synced:false
 };
 offlineState.dailyActivities.push(rec);enqueueOffline('REGISTRO_DIARIO',rec);
 renderDailyActivities();document.getElementById('dailyActivityDialog').close();
 alert('Registro diário salvo offline.');
}
function renderDailyActivities(){
 const wrap=document.getElementById('dailyActivityCards');if(!wrap)return;
 const today=new Date().toISOString().slice(0,10),items=offlineState.dailyActivities||[];
 wrap.innerHTML=items.length?items.slice().reverse().map(r=>`
  <div class="card dailyCard" onclick="openDailyDetails('${r.id}')">
   <h2>${r.base}</h2>
   <div class="dailyStatus"><span class="badge">${new Date(r.date+'T12:00').toLocaleDateString('pt-BR')}</span><span class="badge">D+1: ${r.plan.date?new Date(r.plan.date+'T12:00').toLocaleDateString('pt-BR'):'Não informado'}</span></div>
   <p><b>Realizado:</b> ${r.done.what||'Sem registro'}</p>
   <p><b>Planejado:</b> ${r.plan.what||'Sem planejamento'}</p>
   <small>${r.responsible}</small>
  </div>`).join(''):'<p>Nenhum registro diário cadastrado.</p>';
 const todayItems=items.filter(x=>x.date===today);
 document.getElementById('dailyTodayCount').textContent=todayItems.length;
 document.getElementById('dailyDoneCount').textContent=items.filter(x=>x.done.what).length;
 document.getElementById('dailyPlannedCount').textContent=items.filter(x=>x.plan.what).length;
 document.getElementById('dailyBasesCount').textContent=new Set(items.map(x=>x.base)).size;
 document.getElementById('dailyPendingCount').textContent=(offlineState.queue||[]).filter(x=>x.type==='REGISTRO_DIARIO').length;
 document.getElementById('dailyLastHour').textContent=items.length?new Date(items.at(-1).createdAt).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}):'—';
}
function openDailyDetails(id){
 const r=offlineState.dailyActivities.find(x=>x.id===id);if(!r)return;
 document.getElementById('dailyDetailTitle').textContent=`${r.base} — ${new Date(r.date+'T12:00').toLocaleDateString('pt-BR')}`;
 document.getElementById('dailyDetailBody').innerHTML=`
  <div class="detailSection">ATIVIDADES REALIZADAS</div>
  <div class="detailList">
   ${detailItem('O que foi feito e onde',r.done.what)}
   ${detailItem('Quem realizou',r.done.who)}
   ${detailItem('Deslocamento',r.done.how)}
   ${detailItem('Equipamentos',r.done.equipment)}
   ${detailItem('Resultados',r.done.results)}
   ${detailItem('Dificuldades',r.done.difficulties)}
  </div>
  <div class="detailSection">PLANEJAMENTO D+1</div>
  <div class="detailList">
   ${detailItem('Data',r.plan.date)}
   ${detailItem('O que será feito',r.plan.what)}
   ${detailItem('Onde',r.plan.where)}
   ${detailItem('Quem irá',r.plan.who)}
   ${detailItem('Como irá',r.plan.how)}
   ${detailItem('Equipamentos',r.plan.equipment)}
   ${detailItem('Demandas logísticas',r.plan.logistics)}
   ${detailItem('Coordenadas',r.plan.coords)}
  </div>`;
 document.getElementById('dailyDetailDialog').showModal();
}

const PAI_DB_NAME='sgop_pai_documents';
const PAI_STORE='pdfs';
function openPAIDB(){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open(PAI_DB_NAME,1);
  req.onupgradeneeded=()=>{const db=req.result;if(!db.objectStoreNames.contains(PAI_STORE))db.createObjectStore(PAI_STORE,{keyPath:'id'})};
  req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
 });
}
async function putPAIPDF(record){
 const db=await openPAIDB();
 return new Promise((resolve,reject)=>{
  const tx=db.transaction(PAI_STORE,'readwrite');tx.objectStore(PAI_STORE).put(record);
  tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);
 });
}
async function getPAIPDF(id){
 const db=await openPAIDB();
 return new Promise((resolve,reject)=>{
  const req=db.transaction(PAI_STORE).objectStore(PAI_STORE).get(id);
  req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
 });
}
async function deletePAIPDF(id){
 const db=await openPAIDB();
 return new Promise((resolve,reject)=>{
  const tx=db.transaction(PAI_STORE,'readwrite');tx.objectStore(PAI_STORE).delete(id);
  tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);
 });
}
function openPAIUploadDialog(){
 ['paiDocTitle','paiDocDate','paiDocResponsible','paiDocNotes'].forEach(id=>document.getElementById(id).value='');
 document.getElementById('paiDocFile').value='';document.getElementById('paiUploadDialog').showModal();
}
async function savePAIDocument(){
 const title=paiDocTitle.value.trim(),date=paiDocDate.value,responsible=paiDocResponsible.value.trim(),file=paiDocFile.files[0];
 if(!title||!date||!responsible||!file){alert('Preencha título, data, responsável e selecione o PDF.');return}
 if(file.type!=='application/pdf'){alert('Selecione um arquivo PDF.');return}
 const id='PAI-'+Date.now();
 try{
  await putPAIPDF({id,fileName:file.name,blob:file});
  const meta={id,title,date,type:paiDocType.value,responsible,notes:paiDocNotes.value.trim(),fileName:file.name,size:file.size,createdAt:new Date().toISOString(),synced:false};
  offlineState.paiDocuments.push(meta);enqueueOffline('DOCUMENTO_PAI',meta);
  renderPAIDocuments();document.getElementById('paiUploadDialog').close();alert('PDF salvo para consulta offline.');
 }catch(e){alert('Não foi possível salvar o PDF: '+e.message)}
}
function renderPAIDocuments(){
 const wrap=document.getElementById('paiDocuments');if(!wrap)return;
 wrap.innerHTML=offlineState.paiDocuments.length?offlineState.paiDocuments.slice().reverse().map(d=>`
  <div class="paiDocCard">
   <h3>${d.title}</h3>
   <span class="badge">${d.type}</span>
   <p>${new Date(d.date+'T12:00').toLocaleDateString('pt-BR')} · ${d.responsible}</p>
   <p><small>${d.fileName} · ${(d.size/1024/1024).toFixed(2)} MB</small></p>
   <p>${d.notes||''}</p>
   <div class="paiActions"><button onclick="viewPAIDocument('${d.id}')">Visualizar</button><button onclick="downloadPAIDocument('${d.id}')">Baixar</button><button onclick="removePAIDocument('${d.id}')">Excluir</button></div>
  </div>`).join(''):'<p>Nenhum PDF inserido.</p>';
}
let currentPDFUrl=null;
async function viewPAIDocument(id){
 const rec=await getPAIPDF(id);if(!rec){alert('Arquivo não encontrado neste aparelho.');return}
 if(currentPDFUrl)URL.revokeObjectURL(currentPDFUrl);
 currentPDFUrl=URL.createObjectURL(rec.blob);
 const meta=offlineState.paiDocuments.find(x=>x.id===id);
 document.getElementById('pdfViewerTitle').textContent=meta?.title||rec.fileName;
 document.getElementById('pdfViewerFrame').src=currentPDFUrl;document.getElementById('pdfViewerDialog').showModal();
}
function closePDFViewer(){
 document.getElementById('pdfViewerDialog').close();document.getElementById('pdfViewerFrame').src='';
 if(currentPDFUrl){URL.revokeObjectURL(currentPDFUrl);currentPDFUrl=null}
}
async function downloadPAIDocument(id){
 const rec=await getPAIPDF(id);if(!rec){alert('Arquivo não encontrado neste aparelho.');return}
 const url=URL.createObjectURL(rec.blob),a=document.createElement('a');a.href=url;a.download=rec.fileName;a.click();URL.revokeObjectURL(url);
}
async function removePAIDocument(id){
 if(!confirm('Excluir este documento PDF?'))return;
 await deletePAIPDF(id);offlineState.paiDocuments=offlineState.paiDocuments.filter(x=>x.id!==id);persistOffline();renderPAIDocuments();
}

const MODULE_LABELS={
 painel:'Painel operacional',bases:'Camadas operacionais',
 incendios:'Memória do Fogo',queimas:'Queimas controladas',atividades:'Atividades diárias',pai:'PAI / Documentos',
 recursos:'Recursos / SCI 215',logistica:'Logística',admin:'Administração',config:'Configurações'
};
const ROLE_DEFAULTS={
 Administrador:Object.keys(MODULE_LABELS),
 Comando:['painel','bases','incendios','queimas','atividades','pai','recursos','logistica','config'],
 Planejamento:['painel','bases','incendios','queimas','atividades','pai','recursos','logistica','config'],
 Operações:['painel','incendios','queimas','atividades','pai','recursos','config'],
 Logística:['painel','atividades','recursos','logistica','config'],
 Consulta:['painel','incendios','queimas','atividades','pai','recursos','logistica','config']
};
if(!offlineState.users.length){
 offlineState.users=[
  {id:'USR-ADMIN',name:'Administrador SGOP',login:'admin',password:'admin123',role:'Administrador',permissions:ROLE_DEFAULTS.Administrador,active:true},
  {id:'USR-CONSULTA',name:'Usuário de Consulta',login:'consulta',password:'consulta123',role:'Consulta',permissions:ROLE_DEFAULTS.Consulta,active:true}
 ];
}
// Instalação limpa: nenhuma operação é criada automaticamente.
let currentUser=null;

function loginSGOP(){
 const login=document.getElementById('loginUser').value.trim();
 const password=document.getElementById('loginPassword').value;
 const key=document.getElementById('loginApiKey').value.trim();
 const user=offlineState.users.find(u=>u.active&&u.login===login&&u.password===password);
 if(!user){alert('Usuário ou senha inválidos.');return}
 if(offlineState.security.requireKey&&key!==offlineState.security.apiKey){alert('Chave da operação inválida.');return}
 if(offlineState.security.keyExpiry){
  const today=new Date().toISOString().slice(0,10);
  if(today>offlineState.security.keyExpiry){alert('A chave da operação expirou.');return}
 }
 currentUser=user;
 sessionStorage.setItem('sgop_current_user',user.id);
 document.getElementById('authOverlay').style.display='none';
 applyUserPermissions();
 renderAdmin();
}
function restoreSession(){
 const id=sessionStorage.getItem('sgop_current_user');
 const user=offlineState.users.find(u=>u.id===id&&u.active);
 if(user){currentUser=user;document.getElementById('authOverlay').style.display='none';applyUserPermissions();renderAdmin()}
}
function logoutSGOP(){
 sessionStorage.removeItem('sgop_current_user');
 currentUser=null;
 document.getElementById('authOverlay').style.display='flex';
}
function userCan(module){
 return !!currentUser&&currentUser.permissions.includes(module);
}
function applyUserPermissions(){
 document.querySelectorAll('aside button[data-v]').forEach(b=>{
  b.style.display=userCan(b.dataset.v)?'block':'none';
 });
 const first=document.querySelector('aside button[data-v][style*="block"],aside button[data-v]:not([style*="none"])');
 if(!userCan(document.querySelector('.view.active')?.id||'painel')&&first)go(first.dataset.v);
 document.getElementById('loggedUserName').textContent=currentUser?.name||'';
 document.getElementById('loggedUserRole').textContent=currentUser?.role||'';
}
document.addEventListener('click',function(ev){
 const target=ev.target.closest('[onclick]');
 if(!target||!currentUser)return;
 const code=target.getAttribute('onclick')||'';
 const rules=[
  ['openNewFireDialog','incendios'],['openFireUpdate','incendios'],
  ['openNewBurnDialog','queimas'],['openBurnUpdate','queimas'],
  ['openNewDivisionDialog','recursos'],['openDivisionUpdate','recursos'],
  ['openNewLogisticsDialog','logistica'],['openLogisticsUpdate','logistica'],
  ['openLayerDialog','bases'],
  ['openNewUserDialog','admin'],['openSecurityDialog','admin'],['openOperationDialog','admin']
 ];
 for(const [fn,module] of rules){
  if(code.includes(fn)&&!userCan(module)){
   ev.preventDefault();ev.stopImmediatePropagation();alert('Seu perfil não possui permissão para esta ação.');return;
  }
 }
},true);

function permissionCheckboxes(containerId,selected){
 const c=document.getElementById(containerId);
 c.innerHTML=Object.entries(MODULE_LABELS).map(([id,label])=>`<label><input type="checkbox" value="${id}" ${selected.includes(id)?'checked':''}>${label}</label>`).join('');
}
function openNewUserDialog(){
 permissionCheckboxes('newUserPermissions',ROLE_DEFAULTS.Consulta);
 document.getElementById('newUserName').value='';
 document.getElementById('newUserLogin').value='';
 document.getElementById('newUserPassword').value='';
 document.getElementById('newUserRole').value='Consulta';
 document.getElementById('newUserRole').onchange=()=>permissionCheckboxes('newUserPermissions',ROLE_DEFAULTS[document.getElementById('newUserRole').value]);
 document.getElementById('newUserDialog').showModal();
}
function saveNewUser(){
 const name=document.getElementById('newUserName').value.trim();
 const login=document.getElementById('newUserLogin').value.trim();
 const password=document.getElementById('newUserPassword').value;
 const role=document.getElementById('newUserRole').value;
 if(!name||!login||!password){alert('Preencha nome, usuário e senha.');return}
 if(offlineState.users.some(u=>u.login===login)){alert('Este usuário já existe.');return}
 const permissions=[...document.querySelectorAll('#newUserPermissions input:checked')].map(x=>x.value);
 offlineState.users.push({id:'USR-'+Date.now(),name,login,password,role,permissions,active:true});
 persistOffline();renderAdmin();document.getElementById('newUserDialog').close();
}
function toggleUser(id){
 const u=offlineState.users.find(x=>x.id===id);if(!u||u.id==='USR-ADMIN')return;
 u.active=!u.active;persistOffline();renderAdmin();
}
function renderAdmin(){
 document.getElementById('adminOperationName').textContent=offlineState.activeOperation;
 document.getElementById('configOperationName').textContent=offlineState.activeOperation;
 document.getElementById('loggedUserName').textContent=currentUser?.name||'';
 document.getElementById('loggedUserRole').textContent=currentUser?.role||'';
 const list=document.getElementById('adminUsersList');
 if(list)list.innerHTML=offlineState.users.map(u=>`
  <div class="userRow">
   <div><b>${u.name}</b><br><small>${u.login}</small></div>
   <div>${u.role}</div>
   <div><span class="badge">${u.active?'Ativo':'Bloqueado'}</span></div>
   <div>${u.id==='USR-ADMIN'?'Administrador principal':`<button onclick="toggleUser('${u.id}')">${u.active?'Bloquear':'Ativar'}</button>`}</div>
  </div>`).join('');
 renderStorageSummary();
}
function openSecurityDialog(){
 document.getElementById('securityApiKey').value=offlineState.security.apiKey||'';
 document.getElementById('securityKeyExpiry').value=offlineState.security.keyExpiry||'';
 document.getElementById('securityRequireKey').value=offlineState.security.requireKey?'yes':'no';
 document.getElementById('securityDialog').showModal();
}
function saveSecuritySettings(){
 offlineState.security.apiKey=document.getElementById('securityApiKey').value.trim();
 offlineState.security.keyExpiry=document.getElementById('securityKeyExpiry').value;
 offlineState.security.requireKey=document.getElementById('securityRequireKey').value==='yes';
 persistOffline();document.getElementById('securityDialog').close();alert('Configuração de acesso salva localmente.');
}
function openOperationDialog(){
 renderOperationList();document.getElementById('operationDialog').showModal();
}
function renderOperationList(){
 document.getElementById('operationList').innerHTML=offlineState.operations.map(o=>`
  <div class="operationRow">
   <div><b>${o.name}</b><br><small>${o.code}</small></div>
   <div>${o.name===offlineState.activeOperation?'<span class="badge">Ativa</span>':''}</div>
   <div>${new Date(o.createdAt).toLocaleDateString('pt-BR')}</div>
   <div><button onclick="activateOperation('${o.id}')">Ativar</button></div>
  </div>`).join('');
}
function createOperation(){
 const name=document.getElementById('newOperationName').value.trim();
 const code=document.getElementById('newOperationCode').value.trim();
 if(!name||!code){alert('Informe nome e código.');return}
 offlineState.operations.push({id:'OP-'+Date.now(),name,code,active:false,createdAt:new Date().toISOString()});
 persistOffline();renderOperationList();
}
function activateOperation(id){
 const op=offlineState.operations.find(x=>x.id===id);if(!op)return;
 offlineState.activeOperation=op.name;persistOffline();renderAdmin();renderOperationList();
}
function renderStorageSummary(){
 const vals={
  storeFires:offlineState.fires?.length||0,storeBurns:offlineState.burns?.length||0,
  storeDivisions:offlineState.divisions?.length||0,storeLogistics:offlineState.logistics?.length||0,
  storeTrails:offlineState.trails?.length||0,storePoints:offlineState.points?.length||0,
  storeLayers:offlineState.layers?.length||0,storePAI:offlineState.paiDocuments?.length||0
 };
 Object.entries(vals).forEach(([id,v])=>{const el=document.getElementById(id);if(el)el.textContent=v});
 const p=document.getElementById('configPendingCount');if(p)p.textContent=offlineState.queue?.length||0;
}
function simulateManagedSync(){
 if(!navigator.onLine){alert('Sem conexão. Os registros continuam armazenados offline.');return}
 const now=new Date().toLocaleString('pt-BR');
 localStorage.setItem('sgop_last_sync',now);
 document.getElementById('lastSyncText').textContent=now;
 alert('No protótipo, a sincronização foi registrada. A versão institucional enviará os dados ao serviço autenticado da operação.');
}
function xmlEscape(v){
 return String(v??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
function flattenRecord(prefix,obj,out={}){
 Object.entries(obj||{}).forEach(([k,v])=>{
  const key=prefix?prefix+'_'+k:k;
  if(v===null||v===undefined)out[key]='';
  else if(Array.isArray(v))out[key]=JSON.stringify(v);
  else if(typeof v==='object')flattenRecord(key,v,out);
  else out[key]=v;
 });
 return out;
}
function operationSheets(){
 return {
  OPERACAO:[{nome:offlineState.activeOperation,exportado_em:new Date().toISOString()}],
  OCORRENCIAS:(offlineState.fires||[]).map(x=>flattenRecord('',x)),
  QUEIMAS:(offlineState.burns||[]).map(x=>flattenRecord('',x)),
  DIVISOES_SCI215:(offlineState.divisions||[]).map(x=>flattenRecord('',x)),
  LOGISTICA:(offlineState.logistics||[]).map(x=>flattenRecord('',x)),
  TRILHAS:(offlineState.trails||[]).map(x=>flattenRecord('',x)),
  PONTOS:(offlineState.points||[]).map(x=>flattenRecord('',x)),
  CAMADAS:(offlineState.layers||[]).map(x=>({id:x.id,nome:x.name,categoria:x.category,fonte:x.source,formato:x.format,criado_em:x.createdAt,geojson:JSON.stringify(x.featureCollection)})),
  USUARIOS:(offlineState.users||[]).map(x=>({id:x.id,nome:x.name,usuario:x.login,perfil:x.role,ativo:x.active,permissoes:x.permissions.join(', ')})),
  ATIVIDADES_DIARIAS:(offlineState.dailyActivities||[]).map(x=>flattenRecord('',x)),
  DOCUMENTOS_PAI:(offlineState.paiDocuments||[]).map(x=>flattenRecord('',x)),
  METEOROLOGIA:(offlineState.weatherRecords||[]).map(x=>flattenRecord('',x)),
  AUDITORIA:(offlineState.queue||[]).map(x=>({id:x.id,tipo:x.type,criado_em:x.createdAt,registro:JSON.stringify(x.record)}))
 };
}
function exportOperationExcel(){
 const sheets=operationSheets();
 let worksheets='';
 Object.entries(sheets).forEach(([name,rows])=>{
  const headers=[...new Set(rows.flatMap(r=>Object.keys(r)))];
  let table='<Table><Row>'+headers.map(h=>`<Cell><Data ss:Type="String">${xmlEscape(h)}</Data></Cell>`).join('')+'</Row>';
  rows.forEach(r=>{
   table+='<Row>'+headers.map(h=>`<Cell><Data ss:Type="String">${xmlEscape(typeof r[h]==='object'?JSON.stringify(r[h]):r[h])}</Data></Cell>`).join('')+'</Row>';
  });
  table+='</Table>';
  worksheets+=`<Worksheet ss:Name="${xmlEscape(name.slice(0,31))}">${table}</Worksheet>`;
 });
 const xml=`<?xml version="1.0"?>
 <?mso-application progid="Excel.Sheet"?>
 <Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:o="urn:schemas-microsoft-com:office:office"
 xmlns:x="urn:schemas-microsoft-com:office:excel"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">${worksheets}</Workbook>`;
 const blob=new Blob([xml],{type:'application/vnd.ms-excel'});
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);
 a.download=offlineState.activeOperation.replace(/\s+/g,'_')+'_Banco_SGOP.xls';a.click();URL.revokeObjectURL(a.href);
}
function exportOperationJSON(){
 const blob=new Blob([JSON.stringify(offlineState,null,2)],{type:'application/json'});
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);
 a.download=offlineState.activeOperation.replace(/\s+/g,'_')+'_Backup_SGOP.json';a.click();URL.revokeObjectURL(a.href);
}
function importOperationJSON(){document.getElementById('operationBackupInput').click()}
async function handleOperationBackup(event){
 const file=event.target.files[0];if(!file)return;
 try{
  const data=JSON.parse(await file.text());
  if(!confirm('Substituir os dados locais pelo backup selecionado?'))return;
  offlineState=data;persistOffline();location.reload();
 }catch(e){alert('Backup inválido: '+e.message)}
}

const DEFAULT_LOGISTICS=[
 {
  id:'LOG-001',
  requestDate:'2026-07-21',
  base:'Funai Kayapó',
  demand:'Combustível AvGas',
  quantity:1200,
  unit:'litros',
  urgency:'Urgente',
  status:'Solicitada',
  requester:'Coordenação logística',
  contact:'Rádio operacional',
  initialNotes:'Necessário para manutenção das operações aéreas.',
  expectedDate:'',
  cancellationReason:'',
  updates:[
   {id:'LU-1',date:'2026-07-21T10:00',status:'Solicitada',expectedDate:'',responsible:'Coordenação logística',cancellationReason:'',notes:'Demanda registrada e encaminhada.'}
  ]
 }
];

// Instalação limpa: nenhuma demanda logística é criada automaticamente.
let selectedLogisticsId=null;

function logisticsUrgencyClass(v){
 if(v==='Urgente')return 'logUrgent';
 if(v==='Pode aguardar o envio de mais itens')return 'logWait';
 return 'logNoUrgency';
}
function logisticsStatusClass(v){
 if(v==='Em andamento')return 'logProgress';
 if(v==='Atendida')return 'logDone';
 if(v==='Cancelada')return 'logCancelled';
 return 'logRequested';
}
function openNewLogisticsDialog(){
 ['logRequestDate','logBase','logDemand','logQuantity','logUnit','logRequester','logContact','logInitialNotes']
  .forEach(id=>document.getElementById(id).value='');
 document.getElementById('logUrgency').value='Urgente';
 document.getElementById('logInitialStatus').value='Solicitada';
 document.getElementById('newLogisticsDialog').showModal();
}
function saveNewLogisticsDemand(){
 const requestDate=document.getElementById('logRequestDate').value;
 const base=document.getElementById('logBase').value.trim();
 const demand=document.getElementById('logDemand').value.trim();
 const requester=document.getElementById('logRequester').value.trim();
 if(!requestDate){alert('Informe a data da solicitação.');return}
 if(!base){alert('Informe a base, divisão ou local solicitante.');return}
 if(!demand){alert('Descreva a demanda.');return}
 if(!requester){alert('Informe o responsável pela solicitação.');return}

 const status=document.getElementById('logInitialStatus').value;
 const rec={
  id:'LOG-'+Date.now(),
  requestDate,
  base,
  demand,
  quantity:Number(document.getElementById('logQuantity').value||0),
  unit:document.getElementById('logUnit').value.trim(),
  urgency:document.getElementById('logUrgency').value,
  status,
  requester,
  contact:document.getElementById('logContact').value.trim(),
  initialNotes:document.getElementById('logInitialNotes').value.trim(),
  expectedDate:'',
  cancellationReason:'',
  updates:[{
   id:'LU-'+Date.now(),
   date:new Date().toISOString(),
   status,
   expectedDate:'',
   responsible:requester,
   cancellationReason:'',
   notes:'Registro inicial da demanda.'
  }]
 };
 offlineState.logistics.push(rec);
 enqueueOffline('NOVA_DEMANDA_LOGISTICA',rec);
 renderLogisticsTable();
 document.getElementById('newLogisticsDialog').close();
 alert('Demanda logística salva offline.');
}
function renderLogisticsTable(){
 const tbody=document.getElementById('logisticsTableBody');if(!tbody)return;
 tbody.innerHTML=offlineState.logistics.map(l=>`
  <tr class="logRow" onclick="openLogisticsDetails('${l.id}')">
   <td>${new Date(l.requestDate+'T12:00:00').toLocaleDateString('pt-BR')}</td>
   <td>${l.base}</td>
   <td>${l.demand}${l.quantity?` — ${l.quantity} ${l.unit||''}`:''}</td>
   <td><span class="badge ${logisticsUrgencyClass(l.urgency)}">${l.urgency}</span></td>
   <td><span class="badge ${logisticsStatusClass(l.status)}">${l.status}</span></td>
   <td>${l.expectedDate?new Date(l.expectedDate).toLocaleString('pt-BR'):'Não informada'}</td>
   <td><button onclick="event.stopPropagation();openLogisticsUpdate('${l.id}')">Atualizar</button></td>
  </tr>`).join('');
}
function openLogisticsDetails(id){
 selectedLogisticsId=id;
 const l=offlineState.logistics.find(x=>x.id===id);if(!l)return;
 document.getElementById('logisticsDetailTitle').textContent=l.demand;
 document.getElementById('logisticsDetailSubtitle').textContent=`${l.base} · ${l.status}`;
 document.getElementById('logisticsDetailBody').innerHTML=`
  <div class="detailSection">INFORMAÇÕES INICIAIS</div>
  <div class="detailList">
   ${detailItem('Data da solicitação',new Date(l.requestDate+'T12:00:00').toLocaleDateString('pt-BR'))}
   ${detailItem('Base, divisão ou local',l.base)}
   ${detailItem('Demanda',l.demand)}
   ${detailItem('Quantidade',`${l.quantity||0} ${l.unit||''}`)}
   ${detailItem('Urgência',l.urgency)}
   ${detailItem('Status atual',l.status)}
   ${detailItem('Responsável pela solicitação',l.requester)}
   ${detailItem('Contato',l.contact)}
   ${detailItem('Previsão de atendimento',l.expectedDate?new Date(l.expectedDate).toLocaleString('pt-BR'):'Não informada')}
   ${detailItem('Motivo do cancelamento',l.cancellationReason||'Não se aplica')}
   ${detailItem('Observações iniciais',l.initialNotes)}
  </div>`;
 renderLogisticsDetailHistory(l);
 document.getElementById('logisticsDetailDialog').showModal();
}
function renderLogisticsDetailHistory(l){
 const list=document.getElementById('logisticsDetailHistory');
 if(!l.updates?.length){list.innerHTML='<p>Nenhuma atualização registrada.</p>';return}
 list.innerHTML=l.updates.slice().reverse().map(u=>`
  <div class="logHistoryItem">
   <b>${u.status}</b>
   <br><small>${new Date(u.date).toLocaleString('pt-BR')} · ${u.responsible||'Responsável não informado'}</small>
   ${u.expectedDate?`<p><b>Previsão de atendimento:</b> ${new Date(u.expectedDate).toLocaleString('pt-BR')}</p>`:''}
   ${u.cancellationReason?`<p><b>Motivo do cancelamento:</b> ${u.cancellationReason}</p>`:''}
   <p><b>Observações:</b> ${u.notes||'Sem observações adicionais.'}</p>
  </div>`).join('');
}
function openSelectedLogisticsUpdate(){
 document.getElementById('logisticsDetailDialog').close();
 openLogisticsUpdate(selectedLogisticsId);
}
function openLogisticsUpdate(id){
 selectedLogisticsId=id;
 const l=offlineState.logistics.find(x=>x.id===id);if(!l)return;
 document.getElementById('logisticsUpdateTitle').textContent=`Atualizar demanda`;
 document.getElementById('logisticsUpdateSubtitle').textContent=`${l.demand} · ${l.base}`;
 document.getElementById('logUpdateStatus').value=l.status;
 const now=new Date();now.setMinutes(now.getMinutes()-now.getTimezoneOffset());
 document.getElementById('logUpdateDateTime').value=now.toISOString().slice(0,16);
 document.getElementById('logExpectedDate').value=l.expectedDate?new Date(new Date(l.expectedDate).getTime()-new Date(l.expectedDate).getTimezoneOffset()*60000).toISOString().slice(0,16):'';
 document.getElementById('logUpdateResponsible').value='';
 document.getElementById('logCancellationReason').value='';
 document.getElementById('logUpdateNotes').value='';
 toggleLogisticsUpdateFields();
 renderLogisticsHistory(l);
 document.getElementById('logisticsUpdateDialog').showModal();
}
function toggleLogisticsUpdateFields(){
 const status=document.getElementById('logUpdateStatus').value;
 document.getElementById('logCancellationReasonLabel').style.display=status==='Cancelada'?'flex':'none';
}
function renderLogisticsHistory(l){
 const list=document.getElementById('logisticsHistoryList');
 if(!l.updates?.length){list.innerHTML='<p>Nenhuma atualização registrada.</p>';return}
 list.innerHTML=l.updates.slice().reverse().map(u=>`
  <div class="logHistoryItem">
   <b>${u.status}</b>
   <br><small>${new Date(u.date).toLocaleString('pt-BR')} · ${u.responsible||'Responsável não informado'}</small>
   ${u.expectedDate?`<p><b>Previsão de atendimento:</b> ${new Date(u.expectedDate).toLocaleString('pt-BR')}</p>`:''}
   ${u.cancellationReason?`<p><b>Motivo do cancelamento:</b> ${u.cancellationReason}</p>`:''}
   <p><b>Observações:</b> ${u.notes||'Sem observações adicionais.'}</p>
  </div>`).join('');
}
function saveLogisticsUpdate(){
 const l=offlineState.logistics.find(x=>x.id===selectedLogisticsId);if(!l)return;
 const status=document.getElementById('logUpdateStatus').value;
 const date=document.getElementById('logUpdateDateTime').value;
 const expectedDate=document.getElementById('logExpectedDate').value;
 const responsible=document.getElementById('logUpdateResponsible').value.trim();
 const cancellationReason=document.getElementById('logCancellationReason').value.trim();
 const notes=document.getElementById('logUpdateNotes').value.trim();

 if(!date){alert('Informe a data e hora da atualização.');return}
 if(!responsible){alert('Informe o responsável pela atualização.');return}
 if(status==='Cancelada'&&!cancellationReason){alert('Informe o motivo do cancelamento.');return}
 if(status==='Em andamento'&&!expectedDate){alert('Informe a previsão de atendimento.');return}

 const update={
  id:'LU-'+Date.now(),
  date,
  status,
  expectedDate,
  responsible,
  cancellationReason,
  notes,
  synced:false
 };
 l.status=status;
 l.expectedDate=expectedDate;
 l.cancellationReason=status==='Cancelada'?cancellationReason:'';
 if(!l.updates)l.updates=[];
 l.updates.push(update);
 enqueueOffline('ATUALIZACAO_DEMANDA_LOGISTICA',{logisticsId:l.id,demand:l.demand,...update});
 renderLogisticsTable();
 renderLogisticsHistory(l);
 alert('Demanda logística atualizada e salva offline.');
}

const SCI215_RESOURCES={
 personnel:[
  'Supervisores/STM-PA','BRIF Novo Progresso-PA','BRIF-I Menkragnotire-PA',
  'BRIF-E BR-163 Itaituba-PA','BRIF-E Monte Alegre-PA','BRIF-R Mojú I e II-PA',
  'BRIF-R Oriximiná-PA','Servidores-PA','Servidores Sede','Supervisores-DF',
  'BRIF-PE Tiro Quente-DF','BRIF-PE Amazônia-RO','BRIF-PE Montanhistas-RJ',
  'Supervisor-RJ','Servidores-MT','Servidores ICMBio/STM','BRIF-PE Kalunga-GO',
  'Colaborador','Tripulação'
 ],
 vehicles:[
  'VTR 4x4','VTR Adaptada','Rodofogo','F4000','UTV','Embarcação',
  'Helicóptero','Caminhão ABTF'
 ],
 equipment:[
  'Motosserra','Soprador','Roçadeira','Motobomba','Gerador'
 ]
};

const DEFAULT_DIVISIONS=[
 {
  id:'DIV-001',
  sector:'Setor Panará',
  division:'Divisão Kresan',
  assignment:'Prevenção',
  chief:'Rogério',
  specialEquipment:'',
  location:'Aldeia Kresan',
  coords:`09° 34' 03,00" S · 054° 02' 07,00" O`,
  notes:'Divisão de prevenção e apoio operacional.',
  resources:{
   'BRIF-PE Kalunga-GO':{req:15,tem:15},
   'UTV':{req:1,tem:0},
   'Helicóptero':{req:1,tem:0},
   'Motosserra':{req:0,tem:4},
   'Soprador':{req:6,tem:7},
   'Roçadeira':{req:2,tem:2},
   'Motobomba':{req:2,tem:0},
   'Gerador':{req:1,tem:1}
  },
  updates:[]
 },
 {
  id:'DIV-002',
  sector:'Setor Menkragnotire',
  division:'Divisão KBK',
  assignment:'Prevenção e combate',
  chief:'Emerson',
  specialEquipment:'',
  location:'Kubenkrankenh',
  coords:`08° 31' 30,00" S · 052° 14' 18,00" O`,
  notes:'Estrutura operacional para prevenção e combate.',
  resources:{
   'BRIF Novo Progresso-PA':{req:6,tem:6},
   'BRIF-I Menkragnotire-PA':{req:15,tem:15},
   'Supervisores-DF':{req:16,tem:16},
   'VTR 4x4':{req:3,tem:2},
   'Rodofogo':{req:1,tem:1},
   'UTV':{req:1,tem:0},
   'Embarcação':{req:2,tem:0},
   'Motosserra':{req:0,tem:6},
   'Soprador':{req:10,tem:5},
   'Roçadeira':{req:4,tem:1},
   'Motobomba':{req:4,tem:2},
   'Gerador':{req:3,tem:1}
  },
  updates:[]
 }
];

// Instalação limpa: nenhuma divisão ou recurso é criado automaticamente.
let selectedDivisionId=null;

function allSCIResources(){
 return [
  ...SCI215_RESOURCES.personnel.map(name=>({category:'Recursos humanos',name})),
  ...SCI215_RESOURCES.vehicles.map(name=>({category:'Veículos',name})),
  ...SCI215_RESOURCES.equipment.map(name=>({category:'Equipamentos',name}))
 ];
}
function resourceNec(v){
 return Math.max(0,Number(v?.req||0)-Number(v?.tem||0));
}
function divisionTotals(d){
 let req=0,tem=0,nec=0;
 Object.values(d.resources||{}).forEach(v=>{
  req+=Number(v.req||0); tem+=Number(v.tem||0); nec+=resourceNec(v);
 });
 return {req,tem,nec};
}
function resourceCoordText(){
 const latD=String(Number(document.getElementById('resLatD').value||0)).padStart(2,'0');
 const latM=String(Number(document.getElementById('resLatM').value||0)).padStart(2,'0');
 const latS=Number(document.getElementById('resLatS').value||0).toFixed(2).replace('.',',').padStart(5,'0');
 const lonD=String(Number(document.getElementById('resLonD').value||0)).padStart(3,'0');
 const lonM=String(Number(document.getElementById('resLonM').value||0)).padStart(2,'0');
 const lonS=Number(document.getElementById('resLonS').value||0).toFixed(2).replace('.',',').padStart(5,'0');
 return `${latD}° ${latM}' ${latS}" ${document.getElementById('resLatH').value} · ${lonD}° ${lonM}' ${lonS}" ${document.getElementById('resLonH').value}`;
}
function updateResourceCoordPreview(){
 const el=document.getElementById('resCoordPreview');
 if(el)el.textContent=resourceCoordText();
}
function fillResourceGMS(value,isLat){
 const hemi=isLat?(value<0?'S':'N'):(value<0?'O':'L');
 value=Math.abs(value);
 const d=Math.floor(value),m0=(value-d)*60,m=Math.floor(m0),s=(m0-m)*60;
 document.getElementById(isLat?'resLatD':'resLonD').value=d;
 document.getElementById(isLat?'resLatM':'resLonM').value=m;
 document.getElementById(isLat?'resLatS':'resLonS').value=s.toFixed(2);
 document.getElementById(isLat?'resLatH':'resLonH').value=hemi;
}
function useCurrentLocationForResource(){
 if(!navigator.geolocation){alert('Geolocalização indisponível neste navegador.');return}
 navigator.geolocation.getCurrentPosition(p=>{
  fillResourceGMS(p.coords.latitude,true); fillResourceGMS(p.coords.longitude,false); updateResourceCoordPreview();
 },e=>alert('Não foi possível obter a localização: '+e.message),{enableHighAccuracy:true});
}
function pasteCoordinatesIntoResource(){
 const text=prompt('Cole as coordenadas em GMS ou decimal:','');
 if(!text)return;
 try{
  const c=parseCoordinateText(text);
  fillResourceGMS(c.lat,true); fillResourceGMS(c.lon,false); updateResourceCoordPreview();
 }catch(e){alert('Não foi possível interpretar as coordenadas: '+e.message)}
}
function previewResourceCoordinatesOnMap(){
 const lat=gmsToDecimal(resLatD.value,resLatM.value,resLatS.value,resLatH.value);
 const lon=gmsToDecimal(resLonD.value,resLonM.value,resLonS.value,resLonH.value);
 document.getElementById('newDivisionDialog').close(); go('painel');
 setTimeout(()=>{
  document.querySelectorAll('.tempResourceMarker').forEach(x=>x.remove());
  const overlay=document.getElementById('mapOverlay');
  const marker=document.createElement('div');
  marker.className='tempMapMarker tempResourceMarker'; marker.style.left='50%';marker.style.top='50%';
  marker.innerHTML=`<div class="bubble">R</div><div class="tooltip" style="display:block;top:46px"><b>Pré-visualização da divisão</b><br>${resourceCoordText()}</div>`;
  overlay.appendChild(marker);
  focusMapAt(lat,lon,14);
 },150);
}
function buildResourceEntryForm(containerId,resources={}){
 const container=document.getElementById(containerId);
 if(!container)return;
 let html='';
 ['Recursos humanos','Veículos','Equipamentos'].forEach(category=>{
  const list=allSCIResources().filter(r=>r.category===category);
  html+=`<div class="resourceCategoryTitle">${category}</div>`;
  html+=`<div class="resourceEntryGrid">
    <div class="head">Recurso</div><div class="head">REQ</div><div class="head">TEM</div><div class="head">NEC</div>`;
  list.forEach(r=>{
   const v=resources[r.name]||{req:0,tem:0};
   html+=`
    <div>${r.name}</div>
    <input data-resource="${r.name}" data-field="req" type="number" min="0" value="${v.req||0}" oninput="updateResourceNecPreview(this)">
    <input data-resource="${r.name}" data-field="tem" type="number" min="0" value="${v.tem||0}" oninput="updateResourceNecPreview(this)">
    <input data-resource="${r.name}" data-field="nec" type="number" value="${resourceNec(v)}" readonly>`;
  });
  html+='</div>';
 });
 container.innerHTML=html;
}
function updateResourceNecPreview(input){
 const grid=input.parentElement;
 const name=input.dataset.resource;
 const req=Number(grid.querySelector(`[data-resource="${name}"][data-field="req"]`).value||0);
 const tem=Number(grid.querySelector(`[data-resource="${name}"][data-field="tem"]`).value||0);
 grid.querySelector(`[data-resource="${name}"][data-field="nec"]`).value=Math.max(0,req-tem);
}
function collectResourceEntries(containerId){
 const container=document.getElementById(containerId);
 const result={};
 container.querySelectorAll('input[data-field="req"]').forEach(reqInput=>{
  const name=reqInput.dataset.resource;
  const temInput=container.querySelector(`input[data-resource="${name}"][data-field="tem"]`);
  const req=Number(reqInput.value||0),tem=Number(temInput.value||0);
  if(req||tem)result[name]={req,tem};
 });
 return result;
}
function openNewDivisionDialog(){
 ['resSector','resDivision','resAssignment','resChief','resSpecialEquipment','resLocation',
  'resLatD','resLatM','resLatS','resLonD','resLonM','resLonS','resNotes'
 ].forEach(id=>document.getElementById(id).value='');
 document.getElementById('resLatH').value='S';document.getElementById('resLonH').value='O';
 buildResourceEntryForm('newDivisionResourceEntries',{});
 updateResourceCoordPreview();
 document.getElementById('newDivisionDialog').showModal();
}
function saveNewDivision(){
 const division=document.getElementById('resDivision').value.trim();
 if(!division){alert('Informe a divisão, grupo ou outro local.');return}
 const chief=document.getElementById('resChief').value.trim();
 if(!chief){alert('Informe o chefe.');return}
 const rec={
  id:'DIV-'+Date.now(),
  sector:document.getElementById('resSector').value.trim(),
  division,
  assignment:document.getElementById('resAssignment').value.trim(),
  chief,
  specialEquipment:document.getElementById('resSpecialEquipment').value.trim(),
  location:document.getElementById('resLocation').value.trim(),
  coords:resourceCoordText(),
  notes:document.getElementById('resNotes').value.trim(),
  resources:collectResourceEntries('newDivisionResourceEntries'),
  updates:[{
   id:'DU-'+Date.now(),
   date:new Date().toISOString(),
   responsible:chief,
   resources:collectResourceEntries('newDivisionResourceEntries'),
   notes:'Formação inicial da divisão.'
  }]
 };
 offlineState.divisions.push(rec);
 enqueueOffline('NOVA_DIVISAO_SCI215',rec);
 renderDivisionCards();
 document.getElementById('newDivisionDialog').close();
 alert(`Divisão ${division} salva offline.`);
}
function renderDivisionCards(){
 const wrap=document.getElementById('divisionCards');if(!wrap)return;
 let totalReq=0,totalTem=0,totalNec=0;
 wrap.innerHTML=offlineState.divisions.map(d=>{
  const t=divisionTotals(d);totalReq+=t.req;totalTem+=t.tem;totalNec+=t.nec;
  return `
   <div class="card divisionCard" onclick="openDivisionDetails('${d.id}')">
    <h2>${d.division}</h2>
    <span class="badge">${d.sector||'Sem setor'}</span>
    <p><b>Designação:</b> ${d.assignment||'Não informada'}</p>
    <p><b>Chefe:</b> ${d.chief||'Não informado'}</p>
    <p><b>Local:</b> ${d.location||'Não informado'}</p>
    <p><b>Coordenadas:</b><br>${d.coords}</p>
    <div class="resourceTotals">
     <div class="resourceMini"><b>${t.req}</b><span>REQ</span></div>
     <div class="resourceMini"><b>${t.tem}</b><span>TEM</span></div>
     <div class="resourceMini"><b>${t.nec}</b><span>NEC</span></div>
    </div>
    <button onclick="event.stopPropagation();openDivisionUpdate('${d.id}')">Atualizar divisão</button>
   </div>`;
 }).join('');
 document.getElementById('resourceReqTotal').textContent=totalReq;
 document.getElementById('resourceTemTotal').textContent=totalTem;
 document.getElementById('resourceNecTotal').textContent=totalNec;
}
function groupedResourceTable(d){
 const resources=d.resources||{};
 let html='';
 ['Recursos humanos','Veículos','Equipamentos'].forEach(category=>{
  const rows=allSCIResources().filter(r=>r.category===category&&resources[r.name]);
  if(!rows.length)return;
  html+=`<div class="resourceGroup"><h3>${category}</h3><div class="table"><table class="resourceTable">
   <thead><tr><th>Recurso</th><th>REQ</th><th>TEM</th><th>NEC</th><th>Situação</th></tr></thead><tbody>`;
  rows.forEach(r=>{
   const v=resources[r.name],nec=resourceNec(v);
   html+=`<tr><td>${r.name}</td><td>${v.req||0}</td><td>${v.tem||0}</td><td class="${nec?'resourceDeltaPos':'resourceDeltaZero'}">${nec}</td><td>${nec?'Necessário':'Disponível'}</td></tr>`;
  });
  html+='</tbody></table></div></div>';
 });
 return html||'<p>Nenhum recurso lançado.</p>';
}
function openDivisionDetails(id){
 selectedDivisionId=id;
 const d=offlineState.divisions.find(x=>x.id===id);if(!d)return;
 const t=divisionTotals(d);
 document.getElementById('divisionDetailTitle').textContent=d.division;
 document.getElementById('divisionDetailSubtitle').textContent=`${d.sector||'Sem setor'} · ${d.coords}`;
 document.getElementById('divisionDetailBody').innerHTML=`
  <div class="detailSection">INFORMAÇÕES DA DIVISÃO</div>
  <div class="detailList">
   ${detailItem('Setor',d.sector)}
   ${detailItem('Designação de trabalho',d.assignment)}
   ${detailItem('Chefe',d.chief)}
   ${detailItem('Equipamentos especiais',d.specialEquipment)}
   ${detailItem('Local',d.location)}
   ${detailItem('Coordenadas',d.coords)}
   ${detailItem('Observações',d.notes)}
  </div>
  <div class="resourceTotals">
   <div class="resourceMini"><b>${t.req}</b><span>REQ</span></div>
   <div class="resourceMini"><b>${t.tem}</b><span>TEM</span></div>
   <div class="resourceMini"><b>${t.nec}</b><span>NEC</span></div>
  </div>
  ${groupedResourceTable(d)}`;
 renderDivisionHistory(d);
 document.getElementById('divisionDetailDialog').showModal();
}
function renderDivisionHistory(d){
 const list=document.getElementById('divisionUpdateHistory');
 if(!d.updates?.length){list.innerHTML='<p>Nenhuma atualização registrada.</p>';return}
 list.innerHTML=d.updates.slice().reverse().map(u=>`
  <div class="resourceUpdateItem">
   <b>${new Date(u.date).toLocaleString('pt-BR')}</b>
   <br><small>${u.responsible||'Responsável não informado'}</small>
   <p>${u.notes||'Sem observações.'}</p>
  </div>`).join('');
}
function openSelectedDivisionUpdate(){
 document.getElementById('divisionDetailDialog').close();
 openDivisionUpdate(selectedDivisionId);
}
function openDivisionUpdate(id){
 selectedDivisionId=id;
 const d=offlineState.divisions.find(x=>x.id===id);if(!d)return;
 document.getElementById('divisionUpdateTitle').textContent=`Atualizar ${d.division}`;
 document.getElementById('divisionUpdateSubtitle').textContent=`${d.sector||'Sem setor'} · ${d.location||'Sem local'}`;
 const now=new Date();now.setMinutes(now.getMinutes()-now.getTimezoneOffset());
 document.getElementById('divisionUpdateDate').value=now.toISOString().slice(0,16);
 document.getElementById('divisionUpdateResponsible').value='';
 document.getElementById('divisionUpdateNotes').value='';
 buildResourceEntryForm('divisionUpdateEntries',d.resources||{});
 document.getElementById('divisionUpdateDialog').showModal();
}
function saveDivisionUpdate(){
 const d=offlineState.divisions.find(x=>x.id===selectedDivisionId);if(!d)return;
 const date=document.getElementById('divisionUpdateDate').value;
 const responsible=document.getElementById('divisionUpdateResponsible').value.trim();
 const notes=document.getElementById('divisionUpdateNotes').value.trim();
 if(!date){alert('Informe a data e hora da atualização.');return}
 if(!responsible){alert('Informe o responsável pela atualização.');return}
 const resources=collectResourceEntries('divisionUpdateEntries');
 d.resources=resources;
 if(!d.updates)d.updates=[];
 d.updates.push({id:'DU-'+Date.now(),date,responsible,resources,notes,synced:false});
 enqueueOffline('ATUALIZACAO_DIVISAO_SCI215',{divisionId:d.id,division:d.division,date,responsible,resources,notes});
 renderDivisionCards();
 document.getElementById('divisionUpdateDialog').close();
 alert(`Divisão ${d.division} atualizada e salva offline.`);
}

const DEFAULT_BURNS=[];
// Instalação limpa: sem queimas demonstrativas.
let selectedBurnId=null;

function getDeviceId(){
 if(!offlineState.deviceId){offlineState.deviceId=Math.random().toString(36).slice(2,8).toUpperCase();persistOffline();}
 return offlineState.deviceId;
}
function nextLocalSequence(kind){
 offlineState.localSequences=offlineState.localSequences||{};
 offlineState.localSequences[kind]=(offlineState.localSequences[kind]||0)+1;
 return offlineState.localSequences[kind];
}
function makeTemporaryCode(kind){
 const prefix=kind==='fire'?'INC':'QMC';
 return `${prefix}-LOCAL-${getDeviceId()}-${String(nextLocalSequence(kind)).padStart(4,'0')}`;
}
function nextBurnCode(){ return makeTemporaryCode('burn'); }
function burnBadgeClass(status){
 if(status==='Executada')return 'burnStatusDone';
 if(status==='Adiada')return 'burnStatusPostponed';
 return 'burnStatusPlanned';
}
function burnCoordText(){
 const latD=String(Number(document.getElementById('burnLatD').value||0)).padStart(2,'0');
 const latM=String(Number(document.getElementById('burnLatM').value||0)).padStart(2,'0');
 const latS=Number(document.getElementById('burnLatS').value||0).toFixed(2).replace('.',',').padStart(5,'0');
 const lonD=String(Number(document.getElementById('burnLonD').value||0)).padStart(3,'0');
 const lonM=String(Number(document.getElementById('burnLonM').value||0)).padStart(2,'0');
 const lonS=Number(document.getElementById('burnLonS').value||0).toFixed(2).replace('.',',').padStart(5,'0');
 return `${latD}° ${latM}' ${latS}" ${document.getElementById('burnLatH').value} · ${lonD}° ${lonM}' ${lonS}" ${document.getElementById('burnLonH').value}`;
}
function updateBurnCoordPreview(){
 const el=document.getElementById('burnCoordPreview');
 if(el)el.textContent=burnCoordText();
}
function fillBurnGMS(value,isLat){
 const hemi=isLat?(value<0?'S':'N'):(value<0?'O':'L');
 value=Math.abs(value);
 const d=Math.floor(value),m0=(value-d)*60,m=Math.floor(m0),s=(m0-m)*60;
 document.getElementById(isLat?'burnLatD':'burnLonD').value=d;
 document.getElementById(isLat?'burnLatM':'burnLonM').value=m;
 document.getElementById(isLat?'burnLatS':'burnLonS').value=s.toFixed(2);
 document.getElementById(isLat?'burnLatH':'burnLonH').value=hemi;
}
function useCurrentLocationForBurn(){
 if(!navigator.geolocation){alert('Geolocalização indisponível neste navegador.');return}
 navigator.geolocation.getCurrentPosition(p=>{
  fillBurnGMS(p.coords.latitude,true);
  fillBurnGMS(p.coords.longitude,false);
  updateBurnCoordPreview();
 },e=>alert('Não foi possível obter a localização: '+e.message),{enableHighAccuracy:true});
}
function pasteCoordinatesIntoBurn(){
 const text=prompt('Cole as coordenadas em GMS ou decimal:','');
 if(!text)return;
 try{
  const c=parseCoordinateText(text);
  fillBurnGMS(c.lat,true);
  fillBurnGMS(c.lon,false);
  updateBurnCoordPreview();
 }catch(e){alert('Não foi possível interpretar as coordenadas: '+e.message)}
}
function burnCoordDecimal(){
 return {
  lat:gmsToDecimal(burnLatD.value,burnLatM.value,burnLatS.value,burnLatH.value),
  lon:gmsToDecimal(burnLonD.value,burnLonM.value,burnLonS.value,burnLonH.value)
 };
}
function previewBurnCoordinatesOnMap(){
 const c=burnCoordDecimal();
 if(!Number.isFinite(c.lat)||!Number.isFinite(c.lon)){alert('Informe coordenadas válidas.');return}
 document.getElementById('newBurnDialog').close();
 go('painel');
 setTimeout(()=>{
  document.querySelectorAll('.tempBurnMarker').forEach(x=>x.remove());
  const overlay=document.getElementById('mapOverlay');
  const marker=document.createElement('div');
  marker.className='tempMapMarker tempBurnMarker';
  marker.style.left='50%'; marker.style.top='50%';
  marker.innerHTML=`<div class="bubble">Q</div><div class="tooltip" style="display:block;top:46px"><b>Pré-visualização da queima</b><br>${burnCoordText()}</div>`;
  overlay.appendChild(marker);
  focusMapAt(c.lat,c.lon,14);
 },150);
}
function openNewBurnDialog(){
 document.getElementById('burnCode').value=nextBurnCode();
 [
  'burnPlannedDate','burnBase','burnLocation','burnType','burnArea',
  'burnAreaResponsible','burnBrigadeResponsible',
  'burnLatD','burnLatM','burnLatS','burnLonD','burnLonM','burnLonS',
  'burnNotes'
 ].forEach(id=>document.getElementById(id).value='');
 document.getElementById('burnStatus').value='Planejada';
 document.getElementById('burnLatH').value='S';
 document.getElementById('burnLonH').value='O';
 updateBurnCoordPreview();
 document.getElementById('newBurnDialog').showModal();
}
function saveNewBurn(){
 const plannedDate=document.getElementById('burnPlannedDate').value;
 const location=document.getElementById('burnLocation').value.trim();
 const areaResponsible=document.getElementById('burnAreaResponsible').value.trim();
 const brigadeResponsible=document.getElementById('burnBrigadeResponsible').value.trim();
 if(!plannedDate){alert('Informe a data planejada.');return}
 if(!location){alert('Informe a aldeia ou local.');return}
 if(!areaResponsible){alert('Informe o responsável pela área.');return}
 if(!brigadeResponsible){alert('Informe o brigadista responsável pela queima assistida.');return}

 const burn={
  id:'BURN-'+Date.now(),
  code:document.getElementById('burnCode').value,
  plannedDate,
  base:document.getElementById('burnBase').value.trim(),
  location,
  type:document.getElementById('burnType').value.trim(),
  status:document.getElementById('burnStatus').value,
  area:Number(document.getElementById('burnArea').value||0),
  areaResponsible,
  brigadeResponsible,
  coords:burnCoordText(),
  notes:document.getElementById('burnNotes').value.trim(),
  updates:[{
   id:'BU-'+Date.now(),
   date:new Date().toISOString(),
   status:document.getElementById('burnStatus').value,
   executionDate:'',
   executedArea:0,
   postponementReason:'',
   responsible:brigadeResponsible,
   brigadeResponsible,
   notes:'Registro inicial da queima.'
  }]
 };
 offlineState.burns.push(burn); renderBurnMapMarkers();
 enqueueOffline('NOVA_QUEIMA_CONTROLADA',burn);
 renderBurnCards();
 document.getElementById('newBurnDialog').close();
 alert(`Queima ${burn.code} salva offline.`);
}
function renderBurnCards(){
 const wrap=document.getElementById('burnCards');if(!wrap)return;
 wrap.innerHTML=offlineState.burns.map(b=>`
  <div class="card burnCard" onclick="openBurnDetails('${b.id}')">
   <h2>${b.code}</h2>
   <span class="badge ${burnBadgeClass(b.status)}">${b.status}</span>
   <p>${b.location} · ${Number(b.area||0).toLocaleString('pt-BR')} ha</p>
   <p><b>${b.coords}</b></p>
   <p><small><b>Responsável pela área:</b> ${b.areaResponsible||'Não informado'}</small></p>
   <p><small><b>Brigadista responsável:</b> ${b.brigadeResponsible||'Não informado'}</small></p>
   <div class="burnActions">
    <button onclick="event.stopPropagation();openBurnUpdate('${b.id}')">Atualizar</button>
   </div>
  </div>`).join('');
}
function openBurnDetails(id){
 selectedBurnId=id;
 const b=offlineState.burns.find(x=>x.id===id);if(!b)return;
 document.getElementById('burnDetailTitle').textContent=`${b.code} — ${b.location}`;
 document.getElementById('burnDetailSubtitle').textContent=`Status atual: ${b.status} · ${b.coords}`;
 document.getElementById('burnInitialDetails').innerHTML=`
  <div class="detailSection">INFORMAÇÕES INICIAIS</div>
  <div class="detailList">
   ${detailItem('Data planejada',b.plannedDate)}
   ${detailItem('Base',b.base)}
   ${detailItem('Tipo de queima',b.type)}
   ${detailItem('Área planejada',`${b.area||0} ha`)}
   ${detailItem('Responsável pela área',b.areaResponsible)}
   ${detailItem('Brigadista responsável',b.brigadeResponsible)}
   ${detailItem('Coordenadas',b.coords)}
   ${detailItem('Observações',b.notes)}
  </div>`;
 renderBurnDetailHistory(b);
 document.getElementById('burnDetailDialog').showModal();
}
function renderBurnDetailHistory(b){
 const list=document.getElementById('burnDetailHistory');
 if(!b.updates?.length){list.innerHTML='<p>Nenhuma atualização registrada.</p>';return}
 list.innerHTML=b.updates.slice().reverse().map(u=>`
  <div class="burnHistoryItem">
   <b>${u.status}</b>
   <br><small>${new Date(u.date).toLocaleString('pt-BR')} · ${u.responsible||'Responsável não informado'}</small>
   ${u.executionDate?`<p><b>Data da execução:</b> ${u.executionDate}</p>`:''}
   ${u.executedArea?`<p><b>Área executada:</b> ${Number(u.executedArea).toLocaleString('pt-BR')} ha</p>`:''}
   ${u.postponementReason?`<p><b>Motivo do adiamento:</b> ${u.postponementReason}</p>`:''}
   <p><b>Brigadista responsável:</b> ${u.brigadeResponsible||'Não informado'}</p>
   <p><b>Informações:</b> ${u.notes||'Sem informações adicionais.'}</p>
  </div>`).join('');
}
function openSelectedBurnUpdate(){
 document.getElementById('burnDetailDialog').close();
 openBurnUpdate(selectedBurnId);
}
function openBurnUpdate(id){
 selectedBurnId=id;
 const b=offlineState.burns.find(x=>x.id===id);if(!b)return;
 document.getElementById('burnUpdateTitle').textContent=`Atualizar ${b.code}`;
 document.getElementById('burnUpdateSubtitle').textContent=`${b.location} · ${b.coords}`;
 document.getElementById('burnUpdateStatus').value=b.status;
 const now=new Date();now.setMinutes(now.getMinutes()-now.getTimezoneOffset());
 document.getElementById('burnUpdateDateTime').value=now.toISOString().slice(0,16);
 document.getElementById('burnExecutionDate').value='';
 document.getElementById('burnExecutedArea').value=b.status==='Executada'?b.area:'';
 document.getElementById('burnPostponementReason').value='';
 document.getElementById('burnUpdateResponsible').value='';
 document.getElementById('burnUpdateBrigadeResponsible').value=b.brigadeResponsible||'';
 document.getElementById('burnUpdateNotes').value='';
 toggleBurnUpdateFields();
 renderBurnHistory(b);
 document.getElementById('burnUpdateDialog').showModal();
}
function toggleBurnUpdateFields(){
 const status=document.getElementById('burnUpdateStatus').value;
 document.getElementById('burnExecutionDateLabel').style.display=status==='Executada'?'flex':'none';
 document.getElementById('burnPostponementReasonLabel').style.display=status==='Adiada'?'flex':'none';
}
function renderBurnHistory(b){
 const list=document.getElementById('burnHistoryList');
 if(!b.updates?.length){list.innerHTML='<p>Nenhuma atualização registrada.</p>';return}
 list.innerHTML=b.updates.slice().reverse().map(u=>`
  <div class="burnHistoryItem">
   <b>${u.status}</b>
   <br><small>${new Date(u.date).toLocaleString('pt-BR')} · ${u.responsible||'Responsável não informado'}</small>
   ${u.executionDate?`<p><b>Data da execução:</b> ${u.executionDate}</p>`:''}
   ${u.postponementReason?`<p><b>Motivo do adiamento:</b> ${u.postponementReason}</p>`:''}
   <p><b>Informações:</b> ${u.notes||'Sem informações adicionais.'}</p>
  </div>`).join('');
}
function saveBurnUpdate(){
 const b=offlineState.burns.find(x=>x.id===selectedBurnId);if(!b)return;
 const status=document.getElementById('burnUpdateStatus').value;
 const date=document.getElementById('burnUpdateDateTime').value;
 const executionDate=document.getElementById('burnExecutionDate').value;
 const executedArea=Number(document.getElementById('burnExecutedArea').value||0);
 const postponementReason=document.getElementById('burnPostponementReason').value.trim();
 const responsible=document.getElementById('burnUpdateResponsible').value.trim();
 const brigadeResponsible=document.getElementById('burnUpdateBrigadeResponsible').value.trim();
 const notes=document.getElementById('burnUpdateNotes').value.trim();

 if(!date){alert('Informe a data e hora da atualização.');return}
 if(!responsible){alert('Informe o responsável pela atualização.');return}
 if(!brigadeResponsible){alert('Informe o brigadista responsável pela queima assistida.');return}
 if(status==='Executada'&&!executionDate){alert('Informe a data da execução.');return}
 if(status==='Adiada'&&!postponementReason){alert('Informe o motivo do adiamento.');return}

 const update={
  id:'BU-'+Date.now(),
  date,
  status,
  executionDate,
  executedArea,
  postponementReason,
  responsible,
  brigadeResponsible,
  notes,
  synced:false
 };
 b.status=status;
 b.brigadeResponsible=brigadeResponsible;
 if(status==='Executada'&&executedArea)b.area=executedArea;
 if(!b.updates)b.updates=[];
 b.updates.push(update);
 enqueueOffline('ATUALIZACAO_QUEIMA_CONTROLADA',{burnId:b.id,burnCode:b.code,...update});
 renderBurnCards();
 renderBurnHistory(b);
 alert(`Atualização de ${b.code} salva offline.`);
}

const DEFAULT_FIRES=[];
// Instalação limpa: sem ocorrências demonstrativas.
let selectedFireId=null;

function nextFireCode(){ return makeTemporaryCode('fire'); }

function updateROICoordPreview(){
 const el=document.getElementById('roiCoordPreview');
 if(el) el.textContent=roiCoordText();
}
function fillROIGMS(value,isLat){
 const hemi=isLat?(value<0?'S':'N'):(value<0?'O':'L');
 value=Math.abs(value);
 const d=Math.floor(value);
 const m0=(value-d)*60;
 const m=Math.floor(m0);
 const s=(m0-m)*60;
 document.getElementById(isLat?'roiLatD':'roiLonD').value=d;
 document.getElementById(isLat?'roiLatM':'roiLonM').value=m;
 document.getElementById(isLat?'roiLatS':'roiLonS').value=s.toFixed(2);
 document.getElementById(isLat?'roiLatH':'roiLonH').value=hemi;
}
function useCurrentLocationForROI(){
 if(!navigator.geolocation){alert('Geolocalização indisponível neste navegador.');return}
 navigator.geolocation.getCurrentPosition(p=>{
  fillROIGMS(p.coords.latitude,true);
  fillROIGMS(p.coords.longitude,false);
  updateROICoordPreview();
 },e=>alert('Não foi possível obter a localização: '+e.message),{enableHighAccuracy:true});
}
function parseCoordinateText(text){
 const cleaned=text.trim().replace(/,/g,'.').replace(/[º°]/g,'°').replace(/[’′]/g,"'").replace(/[”″]/g,'"');

 // Decimal em duas linhas ou separado por espaço/vírgula
 const decimalMatches=cleaned.match(/-?\d{1,3}(?:\.\d+)?/g);
 if(decimalMatches && decimalMatches.length===2 && !/[NSEWOL]/i.test(cleaned) && !cleaned.includes('°')){
  return {lat:Number(decimalMatches[0]),lon:Number(decimalMatches[1])};
 }

 // GMS com hemisférios
 const parts=[...cleaned.matchAll(/(\d{1,3})\s*°?\s*(\d{1,2})?\s*'?\s*(\d{1,2}(?:\.\d+)?)?\s*"?\s*([NSEO WL])/gi)];
 if(parts.length>=2){
  const toDec=m=>{
   let v=Number(m[1]||0)+Number(m[2]||0)/60+Number(m[3]||0)/3600;
   const h=(m[4]||'').toUpperCase().replace('W','O');
   if(h==='S'||h==='O')v=-v;
   return v;
  };
  return {lat:toDec(parts[0]),lon:toDec(parts[1])};
 }

 // GMS em blocos simples: 08 10 48 S / 051 44 24 O
 const compact=cleaned.replace(/[,\n;]/g,' ');
 const simple=compact.match(/(\d{1,2})\s+(\d{1,2})\s+(\d{1,2}(?:\.\d+)?)\s*([NS])\s+(\d{1,3})\s+(\d{1,2})\s+(\d{1,2}(?:\.\d+)?)\s*([EOWL])/i);
 if(simple){
  const lat=(Number(simple[1])+Number(simple[2])/60+Number(simple[3])/3600)*(simple[4].toUpperCase()==='S'?-1:1);
  const lonH=simple[8].toUpperCase().replace('W','O');
  const lon=(Number(simple[5])+Number(simple[6])/60+Number(simple[7])/3600)*((lonH==='O')?-1:1);
  return {lat,lon};
 }
 throw new Error('Formato não reconhecido.');
}
function pasteCoordinatesIntoROI(){
 const text=prompt('Cole as coordenadas em GMS ou decimal:','');
 if(!text)return;
 try{
  const c=parseCoordinateText(text);
  if(Math.abs(c.lat)>90||Math.abs(c.lon)>180)throw new Error('Valores fora do intervalo válido.');
  fillROIGMS(c.lat,true);
  fillROIGMS(c.lon,false);
  updateROICoordPreview();
 }catch(e){alert('Não foi possível interpretar as coordenadas: '+e.message)}
}
function roiCoordDecimal(){
 const lat=gmsToDecimal(
  document.getElementById('roiLatD').value,
  document.getElementById('roiLatM').value,
  document.getElementById('roiLatS').value,
  document.getElementById('roiLatH').value
 );
 const lon=gmsToDecimal(
  document.getElementById('roiLonD').value,
  document.getElementById('roiLonM').value,
  document.getElementById('roiLonS').value,
  document.getElementById('roiLonH').value
 );
 return {lat,lon};
}
function previewROICoordinatesOnMap(){
 const c=roiCoordDecimal();
 if(!Number.isFinite(c.lat)||!Number.isFinite(c.lon)){alert('Informe coordenadas válidas.');return}
 document.getElementById('newFireDialog').close();
 go('painel');
 setTimeout(()=>{
  document.querySelectorAll('.tempROIMarker').forEach(x=>x.remove());
  const overlay=document.getElementById('mapOverlay');
  const marker=document.createElement('div');
  marker.className='tempMapMarker tempROIMarker';
  marker.style.left='50%';
  marker.style.top='50%';
  marker.innerHTML=`<div class="bubble">📍</div><div class="tooltip" style="display:block;top:46px"><b>Pré-visualização</b><br>${roiCoordText()}</div>`;
  overlay.appendChild(marker);
  focusMapAt(c.lat,c.lon,14);
 },150);
}

function roiCoordText(){
 const latD=String(Number(document.getElementById('roiLatD').value||0)).padStart(2,'0');
 const latM=String(Number(document.getElementById('roiLatM').value||0)).padStart(2,'0');
 const latS=Number(document.getElementById('roiLatS').value||0).toFixed(2).replace('.',',').padStart(5,'0');
 const lonD=String(Number(document.getElementById('roiLonD').value||0)).padStart(3,'0');
 const lonM=String(Number(document.getElementById('roiLonM').value||0)).padStart(2,'0');
 const lonS=Number(document.getElementById('roiLonS').value||0).toFixed(2).replace('.',',').padStart(5,'0');
 return `${latD}° ${latM}' ${latS}" ${document.getElementById('roiLatH').value} · ${lonD}° ${lonM}' ${lonS}" ${document.getElementById('roiLonH').value}`;
}
function openNewFireDialog(){
 [
  'roiSector','roiSectorCoordinator','roiDivision','roiDivisionSupervisor','roiLocation',
  'roiLatD','roiLatM','roiLatS','roiLonD','roiLonM','roiLonS',
  'roiStartDate','roiStartTime','roiDetectionDate','roiDetectionTime',
  'roiAttackDate','roiAttackTime','roiAttackTeam','roiTransport','roiEquipment',
  'roiDefenseLine','roiControlTime','roiCauseDetail','roiEstimatedArea',
  'roiDifficulties','roiDamages','roiResponsible'
 ].forEach(id=>document.getElementById(id).value='');
 document.getElementById('roiInitialStatus').value='Ativo em monitoramento';
 updateROICoordPreview();
 document.getElementById('newFireDialog').showModal();
}
function saveNewFire(){
 const location=document.getElementById('roiLocation').value.trim();
 const responsible=document.getElementById('roiResponsible').value.trim();
 const startDate=document.getElementById('roiStartDate').value;
 const detectionDate=document.getElementById('roiDetectionDate').value;
 if(!location){alert('Informe o local do incêndio.');return}
 if(!startDate){alert('Informe a data de início do incêndio.');return}
 if(!detectionDate){alert('Informe a data de detecção do incêndio.');return}
 if(!responsible){alert('Informe o responsável pelo preenchimento.');return}

 const code=nextFireCode();
 const status=document.getElementById('roiInitialStatus').value;
 const area=Number(document.getElementById('roiEstimatedArea').value||0);
 const fire={
  id:'FIRE-'+Date.now(),
  date:new Date(detectionDate+'T12:00:00').toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'}),
  code,
  base:document.getElementById('roiDivision').value.trim()||document.getElementById('roiSector').value.trim()||'Não informada',
  local:location,
  coords:roiCoordText(),
  status,
  area,
  initial:{
   sector:document.getElementById('roiSector').value.trim(),
   sectorCoordinator:document.getElementById('roiSectorCoordinator').value.trim(),
   division:document.getElementById('roiDivision').value.trim(),
   divisionSupervisor:document.getElementById('roiDivisionSupervisor').value.trim(),
   location,
   startDate,
   startTime:document.getElementById('roiStartTime').value,
   detectionDate,
   detectionTime:document.getElementById('roiDetectionTime').value,
   detectionMethod:document.getElementById('roiDetectionMethod').value,
   attackDate:document.getElementById('roiAttackDate').value,
   attackTime:document.getElementById('roiAttackTime').value,
   attackTeam:document.getElementById('roiAttackTeam').value.trim(),
   transport:document.getElementById('roiTransport').value.trim(),
   equipment:document.getElementById('roiEquipment').value.trim(),
   combatMethod:document.getElementById('roiCombatMethod').value,
   defenseLine:Number(document.getElementById('roiDefenseLine').value||0),
   sameDayControl:document.getElementById('roiSameDayControl').value,
   controlTime:document.getElementById('roiControlTime').value,
   needsSupport:document.getElementById('roiNeedsSupport').value,
   watchForecast:document.getElementById('roiWatchForecast').value,
   possibleCause:document.getElementById('roiPossibleCause').value,
   causeDetail:document.getElementById('roiCauseDetail').value.trim(),
   vegetation:document.getElementById('roiVegetation').value,
   estimatedArea:area,
   difficulties:document.getElementById('roiDifficulties').value.trim(),
   damages:document.getElementById('roiDamages').value.trim(),
   responsible
  },
  updates:[{
   id:'UP-'+Date.now(),
   date:(detectionDate||startDate)+'T'+(document.getElementById('roiDetectionTime').value||'00:00'),
   status,
   area,
   responsible,
   evolution:'Registro inicial da ocorrência.',
   nextAction:'A definir conforme avaliação operacional.',
   createdAt:new Date().toISOString(),
   synced:false
  }]
 };
 offlineState.fires.push(fire); renderFireMapMarkers();
 enqueueOffline('NOVA_OCORRENCIA_INCENDIO',fire);
 renderFireTable();
 document.getElementById('newFireDialog').close();
 alert(`Ocorrência ${code} salva offline.`);
}
function fireBadgeClass(status){
 if(status==='Ativo em combate')return 'danger';
 if(status==='Controlado'||status==='Em vigilância')return 'warn';
 return '';
}
function renderFireTable(){
 const tbody=document.getElementById('fireTableBody');
 if(!tbody)return;
 tbody.innerHTML=offlineState.fires.length?offlineState.fires.map(f=>`
  <tr class="fireRow" onclick="openFireDetails('${f.id}')">
   <td>${f.date}</td>
   <td><b>${f.code}</b></td>
   <td>${f.base}</td>
   <td>${f.local}</td>
   <td>${f.coords.replace(' · ','<br>')}</td>
   <td><span class="badge ${fireBadgeClass(f.status)}">${f.status}</span></td>
   <td>${Number(f.area||0).toLocaleString('pt-BR')} ha</td>
   <td><button class="fireActionBtn" onclick="event.stopPropagation();openFireUpdate('${f.id}')">Atualizar</button></td>
  </tr>`).join(''):'<tr><td colspan="8" class="emptyState">Nenhuma ocorrência registrada.</td></tr>';
}
function fmtDate(v){
 if(!v)return 'Não informado';
 const d=new Date(v.includes('T')?v:v+'T12:00:00');
 return isNaN(d)?v:d.toLocaleString('pt-BR');
}
function detailItem(label,value){
 return `<p><b>${label}:</b><br>${value||'Não informado'}</p>`;
}
function openFireDetails(id){
 selectedFireId=id;
 const f=offlineState.fires.find(x=>x.id===id);if(!f)return;
 const i=f.initial||{};
 document.getElementById('fireDetailTitle').textContent=`${f.code} — ${f.local}`;
 document.getElementById('fireDetailSubtitle').textContent=`Status atual: ${f.status} · ${f.coords}`;
 document.getElementById('fireInitialDetails').innerHTML=`
  <div class="detailSection">INFORMAÇÕES INICIAIS DO ROI</div>
  <div class="detailList">
   ${detailItem('Setor',i.sector)}
   ${detailItem('Coordenador do setor',i.sectorCoordinator)}
   ${detailItem('Divisão',i.division)}
   ${detailItem('Supervisor da divisão',i.divisionSupervisor)}
   ${detailItem('Local do incêndio',i.location)}
   ${detailItem('Coordenadas',f.coords)}
   ${detailItem('Início do incêndio',`${i.startDate||''} ${i.startTime||''}`)}
   ${detailItem('Detecção',`${i.detectionDate||''} ${i.detectionTime||''}`)}
   ${detailItem('Forma de detecção',i.detectionMethod)}
   ${detailItem('Ataque ao incêndio',`${i.attackDate||''} ${i.attackTime||''}`)}
   ${detailItem('Equipe no ataque',i.attackTeam)}
   ${detailItem('Meios de deslocamento',i.transport)}
   ${detailItem('Equipamentos',i.equipment)}
   ${detailItem('Método de combate',i.combatMethod)}
   ${detailItem('Linha de defesa',`${i.defenseLine||0} m`)}
   ${detailItem('Controle no mesmo dia',i.sameDayControl)}
   ${detailItem('Hora de controle',i.controlTime)}
   ${detailItem('Necessidade de reforço',i.needsSupport)}
   ${detailItem('Previsão de vigilância',i.watchForecast)}
   ${detailItem('Possível causa',i.possibleCause)}
   ${detailItem('Especificação da causa',i.causeDetail)}
   ${detailItem('Vegetação atingida',i.vegetation)}
   ${detailItem('Área estimada inicial',`${i.estimatedArea||0} ha`)}
   ${detailItem('Dificuldades',i.difficulties)}
   ${detailItem('Danos observados',i.damages)}
   ${detailItem('Responsável pelo preenchimento',i.responsible)}
  </div>`;
 renderFireDetailHistory(f);
 document.getElementById('fireDetailDialog').showModal();
}
function renderFireDetailHistory(f){
 const list=document.getElementById('fireDetailHistory');
 if(!f.updates?.length){list.innerHTML='<p>Nenhuma atualização registrada.</p>';return}
 list.innerHTML=f.updates.slice().reverse().map(u=>`
  <div class="fireHistoryItem">
   <b>${u.status}</b> · ${Number(u.area||0).toLocaleString('pt-BR')} ha
   <br><small>${fmtDate(u.date)} · ${u.responsible||'Responsável não informado'}</small>
   <p><b>Evolução:</b> ${u.evolution||'Sem descrição.'}</p>
   <p><b>Próxima ação:</b> ${u.nextAction||'Não informada.'}</p>
  </div>`).join('');
}
function openSelectedFireUpdate(){
 document.getElementById('fireDetailDialog').close();
 openFireUpdate(selectedFireId);
}
function openFireUpdate(id){
 selectedFireId=id;
 const f=offlineState.fires.find(x=>x.id===id);if(!f)return;
 document.getElementById('fireUpdateTitle').textContent=`Atualizar ${f.code}`;
 document.getElementById('fireUpdateSubtitle').textContent=`${f.local} · ${f.coords}`;
 document.getElementById('fireStatusInput').value=f.status;
 const now=new Date(); now.setMinutes(now.getMinutes()-now.getTimezoneOffset());
 document.getElementById('fireUpdateDateInput').value=now.toISOString().slice(0,16);
 document.getElementById('fireAreaInput').value=f.area||'';
 document.getElementById('fireResponsibleInput').value='';
 document.getElementById('fireEvolutionInput').value='';
 document.getElementById('fireNextActionInput').value='';
 renderFireHistory(f);
 document.getElementById('fireUpdateDialog').showModal();
}
function renderFireHistory(f){
 const list=document.getElementById('fireHistoryList');
 if(!f.updates?.length){list.innerHTML='<p>Nenhuma atualização registrada.</p>';return}
 list.innerHTML=f.updates.slice().reverse().map(u=>`
  <div class="fireHistoryItem">
   <b>${u.status}</b> · ${Number(u.area||0).toLocaleString('pt-BR')} ha
   <br><small>${fmtDate(u.date)} · ${u.responsible||'Responsável não informado'}</small>
   <p><b>Evolução:</b> ${u.evolution||'Sem descrição.'}</p>
   <p><b>Próxima ação:</b> ${u.nextAction||'Não informada.'}</p>
  </div>`).join('');
}
function saveFireUpdate(){
 const f=offlineState.fires.find(x=>x.id===selectedFireId);if(!f)return;
 const status=document.getElementById('fireStatusInput').value;
 const date=document.getElementById('fireUpdateDateInput').value;
 const area=Number(document.getElementById('fireAreaInput').value||0);
 const responsible=document.getElementById('fireResponsibleInput').value.trim();
 const evolution=document.getElementById('fireEvolutionInput').value.trim();
 const nextAction=document.getElementById('fireNextActionInput').value.trim();

 if(!date){alert('Informe a data e hora da mudança de status.');return}
 if(!evolution){alert('Descreva a evolução do combate.');return}
 if(!responsible){alert('Informe o responsável pela atualização.');return}

 const update={
  id:'UP-'+Date.now(),
  date,
  status,
  area,
  responsible,
  evolution,
  nextAction,
  createdAt:new Date().toISOString(),
  synced:false
 };
 f.status=status;
 f.area=area;
 if(!f.updates)f.updates=[];
 f.updates.push(update);
 enqueueOffline('ATUALIZACAO_INCENDIO',{fireId:f.id,fireCode:f.code,...update});
 renderFireTable();
 renderFireHistory(f);
 alert(`Atualização de ${f.code} salva offline em ${new Date(date).toLocaleString('pt-BR')}.`);
}


const POINT_TYPES={
 PC:{name:'Posto de Comando',symbol:'PC',color:'#173d2a'},
 B:{name:'Base',symbol:'B',color:'#2563eb'},
 H:{name:'Heliponto',symbol:'H',color:'#7c3aed'},
 A:{name:'Ponto de água',symbol:'A',color:'#0f766e'},
 Q:{name:'Queima controlada',symbol:'Q',color:'#d97706'},
 D:{name:'Linha de defesa',symbol:'D',color:'#475467'},
 C:{name:'Contrafogo',symbol:'C',color:'#b45309'},
 F:{name:'Incêndio',symbol:'🔥',color:'#b42318'}
};
let selectedPointType=null;

function nextPointNumber(type){
 const current=Number(offlineState.pointCounters[type]||0);
 return current+1;
}
function pointCode(type,number){
 return type==='F' ? `F${number}` : `${type}${number}`;
}
function openPointDialog(){
 selectedPointType=null;
 document.querySelectorAll('.pointType').forEach(x=>x.classList.remove('selected'));
 document.getElementById('pointCodePreview').textContent='Selecione o tipo';
 document.getElementById('pointCommExample').textContent='Selecione um tipo de ponto.';
 document.getElementById('pointName').value='';
 document.getElementById('pointBase').value='';
 document.getElementById('pointNotes').value='';
 updatePointCoordPreview();
 document.getElementById('pointDialog').showModal();
}
function selectPointType(type){
 selectedPointType=type;
 document.querySelectorAll('.pointType').forEach(x=>x.classList.toggle('selected',x.dataset.type===type));
 const number=nextPointNumber(type);
 const code=pointCode(type,number);
 const info=POINT_TYPES[type];
 document.getElementById('pointCodePreview').textContent=type==='F' ? `🔥 ${code}` : code;
 document.getElementById('pointCommExample').innerHTML=`“Deslocar equipe para <b>${code}</b> — ${info.name}.”`;
}
function pointCoordText(){
 const latD=String(Number(document.getElementById('pLatD').value||0)).padStart(2,'0');
 const latM=String(Number(document.getElementById('pLatM').value||0)).padStart(2,'0');
 const latS=Number(document.getElementById('pLatS').value||0).toFixed(2).replace('.',',').padStart(5,'0');
 const lonD=String(Number(document.getElementById('pLonD').value||0)).padStart(3,'0');
 const lonM=String(Number(document.getElementById('pLonM').value||0)).padStart(2,'0');
 const lonS=Number(document.getElementById('pLonS').value||0).toFixed(2).replace('.',',').padStart(5,'0');
 return `${latD}° ${latM}' ${latS}" ${document.getElementById('pLatH').value} · ${lonD}° ${lonM}' ${lonS}" ${document.getElementById('pLonH').value}`;
}
function updatePointCoordPreview(){
 const el=document.getElementById('pointCoordPreview');
 if(el) el.textContent=pointCoordText();
}
function gmsToDecimal(d,m,s,h){
 let value=Number(d)+(Number(m)/60)+(Number(s)/3600);
 if(h==='S'||h==='O')value=-value;
 return value;
}
function useCurrentLocationForPoint(){
 if(!navigator.geolocation){alert('Geolocalização indisponível.');return}
 navigator.geolocation.getCurrentPosition(p=>{
  fillGMSFields(p.coords.latitude,true);
  fillGMSFields(p.coords.longitude,false);
  updatePointCoordPreview();
 },e=>alert('Não foi possível obter a localização: '+e.message),{enableHighAccuracy:true});
}
function fillGMSFields(value,isLat){
 const hemi=isLat?(value<0?'S':'N'):(value<0?'O':'L');
 value=Math.abs(value);
 const d=Math.floor(value),m0=(value-d)*60,m=Math.floor(m0),s=(m0-m)*60;
 document.getElementById(isLat?'pLatD':'pLonD').value=d;
 document.getElementById(isLat?'pLatM':'pLonM').value=m;
 document.getElementById(isLat?'pLatS':'pLonS').value=s.toFixed(2);
 document.getElementById(isLat?'pLatH':'pLonH').value=hemi;
}
function saveOperationalPoint(){
 if(!selectedPointType){alert('Selecione o tipo de ponto.');return}
 const name=document.getElementById('pointName').value.trim();
 if(!name){alert('Informe o nome do local.');return}
 const number=nextPointNumber(selectedPointType);
 const code=pointCode(selectedPointType,number);
 const lat=gmsToDecimal(pLatD.value,pLatM.value,pLatS.value,pLatH.value);
 const lon=gmsToDecimal(pLonD.value,pLonM.value,pLonS.value,pLonH.value);
 const point={
  id:'PT-'+Date.now(),
  type:selectedPointType,
  code,
  number,
  name,
  base:document.getElementById('pointBase').value.trim(),
  coords:pointCoordText(),
  lat,lon,
  notes:document.getElementById('pointNotes').value.trim(),
  createdAt:new Date().toISOString(),
  synced:false
 };
 offlineState.pointCounters[selectedPointType]=number;
 offlineState.points.push(point); renderOperationalPoints();
 enqueueOffline('PONTOS_OPERACIONAIS',point);
 renderOperationalPoints();
 document.getElementById('pointDialog').close();
 alert(`Ponto ${code} — ${name} salvo offline.`);
}
function pointPosition(point,index){
 // Posicionamento demonstrativo coerente e estável sobre a área do mapa.
 // Quando o mapa migrar para API cartográfica completa, usará diretamente lat/lon.
 const x=15+((Math.abs(point.lon*97)+index*13)%70);
 const y=15+((Math.abs(point.lat*83)+index*11)%65);
 return {x,y};
}
function renderOperationalPoints(){
 document.querySelectorAll('.savedUserPoint').forEach(x=>x.remove());
 const overlay=document.getElementById('mapOverlay');
 if(!overlay)return;
 offlineState.points.forEach((p,i)=>{
  const pos=pointPosition(p,i),info=POINT_TYPES[p.type];
  const el=document.createElement('div');
  el.className='userPointLabel layer-userpoint savedUserPoint';
  el.style.left=pos.x+'%'; el.style.top=pos.y+'%';
  el.innerHTML=`<div class="bubble" style="background:${info.color}" onclick="openSavedPoint('${p.id}')">${p.type==='F'?'🔥'+p.number:p.code}<div class="tooltip"><b>${p.code} — ${p.name}</b><br>${p.coords}</div></div>`;
  overlay.appendChild(el);
 });
}
function openSavedPoint(id){
 const p=offlineState.points.find(x=>x.id===id); if(!p)return;
 const info=POINT_TYPES[p.type];
 document.getElementById('itemTitle').textContent=`${p.code} — ${p.name}`;
 document.getElementById('itemBody').innerHTML=`
  <p><span class="badge">${info.name}</span></p>
  <div class="detailGrid">
   <p><b>Código operacional:</b><br>${p.code}</p>
   <p><b>Coordenadas:</b><br>${p.coords}</p>
   <p><b>Base/setor:</b><br>${p.base||'Não informado'}</p>
   <p><b>Cadastro:</b><br>${new Date(p.createdAt).toLocaleString()}</p>
  </div>
  <p><b>Informações operacionais:</b><br>${p.notes||'Sem observações adicionais.'}</p>`;
 document.getElementById('itemDetail').showModal();
}



// === SGOP v0.8.0-alpha6: mapas offline e camadas operacionais ===
let operationalMap=null;
let activeBaseLayer=null;
let userLocationLayer=null;
const operationalLayerGroups={};
const BASE_MAPS={
 satellite:{url:'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',options:{maxZoom:19,attribution:'Imagens © Esri e colaboradores'}},
 street:{url:'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',options:{maxZoom:19,attribution:'© OpenStreetMap contributors'}},
 topographic:{url:'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',options:{maxZoom:17,attribution:'© OpenTopoMap, © OpenStreetMap contributors'}}
};
function initOperationalMap(){
 const canvas=document.getElementById('mapCanvas');
 if(!canvas||typeof L==='undefined'){
  const notice=document.getElementById('mapConnectionNotice');
  if(notice){notice.hidden=false;notice.textContent='O motor do mapa não foi carregado. Verifique a conexão e recarregue a página.';}
  return;
 }
 operationalMap=L.map(canvas,{zoomControl:true,preferCanvas:true}).setView([-8.70,-53.70],7);
 ['base','fire','burn','hel','water','trail','userpoint','imported'].forEach(name=>operationalLayerGroups[name]=L.layerGroup().addTo(operationalMap));
 activeBaseLayer=null;
 operationalMap.on('tileerror',()=>{const n=document.getElementById('mapConnectionNotice');if(n)n.hidden=false;});
 operationalMap.on('tileload',()=>{const n=document.getElementById('mapConnectionNotice');if(n)n.hidden=true;});
 setTimeout(()=>operationalMap.invalidateSize({pan:false}),150);
 // O mapa pode abrir dentro de uma aba oculta ou mudar de tamanho com os painéis.
 // O observador força o Leaflet a recalcular toda a grade de tiles no celular.
 if(typeof ResizeObserver!=='undefined'){
  const ro=new ResizeObserver(()=>{if(operationalMap)setTimeout(()=>operationalMap.invalidateSize({pan:false}),40)});
  ro.observe(canvas);
 }
 requestAnimationFrame(()=>requestAnimationFrame(()=>operationalMap&&operationalMap.invalidateSize({pan:false})));
}
function changeBaseMap(){
 // Alpha6: fundos cartográficos online foram retirados.
 // O mapa utiliza apenas arquivos armazenados no aparelho.
 if(operationalMap)requestAnimationFrame(()=>operationalMap.invalidateSize({pan:false}));
}
function reloadMap(){if(!operationalMap){initOperationalMap();return;}operationalMap.invalidateSize();}
function toggleLayer(name,on){
 const group=operationalLayerGroups[name];
 if(!operationalMap||!group)return;
 if(on)group.addTo(operationalMap);else operationalMap.removeLayer(group);
}
function markerIcon(label,color='#173d2a'){
 return L.divIcon({className:'sgopMapMarker',html:`<span style="background:${color}">${label}</span>`,iconSize:[38,38],iconAnchor:[19,19],popupAnchor:[0,-18]});
}
function parseRecordCoordinate(record){
 if(Number.isFinite(Number(record?.lat))&&Number.isFinite(Number(record?.lon)))return {lat:Number(record.lat),lon:Number(record.lon)};
 try{return parseCoordinateText(record?.coords||'')}catch(_){return null}
}
function escapeMapText(value){return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function addRecordMarker(groupName,record,label,color,title,openFn){
 const c=parseRecordCoordinate(record);if(!c||!operationalMap)return null;
 const marker=L.marker([c.lat,c.lon],{icon:markerIcon(label,color)});
 marker.bindTooltip(escapeMapText(title),{direction:'top'});
 marker.bindPopup(`<b>${escapeMapText(title)}</b><br>${escapeMapText(record.coords||`${c.lat.toFixed(6)}, ${c.lon.toFixed(6)}`)}${openFn?`<br><button class="mapPopupButton" onclick="${openFn}('${record.id}')">Abrir ficha</button>`:''}`);
 marker.addTo(operationalLayerGroups[groupName]);
 return marker;
}
function renderOperationalPoints(){
 const group=operationalLayerGroups.userpoint;if(!group)return;group.clearLayers();
 (offlineState.points||[]).forEach(p=>{const info=POINT_TYPES[p.type]||{color:'#173d2a'};addRecordMarker('userpoint',p,p.type==='F'?'🔥':p.code,info.color,`${p.code} — ${p.name}`,'openSavedPoint');});
 renderFireMapMarkers();renderBurnMapMarkers();renderSavedTrailsOnMap();
}
function renderFireMapMarkers(){
 const group=operationalLayerGroups.fire;if(!group)return;group.clearLayers();
 (offlineState.fires||[]).forEach(f=>addRecordMarker('fire',f,'🔥','#b42318',`${f.code} — ${f.local||'Incêndio'}`,'openFireDetail'));
}
function renderBurnMapMarkers(){
 const group=operationalLayerGroups.burn;if(!group)return;group.clearLayers();
 (offlineState.burns||[]).forEach(b=>addRecordMarker('burn',b,'Q','#b54708',`${b.code} — ${b.location||'Queima'}`,'openBurnDetail'));
}
function renderSavedTrailsOnMap(){
 const group=operationalLayerGroups.trail;if(!group)return;group.clearLayers();
 (offlineState.trails||[]).forEach(t=>{const latlngs=(t.points||[]).map(p=>[p.lat,p.lon]).filter(p=>Number.isFinite(p[0])&&Number.isFinite(p[1]));if(latlngs.length>1)L.polyline(latlngs,{weight:4}).bindPopup(`<b>${escapeMapText(t.name||'Trilha')}</b><br>${latlngs.length} pontos`).addTo(group);});
 if(activeTrail?.points?.length>1)L.polyline(activeTrail.points.map(p=>[p.lat,p.lon]),{weight:5,dashArray:'8 6'}).addTo(group);
}

function renderImportedLayers(){
 const group=operationalLayerGroups.imported;if(!group)return;group.clearLayers();
 (offlineState.layers||[]).filter(layer=>layer.visible!==false).forEach(layer=>{
  try{
   const geo=L.geoJSON(layer.featureCollection,{
    style:()=>({weight:3,fillOpacity:.18}),
    pointToLayer:(feature,latlng)=>L.circleMarker(latlng,{radius:7,weight:2,fillOpacity:.8}),
    onEachFeature:(feature,leafletLayer)=>{const name=feature.properties?.name||feature.properties?.Name||layer.name;leafletLayer.bindPopup(`<b>${escapeMapText(name)}</b><br>${escapeMapText(layer.category||layer.format||'Camada importada')}`);}
   });
   geo.addTo(group);
  }catch(error){console.warn('Camada não renderizada:',layer.name,error);}
 });
}

function fitOperationalData(){
 if(!operationalMap)return;
 const layers=[];Object.values(operationalLayerGroups).forEach(g=>g.eachLayer(l=>{if(typeof l.getLatLng==='function'||typeof l.getBounds==='function')layers.push(l)}));
 if(userLocationLayer)layers.push(userLocationLayer);
 if(!layers.length){alert('Ainda não existem dados georreferenciados para enquadrar.');return;}
 const fg=L.featureGroup(layers);const bounds=fg.getBounds();if(bounds.isValid())operationalMap.fitBounds(bounds.pad(.15),{maxZoom:17});
}
let locationWatchId=null;
let locationTimeoutId=null;
let bestLocationFix=null;
let firstLocationDisplayed=false;
const TARGET_GPS_ACCURACY_METERS=5;

function gpsQualityLabel(accuracy){
 const a=Number(accuracy);
 if(a<=5)return 'Excelente';
 if(a<=15)return 'Boa';
 if(a<=30)return 'Aceitável';
 if(a<=100)return 'Baixa';
 return 'Muito baixa';
}
function clearLocationAcquisition(){
 if(locationWatchId!==null&&navigator.geolocation){navigator.geolocation.clearWatch(locationWatchId);locationWatchId=null;}
 if(locationTimeoutId!==null){clearTimeout(locationTimeoutId);locationTimeoutId=null;}
}
function drawUserLocation(fix,finalFix=false){
 if(!operationalMap||!fix)return;
 const {lat,lon,accuracy}=fix;
 if(userLocationLayer)operationalMap.removeLayer(userLocationLayer);
 userLocationLayer=L.featureGroup([
  L.circle([lat,lon],{radius:Math.max(accuracy,2),weight:2,color:'#2563eb',fillOpacity:.10}),
  L.marker([lat,lon],{icon:markerIcon('EU','#2563eb')}).bindPopup(`<b>Minha localização</b><br>Precisão aproximada: ${accuracy.toFixed(1)} m<br>Qualidade: ${gpsQualityLabel(accuracy)}`)
 ]).addTo(operationalMap);
 operationalMap.invalidateSize({pan:false});
 if(!firstLocationDisplayed||finalFix){operationalMap.setView([lat,lon],accuracy<=30?18:accuracy<=100?16:14);firstLocationDisplayed=true;}
}
function updateGpsDisplay(fix,prefix='Localização obtida'){
 const status=document.getElementById('mapGpsStatus');
 if(status)status.textContent=`${prefix}: precisão aproximada ${fix.accuracy.toFixed(1)} m · ${gpsQualityLabel(fix.accuracy)}`;
 const btn=document.getElementById('locateButton');
 if(btn){btn.disabled=false;btn.textContent=locationWatchId!==null?'■ Parar GPS':'⌖ Minha localização';}
}
function acceptLocationFix(fix){
 if(!fix)return;
 offlineState.lastLocation={lat:fix.lat,lon:fix.lon,accuracy:fix.accuracy,at:new Date().toISOString()};persistOffline();
 drawUserLocation(fix,fix.accuracy<=TARGET_GPS_ACCURACY_METERS);
 updateGpsDisplay(fix,fix.accuracy<=5?'GPS estabilizado':'GPS ativo');
}
function stopLocationTracking(){
 clearLocationAcquisition();
 const btn=document.getElementById('locateButton');if(btn){btn.disabled=false;btn.textContent='⌖ Minha localização';}
 const status=document.getElementById('mapGpsStatus');
 if(status&&bestLocationFix)status.textContent=`Última precisão aproximada: ${bestLocationFix.accuracy.toFixed(1)} m · ${gpsQualityLabel(bestLocationFix.accuracy)}`;
}
function locateMe(){
 if(!navigator.geolocation){alert('GPS não disponível neste aparelho.');return;}
 if(locationWatchId!==null){stopLocationTracking();return;}
 clearLocationAcquisition();bestLocationFix=null;firstLocationDisplayed=false;
 const btn=document.getElementById('locateButton');const status=document.getElementById('mapGpsStatus');
 if(btn){btn.disabled=true;btn.textContent='Localizando...';}
 if(status)status.textContent='Obtendo a primeira posição…';
 const success=p=>{
  const fix={lat:p.coords.latitude,lon:p.coords.longitude,accuracy:Number(p.coords.accuracy),at:p.timestamp};
  if(!Number.isFinite(fix.lat)||!Number.isFinite(fix.lon)||!Number.isFinite(fix.accuracy))return;
  if(!bestLocationFix||fix.accuracy<bestLocationFix.accuracy){bestLocationFix=fix;acceptLocationFix(fix);}
  else if(!firstLocationDisplayed){acceptLocationFix(fix);}
  if(bestLocationFix?.accuracy<=TARGET_GPS_ACCURACY_METERS){
   updateGpsDisplay(bestLocationFix,'GPS estabilizado');
  }
 };
 const failure=e=>{
  stopLocationTracking();
  const msg=e.code===1?'Permissão de localização negada. Autorize a localização precisa para este site.':e.code===2?'O sinal GPS está indisponível. Vá para uma área aberta e tente novamente.':'O GPS demorou para responder. Tente novamente.';
  const status=document.getElementById('mapGpsStatus');if(status)status.textContent='GPS não localizado';alert(msg);
 };
 // Primeira leitura rápida, inclusive usando uma posição recente do aparelho.
 navigator.geolocation.getCurrentPosition(success,()=>{}, {enableHighAccuracy:false,timeout:5000,maximumAge:60000});
 // Em seguida, refina continuamente com o receptor de alta precisão.
 locationWatchId=navigator.geolocation.watchPosition(success,failure,{enableHighAccuracy:true,timeout:30000,maximumAge:0});
 if(btn){btn.disabled=false;btn.textContent='■ Parar GPS';}
 locationTimeoutId=setTimeout(()=>{
  if(locationWatchId!==null&&bestLocationFix)updateGpsDisplay(bestLocationFix,'GPS ativo');
 },45000);
}

function focusMapAt(){/* Módulo cartográfico temporariamente separado do SGOP. */}

const oldEndpointInput=document.getElementById('syncEndpoint');
if(oldEndpointInput) oldEndpointInput.value=offlineState.endpoint||'';
function updateDashboard(){
 const set=(id,v)=>{const e=document.getElementById(id);if(e)e.textContent=v};
 set('kpiOperation',offlineState.activeOperation?1:0);
 set('kpiActiveFires',offlineState.fires.filter(f=>String(f.status).toLowerCase().includes('ativo')).length);
 set('kpiBurns',offlineState.burns.filter(b=>!['Executada','Cancelada'].includes(b.status)).length);
 set('kpiPersonnel',offlineState.divisions.reduce((n,d)=>n+Number(d.resources?.personnel||0),0));
 set('kpiResources',offlineState.divisions.length);
 set('kpiPending',offlineState.queue.length);
 const p=document.getElementById('priorityFires');if(p){const rows=offlineState.fires.filter(f=>String(f.status).toLowerCase().includes('ativo'));p.innerHTML=rows.length?rows.slice(0,5).map(f=>`<div class="item"><b>${f.code} — ${f.local}</b><br><small>${f.status} · ${f.coords||'Sem coordenadas'}</small></div>`).join(''):'<p class="emptyState">Nenhuma ocorrência registrada.</p>';}
}
function toggleMapPanel(panelId,button){
 const panel=document.getElementById(panelId);if(!panel)return;
 const collapsed=panel.classList.toggle('collapsed');
 if(button){button.textContent=collapsed?'＋':'−';button.setAttribute('aria-label',collapsed?'Expandir painel':'Recolher painel');}
 try{localStorage.setItem('sgop_map_panel_'+panelId,collapsed?'collapsed':'expanded')}catch(_){ }
 if(operationalMap)setTimeout(()=>operationalMap.invalidateSize({pan:false}),220);
}
function restoreMapPanels(){
 ['layerPanel','trailPanel'].forEach(id=>{
  const panel=document.getElementById(id);if(!panel)return;
  const shouldCollapse=localStorage.getItem('sgop_map_panel_'+id)==='collapsed'||(window.innerWidth<=600&&id==='trailPanel');
  if(shouldCollapse){panel.classList.add('collapsed');const b=panel.querySelector('.panelCollapseButton');if(b)b.textContent='＋';}
 });
}
window.addEventListener('resize',()=>{if(operationalMap)setTimeout(()=>operationalMap.invalidateSize({pan:false}),100)});

renderOfflineData(); renderLayerManager(); renderFireTable(); renderBurnCards(); renderDivisionCards(); renderLogisticsTable(); updateNet(); renderAdmin(); updateDashboard();
const lastSync=localStorage.getItem('sgop_last_sync');if(lastSync&&document.getElementById('lastSyncText'))document.getElementById('lastSyncText').textContent=lastSync;
restoreSession();renderDailyActivities();renderPAIDocuments();populateWeatherDivisionSelect();renderWeatherPanel();


let deferredInstallPrompt=null;
let waitingServiceWorker=null;

window.addEventListener('beforeinstallprompt',event=>{
 event.preventDefault();
 deferredInstallPrompt=event;
 const button=document.getElementById('installAppButton');
 if(button)button.style.display='inline-block';
});

window.addEventListener('appinstalled',()=>{
 deferredInstallPrompt=null;
 const button=document.getElementById('installAppButton');
 if(button)button.style.display='none';
});

async function installSGOP(){
 if(!deferredInstallPrompt){
  alert('No celular, abra o menu do navegador e escolha “Instalar aplicativo” ou “Adicionar à tela inicial”. A instalação exige que o SGOP esteja publicado em endereço HTTPS.');
  return;
 }
 deferredInstallPrompt.prompt();
 await deferredInstallPrompt.userChoice;
 deferredInstallPrompt=null;
}

function applySGOPUpdate(){
 if(waitingServiceWorker)waitingServiceWorker.postMessage({type:'SKIP_WAITING'});
}

if('serviceWorker' in navigator){
 window.addEventListener('load',async()=>{
  try{
   const registration=await navigator.serviceWorker.register('./service-worker.js');
   if(registration.waiting){
    waitingServiceWorker=registration.waiting;
    document.getElementById('pwaUpdateBanner')?.classList.add('show');
   }
   registration.addEventListener('updatefound',()=>{
    const worker=registration.installing;
    worker.addEventListener('statechange',()=>{
     if(worker.state==='installed'&&navigator.serviceWorker.controller){
      waitingServiceWorker=worker;
      document.getElementById('pwaUpdateBanner')?.classList.add('show');
     }
    });
   });
   navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload());
  }catch(error){
   console.warn('Service Worker não registrado:',error);
  }
 });
}


// === Biblioteca de mapas offline — SGOP alpha6 ===
const OFFLINE_MAP_LIMIT=20;
const OFFLINE_MAP_DB='sgop-offline-maps-v1';
const OFFLINE_MAP_STORE='maps';
let activeOfflineMapId=null;
let activeOfflineImageLayer=null;
let activeOfflineObjectUrl=null;

function openOfflineMapDB(){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open(OFFLINE_MAP_DB,1);
  req.onupgradeneeded=()=>{const db=req.result;if(!db.objectStoreNames.contains(OFFLINE_MAP_STORE))db.createObjectStore(OFFLINE_MAP_STORE,{keyPath:'id'});};
  req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
 });
}
async function getOfflineMaps(){
 const db=await openOfflineMapDB();
 return new Promise((resolve,reject)=>{const tx=db.transaction(OFFLINE_MAP_STORE,'readonly');const req=tx.objectStore(OFFLINE_MAP_STORE).getAll();req.onsuccess=()=>resolve((req.result||[]).sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt)));req.onerror=()=>reject(req.error);});
}
async function putOfflineMap(record){
 const db=await openOfflineMapDB();
 return new Promise((resolve,reject)=>{const tx=db.transaction(OFFLINE_MAP_STORE,'readwrite');tx.objectStore(OFFLINE_MAP_STORE).put(record);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});
}
async function deleteOfflineMapRecord(id){
 const db=await openOfflineMapDB();
 return new Promise((resolve,reject)=>{const tx=db.transaction(OFFLINE_MAP_STORE,'readwrite');tx.objectStore(OFFLINE_MAP_STORE).delete(id);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});
}
function formatFileSize(bytes){const n=Number(bytes)||0;if(n<1024)return `${n} B`;if(n<1048576)return `${(n/1024).toFixed(1)} KB`;return `${(n/1048576).toFixed(1)} MB`;}
function mapKind(file){const name=(file.name||'').toLowerCase();if(file.type==='application/pdf'||name.endsWith('.pdf'))return 'GeoPDF/PDF';if(/\.(png|jpg|jpeg|webp)$/i.test(name)||String(file.type).startsWith('image/'))return 'Imagem';if(/\.(tif|tiff)$/i.test(name))return 'GeoTIFF';return 'Arquivo';}
async function importOfflineMaps(event){
 const input=event.target;const files=[...(input.files||[])];input.value='';if(!files.length)return;
 try{
  const existing=await getOfflineMaps();
  if(existing.length+files.length>OFFLINE_MAP_LIMIT){alert(`O SGOP permite até ${OFFLINE_MAP_LIMIT} mapas neste aparelho. Existem ${existing.length} e você selecionou ${files.length}.`);return;}
  for(const file of files){
   const kind=mapKind(file);
   if(!['GeoPDF/PDF','Imagem','GeoTIFF'].includes(kind)){alert(`Formato não aceito: ${file.name}`);continue;}
   let bounds=null;let geoMetadata=null;
   if(kind==='GeoPDF/PDF'&&window.SGOPGeoPDF){
    try{geoMetadata=await window.SGOPGeoPDF.analyze(file);bounds=geoMetadata.bounds||null;}catch(error){console.warn('Falha na análise automática do GeoPDF:',error);}
   }
   const rec={id:'map-'+Date.now()+'-'+Math.random().toString(36).slice(2,8),name:file.name,kind,mime:file.type||'application/octet-stream',size:file.size,blob:file,createdAt:new Date().toISOString(),bounds,geoMetadata};
   await putOfflineMap(rec);
  }
  await refreshOfflineMapLibrary();openOfflineMapLibrary();
 }catch(error){console.error(error);alert('Não foi possível armazenar o mapa. Verifique o espaço disponível no aparelho.');}
}
async function refreshOfflineMapLibrary(){
 const maps=await getOfflineMaps();
 const count=document.getElementById('offlineMapCount');if(count)count.textContent=maps.length;
 const list=document.getElementById('offlineMapLibraryList');if(!list)return;
 if(!maps.length){list.innerHTML='<p class="emptyState">Nenhum mapa armazenado. Importe um GeoPDF/PDF ou uma imagem operacional.</p>';return;}
 list.innerHTML=maps.map(m=>{const meta=m.geoMetadata;const status=m.bounds?'Georreferenciamento automático identificado':(meta?.geospatial?'GeoPDF detectado, mas sem extensão legível':'PDF sem georreferenciamento reconhecido');const crs=meta?.crs?.name?` · ${escapeMapText(meta.crs.name)}${meta.crs.hemisphere?` (${meta.crs.hemisphere==='S'?'Sul':'Norte'})`:''}`:'';return `<div class="offlineMapItem"><div><span class="offlineMapType">${escapeMapText(m.kind)}</span><h3>${escapeMapText(m.name)}</h3><small>${formatFileSize(m.size)} · importado em ${new Date(m.createdAt).toLocaleString()}</small><small>${status}${crs}</small></div><div class="offlineMapItemActions"><button class="primary" onclick="openStoredOfflineMap('${m.id}')">Abrir</button>${!m.bounds&&['Imagem','GeoPDF/PDF'].includes(m.kind)?`<button onclick="configureOfflineMapBounds('${m.id}')">Ajuste manual</button>`:''}<button class="dangerBtn" onclick="removeStoredOfflineMap('${m.id}')">Excluir</button></div></div>`;}).join('');
}
async function openOfflineMapLibrary(){await refreshOfflineMapLibrary();document.getElementById('offlineMapLibraryDialog')?.showModal();}
function revokeOfflineObjectUrl(){if(activeOfflineObjectUrl){URL.revokeObjectURL(activeOfflineObjectUrl);activeOfflineObjectUrl=null;}}
function closeOfflineMap(){
 revokeOfflineObjectUrl();activeOfflineMapId=null;
 if(activeOfflineImageLayer&&operationalMap){operationalMap.removeLayer(activeOfflineImageLayer);activeOfflineImageLayer=null;}
 const pdf=document.getElementById('pdfOfflineViewer');if(pdf){pdf.hidden=true;pdf.innerHTML='';}
 const canvas=document.getElementById('mapCanvas');if(canvas)canvas.hidden=false;
 const name=document.getElementById('activeOfflineMapName');if(name)name.textContent='Nenhum mapa aberto';
 if(operationalMap)operationalMap.invalidateSize();
}
async function openStoredOfflineMap(id){
 const maps=await getOfflineMaps();const m=maps.find(x=>x.id===id);if(!m)return;
 closeOfflineMap();activeOfflineMapId=id;activeOfflineObjectUrl=URL.createObjectURL(m.blob);
 const name=document.getElementById('activeOfflineMapName');if(name)name.textContent=m.name;
 document.getElementById('offlineMapLibraryDialog')?.close();go('painel');
 if(m.kind==='Imagem'&&m.bounds&&operationalMap){
  const canvas=document.getElementById('mapCanvas');if(canvas)canvas.hidden=false;
  activeOfflineImageLayer=L.imageOverlay(activeOfflineObjectUrl,m.bounds,{opacity:1,interactive:false}).addTo(operationalMap);
  operationalMap.fitBounds(m.bounds);setTimeout(()=>operationalMap.invalidateSize(),120);
 }else if(m.kind==='GeoPDF/PDF'){
  await openPdfMapWithEngine(m);
 }else{
  const pdf=document.getElementById('pdfOfflineViewer');const canvas=document.getElementById('mapCanvas');
  if(canvas)canvas.hidden=true;
  if(pdf){pdf.hidden=false;pdf.innerHTML='<div class="pdfEngineError">Formato ainda não renderizável nesta versão.</div>';}
 }
}

let activePdfDocument=null;
let activePdfPage=1;
let activePdfScale=1.25;
async function ensurePdfEngine(){
 if(window.pdfjsLib){window.pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js';return window.pdfjsLib;}
 throw new Error('Motor PDF.js não foi carregado. Abra o SGOP uma vez com internet para armazenar o motor no aparelho.');
}
async function loadPdfDocument(blob){
 const lib=await ensurePdfEngine();
 const bytes=new Uint8Array(await blob.arrayBuffer());
 return lib.getDocument({data:bytes}).promise;
}
async function renderPdfPageToCanvas(pageNumber,scale=activePdfScale){
 if(!activePdfDocument)return;
 const page=await activePdfDocument.getPage(pageNumber);
 const viewport=page.getViewport({scale});
 const canvas=document.getElementById('sgopPdfCanvas');
 if(!canvas)return;
 const ctx=canvas.getContext('2d',{alpha:false});
 canvas.width=Math.floor(viewport.width);canvas.height=Math.floor(viewport.height);
 await page.render({canvasContext:ctx,viewport}).promise;
 const label=document.getElementById('sgopPdfPageLabel');if(label)label.textContent=`Página ${pageNumber} de ${activePdfDocument.numPages}`;
}
async function openPdfMapWithEngine(m){
 const holder=document.getElementById('pdfOfflineViewer');const mapCanvas=document.getElementById('mapCanvas');
 try{
  if(m.bounds&&operationalMap){
   if(mapCanvas)mapCanvas.hidden=false;if(holder){holder.hidden=true;holder.innerHTML='';}
   activePdfDocument=await loadPdfDocument(m.blob);
   const page=await activePdfDocument.getPage(1);
   const viewport=page.getViewport({scale:2});
   const temp=document.createElement('canvas');temp.width=Math.floor(viewport.width);temp.height=Math.floor(viewport.height);
   await page.render({canvasContext:temp.getContext('2d',{alpha:false}),viewport}).promise;
   const blob=await new Promise(resolve=>temp.toBlob(resolve,'image/png',0.95));
   revokeOfflineObjectUrl();activeOfflineObjectUrl=URL.createObjectURL(blob);
   activeOfflineImageLayer=L.imageOverlay(activeOfflineObjectUrl,m.bounds,{opacity:1,interactive:false}).addTo(operationalMap);
   operationalMap.fitBounds(m.bounds);setTimeout(()=>operationalMap.invalidateSize(),120);
   const status=document.getElementById('mapGpsStatus');if(status)status.textContent='GeoPDF georreferenciado automaticamente. GPS e camadas ativos sobre o mapa.';
   return;
  }
  if(mapCanvas)mapCanvas.hidden=true;
  if(holder){
   holder.hidden=false;
   holder.innerHTML=`<div class="pdfEngineToolbar"><b>${escapeMapText(m.name)}</b><div class="pdfEngineControls"><button id="pdfPrevPage">←</button><span id="sgopPdfPageLabel">Carregando…</span><button id="pdfNextPage">→</button><button id="pdfZoomOut">−</button><button id="pdfZoomIn">＋</button><button onclick="configureOfflineMapBounds('${m.id}')">Georreferenciar</button></div></div><div class="pdfCanvasScroller"><canvas id="sgopPdfCanvas"></canvas></div><div id="pdfEngineMessage" class="pdfEngineMessage">Renderização interna pelo motor PDF.js. Para usar GPS sobre o mapa, toque em Georreferenciar.</div>`;
  }
  activePdfDocument=await loadPdfDocument(m.blob);activePdfPage=1;activePdfScale=1.25;await renderPdfPageToCanvas(activePdfPage);
  document.getElementById('pdfPrevPage')?.addEventListener('click',async()=>{if(activePdfPage>1){activePdfPage--;await renderPdfPageToCanvas(activePdfPage);}});
  document.getElementById('pdfNextPage')?.addEventListener('click',async()=>{if(activePdfPage<activePdfDocument.numPages){activePdfPage++;await renderPdfPageToCanvas(activePdfPage);}});
  document.getElementById('pdfZoomOut')?.addEventListener('click',async()=>{activePdfScale=Math.max(.5,activePdfScale-.25);await renderPdfPageToCanvas(activePdfPage);});
  document.getElementById('pdfZoomIn')?.addEventListener('click',async()=>{activePdfScale=Math.min(4,activePdfScale+.25);await renderPdfPageToCanvas(activePdfPage);});
  const status=document.getElementById('mapGpsStatus');if(status)status.textContent='PDF carregado pelo motor interno. Georreferencie para navegar com GPS sobre o mapa.';
 }catch(error){
  console.error(error);
  if(holder){holder.hidden=false;holder.innerHTML=`<div class="pdfEngineError"><b>Não foi possível renderizar este PDF.</b><br>${escapeMapText(error.message||String(error))}<br><br><a class="buttonLike primary" href="${activeOfflineObjectUrl}" target="_blank" rel="noopener">Abrir arquivo original</a></div>`;}
 }
}
async function configureOfflineMapBounds(id){
 const maps=await getOfflineMaps();const m=maps.find(x=>x.id===id);if(!m)return;
 const north=Number(prompt('Latitude do limite NORTE (decimal):',m.bounds?.[1]?.[0]??''));
 const south=Number(prompt('Latitude do limite SUL (decimal):',m.bounds?.[0]?.[0]??''));
 const west=Number(prompt('Longitude do limite OESTE (decimal):',m.bounds?.[0]?.[1]??''));
 const east=Number(prompt('Longitude do limite LESTE (decimal):',m.bounds?.[1]?.[1]??''));
 if(![north,south,west,east].every(Number.isFinite)||north<=south||east<=west){alert('Limites inválidos.');return;}
 m.bounds=[[south,west],[north,east]];await putOfflineMap(m);await refreshOfflineMapLibrary();
}
async function removeStoredOfflineMap(id){
 if(!confirm('Excluir este mapa do aparelho?'))return;
 if(activeOfflineMapId===id)closeOfflineMap();await deleteOfflineMapRecord(id);await refreshOfflineMapLibrary();
}



/* SGOP v0.9.0-alpha3 — contas próprias, convites e vínculos por operação */
if(!offlineState.memberships) offlineState.memberships=[];
if(!offlineState.joinRequests) offlineState.joinRequests=[];
function slugCode(v){return String(v||'').toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^A-Z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,24)}
function randomInvite(){const chars='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let x='';for(let i=0;i<4;i++)x+=chars[Math.floor(Math.random()*chars.length)];return x}
function activeOperationObject(){return offlineState.operations.find(o=>o.id===offlineState.activeOperationId)||offlineState.operations.find(o=>o.name===offlineState.activeOperation)||null}
function membershipFor(userId,operationId){return offlineState.memberships.find(m=>m.userId===userId&&m.operationId===operationId&&m.status==='approved')}
function isSystemAdmin(){return currentUser?.role==='Administrador' || currentUser?.id==='USR-ADMIN'}
function showAuthTab(tab,btn){document.querySelectorAll('.authPane').forEach(x=>x.classList.remove('active'));document.getElementById(tab==='login'?'authLoginPane':'authRegisterPane').classList.add('active');document.querySelectorAll('.authTabs button').forEach(x=>x.classList.remove('active'));btn?.classList.add('active')}
function registerSGOPAccount(){
 const name=registerName.value.trim(),identifier=registerIdentifier.value.trim(),phone=registerPhone.value.trim(),email=registerEmail.value.trim(),login=registerLogin.value.trim(),p=registerPassword.value,p2=registerPassword2.value;
 if(!name||!identifier||!login||!p){alert('Preencha nome, identificador, usuário e senha.');return}
 if(p.length<6){alert('A senha deve ter ao menos 6 caracteres.');return} if(p!==p2){alert('As senhas não conferem.');return}
 if(offlineState.users.some(u=>u.login.toLowerCase()===login.toLowerCase())){alert('Este nome de usuário já está em uso.');return}
 const u={id:'USR-'+Date.now(),name,identifier,phone,email,login,password:p,role:'Usuário SGOP',permissions:['painel'],active:true,createdAt:new Date().toISOString()};offlineState.users.push(u);persistOffline();
 loginUser.value=login;loginPassword.value=p;showAuthTab('login',document.querySelector('.authTabs button'));alert('Conta criada. Agora entre com seu usuário e senha.');
}
loginSGOP=function(){
 const login=document.getElementById('loginUser').value.trim(),password=document.getElementById('loginPassword').value;
 const user=offlineState.users.find(u=>u.active&&u.login===login&&u.password===password);if(!user){alert('Usuário ou senha inválidos.');return}
 currentUser=user;sessionStorage.setItem('sgop_current_user',user.id);document.getElementById('authOverlay').style.display='none';
 const allowed=offlineState.memberships.filter(m=>m.userId===user.id&&m.status==='approved');if(!isSystemAdmin()&&allowed.length===1)activateOperation(allowed[0].operationId);else {applyUserPermissions();renderAdmin();updateDashboard();}
}
function openJoinOperationDialog(){joinOperationCode.value='';document.getElementById('joinOperationDialog').showModal()}
function requestJoinOperation(){
 const code=slugCode(joinOperationCode.value);const op=offlineState.operations.find(o=>slugCode(o.inviteCode)===code||slugCode(o.code)===code);
 if(!op){alert('Código de convite não localizado neste aparelho. No funcionamento online, a consulta será feita no servidor do SGOP.');return}
 if(membershipFor(currentUser.id,op.id)){alert('Você já participa desta operação.');return}
 if(offlineState.joinRequests.some(r=>r.userId===currentUser.id&&r.operationId===op.id&&r.status==='pending')){alert('Sua solicitação já está aguardando aprovação.');return}
 offlineState.joinRequests.push({id:'REQ-'+Date.now(),userId:currentUser.id,operationId:op.id,status:'pending',createdAt:new Date().toISOString()});persistOffline();document.getElementById('joinOperationDialog').close();alert('Solicitação enviada ao administrador da operação.');renderAdmin();
}
createOperation=function(){
 const name=newOperationName.value.trim();let code=slugCode(newOperationCode.value||name);if(!name||!code){alert('Informe nome e código.');return}
 if(offlineState.operations.some(o=>o.code===code)){alert('Já existe uma operação com este código.');return}
 const op={id:'OP-'+Date.now(),name,code,inviteCode:code+'-'+randomInvite(),start:newOperationStart.value,end:newOperationEnd.value,state:newOperationState.value.toUpperCase(),status:newOperationStatus.value,objective:newOperationObjective.value.trim(),createdAt:new Date().toISOString(),createdBy:currentUser.id};
 offlineState.operations.push(op);offlineState.memberships.push({id:'MEM-'+Date.now(),userId:currentUser.id,operationId:op.id,role:'Administrador da Operação',permissions:Object.keys(MODULE_LABELS),status:'approved'});offlineState.activeOperationId=op.id;offlineState.activeOperation=op.name;persistOffline();renderOperationList();renderAdmin();updateDashboard();alert('Operação criada. Código de convite: '+op.inviteCode);
}
activateOperation=function(id){
 const op=offlineState.operations.find(x=>x.id===id);if(!op)return;const mem=membershipFor(currentUser?.id,id);if(!isSystemAdmin()&&!mem){alert('Você não possui acesso aprovado a esta operação.');return}
 offlineState.activeOperationId=op.id;offlineState.activeOperation=op.name;persistOffline();if(mem&&!isSystemAdmin()){currentUser.permissions=mem.permissions||ROLE_DEFAULTS[mem.role]||ROLE_DEFAULTS.Consulta;currentUser.operationRole=mem.role}applyUserPermissions();renderAdmin();renderOperationList();updateDashboard();document.getElementById('operationDialog')?.close();
}
renderOperationList=function(){
 const list=isSystemAdmin()?offlineState.operations:offlineState.operations.filter(o=>membershipFor(currentUser?.id,o.id));
 document.getElementById('operationList').innerHTML=list.length?list.map(o=>`<div class="operationRow"><div><b>${o.name}</b><br><small>${o.code} · convite: <b>${o.inviteCode||'não gerado'}</b></small></div><div>${o.id===offlineState.activeOperationId?'<span class="badge">Ativa</span>':''}</div><div>${o.status||'Planejamento'}</div><div><button onclick="activateOperation('${o.id}')">Entrar</button></div></div>`).join(''):'<p class="emptyState">Nenhuma operação disponível.</p>';
}
function renderJoinRequests(){
 const el=document.getElementById('joinRequestsList');if(!el)return;const op=activeOperationObject();if(!op){el.innerHTML='<p class="emptyState">Selecione uma operação.</p>';return}
 const reqs=offlineState.joinRequests.filter(r=>r.operationId===op.id&&r.status==='pending');el.innerHTML=reqs.length?reqs.map(r=>{const u=offlineState.users.find(x=>x.id===r.userId);return `<div class="operationRow"><div><b>${u?.name||'Usuário'}</b><br><small>${u?.identifier||''}</small></div><div>Aguardando</div><div>${new Date(r.createdAt).toLocaleDateString('pt-BR')}</div><div><button class="primary" onclick="openApproveJoin('${r.id}')">Analisar</button> <button onclick="rejectJoin('${r.id}')">Recusar</button></div></div>`}).join(''):'<p class="emptyState">Nenhuma solicitação pendente.</p>';
}
function openApproveJoin(id){const r=offlineState.joinRequests.find(x=>x.id===id),u=offlineState.users.find(x=>x.id===r?.userId);approveJoinId.value=id;approveJoinUser.textContent=u?u.name:'';document.getElementById('approveJoinDialog').showModal()}
function confirmApproveJoin(){const r=offlineState.joinRequests.find(x=>x.id===approveJoinId.value);if(!r)return;const role=approveJoinRole.value;const map={Administração:'Administrador',Supervisor:'Operações',Brigadista:'Consulta'};const base=map[role]||role;offlineState.memberships.push({id:'MEM-'+Date.now(),userId:r.userId,operationId:r.operationId,role,permissions:ROLE_DEFAULTS[base]||ROLE_DEFAULTS.Consulta,status:'approved'});r.status='approved';persistOffline();document.getElementById('approveJoinDialog').close();renderAdmin();}
function rejectJoin(id){const r=offlineState.joinRequests.find(x=>x.id===id);if(r){r.status='rejected';persistOffline();renderAdmin()}}
const _renderAdmin=renderAdmin;renderAdmin=function(){_renderAdmin();renderJoinRequests();const op=activeOperationObject();if(document.getElementById('adminOperationName'))adminOperationName.textContent=op?.name||'Nenhuma operação ativa';}
const _updateDashboard=updateDashboard;updateDashboard=function(){_updateDashboard();const op=activeOperationObject(),title=document.getElementById('dashboardTitle'),sub=document.getElementById('dashboardSubtitle'),welcome=document.getElementById('operationWelcome');if(op){title.textContent=op.name;sub.textContent=`${op.status||'Planejamento'}${op.state?' · '+op.state:''}${op.start?' · '+new Date(op.start+'T12:00:00').toLocaleDateString('pt-BR'):''}`;welcome.innerHTML=`<div><b>Código:</b> ${op.code}</div><div><b>Convite:</b> ${op.inviteCode||'não gerado'}</div><div><b>Seu papel:</b> ${isSystemAdmin()?'Administrador do sistema':(membershipFor(currentUser?.id,op.id)?.role||'Usuário')}</div>`;}else{title.textContent=isSystemAdmin()?'Painel Administrativo':'Minhas operações';sub.textContent=isSystemAdmin()?'Crie uma operação e distribua o código de convite.':'Entre em uma operação usando um código de convite.';welcome.innerHTML='';}}
const _apply=applyUserPermissions;applyUserPermissions=function(){if(isSystemAdmin()){currentUser.permissions=Object.keys(MODULE_LABELS)}else{const op=activeOperationObject(),mem=op&&membershipFor(currentUser.id,op.id);currentUser.permissions=mem?.permissions||['painel']} _apply();document.querySelectorAll('.adminOnly').forEach(x=>x.style.display=isSystemAdmin()||membershipFor(currentUser?.id,offlineState.activeOperationId)?.role==='Administrador da Operação'?'block':'none');}


/* SGOP v0.9.0-alpha4 — pacote operacional offline */
function rolePermissions(role){
 const map={Administração:'Administrador',Supervisor:'Operações',Brigadista:'Consulta'};
 return ROLE_DEFAULTS[map[role]||role]||ROLE_DEFAULTS.Consulta;
}
function openTeamDialog(){
 const op=activeOperationObject();
 if(!op){alert('Crie ou selecione uma operação primeiro.');return}
 teamOperationLabel.textContent=op.name;
 renderTeamList();
 document.getElementById('teamDialog').showModal();
}
function renderTeamList(){
 const op=activeOperationObject(),el=document.getElementById('teamList');if(!op||!el)return;
 const members=(offlineState.memberships||[]).filter(m=>m.operationId===op.id&&m.status==='approved');
 el.innerHTML=members.length?members.map(m=>{const u=offlineState.users.find(x=>x.id===m.userId);return `<div class="operationRow"><div><b>${u?.name||'Usuário'}</b><br><small>${u?.login||''}</small></div><div>${m.role}</div><div>${u?.forcePasswordChange?'Senha provisória':'Ativo'}</div><div>${u?.id==='USR-ADMIN'?'':`<button onclick="removeTeamMember('${m.id}')">Remover</button>`}</div></div>`}).join(''):'<p class="emptyState">Nenhum participante cadastrado.</p>';
}
function addTeamMember(){
 const op=activeOperationObject();if(!op)return;
 const name=teamMemberName.value.trim(),login=teamMemberLogin.value.trim(),password=teamMemberPassword.value.trim(),role=teamMemberRole.value;
 if(!name||!login||!password){alert('Informe nome, usuário e senha provisória.');return}
 if(offlineState.users.some(u=>u.login.toLowerCase()===login.toLowerCase())){alert('Este usuário já existe no SGOP.');return}
 const u={id:'USR-'+Date.now(),name,login,password,role:'Usuário SGOP',permissions:['painel'],active:true,forcePasswordChange:true,createdAt:new Date().toISOString()};
 offlineState.users.push(u);offlineState.memberships.push({id:'MEM-'+Date.now(),userId:u.id,operationId:op.id,role,permissions:rolePermissions(role),status:'approved'});persistOffline();
 teamMemberName.value='';teamMemberLogin.value='';teamMemberPassword.value='';renderTeamList();
}
function removeTeamMember(id){
 const m=offlineState.memberships.find(x=>x.id===id);if(!m||!confirm('Remover este participante da operação?'))return;
 offlineState.memberships=offlineState.memberships.filter(x=>x.id!==id);persistOffline();renderTeamList();
}
function exportOperationPackage(){
 const op=activeOperationObject();if(!op){alert('Crie ou selecione uma operação primeiro.');return}
 const memberships=(offlineState.memberships||[]).filter(m=>m.operationId===op.id&&m.status==='approved'&&m.userId!=='USR-ADMIN');
 if(!memberships.length){alert('Cadastre ao menos um participante na equipe antes de gerar o pacote.');return}
 const userIds=new Set(memberships.map(m=>m.userId));
 const users=offlineState.users.filter(u=>userIds.has(u.id)).map(u=>({...u,forcePasswordChange:true}));
 const pkg={format:'SGOP_OPERATION_PACKAGE',version:'1.0',generatedAt:new Date().toISOString(),operation:{...op,inviteCode:undefined},users,memberships,settings:{offline:true}};
 const blob=new Blob([JSON.stringify(pkg,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=(op.code||slugCode(op.name)||'OPERACAO')+'.sgop';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);
 alert('Pacote gerado. Envie o arquivo .sgop aos participantes da operação.');
}
async function importOperationPackage(event){
 const file=event.target.files?.[0];event.target.value='';if(!file)return;
 try{
  const pkg=JSON.parse(await file.text());if(pkg.format!=='SGOP_OPERATION_PACKAGE'||!pkg.operation||!Array.isArray(pkg.users)){throw new Error('Pacote inválido')}
  const oldOp=offlineState.operations.find(o=>o.code===pkg.operation.code);if(oldOp&&!confirm('Esta operação já existe neste aparelho. Deseja atualizar o pacote?'))return;
  if(oldOp){offlineState.operations=offlineState.operations.filter(o=>o.id!==oldOp.id);offlineState.memberships=offlineState.memberships.filter(m=>m.operationId!==oldOp.id)}
  offlineState.operations.push(pkg.operation);
  for(const u of pkg.users){const existing=offlineState.users.find(x=>x.login.toLowerCase()===u.login.toLowerCase());if(existing){Object.assign(existing,u)}else offlineState.users.push(u)}
  for(const m of pkg.memberships||[]){if(!offlineState.memberships.some(x=>x.userId===m.userId&&x.operationId===m.operationId))offlineState.memberships.push(m)}
  offlineState.activeOperationId=pkg.operation.id;offlineState.activeOperation=pkg.operation.name;persistOffline();
  alert(`Operação ${pkg.operation.name} instalada. Entre com o usuário e a senha provisória fornecidos pelo administrador.`);renderOperationList();updateDashboard();
 }catch(e){alert('Não foi possível importar o pacote. Verifique se o arquivo foi gerado pelo SGOP.');console.error(e)}
}
const _loginPackage=loginSGOP;loginSGOP=function(){
 const login=document.getElementById('loginUser').value.trim(),password=document.getElementById('loginPassword').value;
 const user=offlineState.users.find(u=>u.active&&u.login===login&&u.password===password);if(!user){alert('Usuário ou senha inválidos.');return}
 currentUser=user;sessionStorage.setItem('sgop_current_user',user.id);document.getElementById('authOverlay').style.display='none';
 const allowed=offlineState.memberships.filter(m=>m.userId===user.id&&m.status==='approved');if(!isSystemAdmin()&&allowed.length)activateOperation(allowed[0].operationId);else {applyUserPermissions();renderAdmin();updateDashboard();}
 if(user.forcePasswordChange)setTimeout(()=>document.getElementById('changePasswordDialog').showModal(),100);
}
function confirmFirstAccessPassword(){
 const p=firstAccessPassword.value,p2=firstAccessPassword2.value;if(p.length<6){alert('A nova senha deve ter ao menos 6 caracteres.');return}if(p!==p2){alert('As senhas não conferem.');return}
 currentUser.password=p;currentUser.forcePasswordChange=false;persistOffline();firstAccessPassword.value='';firstAccessPassword2.value='';document.getElementById('changePasswordDialog').close();alert('Senha alterada com sucesso.');
}
openJoinOperationDialog=function(){document.getElementById('packageFileInput').click()}
requestJoinOperation=function(){document.getElementById('packageFileInput').click()}
const _renderListPackage=renderOperationList;renderOperationList=function(){
 const list=isSystemAdmin()?offlineState.operations:offlineState.operations.filter(o=>membershipFor(currentUser?.id,o.id));
 document.getElementById('operationList').innerHTML=list.length?list.map(o=>`<div class="operationRow"><div><b>${o.name}</b><br><small>${o.code}</small></div><div>${o.id===offlineState.activeOperationId?'<span class="badge">Ativa</span>':''}</div><div>${o.status||'Planejamento'}</div><div><button onclick="activateOperation('${o.id}')">Entrar</button></div></div>`).join(''):'<p class="emptyState">Nenhuma operação instalada.</p>';
}
const _dashPackage=updateDashboard;updateDashboard=function(){
 _dashPackage();const op=activeOperationObject(),welcome=document.getElementById('operationWelcome');if(op){const mem=membershipFor(currentUser?.id,op.id);welcome.innerHTML=`<div><b>Função:</b> ${isSystemAdmin()?'Administrador do sistema':(mem?.role||'Usuário')}</div><div><b>Situação:</b> ${op.status||'Planejamento'}</div><div><b>Período:</b> ${op.start?new Date(op.start+'T12:00:00').toLocaleDateString('pt-BR'):'não informado'} a ${op.end?new Date(op.end+'T12:00:00').toLocaleDateString('pt-BR'):'não informado'}</div><div><b>Centro de Comando:</b> ${op.commandCenter||op.state||'não informado'}</div>`;}else{document.getElementById('dashboardSubtitle').textContent=isSystemAdmin()?'Crie a operação, cadastre a equipe e gere o pacote SGOP.':'Importe o pacote recebido do administrador.';}
 const b=document.getElementById('joinOperationMainButton');if(b)b.textContent='Importar operação';
}

/* SGOP v0.9.0-alpha5 — modos Administração e Operação */
let sgopMode='operation';
function populateRegistrationOperations(){
 const sel=document.getElementById('registerOperation'); if(!sel)return;
 sel.innerHTML='<option value="">Selecione uma operação</option>'+offlineState.operations.filter(o=>o.status!=='Encerrada').map(o=>`<option value="${o.id}">${o.name}</option>`).join('');
}
function switchSGOPMode(mode){
 if(mode==='admin'&&!isSystemAdmin()){alert('Somente o administrador do SGOP pode acessar este modo.');return}
 sgopMode=mode;document.body.classList.toggle('adminMode',mode==='admin');
 document.getElementById('operationModeButton')?.classList.toggle('active',mode==='operation');
 document.getElementById('adminModeButton')?.classList.toggle('active',mode==='admin');
 if(mode==='admin'){go('admin')}else{go('painel')}
 renderModeInterface();
}
function renderModeInterface(){
 const isAdminMode=sgopMode==='admin'&&isSystemAdmin();
 document.querySelectorAll('aside .navGroup').forEach(g=>g.style.display=isAdminMode?'none':'block');
 document.querySelectorAll('aside .navGroup.adminOnly').forEach(g=>g.style.display=isAdminMode?'block':'none');
 const op=activeOperationObject();const label=document.getElementById('currentOperationLabel');
 if(label)label.textContent=isAdminMode?'Administração do SGOP':(op?.name||'Nenhuma operação atribuída');
 const n=document.getElementById('newOperationMainButton');if(n)n.style.display=isAdminMode?'inline-block':'none';
}

registerSGOPAccount=function(){
 const name=registerName.value.trim(),identifier=registerIdentifier.value.trim(),phone=registerPhone.value.trim(),email=registerEmail.value.trim(),login=registerLogin.value.trim(),password=registerPassword.value,password2=registerPassword2.value,operationId=registerOperation.value,desiredRole=registerDesiredRole.value;
 if(!name||!identifier||!login||!password||!operationId){alert('Preencha nome, identificador, operação, usuário e senha.');return}
 if(password.length<6){alert('A senha deve ter ao menos 6 caracteres.');return}if(password!==password2){alert('As senhas não conferem.');return}
 if(offlineState.users.some(u=>u.login.toLowerCase()===login.toLowerCase())){alert('Este nome de usuário já está cadastrado.');return}
 const user={id:'USR-'+Date.now(),name,identifier,phone,email,login,password,role:'Usuário SGOP',permissions:['painel'],active:false,pendingApproval:true,desiredOperationId:operationId,desiredRole,createdAt:new Date().toISOString()};
 offlineState.users.push(user);offlineState.joinRequests.push({id:'REQ-'+Date.now(),userId:user.id,operationId,status:'pending',desiredRole,createdAt:new Date().toISOString()});persistOffline();
 alert('Cadastro enviado. Aguarde a liberação do administrador para entrar na operação selecionada.');showAuthTab('login',document.querySelector('.authTabs button'));loginUser.value=login;loginPassword.value='';
}

function approveRegisteredUser(requestId){
 const r=offlineState.joinRequests.find(x=>x.id===requestId),u=r&&offlineState.users.find(x=>x.id===r.userId);if(!r||!u)return;
 const role=document.getElementById('approvalRole_'+requestId)?.value||r.desiredRole||'Consulta';
 u.active=true;u.pendingApproval=false;u.role='Usuário SGOP';u.desiredOperationId=null;
 const existing=offlineState.memberships.find(m=>m.userId===u.id);if(existing){existing.operationId=r.operationId;existing.role=role;existing.permissions=rolePermissions(role);existing.status='approved'}else offlineState.memberships.push({id:'MEM-'+Date.now(),userId:u.id,operationId:r.operationId,role,permissions:rolePermissions(role),status:'approved'});
 r.status='approved';persistOffline();renderAdmin();alert('Usuário liberado para a operação.');
}
function rejectRegisteredUser(requestId){
 const r=offlineState.joinRequests.find(x=>x.id===requestId),u=r&&offlineState.users.find(x=>x.id===r.userId);if(!r||!u)return;
 if(!confirm('Recusar e excluir este cadastro pendente?'))return;offlineState.joinRequests=offlineState.joinRequests.filter(x=>x.id!==requestId);offlineState.users=offlineState.users.filter(x=>x.id!==u.id);persistOffline();renderAdmin();
}
function changeUserOperation(userId,operationId){
 const u=offlineState.users.find(x=>x.id===userId);if(!u)return;
 let m=offlineState.memberships.find(x=>x.userId===userId&&x.status==='approved');
 if(!operationId){offlineState.memberships=offlineState.memberships.filter(x=>x.userId!==userId)}
 else if(m)m.operationId=operationId; else offlineState.memberships.push({id:'MEM-'+Date.now(),userId,operationId,role:'Consulta',permissions:rolePermissions('Consulta'),status:'approved'});
 persistOffline();renderAdmin();
}
function changeUserRole(userId,role){const m=offlineState.memberships.find(x=>x.userId===userId&&x.status==='approved');if(!m)return;m.role=role;m.permissions=rolePermissions(role);persistOffline();renderAdmin()}
function deleteSGOPUser(userId){if(userId==='USR-ADMIN')return;if(!confirm('Excluir este usuário do SGOP e removê-lo da operação?'))return;offlineState.users=offlineState.users.filter(u=>u.id!==userId);offlineState.memberships=offlineState.memberships.filter(m=>m.userId!==userId);offlineState.joinRequests=offlineState.joinRequests.filter(r=>r.userId!==userId);persistOffline();renderAdmin()}

const renderAdminAlpha5=renderAdmin;renderAdmin=function(){
 renderAdminAlpha5();
 const pending=(offlineState.joinRequests||[]).filter(r=>r.status==='pending');const req=document.getElementById('joinRequestsList');
 if(req)req.innerHTML=pending.length?pending.map(r=>{const u=offlineState.users.find(x=>x.id===r.userId),op=offlineState.operations.find(x=>x.id===r.operationId);return `<div class="pendingUserCard"><div><b>${u?.name||'Usuário'}</b><br><small>${u?.login||''} · solicitou ${op?.name||'operação não encontrada'}</small></div><select id="approvalRole_${r.id}"><option ${r.desiredRole==='Comando'?'selected':''}>Comando</option><option ${r.desiredRole==='Planejamento'?'selected':''}>Planejamento</option><option ${r.desiredRole==='Operações'?'selected':''}>Operações</option><option ${r.desiredRole==='Logística'?'selected':''}>Logística</option><option ${r.desiredRole==='Administração'?'selected':''}>Administração</option><option ${r.desiredRole==='Supervisor'?'selected':''}>Supervisor</option><option ${r.desiredRole==='Brigadista'?'selected':''}>Brigadista</option><option ${r.desiredRole==='Consulta'?'selected':''}>Consulta</option></select><div><button class="primary" onclick="approveRegisteredUser('${r.id}')">Liberar</button> <button onclick="rejectRegisteredUser('${r.id}')">Recusar</button></div></div>`}).join(''):'<p class="emptyState">Nenhum usuário aguardando liberação.</p>';
 const list=document.getElementById('adminUsersList');const users=offlineState.users.filter(u=>u.id!=='USR-ADMIN'&&!u.pendingApproval);
 if(list)list.innerHTML=users.length?users.map(u=>{const m=offlineState.memberships.find(x=>x.userId===u.id&&x.status==='approved');return `<div class="userManageRow"><div><b>${u.name}</b><br><small>${u.login} · ${u.active?'Ativo':'Bloqueado'}</small></div><select onchange="changeUserOperation('${u.id}',this.value)"><option value="">Sem operação</option>${offlineState.operations.map(o=>`<option value="${o.id}" ${m?.operationId===o.id?'selected':''}>${o.name}</option>`).join('')}</select><select onchange="changeUserRole('${u.id}',this.value)" ${m?'':'disabled'}>${['Comando','Planejamento','Operações','Logística','Administração','Supervisor','Brigadista','Consulta'].map(r=>`<option ${m?.role===r?'selected':''}>${r}</option>`).join('')}</select><div><button onclick="toggleUser('${u.id}')">${u.active?'Bloquear':'Ativar'}</button> <button onclick="deleteSGOPUser('${u.id}')">Excluir</button></div></div>`}).join(''):'<p class="emptyState">Nenhum usuário liberado.</p>';
 renderModeInterface();
}

loginSGOP=function(){
 const login=loginUser.value.trim(),password=loginPassword.value;const user=offlineState.users.find(u=>u.login===login&&u.password===password);
 if(!user){alert('Usuário ou senha inválidos.');return}if(user.pendingApproval||!user.active){alert('Seu cadastro ainda não foi liberado pelo administrador.');return}
 currentUser=user;sessionStorage.setItem('sgop_current_user',user.id);authOverlay.style.display='none';
 const m=offlineState.memberships.find(x=>x.userId===user.id&&x.status==='approved');if(!isSystemAdmin()&&m){offlineState.activeOperationId=m.operationId;offlineState.activeOperation=offlineState.operations.find(o=>o.id===m.operationId)?.name||'';user.permissions=m.permissions||rolePermissions(m.role);persistOffline()}
 document.getElementById('modeSwitcher').style.display='flex';sgopMode='operation';applyUserPermissions();updateDashboard();renderAdmin();switchSGOPMode('operation');
}
const restoreSessionAlpha5=restoreSession;restoreSession=function(){restoreSessionAlpha5();if(currentUser){document.getElementById('modeSwitcher').style.display='flex';sgopMode='operation';renderModeInterface()}}
const logoutAlpha5=logoutSGOP;logoutSGOP=function(){document.getElementById('modeSwitcher').style.display='none';logoutAlpha5()}
const updateDashAlpha5=updateDashboard;updateDashboard=function(){updateDashAlpha5();const op=activeOperationObject(),welcome=document.getElementById('operationWelcome');if(op){const m=membershipFor(currentUser?.id,op.id);welcome.innerHTML=`<div><b>Função:</b> ${isSystemAdmin()?'Administrador do SGOP':(m?.role||'Usuário')}</div><div><b>Situação:</b> ${op.status||'Planejamento'}</div><div><b>Período:</b> ${op.start?new Date(op.start+'T12:00:00').toLocaleDateString('pt-BR'):'não informado'} a ${op.end?new Date(op.end+'T12:00:00').toLocaleDateString('pt-BR'):'não informado'}</div>`}else if(!isSystemAdmin()){dashboardTitle.textContent='Aguardando operação';dashboardSubtitle.textContent='Seu usuário ainda não possui operação atribuída.'}renderModeInterface()}

document.addEventListener('DOMContentLoaded',()=>{populateRegistrationOperations();setTimeout(()=>{if(currentUser){document.getElementById('modeSwitcher').style.display='flex';renderModeInterface()}},200)});


/* SGOP v0.9.0-alpha8 — gestão local simplificada */
const SGOP_LOCAL_VERSION='0.9.0-alpha8';
function sgopOperationForUser(userId){
 const m=(offlineState.memberships||[]).find(x=>x.userId===userId&&x.status==='approved');
 return m?offlineState.operations.find(o=>o.id===m.operationId):null;
}
function sgopMembershipForUser(userId){return (offlineState.memberships||[]).find(x=>x.userId===userId&&x.status==='approved')||null}

function openNewUserDialog(){
 if(!isSystemAdmin()){alert('Somente o administrador pode criar usuários.');return}
 const sel=document.getElementById('newUserOperation');
 sel.innerHTML='<option value="">Sem operação</option>'+offlineState.operations.map(o=>`<option value="${o.id}">${o.name}</option>`).join('');
 ['newUserName','newUserLogin','newUserPassword','newUserEmail','newUserPhone'].forEach(id=>document.getElementById(id).value='');
 document.getElementById('newUserRole').value='Brigadista';
 document.getElementById('newUserStatus').value='active';
 document.getElementById('newUserDialog').showModal();
}
function saveNewUser(){
 const name=newUserName.value.trim(),login=newUserLogin.value.trim(),password=newUserPassword.value;
 const email=newUserEmail.value.trim(),phone=newUserPhone.value.trim(),operationId=newUserOperation.value,role=newUserRole.value;
 if(!name||!login||!password){alert('Preencha nome, usuário e senha.');return}
 if(password.length<4){alert('A senha deve ter pelo menos 4 caracteres.');return}
 if(offlineState.users.some(u=>u.login.toLowerCase()===login.toLowerCase())){alert('Este nome de usuário já existe.');return}
 const u={id:'USR-'+Date.now(),name,login,password,email,phone,identifier:'',role:'Usuário SGOP',permissions:['painel'],active:newUserStatus.value==='active',pendingApproval:false,createdAt:new Date().toISOString()};
 offlineState.users.push(u);
 if(operationId){offlineState.memberships.push({id:'MEM-'+Date.now(),userId:u.id,operationId,role,permissions:rolePermissions(role),status:'approved'});}
 persistOffline();renderAdmin();document.getElementById('newUserDialog').close();
 alert(`Usuário criado.\n\nUsuário: ${login}\nSenha inicial: ${password}`);
}
function adminChangeUserOperation(userId,operationId){
 let m=sgopMembershipForUser(userId);
 if(!operationId){offlineState.memberships=offlineState.memberships.filter(x=>x.userId!==userId)}
 else if(m){m.operationId=operationId}
 else{offlineState.memberships.push({id:'MEM-'+Date.now(),userId,operationId,role:'Brigadista',permissions:rolePermissions('Brigadista'),status:'approved'})}
 persistOffline();renderAdmin();
}
function adminChangeUserRole(userId,role){const m=sgopMembershipForUser(userId);if(!m){alert('Atribua uma operação primeiro.');return}m.role=role;m.permissions=rolePermissions(role);persistOffline();renderAdmin()}
function openAdminResetPassword(userId){const u=offlineState.users.find(x=>x.id===userId);if(!u)return;resetPasswordUserId.value=userId;resetPasswordUserName.textContent=`Usuário: ${u.name} (${u.login})`;resetPasswordValue.value='';resetPasswordDialog.showModal()}
function confirmAdminResetPassword(){const u=offlineState.users.find(x=>x.id===resetPasswordUserId.value),p=resetPasswordValue.value;if(!u)return;if(p.length<4){alert('Informe uma senha com pelo menos 4 caracteres.');return}u.password=p;persistOffline();resetPasswordDialog.close();alert('Senha redefinida. Informe a nova senha ao usuário.')}
function deleteSGOPUser(userId){if(userId==='USR-ADMIN')return;if(!confirm('Excluir este usuário e sua vinculação com a operação?'))return;offlineState.users=offlineState.users.filter(u=>u.id!==userId);offlineState.memberships=offlineState.memberships.filter(m=>m.userId!==userId);persistOffline();renderAdmin()}
function openMyProfile(){if(!currentUser)return;const m=sgopMembershipForUser(currentUser.id),op=m&&offlineState.operations.find(o=>o.id===m.operationId);profileSummary.innerHTML=`<p><b>${currentUser.name}</b></p><p>Função no SCI: <b>${m?.role||currentUser.role||'Não atribuída'}</b></p><p>Operação: <b>${op?.name||'Sem operação atribuída'}</b></p>`;profileName.value=currentUser.name||'';profileEmail.value=currentUser.email||'';profilePhone.value=currentUser.phone||'';profileNewPassword.value='';profileDialog.showModal()}
function saveMyProfile(){if(!currentUser)return;const p=profileNewPassword.value;currentUser.name=profileName.value.trim()||currentUser.name;currentUser.email=profileEmail.value.trim();currentUser.phone=profilePhone.value.trim();if(p){if(p.length<4){alert('A nova senha deve ter pelo menos 4 caracteres.');return}currentUser.password=p}persistOffline();profileDialog.close();renderAdmin();updateDashboard();alert('Perfil atualizado.')}

registerSGOPAccount=function(){alert('Nesta versão, as contas são criadas pelo administrador do SGOP.')}
populateRegistrationOperations=function(){}

const _simpleRenderAdmin=renderAdmin;
renderAdmin=function(){
 _simpleRenderAdmin();
 const req=document.getElementById('joinRequestsList');if(req)req.innerHTML='<p class="emptyState">O cadastro público foi desativado. Os usuários são criados pelo administrador.</p>';
 const list=document.getElementById('adminUsersList');if(!list)return;
 const users=offlineState.users.filter(u=>u.id!=='USR-ADMIN');
 list.innerHTML=users.length?users.map(u=>{const m=sgopMembershipForUser(u.id),op=m&&offlineState.operations.find(o=>o.id===m.operationId);return `<div class="userManageRow"><div><b>${u.name}</b><br><small>${u.login}${u.email?' · '+u.email:''}</small></div><select onchange="adminChangeUserOperation('${u.id}',this.value)"><option value="">Sem operação</option>${offlineState.operations.map(o=>`<option value="${o.id}" ${m?.operationId===o.id?'selected':''}>${o.name}</option>`).join('')}</select><select onchange="adminChangeUserRole('${u.id}',this.value)" ${m?'':'disabled'}>${['Comando','Planejamento','Operações','Logística','Administração','Supervisor','Brigadista','Consulta'].map(r=>`<option ${m?.role===r?'selected':''}>${r}</option>`).join('')}</select><div class="userButtons"><button onclick="openAdminResetPassword('${u.id}')">Nova senha</button><button onclick="toggleUser('${u.id}')">${u.active?'Bloquear':'Ativar'}</button><button onclick="deleteSGOPUser('${u.id}')">Excluir</button></div></div>`}).join(''):'<p class="emptyState">Nenhum usuário criado.</p>';
}

loginSGOP=function(){
 const login=loginUser.value.trim(),password=loginPassword.value;
 const user=offlineState.users.find(u=>u.login.toLowerCase()===login.toLowerCase()&&u.password===password);
 if(!user){alert('Usuário ou senha inválidos.');return}
 if(!user.active){alert('Este usuário está bloqueado. Procure o administrador.');return}
 currentUser=user;sessionStorage.setItem('sgop_current_user',user.id);authOverlay.style.display='none';
 const m=sgopMembershipForUser(user.id);if(!isSystemAdmin()&&m){offlineState.activeOperationId=m.operationId;offlineState.activeOperation=offlineState.operations.find(o=>o.id===m.operationId)?.name||'';user.permissions=m.permissions||rolePermissions(m.role)}
 document.getElementById('modeSwitcher').style.display='flex';sgopMode='operation';persistOffline();applyUserPermissions();updateDashboard();renderAdmin();switchSGOPMode('operation');
}

const _simpleDash=updateDashboard;
updateDashboard=function(){_simpleDash();const op=activeOperationObject(),m=currentUser&&sgopMembershipForUser(currentUser.id),welcome=document.getElementById('operationWelcome');if(op&&welcome){welcome.innerHTML=`<div><b>Usuário:</b> ${currentUser?.name||''}</div><div><b>Função no SCI:</b> ${isSystemAdmin()?'Administrador do SGOP':(m?.role||'Não atribuída')}</div><div><b>Operação:</b> ${op.name}</div><div><button onclick="openMyProfile()">Meu perfil</button> <button onclick="logoutSGOP()">Sair</button></div>`}}

document.addEventListener('DOMContentLoaded',()=>{
 const tabs=document.querySelector('.authTabs');if(tabs)tabs.innerHTML='<button class="active">Entrar</button>';
 const pane=document.getElementById('authRegisterPane');if(pane)pane.remove();
 const hint=document.querySelector('.authHint');if(hint)hint.innerHTML='<b>Acesso administrativo inicial</b><br>Usuário: admin · Senha: admin123<br><small>Depois, crie os usuários no Modo Administrador.</small>';
 setTimeout(()=>{if(currentUser)renderAdmin()},250);
});
