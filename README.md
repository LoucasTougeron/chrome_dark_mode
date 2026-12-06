# Noctis — Mode sombre & thèmes pour Chrome

Une extension Chrome qui applique un thème à tous les sites : 79 thèmes sombres, doux pour
les yeux, clairs à lignes de couleur, néon ou Boss Lady.

## Installation

1. Ouvrir `chrome://extensions`.
2. Activer le **Mode développeur**.
3. Cliquer sur **Charger l'extension non empaquetée** et choisir ce dossier.
4. Recharger les onglets déjà ouverts.

Chrome 133 ou plus récent est recommandé.

## Utilisation

- Cliquer sur l'icône pour choisir un thème, par catégorie.
- Interrupteur général (raccourci `Alt+Maj+D`) et interrupteur par site.
- Curseurs de luminosité, de contraste et de chaleur.
- « Surprends-moi » choisit un thème au hasard.

## Fonctionnement

Aucun filtre n'est posé sur la page : les images et les vidéos ne sont jamais modifiées.

Pour chaque règle CSS du site qui définit une couleur (texte, fond, bordure, dégradé),
l'extension ajoute une règle jumelle, avec le même sélecteur, dont la couleur est recalculée
pour le thème. Les états comme `:hover` ou `:focus` continuent donc de fonctionner.

- [themes.js](themes.js) : la liste des thèmes. Un thème = un fond (`bg`), un texte (`fg`),
  un accent, et en option une couleur de ligne (`line`) et `mono` pour teinter toutes les
  couleurs vives du site avec l'accent.
- [content.js](content.js) : le moteur qui lit les feuilles de style et génère les jumelles.
- [background.js](background.js) : raccourci clavier et téléchargement des feuilles de style
  hébergées sur un autre domaine.
- [popup.html](popup.html), [popup.css](popup.css), [popup.js](popup.js) : l'interface.

## Limites connues

- Les images sombres sur fond transparent (logos noirs, par exemple) restent telles quelles
  et peuvent être peu visibles sur un thème sombre.
- Les ombres (`box-shadow`) et les animations de couleur ne sont pas recalculées.
- Les pages `chrome://` et le Chrome Web Store ne sont pas accessibles aux extensions.
