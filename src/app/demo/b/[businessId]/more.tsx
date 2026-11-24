/**
 * PoC ÉTAPES 3 et 4 — « Plus » : les entrées selon les droits, le mode simplifié
 * (Figma › Navigation web) et le choix de la langue.
 */
import { router, useLocalSearchParams } from 'expo-router';
import { Switch, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { visibleMoreItems } from '@/features/access';
import { useAccess } from '@/features/business';
import { usePreferences } from '@/features/preferences';
import { useSession } from '@/features/session';
import { deviceLanguage, LANGUAGES, type Language } from '@/i18n';
import { Button, Card, ListCard, Screen, Segments, Text, useTheme } from '@/ui';

export default function More() {
  const { businessId } = useLocalSearchParams<{ businessId: string }>();
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const { simplified, setSimplified } = usePreferences();
  const { signOut } = useSession();
  const access = useAccess(businessId);
  const items = access.data === undefined ? [] : visibleMoreItems(access.data, simplified);

  return (
    <Screen title={t('more.title')}>
      {items.map((id) => (
        <ListCard key={id} title={t(`more.items.${id}`)} onPress={() => undefined} />
      ))}

      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.space.md }}>
          <Text variant="label" style={{ flex: 1 }}>
            {t('more.simplified')}
          </Text>
          <Switch
            value={simplified}
            onValueChange={setSimplified}
            accessibilityLabel={t('more.simplified')}
            accessibilityHint={t('more.simplifiedHint')}
            trackColor={{ true: theme.color.primary, false: theme.color.cardRaised }}
            thumbColor={theme.color.text}
          />
        </View>
        <Text variant="secondary" color="textMuted">
          {t('more.simplifiedHint')}
        </Text>
      </Card>

      <Card>
        <Text variant="label">{t('more.language')}</Text>
        <Segments<Language | 'auto'>
          options={[
            { value: 'auto', label: t('more.automatic') },
            ...LANGUAGES.map((l) => ({ value: l, label: l.toUpperCase() })),
          ]}
          value={i18n.language as Language}
          onChange={(l) => void i18n.changeLanguage(l === 'auto' ? deviceLanguage : l)}
        />
      </Card>

      <Button
        label={t('more.switchBusiness')}
        variant="secondary"
        block
        onPress={() => router.replace('/demo')}
      />
      <Button label={t('common.signOut')} variant="destructive" block onPress={signOut} />
    </Screen>
  );
}
