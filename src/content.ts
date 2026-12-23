import type { CrowdId } from './game/crowd';
import type { ZoneId } from './game/terrain';

export type Language = 'fr' | 'en';
type Text = Record<Language, string>;

export const TITLE = 'Low Code Bearded Bear Park';

export const ZONE_NAMES: Record<ZoneId, Text> = {
  camp: { fr: 'Camp de base', en: 'Base camp' },
  career: { fr: 'Sentier des carrières', en: 'Career trail' },
  benefits: { fr: 'Sources chaudes', en: 'Hot springs' },
  compensation: { fr: 'Réserve de miel', en: 'Honey reserve' },
  culture: { fr: 'Feu de camp', en: 'Campfire' },
  safety: { fr: 'Tour de guet', en: 'Watchtower' },
  summit: { fr: 'Sommet du jour 90', en: 'Day 90 summit' }
};

export const ZONE_INFO: Record<ZoneId, { topic: Text; pages: string[] }> = {
  camp: { topic: { fr: 'Bien démarrer', en: 'Getting started' }, pages: ['New employees', 'Contact HR', 'HR FAQ', 'Managing time off'] },
  career: { topic: { fr: 'Carrière et formation', en: 'Career and learning' }, pages: ['Learning and development', 'Mentoring', 'Careers and internal mobility', 'Interviewing guide'] },
  benefits: { topic: { fr: 'Santé et bien-être', en: 'Health and wellbeing' }, pages: ['Health and insurance', 'Wellbeing at work'] },
  compensation: { topic: { fr: 'Salaire et avantages', en: 'Pay and rewards' }, pages: ['Pay and payslips', 'Rewards and stock', 'Financial wellness and retirement'] },
  culture: { topic: { fr: 'Culture et vie d’équipe', en: 'Culture and team life' }, pages: ['Our values', 'Innovation and collaboration', 'Volunteering', 'Celebrating our people'] },
  safety: { topic: { fr: 'Sécurité et règles du parc', en: 'Safety and park rules' }, pages: ['Policies and procedures', 'Raising a concern'] },
  summit: { topic: { fr: 'La fin du parcours', en: 'The end of the trail' }, pages: [] }
};

/** Names of the park regulars, in the order they stand in each group. */
export const BEAR_NAMES: Record<CrowdId, string[]> = {
  table: ['Nina', 'Oscar'],
  tents: ['Léo', 'Suzie'],
  career: ['Marcel', 'Inès'],
  benefits: ['Rosa', 'Félix'],
  compensation: ['Mia', 'Basile'],
  culture: ['Jo', 'Lila', 'Hugo'],
  safety: ['Vera', 'Tom'],
  summit: ['Papi Barbe'],
  fireWalker: ['Zoé'],
  springsWalker: ['Milo']
};

export interface Activity {
  time: string;
  what: Text;
  who: Text;
}

/** In the right order: the array index is the answer. */
export const FIRST_DAY: Activity[] = [
  { time: '09:00', what: { fr: 'Accueil et remise du badge', en: 'Welcome and badge handover' }, who: { fr: 'Office Manager', en: 'Office Manager' } },
  { time: '09:30', what: { fr: 'Visite du site et rencontre de l’équipe', en: 'Site tour and team introductions' }, who: { fr: 'Ton buddy', en: 'Your buddy' } },
  { time: '10:30', what: { fr: 'Installation du poste et des comptes', en: 'Workstation and account setup' }, who: { fr: 'Support IT', en: 'IT Support' } },
  { time: '14:00', what: { fr: 'Entretien d’intégration et objectifs', en: 'Onboarding interview and objectives' }, who: { fr: 'Ton manager', en: 'Your manager' } },
  { time: '16:00', what: { fr: 'Point administratif RH', en: 'HR administrative session' }, who: { fr: 'Administration RH', en: 'HR Administration' } }
];

export const DIALOGUES: Record<'offer' | 'collect' | 'order' | 'done', Text[]> = {
  offer: [
    { fr: 'Salut {name} ! Moi c’est Gus, ton buddy. Bienvenue au parc.', en: 'Hi {name}! I’m Gus, your buddy. Welcome to the park.' },
    { fr: 'Trois poils au menton… on a tous commencé comme ça. Ici, la barbe pousse avec ce que tu apprends.', en: 'Three hairs on your chin… we all started there. Around here, your beard grows with what you learn.' },
    { fr: 'Petit souci : le vent a éparpillé les 5 pages du planning de ta première journée. Suis les faisceaux jaunes et rapporte-les-moi !', en: 'Small problem: the wind scattered the 5 pages of your first-day schedule. Follow the yellow beams and bring them back!' }
  ],
  collect: [
    { fr: 'Il manque encore des pages. Cherche les faisceaux jaunes, tout autour du camp.', en: 'Some pages are still missing. Look for the yellow beams, all around the camp.' }
  ],
  order: [
    { fr: 'Les 5 pages, bravo ! Sauf qu’elles sont toutes mélangées. Aide-moi à remettre ta journée dans l’ordre.', en: 'All 5 pages, well done! But they are completely mixed up. Help me put your day back in order.' }
  ],
  done: [
    { fr: 'Belle barbe naissante ! Va explorer le parc : les prochaines quêtes arrivent bientôt.', en: 'That beard is coming along! Go explore the park: the next quests are coming soon.' }
  ]
};

export const TAKEAWAYS: Text[] = [
  { fr: 'Ta première personne ressource, c’est ton buddy.', en: 'Your buddy is your first go-to person.' },
  { fr: 'Envoie ta pièce d’identité et ton RIB aux RH, puis active ton badge et tes comptes.', en: 'Send your ID and bank details to HR, then activate your badge and accounts.' },
  { fr: 'Tu fais le point avec ton manager à J30, J60 et J90.', en: 'You review progress with your manager on days 30, 60 and 90.' }
];

export const UI = {
  start: { fr: 'Entrer dans le parc', en: 'Enter the park' },
  resume: { fr: 'Reprendre l’aventure', en: 'Continue the adventure' },
  restart: { fr: 'Recommencer à zéro', en: 'Start over' },
  pitch: { fr: '90 jours pour passer de nouvelle recrue à légende barbue.', en: '90 days to go from new recruit to bearded legend.' },
  controls: { fr: '{keys} ou flèches : bouger · Maj : courir · Espace : sauter · Souris : regarder · E : interagir', en: '{keys} or arrows: move · Shift: run · Space: jump · Mouse: look · E: interact' },
  beard: { fr: 'Barbe', en: 'Beard' },
  talk: { fr: 'Parler à {bear}', en: 'Talk to {bear}' },
  read: { fr: 'Lire le panneau', en: 'Read the sign' },
  next: { fr: 'Suivant', en: 'Next' },
  close: { fr: 'Fermer', en: 'Close' },
  accept: { fr: 'C’est parti !', en: 'Let’s go!' },
  arrange: { fr: 'Voir les pages', en: 'See the pages' },
  quest: { fr: 'Ta première journée', en: 'Your first day' },
  goalOffer: { fr: 'Parle à Gus, l’ours au hoodie turquoise', en: 'Talk to Gus, the bear in the teal hoodie' },
  goalCollect: { fr: 'Retrouve les pages du planning', en: 'Find the schedule pages' },
  goalOrder: { fr: 'Rapporte les pages à Gus', en: 'Bring the pages back to Gus' },
  goalDone: { fr: 'Quête terminée. Explore le parc !', en: 'Quest complete. Explore the park!' },
  discovered: { fr: 'Zone découverte', en: 'Zone discovered' },
  pageFound: { fr: 'Page trouvée', en: 'Page found' },
  zones: { fr: 'zones', en: 'zones' },
  puzzleHelp: { fr: 'Clique sur une activité pour la placer dans le premier créneau libre. Clique sur un créneau pour la retirer.', en: 'Click an activity to place it in the first free slot. Click a slot to take it back.' },
  empty: { fr: 'Créneau libre', en: 'Free slot' },
  check: { fr: 'Vérifier', en: 'Check' },
  wrong: { fr: 'Presque ! Les créneaux en rouge ne sont pas au bon endroit. Pense à ce qu’il te faut avant de pouvoir travailler.', en: 'Almost! The red slots are in the wrong place. Think about what you need before you can start working.' },
  won: { fr: 'Ta barbe pousse !', en: 'Your beard is growing!' },
  reward: { fr: 'Premier écusson gagné. À retenir :', en: 'First badge earned. Remember:' },
  continue: { fr: 'Continuer à explorer', en: 'Keep exploring' },
  boardPages: { fr: 'Pages de l’intranet qui prendront vie ici :', en: 'Intranet pages that will come to life here:' },
  boardSoon: { fr: 'Les quêtes de cette zone arrivent dans une prochaine version.', en: 'Quests for this zone are coming in a future version.' },
  boardSummit: { fr: 'Reviens ici au jour 90, avec une barbe légendaire.', en: 'Come back on day 90, with a legendary beard.' },
  recruit: { fr: 'la nouvelle recrue', en: 'new recruit' },
  welcome: { fr: 'Bienvenue, {name} !', en: 'Welcome, {name}!' },
  loading: { fr: 'On retrouve ta partie…', en: 'Finding your game…' },
  unsaved: { fr: 'Ta progression ne s’enregistre pas pour le moment. Tu peux continuer à jouer.', en: 'Your progress is not being saved right now. You can keep playing.' },
  fullscreen: { fr: 'Plein écran', en: 'Full screen' },
  askBear: { fr: 'Poser une question', en: 'Ask a question' },
  hello: { fr: 'Salut {name} ! Moi c’est {bear}. Qu’est-ce que tu veux savoir ?', en: 'Hi {name}! I’m {bear}. What would you like to know?' },
  helloGus: { fr: 'Je t’écoute, {name}. Le parc, les RH, ta quête… demande-moi !', en: 'I’m listening, {name}. The park, HR, your quest… just ask!' },
  takeMe: { fr: '🐾 Emmène-moi : {zone}', en: '🐾 Take me there: {zone}' },
  follow: { fr: 'Suis-moi ! Direction : {zone}.', en: 'Follow me! Next stop: {zone}.' },
  followBubble: { fr: 'Suis-moi !', en: 'Follow me!' },
  arrivedBubble: { fr: 'On y est ! Lis le panneau.', en: 'Here we are! Read the sign.' },
  alreadyThere: { fr: 'On y est déjà ! Regarde autour de toi, le panneau est tout près.', en: 'We’re already there! Look around, the sign is close by.' },
  escortAuto: { fr: 'Bouge pour reprendre la main', en: 'Move to take back control' },
  escortFree: { fr: 'Suis {bear} pour y aller', en: 'Follow {bear} to get there' },
  askLabel: { fr: 'Ta question', en: 'Your question' },
  send: { fr: 'Envoyer', en: 'Send' },
  thinking: { fr: '{bear} se gratte la barbe…', en: '{bear} is scratching their beard…' },
  chatLog: { fr: 'Conversation', en: 'Conversation' },
  chatFailed: { fr: 'Oups, j’ai perdu le fil… Repose-moi ta question dans un instant, ou lis le panneau le plus proche.', en: 'Oops, I lost my train of thought… Ask me again in a moment, or read the nearest sign.' },
  signInWhy: { fr: 'Pour discuter, confirme ton compte professionnel.', en: 'To chat, confirm your work account.' },
  signIn: { fr: 'Se connecter', en: 'Sign in' },
  aiNotice: { fr: 'Réponses générées par IA. Vérifie les informations RH sur l’intranet.', en: 'Answers are generated by AI. Check HR information on the intranet.' },
  switchLanguage: { fr: 'Français. Passer en anglais', en: 'English. Switch to French' },
  mute: { fr: 'Couper le son', en: 'Mute sound' },
  noWebgl: { fr: 'Ce navigateur ne peut pas afficher la 3D (WebGL indisponible).', en: 'This browser cannot display 3D (WebGL is unavailable).' }
} satisfies Record<string, Text>;
