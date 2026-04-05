// utils/evaluator.js
const axios = require('axios');

/**
 * Envoie le code et les test cases au microservice Python pour exécution sécurisée
 * @param {string} code - Le code soumis par l'utilisateur
 * @param {Array} testCases - Tableau des cas de test [{input: [...], output: ...}]
 * @param {string} language - 'javascript' ou 'python' (par défaut javascript)
 */
async function runTests(code, testCases, language = 'javascript') {
    try {
        const response = await axios.post('http://localhost:5001/analyze', {
            code: code,
            testCases: testCases,
            language: language,
            type: 'test_execution'   // pour distinguer de l'analyse structurelle
        }, {
            timeout: 10000  // 10 secondes max
        });

        return response.data;   // Doit retourner { passed, total, results, errors? }

    } catch (error) {
        console.error("Erreur lors de l'exécution des tests via Python:", error.message);
        
        // Retourner un résultat d'échec propre
        return {
            passed: 0,
            total: testCases.length,
            success: false,
            error: "Erreur d'exécution du code. Vérifiez la syntaxe ou les dépendances."
        };
    }
}

module.exports = { runTests };