# Stan Auto — site de gestion

Première version autonome du site Stan Auto.

## Ce qui fonctionne

- tableau de bord ;
- enregistrement des achats ;
- ajout automatique des achats au stock ;
- enregistrement des ventes ;
- retrait automatique du véhicule vendu ;
- dépôt-vente ;
- blacklist véhicules et personnes ;
- calcul des ventes, bénéfices et commissions ;
- conservation des données dans le navigateur avec `localStorage`.

Cette version n'utilise ni Firebase ni Google Sheets. Elle permet de développer et tester l'interface avant d'ajouter les connexions.

## Lancer le site sur son ordinateur

```bash
npm install
npm run dev
```

Puis ouvrir `http://localhost:3000`.

## Mettre le projet sur GitHub

Crée un dépôt vide sur GitHub, puis exécute dans le dossier du projet :

```bash
git init
git add .
git commit -m "Première version du site Stan Auto"
git branch -M main
git remote add origin URL_DE_TON_DEPOT_GITHUB
git push -u origin main
```

## Déployer sur Vercel

1. Connecte Vercel à GitHub.
2. Clique sur **Add New Project**.
3. Sélectionne le dépôt Stan Auto.
4. Laisse les réglages Next.js par défaut.
5. Clique sur **Deploy**.

Aucune variable d'environnement n'est nécessaire.

## Important

Les données sont stockées uniquement dans le navigateur utilisé. Elles ne sont pas partagées entre plusieurs utilisateurs. La connexion Firebase et la synchronisation Google Sheets seront ajoutées dans une prochaine version.
