# Audit technique — API chaban.io

_Date : 2026-08-02 · Périmètre : `alenoir/apichabanio`_

> Audit complet du système (front + API + reprise) : voir `AUDIT.md` du dépôt `alenoir/chabanio`.
> Ce document couvre la partie backend Sails.

## Verdict

L'API **ne démarre plus** sur un runtime Node maintenu, **n'a plus de source de données** depuis
2015, et **expose ses écritures sans authentification**. Dernier commit : 16 septembre 2014.

---

## P0 — Sécurité

### 1. Écriture publique non authentifiée sur le modèle `Action`

Trois réglages se combinent :

| Fichier | Contenu | Effet |
|---|---|---|
| `config/blueprints.js` | ne définit que `pluralize: true` | `rest` et `shortcuts` restent à **`true`** (défauts Sails 0.10) |
| `config/policies.js` | `{}` — vide | aucune restriction sur aucune route |
| `config/cors.js` | `allRoutes: true, origin: '*'` | exploitable depuis n'importe quel navigateur |

N'importe qui peut donc créer, modifier ou supprimer les horaires de fermeture du pont — y
compris **en simple GET** via les shortcuts Sails :

```
GET  /actions/destroy/:id      → supprime une fermeture
GET  /actions/create?boatName= → en injecte une fausse
POST /actions, PUT, DELETE     → idem
```

Une politique `api/policies/sessionAuth.js` existe mais **n'est jamais câblée** dans `policies.js`.

**Correctif :** `rest: false`, `shortcuts: false` dans `config/blueprints.js` ; `'*': false`
dans `config/policies.js` ; restreindre `origin` au domaine du front.

### 2. Secrets commités dans l'historique

| Secret | Emplacement | Statut |
|---|---|---|
| Secret de session `471d341d2500fd9674935299ad2f7e63` | `config/session.js` | actif dans `master` |
| URI MongoHQ avec mot de passe (`apichabanio:fvavoe2t@lennon.mongohq.com`) | commentaire dans `config/env/production.js` | présent dans **7 commits** |

MongoHQ n'existe plus, mais **le secret de session doit être roté**. Le dépôt étant public,
tout secret présent dans l'historique est à considérer comme compromis.

### 3. 118 vulnérabilités npm

`npm audit` : **30 critiques, 50 hautes, 32 modérées, 6 basses**. Le correctif proposé est
`sails@1.5.18` — saut de version majeure depuis la 0.10, donc réécriture de fait.

---

## P0 — Fonctionnel

### 4. L'application ne démarre plus

`npm install` passe encore (606 paquets), mais `node app.js` sur **Node 22** :

```
fs.js:44
} = primordials;
ReferenceError: primordials is not defined
    at .../node_modules/express-handlebars/node_modules/graceful-fs/fs.js:1:37
```

Rupture `graceful-fs@3` / Node ≥ 12. Cette base **exige Node ≤ 10**, en fin de vie depuis
avril 2021 et sans correctifs de sécurité.

### 5. Le scraper ne remonte plus aucune ligne

`api/controllers/ActionController.js#parse` scrape :

```
http://www.lacub.fr/circulation/pont-chaban-delmas-previsions-de-fermetures-a-la-circulation
```

Vérifié : l'URL **redirige vers la page d'accueil** de `bordeaux-metropole.fr`, et le sélecteur
`.views-table tr` retourne **0 occurrence** sur les 148 Ko reçus. Le scraper s'exécute sans
erreur et insère zéro ligne — panne silencieuse, jamais signalée.

La CUB est devenue Bordeaux Métropole en janvier 2015, ce qui date la fin de l'ingestion.

**La donnée est aujourd'hui disponible en Open Data JSON, sans clé** (voir § Reprise).

---

## P1 — Bugs

### 6. `imgstatenow` plante quand le pont est fermé

`api/controllers/ActionController.js` — faute de frappe dans la branche `else` :

```js
else {
  es.writeHead(302, {   // ← `es` au lieu de `res`
    'Location': 'http://estcequelepontchabanestouvert.fr/images/non.png'
  });
```

`ReferenceError: es is not defined`. La branche « ouvert » répond, la branche « fermé » crashe —
soit **le seul cas qui intéresse l'utilisateur**. Cassé depuis l'introduction du endpoint.

### 7. `search` crashe sur entrée malformée

```js
var search = JSON.parse(req.param('q'));   // aucun try/catch
```

`?q=nimportequoi` → exception non capturée → 500.

### 8. Erreur réseau avalée et global implicite dans le scraper

```js
request(url, function(err, resp, body){
  $ = cheerio.load(body);   // `err` jamais testé ; `$` sans `var` → global implicite
```

### 9. Fuseau horaire codé en dur

`.zone('+0200')` (CEST) dans `oneHourBoatRss`, `tomorrowBoatRss` et le scraper : **faux six mois
par an**, quand la France est en CET (+0100). `moment.zone()` a par ailleurs été remplacé par
`utcOffset()` puis supprimé.

### 10. Signatures dépréciées / inversées

- `moment().add('minutes', 11)` — ordre d'arguments déprécié dès moment 2.8, supprimé depuis.
- `Action.findOrCreate(...).exec(function(res, action){ console.log(res); })` — la signature
  Waterline est `(err, result)`. Le `res` loggé est l'objet d'erreur : **les échecs d'insertion
  sont invisibles**.

### 11. Divers

- Aucune gestion du `err` dans les `.exec()` de `index`, `next`, `search`, `statenow`.
- Fautes de français dans les flux RSS publics : « sera fermer » (× 2 dans `oneHourBoatRss`).
- `console.log` de debug laissés en production ; code de test commenté dans `statenow` et `imgstatenow`.
- Copyright RSS figé à « © 2014 ».

---

## P2 — Dette technique

| Composant | Version | Statut |
|---|---|---|
| Sails | 0.10 | 1.x depuis 2017 |
| Node | ≤ 10 requis | fin de vie avril 2021 |
| MongoDB driver | 1.4.26 | CVE-2019-2391 sur `bson@0.2.22` |
| ejs | 0.8.x | « critical security bugs fixed in 2.5.5 » |
| request | 2.40 | déprécié |
| New Relic | 1.x | agent obsolète |
| Grunt | 0.4.2 | obsolète |

Autres points : `config/connections.js` contient encore les blocs d'exemple MySQL/PostgreSQL du
générateur ; `config/routes.js` n'est pas documenté alors que toutes les routes réelles
(`statenow`, `imgstatenow`, `parse`, RSS) reposent sur les blueprints d'actions ; aucun test ;
aucune CI ; le déclenchement du scraper n'est pas planifié dans le code (`config/bootstrap.js`
est vide) — il devait être appelé par un cron externe non versionné.

---

## Reprise : Open Data Bordeaux Métropole

Le jeu **`previsions_pont_chaban`** est publié sur le portail Opendatasoft de Bordeaux Métropole.
API JSON publique, sans clé :

```
https://opendata.bordeaux-metropole.fr/api/explore/v2.1/catalog/datasets/previsions_pont_chaban/records
```

Vérifié le 2026-08-02 — **90 enregistrements, alimentés jusqu'en octobre 2026** :

```json
{
  "bateau": "AMERA",
  "date_passage": "2026-10-23",
  "fermeture_a_la_circulation": "16:49",
  "re_ouverture_a_la_circulation": "18:12",
  "type_de_fermeture": "Totale",
  "fermeture_totale": "oui"
}
```

Mapping direct avec le modèle `Action` existant :

| Open Data | Modèle `Action` |
|---|---|
| `bateau` | `boatName` |
| `date_passage` | `dateAction` |
| `fermeture_a_la_circulation` | `begin` |
| `re_ouverture_a_la_circulation` | `end` |
| `type_de_fermeture` | _(nouveau — totale / partielle)_ |

**Conséquence : le scraper, MongoDB et Sails deviennent superflus.** 90 lignes de JSON tiennent
en mémoire ou dans un fichier statique régénéré toutes les heures. La logique `statenow`
(ouvert / bientôt fermé / fermé) est le seul vrai actif métier à conserver — une trentaine de
lignes, à réimplémenter en gérant correctement le fuseau `Europe/Paris`.

---

## Actions immédiates

1. **Fermer les blueprints** (`rest: false`, `shortcuts: false`, `policies` restrictives) si une
   instance tourne encore quelque part.
2. **Roter** le secret de session.
3. **Vérifier qu'aucune instance résiduelle** (Heroku, MongoHQ) n'est encore exposée.
