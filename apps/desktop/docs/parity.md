# Parité fonctionnelle avec WoWthing

État du prototype au 28 décembre 2026. La référence est le [routeur de l’espace utilisateur](https://github.com/ThingEngineering/wowthing-again/blob/38f700d47/apps/frontend/user-home/Routes.svelte). Les chemins `/` et `/table` ouvrent le même tableau. Le compte inclut les raccourcis vers les collections. Il exclut les outils d’administration et les applications séparées comme les classements et les équipes.

**Les 29 rubriques ont désormais au moins une fonction exploitable. Aucune n’a encore atteint la parité complète.** La profondeur varie beaucoup. Les paramètres se limitent par exemple à quelques filtres sur les personnages, tandis que le calcul des ensembles exploite les sources de transmogrification, les restrictions et les variantes par emplacement. Ce décompte ne donne pas un pourcentage du travail terminé.

La fenêtre actuelle sert au tableau et aux fiches. Le reste est accessible en ligne de commande dans le même exécutable. Les [exemples du guide](../README.md) utilisent des données synthétiques.

* **Collector** lit la dernière sauvegarde importée avec `--import`. Les rapports bruts restent accessibles sans catalogue.
* **Web** lit une réponse JSON du site avec `--site`. Les réglages facultatifs restent liés au fichier choisi.
* **Catalogue** utilise les neuf fichiers publics de WoWthing (`static`, `item`, `quest`, `achievement`, `db`, `manual`, `journal`, `appearance`, `auction`) et la table des apparences de [wow-dumps](https://github.com/ThingEngineering/wow-dumps). Une mise à jour complète avec `--sync frFR` permet ensuite les recherches locales.
* **Battle.net & données monde** gère la configuration OAuth (`--bnet-config`), la connexion interactive (`--bnet-login` ou `--bnet-login --manual` / `--bnet-complete`), les jetons applicatifs `client_credentials`, le profil et les cinq collections de compte (`--bnet`), les 12 endpoints par personnage (`--bnet-char`, `--bnet-chars --max-age`, `--bnet-report`, dont `soulbinds` et Raider.IO), le cache de portraits (`--sync-media`), les données dynamiques régionales (`--sync-world` : Jeton WoW, période/saison Mythique+, état des royaumes connectés, paliers Raider.IO, expéditions/gouffres/émissaires régionaux), l’index SQLite d’hôtel des ventes (`--sync-auctions` + `--auctions ... --cached`), les réglages persistants (`--settings`), l’état global (`--data-status`) et l’orchestrateur (`--sync-all`). Les secrets et jetons transitent uniquement via stdin vers `curl` (`-K -`) et sont stockés en mode `0600` dans `bnet/`. Les tests reproductibles utilisent des réponses synthétiques et un serveur loopback local.

| Rubrique | Disponible | À compléter pour la parité |
| --- | --- | --- |
| Tableau | Fenêtre, Collector et Web · personnages (noms, guildes nettoyées et or de la banque de bataillon fusionnés automatiquement avec Battle.net), niveau, clés, tri et filtres ; corvées hebdomadaires/quotidiennes évaluées en ligne de commande (`--tasks`) | Colonnes configurables, affichage graphique des corvées et mises à jour en arrière-plan |
| Personnages | Fiches, équipement (avec modificateurs et qualité d’artisanat), statistiques, spécialisations/talents, médias (Collector, Web et Battle.net via `--bnet-char`/`--bnet-report`). Rapprochement automatique en mémoire des GUID Collector (`Player-...`) avec Battle.net par région, royaume connecté et identifiant | Comparaison des améliorations et inspection graphique complète |
| Historique | Variations à chaque relevé local et historique du site par royaume et compte | Concordance des données et agrégations par période |
| Objets | Recherche par nom ou ID, équipement, sacs, banques, quantités, emplacements, gemmes et enchantements | Règles de stockage, restrictions et filtres avancés |
| Métiers | Compétences, recettes connues, traits, commandes, temps de recharge et corvées hebdomadaires de connaissances Midnight (`--tasks midProfessions`) | Recettes manquantes et suivi complet des arbres de spécialisation |
| Hauts faits | Critères, acquisition, statistiques et recherche avec points et liens de succession | Arbre des critères, prérequis, points acquis et progression comparée |
| Monnaies | Noms, soldes, plafonds, reste hebdomadaire, transferts et coûts chez les marchands | Catégories, règles par saison et équivalences objets |
| Héritages | Catalogue, possession, niveau et prochain objet d’amélioration quand renseigné | Coûts, niveaux maximum selon l’époque et exceptions |
| Illusions | Correspondance par enchantement, noms, acquisitions et manquantes | Conditions et sources exhaustives |
| Verrouillages | Instances, difficultés, boss vaincus, échéances | Regroupement des difficultés et règles des anciens raids |
| Matrice | Regroupement des personnages sur deux axes (`--matrix X Y REGION` en local sur Battle.net ou `--site FILE matrix`), professions principales et tri par niveau | Groupes de royaumes et de races, axes multiples et combinaisons vides |
| Mythique+ | Clés, donjons, semaines, saisons, niveaux dans le temps ou hors délai, scores Battle.net et Raider.IO en direct (`--bnet-char`/`--bnet-chars`), coffre | Prévision de score et affixes régionaux dynamiques |
| Progression | Quêtes terminées et en cours, objectifs, sorts, gouffres, évaluation des 140 catégories `progressSets` du catalogue (`--progress`) et moteur de corvées hebdomadaires/quotidiennes avec réinitialisations régionales UTC (`--tasks`) | Tâches personnalisées, événements/fêtes dynamiques et affichage graphique |
| Réputations | Paliers localisés, renom, reste à obtenir, parangon et récompenses à récupérer | Exceptions par faction, bonus et filtres par extension |
| Expéditions | Zones, coordonnées, récompenses et expiration quand fournies | Règles d’éligibilité et agrégation régionale |
| Collections | Données de décor, métiers et collections | Artefacts, tour des Mages et complétion des familles |
| Apparences | Sources modifiées du Collector, apparences associées, modificateurs et sources Web | Sources équivalentes entre factions, modes de complétion et filtres personnels |
| Montures | Catalogue, objets associés, types de source et statut d’acquisition sur profil renseigné | Variantes, exclusions et catégories du site |
| Mascottes | Espèces, copies, meilleur niveau, familles, qualité et race si fournies | Comparaison des caractéristiques, équipes et doublons utiles |
| Jouets | Correspondance jouet et objet, type de source, acquis et manquants | Catégories et disponibilité saisonnière |
| Enchères | Relevé Blizzard ou réponse Web spécifique, indexation SQLite locale par royaume connecté et commodités régionales (`--sync-auctions` : objets, mascottes, apparences), recherche instantanée en cache (`--auctions ... --cached`) | Historique, bonnes affaires, alertes et listes de manquants |
| Explorer | Recherche paginée par nom ou ID, correspondances entre objets, collections et sources | Fêtes, modificateurs avancés et relations entre quêtes |
| Paramètres | Stockage local persistant (`settings.json` via `--settings show|set|reset|import-web`) et application ponctuelle sur export Web | Application des préférences dans tous les moteurs de calcul et édition graphique |
| Cartes de zones | Points d’intérêt, coordonnées, faction, prérequis et récompenses | Éligibilité par personnage, collecte quotidienne et filtres géographiques |
| Tout | Synthèse des acquis, partiels, manquants et inconnus de six collections, y compris la vue unifiée `--collection all summary --merged REGION` (Battle.net + Collector) | Autres familles de contenu, catégories du site et filtres transversaux |
| Journal | Recherche par instance ou boss, butin, variantes et difficultés | Filtres de classe, suivi par difficulté et croisement avec les verrouillages |
| Ensembles | Pièces principales, variantes par emplacement, critères de classe, faction et qualité, complétion par apparence | Groupes manuels, choix du mode complétionniste et exceptions par extension |
| Marchands | Lieux, prix en monnaies et objets, conditions et récompenses | Achats possibles par personnage et suivi des ensembles vendus |
| Personnalisations | Recherche par groupe ou nom, objet, quête, haut fait, sort et modificateur liés | Évaluation automatique du déblocage par race et personnage |

## Ce qui reste à vérifier

1. **Récupération des données complète**. Toutes les sources de données nécessaires à WoWthing sont désormais récupérées et gérées localement : Collector Lua (SQLite + historique), catalogue public complet (9 JSON + CSV), OAuth Battle.net, compte + 12 endpoints par personnage (incluant `soulbinds` et Raider.IO), cache média de portraits, données dynamiques régionales (`--sync-world`), index SQLite d’hôtel des ventes (`--sync-auctions`), réglages persistants (`--settings`), état complet (`--data-status`) et orchestrateur incrémental (`--sync-all`). La prochaine phase porte sur le traitement métier complet de ces données (recettes manquantes, arbre des hauts faits, croisement journal/marchands/zones/personnalisations/décor, enchères sur manquants et application des préférences), suivie de l’interface graphique complète.
2. **Couverture des données**. Une liste absente ou vide du Collector laisse la progression inconnue. Un export Web explicitement vide ou une réponse Battle.net vide peut établir une collection vide. Le catalogue peut être plus récent que la sauvegarde et contenir du contenu indisponible.
3. **Comparaison avec le site**. L’import d’une vraie sauvegarde a permis de vérifier le décodage des sources et des inventaires. Il reste à comparer des relevés simultanés du même compte, avec les mêmes préférences et la même version du jeu, puis à vérifier les changements de semaine et les comptes multiples.
4. **Réseau et plateformes**. Les tests automatisés utilisent des exemples locaux et vérifient les deux exécutables. Les requêtes authentifiées et les marchés dépassant 64 Mio restent à valider ou à adapter. Les nouveaux écrans viendront après le travail fonctionnel.
