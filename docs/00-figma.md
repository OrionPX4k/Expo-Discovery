# Étape 0 — Ce qu'on a tiré du Figma

Fichier : **HermesCRM-Maquettes**, trois pages : **Web**, **Mobile** (19 écrans) et **Système** (les règles de design).

Les valeurs ci-dessous sont recopiées dans `src/ui/tokens.ts`.

## Couleurs (page Système)

| Nom Figma | Valeur | Rôle dans le code |
| --- | --- | --- |
| Fond application | `#0B0B0C` | `color.background` |
| Fond contenu | `#131315` | `color.surface` |
| Carte | `#1C1C1F` | `color.card` |
| Carte haute | `#27272B` | `color.cardRaised` (aussi le bouton secondaire) |
| Bordure | `#2E2E33` | `color.border` |
| Texte | `#F5F3EE` | `color.text` |
| Texte doux | `#D6D4CE` | `color.textSoft` |
| Texte secondaire | `#A8A6A0` | `color.textMuted` |
| Jaune principal | `#FFB020` | `color.primary` |
| Jaune clair | `#FFC247` | `color.primaryText` (texte sur fond teinté) |
| Orange | `#FF7A1A` | avatar secondaire (« AL ») |
| Encre sur jaune | `#141008` | `color.onPrimary` |

Fonds teintés (semi-transparents) : jaune `rgba(255,176,32,0.16)`, bleu `rgba(125,183,255,0.14)`, vert `rgba(123,224,163,0.14)`, rouge `rgba(255,154,143,0.14)`. Textes des états : `#9CC8FF`, `#7BE0A3`, `#FF9A8F`.

## Typographie

| Usage | Police | Taille / interligne |
| --- | --- | --- |
| Gros titre (connexion) | Space Grotesk Bold | 36 / 40 |
| Titre d'écran | Space Grotesk Bold | 28 / 34 |
| Chiffres, montants | Space Grotesk Bold | 22 |
| Sous-titre | Inter 700 | 18 |
| Titre d'élément de liste | Inter 700 | 17 / 22 |
| Texte courant | Inter 400 | **16 minimum sur mobile** |
| Champ de saisie, gros boutons | Inter 400 / 600 | 17 |
| Libellé, texte secondaire | Inter 600 / 400 | 14 |
| Badge d'état | Inter 600 | 13 |
| Libellé d'onglet | Inter 500 (700 si actif) | 12 |

## Dimensions

- **Rayons** : 8 · 12 · 16 · 24 px.
- **Espacements** : 4 · 8 · 12 · 16 · 20 · 32 px.
- **Zones tactiles** : 44 px minimum.

## Composants repérés

| Composant | Où dans le Figma | Dans le code |
| --- | --- | --- |
| Bouton : principal, teinté, secondaire, destructif (48 px, rayon 12) | Système › Boutons | `Button` |
| Gros bouton (56 px, rayon 16) | Mobile › Connexion | `Button size="lg"` |
| Champ (56 px, rayon 16, bordure) | Mobile › Connexion | `TextField` |
| Badge d'état | Système › États | `StatusBadge` |
| Carte de liste | Système › Carte de liste | `ListCard`, `Avatar` |
| Filtres « Mes tâches · 4 » | Mobile › Tâches | `Segments` |
| Barre d'onglets du bas | Composant · Onglets mobile | `Tabs` (étape 4) |
| Navigation latérale web + mode simplifié | Composant · Navigation web | `Tabs` à gauche, écran « Plus » |
| Barre haute web (recherche, « En direct », notifications) | Composant · Barre haute web | pas encore |

## Écrans mobiles

Connexion · Mes commerces · Tableau de bord · Tâches · Détail tâche · Notifications · Commandes · Détail commande · Messages · Conversation · Stock · Clients · Fiche client · Plus · Automatisations · Intégrations · Équipe · Réglages · Mon compte.

## Questions à poser à la personne qui fait le design

1. **Il n'y a qu'un thème sombre.** Faut-il un thème clair ? Le PoC en propose un, à valider. Il faut aussi un thème **contraste renforcé** (exigence produit) : une proposition existe aussi dans le PoC.
2. **Zones tactiles : 44 px** (règle iOS). Android recommande 48 dp. Les boutons font déjà 48 ou 56, mais les filtres et les onglets font 44.
3. **Valeurs hors échelle** dans les écrans : espacements de 6, 10, 14 et 24 px, rayons de 7, 18 et 28 px. Faut-il les ramener à l'échelle, ou l'agrandir ?
4. **La connexion demande l'e-mail d'abord** (« Continuer »), puis le mot de passe. L'API connaît un formulaire e-mail + mot de passe : le PoC fait les deux étapes sur le même écran. Où vont « Créer un compte » et « Mot de passe oublié » ?
5. **États manquants** : chargement, liste vide, erreur, « pas le droit ». Le PoC en propose (`EmptyState`, `Banner`).
6. **Icônes** : le Figma utilise ses propres SVG. Le PoC les remplace par Ionicons ; il faudra exporter les vraies.
