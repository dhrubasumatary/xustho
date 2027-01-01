import { PLAN_VERSION } from '../engine/evaluate'
import { Mark, DemoPhone, Delivery } from './Consult';
import { Art, Report, LocalPicker } from './Art';
import { useEffect, useState, useRef } from 'react';
import { rules } from '../engine';
import type { Answers, EvalResult, Plan, PlanLine } from '../engine/types';
import {
  COMMON, EMPTY_UI, evalAfterMeasures, evalFull, evalPartial, fromAnswers, groupDef, loadTestPatient, P03_FREQ, P03_ITEMS, PAGES, stages, pageScreens, qdef,
  SCREENS, tickLabel, TEST_ROWS, type TickState, type UiState,
} from './model';
import { offline, PastVisits, useSaveVisit, VisitView, type SavedRow } from './saved';
import { allHits, flagSource, LEVEL_WORD, lineSource, OFF_WHY, plain, SHORT, triggers } from './why';

// The visit remains editable when a safety finding is raised.
// Every tap is kept on this device; reload or reopen always lands on Home with a Continue card.
type Screen = 'start' | 'patient' | 'page' | 'plan' | 'past' | 'visit';
const VISIT_SCREENS: Screen[] = ['patient', 'page', 'plan'];
import { type LineState, type Change, reconcile, excluded, blocked, reviewText, downloadReview } from './review'
interface Visit {
  screen: Screen;
  at?: string; // current page id
  ui: UiState;
  phone?: string;
  reason?: string;
  approvedVersion?: string;
  lines: Record<string, LineState>;
  note: string;
  approved: boolean;
  saveToken?: string;
  savedId?: string;
  viewId?: string;
  /** Where the doctor was when the app was closed or reloaded; Home offers Continue. */
  resume?: { screen: Screen; at?: string };
  /** "Edit again" of a saved visit: approving saves a new copy. */
  editOf?: string;
}

const draftKey = 'xustho.visit';
const EMPTY: Visit = { screen: 'start', ui: EMPTY_UI, lines: {}, note: '', approved: false };
const DEMO_PIDS = ['TP27', 'TP26', 'TP03'];
export const PREVIEW_NOTE = 'Preview. Test patients only, do not enter a real person. Draft, not medically reviewed.';
const OPT: Record<string, string> = { yes: COMMON.yes, no: COMMON.no, notsure: COMMON.notsure };
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const optLabel = (q: { labels?: Record<string, string> } | undefined, code: string) => cap(q?.labels?.[code] ?? OPT[code] ?? code);
const ALL_DONE = ['patient', ...SCREENS.map((s) => s.id)];

/** A visit is unfinished when something was entered and it has not been finished. */
const unfinished = (v: Visit) => !!v.resume && (v.ui.done.length > 0 || !!v.ui.v.name || !!v.ui.v.S04 || !!v.ui.v.S05);
const whereName = (r?: { screen: Screen; at?: string }) =>
  !r ? '' : r.screen === 'page' ? PAGES.find((p) => p.id === r.at)?.title ?? 'a question' : r.screen === 'patient' ? 'Patient' : 'Plan';

function load(KEY:string): Visit {
  try {
    const hash = /^#\/visit\/(\w+)/.exec(location.hash);
    const raw = localStorage.getItem(KEY);
    const v: Visit = raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY;
    if(v.approved && v.approvedVersion!==PLAN_VERSION) {v.approved=false;v.savedId=undefined}
    if (String(v.screen)==='print') v.screen='plan'
    if (String(v.resume?.screen)==='print') v.resume={screen:'plan'}
    // Never drop silently into an old visit: keep where it was, land on Home.
    const resume = VISIT_SCREENS.includes(v.screen) ? { screen: v.screen, at: v.at } : v.resume;
    const base = { ...v, saveToken: undefined, resume, screen: 'start' as Screen };
    return hash ? { ...base, screen: 'visit', viewId: hash[1] } : base;
  } catch {
    return EMPTY;
  }
}

// Audit finding 9: the "after your doctor's OK" prefix is not shown; the doctor approving is that OK.
export const lineText = (l: PlanLine) =>
  l.text +
  (l.params && (l.params.work || l.params.sleep) ? ` (work ${l.params.work ?? '?'}, sleep ${l.params.sleep ?? '?'})` : '');

export default function App({accountId,onSignOut}:{accountId?:string;onSignOut?:()=>void}={}) {
  const KEY=accountId?draftKey+'.'+accountId:draftKey



  const [v, setV] = useState<Visit>(()=>load(KEY));
  const phone=v.phone??''
  const setPhone=(phone:string)=>setV(p=>({...p,phone}))
  const [storageFailed,setStorageFailed]=useState(false);
  const [saved, setSaved] = useState(false);
  const [note, setNote] = useState(false);
  const [ask, setAsk] = useState<null | { then: () => void }>(null); // "Discard <name>'s unfinished visit?"

  const save = useSaveVisit();

  // Every change is kept on this device. While a visit is open, `resume` follows it.
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { setStorageFailed(true); } }, [v]);
  useEffect(() => {
    if (v.screen === 'visit' && v.viewId) history.replaceState(null, '', `#/visit/${v.viewId}`);
    else if (location.hash) history.replaceState(null, '', location.pathname);
  }, [v.screen, v.viewId]);

  const flash = () => { setSaved(true); window.setTimeout(() => setSaved(false), 1000); };
  const u = v.ui;
  const unanswered=['S01a','S01b','S01c','S02a','S02b','S02c','S03'].filter(id=>{
    const answer=u.t[id]
    return !answer || (Array.isArray(answer) && !answer.length)
  })
  const missed=PAGES.filter(p=>pageScreens(p,u).some(id=>!u.done.includes(id)))
  useEffect(()=>{document.querySelector('.index [aria-current]')?.scrollIntoView({block:'nearest'})},[v.at,v.screen])
  const pageIdx = PAGES.findIndex((p) => p.id === v.at);
  const stage=stages.filter(x=>x.start<=pageIdx).pop()
  const page = pageIdx >= 0 ? PAGES[pageIdx] : undefined;
  const name = (u.v.name as string) || 'No name';
  const who = `${name} · ${u.v.S04 ?? '?'} · ${u.v.S05 ? optLabel(qdef('S05'), u.v.S05) : '?'}`;

  const setUi = (f: (x: UiState) => UiState) => {
    setV(p=>{
      const ui=f(p.ui)
      // A previous add-back must not silently defeat a new exclusion.
      const lines={...p.lines}
      if(Object.keys(lines).length){
        const before=evalFull(p.ui).plan?.lines??[]
        for(const line of evalFull(ui).plan?.lines??[]){
          const previous=before.find(l=>l.id===line.id)
          if(line.off && line.off!==previous?.off && lines[line.id]?.removed===false)
            lines[line.id]={...lines[line.id],removed:undefined}
        }
      }
      return {...p,ui,lines,approved:false,savedId:undefined,saveToken:undefined}
    })
    flash()
  };
  const setVal = (k: string, val: unknown) => setUi((x) => ({ ...x, v: { ...x.v, [k]: val } }));
  const setTicks = (k: string, val: TickState | undefined) => setUi((x) => ({ ...x, t: { ...x.t, [k]: val } }));
  const go = (screen: Screen, at?: string) => {
    setV((p) => {
      const nat = at ?? p.at;
      return { ...p, screen, at: nat, resume: VISIT_SCREENS.includes(screen) ? { screen, at: nat } : p.resume };
    });
    requestAnimationFrame(()=>{
      window.scrollTo(0,0)
      document.querySelector<HTMLElement>('main')?.focus({preventScroll:true})
    })
  };
  /** Ask once before throwing away an unfinished visit. */
  const guard = (then: () => void) => {
    if (!unfinished(v)) return then();
    setAsk({ then });
    setV((p) => ({ ...p, screen: 'start' })); // the question shows on Home
    window.scrollTo(0, 0);
  };
  const begin = (ui: UiState, screen: Screen, extra: Partial<Visit> = {}) => {
    try { localStorage.removeItem(KEY); } catch { setStorageFailed(true); } // clears the last patient's answers every time

    setAsk(null);
    setV({ ...EMPTY, ...extra, screen, ui, resume: { screen, at: extra.at } });
    window.scrollTo(0, 0);
  };
  const quickPlan = (pid:string) => guard(()=>begin({...loadTestPatient(pid),done:ALL_DONE},'plan'))
  const newPatient = (pid?: string) => guard(() => begin(pid ? loadTestPatient(pid) : { t: {}, v: {}, done: [] }, 'patient'));
  const discard = () => { try { localStorage.removeItem(KEY); } catch { setStorageFailed(true); } setV({ ...EMPTY }); };
  const home = () => { discard(); window.scrollTo(0, 0); };
  const editAgain = (row: SavedRow) => guard(() => {
    const ui = { ...fromAnswers(row.answers as Answers), done: ALL_DONE };
    ui.v.name = row.patientLabel ?? '';
    const keep = new Map((row.approvedPlan?.lines ?? []).map((l) => [l.id, l.text]));
    const lines: Record<string, LineState> = {};
    for (const l of row.result.plan?.lines ?? []) {
      if (l.audience !== 'person') continue;
      lines[l.id] = keep.has(l.id) ? (keep.get(l.id) !== l.text ? { removed: false, text: keep.get(l.id) } : { removed: false }) : { removed: true };
    }
    begin(ui, 'plan', { lines, note: row.doctorNote ?? '', editOf: row._id });
  });

  /** Next on the patient screen or a topic page. Marks every question on it as answered or left blank. */
  const nextFrom = (id: string, review=false) => {
    const ids = id === 'patient' ? ['patient'] : pageScreens(PAGES.find((p) => p.id === id)!, u);
    setV((p) => ({ ...p, ui: { ...p.ui, done: [...new Set([...p.ui.done, ...ids])] } }));
    const i = id === 'patient' ? -1 : PAGES.findIndex((p) => p.id === id);
    if (review) return go('plan');
    if (i + 1 < PAGES.length) go('page', PAGES[i + 1].id);
    else go('plan');
  };

  const lastList=page && ['events','conditions','limits','now','symptoms','recent'].includes(page.id)?page.screens.at(-1):undefined
  const quickNext=page && lastList && u.t[lastList]===undefined && !u.done.includes('P07') && page.screens.slice(0,-1).every(id=>!!u.t[id]&&u.t[id]?.length)
    ? ()=>nextFrom(page.id):undefined
  const back = () => {
    const s = v.screen;
    if (s === 'patient' || s === 'past') return go('start');
    if (s === 'visit') return go('past');
    if (s === 'page') return pageIdx > 0 ? go('page', PAGES[pageIdx - 1].id) : go('patient');
    if (s === 'plan') return go('page', PAGES[PAGES.length - 1].id);

  };

  // A small flag in the strip while the questions run. It never interrupts.
  const current = page ? { ...u, done: [...u.done, ...pageScreens(page,u)] } : u;
  const emergency = v.screen === 'page' && evalPartial(current).red_flags.length > 0;
  const flagDot = emergency || (v.screen === 'page' && current.done.includes('M04') && !!evalAfterMeasures(current));

  const stageLabel = (() => {
    if (v.screen === 'page' && page) return `${stage?.title} · ${pageIdx + 1}/${PAGES.length}`;
    const names: Record<string, string> = { start: 'Home', patient: 'Patient', plan: v.approved?'Reviewed plan':'Draft plan', past: 'Past visits', visit: 'Saved visit' };
    return names[v.screen] ?? '';
  })();

  const full = v.screen === 'plan' ? evalFull(u) : null;

  const planNow = (r: EvalResult) => r.plan ? reconcile(r.plan,v.lines) : null;

  const saveNow = async (r: EvalResult, approvedPlan: Plan | null, edits: Change[], ui: UiState = u) => {
    const token = crypto.randomUUID();
    setV((p) => ({ ...p, savedId: undefined, saveToken: token }));
    const id = await save({
      ui, result: edits.length && v.reason ? {...r,change_reason:v.reason} : r, approvedPlan, edits, note: approvedPlan ? v.note : '', label: (ui.v.name as string) || undefined, stops: allHits(r).map((h) => h.id),
    });
    setV((p) => p.saveToken === token && p.approved ? { ...p, savedId: id ?? undefined, saveToken: undefined } : p);
  };
  return (
    <>
      <header className="strip">
        <button className="brand" onClick={()=>go('start')} aria-label="Xustho — Built by Namaskar AI — home"><Mark/><span className="brandText"><span className="brandName">Xustho</span><span className="brandBy">Built by Namaskar AI</span></span></button>
        {VISIT_SCREENS.includes(v.screen) && <progress aria-label="Visit progress" max={PAGES.length+2} value={v.screen==='patient'?1:v.screen==='page'?pageIdx+2:PAGES.length+2}/>}
        {v.screen !== 'start' && <button className="strip-back" onClick={back}>← Back</button>}
        {VISIT_SCREENS.includes(v.screen) && <span className="strip-who">{who}</span>}
        {flagDot && <span className="flag-dot" role="alert">⚑ {emergency ? "Emergency · assess now" : "Review"}</span>}
        {v.screen==='start' ? <span className="account"><b>DA</b>Dr. Devottam Axom{onSignOut && <button onClick={onSignOut}>Sign out</button>}</span> :
          <span className="strip-stage">{v.screen==='plan'?'':stageLabel}</span>}
        {!offline && v.screen!=='start' && saved && <span className="strip-saved on" aria-live="polite">Kept</span>}
        <button className="chip" aria-expanded={note} aria-controls="preview-note" onClick={() => setNote((n) => !n)}>
          <span className="chip-i" aria-hidden="true">i</span><span className="hintLabel"> About</span>
        </button>
        {note && (
          <div id="preview-note" className="chip-note" role="note">
            {PREVIEW_NOTE} {offline?'Offline. Drafts and the latest 30 approved visits stay on this device.':''}
            <button className="small" onClick={() => setNote(false)}>Close</button>
          </div>
        )}
      </header>
      <main className="page" tabIndex={-1}>{storageFailed && <p role="alert">Device storage unavailable. Reloading may lose this visit.</p>}
        {v.screen === 'start' && (
          <section className="screen lobby">
            <div className="desk">
              <div><h1>Consultations</h1></div>
              <div className="deskActions"><button className="pastLink" onClick={()=>go('past')}>Past visits</button>
              <button className="primary" onClick={()=>newPatient()}>＋ New visit</button></div>
            </div>
            {ask && (
              <div className="card ask" role="alertdialog" aria-label="Discard unfinished visit">
                <p className="body"><b>Discard {name}'s unfinished visit?</b></p>
                <div className="choice-row">
                  <button className="primary inline" onClick={() => ask.then()}>Discard and start</button>
                  <button className="answer inline" onClick={() => setAsk(null)}>Keep it</button>
                </div>
              </div>
            )}
            {unfinished(v) && !ask && (
              <div className="card continue">
                <p className="body"><b>Continue visit: {name}</b>, stopped at {whereName(v.resume)}</p>
                <div className="choice-row">
                  <button className="primary inline" onClick={() => go(v.resume!.screen, v.resume!.at)}>Continue</button>
                  <button className="answer inline" onClick={discard}>Discard</button>
                </div>
              </div>
            )}
            <div className="bottom">
              <div className="rowtitle"><h2>Practice cases</h2></div>
              <p>{offline?'Synthetic only · Last 30 approved visits saved on this device':'Synthetic profiles only'}</p>
              <div className="profiles">{DEMO_PIDS.map(pid=><div className="case" key={pid}><TestButton pid={pid} onPick={newPatient} demo/><button className="fast" onClick={()=>quickPlan(pid)}>Preview plan</button></div>)}</div>
              <details className="more samples">
                <summary className="small-link">Browse 27 more profiles</summary>
                <div className="more-list">
                  {TEST_ROWS.filter(r=>!DEMO_PIDS.includes(r.pid)).map((r) => <TestButton key={r.pid} pid={r.pid} onPick={newPatient} demo={DEMO_PIDS.includes(r.pid)} />)}
                </div>
              </details>
            </div>
            <footer className="siteFoot">
              <span><b>Xustho</b> · Built by Namaskar AI</span>
              <span>© 2027 Claviq Private Limited</span>
            </footer>
          </section>
        )}

        {v.screen === 'patient' && (
          <section className="screen identity">
            <h1 className="q">Patient details</h1><p className="body-2">Synthetic data only · Draft, not medically reviewed</p>
            <label className="field">
              <span>Name or initials (optional)</span>
              <input value={(u.v.name as string) ?? ''} maxLength={40} onChange={(e) => setVal('name', e.target.value)} autoComplete="off" />
            </label>
            <DemoPhone value={phone} set={setPhone}/>
            <div className="field">
              <label htmlFor="age">Age in completed years</label>
              <div className="choice-row">
                <input id="age" className="num" inputMode="numeric" type="number" value={u.v.S04 === 'notsure' ? '' : (u.v.S04 ?? '')} onChange={(e) => setVal('S04', e.target.value || undefined)} />
                <Opt on={u.v.S04 === 'notsure'} onClick={() => setVal('S04', u.v.S04 === 'notsure' ? undefined : 'notsure')}>{COMMON.notsure}</Opt>
              </div>
            </div>
            <Choice q={qdef('S05')} value={u.v.S05} onPick={(o) => setVal('S05', o)} />
            <div className="bottom bar">
              {u.done.includes('P07') && <button className="answer" onClick={()=>go('plan')}>Return to plan</button>}
              <button className="primary" onClick={() => nextFrom('patient')}>Begin assessment →</button>
            </div>
          </section>
        )}

        {v.screen === 'page' && page && (
          <section className="screen workspace" data-topic={page.id}>
            <nav className="index" aria-label="Consultation sections">
              {PAGES.map((p,i)=><div key={p.id}>
                {stages.some(x=>x.start===i)&&<strong>{stages.find(x=>x.start===i)?.title}</strong>}
                <button aria-current={page===p?'step':undefined} data-visited={pageScreens(p,u).every(id=>u.done.includes(id))} onClick={()=>go('page',p.id)}>{p.title}</button>
              </div>)}
            </nav>
            <div className="visitTools">
              <Navigator label={(pageIdx+1)+' / '+PAGES.length+' · '+page.title} current={page.id} onGo={id=>id==='patient'?go('patient'):go('page',id)}/>
            </div>
            <div key={page.id} className="chart">
            {(page.id==='lab'||page.id==='meds') && <Report prescription={page.id==='meds'}/>}
            {page.id==='family'&&<h1 className="topicTitle">{page.title}</h1>}
            {pageScreens(page, u).map((id) => <QuestionScreen afterNone={id===lastList?quickNext:undefined} key={id} id={id} u={u} setVal={setVal} setTicks={setTicks} />)}
            </div>
            <div className="bottom bar">
              {u.done.includes('P07') && pageIdx+1<PAGES.length && <button className="answer" onClick={()=>nextFrom(page.id,true)}>Return to plan</button>}
              <button className="primary" onClick={() => nextFrom(page.id)}>{pageIdx + 1 < PAGES.length ? 'Next · '+PAGES[pageIdx+1].title+' →' : 'Review plan'}</button>
            </div>
          </section>
        )}

        {v.screen === 'plan' && full?.plan && (
          <section className="screen reviewDesk">
            {full.red_flags.length>0 && <section className={full.red_flags.some(h=>h.tier===1)?'safetyBlock urgent':'safetyBlock caution'}>
              <h2>{full.red_flags.some(h=>h.tier===1)?'Emergency · assess now':'Clinical findings'}</h2>
              <RedFlags r={full} u={u}/>
            </section>}
            <div className="planTitle">
              <h1 className="q">{v.approved?'Approved plan':'Plan review'}</h1>
              <Navigator label="Edit visit details" onGo={id=>id==='patient'?go('patient'):go('page',id)}/>
            </div>
            {v.editOf && <p className="body-2">Changes will be saved as a new visit.</p>}
            <ReviewSwitch key={String(v.approved)}/>
            <div className="plan-grid">
              <aside className="summary" id="summary"><Summary r={full} u={u} separate/><About u={u} r={full} /></aside>
              <div className={v.approved?'plan-col reviewed':'plan-col'}>
                <button className="small-link jump" onClick={()=>document.getElementById('summary')?.scrollIntoView()}>View readings and history</button>
                {!!missed.length && <button className="answer" onClick={()=>go('page',missed[0].id)}>{missed.length} sections not reviewed · Open {missed[0].title}</button>}
                {!!unanswered.length && <button className="answer" onClick={()=>go('page',PAGES.find(p=>p.screens.includes(unanswered[0]))?.id)}>Review unanswered symptom lists ({unanswered.length})</button>}
                <NotAsked missing={full.plan.missing_inputs} onGo={(id) => go('page', PAGES.find((p) => p.screens.includes(id))?.id)} />
                <PlanStats lines={full.plan.lines} states={v.lines}/>
                {v.approved ? <div className="handoff"><h2>Diet &amp; exercise chart</h2>
                  <Delivery urgent={full.red_flags.some(h=>h.tier===1)} flagged={full.red_flags.length>0} phone={phone} setPhone={setPhone} lines={planNow(full)!.approved.lines.filter(l=>l.audience==='person')}/>
                  <button className="small-link" onClick={()=>downloadReview(reviewText(full,planNow(full)!.approved,true,v.reason))}>Download clinician review (.txt)</button>
                </div> : <div className="editor"><PlanBody plan={full.plan} lines={v.lines} locked={v.approved}
                  set={(id, s) => setV((p) => ({ ...p, approved: false, lines: { ...p.lines, [id]: { ...(p.lines[id] ?? {}), ...s } } }))} />
                {full.plan.lines.some((l) => l.audience === 'coach') && (
                  <details className="card">
                    <summary>Clinician prompts</summary>
                    {full.plan.lines.filter((l) => l.audience === 'coach').map((l) => (
                      <div key={l.id} className="plan-line"><p className="body">{lineText(l)}</p><Because l={l} /></div>
                    ))}
                  </details>
                )}
                {!!planNow(full)!.edits.length && <label className="field">Reason for plan changes
                  <select disabled={v.approved} value={v.reason??''} onChange={e=>setV({...v,reason:e.target.value})}>
                    <option value="">Unspecified</option><option value="preference">Patient preference</option>
                    <option value="availability">Food availability</option><option value="clinical">Clinical judgment</option>
                    <option value="wording">Clearer wording</option>
                  </select>
                </label>}
                <button className="small-link" onClick={()=>{const p=planNow(full)!;downloadReview(reviewText(full,p.approved,v.approved,p.edits.length?v.reason:undefined))}}>Download clinician review (.txt)</button>
                <label className="field">
                  <span>Private clinician note</span>
                  <textarea value={v.note} maxLength={2000} readOnly={v.approved} onChange={(e) => setV((p) => ({ ...p, note: e.target.value, approved: false }))} />
                </label>
                </div>}
                <div className="bottom approval">

                  {v.approved ? (
                    <>
                      <p className="body-2">Approved. {v.savedId ? 'Saved to past visits.' : v.saveToken ? 'Saving…' : 'Save unconfirmed. Check past visits before approving again.'}</p>
                      <button className="small-link" onClick={()=>setV({...v,approved:false,savedId:undefined})}>Revise plan</button>
                      <button className="primary" disabled={!!v.saveToken} onClick={v.savedId?home:()=>go('start')}>{v.savedId||v.saveToken?'Finish visit':'Keep on device'}</button>

                    </>
                  ) : (
                    <button className="primary" onClick={() => {
                      const pn = planNow(full);
                      setV((p) => ({ ...p, approvedVersion:PLAN_VERSION, approved: true }));
                      requestAnimationFrame(()=>document.querySelectorAll('.plan-col,.plan-grid,.page').forEach(e=>e.scrollTo(0,0)));
                      flash();
                      if (pn) void saveNow(full, pn.approved, pn.edits);
                    }}>Approve plan</button>
                  )}
                </div>
              </div>
            </div>
          </section>
        )}

        {v.screen === 'past' && <PastVisits onOpen={(id) => setV((p) => ({ ...p, screen: 'visit', viewId: id }))} />}
        {v.screen === 'visit' && v.viewId && <VisitView id={v.viewId} onEdit={editAgain} />}
      </main>
    </>
  );
}

function Navigator({label,current,onGo}:{label:string;current?:string;onGo:(id:string)=>void}){
 const ref=useRef<HTMLDialogElement>(null)
 const jump=(id:string)=>{ref.current?.close();onGo(id)}
 return <>
   <button className="openSections" onClick={()=>{ref.current?.showModal();ref.current?.querySelector('[aria-current]')?.scrollIntoView({block:'center'})}} aria-haspopup="dialog">{label}
     <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16"><path d="m3 6 5 5 5-5" stroke="currentColor" fill="none" strokeWidth="1.6"/></svg>
   </button>
   <dialog ref={ref} className="sectionsDialog" aria-label="Visit sections" onClick={e=>{if(e.target===e.currentTarget)ref.current?.close()}}>
    <div><header><h2>Visit sections</h2><button onClick={()=>ref.current?.close()}>Close</button></header>
    <button onClick={()=>jump('patient')}>Patient details</button>
    {stages.map((stage,i)=><section key={stage.start}><h3>{stage.title}</h3>
      {PAGES.slice(stage.start,stages[i+1]?.start).map(item=><button key={item.id} aria-current={current===item.id?'step':undefined} onClick={()=>jump(item.id)}>{item.title}</button>)}
    </section>)}</div>
   </dialog>
 </>
}

function TestButton({ pid, onPick, demo }: { pid: string; onPick: (pid: string) => void; demo?: boolean }) {
  const r = TEST_ROWS.find((x) => x.pid === pid)!;
  return (
    <button className={`answer ${demo ? "" : "small-sample"}`} onClick={() => onPick(pid)}>
      {demo && <Art item={DEMO_PIDS.indexOf(pid)+1}/>}<span>{demo && <b>{['Routine review','Risk review','Flagged symptoms'][DEMO_PIDS.indexOf(pid)]}</b>}{pid} · {r.S04} · {optLabel(qdef('S05'), r.S05)}</span> <span className="openVisit">Open visit</span>
    </button>
  );
}

function Opt({ on, onClick, children, wide }: { on: boolean; onClick: () => void; children: React.ReactNode; wide?: boolean }) {
  return (
    <button className={`answer ${on ? 'selected' : ''} ${wide ? '' : 'inline'}`} aria-pressed={on} onClick={onClick}>
      {on && <span aria-hidden="true" className="checkText">✓ </span>}{children}
    </button>
  );
}

function Choice({ q, label, options, value, onPick }: { q?: { text?: string; options?: string[]; labels?: Record<string, string> }; label?: string; options?: string[]; value?: string; onPick: (o: string) => void }) {
  const opts = options ?? q?.options ?? [];
  return (
    <fieldset className="field">
      <legend>{label ?? q?.text}</legend>
      <div className="choice-row">
        {opts.map((o) => <Opt key={o} on={value === o} onClick={() => onPick(o)}>{label==="What does the patient usually eat?" && <Art item={o}/>}{optLabel(q, o)}</Opt>)}
      </div>
    </fieldset>
  );
}

function NumField({ id, label, unit, value, set, step }: { id: string; label: string; unit: string; value?: string; set: (v: string) => void; step?: string }) {
  return (
    <label className="field" htmlFor={id}>
      <span>{label} ({unit})</span>
      <input id={id} className="num" type="number" inputMode="decimal" step={step ?? '1'} value={value ?? ''} onChange={(e) => set(e.target.value)} autoComplete="off" />
    </label>
  );
}

function TextField({ label, value, set }: { label: string; value?: string; set: (v: string) => void }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input value={value ?? ''} onChange={(e) => set(e.target.value)} autoComplete="off" />
    </label>
  );
}

function Ticks({ q, codes, value, set, afterNone }: { afterNone?:()=>void; q: { ticks: { code: string; label: string }[] }; codes: string[]; value?: TickState; set: (t: TickState | undefined) => void }) {
  const list = Array.isArray(value) ? value : [];
  const toggle = (c: string) => set(list.includes(c) ? list.filter((x) => x !== c) : [...list, c]);
  return (
    <>
      <div className={`ticks ${codes.length > 6 ? 'two' : ''}`}>
        {codes.map((c) => (
          <button key={c} className={`tick ${list.includes(c) ? 'selected' : ''}`} aria-pressed={list.includes(c)} onClick={() => toggle(c)}>
            <span className="box">{list.includes(c) ? '✓' : ''}</span><Art item={c}/><span>{tickLabel(q, c)}</span>
          </button>
        ))}
      </div>
      <div className="none-row">
        <Opt wide on={value === 'none'} onClick={() => {set(value === 'none' ? undefined : 'none');if(value===undefined)afterNone?.()}}>{afterNone?'None of these · Next →':COMMON.none}</Opt>
        <Opt wide on={value === 'notsure'} onClick={() => set(value === 'notsure' ? undefined : 'notsure')}>{COMMON.notsure}</Opt>
      </div>
    </>
  );
}

/** One question block inside a topic page (U7: several questions per page, one Next at the bottom). */
function QuestionScreen({ id, u, setVal, setTicks, afterNone }: {
  afterNone?:()=>void;
  id: string; u: UiState;
  setVal: (k: string, v: unknown) => void;
  setTicks: (k: string, v: TickState | undefined) => void;
}) {
  const v = u.v;
  const q = qdef(id.slice(0, 3));
  const Done = (_: { label?: string }) => null; // the page has one Next button
  const auto = (key: string) => (o: string) => setVal(key, v[key] === o ? undefined : o);

  // Tick group screens
  if (/^S0[12][abc]$/.test(id) || ['S03', 'P01', 'P06'].includes(id)) {
    const g = groupDef(id);
    if(['S01a','S02a'].includes(id) && u.t[id]==='none')return <section className="qpart">
      <h1 className="q">{g.q.text}</h1>
      <button className="answerSummary" onClick={()=>setTicks(id,undefined)}>{g.heading} · None <span>Change</span></button>
    </section>
    return (
      <section className="qpart" id={id} tabIndex={-1}>
        {!['S01b','S02b'].includes(id) && <h1 className="q">{id==='P06'?'What limits walking or exercise?':g.q.text}</h1>}
        {g.heading && <h2 className="sub">{g.heading}</h2>}
        <Ticks afterNone={afterNone} q={g.q} codes={g.ticks} value={u.t[id]} set={(t) => setTicks(id, t)} />
        {g.fields.map((f) => {
          const fd = g.q.fields.find((x: { id: string }) => x.id === f);
          const key = `${id.slice(0, 3)}.${f}`;
          return <Choice key={f} q={fd} value={v[key]} onPick={(o) => setVal(key, v[key] === o ? undefined : o)} />;
        })}
        <Done />
      </section>
    );
  }
  if (id === 'S02d') {
    const fd = q.fields.find((x: { id: string }) => x.id === 'sicknow');
    return <ChoiceScreen text={fd.text} q={fd} value={v['S02.sicknow']} onPick={auto('S02.sicknow')} />;
  }
  if (id==='S08'||id==='S06'||id==='S07'){
    const fields:{id:string;text:string;options:string[]}[]=id==='S08'?q.fields:[{id,text:q.text,options:q.options}]
    const names:Record<string,string>={S06:'Pregnant or possibly pregnant?',S07:'Kidney problem diagnosed by a doctor?',dm:'Diabetes diagnosed by a doctor?',ins:'Takes insulin?',med:'Other glucose-lowering medicine?'}
    return <section className="historyGrid">
      {id!=='S08' && (id==='S06'||u.v.S05==='M') && <h1>Health history</h1>}
      {id==='S08' && <h2>Diabetes & medicines</h2>}
      {fields.map(f=>{
        const key=id==='S08'?'S08.'+f.id:id
        return <div className="historyItem" key={key}>
          <span>{names[f.id]}</span>
          <div className="choice-row" role="group" aria-label={names[f.id]}>
            {f.options.map(o=><Opt key={o} on={v[key]===o} onClick={()=>auto(key)(o)}>{optLabel(q,o)}</Opt>)}
          </div>
        </div>
      })}
      {id==='S08'&&(v['S08.med']==='yes'||v['S08.medName'])&&<TextField label="Glucose-lowering medicine" value={v['S08.medName']} set={s=>setVal('S08.medName',s)}/>}
    </section>
  }
  if (['S09', 'T01', 'T02', 'T03', 'T04', 'T05', 'T06', 'T07'].includes(id)) {
    const prompt:Record<string,string>={
      T04:'High blood pressure, diabetes or heart disease in a parent or sibling?',
      T05:'Diabetes in either parent?',
      T01:'Smoking or smokeless tobacco use, including gutka or khaini?',
      T02:'Alcohol every day?',
      T03:'At least 150 minutes of physical activity a week?',
      S09:'Eating disorder or treatment for one, now or in the past?',
      T06:'Exercises regularly?'
    }
    if(id==='T03')return <ChoiceScreen text="All activities combined, per week" q={{...q,labels:{lt150:'Under 150 min',ge150:'150 min or more'}}} value={v[id]} onPick={auto(id)}/>
    return <ChoiceScreen text={prompt[id]??q.text} q={id==='S09'?{...q,labels:{...q.labels,now:'Current',past:'Past'}}:q} value={v[id]} onPick={auto(id)} />;
  }
  if (id === 'S10') {
    const t = u.t.S10;
    const f = (k: string) => q.fields.find((x: { id: string }) => x.id === k);
    return (
      <section className="qpart">
        <h1 className="q illustrated">{q.text}</h1>
        <Ticks afterNone={afterNone} q={q} codes={q.ticks.map((x: { code: string }) => x.code)} value={t} set={(x) => setTicks('S10', x)} />
        {Array.isArray(t) && t.length > 0 && (
          <>
            <TextField label={`${f('date').text} (MM-YYYY, or leave blank if unknown)`} value={v['S10.date']} set={(s) => setVal('S10.date', s)} />
            <Choice q={f('cleared')} value={v['S10.cleared']} onPick={(o) => setVal('S10.cleared', o)} />
          </>
        )}
        <Done />
      </section>
    );
  }
  if (id === 'M01') {
    return (
      <section className="qpart">
        <h1 className="q">Blood pressure</h1><p className="protocol">{q.text}</p>
        {[1, 2].map((n) => (
          <div key={n} className="bp-row">
            <span className="sub">Reading {n}</span>
            <NumField id={`s${n}`} label="Top (systolic)" unit="mmHg" value={v[`M01.s${n}`]} set={(s) => setVal(`M01.s${n}`, s)} />
            <NumField id={`d${n}`} label="Bottom (diastolic)" unit="mmHg" value={v[`M01.d${n}`]} set={(s) => setVal(`M01.d${n}`, s)} />
          </div>
        ))}
        <Done label="Next" />
      </section>
    );
  }
  if (id === 'M02') {
    const h = Number(v['M02.h']), w = Number(v['M02.w']);
    return (
      <section className="qpart">
        <h1 className="q illustrated">{q.text}</h1>
        <NumField id="h" label="Height" unit="cm" value={v['M02.h']} set={(s) => setVal('M02.h', s)} />
        <NumField id="w" label="Weight" unit="kg" step="0.01" value={v['M02.w']} set={(s) => setVal('M02.w', s)} />
        {h > 0 && w > 0 && <p className="result-line"><span className="result-label">BMI</span><span className="result-value">{(w / (h / 100) ** 2).toFixed(1)}</span><span className="result-unit">kg/m²</span></p>}
        <Done label="Next" />
      </section>
    );
  }
  if (id === 'M03') {
    return (
      <section className="qpart">
        <h1 className="q illustrated">{q.text}</h1>
        <NumField id="waist" label="Waist" unit="cm" step="0.1" value={v.M03} set={(s) => setVal('M03', s)} />
        <Done label="Next" />
      </section>
    );
  }
  if (id === 'M04') {
    const none = !!v['M04.none'];
    return (
      <section className="qpart">
        <h1 className="q illustrated">Recent glucose and HbA1c results</h1>
        <Opt wide on={none} onClick={() => setVal('M04.none', !none || undefined)}>{q.none_label}</Opt>
        {!none && q.fields.map((f: { id: string; text: string; unit: string }) => (
          <NumField key={f.id} id={f.id} label={f.text} unit={f.unit} step="0.1" value={v[`M04.${f.id}`]} set={(s) => setVal(`M04.${f.id}`, s)} />
        ))}
        <Done label="Next" />
      </section>
    );
  }
  if (id === 'P02') {
    const meds = (v['P02.meds'] as { name: string; withFood: string }[] | undefined) ?? [];
    const setMeds = (m: typeof meds) => setVal('P02.meds', m);
    const bptx = q.fields.find((x: { id: string }) => x.id === 'bptx');
    return (
      <section className="qpart">
        <h1 className="q">Current medicines</h1>
        <p className="protocol">Include blood pressure medicines and mark which need food.</p>
        {meds.map((m, i) => (
          <div key={i} className="card">
            <TextField label={`Medicine ${i + 1}: name and dose time`} value={m.name} set={(s) => setMeds(meds.map((x, j) => (j === i ? { ...x, name: s } : x)))} />
            <Choice label="Must be taken with food?" options={['yes', 'no', 'notsure']} value={m.withFood} onPick={(o) => setMeds(meds.map((x, j) => (j === i ? { ...x, withFood: o } : x)))} />
            <button className="small" onClick={() => setMeds(meds.filter((_, j) => j !== i))}>Remove medicine</button>
          </div>
        ))}
        <div className="choice-row">
          <button className="answer inline" onClick={() => setMeds([...meds, { name: '', withFood: 'notsure' }])}>+ Add medicine</button>
          <Opt on={v['P02.meds'] !== undefined && meds.length === 0} onClick={() => setMeds([])}>No medicines</Opt>
        </div>
        <Choice q={bptx} value={v['P02.bptx']} onPick={(o) => setVal('P02.bptx', o)} />
        <Done label="Next" />
      </section>
    );
  }
  if (id === 'P04') {
    return (
      <section className="qpart">
        
        <Choice label="What does the patient usually eat?" q={q} value={v['P04.food']} onPick={(o) => setVal('P04.food', o)} />
        <div className="nearby"><h2 className="sub">Which vegetables does the patient eat regularly?</h2>
        <LocalPicker value={v['P04.local']} onChange={s=>setVal('P04.local',s)}/></div>
        <TextField label="Vegetables reported"  value={v['P04.local']} set={(s) => setVal('P04.local', s)} />
        <Done label="Next" />
      </section>
    );
  }
  if (id === 'P05') {
    return (
      <section className="qpart">
        <h1 className="q">Usual activity</h1>
        <div className="moveTypes">{['Walking','Cycling','Yoga'].map((name,i)=><Opt key={name} on={v['P05.type']===name} onClick={()=>setVal('P05.type',name)}><Art item={[77,76,87][i]}/>{name}</Opt>)}</div>
        <label className="activityName"><input aria-label="Activity or none" placeholder="Other activity, farm work or none" value={v['P05.type']??''} onChange={e=>setVal('P05.type',e.target.value)}/></label>
        <strong>Days per week</strong><div className="days">{Array.from({length:8},(_,i)=><Opt key={i} on={v['P05.days']===String(i)} onClick={()=>setVal('P05.days',v['P05.days']===String(i)?undefined:String(i))}>{i}</Opt>)}</div>
        <strong>Minutes per session</strong><div className="minuteRow">
        <div className="minuteOptions">{[10,20,30,45,60].map(n=><Opt key={n} on={v['P05.min']===String(n)} onClick={()=>setVal('P05.min',String(n))}>{n}</Opt>)}</div>
        <input aria-label="Custom minutes per session" type="number" inputMode="numeric" placeholder="Other" value={v['P05.min']??''} onChange={e=>setVal('P05.min',e.target.value)}/></div>
        {Number(v['P05.days'])>0 && Number(v['P05.min'])>0 && <p className="subtotal">{v['P05.days']} days × {v['P05.min']} min = {Number(v['P05.days'])*Number(v['P05.min'])} min/week for this activity</p>}
        <Done label="Next" />
      </section>
    );
  }
  if (id === 'P07') {
    return (
      <section className="qpart">

        <Hours label="Work hours" value={v['P07.work']} set={(s) => setVal('P07.work', s)} />
        <Choice label="Shift or night work" options={['yes', 'no']} value={v['P07.shift']} onPick={(o) => setVal('P07.shift', o)} />
        <Hours label="Sleep hours" value={v['P07.sleep']} set={(s) => setVal('P07.sleep', s)} />
        <Choice label="Heavy physical work in hot conditions" options={['yes', 'no']} value={v['P07.heat']} onPick={(o) => setVal('P07.heat', o)} />
        <Done label="See result" />
      </section>
    );
  }
  if (id === 'P03') {
    return (
      <section className="qpart">
        <h1 className="q">How often in a typical week?</h1>
        <FoodWeek u={u} setVal={setVal}/>
        <Choice label="Chews tamul (areca nut), with or without tobacco?" options={['yes','no','notsure']} value={v['P03.tamul']} onPick={auto('P03.tamul')}/>
      </section>
    );
  }
  return null;
}
function FoodWeek({u,setVal}:{u:UiState;setVal:(k:string,v:unknown)=>void}) {
  return <div className="matrix">
    <div><span>Food</span>{P03_FREQ.map(f=><span key={f.code}>{f.label}</span>)}</div>
    {P03_ITEMS.map(it=>{
      const k='P03.'+it.code
      return <div key={k}><span>{it.label}</span>{P03_FREQ.map(f=>{
        const on=u.v[k]===f.code
        return <button key={f.code} aria-label={it.label+', '+f.label} aria-pressed={on} onClick={()=>setVal(k,on?undefined:f.code)}><i/></button>
      })}</div>
    })}
  </div>
}
function Hours({label,value='',set}:{label:string;value?:string;set:(v:string)=>void}){
 const parts=value.split('-')
 if(value && !/^([0-9]{2}:[0-9]{2})?-([0-9]{2}:[0-9]{2})?$/.test(value))return <TextField label={label} value={value} set={set}/>
 const presets=label==='Work hours'?['09:00-17:00','10:00-18:00']:['22:00-06:00','23:00-07:00']
 return <fieldset className="clock"><legend>{label}</legend><div className="timePresets">{presets.map(range=><button key={range} aria-pressed={value===range} onClick={()=>set(range)}>{range.replace('-',' – ')}</button>)}</div>{['From','To'].map((t,i)=><label key={t}>{t}<input type="time" value={parts[i]??''} onChange={e=>{
   const pair=[parts[0]??'',parts[1]??''];pair[i]=e.target.value;set(pair.some(Boolean)?pair.join('-'):'')
 }}/></label>)}</fieldset>
}

function ChoiceScreen({ text, q, value, onPick }: { text: string; q: { options: string[]; labels?: Record<string, string> }; value?: string; onPick: (o: string) => void }) {
  return (
    <section className="qpart">
      <h2 className="prompt">{text}</h2>
      <div className="choice-row">
        {q.options.map((o) => <Opt key={o} on={value === o} onClick={() => onPick(o)}>{optLabel(q, o)}</Opt>)}
      </div>
    </section>
  );
}

function Readings({ r, u }: { r: EvalResult; u: UiState }) {
  const s = r.readings.sugar;
  const noSugar = !s && !!u.v['M04.none'] && u.done.includes('M04');
  return (
    <>
      <h2 className="sub">Readings</h2>
      {r.readings.bp.length === 0 && !s && !noSugar && <p className="body">No readings taken yet</p>}

      {r.readings.bp.map((b, i) => <p key={i} className="result-line"><span className="result-label">BP {i + 1}</span><span className="result-value">{b.sys}/{b.dia}</span><span className="result-unit">mmHg</span></p>)}
      {s?.fpg !== undefined && <p className="result-line"><span className="result-label">Fasting</span><span className="result-value">{s.fpg}</span><span className="result-unit">mg/dL</span></p>}
      {s?.rpg !== undefined && <p className="result-line"><span className="result-label">Random</span><span className="result-value">{s.rpg}</span><span className="result-unit">mg/dL</span></p>}
      {s?.a1c !== undefined && <p className="result-line"><span className="result-label">HbA1c</span><span className="result-value">{s.a1c}</span><span className="result-unit">%</span></p>}
      {noSugar && <p className="body">Sugar: no recent result</p>}
    </>
  );
}

/** One plain line under a plan line: why it is there for this patient, and the source. Always shown, no tap. */
function Because({ l }: { l: PlanLine }) {
  const src = lineSource(l.source_rows);
  return <details className="because"><summary>{l.because?.filter(t=>t!=='in every plan').join(', ')||'Source'}</summary>{src || l.source_rows.join(', ') || 'No source recorded'}</details>;
}

/** Red flags as a short list: what was ticked or read first, the level word small, the rule's own action line under it. */
export function RedFlags({ r, u }: { r: EvalResult; u: UiState }) {
  const hits = allHits(r);
  if (!hits.length) return <p className="body-2">No red flags.</p>;
  // Each thing ticked or read shows once, with the level of the most urgent flag it is part of.
  const seen = new Map<string, string | undefined>();
  for (const h of hits) for (const t of triggers(h, u, r).map(plain)) if (t && !seen.has(t)) seen.set(t, (h as { level?: string }).level);
  const mixedLevels=new Set(seen.values()).size>1
  const says = [...new Map(hits.map((h) => [`${plain(h.text)}|${flagSource(h.id)}`, { act: plain(h.text), src: flagSource(h.id) }])).values()].filter((x) => x.act || x.src);
  return (
    <>
      <ul className="fired">
        {[...seen].map(([t, lvl]) => (
          <li key={t} className="body">{t}{lvl && (mixedLevels || lvl!=="emergency") && <span className="level-word">{LEVEL_WORD[lvl]}</span>}</li>
        ))}
      </ul>
      {says.length > 0 && (
        <div className="says">
          <p className="because"><b>Guidelines say:</b></p>
          {says.map((x) => <p key={x.act + x.src} className="because">{x.act}{x.act && x.src ? ' · ' : ''}{x.src}</p>)}
        </div>
      )}
    </>
  );
}

/** Small box beside the plan: red flags, then risk and readings. */
export function ReviewSwitch({flagged=false}:{flagged?:boolean}){
  const [scores,show]=useState(flagged)
  return <nav className="switch" aria-label="Visit panels">
    <button aria-pressed={!scores} onClick={()=>show(false)}>Plan</button>
    <button aria-pressed={scores} onClick={()=>show(true)}>{flagged?'Flags, scores & profile':'Scores & profile'}</button>
  </nav>
}

export function Summary({ r, u, separate=false }: { r: EvalResult; u: UiState; separate?:boolean }) {
  const sc = rules.scores as unknown as { cbac: { priority_text: Record<string, string> }; idrs: { cut_text: Record<string, string> } };
  return (
    <div className={!separate && allHits(r).length?"card summary-card":"card"}>
      {!separate && <section className="safetyBlock"><h2 className="sub">Safety review</h2>
      <RedFlags r={r} u={u} /></section>}
      <h2 className="sub">Screening scores</h2>
      {r.cbac && (
        <p className="result-line"><span className="result-label">Community screening checklist (CBAC)</span><span className="result-value">{r.cbac.total ?? '—'}</span>
          <span className="result-unit">{plain(r.cbac.reason ?? (r.cbac.priority ? (r.cbac.priority==='no'?'4 or less on CBAC only':sc.cbac.priority_text[r.cbac.priority]) : ''))}</span></p>
      )}
      {r.idrs && (
        <p className="result-line"><span className="result-label">Indian Diabetes Risk Score</span>
          <span className="result-value">{r.idrs.range && r.idrs.range[0] !== r.idrs.range[1] ? `${r.idrs.range[0]} to ${r.idrs.range[1]}` : r.idrs.total ?? '—'}</span>
          <span className="result-unit">{plain(r.idrs.reason ?? (r.idrs.cut ? sc.idrs.cut_text[r.idrs.cut] : ''))}</span></p>
      )}
      {r.bmi !== null && <p className="result-line"><span className="result-label">BMI</span><span className="result-value">{r.bmi.toFixed(1)}</span><span className="result-unit">kg/m²</span></p>}
      {r.bands.map((b) => (
        <div key={b.id} className="band-line">
          <p className="body">{plain(b.text)}{b.value ? ` · ${b.value}` : ''}</p>
          {b.factors?.length ? <p className="body-2">{b.factors.map((f) => `${f.label} ${f.value}`).join(' · ')}</p> : null}
        </div>
      ))}
      {r.flags.map((f) => plain(f.text)).filter(Boolean).map((t) => <p key={t} className="body-2">{t}</p>)}
      <Readings r={r} u={u} />
    </div>
  );
}
/** Kept for the saved-visit page. */
export const ResultView = Summary;

/** Audit finding 13: plan inputs that were not answered, with a tap back to ask. */
function NotAsked({ missing, onGo }: { missing: string[]; onGo: (id: string) => void }) {
  if (!missing.length) return null;
  return (
    <div className="card not-asked">
      <p className="body">Not asked: {missing.map((id) => SHORT[id] ?? 'a question').join(', ')}. Review missing information before approval.</p>
      <div className="choice-row">
        {missing.map((id) => <button key={id} className="small" onClick={() => onGo(id)}>Ask about {SHORT[id] ?? 'it'}</button>)}
      </div>
    </div>
  );
}

const GROUPS: { sec: PlanLine['section']; kind?: 'do' | 'dont'; title: string }[] = [
  { sec: 'diet', kind: 'do', title: "Foods to include" }, { sec: 'diet', kind: 'dont', title: "Foods to limit" },
  { sec: 'activity', kind: 'do', title: "Movement" }, { sec: 'activity', kind: 'dont', title: "Activity precautions" },
  { sec: 'other', title: 'Daily habits' },
];
const inGroup = (l: PlanLine, g: (typeof GROUPS)[number]) => l.section === g.sec && (!g.kind || (l.kind ?? 'do') === g.kind);

function PlanStats({lines,states}:{lines:PlanLine[];states:Record<string,LineState>}){
  const active=lines.filter(l=>l.audience==='person' && !excluded(l,states) && (states[l.id]?.text??l.text).trim())
  return active.length ? null : <p className="emptyPlan">No active patient advice. Review exclusions and disabled items below.</p>
}

function PlanBody({ plan, lines, locked, set }: { plan: Plan; lines: Record<string, LineState>; locked: boolean; set: (id: string, s: LineState) => void }) {
  const [section,pick]=useState('')
  const groups=GROUPS.filter(g=>plan.lines.some(l=>l.audience==='person' && inGroup(l,g) && !excluded(l,lines)))
  const current=groups.find(g=>g.title===section)??groups[0]
  const inactive=plan.lines.filter(l=>l.audience==='person' && excluded(l,lines))
  return (
    <>
      <nav className="chapter" aria-label="Plan sections">{groups.map(g=><button key={g.title} aria-pressed={current===g} onClick={()=>pick(g.title)}>{g.title}</button>)}</nav>
      {groups.filter(g=>g===current).map((g) => {
        const ls = plan.lines.filter((l) => l.audience === 'person' && inGroup(l, g) && !excluded(l,lines));
        return ls.length ? (
          <div key={g.title} className="card">
            
            {ls.map((l) => <PlanLineRow key={l.id} l={l} locked={locked} st={lines[l.id] ?? {}} set={(s) => set(l.id, s)} />)}
          </div>
        ) : null;
      })}
      {!!inactive.length && <details className="card inactive">
        <summary>Excluded from plan ({inactive.length})</summary>
        {inactive.map(l=><PlanLineRow key={l.id} l={l} locked={locked || blocked(l,lines)} st={{...lines[l.id],removed:l.off?undefined:true}} set={s=>set(l.id,s)}/>)}
      </details>}
    </>
  );
}

function PlanLineRow({ l, st, set, locked }: { l: PlanLine; st: LineState; set: (s: LineState) => void; locked: boolean }) {
  const [editing, setEditing] = useState(false);
  const text = st.text ?? l.text;
  const changed = st.text !== undefined && st.text !== l.text;
  const removed = st.removed ?? !!l.off;
  if (removed) {
    const startOff = st.removed === undefined && l.off;
    return (
      <div className="plan-line removed">
        <div className="plan-main">
          <span className="plan-text"><s>{text}</s> {startOff ? `Off to start: ${OFF_WHY[l.off!]}` : 'Removed'}</span>
          <Because l={l} />
        </div>
        {!locked && <button className="small" onClick={() => set({ removed: false })}>{startOff ? 'Add back' : 'Undo'}</button>}
      </div>
    );
  }
  return (
    <div className="plan-line advice">
      <div className="plan-main">
        {editing && !locked
          ? <textarea className="plan-edit" rows={2} autoFocus value={text} onChange={(e) => set({ text: e.target.value })} aria-label="Edit line" />
          : <p className="body">{text}</p>}
        {changed && <span className="body-2">Changed by doctor</span>}
        {l.after_doctor_ok && <strong className="body-2">Requires doctor clearance</strong>}
        <Because l={l}/>
      </div>
      {!locked && <div className="direct">
        <button onClick={()=>setEditing(!editing)}>{editing?'Done':'Edit'}</button>
        <button onClick={()=>set({removed:true})}>Remove</button>
      </div>}
    </div>
  );
}

export function About({ u, r }: { u: UiState; r: EvalResult }) {
  const v = u.v;
  const yn = (x: unknown) => (x === 'yes' ? 'yes' : x === 'no' ? 'no' : x === 'notsure' ? 'not sure' : '');
  const lbl = (qid: string, code: unknown) => (code ? (qdef(qid)?.labels?.[code as string] ?? String(code)) : '');
  const ticks = (qid: string, key: string) => (Array.isArray(u.t[key]) ? (u.t[key] as string[]).map((c) => tickLabel(qdef(qid), c)).join(', ') : '');
  const often = P03_ITEMS.filter((i) => v[`P03.${i.code}`] === '3-5' || v[`P03.${i.code}`] === 'daily').map((i) => `${i.label.toLowerCase()} (${P03_FREQ.find((f) => f.code === v[`P03.${i.code}`])?.label.toLowerCase()})`);
  const rare = P03_ITEMS.filter((i) => ['fruit', 'veg', 'grain', 'dal'].includes(i.code) && (v[`P03.${i.code}`] === 'never' || v[`P03.${i.code}`] === '1-2')).map((i) => i.label.toLowerCase());
  const meds = ((v['P02.meds'] as { name: string }[] | undefined) ?? []).map((m) => m.name).filter(Boolean);
  const rows: [string, string][] = [
    ['Age',v.S04],['Sex',lbl('S05',v.S05)],
    ['Food', [lbl('P04', v['P04.food']), v['P04.local'] ? `reports eating ${v['P04.local']}` : ''].filter(Boolean).join(' · ')],
    ['Eats often', often.join(', ')],
    ['Eats rarely', rare.join(', ')],
    ['Activity now', v['P05.type'] && Number(v['P05.days']) > 0 ? `${v['P05.type']}, ${v['P05.days']} days a week, ${v['P05.min'] ?? '?'} minutes` : v['P05.type'] ? 'none' : ''],
    ['Limits on activity', ticks('P06', 'P06')],
    ['Work', [v['P07.work'], v['P07.shift'] === 'yes' ? 'shift or night work' : '', v['P07.heat'] === 'yes' ? 'heavy work in heat' : '', lbl('T07', v.T07)].filter(Boolean).join(' · ')],
    ['Sleep', v['P07.sleep'] ?? ''],
    ['Tobacco', lbl('T01', v.T01)],
    ['Alcohol daily', yn(v.T02)],
    ['Told by a doctor', ticks('P01', 'P01')],
    ['Diabetes history', yn(v['S08.dm'])],
    ['Tamul',yn(v['P03.tamul'])],
    ['Medicines', [...meds, v['S08.medName'] ?? ''].filter(Boolean).join(', ')],
    ['BMI and waist', [r.bmi !== null ? `BMI ${r.bmi.toFixed(1)}` : '', v.M03 ? `waist ${v.M03} cm` : ''].filter(Boolean).join(' · ')],
  ];
  return (
    <div className="card about">
      <h2 className="sub">Patient profile</h2>
      <dl className="about-list">
        {rows.filter(([, x]) => x).map(([k, x]) => (<div key={k}><dt>{k}</dt><dd>{x}</dd></div>))}
      </dl>
    </div>
  );
}
