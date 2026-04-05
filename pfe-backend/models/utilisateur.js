const db = require("../config/db");

class Utilisateur {
  static getAll(callback) {
    db.query('SELECT * FROM utilisateur', callback);
  }

  static create(data, callback) {
    db.query('INSERT INTO utilisateur SET ?', data, callback);
  }
}

module.exports = Utilisateur;
