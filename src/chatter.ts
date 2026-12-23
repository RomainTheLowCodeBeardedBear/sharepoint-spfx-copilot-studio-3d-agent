import type { Language } from './content';
import type { CrowdId, Scripts } from './game/crowd';
import type { Progress } from './progress';

type Text = Record<Language, string>;

interface Talk {
  /** Leave out to hear it at any time. */
  when?(progress: Progress): boolean;
  lines: [speaker: number, text: Text][];
}

const missing = (page: number): ((p: Progress) => boolean) => p => p.stage === 'collect' && !p.pages.includes(page);

/**
 * Overheard conversations. Keep every line very short: players read them while walking.
 * Only mention things that really exist in the park.
 */
const TALKS: Record<CrowdId, Talk[]> = {
  table: [
    { when: p => p.stage === 'offer', lines: [
      [0, { fr: 'Gus a l’air perdu…', en: 'Gus looks lost…' }],
      [1, { fr: 'Son planning s’est envolé !', en: 'His schedule blew away!' }]
    ] },
    { when: missing(2), lines: [
      [0, { fr: 'Une page, là-bas !', en: 'A page, over there!' }],
      [1, { fr: 'Au bord du lac ?', en: 'By the lake?' }]
    ] },
    { when: missing(0), lines: [
      [1, { fr: 'Ça brille, non ?', en: 'Something’s glowing.' }],
      [0, { fr: 'Derrière la cabane violette !', en: 'Behind the purple cabin!' }]
    ] },
    { lines: [
      [0, { fr: 'T’as nagé dans le lac ?', en: 'Been in the lake yet?' }],
      [1, { fr: 'Oui ! Barbe trempée.', en: 'Yes! Soggy beard.' }]
    ] },
    { lines: [
      [1, { fr: 'Les ruches sont énormes !', en: 'Those hives are huge!' }],
      [0, { fr: 'À la réserve de miel ?', en: 'At the honey reserve?' }],
      [1, { fr: 'Vas-y, ça vaut le coup.', en: 'Go, it’s worth it.' }]
    ] }
  ],
  tents: [
    { when: missing(1), lines: [
      [0, { fr: 'Un papier a volé…', en: 'A paper flew by…' }],
      [1, { fr: 'Derrière la grande cabane !', en: 'Behind the big cabin!' }]
    ] },
    { when: missing(4), lines: [
      [1, { fr: 'Et ce rayon jaune ?', en: 'That yellow beam?' }],
      [0, { fr: 'À l’ouest, vers la tour.', en: 'West, near the tower.' }]
    ] },
    { lines: [
      [0, { fr: 'T’es monté au sommet ?', en: 'Been to the summit?' }],
      [1, { fr: 'La vue est dingue !', en: 'The view is crazy!' }]
    ] },
    { lines: [
      [1, { fr: 'J’ai mal aux pattes…', en: 'My paws hurt…' }],
      [0, { fr: 'File aux sources chaudes !', en: 'Try the hot springs!' }]
    ] },
    { lines: [
      [0, { fr: 'Astuce : cours avec Maj.', en: 'Tip: hold Shift to run.' }],
      [1, { fr: 'Ah, ça change tout !', en: 'Oh, that helps!' }]
    ] }
  ],
  career: [
    { when: missing(3), lines: [
      [0, { fr: 'T’as vu la page ?', en: 'Seen that page?' }],
      [1, { fr: 'Plus bas, sur le sentier.', en: 'Further down the trail.' }]
    ] },
    { lines: [
      [0, { fr: 'Prêt pour la montée ?', en: 'Ready for the climb?' }],
      [1, { fr: 'Trois refuges, puis le sommet !', en: 'Three shelters, then the top!' }]
    ] },
    { lines: [
      [1, { fr: 'J’ai trouvé un mentor.', en: 'I found a mentor.' }],
      [0, { fr: 'Ça change tout, hein ?', en: 'Makes a difference, right?' }]
    ] }
  ],
  benefits: [
    { lines: [
      [0, { fr: 'Aaaah… quel bonheur.', en: 'Aaaah… pure bliss.' }],
      [1, { fr: 'Déconnecter, c’est un droit !', en: 'Switching off is a right!' }]
    ] },
    { lines: [
      [1, { fr: 'Et la mutuelle ?', en: 'What about health cover?' }],
      [0, { fr: 'Lis le panneau, là.', en: 'Read the sign, there.' }]
    ] },
    { lines: [
      [0, { fr: 'Ce soir, feu de camp ?', en: 'Campfire tonight?' }],
      [1, { fr: 'Toujours partant !', en: 'Always!' }]
    ] }
  ],
  compensation: [
    { lines: [
      [0, { fr: 'Où est ma fiche de paie ?', en: 'Where’s my payslip?' }],
      [1, { fr: 'Dans ton espace RH !', en: 'In your HR space!' }]
    ] },
    { lines: [
      [1, { fr: 'Un mail veut mon RIB…', en: 'An email wants my bank details…' }],
      [0, { fr: 'Piège ! Préviens l’IT.', en: 'It’s a trap! Tell IT.' }]
    ] },
    { lines: [
      [0, { fr: 'Ce miel… miam.', en: 'This honey… yum.' }],
      [1, { fr: 'Pas dans la barbe !', en: 'Not in your beard!' }]
    ] }
  ],
  culture: [
    { lines: [
      [0, { fr: 'Une histoire ?', en: 'Story time?' }],
      [1, { fr: 'Celle de l’ours sans barbe !', en: 'The beardless bear!' }],
      [2, { fr: 'Trop effrayant…', en: 'Too scary…' }]
    ] },
    { lines: [
      [2, { fr: 'Merci pour hier !', en: 'Thanks for yesterday!' }],
      [0, { fr: 'Ça fait plaisir, ça.', en: 'That’s nice to hear.' }]
    ] },
    { lines: [
      [1, { fr: 'Qui a vu la tour de guet ?', en: 'Seen the watchtower?' }],
      [2, { fr: 'Plein ouest ! Ça grimpe.', en: 'Due west! It’s steep.' }]
    ] }
  ],
  safety: [
    { lines: [
      [0, { fr: 'Session verrouillée ?', en: 'Screen locked?' }],
      [1, { fr: 'Toujours !', en: 'Always!' }]
    ] },
    { lines: [
      [1, { fr: 'Un truc te gêne ?', en: 'Something wrong?' }],
      [0, { fr: 'Parles-en, on t’écoute.', en: 'Speak up, we listen.' }]
    ] },
    { lines: [
      [0, { fr: 'De la fumée au sud !', en: 'Smoke to the south!' }],
      [1, { fr: 'C’est le feu de camp…', en: 'That’s the campfire…' }]
    ] }
  ],
  summit: [
    { lines: [[0, { fr: '90 jours… et quelle vue.', en: '90 days… and what a view.' }]] },
    { lines: [[0, { fr: 'Ma barbe a poussé ici.', en: 'My beard grew up here.' }]] },
    { lines: [[0, { fr: 'Tu vois le lac, en bas ?', en: 'See the lake down there?' }]] }
  ],
  fireWalker: [
    { lines: [[0, { fr: 'Ça sent le feu de camp !', en: 'I smell a campfire!' }]] },
    { lines: [[0, { fr: 'Marcher, ça fait du bien.', en: 'A walk does you good.' }]] }
  ],
  springsWalker: [
    { lines: [[0, { fr: 'Vite, un bain chaud…', en: 'Hot bath, here I come…' }]] },
    { lines: [[0, { fr: 'Les sources ? Tout droit !', en: 'The springs? Straight on!' }]] }
  ]
};

export function scriptsFor(language: Language, progress: Progress): Scripts {
  return Object.fromEntries(Object.entries(TALKS).map(([id, talks]) => [
    id,
    talks.filter(talk => !talk.when || talk.when(progress)).map(talk => talk.lines.map(([speaker, text]) => [speaker, text[language]]))
  ])) as Scripts;
}
