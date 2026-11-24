/**
 * PoC ÉTAPE 6 — Accueil d'un commerce. Montre l'argent et les dates formatés (étape 3)
 * et un contenu qui dépend des droits (étape 4).
 */
import { useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { can } from '@/features/access';
import { useAccess, useMe, useOrders, useTasks } from '@/features/business';
import { formatMoney, formatRelative } from '@/i18n/format';
import { Banner, Card, Screen, Text, useTheme } from '@/ui';

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <Card style={{ flexGrow: 1, flexBasis: 140 }}>
      <Text variant="secondary" color="textMuted">
        {label}
      </Text>
      <Text variant="number">{value}</Text>
    </Card>
  );
}

export default function BusinessHome() {
  const { businessId } = useLocalSearchParams<{ businessId: string }>();
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const me = useMe();
  const access = useAccess(businessId);
  const dashboard = access.data !== undefined && can(access.data, 'reporting.dashboard.view');
  const tasks = useTasks(businessId, 'mine');
  // On ne demande pas les commandes si la personne ne voit pas le tableau de bord.
  const orders = useOrders(businessId, dashboard);

  const firstName = me.data?.name.split(' ')[0] ?? '';
  const todo = tasks.data?.tasks.filter((task) => task.status !== 'done').length ?? 0;
  const sales = orders.data?.reduce((sum, o) => sum + o.totalMinor, 0) ?? 0;
  const last = orders.data?.[0];

  return (
    <Screen title={t('home.title', { name: firstName })}>
      {dashboard ? (
        <>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.space.md }}>
            <Stat label={t('home.salesToday')} value={formatMoney(sales, 'EUR', i18n.language)} />
            <Stat label={t('home.openTasks')} value={String(todo)} />
          </View>
          {last !== undefined && (
            <Text color="textMuted">
              {t('home.lastOrder', { when: formatRelative(last.createdAt, t) })}
            </Text>
          )}
        </>
      ) : (
        <Banner tone="info">{t('home.noDashboard')}</Banner>
      )}
    </Screen>
  );
}
