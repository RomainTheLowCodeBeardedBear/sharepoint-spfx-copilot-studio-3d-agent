import * as React from 'react';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { BearAgent } from './agent';
import { withSituation } from './agentText';
import { Chat } from './Chat';
import { scriptsFor } from './chatter';
import { BEAR_NAMES, DIALOGUES, FIRST_DAY, TAKEAWAYS, TITLE, UI, ZONE_INFO, ZONE_NAMES, type Language } from './content';
import { Game, type GameEvents, type Target } from './game/Game';
import { WORLD_RADIUS, ZONES, type ZoneId } from './game/terrain';
import { PAGE_SPOTS } from './game/world';
import { beardLevel, collectPage, discoverZone, newProgress, PAGE_COUNT, type Progress, type ProgressStore } from './progress';
import { setMuted, sounds } from './sounds';
import { useMoveKeys } from './useMoveKeys';
import './styles.global.css';

type Speaker = Exclude<Target, { kind: 'board' }>;
type Panel = { kind: 'title' } | { kind: 'dialogue' } | { kind: 'puzzle' } | { kind: 'reward' } | { kind: 'board'; zone: ZoneId } | { kind: 'chat'; with: Speaker } | null;
type Key = keyof typeof UI;

export interface AppProps {
  store: ProgressStore;
  /** Display name of the signed-in person. */
  playerName?: string;
  /** Answers questions. Without it, only the scripted dialogues are available. */
  agent?: BearAgent;
  onReady?(game: Game): void;
}

const TOAST_SECONDS = 3.2;
const nameOf = (speaker: Speaker): string => speaker.kind === 'gus' ? 'Gus' : BEAR_NAMES[speaker.crowd][speaker.index];
const ZONE_KEYS = Object.keys(ZONE_NAMES) as ZoneId[];

export function App({ store, playerName, agent, onReady }: AppProps): JSX.Element {
  const [language, setLanguage] = useState<Language>('fr');
  const [progress, setProgress] = useState<Progress | null>(null);
  const [panel, setPanel] = useState<Panel>({ kind: 'title' });
  const [target, setTarget] = useState<Target | null>(null);
  const [toast, setToast] = useState<{ id: number; label: Key; text: string } | null>(null);
  const [mute, setMute] = useState(false);
  const [game, setGame] = useState<Game | null>(null);
  const [failed, setFailed] = useState(false);
  const [escort, setEscort] = useState<{ bear: string; zone: ZoneId; free: boolean } | null>(null);
  const [unsaved, setUnsaved] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const handlers = useRef<GameEvents>(null!);
  const t = useCallback((key: Key) => UI[key][language], [language]);
  const controls = t('controls').replace('{keys}', useMoveKeys(language));
  const firstName = playerName?.trim().split(/\s+/)[0];
  const greet = (text: string): string => text.replace('{name}', firstName || t('recruit'));

  handlers.current = {
    onTarget: setTarget,
    onEscort: state => setEscort(current => state && current ? { ...current, free: state === 'free' } : null),
    onInteract: next => {
      sounds.talk();
      setPanel(next.kind === 'gus' ? { kind: 'dialogue' } : next.kind === 'board' ? { kind: 'board', zone: next.zone } : { kind: 'chat', with: next });
    },
    onPage: index => {
      if (!progress) return;
      const next = collectPage(progress, index);
      if (next === progress) return;
      sounds.page();
      setProgress(next);
      setToast({ id: Date.now(), label: 'pageFound', text: `${next.pages.length}/${PAGE_COUNT}` });
    },
    onZone: zone => {
      if (!progress || panel?.kind === 'title') return;
      const next = discoverZone(progress, zone);
      if (next === progress) return;
      sounds.zone();
      setProgress(next);
      setToast({ id: Date.now(), label: 'discovered', text: ZONE_NAMES[zone][language] });
      game?.hushCrowd(TOAST_SECONDS);
    }
  };

  useEffect(() => {
    store.load().then(setProgress, error => {
      console.error(error);
      setUnsaved(true);
      setProgress(newProgress());
    });
  }, [store]);
  useEffect(() => {
    if (!progress) return;
    store.save(progress).then(() => setUnsaved(false), error => {
      console.error(error);
      setUnsaved(true);
    });
  }, [store, progress]);

  useEffect(() => {
    let created: Game;
    try {
      created = new Game(stage.current!, {
        onTarget: value => handlers.current.onTarget(value),
        onInteract: value => handlers.current.onInteract(value),
        onPage: value => handlers.current.onPage(value),
        onZone: value => handlers.current.onZone(value),
        onEscort: value => handlers.current.onEscort(value)
      });
    } catch (error) {
      console.error(error);
      setFailed(true);
      return;
    }
    setGame(created);
    onReady?.(created);
    return () => created.dispose();
  }, [onReady]);

  useEffect(() => {
    game?.setLabels(Object.fromEntries(ZONE_KEYS.map(id => [id, ZONE_NAMES[id][language]])) as Record<ZoneId, string>);
  }, [game, language]);

  useEffect(() => { game?.setSociable(Boolean(agent)); }, [game, agent]);

  useEffect(() => {
    if (progress) game?.setScripts(scriptsFor(language, progress));
  }, [game, language, progress]);

  useEffect(() => {
    if (!game || !progress) return;
    game.showQuest(progress.stage === 'offer' || progress.stage === 'order', progress.stage === 'collect', progress.pages);
    game.showBadge(progress.stage === 'done');
    if (panel?.kind !== 'reward') game.setBeard(beardLevel(progress));
  }, [game, progress, panel]);

  useEffect(() => {
    if (!game) return;
    game.setPaused(panel !== null);
    game.setPortrait(panel?.kind === 'title' || panel?.kind === 'reward', panel?.kind === 'title' ? 1 : -1);
    game.faceTarget(panel?.kind === 'chat' ? panel.with : null);
    if (!panel) stage.current?.focus({ preventScroll: true });
  }, [game, panel]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), TOAST_SECONDS * 1000);
    return () => clearTimeout(timer);
  }, [toast]);

  const start = (fresh: boolean): void => {
    const next = discoverZone(fresh || !progress ? newProgress() : progress, 'camp');
    setProgress(next);
    setPanel(null);
  };

  const guideTo = (guide: Speaker, zone: ZoneId): void => {
    setEscort({ bear: nameOf(guide), zone, free: false });
    setPanel(null);
    game?.follow(guide, zone, t('followBubble'), t('arrivedBubble'));
  };

  const finishDialogue = (): void => {
    if (progress?.stage === 'offer') setProgress({ ...progress, stage: 'collect' });
    setPanel(progress?.stage === 'order' ? { kind: 'puzzle' } : null);
  };

  const win = (): void => {
    if (!progress || !game) return;
    const next: Progress = { ...progress, stage: 'done' };
    setProgress(next);
    setPanel({ kind: 'reward' });
    game.setBeard(beardLevel(next), true);
    game.celebrate();
    sounds.win();
  };

  const toggleFullscreen = (): void => {
    const change = document.fullscreenElement ? document.exitFullscreen() : root.current!.requestFullscreen();
    change.then(() => { if (!panel) stage.current?.focus(); }, console.error);
  };

  if (failed) return <div className="bbp bbp-failed"><p>{t('noWebgl')}</p></div>;

  const started = panel?.kind !== 'title';
  const goal: Record<Progress['stage'], Key> = { offer: 'goalOffer', collect: 'goalCollect', order: 'goalOrder', done: 'goalDone' };
  const beard = progress ? beardLevel(progress) : 0;

  return (
    <div className="bbp" ref={root} lang={language}>
      <div className="bbp-stage" ref={stage} tabIndex={0} role="application" aria-label={TITLE} />

      <div className="bbp-tools">
        <button type="button" className="bbp-language" aria-label={t('switchLanguage')} title={t('switchLanguage')} onClick={() => setLanguage(language === 'fr' ? 'en' : 'fr')}>
          {(['fr', 'en'] as const).map(code => <span key={code} className={code === language ? 'is-current' : ''}>{code.toUpperCase()}</span>)}
        </button>
        <button type="button" aria-pressed={mute} aria-label={t('mute')} onClick={() => { setMuted(!mute); setMute(!mute); }}>{mute ? '🔇' : '🔊'}</button>
        {document.fullscreenEnabled && <button type="button" aria-label={t('fullscreen')} title={t('fullscreen')} onClick={toggleFullscreen}>⛶</button>}
      </div>

      {started && progress && (
        <>
          <section className="bbp-quest" aria-live="polite">
            <strong>{t('quest')}</strong>
            <span>{t(goal[progress.stage])}{progress.stage === 'collect' && ` ${progress.pages.length}/${PAGE_COUNT}`}</span>
          </section>
          <section className="bbp-beard">
            <label htmlFor="bbp-beard">{t('beard')}</label>
            <meter id="bbp-beard" min={0} max={1} value={beard} />
            <span>{Math.round(beard * 100)} %</span>
            <span className="bbp-zones">{progress.zones.length}/{ZONES.length} {t('zones')}</span>
          </section>
          {game && <MiniMap game={game} progress={progress} />}
          {!panel && <p className="bbp-controls">{controls}</p>}
        </>
      )}

      {!panel && target && (
        <button type="button" className="bbp-prompt" onClick={() => game?.interact()}>
          <kbd>E</kbd> {target.kind === 'board' ? t('read') : t('talk').replace('{bear}', nameOf(target))}
        </button>
      )}

      {!panel && escort && (
        <p className="bbp-escort" role="status">
          <strong>{escort.bear} → {ZONE_NAMES[escort.zone][language]}</strong>
          {t(escort.free ? 'escortFree' : 'escortAuto').replace('{bear}', escort.bear)}
        </p>
      )}

      {unsaved && <p className="bbp-unsaved" role="alert">{t('unsaved')}</p>}

      <div className="bbp-toast" role="status">
        {toast && <p key={toast.id}><small>{t(toast.label)}</small>{toast.text}</p>}
      </div>

      {panel?.kind === 'title' && (
        <div className="bbp-title">
          <h1>{TITLE}</h1>
          {firstName && <p className="bbp-topic">{greet(t('welcome'))}</p>}
          <p>{t('pitch')}</p>
          {!progress && <p role="status">{t('loading')}</p>}
          {progress && (progress.zones.length > 0
            ? <>
                <button type="button" className="bbp-primary" onClick={() => start(false)}>{t('resume')}</button>
                <button type="button" className="bbp-link" onClick={() => start(true)}>{t('restart')}</button>
              </>
            : <button type="button" className="bbp-primary" onClick={() => start(true)}>{t('start')}</button>)}
          <p className="bbp-small">{controls}</p>
        </div>
      )}

      {panel?.kind === 'dialogue' && progress && (
        <Dialogue
          lines={DIALOGUES[progress.stage].map(line => greet(line[language]))}
          nextLabel={t('next')}
          lastLabel={t(progress.stage === 'offer' ? 'accept' : progress.stage === 'order' ? 'arrange' : 'close')}
          onDone={finishDialogue}
          askLabel={t('askBear')}
          onAsk={agent && progress.stage !== 'offer' ? () => setPanel({ kind: 'chat', with: { kind: 'gus' } }) : undefined}
        />
      )}

      {panel?.kind === 'chat' && agent && progress && (
        <Chat
          agent={agent}
          bear={nameOf(panel.with)}
          greeting={greet(t(panel.with.kind === 'gus' ? 'helloGus' : 'hello')).replace('{bear}', nameOf(panel.with))}
          t={t}
          describe={question => withSituation(question, { bear: nameOf(panel.with), player: firstName, zone: game?.currentZone ?? null, progress, language })}
          language={language}
          zone={game?.currentZone ?? null}
          onGuide={zone => guideTo(panel.with, zone)}
          onClose={() => setPanel(null)}
        />
      )}

      {panel?.kind === 'puzzle' && <Puzzle language={language} t={t} onWin={win} onClose={() => setPanel(null)} />}

      {panel?.kind === 'reward' && (
        <Card title={t('won')} className="bbp-side">
          <p>{t('reward')}</p>
          <ul>{TAKEAWAYS.map(item => <li key={item.en}>{item[language]}</li>)}</ul>
          <button type="button" className="bbp-primary" autoFocus onClick={() => setPanel(null)}>{t('continue')}</button>
        </Card>
      )}

      {panel?.kind === 'board' && (
        <Card title={ZONE_NAMES[panel.zone][language]} onClose={() => setPanel(null)}>
          <p className="bbp-topic">{ZONE_INFO[panel.zone].topic[language]}</p>
          {ZONE_INFO[panel.zone].pages.length > 0 && (
            <>
              <p>{t('boardPages')}</p>
              <ul>{ZONE_INFO[panel.zone].pages.map(page => <li key={page} lang="en">{page}</li>)}</ul>
            </>
          )}
          <p className="bbp-small">{t(panel.zone === 'summit' ? 'boardSummit' : 'boardSoon')}</p>
          <button type="button" className="bbp-primary" autoFocus onClick={() => setPanel(null)}>{t('close')}</button>
        </Card>
      )}
    </div>
  );
}

function Card({ title, className = '', onClose, children }: { title: string; className?: string; onClose?(): void; children: ReactNode }): JSX.Element {
  return (
    <div className={`bbp-card ${className}`} role="dialog" aria-label={title} onKeyDown={event => { if (event.key === 'Escape') onClose?.(); }}>
      <h2>{title}</h2>
      {children}
    </div>
  );
}

function Dialogue({ lines, nextLabel, lastLabel, onDone, askLabel, onAsk }: { lines: string[]; nextLabel: string; lastLabel: string; onDone(): void; askLabel: string; onAsk?(): void }): JSX.Element {
  const [index, setIndex] = useState(0);
  const last = index === lines.length - 1;
  return (
    <div className="bbp-dialogue" role="dialog" aria-label="Gus">
      <h2>Gus</h2>
      <p aria-live="polite">{lines[index]}</p>
      <div className="bbp-actions">
        <button type="button" className="bbp-primary" autoFocus onClick={() => {
          if (last) return onDone();
          sounds.talk();
          setIndex(index + 1);
        }}>{last ? lastLabel : nextLabel}</button>
        {last && onAsk && <button type="button" className="bbp-link" onClick={onAsk}>{askLabel}</button>}
      </div>
    </div>
  );
}

function shuffledActivities(): number[] {
  const order = FIRST_DAY.map((_, i) => i);
  do {
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
  } while (order.every((value, i) => value === i));
  return order;
}

function Puzzle({ language, t, onWin, onClose }: { language: Language; t(key: Key): string; onWin(): void; onClose(): void }): JSX.Element {
  const cards = useMemo(shuffledActivities, []);
  const [slots, setSlots] = useState<(number | null)[]>(() => FIRST_DAY.map(() => null));
  const [checked, setChecked] = useState(false);
  const change = (next: (number | null)[]): void => { setSlots(next); setChecked(false); };

  const check = (): void => {
    if (slots.every((value, i) => value === i)) return onWin();
    sounds.wrong();
    setChecked(true);
  };

  return (
    <Card title={t('quest')} className="bbp-wide" onClose={onClose}>
      <p>{t('puzzleHelp')}</p>
      <div className="bbp-puzzle">
        <ol>
          {slots.map((value, i) => (
            <li key={FIRST_DAY[i].time}>
              <time>{FIRST_DAY[i].time}</time>
              <button type="button" disabled={value === null}
                className={value === null ? 'bbp-slot' : checked ? (value === i ? 'bbp-slot is-right' : 'bbp-slot is-wrong') : 'bbp-slot is-filled'}
                onClick={() => change(slots.map((v, j) => j === i ? null : v))}>
                {value === null ? t('empty') : FIRST_DAY[value].what[language]}
              </button>
            </li>
          ))}
        </ol>
        <div className="bbp-pages">
          {cards.map(id => (
            <button type="button" key={id} disabled={slots.includes(id)}
              onClick={() => change(slots.map((v, j) => j === slots.indexOf(null) ? id : v))}>
              <strong>{FIRST_DAY[id].what[language]}</strong>
              <small>{FIRST_DAY[id].who[language]}</small>
            </button>
          ))}
        </div>
      </div>
      <p className="bbp-hint" role="status">{checked && t('wrong')}</p>
      <div className="bbp-actions">
        <button type="button" className="bbp-primary" disabled={slots.includes(null)} onClick={check}>{t('check')}</button>
        <button type="button" className="bbp-link" onClick={onClose}>{t('close')}</button>
      </div>
    </Card>
  );
}

const MAP = 150;

function MiniMap({ game, progress }: { game: Game; progress: Progress }): JSX.Element {
  const canvas = useRef<HTMLCanvasElement>(null);
  const arrow = useRef<HTMLElement>(null);
  const place = (x: number, z: number): { left: string; top: string } => ({
    left: `${(x / WORLD_RADIUS + 1) * 50}%`, top: `${(z / WORLD_RADIUS + 1) * 50}%`
  });

  useEffect(() => { game.drawMap(canvas.current!); }, [game]);
  useEffect(() => {
    let id = 0;
    const follow = (): void => {
      if (arrow.current) {
        Object.assign(arrow.current.style, place(game.player.x, game.player.z));
        arrow.current.style.transform = `translate(-50%, -50%) rotate(${Math.PI - game.heading}rad)`;
      }
      id = requestAnimationFrame(follow);
    };
    follow();
    return () => cancelAnimationFrame(id);
  }, [game]);

  return (
    <div className="bbp-map" aria-hidden="true">
      <canvas ref={canvas} width={MAP} height={MAP} />
      {ZONES.map(zone => <i key={zone.id} className={progress.zones.includes(zone.id) ? 'is-known' : ''} style={place(zone.x, zone.z)} />)}
      {progress.stage === 'collect' && PAGE_SPOTS.map(([x, z], i) => !progress.pages.includes(i) && <b key={i} style={place(x, z)} />)}
      <em ref={arrow} />
    </div>
  );
}
