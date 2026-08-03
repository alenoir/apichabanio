/**
 * Production environment settings
 *
 * This file can include shared settings for a production environment,
 * such as API keys or remote database passwords.  If you're using
 * a version control solution for your Sails app, this file will
 * be committed to your repository unless you add it to your .gitignore
 * file.  If your repository will be publicly viewable, don't add
 * any private information to this file!
 *
 */

module.exports = {

  /***************************************************************************
   * Set the default database connection for models in the production        *
   * environment (see config/connections.js and config/models.js )           *
   ***************************************************************************/

  /*
   * Une URI MongoHQ contenant un mot de passe traînait ici en commentaire. Elle
   * est retirée — mais elle reste lisible dans l'historique Git de ce dépôt
   * public, donc à considérer comme compromise.
   */

  connections: {
    localMongo: {
      adapter: 'sails-mongo',
      host: process.env.MONGODB_HOST,
      port: process.env.MONGODB_PORT,
      username: process.env.MONGODB_USERNAME,
      password: process.env.MONGODB_PASSWORD,
      url: process.env.MONGO_URL,
      database: process.env.MONGODB_DATABASE
    }
  },

  models: {
    connection: 'localMongo'
  }


  /***************************************************************************
   * Set the port in the production environment to 80                        *
   ***************************************************************************/

  // port: 80,

  /***************************************************************************
   * Set the log level in production environment to "silent"                 *
   ***************************************************************************/

  // log: {
  //   level: "silent"
  // }

};
