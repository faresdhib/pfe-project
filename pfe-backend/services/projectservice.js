const db = require("../config/db");
const { runTests } = require("../utils/evaluator"); // optionnel si évaluation automatique

// Transformer db.query en promesse
const util = require("util");
const query = util.promisify(db.query).bind(db);

// Sauvegarder un projet
exports.saveProject = async (utilisateur_id, code_source) => {
    const sql = `INSERT INTO projet (utilisateur_id, code_source) VALUES (?, ?)`;
    const result = await query(sql, [utilisateur_id, code_source]);
    return { id: result.insertId, utilisateur_id, code_source };
};

// Évaluer un projet (optionnel)
exports.evaluateProject = async (projet_id) => {
    // Ici tu peux ajouter une évaluation automatique ou juste mettre 0 pour maintenant
    const score = 0;

    // Enregistrer l’évaluation
    const evalSql = `
        INSERT INTO evaluation (score, resume_feedback, projet_id)
        VALUES (?, ?, ?)
    `;
    await query(evalSql, [score, "Évaluation automatique du projet", projet_id]);

    return score;
};

// Récupérer tous les projets d’un utilisateur
exports.getUserProjects = async (utilisateur_id) => {
    const sql = `SELECT * FROM projet WHERE utilisateur_id = ?`;
    return await query(sql, [utilisateur_id]);
};