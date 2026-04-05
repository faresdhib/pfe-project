const express = require("express");
const router = express.Router();

const db = require("../config/db");
const testController = require("../controllers/testController");
// créer un test
router.post("/create", testController.createTest);
router.post("/start", testController.startTest);
router.post("/submit", testController.submitTest);
// route de test API
router.get("/", (req, res) => {
    res.json({ message: "Test API OK" });
});
router.get("/result/:id", testController.getTestResult);
// récupérer les exercices d'un test
router.get("/:id/exercices", (req, res) => {

    const testId = req.params.id;

    const query = `
        SELECT e.id, e.titre, e.description, e.consigne, e.niveau, e.starter_code, e.score_max
        FROM exercice e
        JOIN test_exercice te ON e.id = te.exercice_id
        WHERE te.test_id = ?
    `;

    db.query(query, [testId], (err, results) => {

        if (err) {
            return res.status(500).json({
                message: "Erreur serveur",
                error: err
            });
        }

        res.status(200).json(results);

    });

});

module.exports = router;