# IdeaBoostReseaux — mise en ligne

## Option recommandée : Render

Le projet est prêt pour être déployé comme Web Service Node.js.

1. Mets ce dossier dans un dépôt GitHub avec les 6 fichiers.
2. Sur Render : New → Web Service → connecte le dépôt.
3. Build Command : `npm install`
4. Start Command : `npm start`
5. Plan : Free pour tester.
6. Dans Environment Variables, ajoute `GEMINI_API_KEY` avec la clé Gemini créée par un parent/tuteur.
7. Lance le déploiement.

Le fichier `render.yaml` contient déjà cette configuration.

⚠️ Ne mets jamais la clé Gemini dans le HTML, GitHub ou un message public.
