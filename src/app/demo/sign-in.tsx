/**
 * PoC ÉTAPE 5 — Connexion (Figma › Mobile · Connexion).
 *
 * Le Figma demande d'abord l'e-mail (« Continuer »), puis le mot de passe : deux étapes
 * sur le même écran. Les erreurs passent par <ErrorNotice>, sauf une qui a son propre
 * bouton : « e-mail pas confirmé » → « Renvoyer l'e-mail ».
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ErrorNotice } from '@/errors/ErrorNotice';
import { ApiProblem, type Problem } from '@/errors/problem';
import { useSession } from '@/features/session';
import { mockServer } from '@/mock-api/server';
import { Banner, Button, Card, Divider, Heading, Text, TextField, useTheme } from '@/ui';

const DEMO_ACCOUNTS = [
  'rosa@floristeria-rosa.es',
  'ines@atelier-lune.fr',
  'nuevo@floristeria-rosa.es',
];

export default function SignIn() {
  const { t } = useTranslation();
  const theme = useTheme();
  const { signIn, signInWith } = useSession();
  const [step, setStep] = useState<'email' | 'password'>('email');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [resent, setResent] = useState(false);

  const submit = async () => {
    setBusy(true);
    setResent(false);
    const result = await signIn(email, password);
    setBusy(false);
    // En cas de succès, rien à faire : la garde (_layout) change d'écran toute seule.
    if (!result.ok) setProblem(result.problem);
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.color.background }}>
      <ScrollView keyboardShouldPersistTaps="handled">
        {/* Bandeau jaune du Figma */}
        <SafeAreaView
          edges={['top']}
          style={{
            backgroundColor: theme.color.primary,
            borderBottomLeftRadius: 28,
            borderBottomRightRadius: 28,
          }}
        >
          <View style={{ paddingHorizontal: 24, paddingTop: 32, paddingBottom: 32, gap: 20 }}>
            <View
              accessible={false}
              style={{
                width: 56,
                height: 56,
                borderRadius: theme.radius.lg,
                backgroundColor: theme.color.onPrimary,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text variant="title" style={{ color: theme.color.primary }}>
                H
              </Text>
            </View>
            <Heading variant="hero" style={{ color: theme.color.onPrimary }}>
              {t('signIn.hero')}
            </Heading>
          </View>
        </SafeAreaView>

        <View style={{ padding: 24, gap: 12, width: '100%', maxWidth: 480, alignSelf: 'center' }}>
          <Button
            label={t('signIn.google')}
            variant="secondary"
            size="lg"
            block
            onPress={async () => {
              const r = await signInWith('google');
              if (!r.ok) setProblem(r.problem);
            }}
          />
          <Button
            label={t('signIn.microsoft')}
            variant="secondary"
            size="lg"
            block
            onPress={async () => {
              const r = await signInWith('microsoft');
              if (!r.ok) setProblem(r.problem);
            }}
          />
          <Divider label={t('signIn.or')} />

          {step === 'email' ? (
            <>
              <TextField
                testID="email"
                label={t('signIn.email')}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoComplete="email"
              />
              <Button
                label={t('signIn.continue')}
                size="lg"
                block
                disabled={email.trim() === ''}
                onPress={() => {
                  setProblem(null);
                  setStep('password');
                }}
              />
            </>
          ) : (
            <>
              <Text color="textSoft">{t('signIn.signingInAs', { email: email.trim() })}</Text>
              <TextField
                testID="password"
                label={t('signIn.password')}
                value={password}
                onChangeText={setPassword}
                secure
                autoComplete="current-password"
              />
              <Button
                testID="submit"
                label={t('signIn.submit')}
                size="lg"
                block
                loading={busy}
                disabled={password === ''}
                onPress={() => void submit()}
              />
              <Button
                label={t('signIn.otherEmail')}
                variant="secondary"
                block
                onPress={() => {
                  setStep('email');
                  setPassword('');
                  setProblem(null);
                }}
              />
            </>
          )}

          <ErrorNotice error={problem === null ? null : new ApiProblem(problem)} />
          {problem?.code === 'auth.email_not_confirmed' && !resent && (
            <Button
              label={t('signIn.resend')}
              variant="tinted"
              block
              onPress={async () => {
                await mockServer.resendConfirmation(email);
                setProblem(null);
                setResent(true);
              }}
            />
          )}
          {resent && <Banner tone="success">{t('signIn.resent')}</Banner>}

          <Card style={{ marginTop: 24 }}>
            <Text variant="label">{t('signIn.demoTitle')}</Text>
            {DEMO_ACCOUNTS.map((account) => (
              <Text key={account} variant="secondary" color="textSoft" selectable>
                {account}
              </Text>
            ))}
            <Text variant="secondary" color="textMuted">
              {t('signIn.demoHint', { password: 'fleurs-du-marche' })}
            </Text>
          </Card>
        </View>
      </ScrollView>
    </View>
  );
}
