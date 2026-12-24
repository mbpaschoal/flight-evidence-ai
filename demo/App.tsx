import {useState,useEffect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {Cost,defaults,calculate} from './Cost'
import {reviewWeather, type WeatherMode} from './weather'

const source='https://github.com/mbpaschoal/flight-evidence-ai/tree/demo-01-v1-3'
const edition='1.3.0'
const days=['2025-06-30','2025-07-01','2025-07-02']
const tickets=days.slice(0,2).map((date,i)=>({id:String(i+1),ticket:'T-'+(801+i),date,claim:i?'cancelled':'delay60',carrier:'SIM',number:'4120',di:'0',origin:'SBRB',destination:'SBBR'}))
const flights=tickets.map(({date,carrier,number,di,origin,destination},i)=>({
 carrier,number,di,origin,destination,date,ref:11+i,departure:i?'2025-07-02T04:00Z':'2025-07-01T04:00Z',
 arrival:i?'2025-07-02T07:00Z':'2025-07-01T07:00Z',actual:i?null:'2025-07-01T08:11Z',operation:i?'cancelled':'operated',
 weather:i?null:{ref:33,station:'SBRB',at:'2025-07-01T03:50Z',windKmh:12}
}))
const colors=['#eb215c','#fc7115','#ffbb05','#03a366','#1665dc','#8037cd']
function Poster({en}:{en:boolean}){
 return <svg viewBox="0 0 620 425" className="poster" aria-hidden="true">
 <circle cx="344" cy="207" r="192" fill="#ffe075"/>
 {colors.map((color,i)=><path key={i} stroke={color} strokeWidth="12" fill="none" d={'M-8 '+(337+i*12)+' C236 '+(337+i*12)+' 336 '+(20+i*12)+' 635 '+(20+i*12)}/>)}
 <g transform="rotate(-10 320 210)">
 <rect x="111" y="109" width="412" height="202" rx="20" fill="#18203a"/>
 <rect x="101" y="96" width="412" height="202" rx="20" fill="#fffdf3" stroke="#18203a" strokeWidth="4"/>
 <path d="M392 98V296" stroke="#18203a" strokeWidth="2" strokeDasharray="7 6"/>
 <g fill="#18203a" fontWeight="850">
 <text x="129" y="141" fontSize="21">SIM 4120</text><text x="294" y="141" fontSize="21">{en?'23:00':'23h00'}</text>
 <text x="125" y="216" fontSize="43">RBR</text><text x="279" y="216" fontSize="43">BSB</text>
 <text x="128" y="268" fontSize="23">{en?'JUN 30':'30 JUN'}</text><text x="274" y="268" fontSize="23">{en?'JUL 01':'01 JUL'}</text>
 <path transform="translate(226 181) scale(.74)" d="M0 14l6 1 6 5 11-1L15 0h6l15 18 14 1q10 3 0 7l-14 1-15 18h-6l8-19-11-1-6 5H0l4-8Z"/>
 {Array.from({length:26},(_,i)=><rect key={i} x="415" y={118+i*6} width="72" height={1+(i*7%5)}/>)}
 </g></g></svg>
}
type Entry={type:string,role:string,caseId?:string,detail?:string}
type Page='home'|'queue'|'impact'
type Decision='expand'|'adjust'|'stop'
function App(){
 const [en,lang]=useState(false), [run,restart]=useState(0)
 useEffect(()=>{document.documentElement.lang=en?'en':'pt-BR'},[en])
 return <Session key={run} en={en} language={()=>lang(!en)} reset={()=>{restart(run+1);window.scrollTo(0,0);requestAnimationFrame(()=>document.querySelector<HTMLButtonElement>('[data-id=insurer]')?.focus({preventScroll:true}))}}/>
}
type WeatherReview = ReturnType<typeof reviewWeather>

function WeatherPanel({review, mode, select, en}: {
 review: WeatherReview
 mode: WeatherMode
 select: (mode: WeatherMode) => void
 en: boolean
}){
 const t=(pt:string,english:string)=>en?english:pt
 const utc=(value:string)=>value.replace('T',' ').replace('Z',' UTC')
 function describe(item: NonNullable<WeatherReview['anchors'][number]['observation']>){
   const offset=item.offsetMinutes
   const relation=offset<0?t('anterior','earlier'):offset>0?t('posterior','later'):t('no horário previsto','at the scheduled time')
   const sign=offset<0?'−':offset>0?'+':''
   return <>{t('Ref.','Ref.')} {item.ref} · {utc(item.at)} · {item.windKmh} km/h · {sign}{Math.abs(offset)} min ({relation})</>
 }
 return <section className="weather-review" aria-labelledby="weather-heading">
  <h3 id="weather-heading">{t('Observações meteorológicas fictícias','Fictional weather observations')}</h3>
  <div className="actions" role="group" aria-label={t('Janela de observação','Observation window')}>
   <button type="button" data-id="weather-nearest" aria-pressed={mode==='nearest'} onClick={()=>select('nearest')}>{t('Retrospectiva ±60 min','Retrospective ±60 min')}</button>
   <button type="button" data-id="weather-past" aria-pressed={mode==='past'} onClick={()=>select('past')}>{t('Até 60 min antes','Up to 60 min before')}</button>
  </div>
  <p className="weather-count" aria-live="polite">
   <strong>{review.covered}/{review.anchors.length}</strong> {t('horários previstos com observação na janela','scheduled times with an observation in the window')}
  </p>
  <ul className="weather-anchors">
   {review.anchors.map(anchor=><li key={anchor.kind}>
    <strong>{anchor.kind==='departure'?t('Partida prevista','Scheduled departure'):t('Chegada prevista','Scheduled arrival')} · {anchor.station}</strong>
    <time dateTime={anchor.scheduledAt}>{t('Referência UTC','UTC reference')} · {anchor.scheduledAt.replace('T',' ').replace('Z','')}</time>
    <p>{anchor.observation?describe(anchor.observation):anchor.status==='ambiguous'
     ?t('Observações no mesmo instante. Vínculo em aberto.','Observations share the same timestamp. Match unresolved.')
     :t('Lacuna na janela selecionada.','Gap in the selected window.')}</p>
    {anchor.context&&<p><strong>{t('Contexto fora da cobertura','Context outside coverage')}</strong><br/>{describe(anchor.context)}</p>}
   </li>)}
  </ul>
  <p className="weather-limits">{t('Se faltar uma leitura na janela, mostramos como contexto uma observação de até 120 minutos antes. Uma observação posterior só serve à análise retrospectiva. O horário observado não informa quando o registro ficou disponível nem determina a causa.','If the window has no reading, an observation up to 120 minutes earlier can provide context. A later observation applies only to retrospective review. Its timestamp does not establish when the record became available or what caused the disruption.')}</p>
 </section>
}

function Session({en,language,reset}:{en:boolean,language:()=>void,reset:()=>void}){
 const t=(pt:string,english:string)=>en?english:pt
 const [page,setPage]=useState<Page>('home'), [profile,choose]=useState<'desk'|'insurer'|null>(null)
 const [lawyer,role]=useState(false), [selected,pick]=useState(0), [online,connect]=useState(true)
 const [loaded,load]=useState(false), [fixed,fix]=useState(false), [date,edit]=useState(days[1]),[reason,justify]=useState('')
 const [approved,approve]=useState([false,false]),[events,record]=useState<Entry[]>([])
 const [inputs,change]=useState(defaults(false)),[decision,decide]=useState<Decision|null>(null)
 const [weatherMode,selectWeatherMode]=useState<WeatherMode>('nearest')
 const [notice,announce]=useState(['','']), title=useRef<HTMLHeadingElement>(null)
 const say=(pt:string,english:string)=>announce([pt,english])
 function go(next:Page){setPage(next);announce(['','']);requestAnimationFrame(()=>title.current?.focus())}
 const log=(type:string,caseId?:string,detail?:string)=>record(prev=>[...prev,{type,role:lawyer?'lawyer':'analyst',caseId,detail}])
 const invalidate=()=>{if(decision)log('invalidate',undefined,decision);decide(null)}
 const start=(insurer:boolean)=>{choose(insurer?'insurer':'desk');change(defaults(insurer));log('start');go('queue')}
 const effective=loaded&&online
 const rows=tickets.map((ticket,i)=>{
   const date=i===0&&fixed?days[0]:days[1]
   const candidates=flights.filter(f=>f.date===date&&f.carrier===ticket.carrier&&f.di===ticket.di&&f.number===ticket.number&&f.origin===ticket.origin&&f.destination===ticket.destination)
   const evidence=effective&&ticket.date===date&&candidates.length===1?candidates[0]:null
   const delay=evidence?.actual?(Date.parse(evidence.actual)-Date.parse(evidence.arrival))/60000:null
   return {id:ticket.id,ticket,date,originalDate:days[1],revision:i===0&&fixed?2:1,
     correction:i===0&&fixed?{from:days[1],to:days[0],basis:ticket.ticket,role:'analyst'}:null,
     evidence,delay,status:!evidence?'held':approved[i]?'reviewed':'ready',
     finding:!evidence?'unknown':ticket.claim==='cancelled'?evidence.operation==='cancelled'?'consistent':'contradicted':delay===null?'unknown':delay>=60?'consistent':'contradicted',
     cause:'unknown',rotation:null}
 })
 const row=rows[selected], flight=row.evidence
 const weatherCases=rows.map(item=>reviewWeather(item.id,item.evidence,weatherMode))
 const reviewed=rows.filter(r=>r.status==='reviewed').length, linked=rows.filter(r=>r.evidence).length
 const indicators={total:2,linked,reviewed,held:2-linked,ready:linked-reviewed}
 const economics=calculate(inputs,profile==='insurer')
 const eligible=!!economics&&economics.eligible>0&&economics.net>=0&&economics.inputs.adoptionPercent>0&&economics.inputs.netMinutesPerCase>=6&&reviewed===2&&online
 const allowed=lawyer&&!!economics
 const expansionChecks=[
   [lawyer,t('Selecione Advogado para registrar a decisão.','Select Lawyer to record a decision.')],
   [online,t('Na Fila, como Analista, restaure a fonte e processe os casos.','In Queue, select Analyst, restore the feed and process the cases.')],
   [!online||loaded,t('Na Fila, como Analista, processe os dois casos.','In Queue, select Analyst and process both cases.')],
   [!loaded||reviewed===2,!fixed
     ? t('Na Fila, corrija a data do T-801 como Analista. Depois, confirme os vínculos pendentes como Advogado.','In Queue, select Analyst and correct the date on T-801. Then select Lawyer and confirm any pending matches.')
     : reviewed===1
     ? t(`Na Fila, confirme o vínculo do ${rows.find(r=>r.status!=='reviewed')?.ticket.ticket} como Advogado.`,`In Queue, select Lawyer and confirm the match for ${rows.find(r=>r.status!=='reviewed')?.ticket.ticket}.`)
     : t('Na Fila, confirme os dois vínculos como Advogado.','In Queue, select Lawyer and confirm both matches.')],
   [!!economics,t('Corrija os campos indicados para calcular o cenário e liberar a decisão.','Fix the highlighted fields to calculate the scenario and enable a decision.')],
   [!economics||economics.eligible>0,t('Informe pelo menos 1 caso elegível por mês.','Enter at least 1 eligible case per month.')],
   [!economics||economics.inputs.adoptionPercent>0,t('Informe uma adesão acima de 0%.','Enter an adoption rate above 0%.')],
   [!economics||economics.inputs.netMinutesPerCase>=6,t('A expansão exige pelo menos 6 minutos de economia por caso.','Expansion requires at least 6 minutes saved per case.')],
   [!economics||economics.net>=0,t('O saldo de 12 meses está negativo. Confira o ganho de tempo, a adesão e os custos.','The 12-month balance is below zero. Check time savings, adoption and costs.')],
 ] as const
 const expansionBlockers=expansionChecks.filter(([met])=>!met)
 function download(){

   const report={version:'DEMO-01',edition,simulation:true,language:en?'en':'pt-BR',profile,source:{synthetic:true,online,processed:loaded,feed:'SIM-v1'},decisionRole:decision?'lawyer':null,
     cases:rows,weatherReview:{mode:weatherMode,cases:weatherCases},indicators,events,inputs:economics?inputs:null,economics,decision,eligible,
     limitations:t('Papéis fictícios. O histórico de trechos da aeronave está ausente e a causa continua indeterminada. A projeção de 12 meses é hipotética.','Roles are simulated. The aircraft’s sequence of flights is missing, so the cause remains undetermined. The 12-month projection is hypothetical.')}
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}))
   a.download='Flight-DEMO-01.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)
   say('Confira nos downloads do navegador o resumo dos dois casos e o histórico da sessão.','Check your browser downloads for the summary of both cases and the session history.')
 }
 function pause(){
   connect(!online);load(false);invalidate();log(online?'suspend':'restore')
   announce(online?['Fonte suspensa. Os dois casos estão retidos para conferência manual.','Feed paused. Both cases are on hold for manual checks.']:['Fonte restaurada. Selecione Processar fila para recuperar os dois casos.','Feed restored. Select Process queue to recover both cases.'])
 }
 function process(){
   log(!online?'blocked':loaded?'resend':'process')
   if(!online){say('A fila aguarda a fonte. Os dois casos continuam retidos. Restaure a fonte e tente de novo.','Processing is on hold. Both cases are still in the queue. Restore the feed, then try again.');return}
   load(true)
   if(loaded)say('Fila reenviada com os mesmos IDs. Nenhum caso foi duplicado.','Queue resent with the same IDs. No cases were duplicated.')
   else say('Dois casos processados. Confira a situação de cada vínculo na fila.','Both cases processed. Check each match in the queue.')
 }
 function handoff(next:boolean){
   role(next)
   announce(['',''])
   requestAnimationFrame(()=>title.current?.focus())
 }
 const d=(s:string)=>s===days[0]?t('30 jun','Jun 30'):s===days[1]?t('1 jul','Jul 1'):t('2 jul','Jul 2')
 const status=(s:string)=>s==='reviewed'?t('Revisado','Reviewed'):s==='ready'?t('Para revisão','Ready for review'):t('Retido','Held')
 const scenario=profile==='desk'?t('Escritório','Law firm'):t('Seguradora','Insurer')
 const verdict=(v:string)=>v==='expand'?t('Expandir','Expand'):v==='adjust'?t('Corrigir','Adjust'):t('Interromper','Stop')
 const queueNextStep=!online
   ? lawyer?t('Selecione Analista para restaurar a fonte.','Select Analyst to restore the feed.'):t('Restaure a fonte e processe a fila.','Restore the feed and process the queue.')
   : !loaded
   ? lawyer?t('Selecione Analista para processar a fila.','Select Analyst to process the queue.'):t('Processe a fila para consultar os registros de voo.','Process the queue to see the flight records.')
   : !flight
   ? lawyer?t('Selecione Analista para corrigir a data do T-801.','Select Analyst to correct the date on T-801.'):t('Use a data local do T-801 para corrigir o vínculo.','Use the local date on T-801 to correct the match.')
   : reviewed===2
   ? t('Os dois vínculos foram revisados. Vá a Impacto para comparar os custos.','Both matches have been reviewed. Go to Impact to compare costs.')
   : row.status==='reviewed'
   ? t('Este vínculo já foi revisado. Abra o outro caso para continuar.','This match has been reviewed. Open the other case to continue.')
   : lawyer?t('Compare o bilhete e o registro de voo antes de confirmar o vínculo.','Compare the ticket with the flight record before confirming the match.'):t('Selecione Advogado para revisar este vínculo.','Select Lawyer to review this match.')
 return <>
 <header><div className="brand"><img src="./mark.svg" alt="" width="48" height="36"/>Flight Evidence AI</div>
 <nav aria-label={t('Navegação principal','Main navigation')}>{(['home','queue','impact'] as const).map((p,i)=><button data-id={p} key={p} hidden={!!i&&!profile} aria-current={page===p?'page':undefined} onClick={()=>go(p)}>{[t('Início','Home'),t('Fila','Queue'),t('Impacto','Impact')][i]}</button>)}
 <button data-id="language" lang={en?'pt-BR':'en'} aria-label={en?'Português (Brasil)':'English'} onClick={language}>{en?'PT':'EN'}</button>
 {profile&&<button data-id="reset" aria-describedby="reset-impact" onClick={reset}>{t('Reiniciar','Reset')}</button>}</nav></header>
 <main>
 {profile&&<p id="reset-impact"><small>{t('Reiniciar apaga as alterações, as revisões, a decisão e o histórico da sessão. Os arquivos já baixados ficam no dispositivo.','Reset clears your changes, reviews, decision and session history. Files you’ve already downloaded stay on your device.')}</small></p>}
 <div className="bar"><b className="sim">{t('Simulação local','Local simulation')} · DEMO-01 · {edition}</b>
 {profile&&<><strong>{scenario}</strong><div className="roles">{t('Papel fictício','Simulated role')}
 <button data-id="analyst" aria-pressed={!lawyer} onClick={()=>{role(false);announce(['',''])}}>{t('Analista','Analyst')}</button>
 <button data-id="lawyer" aria-pressed={lawyer} onClick={()=>{role(true);announce(['',''])}}>{t('Advogado','Lawyer')}</button></div></>}</div>
 {page==='home'?<>
 <div className="cover"><section><h1 ref={title} tabIndex={-1}>{t('Atraso ou cancelamento','Which flight record fits the claim')}<em>?</em></h1>
 <p>{t('Aqui, o analista jurídico confere qual registro de voo corresponde ao bilhete. O SIM 4120 se repete em dias diferentes. Errar a data pode levar o advogado a anexar um cancelamento a um pedido por atraso.','Legal analysts use this tool to match tickets to flight records. SIM 4120 flies on different days. A date error could lead a lawyer to attach a cancellation record to a delay claim.')}</p>
 <p>{t('Nesta simulação, o advogado revisa dois casos fictícios e decide se vale ampliar o teste para reduzir o tempo gasto em novas conferências.','In this simulation, the lawyer reviews two fictional claims and decides whether to expand the pilot to test whether the team can spend less time rechecking records.')}</p>
 {profile?<button className="solid" onClick={()=>go('queue')}>{t('Voltar à fila','Return to queue')} →</button>:<div className="actions">
 <button className="solid" data-id="insurer" onClick={()=>start(true)}>{t('Abrir fila da seguradora','Open insurer queue')} →</button>
 <button data-id="desk" onClick={()=>start(false)}>{t('Abrir fila do escritório','Open law firm queue')} →</button></div>}
 <small>{profile?t('Para escolher outra organização, use Reiniciar.','Select Reset to choose a different organization.'):t('Projeção de 400 casos por mês na seguradora e 40 no escritório. A simulação não determina a causa.','Assume 400 claims a month for the insurer and 40 for the law firm. The simulation cannot establish the cause.')}</small></section><Poster en={en}/></div>
 <section className="intro"><h2>{t('Como investigar','How to investigate')}</h2><div className="steps">
 <p><b>{t('Analista','Analyst')}</b>{t('Suspenda a fonte e tente processar. Depois de restaurá-la, compare a data informada com o dia da partida no horário de Rio Branco.','Pause the feed and try to process the queue. Once the feed is back, compare the submitted date with the departure date in Rio Branco local time.')}</p>
 <p><b>{t('Advogado','Lawyer')}</b>{t('Confira se cada bilhete está ligado à operação certa. O registro pode sustentar a alegação. A causa exige outras provas.','Check that each ticket matches the right flight record. The record can support the claim. Establishing the cause requires more evidence.')}</p>
 <p><b>{t('Decisão','Decision')}</b>{t('Em Impacto, veja como tempo e custos mudam a projeção. Registre sua decisão e baixe os dois casos e o histórico da sessão em JSON.','Under Impact, see how time and costs change the projection. Record your decision and download both cases and the session history as JSON.')}</p></div></section>
 </>:<>
 <h1 className="inner" ref={title} tabIndex={-1}>{page==='queue'?t('Fila de investigação','Investigation queue'):t('Vale ampliar o piloto?','Should the pilot expand?')}</h1>
 <div className="info" role="status">{notice[en?1:0]}</div>
 {page==='queue'?<>
 <div className="bar controls"><strong>{t('Fonte fictícia','Synthetic feed')} · {online?t('Disponível','Available'):t('Suspensa','Paused')}</strong>
 {!lawyer?<div className="actions"><button data-id="pause" onClick={pause}>{online?t('Suspender fonte','Pause feed'):t('Restaurar fonte','Restore feed')}</button>
 <button className="solid" data-id="process" onClick={process}>{loaded?t('Reenviar fila','Resend queue'):t('Processar fila','Process queue')}</button></div>:<span>{t('No papel de Analista, você controla a fonte e processa a fila.','Select Analyst to control the feed or process the queue.')}</span>}</div>
 <div className="meters">{[t('Vínculos','Matched'),t('Retidos','Held'),t('Para revisão','Ready for review'),t('Revisados','Reviewed')].map((label,i)=><div key={i}>{label} <b>{[linked,2-linked,linked-reviewed,reviewed][i]}/2</b></div>)}</div>
 <div className="grid"><section>
 <div className="switch">{rows.map((r,i)=><button key={i} data-id={'case'+(i+1)} aria-pressed={selected===i} onClick={()=>{pick(i);announce(['',''])}}>{r.id} · {d(r.ticket.date)}<small>{status(r.status)}</small></button>)}</div>
 <h2>SIM 4120</h2>
 <p>Rio Branco (SBRB) → Brasília (SBBR)</p>
 <p>{t('Identificador da etapa do voo (DI)','Flight leg identifier (DI)')} · 0</p>
 <dl><dt>{t('Partida local no bilhete fictício','Local departure on fictional ticket')} {row.ticket.ticket}</dt><dd>{d(row.ticket.date)} 2025 · {t('23h00','23:00')} (Rio Branco, UTC−5)</dd>
 <dt>{t('Data informada','Submitted date')}</dt><dd>{d(days[1])} 2025 {row.correction&&<>→ {d(row.date)} 2025</>}</dd>
 <dt>{t('Alegação','Claim')}</dt><dd>{selected?t('Cancelamento','Cancellation'):t('Atraso ≥ 60 min','Delay ≥ 60 min')}</dd></dl>
 {!online?<p role="alert">{t('Fonte suspensa. Os registros de voo estão indisponíveis. Você ainda pode conferir os bilhetes manualmente.','Feed paused. Flight records are unavailable. You can still check the tickets manually.')}</p>:!loaded?null:
 !selected&&!fixed?<><p><mark>{t('Divergência de data','Date mismatch')}</mark> {t('O T-801 sai em 30 jun às 23h em Rio Branco, quando já é 1 jul às 04h em UTC. Buscar pela data em UTC traria o cancelamento de outro voo (ref. 12). Use o dia da partida em Rio Branco.','T-801 departs on Jun 30 at 23:00 in Rio Branco, which is Jul 1 at 04:00 UTC. Searching by UTC date would bring up the cancellation of a different flight (ref. 12). Use the departure date in Rio Branco.')}</p>
 {!lawyer&&<div className="fields">
 <label>{t('Data local da partida','Local departure date')}
 <select data-id="date" aria-invalid={date!==days[0]||undefined} aria-describedby={date!==days[0]?'date-error':undefined} value={date} onChange={e=>{edit(e.target.value);announce(['',''])}}><option value="">{t('Sem data','No date')}</option>{days.map(day=><option key={day} value={day}>{d(day)} 2025</option>)}</select></label>
 <label>{t('Fonte da correção','Evidence for the correction')}<select data-id="reason" value={reason} onChange={e=>justify(e.target.value)}><option value="">{t('Selecione a fonte','Select a source')}</option><option value="ticket">{t('Data local no bilhete T-801','Local date on ticket T-801')}</option></select></label>
 {date!==days[0]&&<span id="date-error" role="alert">{!date?t('Selecione uma data. O T-801 indica partida em 30 jun.','Select a date. T-801 shows a Jun 30 departure.'):date===days[2]?t('Sem voo nessa data. Selecione 30 jun, como consta no T-801.','The fictional feed has no flight on Jul 2. Select Jun 30, as shown on T-801.'):t('1 jul não confere com o T-801. Selecione 30 jun, dia da partida em Rio Branco.','Jul 1 doesn’t match T-801. Select Jun 30, the departure date in Rio Branco.')}</span>}
 <button className="solid" data-id="correct" disabled={date!==days[0]||reason!=='ticket'} onClick={()=>{fix(true);invalidate();log('correct',row.id,'T-801');say('Vínculo corrigido com o bilhete T-801 e o registro 11. Selecione Advogado para revisar.','T-801 matched to record 11 after the date correction. Select Lawyer to review it.')}}>{t('Corrigir vínculo','Correct match')}</button></div>}</>:null}
 {flight&&<><strong>{t('Operação simulada','Simulated operation')} · {t('ref.','ref.')} {flight.ref}</strong><dl>
 <dt>{t('Partida prevista','Scheduled departure')}</dt><dd>{flight.departure.replace('T',' ').replace('Z',' UTC')}</dd>
 <dt>{t('Chegada prevista','Scheduled arrival')}</dt><dd>{flight.arrival.replace('T',' ').replace('Z',' UTC')}</dd>
 <dt>{t('Chegada registrada','Recorded arrival')}</dt><dd>{flight.actual?.replace('T',' ').replace('Z',' UTC')||t('Voo cancelado. Sem horário de chegada.','Flight cancelled. No arrival time.')}</dd>
 </dl><WeatherPanel review={weatherCases[selected]} mode={weatherMode} select={selectWeatherMode} en={en}/></>}
 </section><aside><b>{row.id} · {status(row.status)}</b>
 <h2>{!flight?t('Vínculo pendente','Match pending'):row.delay===null?t('Voo cancelado','Flight cancelled'):'+'+row.delay+' min'}</h2>
 {flight&&<p>{row.delay===null?t('O registro 12 sustenta a alegação de cancelamento. Sem chegada registrada, não há atraso a calcular.','Record 12 supports the cancellation claim. There is no recorded arrival to calculate a delay.'):t('O registro 11 indica chegada às 08h11 UTC, 71 minutos depois das 07h previstas. Isso sustenta a alegação de atraso de pelo menos 60 minutos.','Record 11 shows an arrival at 08:11 UTC, 71 minutes after the scheduled time of 07:00. That supports the claim of a delay of at least 60 minutes.')}</p>}
 <p><strong>{t('Causa indeterminada','Cause undetermined')}</strong><br/>{t('Falta a rotação da aeronave, ou seja, o histórico de trechos feitos pelo mesmo avião.','The aircraft rotation is missing. It would show which flights the same aircraft operated.')}</p>
 <p>{queueNextStep}</p>
 {!lawyer&&flight&&<button className="light" onClick={()=>handoff(true)}>{t('Revisar como advogado','Review as lawyer')} →</button>}
 {lawyer&&!flight&&<button className="light" onClick={()=>handoff(false)}>{t('Voltar como analista','Return as analyst')} →</button>}
 <button data-id="review" hidden={!lawyer} disabled={!lawyer||!flight||approved[selected]} onClick={()=>{
 approve(approved.map((v,i)=>v||selected===i));invalidate();log('review',row.id,String(row.revision));say(`Vínculo do ${row.ticket.ticket} com o registro ${flight?.ref} confirmado.`,`Match confirmed between ${row.ticket.ticket} and record ${flight?.ref}.`)
 }}>{t('Confirmar vínculo','Confirm match')}</button>
 {lawyer&&approved[selected]&&flight&&<button onClick={()=>{approve(approved.map((v,i)=>selected===i?false:v));log('withdraw',row.id);invalidate();say(`O vínculo do ${row.ticket.ticket} voltou para revisão.`,`The match for ${row.ticket.ticket} is ready for review again.`)}}>{t('Retirar revisão','Withdraw review')}</button>}
 {reviewed===2?<button className="light" onClick={()=>go('impact')}>{t('Avaliar impacto','Assess impact')} →</button>:lawyer&&row.status==='reviewed'&&<button className="light" onClick={()=>{pick(1-selected);announce(['',''])}}>{t('Ver outro caso','See other case')} →</button>}
 </aside></div></>:<>
 <Cost inputs={inputs} en={en} insurer={profile==='insurer'} change={v=>{change(v);invalidate();announce(['',''])}}/>
 <aside className="decision"><h2>{t('Decisão do piloto','Pilot decision')}</h2>
 <p>{reviewed}/2 {t('vínculos revisados','matches reviewed')} · {online?t('Fonte disponível','Feed available'):t('Fonte suspensa','Feed paused')}</p>
 <p>{t('Corrigir e Interromper ficam disponíveis no papel de Advogado com premissas válidas. Para Expandir, a simulação também exige fonte disponível, os dois vínculos revisados, volume e adesão acima de zero, ganho de pelo menos 6 minutos por caso e saldo de 12 meses igual ou superior a zero.','As Lawyer, you can choose Adjust or Stop once the assumptions are valid. To choose Expand, the simulation also requires an available feed, two reviewed matches, case volume and adoption above zero, at least 6 minutes saved per case and a 12-month balance of zero or more.')}</p>
 <div className="actions">{(['expand','adjust','stop'] as const).map(v=><button key={v} data-id={v} aria-pressed={decision===v} disabled={!allowed||v==='expand'&&!eligible} onClick={()=>{decide(v);log(v);announce(['',''])}}>{verdict(v)}</button>)}</div>
 <div role="status" aria-atomic="true">
 {decision&&<p>{decision==='expand'
   ? t('Você registrou a decisão de expandir o ensaio com novos casos fictícios.','You recorded a decision to expand the exercise with more fictional cases.')
   : decision==='adjust'
   ? t('Você registrou a decisão de corrigir premissas ou vínculos e repetir o ensaio.','You recorded a decision to adjust assumptions or matches and repeat the exercise.')
   : t('Você registrou a decisão de interromper o ensaio e manter a conferência manual.','You recorded a decision to stop the exercise and keep manual checks.')}</p>}
 {expansionBlockers.length>0?<><p>{t('O que falta para expandir','What’s needed to expand')}</p>
 <ul>{expansionBlockers.map(([,message])=><li key={message}>{message}</li>)}</ul></>:!decision&&<p>{t('Os requisitos para expandir foram atendidos. Escolha a ação para o ensaio.','All requirements for expansion are met. Choose what to do with the exercise.')}</p>}
 </div>
 <button data-id="export" className="light" onClick={download}>{t('Baixar resumo JSON','Download JSON summary')} ↓</button>
 <small>{t('Inclui os dois casos e o histórico da sessão.','Includes both cases and the session history.')} {!economics&&t('Com os campos inválidos, o arquivo vem sem as premissas e os cálculos.','With invalid fields, the file omits the assumptions and calculations.')}</small></aside></>}
 <details><summary>{t('Histórico da sessão','Session history')} · {events.length}</summary>
 <ol>{events.map((item,i)=><li key={i}>{item.role==='analyst'?t('Analista','Analyst'):t('Advogado','Lawyer')} · {item.caseId} {({
 invalidate:t('Decisão anterior invalidada','Previous decision invalidated'),start:t('Cenário aberto','Scenario opened'),suspend:t('Fonte suspensa','Feed paused'),restore:t('Fonte restaurada','Feed restored'),blocked:t('Fila retida sem fonte','Queue on hold without the feed'),process:t('Fila processada','Queue processed'),resend:t('Fila reenviada sem duplicatas','Queue resent without duplicates'),review:t('Vínculo confirmado','Match confirmed'),correct:t('Data corrigida com o bilhete T-801','Date corrected using ticket T-801'),withdraw:t('Revisão retirada','Review withdrawn')
 } as Record<string,string>)[item.type]||verdict(item.type)}</li>)}</ol></details>
 </>}
 <details><summary>{t('Método, limites e privacidade','Method, limits and privacy')}</summary>
 <p>{t('A demonstração compara companhia, número do voo, dígito identificador da etapa (DI), aeroportos na ordem do trajeto e data local da partida. Depois de restaurar a fonte, processe a fila para recuperar os mesmos casos. Os vínculos reaparecem com as revisões feitas antes da falha. Registre novamente a decisão, pois ela é invalidada quando a fonte é suspensa.','The demo matches the airline, flight number, flight leg identifier (DI), airports in route order and local departure date. After restoring the feed, process the queue to recover the same cases. Matches return with the reviews completed before the outage. Record the decision again because pausing the feed clears it.')}</p>
 <p>{t('Os dois casos, os registros de voo e as observações de vento são fictícios. A DEMO-01 calcula os resultados nesta aba sem transmitir suas entradas. Os papéis são simulados e dispensam cadastro. Recarregar a página limpa a sessão. A API da versão 2.1 exige instalação local. O ensaio de recuperação de banco de dados também roda separadamente.','Both cases, the flight records and the wind observations are fictional. DEMO-01 calculates results in this tab without sending your inputs. The simulated roles require no account. Reloading the page clears your session. The version 2.1 API requires local setup. The database recovery exercise also runs separately.')}</p>
 </details></main>
 <footer><div className="ribbon">{colors.map((_,i)=><i key={i}/>)}</div>
 <b>Maria Beatriz Paschoal</b> · {t('Dados sintéticos','Synthetic data')}
 <div className="actions"><a href="../">{t('Investigação de voos 2.1','Flight investigation 2.1')}</a><a href="../demo-01/">DEMO-01 (1.0)</a><a href="../demo-01-v1-1/">DEMO-01 (1.1)</a><a href="../demo-01-v1-2/">DEMO-01 (1.2)</a><a href={source+'/demo'}>{t('Código','Code')}</a>
 <a href={source+'/demo#readme'}>{t('Método e instalação','Method and setup')}</a><a href={source.replace('/tree/','/blob/')+'/CREDITS.md'}>{t('Créditos','Credits')}</a><a href="./licenses.txt">{t('Licenças','Licenses')}</a></div></footer>
 </>
}
createRoot(document.getElementById('root')!).render(<App/>)
