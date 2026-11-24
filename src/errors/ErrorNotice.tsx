/**
 * Affiche n'importe quelle erreur de la bonne façon, d'après sa RÉACTION (codes.ts).
 * Les écrans font juste : <ErrorNotice error={query.error} onRetry={query.refetch} />
 */
import { useTranslation } from 'react-i18next';

import { Banner, Button, Text } from '@/ui';

import { describeError } from './describe';

export function ErrorNotice({
  error,
  onRetry,
  testID = 'error-notice',
}: {
  error: unknown;
  /** Rejoue l'action (recharger la liste, renvoyer le formulaire…). */
  onRetry?: () => void;
  testID?: string;
}) {
  // Ce composant lit aussi le namespace « errors » : on le déclare, et les clés
  // « errors:xxx » deviennent valides pour TypeScript.
  const { t } = useTranslation(['common', 'errors']);
  if (error === null || error === undefined) return null;
  const d = describeError(error, t);
  if (d.reaction === 'ignore') return null;

  const tone = d.reaction === 'wait' || d.reaction === 'forbidden' ? 'warning' : 'danger';
  const canRetry =
    onRetry !== undefined &&
    (d.reaction === 'retry' || d.reaction === 'reload' || d.reaction === 'bug');

  return (
    <Banner
      tone={tone}
      testID={testID}
      action={
        canRetry ? (
          <Button
            variant="secondary"
            label={t(d.reaction === 'reload' ? 'errors:actions.reload' : 'errors:actions.retry')}
            onPress={onRetry}
          />
        ) : undefined
      }
    >
      <Text variant="secondary" color="textSoft">
        {d.message}
      </Text>
      {d.reaction === 'wait' && d.retryAfter !== undefined && (
        <Text variant="secondary" color="textSoft">
          {t('errors:wait', { count: d.retryAfter })}
        </Text>
      )}
      {d.reaction === 'bug' && d.requestId !== undefined && (
        <Text variant="secondary" color="textMuted" selectable>
          {t('errors:reference', { id: d.requestId })}
        </Text>
      )}
    </Banner>
  );
}
