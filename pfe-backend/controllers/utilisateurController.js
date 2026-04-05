const UserService = require("../services/userService");
const Utilisateur = require('../models/utilisateur');

exports.getUtilisateurs = (req, res) => {
  Utilisateur.getAll((err, result) => {
    if (err) return res.status(500).json({ error: err });
    res.json(result);
  });
};
