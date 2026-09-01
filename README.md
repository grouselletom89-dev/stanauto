# Stan Auto — Centre de gestion

Version complète du panneau de gestion Stan Auto, reconstruite à partir du fichier **Fiche Stan Auto - Version 2026.xlsx**.

## Fonctionnement

Le site est volontairement **en lecture seule** vis-à-vis de Google Sheets.

- si Google Sheets est configuré, le site lit le classeur via l'API Google Sheets ;
- aucune route du site n'écrit dans le classeur ;
- si Google Sheets n'est pas configuré ou devient indisponible, le site utilise automatiquement l'instantané Excel inclus dans `lib/snapshot.json`.

## Pages disponibles

- Tableau de bord direction ;
- Magasin / catalogue ;
- Stock et fiches véhicules ;
- Historique des achats ;
- Historique des ventes ;
- Dépôt-vente ;
- Tombola ;
- Employés et fiches individuelles disponibles ;
- Comptabilité ;
- Blacklist véhicules et personnes ;
- Rapport direction imprimable / exportable en PDF ;
- Administration et état de synchronisation.

## Installation locale

```bash
npm install
npm run dev
```

Puis ouvrir `http://localhost:3000`.

Sans fichier `.env.local`, les données de l'instantané Excel s'affichent immédiatement.

## Connexion au Google Sheet en lecture seule

### 1. Google Cloud

1. Créer ou sélectionner un projet Google Cloud.
2. Activer **Google Sheets API**.
3. Créer une **clé API**.
4. Il est recommandé de restreindre cette clé à l'API Google Sheets.

### 2. Partage du classeur

Pour le mode clé API utilisé par ce projet, le classeur doit être accessible en lecture par lien / public. Le site n'envoie aucune requête d'écriture.

### 3. Variables d'environnement

Copier `.env.example` vers `.env.local` :

```env
GOOGLE_SHEETS_ID=ID_DU_CLASSEUR
GOOGLE_SHEETS_API_KEY=TA_CLE_API
```

L'ID est la partie située entre `/d/` et `/edit` dans l'URL Google Sheets.

### 4. Vercel

Dans **Project → Settings → Environment Variables**, ajouter :

- `GOOGLE_SHEETS_ID`
- `GOOGLE_SHEETS_API_KEY`

Puis redéployer.

Le badge en haut du site indiquera **Google Sheets — lecture seule** quand la connexion fonctionne.

## Onglets Google Sheets lus

Le site reconnaît actuellement :

- `Comptabilité`
- `Magasin`
- `Fiche des Achats`
- `Stock`
- `Fiche des Ventes`
- `Fiche tombola`
- `Dépot vente`
- `Blacklist`

Les onglets individuels contenant `|` dans leur nom sont également récupérés automatiquement comme fiches employés.

## Sécurité

La clé API n'est jamais envoyée au navigateur : les appels à Google Sheets passent par `/api/data` côté serveur Next.js.

Pour une future version avec un classeur totalement privé, il sera possible de remplacer la clé API par un compte de service Google configuré uniquement en lecture.
