const testService = require("../services/testService");
const db = require("../config/db");

exports.getTestExercises = (req, res) => {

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
};
exports.createTest = async (req, res) => {

    try {
        const test = await testService.createTest(req.body);

        res.status(201).json({
            message: "Test créé avec succès",
            test
        });

    } catch (error) {
        res.status(500).json(error);
    }
};
exports.submitTest = async (req, res) => {

    const { utilisateur_id, test_id, reponses } = req.body;

    try {

        // créer passage test
        const passageQuery = `
        INSERT INTO test_passage (utilisateur_id, test_id)
        VALUES (?, ?)
        `;

        db.query(passageQuery, [utilisateur_id, test_id], (err, result) => {

            if (err) return res.status(500).json(err);

            const test_passage_id = result.insertId;

            let score = 0;

            reponses.forEach(rep => {

                const query = `
                SELECT solution_reference, score_max
                FROM exercice
                WHERE id = ?
                `;

                db.query(query, [rep.exercice_id], (err, exo) => {

                    if (!err && exo.length > 0) {

                        if (rep.code.includes(exo[0].solution_reference)) {
                            score += exo[0].score_max;
                        }

                    }

                });

            });

            const evaluationQuery = `
            INSERT INTO evaluation (score, resume_feedback, test_passage_id)
            VALUES (?, ?, ?)
            `;

            db.query(
                evaluationQuery,
                [score, "Evaluation automatique du test", test_passage_id]
            );

            res.json({
                message: "Test soumis avec succès",
                score: score
            });

        });

    } catch (error) {

        res.status(500).json(error);

    }

};
exports.startTest = async (req, res) => {

    const { utilisateur_id, test_id } = req.body;

    const query = `
        INSERT INTO test_passage (utilisateur_id, test_id)
        VALUES (?, ?)
    `;

    db.query(query, [utilisateur_id, test_id], (err, result) => {

        if (err) return res.status(500).json(err);

        res.json({
            message: "Test started",
            test_passage_id: result.insertId
        });

    });
};





exports.getTestExercises = (req, res) => {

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
};
exports.createTest = async (req, res) => {

    try {
        const test = await testService.createTest(req.body);

        res.status(201).json({
            message: "Test créé avec succès",
            test
        });

    } catch (error) {
        res.status(500).json(error);
    }
};
exports.submitTest = async (req, res) => {

    const { utilisateur_id, test_id, reponses } = req.body;

    try {

        // créer passage test
        const passageQuery = `
        INSERT INTO test_passage (utilisateur_id, test_id)
        VALUES (?, ?)
        `;

        db.query(passageQuery, [utilisateur_id, test_id], (err, result) => {

            if (err) return res.status(500).json(err);

            const test_passage_id = result.insertId;

            let score = 0;

            reponses.forEach(rep => {

                const query = `
                SELECT solution_reference, score_max
                FROM exercice
                WHERE id = ?
                `;

                db.query(query, [rep.exercice_id], (err, exo) => {

                    if (!err && exo.length > 0) {

                        if (rep.code.includes(exo[0].solution_reference)) {
                            score += exo[0].score_max;
                        }

                    }

                });

            });

            const evaluationQuery = `
            INSERT INTO evaluation (score, resume_feedback, test_passage_id)
            VALUES (?, ?, ?)
            `;

            db.query(
                evaluationQuery,
                [score, "Evaluation automatique du test", test_passage_id]
            );

            res.json({
                message: "Test soumis avec succès",
                score: score
            });

        });

    } catch (error) {

        res.status(500).json(error);

    }

};
exports.startTest = async (req, res) => {

    const { utilisateur_id, test_id } = req.body;

    const query = `
        INSERT INTO test_passage (utilisateur_id, test_id)
        VALUES (?, ?)
    `;

    db.query(query, [utilisateur_id, test_id], (err, result) => {

        if (err) return res.status(500).json(err);

        res.json({
            message: "Test started",
            test_passage_id: result.insertId
        });

    });
};



exports.submitTest = async (req, res) => {
    try {
        const { test_passage_id, reponses } = req.body;

        // 1️⃣ Sauvegarder chaque réponse et calculer le score pour chaque exercice
        for (let r of reponses) {
            const score = await testService.evaluateExercise(r.exercice_id, r.code);

            await db.promise().query(
                `INSERT INTO reponse_exercice (test_passage_id, exercice_id, code_source, score_obtenu)
                 VALUES (?, ?, ?, ?)`,
                [test_passage_id, r.exercice_id, r.code, score]
            );
        }

        // 2️⃣ Calculer le score total pour ce passage
        const totalScore = await testService.calculateTotalScore(test_passage_id);

        // 3️⃣ Sauvegarder le score total dans la table evaluation
        await testService.saveEvaluation(test_passage_id, totalScore);

        // 4️⃣ Retourner la réponse avec le score total
        res.json({
            message: "Test evaluated successfully",
            score_total: totalScore
        });

    } catch (err) {
        console.error("Erreur submitTest:", err);
        res.status(500).json({ message: "Internal Server Error", error: err });
    }
};

exports.getTestResult = async (req, res) => {

    try {

        const test_passage_id = req.params.id;

        const result = await testService.getTestResult(test_passage_id);

        res.json(result);

    } catch (error) {

        res.status(500).json(error);

    }

};