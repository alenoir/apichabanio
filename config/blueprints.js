/**
 * Blueprint API Configuration
 * (sails.config.blueprints)
 *
 * ATTENTION — les blueprints de Sails 0.10 sont actifs par défaut. Ce fichier ne
 * déclarait que `pluralize`, donc `rest` et `shortcuts` restaient à `true`.
 * Combiné à `config/policies.js` vide et à un CORS ouvert à toutes les origines,
 * n'importe qui pouvait créer, modifier ou supprimer les horaires de fermeture du
 * pont — y compris en simple GET :
 *
 *     GET /actions/destroy/:id        supprimait une fermeture
 *     GET /actions/create?boatName=…  en injectait une fausse
 *     POST / PUT / DELETE /actions    idem
 *
 * Les deux sont désormais coupés explicitement. Ne pas les remettre à `true` :
 * l'écriture n'a jamais été destinée à être publique.
 *
 * http://sailsjs.org/#/documentation/reference/sails.config/sails.config.blueprints.html
 */

module.exports.blueprints = {

  // Routes d'actions : expose les méthodes écrites dans les contrôleurs
  // (`/action/statenow`, `/action/imgstatenow`, les flux RSS…).
  actions: true,

  // Routes REST automatiques sur les modèles. Coupées : c'est par là que
  // passaient les écritures non authentifiées.
  rest: false,

  // Raccourcis CRUD en GET. Coupés : à ne jamais laisser en production.
  shortcuts: false,

  pluralize: true,

};
