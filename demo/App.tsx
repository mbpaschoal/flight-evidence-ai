import {useState,useEffect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {Cost,defaults,calculate} from './Cost'

const source='https://github.com/mbpaschoal/flight-evidence-ai/tree/demo-01'
const days=['2025-06-30','2025-07-01','2025-07-02']
const tickets=days.slice(0,2).map((date,i)=>({id:String(i+1),ticket:'T-'+(801+i),date,claim:i?'cancelled':'delay60',carrier:'SIM',number:'4120',di:'0',origin:'SBRB',destination:'SBBR'}))
const flights=tickets.map(({date,carrier,number,di,origin,destination},i)=>({
 carrier,number,di,origin,destination,date,ref:11+i,departure:i?'2025-07-02T04:00Z':'2025-07-01T04:00Z',
 arrival:i?'2025-07-02T07:00Z':'2025-07-01T07:00Z',actual:i?null:'2025-07-01T08:11Z',operation:i?'cancelled':'operated',
 weather:i?null:{ref:33,station:'SBRB',at:'2025-07-01T03:50Z',windKmh:12}
}))
const colors=['#eb215c','#fc7115','#ffbb05','#03a366','#1665dc','#8037cd']
function Poster(){
 return <svg viewBox="0 0 620 425" className="poster" aria-hidden="true">
 <circle cx="344" cy="207" r="192" fill="#ffe075"/>
 {colors.map((color,i)=><path key={i} stroke={color} strokeWidth="12" fill="none" d={'M-8 '+(337+i*12)+' C236 '+(337+i*12)+' 336 '+(20+i*12)+' 635 '+(20+i*12)}/>)}
 <g transform="rotate(-10 320 210)">
 <rect x="111" y="109" width="412" height="202" rx="20" fill="#18203a"/>
 <rect x="101" y="96" width="412" height="202" rx="20" fill="#fffdf3" stroke="#18203a" strokeWidth="4"/>
 <path d="M392 98V296" stroke="#18203a" strokeWidth="2" strokeDasharray="7 6"/>
 <g fill="#18203a" fontWeight="850">
 <text x="129" y="141" fontSize="21">SIM 4120</text><text x="294" y="141" fontSize="21">23h00</text>
 <text x="125" y="216" fontSize="43">RBR</text><text x="279" y="216" fontSize="43">BSB</text>
 <text x="128" y="268" fontSize="23">30 JUN</text><text x="274" y="268" fontSize="23">01 JUL</text>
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
function Session({en,language,reset}:{en:boolean,language:()=>void,reset:()=>void}){
 const t=(pt:string,english:string)=>en?english:pt
 const [page,setPage]=useState<Page>('home'), [profile,choose]=useState<'desk'|'insurer'|null>(null)
 const [lawyer,role]=useState(false), [selected,pick]=useState(0), [online,connect]=useState(true)
 const [loaded,load]=useState(false), [fixed,fix]=useState(false), [date,edit]=useState(days[1]),[reason,justify]=useState('')
 const [approved,approve]=useState([false,false]),[events,record]=useState<Entry[]>([])
 const [inputs,change]=useState(defaults(false)),[decision,decide]=useState<Decision|null>(null)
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
 const reviewed=rows.filter(r=>r.status==='reviewed').length, linked=rows.filter(r=>r.evidence).length
 const indicators={total:2,linked,reviewed,held:2-linked,ready:linked-reviewed}
 const economics=calculate(inputs,profile==='insurer')
 const eligible=!!economics&&economics.eligible>0&&economics.net>=0&&economics.inputs.adoptionPercent>0&&economics.inputs.netMinutesPerCase>=6&&reviewed===2&&online
 const allowed=lawyer&&!!economics
 function download(){

   const report={version:'DEMO-01',simulation:true,language:en?'en':'pt-BR',profile,source:{synthetic:true,online,processed:loaded,feed:'SIM-v1'},decisionRole:decision?'lawyer':null,
     cases:rows,indicators,events,inputs:economics?inputs:null,economics,decision,eligible,
     limitations:t('Papéis fictícios. Sem rotação ou causa comprovada. Projeção anual hipotética.','Fictional roles. No rotation or established cause. Hypothetical yearly projection.')}
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}))
   a.download='Flight-DEMO-01.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)
   say('Resumo gerado neste dispositivo.','Summary generated on this device.')
 }
 function pause(){
   connect(!online);load(false);invalidate();log(online?'suspend':'restore')
   announce(online?['Fonte suspensa. Dois casos retidos para conferência manual.','Feed paused. Two cases held for manual review.']:['Fonte restaurada. Reprocesse os dois IDs.','Feed restored. Reprocess both IDs.'])
 }
 function process(){
   log(!online?'blocked':loaded?'resend':'process')
   if(!online){say('Sem fonte. IDs preservados na fila manual.','No feed. IDs retained for manual handling.');return}
   load(true)
   if(loaded)say('Reenvio conferido. Mesmos dois IDs, sem duplicação.','Replay checked. Same two IDs, no duplicates.')
   else say('Dois pedidos processados. Confira os vínculos.','Two requests processed. Check the matches.')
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
 return <>
 <header><div className="brand"><img src="./mark.svg" alt="" width="48" height="36"/>Flight Evidence AI</div>
 <nav>{(['home','queue','impact'] as const).map((p,i)=><button data-id={p} key={p} hidden={!!i&&!profile} aria-current={page===p?'page':undefined} onClick={()=>go(p)}>{[t('Início','Home'),t('Fila','Queue'),t('Impacto','Impact')][i]}</button>)}
 <button data-id="language" lang={en?'pt':'en'} onClick={language}>{en?'PT':'EN'}</button>
 {profile&&<button data-id="reset" onClick={reset}>{t('Reiniciar','Reset')}</button>}</nav></header>
 <main>
 <div className="bar"><b className="sim">{t('Simulação local','Local simulation')} · DEMO-01</b>
 {profile&&<><strong>{scenario}</strong><div className="roles">{t('Papel fictício','Simulated role')}
 <button data-id="analyst" aria-pressed={!lawyer} onClick={()=>{role(false);announce(['',''])}}>{t('Analista','Analyst')}</button>
 <button data-id="lawyer" aria-pressed={lawyer} onClick={()=>{role(true);announce(['',''])}}>{t('Advogado','Lawyer')}</button></div></>}</div>
 {page==='home'?<>
 <div className="cover"><section><h1 ref={title} tabIndex={-1}>{t('Dois dias, o mesmo número','Two days, one flight number')}<em>.</em></h1>
 <p>{t('O SIM 4120 atrasou ou foi cancelado? Ajude a equipe jurídica a conferir dois bilhetes, recuperar uma fonte e decidir se vale ampliar o piloto.','Was SIM 4120 delayed or cancelled? Help the legal team check two tickets, recover a feed and decide whether to expand the pilot.')}</p>
 {profile?<button className="solid" onClick={()=>go('queue')}>{t('Voltar à fila','Return to queue')} →</button>:<div className="actions">
 <button className="solid" data-id="insurer" onClick={()=>start(true)}>{t('Seguradora','Insurer')} · 400 →</button>
 <button data-id="desk" onClick={()=>start(false)}>{t('Escritório','Law firm')} · 40 →</button></div>}
 <small>{profile?t('Reinicie para trocar de organização.','Reset to switch organizations.'):t('Escolha um cenário pelo volume mensal de casos.','Choose a scenario by monthly case volume.')}</small></section><Poster/></div>
 <section className="intro"><h2>{t('Como investigar','How to investigate')}</h2><div className="steps">
 <p><b>{t('Analista','Analyst')}</b>{t('Suspenda a fonte, tente processar e recupere a fila. Compare a data digitada com a partida local no bilhete.','Pause the feed, try processing and recover the queue. Compare the entered date with the local departure on the ticket.')}</p>
 <p><b>{t('Advogado','Lawyer')}</b>{t('Confira cada vínculo. O horário registrado pode confirmar um atraso. A causa continua em aberto.','Review each match. Recorded times can confirm a delay. Its cause remains open.')}</p>
 <p><b>{t('Decisão','Decision')}</b>{t('Teste custos e adesão em Impacto. Escolha o próximo passo e baixe seu resumo.','Test costs and adoption under Impact. Choose a next step and download your summary.')}</p></div></section>
 </>:<>
 <h1 className="inner" ref={title} tabIndex={-1}>{page==='queue'?t('Fila de investigação','Investigation queue'):t('Vale ampliar o piloto?','Should the pilot expand?')}</h1>
 <div className="info" role="status">{notice[en?1:0]}</div>
 {page==='queue'?<>
 <div className="bar controls"><strong>{t('Fonte fictícia','Synthetic feed')} · {online?t('Disponível','Available'):t('Suspensa','Paused')}</strong>
 {!lawyer?<div className="actions"><button data-id="pause" onClick={pause}>{online?t('Suspender fonte','Pause feed'):t('Restaurar fonte','Restore feed')}</button>
 <button className="solid" data-id="process" onClick={process}>{loaded?t('Reenviar fila','Replay queue'):t('Processar fila','Process queue')}</button></div>:<span>{t('A fonte é gerida pelo analista.','The analyst manages the feed.')}</span>}</div>
 <div className="meters">{[t('Vínculos','Matched'),t('Retidos','Held'),t('Para revisão','Ready for review'),t('Revisados','Reviewed')].map((label,i)=><div key={i}>{label} <b>{[linked,2-linked,linked-reviewed,reviewed][i]}/2</b></div>)}</div>
 <div className="grid"><section>
 <div className="switch">{rows.map((r,i)=><button key={i} data-id={'case'+(i+1)} aria-pressed={selected===i} onClick={()=>{pick(i);announce(['',''])}}>{r.id} · {d(r.ticket.date)}<small>{status(r.status)}</small></button>)}</div>
 <h2>SIM 4120 · DI 0</h2>
 <p>Rio Branco (SBRB) → Brasília (SBBR)</p>
 <dl><dt>{t('Bilhete sintético','Synthetic ticket')} {row.ticket.ticket}</dt><dd>{d(row.ticket.date)} 2025 · 23h00 (UTC−5)</dd>
 <dt>{t('Data informada','Submitted date')}</dt><dd>{d(days[1])} 2025 {row.correction&&<>→ {d(row.date)} 2025</>}</dd>
 <dt>{t('Alegação','Claim')}</dt><dd>{selected?t('Cancelamento','Cancellation'):t('Atraso ≥ 60 min','Delay ≥ 60 min')}</dd></dl>
 {!online?<p role="alert">{t('Fonte suspensa. Confira os bilhetes manualmente e preserve os IDs.','Feed paused. Check tickets manually and retain both IDs.')}</p>:!loaded?<p>{t('Processe a fila como analista para consultar os registros.','Process the queue as analyst to inspect the records.')}</p>:
 !selected&&!fixed?<><p><mark>{t('Divergência de data','Date mismatch')}</mark> {t('A busca por 1 jul encontra o cancelamento do outro dia (ref. 12). Confira a partida local do bilhete T-801.','Jul 1 matches the cancellation on the other day (ref. 12). Check the local departure on ticket T-801.')}</p>
 {!lawyer&&<div className="fields">
 <label>{t('Data local da partida','Local departure date')}
 <select data-id="date" value={date} onChange={e=>{edit(e.target.value);announce(['',''])}}><option value="">{t('Sem data','No date')}</option>{days.map(day=><option key={day} value={day}>{d(day)} 2025</option>)}</select></label>
 <label>{t('Justificativa','Reason')}<select data-id="reason" value={reason} onChange={e=>justify(e.target.value)}><option value="">{t('Escolha a prova','Choose evidence')}</option><option value="ticket">{t('Data local no bilhete T-801','Local date on ticket T-801')}</option></select></label>
 {date!==days[0]&&<span role="alert">{!date?t('Selecione uma data.','Select a date.'):date===days[2]?t('Sem voo nessa data.','No flight on this date.'):t('A data não confere com o bilhete.','Date does not match ticket.')}</span>}
 <button className="solid" data-id="correct" disabled={date!==days[0]||reason!=='ticket'} onClick={()=>{fix(true);invalidate();log('correct',row.id,'T-801');say('Vínculo corrigido pelo bilhete. Troque para advogado para revisar.','Match corrected using the ticket. Switch to lawyer to review.')}}>{t('Corrigir vínculo','Correct match')}</button></div>}</>:null}
 {flight&&<><strong>{t('Operação simulada','Simulated operation')} · {t('ref.','ref.')} {flight.ref}</strong><dl>
 <dt>{t('Partida prevista','Scheduled departure')}</dt><dd>{flight.departure.replace('T',' ').replace('Z',' UTC')}</dd>
 <dt>{t('Chegada prevista','Scheduled arrival')}</dt><dd>{flight.arrival.replace('T',' ').replace('Z',' UTC')}</dd>
 <dt>{t('Chegada real','Actual arrival')}</dt><dd>{flight.actual?.replace('T',' ').replace('Z',' UTC')||t('Ausente · cancelado','Missing · cancelled')}</dd>
 </dl>{flight.weather?<p>{t('Vento na origem','Wind at origin')} · 12 km/h · 03:50 UTC · {t('ref. 33, 1 jul','ref. 33, Jul 1')}</p>:<p>{t('Sem observação meteorológica.','No weather observation.')}</p>}</>}
 </section><aside><b>{row.id} · {status(row.status)}</b>
 <h2>{!flight?t('Vínculo pendente','Match pending'):row.delay===null?t('Voo cancelado','Flight cancelled'):'+'+row.delay+' min'}</h2>
 <p>{!flight?effective?t('Corrija a data pelo bilhete antes da revisão.','Correct the date using the ticket before review.'):t('Aguarde a fonte e confira a data local antes de concluir.','Wait for the feed and verify the local date before concluding.'):row.delay===null?t('Atraso não aplicável. O registro confirma o cancelamento.','Delay not applicable. The record confirms cancellation.'):t('A chegada foi 71 minutos depois do previsto. O registro sustenta a alegação de atraso.','Arrival was 71 minutes after schedule. The record supports the delay claim.')}</p>
 <p><strong>{t('Causa indeterminada','Cause undetermined')}</strong><br/>{t('Falta a rotação da aeronave. O vento não explica, sozinho, o que aconteceu.','Aircraft rotation is missing. Wind alone cannot establish what happened.')}</p>
 <p>{lawyer?reviewed===2?t('Ambos revisados. Compare os custos.','Both reviewed. Compare costs.'):t('Confirme somente a correspondência dos registros.','Confirm only the record match.'):t('Mude para advogado para revisar cada caso.','Switch to lawyer to review each case.')}</p>
 {!lawyer&&flight&&<button className="light" onClick={()=>handoff(true)}>{t('Revisar como advogado','Review as lawyer')} →</button>}
 {lawyer&&!flight&&<button className="light" onClick={()=>handoff(false)}>{t('Voltar como analista','Return as analyst')} →</button>}
 <button data-id="review" hidden={!lawyer} disabled={!lawyer||!flight||approved[selected]} onClick={()=>{
 approve(approved.map((v,i)=>v||selected===i));invalidate();log('review',row.id,String(row.revision));say('Revisão registrada para '+row.id+'.','Review recorded for '+row.id+'.')
 }}>{t('Confirmar vínculo','Confirm match')}</button>
 {lawyer&&approved[selected]&&flight&&<button onClick={()=>{approve(approved.map((v,i)=>selected===i?false:v));log('withdraw',row.id);invalidate();say('Revisão retirada.','Review withdrawn.')}}>{t('Retirar revisão','Withdraw review')}</button>}
 {reviewed===2?<button className="light" onClick={()=>go('impact')}>{t('Avaliar impacto','Assess impact')} →</button>:lawyer&&row.status==='reviewed'&&<button className="light" onClick={()=>{pick(1-selected);announce(['',''])}}>{t('Ver outro caso','See other case')} →</button>}
 </aside></div></>:<>
 <Cost inputs={inputs} en={en} insurer={profile==='insurer'} change={v=>{change(v);invalidate();announce(['',''])}}/>
 <aside className="decision"><h2>{t('Decisão do piloto','Pilot decision')}</h2>
 <p>{reviewed}/2 {t('revisados','reviewed')} · {online?t('Fonte disponível','Feed available'):t('Fonte suspensa','Feed paused')}</p>
 <p>{t('Para expandir a simulação, o advogado precisa dos dois vínculos revisados, fonte ativa, volume e adesão positivos, ganho de pelo menos 6 min por caso e saldo anual não negativo.','To expand this simulation, the lawyer needs both matches reviewed, an active feed, positive volume and adoption, at least 6 minutes saved per case and a nonnegative annual balance.')}</p>
 <div className="actions">{(['expand','adjust','stop'] as const).map(v=><button key={v} data-id={v} aria-pressed={decision===v} disabled={!allowed||v==='expand'&&!eligible} onClick={()=>{decide(v);log(v);announce(['',''])}}>{verdict(v)}</button>)}</div>
 <p role="status">{!lawyer?t('Selecione Advogado para decidir.','Select Lawyer to decide.'):decision==='expand'?t('Expandir somente o ensaio com novos casos fictícios.','Expand the exercise with more fictional cases only.'):decision==='adjust'?t('Corrigir premissas ou vínculos e repetir o ensaio.','Adjust assumptions or matches and repeat the exercise.'):decision==='stop'?t('Interromper o piloto e manter a conferência manual.','Stop the pilot and retain manual checks.'):eligible?t('Expansão elegível. Escolha uma ação.','Eligible to expand. Choose an action.'):t('Expansão bloqueada. Confira a fila e as premissas.','Expansion blocked. Check queue and assumptions.')}</p>
 <button data-id="export" className="light" onClick={download}>{t('Baixar resumo JSON','Download JSON summary')} ↓</button>
 <small>{!economics?t('Premissas inválidas. O arquivo omitirá os cálculos.','Invalid assumptions. The file will omit calculations.'):t('O download permanece no dispositivo após reiniciar.','The download stays on your device after reset.')}</small></aside></>}
 <details><summary>{t('Histórico da sessão','Session history')} · {events.length}</summary>
 <ol>{events.map((item,i)=><li key={i}>{item.role==='analyst'?t('Analista','Analyst'):t('Advogado','Lawyer')} · {item.caseId} {({
 invalidate:t('Decisão anterior invalidada','Previous decision invalidated'),start:t('Cenário aberto','Scenario opened'),suspend:t('Fonte suspensa','Feed paused'),restore:t('Fonte restaurada','Feed restored'),blocked:t('Processamento bloqueado','Processing blocked'),process:t('Fila processada','Queue processed'),resend:t('Reenvio sem duplicar','Replay without duplicates'),review:t('Vínculo revisado','Match reviewed'),correct:t('Data corrigida por T-801','Date corrected using T-801'),withdraw:t('Revisão retirada','Review withdrawn')
 } as Record<string,string>)[item.type]||verdict(item.type)}</li>)}</ol></details>
 </>}
 <details><summary>{t('Método, limites e privacidade','Method, limits and privacy')}</summary>
 <p>{t('A aba compara empresa, número, DI, rota e dia local da partida em dois exemplos fictícios. Ao restaurar a fonte, reprocesse os mesmos IDs. Revisões anteriores voltam somente para as mesmas evidências fixas.','The tab checks carrier, number, DI, route and local departure day for two fictional examples. After restoring the feed, reprocess the same IDs. Earlier reviews return only for the same fixed evidence.')}</p>
 <p>{t('Cálculos e recuperação são simulados na aba. Os papéis não autenticam pessoas. Não há envio de entradas. Recarregar ou reiniciar limpa a sessão. A API histórica exige instalação local. O ensaio de banco de dados é separado e não roda aqui.','Calculations and recovery are simulated in this tab. Roles do not authenticate users. Inputs stay here. Reload or reset clears the session. The historical API requires local installation. The separate database exercise does not run here.')}</p>
 </details></main>
 <footer><div className="ribbon">{colors.map((_,i)=><i key={i}/>)}</div>
 <b>Maria Beatriz Paschoal</b> · {t('Dados sintéticos','Synthetic data')}
 <div className="actions"><a href="../">{t('Histórico 2.1','History 2.1')}</a><a href={source+'/demo'}>{t('Código','Code')}</a>
 <a href={source+'/demo#readme'}>{t('Método e instalação','Method and setup')}</a><a href={source.replace('/tree/','/blob/')+'/CREDITS.md'}>{t('Créditos','Credits')}</a><a href="./licenses.txt">{t('Licenças','Licenses')}</a></div></footer>
 </>
}
createRoot(document.getElementById('root')!).render(<App/>)
