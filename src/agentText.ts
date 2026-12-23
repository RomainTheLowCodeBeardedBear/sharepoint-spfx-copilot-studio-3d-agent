import { ZONE_NAMES, type Language } from './content';
import type { ZoneId } from './game/terrain';
import { PAGE_COUNT, type Progress } from './progress';

export interface Situation {
  bear: string;
  player?: string;
  zone: ZoneId | null;
  progress: Progress;
  language: Language;
}

const STAGES: Record<Progress['stage'], (pages: number) => string> = {
  offer: () => 'pas encore commencée, il faut parler à Gus',
  collect: pages => `cherche les pages du planning, ${pages}/${PAGE_COUNT} trouvées`,
  order: () => 'a les 5 pages, doit remettre la journée dans l’ordre avec Gus',
  done: () => 'terminée'
};

/** Everything the agent needs to answer in character. Sent with each question because the player moves around. */
export function withSituation(question: string, { bear, player, zone, progress, language }: Situation): string {
  return [
    '[Contexte du jeu]',
    `Ours joué : ${bear}`,
    `Joueur : ${player || 'inconnu'}`,
    `Zone : ${zone ? ZONE_NAMES[zone].fr : 'sur un sentier'}`,
    `Quête « Ta première journée » : ${STAGES[progress.stage](progress.pages.length)}`,
    `Zones découvertes : ${progress.zones.map(id => ZONE_NAMES[id].fr).join(', ') || 'aucune'}`,
    'Accompagnement : tu peux conduire le joueur jusqu’à un lieu du parc. S’il veut y aller, nomme le lieu, le jeu s’occupe du trajet.',
    `Langue de réponse : ${language === 'fr' ? 'français' : 'anglais'}`,
    '',
    '[Question du joueur]',
    question
  ].join('\n');
}

const simplify = (text: string): string =>
  text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’`]/g, '\'');

const PLACES: [ZoneId, RegExp][] = [
  ['career', /sentier des carrieres|career trail/],
  ['benefits', /sources? chaudes?|hot springs?/],
  ['compensation', /reserve de miel|honey reserve/],
  ['culture', /feu de camp|camp ?fire/],
  ['safety', /tour de guet|watch ?tower/],
  ['summit', /sommet|summit/],
  ['camp', /(?<!feu de )\bcamp\b(?! ?fire)/]
];

/** The place a text sends to. The camp comes last: directions often start from it. */
export function placeIn(text: string): ZoneId | null {
  const plain = simplify(text);
  const found = PLACES.map(([id, name]) => ({ id, at: plain.search(name) })).filter(({ at }) => at >= 0);
  const others = found.filter(({ id }) => id !== 'camp').sort((a, b) => a.at - b.at);
  return (others[0] ?? found[0])?.id ?? null;
}

const TAKE_ME = [
  /\b(?:em+en|am+en|accompagn|guid|condui|escort)\w*[ -](?:moi|nous)\b/,
  /\b(?:m'|me |nous )(?:em+en|am+en|accompagn|guid|condui|escort)\w*/,
  /montre[ -]moi (?:le chemin|la route|ou c'est)/,
  /\b(?:take|lead|guide|walk|bring) (?:me|us)\b/,
  /show (?:me|us) the way|lead the way/,
  /^(?:ok(?:ay)?,? )?(?:on y va|allons[ -]y|let'?s go)\b/
];

/** True when the player asks to be taken somewhere. */
export const wantsGuide = (text: string): boolean => TAKE_ME.some(pattern => pattern.test(simplify(text).trim()));

const OFFER = /\b(?:em+en|am+en|accompagn|guid|condui)\w*[^.!?]*\?|\b(?:take|lead|guide|walk|show) you\b[^.!?]*\?/;
const YES = /^(?:oui|ouais|ouep|ok|okay|d'accord|volontiers|carrement|vas[ -]y|avec plaisir|je veux bien|go|yes|yeah|yep|sure|please)\b[^?]*$/;

/** True when a bear offered to show the way and the player simply says yes. */
export function acceptsGuide(offer: string, reply: string): boolean {
  const answer = simplify(reply).trim();
  return OFFER.test(simplify(offer)) && answer.length < 40 && YES.test(answer) && !/\b(?:mais|but)\b/.test(answer);
}

/** Bubbles show plain text: drops the Markdown and source marks an agent may add. */
export function plainText(text: string): string {
  return text
    .replace(/^\[\d+\]:.*$/gm, '')
    .replace(/【[^】]*】|\[\^?\d+\^?\](?:\([^)]*\))?/g, '')
    .replace(/!?\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/(\*\*|__|`)(.+?)\1/g, '$2')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^\s*[*-]\s+/gm, '• ')
    .replace(/[ \t]+([.,\n]|$)/g, '$1')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
