# chaban.io — API (hors service)

> **Ce dépôt n'est plus utilisé.** L'API a été remplacée par le site
> [`alenoir/chabanio`](https://github.com/alenoir/chabanio), qui lit directement
> l'Open Data de Bordeaux Métropole — sans base de données, sans serveur applicatif
> et sans scraper. Le code ci-dessous est conservé pour l'historique.

API Sails.js du pont Chaban-Delmas, écrite en 2014. Elle ne fonctionne plus, pour
trois raisons cumulées :

- elle **ne démarre plus** sur un Node maintenu (`ReferenceError: primordials is not
  defined`) et exige Node ≤ 10, en fin de vie depuis avril 2021 ;
- son **scraper ne remonte plus rien** : l'URL visée sur le site de La CUB a disparu
  lorsque celle-ci est devenue Bordeaux Métropole, en 2015 ;
- sa base MongoDB, hébergée chez MongoHQ, n'existe plus.

Le détail est dans [`AUDIT.md`](./AUDIT.md).

## Secrets compromis

Plusieurs identifiants ont été commités dans ce dépôt public et **restent lisibles
dans l'historique Git**. Les retirer des fichiers ne les révoque pas :

| Secret | Statut |
|---|---|
| Clé de licence New Relic | à révoquer |
| Secret de session Sails | à remplacer |
| URI MongoDB avec mot de passe (MongoHQ) | service fermé |
| Token prerender.io (dans `chabanio`) | à révoquer |

## Durcissement appliqué

L'API restait exploitable en écriture si une instance tournait encore quelque part :
les blueprints Sails 0.10 sont actifs par défaut, et ce projet ne les avait jamais
désactivés. N'importe qui pouvait supprimer ou injecter une fermeture, y compris en
simple GET.

- `config/blueprints.js` — `rest` et `shortcuts` explicitement désactivés ;
- `config/policies.js` — refus par défaut, seules les lectures sont ouvertes ;
- `config/cors.js` — origines par `CORS_ORIGIN`, méthodes limitées à la lecture ;
- `config/session.js` — secret par `SESSION_SECRET`, plus rien en dur.

[Documentation d'origine](https://github.com/alenoir/apichabanio/wiki)
