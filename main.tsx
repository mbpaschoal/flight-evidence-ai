import {Archive, type Selection} from './Archive'
import {useEffect, useState, useRef} from 'react'
import {createRoot} from 'react-dom/client'

type TextPair = [string,string]
type Entry = {kind:string,local:string,utc:string,zone:string,airport:string,label:TextPair,source:string}
type Trip = {
  id:string,flight:string,route:string,date:string,claim:TextPair,claimSource:string,
  events:Entry[],sources:Record<string,TextPair>,delay:number|null,connection:number|null,
  status:string,rotation:boolean,contradiction:TextPair,basis:string[],coverage:number,cause:'undetermined'
}
const repo = 'https://github.com/mbpaschoal/flight-evidence-ai'
const colors = ['#eb215c','#fc7115','#ffbb05','#03a366','#1665dc','#8037cd']

function FlightPath(){
  return <svg className="sky" viewBox="0 0 640 410" aria-hidden="true">
    <g fill="none" strokeWidth="12">
      {colors.map((color,i)=><path key={color} stroke={color} transform={'translate(0 '+i*12+')'}
        d="M 34 295 C 230 295 184 53 382 53 S 522 181 668 181"/>)}
    </g>
    <path fill="#18203a" transform="translate(260 89) rotate(-36)" d="M-91 0l-20 -39h13l32 25 52 -1 -36 -84 19 1 75 82 41 1Q126 0 85 15L44 16 -31 98H-50L-14 15 -66 14 -98 39H-111Z" stroke="#faf6e9" strokeWidth="9" strokeLinejoin="round"/>
    <g fill="#18203a" fontWeight="850">
      <text x="32" y="395" fontSize="29">MAO</text>
      <text x="502" y="287" fontSize="29">GRU</text>
    </g>
    <circle cx="36" cy="325" r="14" fill="#faf6e9" stroke="#18203a" strokeWidth="8"/>
    <circle cx="550" cy="160" r="14" fill="#faf6e9" stroke="#18203a" strokeWidth="8"/>
  </svg>
}

function App(){
  const [lang,L]=useState(0)
  const t=(pt:string,en:string)=>lang?en:pt
  const [trips,setTrips]=useState<Trip[]>([])
  const [error,fail]=useState(false)
  const memory=useRef<Selection|null>(null)
  const [page,go]=useState('home')
  const [index,pick]=useState(0)
  const [utc,toggle]=useState(false)
  const [sent,mark]=useState(false)
  const [attempt,retry]=useState(0)
  const trip=trips[index]
  useEffect(()=>{document.documentElement.lang=lang?'en':'pt-BR'},[lang])
  useEffect(()=>{
    const integrity=document.querySelector<HTMLMetaElement>('meta[name=examples]')?.content
    if(!integrity){fail(true);return}
    fetch('./cases.json',{cache:'no-store',integrity}).then(r=>{
      if(!r.ok)throw Error()
      return r.json()
    }).then(data=>{
      if(data.synthetic!==true || data.schemaVersion!=='1.0' || data.cases.length!==2)throw Error()
      data.cases.forEach((c:Trip,i:number)=>{
        const pair=(x:TextPair)=>Array.isArray(x)&&x.length===2&&x.every(s=>typeof s==='string'&&s.trim())
        const cited=(id:string)=>Boolean(id)&&pair(c.sources[id])
        if(c.id!==String(14+i)||c.date!=='2026-06-'+c.id||c.flight!=='ON 412'||c.route!=='MAO → GRU'||
          c.status!==(i?'cancelled':'arrived')||c.events.length!==6||c.rotation!==Boolean(i)||
          c.coverage!==(i?5:4)||(i?(c.delay!==null||c.connection!==null):
          (!Number.isFinite(c.delay)||!Number.isFinite(c.connection)))||
          !pair(c.claim)||!cited(c.claimSource)||!pair(c.contradiction)||!c.basis.length||!c.basis.every(cited)||
          c.cause!=='undetermined'||!Object.values(c.sources).every(pair)||!c.events.every(e=>cited(e.source)&&pair(e.label)&&
          typeof e.zone==='string'&&typeof e.airport==='string'&&Date.parse(e.utc)===Date.parse(e.local)))throw Error()
      })
      setTrips(data.cases)
    }).catch(()=>fail(true))
  },[attempt])
  function open(dest:string,i=index){
    pick(i);go(dest);mark(false)
    requestAnimationFrame(()=>{window.scrollTo(0,0);document.querySelector('h1')?.focus({preventScroll:true})})
  }
  const date=(i:number)=>lang?'June '+(14+i):14+i+' de junho'
  const summary=(c:Trip)=>c.status==='cancelled'?t('Voo cancelado','Flight cancelled'):t('Chegada com '+c.delay+' min de atraso','Arrival delayed by '+c.delay+' min')
  const cause=t('Causa indeterminada','Cause undetermined')
  const gap=trip?.rotation?t('O registro de alocação e a chegada anterior indicam a aeronave prevista. O cancelamento não comprova uso efetivo.','The assignment and prior arrival identify the planned aircraft. Cancellation does not prove actual use.'):t('Falta a rotação da aeronave. Solicite o registro do trecho anterior.','Aircraft rotation is missing. Request the previous leg record.')
  const impact=trip?.connection==null?'':t('A conexão partiu '+(-trip.connection)+' min antes da chegada.','The connection departed '+(-trip.connection)+' min before arrival.')
  const note=t('O clima observado não comprova a causa. A equipe jurídica decide se precisa de mais provas.','Weather observations cannot establish cause. The legal team decides whether more evidence is needed.')
  function download(){
    const report={schemaVersion:'1.0',appVersion:'2.1',synthetic:true,language:lang?'en':'pt-BR',method:'rules',textOrder:['pt-BR','en'],
      finding:summary(trip),impact,cause,gap,note,trip}
    const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}))
    const a=document.createElement('a')
    a.href=url;a.download='ON412-'+trip.date+'-'+report.language+'.json';a.click()
    setTimeout(()=>URL.revokeObjectURL(url),5000);mark(true)
  }
  return <>
    <header><strong><img width="48" height="36" alt="" src="./mark.svg"/>Flight Evidence AI</strong>
      <nav><button aria-pressed={page==='home'} onClick={()=>open('home')}>{t('Início','Home')}</button>
      <button aria-pressed={page==='real'} onClick={()=>open('real')}>{t('Voos reais','Real flights')}</button>
      <button disabled={!trip} aria-pressed={page==='work'} onClick={()=>open('work')}>{t('Simulações','Simulations')}</button>
      <button className="lang" lang={lang?'pt-BR':'en'} onClick={()=>L(1-lang)}>{lang?'PT':'EN'}</button></nav>
    </header>
    <main>
    {page==='real'?<Archive memory={memory} lang={lang} reset={()=>{memory.current=null;toggle(false);open('home',0)}}/>:
    page==='home'?<>
      <div className="hero">
        <div><h1 tabIndex={-1}>{t('O voo chegou no horário','Did the flight arrive on time')}<span>?</span></h1>
        <p>{t('Investigue 319 voos reais entre Manaus e Guarulhos em janeiro de 2024. Compare horários da ANAC e observações da NOAA antes de levar o relatório à equipe jurídica.','Investigate 319 real flights between Manaus and Guarulhos in January 2024. Compare ANAC times with NOAA weather observations before sharing a report with the legal team.')}</p>
        <button className="primary" onClick={()=>open('real')}>{t('Consultar voos reais','Explore real flights')} ↗</button></div>
        <FlightPath/>
      </div>
      <section className="examples"><h2>{t('Simulações · ON 412','Simulations · ON 412')}</h2>
      <p>{t('Escolha uma viagem fictícia. Confira os horários e abra as fontes antes de exportar o relatório.','Choose a fictional journey. Check times and open sources before exporting the report.')}</p>
      {error?<div role="alert"><p>{t('Simulações indisponíveis. O histórico continua acessível.','Simulations unavailable. The archive is still accessible.')}</p>
        <button onClick={()=>{fail(false);retry(attempt+1)}}>{t('Tentar novamente','Retry')}</button></div>:!trip&&<p role="status">{t('Carregando…','Loading…')}</p>}
      {trips.map((c,i)=><button key={c.id} className="row" onClick={()=>open('work',i)}>
        <b>{date(i)}{lang?', ':' de '}2026</b><span>{i?t('Cancelamento e rotação','Cancellation and rotation'):t('Atraso e conexão','Delay and connection')}</span><span>↗</span></button>)}
      </section>
      <details><summary>{t('Método, privacidade e limites','Method, privacy and limits')}</summary>
        <p>{t('No histórico, filtre a rota, selecione uma partida e abra a fonte de cada horário. Compare uma hipótese fictícia e registre qual prova solicitar. Corrija ou retire a escolha antes de exportar. O site usa um recorte pré-calculado, sem consulta ao vivo. O coletor Python local reproduz o cruzamento. As simulações usam dados fictícios separados. Sem cadastro, envio de documentos ou histórico salvo pelo aplicativo.','In the archive, filter the route, select a departure and open the source for each time. Compare a fictional claim and record which evidence to request. Correct or withdraw the choice before export. The site uses a precomputed snapshot. The local Python collector reproduces the match. Simulations use separate fictional data. No live lookup, accounts, uploads or app history.')}</p>
        <p>{note}</p><a href={repo+'/blob/main/CASE.md'}>{t('Testes e resultados','Tests and results')}</a>
      </details>
    </>:<>
      <div className="bar"/>
      <div className="tools"><h1 tabIndex={-1}>{trip.flight} · {trip.route}</h1>
        <button onClick={()=>{memory.current=null;toggle(false);open('home',0)}}>{t('Reiniciar','Reset')}</button></div>
      <p>{t('Simulação · Partida prevista em Manaus','Simulation · Scheduled departure in Manaus')} · 2026</p>
      <div className="dates">{trips.map((c,i)=><button key={c.id} aria-pressed={index===i} onClick={()=>open('work',i)}>{date(i)}</button>)}</div>
      <div className="grid"><section>
        <h2>{t('Alegação','Claim')}</h2><blockquote>“{trip.claim[lang]}”</blockquote>
        <small>{trip.claimSource} · {trip.sources[trip.claimSource][lang]}</small>
        <div className="tools"><h2>{t('Linha do tempo','Timeline')}</h2>
        <button aria-pressed={utc} onClick={()=>toggle(!utc)}>{utc?t('Ver hora local','Show local time'):t('Ver UTC','Show UTC')}</button></div>
        <p>{utc?'UTC':t('Hora local de cada aeroporto','Local airport time')} · {t('dia/mês','day/month')}</p>
        <ol key={trip.id}>{trip.events.map(e=>{
          const stamp=utc?e.utc:e.local
          return <li key={e.source+e.utc}><time dateTime={stamp}>{stamp.slice(8,10)}/{stamp.slice(5,7)} <b>{stamp.slice(11,16)}</b> {utc?'UTC':'UTC'+stamp.slice(-6)}</time>
            <div><b>{e.airport}</b> · {e.label[lang]}
            <details><summary>{t('Fonte','Source')} {e.source}</summary>
              <p>{trip.sources[e.source][lang]}</p><small>{e.zone} · {e.local} · {e.utc}</small>
            </details></div></li>
        })}</ol>
      </section><aside key={trip.id}>
        <h2>{summary(trip)}</h2><p>{impact}</p>
        <h3>{t('Contradição','Contradiction')}</h3><p>{trip.contradiction[lang]}</p>
        <details><summary>{t('Conferir fontes','Check sources')}</summary>
          {Object.entries(trip.sources).map(([id,v])=><p key={id}>{id} · {v[lang]}</p>)}</details>
        <h3>{t('Cobertura','Coverage')} · {trip.coverage}/5</h3>
        <p>{t('Petição, operação, clima na origem e no destino','Claim, operations, origin and destination weather')}{trip.rotation?t(' e alocação prevista.',' and planned assignment.'):'.'}</p>
        <h3><mark>{cause}</mark></h3><p>{gap} {note}</p>
        <button onClick={download}>{t('Baixar relatório','Download report')} · JSON ↓</button>
        <div role="status">{sent?t('Relatório gerado. Revise antes de compartilhar.','Report generated. Review before sharing.'):''}</div>
      </aside></div>
    </>}
    </main>
    <footer><div className="bar"/><b>Maria Beatriz Paschoal</b>
      <span>{page==='work'?t('Dados sintéticos','Synthetic data'):page==='real'?'ANAC · NOAA':t('Histórico e simulações','Archive and simulations')} · v2.1</span>
      <a href={repo}>{t('Código','Code')}</a><a href="./licenses.txt">{t('Licenças','Licenses')}</a><a href={repo+'/blob/main/CREDITS.md'}>{t('Créditos','Credits')}</a>
    </footer>
  </>
}
createRoot(document.getElementById('root')!).render(<App/>)
