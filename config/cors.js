/**
 * Cross-Origin Resource Sharing (CORS) Settings
 * (sails.config.cors)
 *
 * L'origine était `*` sur toutes les routes. Couplé aux blueprints d'écriture
 * ouverts, cela rendait la suppression et l'injection de fermetures exploitables
 * depuis le navigateur de n'importe quel visiteur d'un site tiers.
 *
 * Les origines autorisées se déclarent maintenant par variable d'environnement,
 * et seules les méthodes de lecture sont acceptées.
 *
 * http://sailsjs.org/#/documentation/reference/sails.config/sails.config.cors.html
 */

module.exports.cors = {

  allRoutes: true,

  /*
   * Liste d'origines séparées par des virgules, via `CORS_ORIGIN`.
   * Sans valeur définie, aucune origine tierce n'est autorisée — un appel
   * même origine continue de fonctionner.
   */
  origin: process.env.CORS_ORIGIN || '',

  // Lecture seule : plus de POST, PUT ni DELETE en cross-origin.
  methods: 'GET, OPTIONS, HEAD',

  headers: 'content-type',

};
