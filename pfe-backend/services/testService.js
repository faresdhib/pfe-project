const db = require("../config/db");
const { runTests } = require("../utils/evaluator");
const util = require("util");

// transformer db.query en promise
const query = util.promisify(db.query).bind(db);


// ==============================
// Créer un test
// ==============================
exports.createTest = (data) => {
    return new Promise((resolve, reject) => {

        const sql = `
        INSERT INTO test 
        (titre, niveau, description, date_debut, date_fin, duree_minutes)
        VALUES (?, ?, ?, ?, ?, ?)
        `;

        db.query(sql, [
            data.titre,
            data.niveau,
            data.description,
            data.date_debut,
            data.date_fin,
            data.duree_minutes
        ], (err, result) => {

            if (err) {
                console.error("Erreur createTest:", err);
                return reject(err);
            }

            resolve({
                id: result.insertId,
                ...data
            });

        });

    });
};



// ==============================
// Évaluer un exercice
// ==============================
exports.evaluateExercise = async (exercice_id, code) => {

    try {

        const rows = await query(
            "SELECT test_cases, score_max FROM exercice WHERE id = ?",
            [exercice_id]
        );

        if (!rows.length) {
            throw new Error("Exercice introuvable");
        }

        const exercice = rows[0];

        console.log("RAW test_cases:", exercice.test_cases);

        let testCases = exercice.test_cases;

        // Si jamais c'est une string on parse
        if (typeof testCases === "string") {
            testCases = JSON.parse(testCases);
        }

        const passed = runTests(code, testCases);

        const score = (passed / testCases.length) * exercice.score_max;

        return score;

    } catch (error) {

        console.error("Erreur evaluateExercise:", error);
        throw error;

    }

};
exports.calculateTotalScore = async (test_passage_id) => {

    const rows = await query(
        `SELECT SUM(score_obtenu) AS total_score
         FROM reponse_exercice
         WHERE test_passage_id = ?`,
        [test_passage_id]
    );

    const totalScore = rows[0].total_score || 0;

    return totalScore;
};

exports.saveEvaluation = async (test_passage_id, score) => {

    await query(
        `INSERT INTO evaluation (score, test_passage_id)
         VALUES (?, ?)`,
        [score, test_passage_id]
    );

};
exports.getTestResult = async (test_passage_id) => {

    const [rows] = await db.promise().query(`
        SELECT 
            e.titre,
            e.consigne,
            re.code_source,
            re.score_obtenu
        FROM reponse_exercice re
        JOIN exercice e ON re.exercice_id = e.id
        WHERE re.test_passage_id = ?
    `,[test_passage_id]);

    const [score] = await db.promise().query(`
        SELECT score
        FROM evaluation
        WHERE test_passage_id = ?
    `,[test_passage_id]);

    return {
        score_total: score[0]?.score || 0,
        exercices: rows
    };

};