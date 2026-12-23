import {useEffect,useState} from 'react'

type Observation = {station:string,utc:string,kind:string,temp:number|null,wind:number|null,row:number,rawTemp:string,rawWind:string}
type Leg = {id:string,carrier:string,number:string,di:string,date:string,origin:string,destination:string,
  scheduledOut:string,scheduledIn:string,actualOut:string|null,actualIn:string|null,
  delay:number|null,status:'operated'|'cancelled',row:number,weather:(Observation|null)[]}
type Source = {url:string,sha256:string,accessed:string,terms:string,publisher:string,bytes:number}
type ArchiveData = {sources:Record<string,Source>,flights:Leg[],synthetic:false,schemaVersion:string}
type Moment = {stamp:string,label:string,airport:string,obs?:Observation}
const code=(f:Leg)=>f.carrier+' '+f.number
const date=(d:string)=>d.slice(8,10)+'/'+d.slice(5,7)
const place=(c:string)=>c==='SBEG'?'Manaus':'Guarulhos'
const zone=(c:string)=>c==='SBEG'?'America/Manaus':'America/Sao_Paulo'
const local=(iso:string,c:string)=>new Intl.DateTimeFormat('en-GB',{timeZone:zone(c),hour:'2-digit',minute:'2-digit',hourCycle:'h23',day:'2-digit',month:'2-digit'}).format(new Date(iso)).replace(',','')
const time=(stamp:string,c:string,utc:boolean)=>utc?new Date(stamp).toISOString().slice(0,16).replace('T',' ')+'Z':
  local(stamp,c)+' UTC'+(c==='SBEG'?'−4':'−3')

export type Selection={number:string,origin:string,status:string,id:string,utc:boolean,question:string}
export function Archive({lang,reset,memory}:{lang:number,reset:()=>void,memory:{current:Selection|null}}){
  const t=(pt:string,en:string)=>lang?en:pt
  const [data,set]=useState<ArchiveData>()
  const [attempt,retry]=useState(0)
  const [error,fail]=useState(false)
  const [number,filter]=useState(memory.current?.number??'')
  const [origin,route]=useState(memory.current?.origin??'')
  const [status,select]=useState(memory.current?.status??'')
  const [id,pick]=useState(memory.current?.id??'')
  const [utc,toggle]=useState(memory.current?.utc??false)
  const [question,ask]=useState(memory.current?.question??'')
  const [sent,mark]=useState(false)
  useEffect(()=>{
    memory.current={number,origin,status,id,utc,question}
  },[memory,number,origin,status,id,utc,question])
  useEffect(()=>{
    const controller=new AbortController()
    const integrity=document.querySelector<HTMLMetaElement>('meta[name=archive]')?.content
    if(!integrity){fail(true);return}
    fetch('./archive.json',{integrity,signal:controller.signal,cache:'no-store'}).then(r=>{
      if(!r.ok)throw Error()
      return r.json()
    }).then((d:ArchiveData)=>{
      if(d.synthetic!==false||d.schemaVersion!=='2.0'||d.flights.length!==319)throw Error()
      set(d)
      pick(previous=>previous||d.flights.find(f=>f.row===69341)?.id||d.flights[0].id)
    }).catch(()=>{if(!controller.signal.aborted)fail(true)})
    return ()=>controller.abort()
  },[attempt])
  const flights=(data?.flights??[]).filter(f=>(!number||f.number===number)&&(!origin||f.origin===origin)&&
    (!status||status===f.status||(status==='delayed'&&(f.delay??0)>0)))
  const f=flights.find(item=>item.id===id)??flights[0]
  useEffect(()=>{
    if(f && f.id!==id)pick(f.id)
  },[f,id])
  useEffect(()=>{
    if(data||error) document.querySelector('h1')?.focus({preventScroll:true})
  },[data,error])
  if(error)return <section role="alert"><h1 tabIndex={-1}>{t('Histórico indisponível','Archive unavailable')}</h1>
    <p>{t('Não foi possível verificar os dados. Confira a rede ou recarregue a página.','Could not verify the data. Check your connection or reload the page.')}</p>
    <button onClick={()=>{fail(false);retry(attempt+1)}}>{t('Tentar novamente','Retry')}</button></section>
  if(!data)return <h1 key="loading" role="status" tabIndex={-1}>{t('Verificando fontes…','Checking sources…')}</h1>
  function choose(next=''){pick(next);ask('');mark(false)}
  const controls=<>
    <div className="bar"/>
    <div className="tools"><h1 tabIndex={-1}>{t('Voos reais','Real flights')}</h1><button onClick={reset}>{t('Reiniciar','Reset')}</button></div>
    <p>{t('Janeiro de 2024 · Manaus ↔ Guarulhos · Horários históricos da ANAC e observações da NOAA.','January 2024 · Manaus ↔ Guarulhos · Historical ANAC schedules and NOAA observations.')}</p>
    <div className="filters">
      <label>{t('Origem','Origin')}<select value={origin} onChange={e=>{route(e.target.value);choose()}}>
        <option value="">{t('Ambas','Both')}</option><option>SBEG</option><option>SBGR</option></select></label>
      <label>{t('Número','Number')}<select value={number} onChange={e=>{filter(e.target.value);choose()}}>
        <option value="">{t('Todos','All')}</option>{[...new Set(data.flights.map(f=>f.number))].sort().map(n=><option key={n}>{n}</option>)}</select></label>
      <label>{t('Situação','Status')}<select value={status} onChange={e=>{select(e.target.value);choose()}}>
        <option value="">{t('Todas','All')}</option><option value="operated">{t('Realizado','Operated')}</option>
        <option value="delayed">{t('Chegou depois','Late arrival')}</option><option value="cancelled">{t('Cancelado','Cancelled')}</option></select></label>
      <label>{t('Partida local · dia/mês','Local departure · day/month')}<select disabled={!f} value={f?.id||''} onChange={e=>choose(e.target.value)}>
        {flights.map(x=><option key={x.id} value={x.id}>{date(x.date)} {x.scheduledOut.slice(11,16)} · {code(x)} · {x.origin} · DI {x.di}</option>)}</select></label>
    </div>
    <div className="tools count"><span role="status">{flights.length} / 319 {t('voos','flights')}</span>
      <button onClick={()=>{route('');filter('');select('');choose()}}>{t('Limpar filtros','Clear filters')}</button></div>
  </>
  if(!f)return <>{controls}<p>{t('Nenhum voo com esses filtros. Limpe a seleção para consultar outras datas.','No matching flights. Clear filters to see other dates.')}</p></>
  const events:Moment[]=[]
  for(const [i,airport] of [f.origin,f.destination].entries()){
    const scheduled=i?f.scheduledIn:f.scheduledOut
    const actual=i?f.actualIn:f.actualOut
    events.push({stamp:scheduled,airport,label:i?t('Chegada prevista','Scheduled arrival'):t('Partida prevista','Scheduled departure')})
    if(actual)events.push({stamp:actual,airport,label:i?t('Chegada registrada','Recorded arrival'):t('Partida registrada','Recorded departure')})
    const obs=f.weather[i]
    if(obs)events.push({stamp:obs.utc,airport,obs,label:t('Observação meteorológica','Weather observation')})
  }
  events.sort((a,b)=>Date.parse(a.stamp)-Date.parse(b.stamp))
  const cancelled=f.status==='cancelled'
  const finding=cancelled?t('Voo cancelado','Flight cancelled'):!f.delay?t('Chegada no horário','On-time arrival'):
    Math.abs(f.delay)+' min '+(f.delay>0?t('de atraso na chegada','late at arrival'):t('de antecedência na chegada','early at arrival'))
  const matched=question==='cancel'?cancelled:question==='hour'?(f.delay??0)>=60:null
  const hypothesis=question==='cancel'?t('O voo foi cancelado.','The flight was cancelled.'):question?t('A chegada atrasou pelo menos 60 min.','Arrival was at least 60 min late.'):null
  const result=matched===null?null:matched?t('O registro sustenta a hipótese.','The record supports the hypothesis.'):t('A hipótese diverge do registro.','The hypothesis conflicts with the record.')
  const cause=t('Causa indeterminada','Cause undetermined')
  const gap=t('Falta a rotação da aeronave. O clima próximo do horário previsto não explica a ocorrência. A equipe jurídica decide quais registros solicitar.','Aircraft rotation is missing. Weather near the scheduled time cannot explain the event. The legal team decides which records to request.')
  const coverage=f.weather.filter(Boolean).length
  const sources=data.sources
  function download(){
    const report={schemaVersion:'2.0',scope:'ANAC VRA 2024-01 N · SBEG ↔ SBGR',weatherOrder:['origin','destination'],units:{temp:'°C',wind:'m/s',delay:'min'},synthetic:false,language:lang?'en':'pt-BR',flight:f,finding,
      comparison:{simulated:true,hypothesis,result,sourceRow:f.row},cause,gap,rotation:null,
      weatherCoverage:{observations:coverage,expected:2},sources,windowMinutes:60,
      rule:'Nearest observation to scheduled time per airport. Earlier on tie. VRA times in Brasilia. No causal attribution.'}
    const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}))
    const a=document.createElement('a')
    a.href=url;a.download=f.carrier+f.number+'-'+f.date+'-'+f.row+'.json';a.click()
    setTimeout(()=>URL.revokeObjectURL(url),5000);mark(true)
  }
  return <>{controls}<div className="grid" key={f.id}>
    <section>
      <h2>{code(f)} · {f.origin} → {f.destination}</h2>
      <p>{place(f.origin)} → {place(f.destination)} · DI {f.di} · {f.date}</p>
      <div className="tools"><b>{t('Linha do tempo','Timeline')}</b><button aria-pressed={utc} onClick={()=>toggle(!utc)}>{utc?t('Ver hora local','Show local time'):t('Ver UTC','Show UTC')}</button></div>
      <p>{utc?'UTC':t('Hora local por aeroporto · dia/mês','Local airport time · day/month')}</p>
      <ol>{events.map(({stamp,airport,label,obs})=>{
        const src=obs?obs.station+'.csv':'vra.csv'
        return <li key={airport+label}><time dateTime={stamp}>{time(stamp,airport,utc)}</time>
          <div><b>{airport}</b> · {label}
            {obs&&<div className="weather">{obs.temp?.toLocaleString(lang?'en':'pt-BR')??'—'} °C · {t('vento','wind')} {obs.wind?.toLocaleString(lang?'en':'pt-BR')??'—'} m/s</div>}
            <details><summary>{obs?'NOAA':'ANAC'} · {t('linha','row')} {obs?.row??f.row}</summary>
              {obs?<p>{obs.station} · {obs.kind}<br/>{obs.utc}<br/>TMP {obs.rawTemp}<br/>WND {obs.rawWind}</p>:
                <p>{t('Hora de Brasília','Brasilia time')} · {local(stamp,'SBGR')} UTC−3</p>}
              <a href={sources[src].url}>{t('CSV oficial','Official CSV')} ↗</a>
            </details></div></li>
      })}</ol>
      <details><summary>{t('Recorte, método e arquivos','Scope, method and files')}</summary>
        <p>{t('Linha N do VRA. Dos 337 registros, 18 sem previsão completa foram excluídos. Data pela origem, após conversão do horário de Brasília. DI identifica a etapa.','VRA line N. Of 337 records, 18 lacked a complete schedule and were excluded. The origin date follows conversion from Brasilia time. DI identifies the leg.')}</p>
        <p>{t('Observação mais próxima de cada horário previsto em ±60 min. Empate favorece a anterior. Traço indica medida indisponível ou sem qualidade suficiente.','Nearest observation within ±60 min of each scheduled time. Earlier wins ties. A dash means unavailable or insufficient quality.')}</p>
        {Object.entries(sources).map(([name,s])=><p key={name}><a href={s.url}>{s.publisher} · {name}</a> · {s.accessed} · <a href={s.terms}>{t('Termos','Terms')}</a><br/><small>SHA-256 {s.sha256}</small></p>)}
      </details>
    </section>
    <aside>
      <h2>{finding}</h2>
      <p>ANAC · VRA · {t('linha','row')} {f.row}</p>
      {cancelled&&<p>{t('O VRA informa a situação, sem horário do cancelamento.','VRA reports status without a cancellation timestamp.')}</p>}
      <label>{t('Comparar hipótese fictícia','Compare a fictional claim')}
        <select value={question} onChange={e=>{ask(e.target.value);mark(false)}}>
          <option value="">{t('Escolha se desejar','Optional')}</option>
          <option value="hour">{t('Chegada ≥ 60 min depois','Arrival ≥ 60 min late')}</option>
          <option value="cancel">{t('Voo cancelado','Flight cancelled')}</option>
        </select></label>
      <p role="status">{result}</p>
      <h3>{t('Meteorologia','Weather')} · {coverage}/2</h3>
      <p>{t('Estações com observação em até 60 min do horário previsto.','Stations with observations within 60 min of schedule.')}</p>
      {f.weather.map((w,i)=>!w&&<p key={i}>{i?f.destination:f.origin} · {t('Sem observação válida','No valid observation')}</p>)}
      <h3><mark>{cause}</mark></h3><p>{gap}</p>
      <button onClick={download}>{t('Baixar relatório','Download report')} · JSON ↓</button>
      <div role="status">{sent?t('Relatório histórico gerado.','Historical report generated.'):''}</div>
    </aside>
  </div></>
}
