# Flow Matching discret

Une introduction interactive au **Discrete Flow Matching (DFM)**, une méthode de génération de données dans des espaces discrets. Le site explique comment relier une distribution source à une distribution cible au moyen d’une chaîne de Markov en temps continu (CTMC), puis illustre les chemins de probabilité, leur factorisation, l’apprentissage des taux de saut et la génération par masquage.

La page comprend des animations interactives et des vidéos. Elle est écrite en HTML, CSS et JavaScript, et utilise [p5.js](https://p5js.org/) pour les visualisations.

## Consulter le site

Le site est publié à l’adresse **[levraitot.github.io](https://levraitot.github.io)**. Ouvrez simplement ce lien dans votre navigateur.

Pour consulter une version locale ou travailler sur le projet, démarrez un serveur HTTP depuis ce dossier :

```bash
python3 -m http.server 8000
```

Puis ouvrez [http://localhost:8000](http://localhost:8000). Vous pouvez aussi utiliser l’extension Live Server de VS Code.

La bibliothèque p5.js est chargée depuis jsDelivr ; une connexion Internet est donc nécessaire pour afficher les animations. Les vidéos, elles, sont fournies dans le dossier `assets/`.

## Structure

```text
.
├── index.html       # contenu de la page et équations
├── css/style.css    # styles et mise en page
├── js/              # visualisations et contrôles interactifs
└── assets/          # vidéos et bibliographie
```

Les références scientifiques sont également disponibles dans [`assets/DFM.bib`](assets/DFM.bib). Les animations vidéo intégrées à la page sont `DiscreteFlowMatching.mp4` et `Generation.mp4`.

## Modifier le projet

- Modifiez `index.html` pour le texte, les équations et la structure des sections.
- Modifiez `css/style.css` pour l’apparence de la page.
- Modifiez les fichiers de `js/` pour les animations interactives.
- Remplacez ou ajoutez les médias dans `assets/`, en mettant à jour leurs références dans le HTML.

## Références

La bibliographie figure à la fin de la page. Elle comprend notamment *Discrete Flow Matching* (Gat et al., 2024) et *Generative Flows on Discrete State-Spaces* (Campbell et al., 2024).
