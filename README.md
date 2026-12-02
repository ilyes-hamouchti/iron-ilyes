# 🏋️ Iron Ilyes — coach prise de masse (Fitness Park Livry-Gargan)

Web app installable sur iPhone (PWA), 100 % gratuite, sans App Store et sans serveur.

**➡️ App : https://ilyes-hamouchti.github.io/iron-ilyes/**

## Installer sur iPhone
1. Ouvre le lien dans **Safari**
2. Touche **Partager** ⬆︎ → **Sur l'écran d'accueil**
3. Lance l'app depuis l'icône (plein écran, marche hors-ligne)

## Fonctionnalités
- **Programme prise de masse** calculé selon ta taille, ton poids, ton âge, ton niveau, tes jours dispo et tes muscles prioritaires (Full Body, Haut/Bas, PPL…)
- **Nutrition** : calories (Mifflin-St Jeor + surplus), protéines, glucides, lipides, eau + ajustement automatique selon ta courbe de poids
- **Mode séance** : charge/reps par série, objectif de progression automatique, minuteur de repos animé, détection des records (1RM estimé), changement d'exo si la machine est prise
- **Machines du Fitness Park Livry-Gargan** : équipements officiels du club + stations Technogym / Hammer Strength à valider sur place, favoris ❤️ (prioritaires dans le programme) et « pas là » 🚫 (remplacées automatiquement)
- **Suivi** : pas (manuel, Raccourci iPhone ou mode marche avec l'accéléromètre), poids avec courbe, séries/muscle/semaine, records, historique
- **Rappels** : notifications in-app, notifications système (app installée, iOS 16.4+), export Calendrier (.ics) pour séances, créatine, pesée et pas
- **Badges** à débloquer (20) avec animation de pièce 3D, **carte musculaire** recto/verso des muscles travaillés dans la semaine
- **Avatar animé** qui mime chaque exercice (développé, tirage, squat, élévations, curls…) et qui prend du muscle avec ton niveau (XP), **haltère 3D WebGL** (three.js), confettis, sons

## Tech
HTML / CSS / JS vanilla, aucun build. three.js chargé depuis un CDN (mis en cache par le service worker).
Les données restent dans le `localStorage` de ton iPhone (sauvegarde / restauration JSON dans les Réglages).

> Conseils généraux d'entraînement et de nutrition, pas un avis médical.
