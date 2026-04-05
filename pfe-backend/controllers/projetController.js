const projectService = require("../services/projectService");

// Soumettre un projet
exports.submitProject = async (req, res) => {
    try {
        const { utilisateur_id, code_source } = req.body;

        // Sauvegarde du projet
        const projet = await projectService.saveProject(utilisateur_id, code_source);

        // Évaluation automatique du projet (si souhaité)
        const score = await projectService.evaluateProject(projet.id);

        res.status(201).json({
            message: "Projet soumis avec succès",
            projet_id: projet.id,
            score: score
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Récupérer tous les projets d’un utilisateur
exports.getUserProjects = async (req, res) => {
    try {
        const utilisateur_id = req.params.id;
        const projets = await projectService.getUserProjects(utilisateur_id);
        res.json(projets);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};