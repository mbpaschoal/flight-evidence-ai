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

const requests = {
  operator: ['Confirmar operadora e data com o bilhete', 'Check operator and date against ticket'],
  reason: ['Solicitar justificativa da companhia', 'Request the airline’s explanation'],
  rotation: ['Solicitar alocação e trecho anterior', 'Request assignment and previous leg'],
  restriction: ['Verificar restrição com registro operacional', 'Check restriction against an operations log'],
  withdraw: ['Retirar encaminhamento e reabrir revisão', 'Withdraw request and reopen review']
}
const grounds = {
  identity: ['Possível divergência de identidade', 'Potential flight identity mismatch'],
  missing: ['Falta evidência para avaliar a causa', 'Missing evidence for cause'],
  conflict: ['Alegação a conferir com outra fonte', 'Claim needs a second source'],
  correction: ['Correção da escolha anterior', 'Correction to previous selection']
}
type Revision={action:keyof typeof requests,reason:keyof typeof grounds,claim:string}
type Journal=Record<string,Revision[]>
export type Selection={journal:Journal,number:string,origin:string,status:string,id:string,utc:boolean,question:string}
export function Archive({lang,reset,memory}:{lang:number,reset:()=>void,memory:{current:Selection|null}}){
  const t=(pt:string,en:string)=>lang?en:pt
  const [data,set]=useState<ArchiveData>()
  const [attempt,retry]=useState(0)
  const [error,fail]=useState(false)
  const [number,filter]=useState(memory.current?.number??'')
  const [origin,route]=useState(memory.current?.origin??'')
  const [status,select]=useState(memory.current?.status??'')
  const [id,pick]=useState(memory.current?.id??'initial')
  const [utc,toggle]=useState(memory.current?.utc??false)
  const [question,ask]=useState(memory.current?.question??'')
  const [journal,record]=useState<Journal>(memory.current?.journal??{})
  const [action,setAction]=useState('')
  const [reason,setReason]=useState('')
  const [sent,mark]=useState(false)
  useEffect(()=>{
    memory.current={journal,number,origin,status,id,utc,question}
  },[memory,journal,number,origin,status,id,utc,question])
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
      pick(previous=>previous==='initial'?(d.flights.find(f=>f.row===69341)?.id??''):previous)
    }).catch(()=>{if(!controller.signal.aborted)fail(true)})
    return ()=>controller.abort()
  },[attempt])
  const flights=(data?.flights??[]).filter(f=>(!number||f.number===number)&&(!origin||f.origin===origin)&&
    (!status||status===f.status||(status==='delayed'&&(f.delay??0)>0)))
  const selectedFlight=flights.find(item=>item.id===id)??(flights.length===1?flights[0]:undefined)
  useEffect(()=>{
    if(selectedFlight && selectedFlight.id!==id)pick(selectedFlight.id)
  },[selectedFlight,id])
  useEffect(()=>{
    if(data||error) document.querySelector('h1')?.focus({preventScroll:true})
  },[data,error])
  if(error)return <section role="alert"><h1 tabIndex={-1}>{t('Histórico indisponível','Archive unavailable')}</h1>
    <p>{t('Não foi possível verificar os dados. Confira a rede ou recarregue a página.','Could not verify the data. Check your connection or reload the page.')}</p>
    <button onClick={()=>{fail(false);retry(attempt+1)}}>{t('Tentar novamente','Retry')}</button></section>
  if(!data)return <h1 key="loading" role="status" tabIndex={-1}>{t('Verificando fontes…','Checking sources…')}</h1>
  function clearDraft(){setAction('');setReason('');mark(false)}
  function choose(next=''){pick(next);ask('');clearDraft()}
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
      <label>{t('Partida local · dia/mês','Local departure · day/month')}<select disabled={!flights.length} value={selectedFlight?.id||''} onChange={e=>choose(e.target.value)}>
        {!selectedFlight&&<option value="">{t('Escolha a partida','Choose departure')}</option>}
        {flights.map(x=><option key={x.id} value={x.id}>{date(x.date)} {x.scheduledOut.slice(11,16)} · {code(x)} · {x.origin} · DI {x.di}</option>)}</select></label>
    </div>
    <div className="tools count"><span role="status">{flights.length} / 319 {t('voos','flights')}</span>
      <button onClick={()=>{route('');filter('');select('');choose()}}>{t('Limpar filtros','Clear filters')}</button></div>
  </>
  if(!selectedFlight&&flights.length)return <>{controls}<p role="status">{t('Há várias partidas. Confira a data local, a operadora e o DI antes de selecionar uma delas.','Several departures match. Check local date, operator and DI before selecting one.')}</p></>
  if(!selectedFlight)return <>{controls}<p>{t('Nenhum voo com esses filtros. Limpe a seleção para consultar outras datas.','No matching flights. Clear filters to see other dates.')}</p></>
  const f=selectedFlight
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
  function comparison(q:string){
    const hypothesis=q==='cancel'?t('O voo foi cancelado.','The flight was cancelled.'):
      q==='hour'?t('A chegada atrasou pelo menos 60 min.','Arrival was at least 60 min late.'):null
    const outcome=!hypothesis?'unselected':q==='hour'&&f.delay===null?'not_applicable':
      (q==='cancel'?cancelled:(f.delay!==null&&f.delay>=60))?'supported':'conflict'
    const result=outcome==='unselected'?null:outcome==='not_applicable'?
      t('Não se aplica. Sem chegada realizada, não há atraso de chegada a calcular.','Not applicable. There is no actual arrival to measure.') :
      outcome==='supported'?t('O registro sustenta a hipótese.','The record supports the hypothesis.'):
      t('A hipótese diverge do registro.','The hypothesis conflicts with the record.')
    return {simulated:true,hypothesis,result,outcome,sourceRow:f.row}
  }
  const comparisonNow=comparison(question)
  const history=journal[f.id]??[]
  const last=history.at(-1)
  const active=last&&last.action!=='withdraw'?last:null
  const valid=Object.hasOwn(requests,action)&&Object.hasOwn(grounds,reason)&&
    (action!=='withdraw'||!!active)
  function save(){
    if(!valid)return
    const revision={action:action as keyof typeof requests,reason:reason as keyof typeof grounds,claim:question}
    record({...journal,[f.id]:[...history,revision]})
    clearDraft()
  }
  const entries=history.map((r,i)=>({
    revision:i+1,flightId:f.id,action:r.action,reason:r.reason,
    request:requests[r.action][lang],rationale:grounds[r.reason][lang],comparison:comparison(r.claim)
  }))
  const pending=!!(action||reason)
  const reviewState=!active?'open':active.claim===question?'recorded':'recheck'
  const reviewLabel=reviewState==='open'?t('Revisão em aberto','Review open'):
    reviewState==='recheck'?t('Hipótese alterada. Confira o encaminhamento.','Claim changed. Check the request.'):
    t('Encaminhamento registrado','Request recorded')
  const cause=t('Causa indeterminada','Cause undetermined')
  const gap=t('Falta a rotação da aeronave. O clima observado, por si só, não comprova a causa. A equipe jurídica decide quais registros solicitar.','Aircraft rotation is missing. Weather alone does not establish cause. The legal team decides which records to request.')
  const coverage=f.weather.filter(Boolean).length
  const sources=data.sources
  function download(){
    if(pending||history.some(r=>!Object.hasOwn(requests,r.action)||!Object.hasOwn(grounds,r.reason)))return
    const report={schemaVersion:'2.1',scope:'ANAC VRA 2024-01 N · SBEG ↔ SBGR',weatherOrder:['origin','destination'],units:{temp:'°C',wind:'m/s',delay:'min'},synthetic:false,language:lang?'en':'pt-BR',flight:f,finding,
      comparison:comparisonNow,
      review:{state:reviewState,label:reviewLabel,currentRevision:reviewState==='recorded'?history.length:null,entries},cause,gap,rotation:null,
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
        <select value={question} onChange={e=>{ask(e.target.value);clearDraft()}}>
          <option value="">{t('Escolha se desejar','Optional')}</option>
          <option value="hour">{t('Chegada ≥ 60 min depois','Arrival ≥ 60 min late')}</option>
          <option value="cancel">{t('Voo cancelado','Flight cancelled')}</option>
        </select></label>
      <p role="status">{comparisonNow.result}</p>
      <h3>{t('Meteorologia','Weather')} · {coverage}/2</h3>
      <p>{t('Estações com observação em até 60 min do horário previsto.','Stations with observations within 60 min of schedule.')}</p>
      {f.weather.map((w,i)=>!w&&<p key={i}>{i?f.destination:f.origin} · {t('Sem observação válida','No valid observation')}</p>)}
      <h3><mark>{cause}</mark></h3><p>{gap}</p>
      <div className="review">
        <h3>{t('Revisão humana','Human review')}</h3>
        <p>{t('Escolha a próxima prova para o advogado conferir. Nada será enviado. Só os registros salvos entram no JSON. Reiniciar ou recarregar apaga a sessão.','Choose evidence for counsel to check. Nothing is sent. Only saved entries appear in JSON. Reset or reload clears this session.')}</p>
        <label>{t('Próxima ação','Next action')}
          <select value={action} onChange={e=>{setAction(e.target.value);mark(false)}}>
            <option value="">{t('Selecione uma ação','Choose an action')}</option>
            {Object.entries(requests).map(([key,text])=><option disabled={key==='withdraw'&&!active} key={key} value={key}>{text[lang]}</option>)}
          </select>
        </label>
        {action&&<p>{requests[action as keyof typeof requests]?.[lang]}</p>}
        <label>{t('Motivo','Reason')}
          <select value={reason} onChange={e=>{setReason(e.target.value);mark(false)}}>
            <option value="">{t('Selecione um motivo','Choose a reason')}</option>
            {Object.entries(grounds).map(([key,text])=><option key={key} value={key}>{text[lang]}</option>)}
          </select>
        </label>
        <button disabled={!valid} onClick={save}>{history.length?t('Registrar correção','Record correction'):t('Registrar revisão','Record review')}</button>
        {pending&&<button onClick={clearDraft}>{t('Descartar edição','Discard edit')}</button>}
        <p role="status">{pending?t('Registre ou descarte a edição para exportar.','Save or discard the edit to export.'):reviewLabel}</p>
        {active&&<p>{requests[active.action][lang]} · {grounds[active.reason][lang]}</p>}
        {entries.length>0&&<details><summary>{t('Histórico','Review history')} ({entries.length})</summary>
          {entries.map(r=><p key={r.revision}>{r.revision}. {r.request} · {r.rationale}<br/>{r.comparison.hypothesis} {r.comparison.result} · ANAC {r.comparison.sourceRow}</p>)}
        </details>}
      </div>
      <button className="export" disabled={pending} onClick={download}>{t('Baixar relatório','Download report')} · JSON ↓</button>
      <div role="status">{sent?t('Relatório histórico gerado.','Historical report generated.'):''}</div>
    </aside>
  </div></>
}
