import { acceptsGuide, placeIn, plainText, wantsGuide, withSituation } from './agentText';

describe('plainText', () => {
  it('drops Markdown and source marks but keeps the sentence', () => {
    expect(plainText('**File** aux [sources chaudes](https://x.test/a) [1].\n\n[1]: https://x.test "Source"')).toBe('File aux sources chaudes.');
    expect(plainText('# Congés\n- `1 jour` par an【4:0†source】')).toBe('Congés\n• 1 jour par an');
  });

  it('leaves ordinary text alone', () => {
    expect(plainText('Badge à 9 h : 2 * 3 pages, non ?')).toBe('Badge à 9 h : 2 * 3 pages, non ?');
  });
});

describe('being taken somewhere', () => {
  it.each([
    'emene moi la bas je sais pas comment y aller', 'Emmène-moi !', 'Tu peux m’accompagner ?', 'guide-moi stp', 'On y va !',
    'montre-moi le chemin', 'Can you take me there?', 'Show me the way'
  ])('understands "%s"', text => expect(wantsGuide(text)).toBe(true));

  it.each(['Où est la mutuelle ?', 'Je déménage, combien de jours ?', 'Il y a un guide du parc ?', 'Mon manager doit être prévenu ?'])(
    'ignores "%s"', text => expect(wantsGuide(text)).toBe(false));

  it('takes a yes only as the answer to an offer', () => {
    const offer = 'Le bon endroit, c’est les Sources chaudes. Tu veux que je t’y conduise ?';
    expect(acceptsGuide(offer, 'oui stp')).toBe(true);
    expect(acceptsGuide('Want me to take you there?', 'Yes please!')).toBe(true);
    expect(acceptsGuide(offer, 'oui mais c’est quoi la mutuelle')).toBe(false);
    expect(acceptsGuide(offer, 'Non merci')).toBe(false);
    expect(acceptsGuide('Tu connais déjà la mutuelle ?', 'oui')).toBe(false);
  });

  it('finds the destination, not the starting point', () => {
    expect(placeIn('Va aux Sources chaudes, à l’est du camp de base')).toBe('benefits');
    expect(placeIn('Depuis le camp de base, monte au Sentier des carrières')).toBe('career');
    expect(placeIn('Rejoins le feu de camp')).toBe('culture');
    expect(placeIn('Ramène-moi au camp')).toBe('camp');
    expect(placeIn('Je ne sais pas')).toBeNull();
  });
});

describe('withSituation', () => {
  it('describes the player without giving the puzzle away', () => {
    const text = withSituation('Je suis bloqué', {
      bear: 'Gus', player: 'Romain', zone: null, language: 'en',
      progress: { stage: 'collect', pages: [0, 3], zones: ['camp'] }
    });
    expect(text).toContain('2/5 trouvées');
    expect(text).toContain('sur un sentier');
    expect(text).toContain('anglais');
    expect(text.endsWith('Je suis bloqué')).toBe(true);
  });
});
