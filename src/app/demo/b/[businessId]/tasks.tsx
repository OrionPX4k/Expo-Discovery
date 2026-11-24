/**
 * PoC ÉTAPE 6 — Tâches (Figma › Mobile · Tâches).
 *
 * La recette de tous les écrans de données :
 *   hook (useTasks) → chargement / erreur / vide / liste → action (mutation) → invalidation.
 * Essayez « Je la prends » sur « Arroser les orchidées » : elle est déjà complète, l'API
 * répond `work.auction_full` et le message s'affiche sous la liste.
 */
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ErrorNotice } from '@/errors/ErrorNotice';
import { useTakeTask, useTasks } from '@/features/business';
import { formatRelative } from '@/i18n/format';
import type { Task, TaskFilter } from '@/mock-api/server';
import {
  Banner,
  Button,
  EmptyState,
  ListCard,
  Screen,
  Segments,
  StatusBadge,
  type Tone,
  useTheme,
} from '@/ui';

const TONE: Record<Task['status'], Tone> = {
  in_progress: 'warning',
  assigned: 'info',
  open: 'info',
  unassigned: 'danger',
  done: 'success',
};

export default function Tasks() {
  const { businessId } = useLocalSearchParams<{ businessId: string }>();
  const { t } = useTranslation();
  const theme = useTheme();
  const [filter, setFilter] = useState<TaskFilter>('mine');
  const tasks = useTasks(businessId, filter);
  const take = useTakeTask(businessId);

  const counts = tasks.data?.counts;
  const label = (f: TaskFilter) =>
    counts === undefined || f === 'all'
      ? t(`tasks.filters.${f}`)
      : t('tasks.filterWithCount', { label: t(`tasks.filters.${f}`), count: counts[f] });

  const describe = (task: Task) => {
    const parts: string[] = [];
    if (task.people.length > 0) parts.push(task.people.join(', '));
    if (task.status === 'open')
      parts.push(t('tasks.slots', { taken: task.taken, count: task.needed }));
    if (task.status === 'unassigned') parts.push(t('tasks.toReassign'));
    if (task.dueAt !== null) parts.push(formatRelative(task.dueAt, t));
    return parts.join(' · ');
  };

  return (
    <Screen
      title={t('tasks.title')}
      footer={
        <View style={{ position: 'absolute', right: theme.space.xl, bottom: theme.space.lg }}>
          <Button label={t('tasks.new')} icon="add" onPress={() => undefined} />
        </View>
      }
    >
      <Segments<TaskFilter>
        options={(['mine', 'offered', 'all'] as const).map((f) => ({ value: f, label: label(f) }))}
        value={filter}
        onChange={(next) => {
          take.reset();
          setFilter(next);
        }}
      />

      {take.isSuccess && <Banner tone="success">{t('tasks.taken')}</Banner>}
      <ErrorNotice error={take.error} />

      {tasks.isPending ? (
        <ActivityIndicator color={theme.color.primary} accessibilityLabel={t('tasks.loading')} />
      ) : tasks.isError ? (
        <ErrorNotice error={tasks.error} onRetry={() => void tasks.refetch()} />
      ) : tasks.data.tasks.length === 0 ? (
        <EmptyState title={t('tasks.empty.title')} message={t('tasks.empty.message')} />
      ) : (
        tasks.data.tasks.map((task) => (
          <View key={task.id} style={{ gap: theme.space.sm }}>
            <ListCard title={task.title} description={describe(task)}>
              <StatusBadge tone={TONE[task.status]} label={t(`tasks.status.${task.status}`)} />
            </ListCard>
            {task.status === 'open' && (
              <Button
                label={t('tasks.take')}
                hint={t('tasks.takeHint')}
                variant="tinted"
                loading={take.isPending && take.variables === task.id}
                onPress={() => take.mutate(task.id)}
              />
            )}
          </View>
        ))
      )}
    </Screen>
  );
}
