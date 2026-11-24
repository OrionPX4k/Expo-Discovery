/**
 * PoC ÉTAPE 6 — Commandes. L'argent arrive en centimes et s'affiche avec `formatMoney`.
 */
import { useLocalSearchParams } from 'expo-router';
import { ActivityIndicator } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ErrorNotice } from '@/errors/ErrorNotice';
import { useOrders } from '@/features/business';
import { formatMoney, formatRelative } from '@/i18n/format';
import { ListCard, Screen, StatusBadge, Text, useTheme } from '@/ui';

export default function Orders() {
  const { businessId } = useLocalSearchParams<{ businessId: string }>();
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const orders = useOrders(businessId);

  return (
    <Screen title={t('orders.title')}>
      {orders.isPending && (
        <ActivityIndicator color={theme.color.primary} accessibilityLabel={t('common.loading')} />
      )}
      <ErrorNotice error={orders.error} onRetry={() => void orders.refetch()} />
      {orders.data?.map((order) => {
        const amount = formatMoney(order.totalMinor, 'EUR', i18n.language);
        const status = t(order.paid ? 'orders.paid' : 'orders.unpaid');
        const description = [
          order.customer,
          t(`orders.channel.${order.channel}`),
          formatRelative(order.createdAt, t),
        ].join(' · ');
        return (
          <ListCard
            key={order.id}
            title={t('orders.number', { number: order.number })}
            description={description}
            accessibilityLabel={`${t('orders.number', { number: order.number })}, ${status}, ${amount}, ${description}`}
            trailing={<Text variant="number">{amount}</Text>}
            onPress={() => undefined}
          >
            <StatusBadge tone={order.paid ? 'success' : 'danger'} label={status} />
          </ListCard>
        );
      })}
    </Screen>
  );
}
