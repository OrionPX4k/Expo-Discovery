/**
 * PoC ERREURS — Tous les codes de l'API, leur message dans la langue choisie, et la
 * réaction de l'app. « Provoquer dans la démo » fait échouer le PROCHAIN appel du faux
 * serveur avec ce code : on voit alors la vraie réaction des écrans.
 */
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ALL_CODES, statusOf, type Reaction } from '@/errors/codes';
import { describeError } from '@/errors/describe';
import { ErrorNotice } from '@/errors/ErrorNotice';
import { ApiProblem } from '@/errors/problem';
import { mockServer } from '@/mock-api/server';
import { Banner, Button, Card, ListCard, Row, Screen, StatusBadge, Text, TextField } from '@/ui';

const REACTION_TEXT: Record<Reaction, string> = {
  'sign-in': 'Session finie : on l’oublie, les gardes renvoient à la connexion.',
  'change-password': 'On emmène sur l’écran de changement de mot de passe, rien d’autre.',
  reauth: 'On redemande le mot de passe, puis on refait l’action.',
  'fix-fields': 'On affiche les erreurs sous les champs concernés.',
  reload: 'Les données ont changé ailleurs : on recharge et la personne réessaie.',
  retry: 'Problème passager : bouton « Réessayer ».',
  wait: 'Trop de demandes : on dit combien de temps attendre (en-tête Retry-After).',
  forbidden: 'Pas le droit : on explique. L’écran aurait dû cacher l’action.',
  'not-found': 'N’existe pas ou plus : écran « introuvable », retour en arrière.',
  explain: 'Règle métier : on affiche le message près de l’action.',
  bug: 'L’app a mal formé sa demande : message générique + n° de requête pour le support.',
  ignore: 'La personne a annulé elle-même : on n’affiche rien.',
};

function sampleProblem(code: string) {
  const status = statusOf(code);
  return new ApiProblem({
    type: `https://hermescrm.app/problems/${code}`,
    title: code,
    status,
    code,
    requestId: 'req-8f2c',
    ...(status === 429 ? { retryAfter: 30 } : {}),
    ...(code === 'validation' ? { errors: [{ path: 'body.email', code: 'required' }] } : {}),
  });
}

export default function ErrorsPoc() {
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<string>('work.auction_full');
  const [injected, setInjected] = useState<string | null>(null);

  const codes = useMemo(
    () => ALL_CODES.filter((c) => c.includes(search.trim().toLowerCase())),
    [search],
  );
  const error = sampleProblem(selected);
  const d = describeError(error, t);

  return (
    <Screen>
      <Text color="textSoft">
        {ALL_CODES.length} codes. La liste complète, avec quand chacun arrive, est dans
        docs/ERREURS.md.
      </Text>

      <Card raised>
        <Row gap={8}>
          <Text variant="itemTitle">{d.code}</Text>
          <StatusBadge label={`HTTP ${d.status === 0 ? '— (local)' : d.status}`} />
          <StatusBadge label={d.reaction} tone="info" />
        </Row>
        <Text variant="secondary" color="textMuted">
          {REACTION_TEXT[d.reaction]}
        </Text>
        <Text variant="label">Ce que voit la personne :</Text>
        {d.reaction === 'ignore' ? (
          <Text color="textMuted">(rien)</Text>
        ) : (
          <ErrorNotice error={error} onRetry={() => undefined} />
        )}
        {Object.keys(d.fields).length > 0 && (
          <Text variant="secondary" color="textMuted">
            Erreurs de champ : {JSON.stringify(d.fields)}
          </Text>
        )}
        <Button
          label="Provoquer dans la démo"
          variant="tinted"
          icon="flash"
          hint="Le prochain appel du faux serveur échouera avec ce code"
          onPress={() => {
            mockServer.failNext(selected);
            setInjected(selected);
            router.push('/demo');
          }}
        />
      </Card>
      {injected !== null && (
        <Banner tone="info">
          {`« ${injected} » sera renvoyé au prochain appel du faux serveur.`}
        </Banner>
      )}

      <TextField
        label="Filtrer"
        value={search}
        onChangeText={setSearch}
        placeholder="work., auth., 409…"
      />
      {codes.map((code) => {
        const status = statusOf(code);
        return (
          <ListCard
            key={code}
            title={code}
            description={`${status === 0 ? 'local' : status} · ${describeError(sampleProblem(code), t).reaction}`}
            onPress={() => setSelected(code)}
          />
        );
      })}
    </Screen>
  );
}
