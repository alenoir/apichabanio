/**
 * Policy Mappings
 * (sails.config.policies)
 *
 * Ce fichier était vide, ce qui laisse Sails tout autoriser par défaut. On inverse :
 * tout est refusé, et seules les lectures utilisées par le site sont ouvertes.
 *
 * http://sailsjs.org/#/documentation/concepts/Policies
 */

module.exports.policies = {

  // Refus par défaut, sur tous les contrôleurs et toutes les actions.
  '*': false,

  ActionController: {

    // Lectures publiques : consultation des fermetures et flux de diffusion.
    index: true,
    next: true,
    search: true,
    statenow: true,
    imgstatenow: true,
    oneHourBoatRss: true,
    tomorrowBoatRss: true,

    /*
     * `parse` déclenche l'import et écrit en base : il reste refusé. Il était
     * appelé par un cron externe, jamais versionné, et sa source (le site de
     * La CUB) n'existe plus depuis 2015 — il ne remonte donc plus aucune ligne.
     * Le rouvrir demanderait d'abord de l'authentifier.
     */
    parse: false,

  },

};
