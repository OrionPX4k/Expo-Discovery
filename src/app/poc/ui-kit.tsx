/**
 * PoC ÉTAPE 2 — Le catalogue du kit UI : chaque composant dans chacun de ses états.
 * À essayer avec VoiceOver (iOS) ou TalkBack (Android) : chaque élément doit être lu
 * clairement, avec son rôle (« bouton », « titre », « onglet, sélectionné »…).
 */
import { useState, type ReactNode } from 'react';
import { View } from 'react-native';

import {
  Avatar,
  Banner,
  Button,
  Card,
  Divider,
  EmptyState,
  Heading,
  ListCard,
  Row,
  Screen,
  Segments,
  StatusBadge,
  Text,
  TextField,
  useTheme,
} from '@/ui';

function Section({ title, children }: { title: string; children: ReactNode }) {
  const theme = useTheme();
  return (
    <View style={{ gap: theme.space.md, marginTop: theme.space.lg }}>
      <Heading level={2} variant="subtitle">
        {title}
      </Heading>
      {children}
    </View>
  );
}

export default function UiKitPoc() {
  const [email, setEmail] = useState('');
  const [filter, setFilter] = useState<'mine' | 'offered' | 'all'>('mine');
  const [loading, setLoading] = useState(false);

  return (
    <Screen>
      <Text color="textSoft">
        Chaque composant gère seul son accessibilité : rôle, état, taille minimale de 44 px, texte
        qui grandit avec le réglage du téléphone.
      </Text>

      <Section title="Boutons">
        <Row>
          <Button label="Action principale" />
          <Button label="Action teintée" variant="tinted" />
          <Button label="Secondaire" variant="secondary" />
          <Button label="Destructive" variant="destructive" />
        </Row>
        <Row>
          <Button
            label={loading ? 'Envoi…' : 'Cliquer pour charger'}
            loading={loading}
            onPress={() => {
              setLoading(true);
              setTimeout(() => setLoading(false), 1500);
            }}
          />
          <Button label="Désactivé" disabled />
          <Button label="Avec icône" variant="secondary" icon="add" />
        </Row>
        <Button label="Grand bouton pleine largeur (56 px)" size="lg" block />
      </Section>

      <Section title="Champs">
        <TextField
          label="E-mail"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoComplete="email"
          placeholder="rosa@floristeria-rosa.es"
          hint="L'aide reste sous le champ."
        />
        <TextField
          label="Mot de passe"
          value="court"
          onChangeText={() => undefined}
          secure
          error="Ce mot de passe est trop court."
        />
      </Section>

      <Section title="États">
        <Row gap={8}>
          <StatusBadge tone="warning" label="En cours" />
          <StatusBadge tone="info" label="Attribuée" />
          <StatusBadge tone="success" label="Terminée" />
          <StatusBadge tone="danger" label="Impayée" />
          <StatusBadge tone="neutral" label="Expirée" />
        </Row>
      </Section>

      <Section title="Filtres (Segments)">
        <Segments
          options={[
            { value: 'mine', label: 'Mes tâches · 4' },
            { value: 'offered', label: 'Proposées · 3' },
            { value: 'all', label: 'Toutes' },
          ]}
          value={filter}
          onChange={setFilter}
        />
      </Section>

      <Section title="Carte de liste">
        <ListCard
          title="Titre de l'élément"
          description="Description et informations utiles"
          leading={<Avatar initials="WA" color="raised" size={72} />}
          trailing={<Text variant="number">48,00 €</Text>}
          onPress={() => undefined}
        />
        <ListCard title="Préparer la commande #1042" description="Marc, Inès · à finir aujourd'hui">
          <StatusBadge tone="warning" label="En cours" />
        </ListCard>
      </Section>

      <Section title="Messages">
        <Banner tone="info" title="Information">
          Un message neutre.
        </Banner>
        <Banner tone="success">La tâche est à vous.</Banner>
        <Banner tone="warning">Trop de demandes. Patientez quelques secondes.</Banner>
        <Banner tone="danger" action={<Button label="Réessayer" variant="secondary" />}>
          Impossible de joindre le serveur.
        </Banner>
      </Section>

      <Section title="Divers">
        <Divider label="ou" />
        <Card>
          <EmptyState
            title="Rien ici"
            message="Quand une tâche vous est confiée, elle apparaît ici."
            action={<Button label="Nouvelle tâche" variant="tinted" />}
          />
        </Card>
      </Section>
    </Screen>
  );
}
