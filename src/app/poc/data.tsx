/**
 * PoC ÉTAPE 6 — Les quatre états de toute liste : chargement, vide, erreur, données.
 * Le faux serveur change de « scénario » pour les montrer un par un, avec le même code
 * d'écran. On voit aussi le cache : chaque clé commence par ['b', idDuCommerce].
 *
 * Ce PoC se connecte tout seul avec le compte de démonstration.
 */
import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { ActivityIndicator } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ErrorNotice } from '@/errors/ErrorNotice';
import { useTasks } from '@/features/business';
import { useSession } from '@/features/session';
import { mockServer, type Scenario } from '@/mock-api/server';
import { forgetOtherBusinesses } from '@/services/query-client';
import {
  Banner,
  Button,
  Card,
  EmptyState,
  Heading,
  ListCard,
  Row,
  Screen,
  Segments,
  Text,
  useTheme,
} from '@/ui';

const BUSINESSES = ['floristeria-rosa', 'atelier-lune'] as const;

function TaskList({ businessId }: { businessId: string }) {
  const { t } = useTranslation();
  const theme = useTheme();
  const tasks = useTasks(businessId, 'all');

  // 1. Chargement (la première fois seulement : ensuite on montre le cache)
  if (tasks.isPending) {
    return (
      <ActivityIndicator
        color={theme.color.primary}
        accessibilityLabel={t('tasks.loading')}
        style={{ padding: theme.space.xxl }}
      />
    );
  }
  // 2. Erreur (y compris « interdit ») : le composant choisit le message et le bouton
  if (tasks.isError)
    return <ErrorNotice error={tasks.error} onRetry={() => void tasks.refetch()} />;
  // 3. Vide
  if (tasks.data.tasks.length === 0) {
    return <EmptyState title={t('tasks.empty.title')} message={t('tasks.empty.message')} />;
  }
  // 4. Données
  return (
    <>
      {tasks.isFetching && <Text color="textMuted">Mise à jour en arrière-plan…</Text>}
      {tasks.data.tasks.map((task) => (
        <ListCard key={task.id} title={task.title} description={t(`tasks.status.${task.status}`)} />
      ))}
    </>
  );
}

export default function DataPoc() {
  const client = useQueryClient();
  const { session, signIn } = useSession();
  const [scenario, setScenario] = useState<Scenario>(mockServer.scenario);
  const [businessId, setBusinessId] = useState<string>(BUSINESSES[0]);
  const [, forceRender] = useState(0);

  useEffect(() => {
    if (session === null) void signIn('rosa@floristeria-rosa.es', 'fleurs-du-marche');
  }, [session, signIn]);

  const cacheKeys = client
    .getQueryCache()
    .getAll()
    .map((q) => JSON.stringify(q.queryKey));

  if (session === null)
    return (
      <Screen>
        <Text>Connexion au compte de démonstration…</Text>
      </Screen>
    );

  return (
    <Screen>
      <Heading level={2} variant="subtitle">
        Scénario du faux serveur
      </Heading>
      <Segments<Scenario>
        options={[
          { value: 'normal', label: 'Normal' },
          { value: 'slow', label: 'Lent' },
          { value: 'empty', label: 'Vide' },
          { value: 'error', label: 'Erreur' },
          { value: 'forbidden', label: 'Interdit' },
        ]}
        value={scenario}
        onChange={(next) => {
          mockServer.scenario = next;
          setScenario(next);
          // On jette le cache des tâches pour voir le nouvel état tout de suite.
          void client.resetQueries({ queryKey: ['b', businessId, 'tasks'] });
        }}
      />

      <Heading level={2} variant="subtitle">
        Commerce
      </Heading>
      <Segments
        options={BUSINESSES.map((b) => ({ value: b, label: b }))}
        value={businessId}
        onChange={(next) => {
          forgetOtherBusinesses(client, next);
          setBusinessId(next);
        }}
      />

      <Card>
        <TaskList businessId={businessId} />
      </Card>

      <Heading level={2} variant="subtitle">
        Ce qu’il y a dans le cache
      </Heading>
      <Banner tone="info">
        Changer de commerce efface les clés de l’autre : ses données ne peuvent plus s’afficher par
        erreur.
      </Banner>
      <Card>
        {cacheKeys.map((key) => (
          <Text key={key} variant="secondary">
            {key}
          </Text>
        ))}
        <Row>
          <Button
            label="Relire les clés du cache"
            variant="secondary"
            onPress={() => forceRender((n) => n + 1)}
          />
        </Row>
      </Card>
    </Screen>
  );
}
