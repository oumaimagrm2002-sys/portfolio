# Portfolio — Oumaima El Ghorrim

Portfolio React (Vite + Framer Motion), responsive, thème clair/sombre.

## Lancer le projet

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # version de production dans dist/
```

Le bouton **3D version / Version 3D** dans la barre de navigation permet de passer de la présentation classique à la présentation 3D, qui utilise les mêmes données du portfolio.

## Personnaliser (tout se fait dans le code)

Tout le contenu est dans **`src/data/portfolio.js`**.

| Quoi | Où |
|------|----|
| **Photo de profil** | Copiez votre photo dans `public/images/profile.png` (ou changez `profile.photo`). Sans photo, vos initiales s'affichent. |
| **CV téléchargeable** | Copiez votre CV dans `public/cv.pdf` |
| **Projets personnels** | Tableau `projects` : copiez un bloc `{ ... }` et remplissez-le. Images dans `public/images/projects/`. |
| **Expériences** | Tableau `experiences` (ajoutez les dates dans `period`) |
| **Compétences** | Tableau `skills` |
| **Liens GitHub / LinkedIn** | Objet `socials` |
| **Chiffres clés** | Tableau `stats` |

### Configurer le formulaire de contact

Le formulaire envoie les messages avec EmailJS. Copiez `.env.example` vers `.env`, puis renseignez les identifiants de votre service EmailJS, de votre modèle et votre clé publique. Dans le modèle EmailJS :

- **To Email** : configurez directement l'adresse qui reçoit les messages.
- **Subject** : `Contact Us: {{title}}`.
- **Content** : utilisez `{{name}}`, `{{time}}`, `{{from_email}}` et `{{message}}`.
- **From Name** : `{{from_name}}`.
- **From Email** : cochez **Use Default Email Address** pour utiliser l'adresse Gmail connectée au service.
- **Reply To** : `{{reply_to}}`, pour répondre au visiteur.
- Laissez **Bcc** et **Cc** vides (ne mettez pas `{{message}}` dans ces champs).

Si le test Gmail du service affiche une erreur 412, déconnectez puis reconnectez le compte Gmail dans EmailJS en acceptant l'autorisation d'envoyer des emails, puis relancez le test du service. Le formulaire ne pourra envoyer aucun email tant que ce test échoue.

Les variables `VITE_*` sont intégrées au build du navigateur. Pour un déploiement, ajoutez-les aussi dans les variables d'environnement de Vercel ou Netlify, puis relancez un déploiement. Ne mettez jamais de clé privée EmailJS dans une variable `VITE_*`.

### Exemple : ajouter un projet

```js
{
  title: "Mon nouveau projet",
  description: "Courte description du projet.",
  image: "/images/projects/mon-projet.png", // ou "" pour un visuel auto
  category: "Web",                          // crée automatiquement un filtre
  tech: ["React", "Laravel"],
  github: "https://github.com/...",
  demo: "https://...",
  featured: true,
},
```

## Déployer

Poussez le projet sur GitHub puis importez-le sur [Vercel](https://vercel.com) ou Netlify (framework détecté automatiquement : Vite).

## Credits

Moon texture (`public/textures/moon.jpg`) by [Solar System Scope](https://www.solarsystemscope.com/textures/), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
