const express = require("express");
const router = express.Router();
const projectController = require("../controllers/projectController");

// Soumettre un projet
router.post("/submit", projectController.submitProject);

// Récupérer tous les projets d’un utilisateur
router.get("/user/:id", projectController.getUserProjects);

module.exports = router;