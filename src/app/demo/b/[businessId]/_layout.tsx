/**
 * PoC ÉTAPE 4 — Les onglets d'un commerce (Figma › Composant · Onglets mobile).
 *
 *  - Les onglets visibles viennent de `visibleTabs(access)` : une vendeuse sans droit sur
 *    les commandes ne voit pas « Commandes ». `href: null` cache un onglet.
 *  - Sur un grand écran (web, tablette), la barre passe à gauche, comme la navigation
 *    web du Figma.
 *  - L'onglet actif a la pastille jaune du Figma ; le badge des messages a un libellé
 *    accessible (« Messages, 5 non lus ») et pas seulement un chiffre.
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs, useLocalSearchParams } from 'expo-router';
import type { ComponentProps } from 'react';
import { ActivityIndicator, useWindowDimensions, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ErrorNotice } from '@/errors/ErrorNotice';
import { visibleTabs, type TabId } from '@/features/access';
import { useAccess } from '@/features/business';
import { usePreferences } from '@/features/preferences';
import { Screen, useTheme } from '@/ui';

type IconName = ComponentProps<typeof Ionicons>['name'];

const TABS: { id: TabId; route: string; icon: IconName }[] = [
  { id: 'home', route: 'index', icon: 'grid-outline' },
  { id: 'tasks', route: 'tasks', icon: 'checkbox-outline' },
  { id: 'orders', route: 'orders', icon: 'bag-handle-outline' },
  { id: 'messages', route: 'messages', icon: 'chatbubble-outline' },
  { id: 'more', route: 'more', icon: 'menu' },
];

export default function BusinessTabs() {
  const { businessId } = useLocalSearchParams<{ businessId: string }>();
  const { t } = useTranslation();
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const { simplified } = usePreferences();
  const access = useAccess(businessId);

  if (access.isPending) {
    return (
      <Screen>
        <ActivityIndicator color={theme.color.primary} accessibilityLabel={t('common.loading')} />
      </Screen>
    );
  }
  if (access.isError) {
    return (
      <Screen>
        <ErrorNotice error={access.error} onRetry={() => void access.refetch()} />
      </Screen>
    );
  }

  const visible = visibleTabs(access.data, simplified);
  const unread = access.data.unreadMessages;
  const wide = width >= 900;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarPosition: wide ? 'left' : 'bottom',
        tabBarVariant: wide ? 'material' : 'uikit',
        tabBarActiveTintColor: theme.color.primaryText,
        tabBarInactiveTintColor: theme.color.textSoft,
        tabBarStyle: {
          backgroundColor: theme.color.background,
          borderTopColor: theme.color.border,
          borderRightColor: theme.color.border,
        },
        tabBarLabelStyle: { fontFamily: theme.typography.tab.fontFamily, fontSize: 12 },
        sceneStyle: { backgroundColor: theme.color.background },
        animation: theme.reduceMotion ? 'none' : 'shift',
      }}
    >
      {TABS.map((tab) => (
        <Tabs.Screen
          key={tab.id}
          name={tab.route}
          options={{
            title: t(`tabs.${tab.id}`),
            href: visible.has(tab.id) ? undefined : null,
            tabBarAccessibilityLabel:
              tab.id === 'messages' && unread > 0
                ? t('tabs.messagesUnread', { count: unread })
                : undefined,
            tabBarBadge: tab.id === 'messages' && unread > 0 ? unread : undefined,
            tabBarBadgeStyle: {
              backgroundColor: theme.color.primary,
              color: theme.color.onPrimary,
              fontFamily: theme.typography.label.fontFamily,
              fontSize: 11,
            },
            tabBarIcon: ({ focused, color }) => (
              <View
                style={{
                  width: 56,
                  height: 32,
                  borderRadius: 16,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: focused ? theme.color.primarySoft : 'transparent',
                }}
              >
                <Ionicons name={tab.icon} size={22} color={color} />
              </View>
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
