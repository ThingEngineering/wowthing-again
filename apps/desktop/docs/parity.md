# Parité fonctionnelle avec WoWthing

État du prototype au 28 décembre 2026. La référence est le [routeur de l’espace utilisateur](https://github.com/ThingEngineering/wowthing-again/blob/38f700d47/apps/frontend/user-home/Routes.svelte). Les chemins `/` et `/table` ouvrent le même tableau. Le compte des rubriques inclut les raccourcis vers les collections. Il exclut les outils d’administration et les applications séparées comme les classements et les équipes.

Sur 29 rubriques, 20 proposent au moins une fonction exploitable et 9 restent à commencer. Aucune ne reproduit encore l’ensemble des opérations du site. Le nombre de rubriques ne mesure pas le pourcentage du travail réalisé. Les dépendances communes, les calculs et la profondeur des sous-rubriques diffèrent beaucoup.

**Fenêtre** désigne les interactions déjà disponibles dans l’application. **Collector** désigne les résultats de `--report` après import de la sauvegarde Lua. **Web** désigne les résultats de `--site` sur une réponse JSON enregistrée localement. Les deux commandes s’exécutent dans le même binaire. Les résultats des commandes sont destinés à alimenter les futurs écrans.

| Rubrique | Disponible | À compléter pour se rapprocher du site |
| --- | --- | --- |
| Tableau | Fenêtre, Collector et Web · personnages, guilde, or, niveau, clés, tri et filtres | Colonnes configurables, corvées, calculs de progression, données Battle.net à jour |
| Personnages | Fenêtre, Collector et Web · fiche, équipement, statistiques et spécialisations selon la source | Noms localisés, comparaison des améliorations, talents et inspection complète |
| Historique | Collector et Web · variations à chaque relevé local et historique du site par royaume et compte | Concordance des données et agrégations par période |
| Objets | Collector et Web · piles, sacs, banques, équipement, enchantements, gemmes et quantités par ID | Recherche par nom, règles de stockage, catalogues et restrictions |
| Métiers | Collector et Web · compétences, recettes connues, traits, commandes et temps de recharge | Recettes manquantes, calcul des connaissances et objectifs hebdomadaires |
| Hauts faits | Collector et Web · critères, acquisition et somme des statistiques du site | Catégories, prérequis, points et progression comparée |
| Monnaies | Collector et Web · soldes, plafonds, reste hebdomadaire et transferts | Catégories, règles par saison et équivalences objets |
| Héritages | Web et anciens exports Collector · objets et niveau d’amélioration | Catalogue complet et coût des niveaux manquants |
| Illusions | Collector et Web · identifiants appris | Sources, conditions et liste des manquantes |
| Verrouillages | Collector et Web · instances, difficultés, boss vaincus, échéances | Regroupement des difficultés et règles des anciens raids |
| Matrice | Web · regroupement de personnages sur deux axes, professions principales et tri par niveau | Royaumes connectés, groupes de races, axes multiples et combinaisons vides |
| Mythique+ | Collector et Web · clés, semaines, saisons, niveaux dans le temps ou hors délai, scores, coffre, données Raider.IO présentes dans le JSON | Prévision de gain de score, rotation complète, affixes régionaux et actualisation des classements |
| Progression | Collector et Web · quêtes terminées et en cours, objectifs, sorts et gouffres | Moteur des tâches par extension, dépendances et réinitialisations |
| Réputations | Collector et Web · valeurs de faction et parangon, progression et récompenses à récupérer | Paliers, renom et filtres par extension |
| Expéditions | Collector et Web · zones, coordonnées, récompenses et expiration quand fournies | Règles d’éligibilité, cartes et agrégation régionale |
| Collections | Collector et Web · données de décor, métiers et collections | Artefacts, tour des Mages, complétion des familles |
| Apparences | Collector et Web · identifiants décompressés et sources par modificateur | Règles d’éligibilité, sources partagées et objets manquants |
| Montures | Web · identifiants acquis. Collector lit les listes si elles existent | Catalogue, sources d’obtention et suivi des manquantes |
| Mascottes | Collector et Web · espèces, niveaux, qualité et race si fournie | Doublons utiles, familles, collection manquante et provenance |
| Jouets | Web · identifiants acquis. Collector lit les listes si elles existent | Correspondance jouet et objet, catalogue et provenance |

## Les neuf rubriques sans équivalent

| Rubrique | Fonction à porter |
| --- | --- |
| Enchères | Marchés des royaumes, prix et recherche. Le relevé du marché noir est une source distincte. |
| Explorer | Recherche dans les données du jeu, modificateurs, fêtes et quêtes |
| Paramètres | Profils, groupes, préférences et confidentialité du site |
| Cartes de zones | Points d’intérêt et filtres sur les cartes |
| Tout | Vue d’ensemble de la complétion et filtres transversaux |
| Journal | Butin du guide de l’aventurier et critères de difficulté |
| Ensembles | Pièces et complétion des ensembles de transmogrification |
| Marchands | Marchands, coûts, conditions et achats possibles |
| Personnalisations | Options débloquées par race et conditions d’accès |

## Dépendances communes

1. **Identité et synchronisation**. Les réponses privées du site, l’API Battle.net et les GUID du jeu utilisent des identifiants distincts. Aucune connexion automatique à ces services ne fait partie de cette version. Les réponses Web sont lues en mémoire pour éviter une fusion incertaine.
2. **Catalogues**. Les noms, traductions, prérequis, liens entre objets et collections et conditions des tâches dépendent de données statiques absentes du fichier de l’addon. Sans catalogue exhaustif, un identifiant absent reste inconnu.
3. **Vérification**. Comparer les résultats du site et de l’application sur des relevés anonymisés pris au même moment. Inclure les comptes multiples, les changements de semaine et les données volontairement cachées. Les tests actuels utilisent des données synthétiques.
4. **Fonctions en ligne**. L’authentification, les comptes partagés, les équipes, les classements, les tâches serveur et les mises à jour régionales restent à réaliser. Le design des écrans est traité séparément.
