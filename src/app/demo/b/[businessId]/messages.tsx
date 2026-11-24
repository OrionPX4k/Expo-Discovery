import { useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { useAccess } from '@/features/business';
import { EmptyState, Screen } from '@/ui';

export default function Messages() {
  const { businessId } = useLocalSearchParams<{ businessId: string }>();
  const { t } = useTranslation();
  const unread = useAccess(businessId).data?.unreadMessages ?? 0;
  return (
    <Screen title={t('messages.title')}>
      <EmptyState
        icon="chatbubbles-outline"
        title={t('messages.unread', { count: unread })}
        message={t('messages.placeholder')}
      />
    </Screen>
  );
}
