import * as React from 'react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { SignInRequired, type BearAgent } from './agent';
import { acceptsGuide, placeIn, plainText, wantsGuide } from './agentText';
import { ZONE_NAMES, type Language, type UI } from './content';
import type { ZoneId } from './game/terrain';
import { sounds } from './sounds';

interface Message {
  from: 'bear' | 'player';
  text: string;
}

/** Leaves time to read the last bubble before setting off. */
const DEPARTURE = 1100;
const DEPARTURE_AFTER_ANSWER = 2500;

interface ChatProps {
  agent: BearAgent;
  bear: string;
  greeting: string;
  t(key: keyof typeof UI): string;
  /** Adds the player's situation to the question. */
  describe(question: string): string;
  language: Language;
  /** Where the player stands. */
  zone: ZoneId | null;
  /** Closes the chat and walks the player there. */
  onGuide(zone: ZoneId): void;
  onClose(): void;
}

export function Chat({ agent, bear, greeting, t, describe, language, zone, onGuide, onClose }: ChatProps): JSX.Element {
  const [messages, setMessages] = useState<Message[]>([{ from: 'bear', text: greeting }]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [update, setUpdate] = useState('');
  const [signIn, setSignIn] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const open = useRef(true);
  const [leaving, setLeaving] = useState(false);
  const lastAnswer = messages[messages.length - 1].from === 'bear' ? messages[messages.length - 1].text : '';
  const suggested = messages.length > 1 && !leaving ? placeIn(lastAnswer) : null;

  const failed = (error: unknown): boolean => {
    if (error instanceof SignInRequired) {
      setSignIn(true);
      return true;
    }
    console.error(error);
    return false;
  };

  useEffect(() => {
    open.current = true;
    // Opening the conversation takes a few seconds: do it while the player types.
    agent.connect().catch(error => { if (open.current) failed(error); });
    return () => { open.current = false; };
  }, [agent]);
  useEffect(() => { log.current?.scrollTo({ top: log.current.scrollHeight }); }, [messages, busy, update]);
  useEffect(() => { if (!busy && !signIn) input.current?.focus({ preventScroll: true }); }, [busy, signIn]);

  const say = (text: string): void => setMessages(list => [...list, { from: 'bear', text }]);

  const leave = (destination: ZoneId, delay: number): void => {
    setLeaving(true);
    setTimeout(() => { if (open.current) onGuide(destination); }, delay);
  };

  const guide = (destination: ZoneId): void => {
    if (destination === zone) return say(t('alreadyThere'));
    say(t('follow').replace('{zone}', ZONE_NAMES[destination][language]));
    leave(destination, DEPARTURE);
  };

  const send = (event: FormEvent): void => {
    event.preventDefault();
    const question = draft.trim();
    if (!question || busy || signIn || leaving) return;
    setDraft('');
    setMessages(list => [...list, { from: 'player', text: question }]);
    const asked = wantsGuide(question) || acceptsGuide(lastAnswer, question);
    if (asked) {
      // "There" is the last place a bear mentioned. No need to wait for the agent.
      const known = placeIn(question) ?? messages.filter(message => message.from === 'bear').map(message => placeIn(message.text)).reverse().find(Boolean);
      if (known) return guide(known);
    }
    setBusy(true);
    agent.ask(describe(question), text => { if (open.current) setUpdate(plainText(text)); }).then(answer => {
      if (!open.current) return;
      sounds.talk();
      say(plainText(answer));
      const destination = asked ? placeIn(answer) : null;
      if (destination && destination !== zone) leave(destination, DEPARTURE_AFTER_ANSWER);
    }, error => {
      if (!open.current) return;
      if (failed(error)) {
        setMessages(list => list.slice(0, -1));
        setDraft(question);
      } else say(t('chatFailed'));
    }).finally(() => {
      if (!open.current) return;
      setBusy(false);
      setUpdate('');
    });
  };

  const login = (): void => {
    agent.signIn().then(() => {
      if (!open.current) return;
      setSignIn(false);
      agent.connect().catch(error => { if (open.current) failed(error); });
    }, error => console.error(error));
  };

  return (
    <div className="bbp-dialogue bbp-chat" role="dialog" aria-label={bear} onKeyDown={event => { if (event.key === 'Escape') onClose(); }}>
      <button type="button" className="bbp-close" aria-label={t('close')} title={t('close')} onClick={onClose}>✕</button>
      <h2>{bear}</h2>
      <div className="bbp-log" role="log" ref={log} tabIndex={0} aria-label={t('chatLog')}>
        {messages.map((message, i) => <p key={i} className={`is-${message.from}`}>{message.text}</p>)}
        {busy && <p className="is-bear is-thinking">{update || t('thinking').replace('{bear}', bear)}</p>}
        {suggested && suggested !== zone && !busy && (
          <button type="button" className="bbp-guide" onClick={() => guide(suggested)}>{t('takeMe').replace('{zone}', ZONE_NAMES[suggested][language])}</button>
        )}
      </div>
      {signIn
        ? <div className="bbp-actions">
            <span>{t('signInWhy')}</span>
            <button type="button" className="bbp-primary" autoFocus onClick={login}>{t('signIn')}</button>
          </div>
        : <form onSubmit={send}>
            <input ref={input} value={draft} maxLength={400} autoComplete="off" aria-label={t('askLabel')} placeholder={t('askLabel')}
              onChange={event => setDraft(event.target.value)} />
            <button type="submit" className="bbp-primary" disabled={busy || leaving || !draft.trim()}>{t('send')}</button>
          </form>}
      <p className="bbp-small">{t('aiNotice')}</p>
    </div>
  );
}
