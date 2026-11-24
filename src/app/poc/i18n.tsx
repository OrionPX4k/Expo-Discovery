/**
 * PoC ÉTAPE 3 — Traductions.
 * À essayer : changer de langue, faire varier le compteur (0, 1, 2…), comparer les fuseaux.
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { describeError } from '@/errors/describe';
import { ApiProblem } from '@/errors/problem';
import { LANGUAGES, deviceLanguage, type Language } from '@/i18n';
import { formatDateTime, formatMoney, formatRelative } from '@/i18n/format';
import { Button, Card, Heading, Row, Screen, Segments, Text } from '@/ui';

const SAMPLE_DATE = '2026-12-24T17:30:00.000Z';

export default function I18nPoc() {
  const { t, i18n } = useTranslation();
  const [count, setCount] = useState(1);
  // Le React Compiler interdit `Date.now()` pendant le rendu (le résultat changerait à
  // chaque rendu) : on calcule la date une seule fois, dans l'initialiseur de useState.
  const [threeHoursAgo] = useState(() => new Date(Date.now() - 3 * 3_600_000).toISOString());
  const language = i18n.language as Language;

  const sample = describeError(
    new ApiProblem({ type: '', title: 'Auction is full', status: 409, code: 'work.auction_full' }),
    t,
  );

  return (
    <Screen>
      <Text color="textSoft">
        Langue de l’appareil détectée : « {deviceLanguage} ». Si l’appareil est dans une langue non
        gérée, on retombe sur l’anglais.
      </Text>
      <Segments<Language>
        options={LANGUAGES.map((l) => ({ value: l, label: l.toUpperCase() }))}
        value={language}
        onChange={(l) => void i18n.changeLanguage(l)}
      />

      <Heading level={2} variant="subtitle">
        Interpolation
      </Heading>
      <Card>
        <Text variant="secondary" color="textMuted">
          t(&apos;i18nDemo.welcome&apos;, {'{ name: "Rosa" }'})
        </Text>
        <Text>{t('i18nDemo.welcome', { name: 'Rosa' })}</Text>
      </Card>

      <Heading level={2} variant="subtitle">
        Pluriels
      </Heading>
      <Card>
        <Text variant="secondary" color="textMuted">
          t(&apos;i18nDemo.tasks&apos;, {`{ count: ${count} }`}) → clé « tasks_
          {count === 0 ? 'zero' : new Intl.PluralRules(language).select(count)} »
        </Text>
        <Text variant="number">{t('i18nDemo.tasks', { count })}</Text>
        <Row>
          <Button
            label="−1"
            variant="secondary"
            onPress={() => setCount((c) => Math.max(0, c - 1))}
          />
          <Button label="+1" variant="secondary" onPress={() => setCount((c) => c + 1)} />
          <Button label="1 000 000" variant="secondary" onPress={() => setCount(1_000_000)} />
        </Row>
        <Text variant="secondary" color="textMuted">
          À 1 000 000, le français et l’espagnol utilisent la forme « many » : c’est pour ça que
          leurs fichiers ont des clés _many.
        </Text>
      </Card>

      <Heading level={2} variant="subtitle">
        Argent (centimes → texte)
      </Heading>
      <Card>
        <Text>4800 EUR → {formatMoney(4800, 'EUR', language)}</Text>
        <Text>125000 EUR → {formatMoney(125000, 'EUR', language)}</Text>
        <Text>4800 JPY → {formatMoney(4800, 'JPY', language)} (le yen n’a pas de centimes)</Text>
      </Card>

      <Heading level={2} variant="subtitle">
        Dates (fuseau du commerce)
      </Heading>
      <Card>
        <Text variant="secondary" color="textMuted">
          {SAMPLE_DATE} (UTC, comme l’envoie l’API)
        </Text>
        <Text>Madrid : {formatDateTime(SAMPLE_DATE, language, 'Europe/Madrid')}</Text>
        <Text>Mexico : {formatDateTime(SAMPLE_DATE, language, 'America/Mexico_City')}</Text>
        <Text>Relatif : {formatRelative(threeHoursAgo, t)}</Text>
      </Card>

      <Heading level={2} variant="subtitle">
        Erreur traduite
      </Heading>
      <Card>
        <Text variant="secondary" color="textMuted">
          Code reçu : {sample.code} → réaction « {sample.reaction} »
        </Text>
        <Text>{sample.message}</Text>
      </Card>

      <Heading level={2} variant="subtitle">
        Langue de secours
      </Heading>
      <Card>
        <Text variant="secondary" color="textMuted">
          t(&apos;i18nDemo.welcome&apos;, {'{ lng: "de" }'}) : l’allemand n’existe pas → anglais
        </Text>
        <Text>{t('i18nDemo.welcome', { name: 'Rosa', lng: 'de' })}</Text>
      </Card>
    </Screen>
  );
}
