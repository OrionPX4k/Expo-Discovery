/**
 * Le sommaire des PoC. Les pages « poc/ » sont des pages de démonstration pour
 * développeurs : leurs textes sont en français en dur, exprès. Les écrans de la
 * démo (« demo/ ») sont, eux, entièrement traduits comme dans la vraie app.
 */
import { router, type Href } from 'expo-router';

import { Avatar, Banner, ListCard, Screen, Text } from '@/ui';

const STEPS: { step: string; title: string; description: string; href: Href }[] = [
  {
    step: '1',
    title: 'Thème et tokens',
    description: 'Les couleurs du Figma, clair / sombre / contraste, texte agrandi.',
    href: '/poc/theme',
  },
  {
    step: '2',
    title: 'Kit UI',
    description: 'Tous les composants et leurs états, comme un mini Storybook.',
    href: '/poc/ui-kit',
  },
  {
    step: '3',
    title: 'Traductions',
    description: 'FR / ES / EN, pluriels, argent, dates, langue de secours.',
    href: '/poc/i18n',
  },
  {
    step: '4·5',
    title: 'Navigation et connexion',
    description: 'Une mini-app : gardes, choix du commerce, onglets selon les droits.',
    href: '/demo',
  },
  {
    step: '6',
    title: 'Données',
    description: 'React Query : chargement, vide, erreur, interdit, cache par commerce.',
    href: '/poc/data',
  },
  {
    step: '!',
    title: 'Erreurs',
    description: 'Chaque code d’erreur de l’API, son message et la réaction de l’app.',
    href: '/poc/errors',
  },
];

export default function Home() {
  return (
    <Screen title="Expo Discovery" subtitle="Un PoC par étape du front HermesCRM">
      <Banner tone="info" title="Étape 0 · Figma">
        Les valeurs viennent de la page « Système » des maquettes. Le détail est dans
        docs/00-figma.md.
      </Banner>
      {STEPS.map((s) => (
        <ListCard
          key={s.title}
          title={s.title}
          description={s.description}
          leading={<Avatar initials={s.step} color="raised" size={56} />}
          onPress={() => router.push(s.href)}
        />
      ))}
    </Screen>
  );
}
