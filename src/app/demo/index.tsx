/**
 * PoC ÉTAPE 4 — Choisir son commerce (Figma › Mobile · Mes commerces).
 */
import { useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ErrorNotice } from '@/errors/ErrorNotice';
import { useMe } from '@/features/business';
import { useSession } from '@/features/session';
import { forgetOtherBusinesses } from '@/services/query-client';
import { Avatar, Banner, Button, ListCard, Screen, Text, useTheme } from '@/ui';

const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((w) => w[0] ?? '')
    .join('')
    .slice(0, 2)
    .toUpperCase();

export default function Businesses() {
  const { t } = useTranslation();
  const theme = useTheme();
  const client = useQueryClient();
  const { signOut } = useSession();
  const me = useMe();
  const [notice, setNotice] = useState(false);

  return (
    <Screen title={t('businesses.title')} subtitle={t('businesses.subtitle')}>
      {me.isPending && (
        <ActivityIndicator color={theme.color.primary} accessibilityLabel={t('common.loading')} />
      )}
      <ErrorNotice error={me.error} onRetry={() => void me.refetch()} />

      {me.data?.businesses.map((b, i) => {
        const role = t(`businesses.role.${b.role}`);
        return (
          <ListCard
            key={b.id}
            title={b.name}
            description={b.place}
            accessibilityLabel={`${b.name}, ${b.place}, ${role}`}
            leading={
              <Avatar initials={initials(b.name)} color={i % 2 === 0 ? 'primary' : 'orange'} />
            }
            onPress={() => {
              forgetOtherBusinesses(client, b.id);
              router.push({ pathname: '/demo/b/[businessId]', params: { businessId: b.id } });
            }}
          >
            <Text variant="label" color="primaryText">
              {role}
            </Text>
          </ListCard>
        );
      })}

      <Button label={t('businesses.create')} size="lg" block onPress={() => setNotice(true)} />
      <Button
        label={t('businesses.invitation')}
        variant="secondary"
        size="lg"
        block
        onPress={() => setNotice(true)}
      />
      {notice && <Banner tone="info">{t('common.notInDemo')}</Banner>}
      <Button label={t('common.signOut')} variant="destructive" block onPress={signOut} />
    </Screen>
  );
}
