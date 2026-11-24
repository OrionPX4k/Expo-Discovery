/**
 * PoC ÉTAPE 5 — Changement de mot de passe obligatoire.
 * Tant que la session est dans l'état `password_change_required`, la garde ne laisse
 * accès qu'à cet écran. Montre les erreurs de CHAMP (`validation` + `errors[]`).
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { describeError } from '@/errors/describe';
import { ErrorNotice } from '@/errors/ErrorNotice';
import { ApiProblem } from '@/errors/problem';
import { useSession } from '@/features/session';
import { Button, Screen, TextField } from '@/ui';

const MIN_LENGTH = 12;

export default function ChangePassword() {
  const { t } = useTranslation();
  const { changePassword, signOut } = useSession();
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ApiProblem | null>(null);

  const described = error === null ? null : describeError(error, t);
  const fieldError = described?.fields['newPassword'];

  return (
    <Screen
      title={t('changePassword.title')}
      subtitle={t('changePassword.hint', { count: MIN_LENGTH })}
    >
      <TextField
        testID="new-password"
        label={t('changePassword.new')}
        value={password}
        onChangeText={setPassword}
        secure
        autoComplete="new-password"
        error={fieldError}
      />
      {/* Les erreurs qui ne concernent pas un champ précis s'affichent en dessous. */}
      {fieldError === undefined && <ErrorNotice error={error} />}
      <Button
        label={t('changePassword.submit')}
        size="lg"
        block
        loading={busy}
        disabled={password === ''}
        onPress={async () => {
          setBusy(true);
          const result = await changePassword(password);
          setBusy(false);
          setError(result.ok ? null : new ApiProblem(result.problem));
        }}
      />
      <Button label={t('common.signOut')} variant="secondary" block onPress={signOut} />
    </Screen>
  );
}
