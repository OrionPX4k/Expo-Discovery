/**
 * Tests de l'ÉTAPE 2 : on teste ce que voit une personne qui utilise un lecteur
 * d'écran (rôles, libellés, états), pas les détails de style.
 * `getByRole('button', { name: 'Envoyer' })` = « un bouton dont le nom lu est Envoyer ».
 */
import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';

import { ThemeProvider } from '../theme';
import { Button } from './Button';
import { Banner, StatusBadge } from './Feedback';
import { Segments } from './Lists';
import { Heading } from './Text';
import { TextField } from './TextField';

const renderThemed = (ui: ReactElement) => render(<ThemeProvider>{ui}</ThemeProvider>);

describe('Button', () => {
  it('est un bouton, avec son libellé comme nom', async () => {
    const onPress = jest.fn();
    await renderThemed(<Button label="Envoyer" onPress={onPress} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Envoyer' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('pendant le chargement : annoncé « occupé » et ne réagit plus', async () => {
    const onPress = jest.fn();
    await renderThemed(<Button label="Envoyer" loading onPress={onPress} />);
    const button = screen.getByRole('button', { name: 'Envoyer' });
    expect(button).toBeBusy();
    expect(button).toBeDisabled();
    await fireEvent.press(button);
    expect(onPress).not.toHaveBeenCalled();
  });

  it('désactivé : annoncé comme tel', async () => {
    await renderThemed(<Button label="Envoyer" disabled />);
    expect(screen.getByRole('button', { name: 'Envoyer' })).toBeDisabled();
  });
});

describe('TextField', () => {
  it("se trouve par son libellé et transmet ce qu'on tape", async () => {
    const onChange = jest.fn();
    await renderThemed(<TextField label="E-mail" value="" onChangeText={onChange} />);
    await fireEvent.changeText(screen.getByLabelText('E-mail'), 'rosa@exemple.es');
    expect(onChange).toHaveBeenCalledWith('rosa@exemple.es');
  });

  it("annonce l'erreur comme une alerte et la lie au champ", async () => {
    await renderThemed(
      <TextField
        label="Mot de passe"
        value="x"
        onChangeText={() => undefined}
        error="Trop court."
      />,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Trop court.');
    expect(screen.getByLabelText('Mot de passe').props.accessibilityHint).toBe('Trop court.');
  });
});

describe('Heading', () => {
  it('est un titre pour le lecteur d’écran', async () => {
    await renderThemed(<Heading>Tâches</Heading>);
    expect(screen.getByRole('header', { name: 'Tâches' })).toBeOnTheScreen();
  });
});

describe('StatusBadge et Banner', () => {
  it('un état a toujours un texte, pas seulement une couleur', async () => {
    await renderThemed(<StatusBadge tone="danger" label="Impayée" />);
    expect(screen.getByText('Impayée')).toBeOnTheScreen();
  });

  it('un message de danger est une alerte, un message d’info non', async () => {
    await renderThemed(
      <>
        <Banner tone="danger">Impossible de joindre le serveur.</Banner>
        <Banner tone="info">Pour information.</Banner>
      </>,
    );
    expect(screen.getAllByRole('alert')).toHaveLength(1);
  });
});

describe('Segments', () => {
  it('dit quel onglet est sélectionné et prévient du changement', async () => {
    const onChange = jest.fn();
    await renderThemed(
      <Segments
        options={[
          { value: 'mine', label: 'Mes tâches' },
          { value: 'all', label: 'Toutes' },
        ]}
        value="mine"
        onChange={onChange}
      />,
    );
    expect(screen.getByRole('tab', { name: 'Mes tâches' })).toBeSelected();
    await fireEvent.press(screen.getByRole('tab', { name: 'Toutes' }));
    expect(onChange).toHaveBeenCalledWith('all');
  });
});
