const UserService = require("../services/userService");
const express = require("express");
const router = express.Router();
const db = require("../config/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

/*
============================
REGISTER
============================
*/
router.post("/register", async (req, res) => {

    const { nom, email, password } = req.body;

    try {

        const hashedPassword = await bcrypt.hash(password, 10);

        const sql = `
            INSERT INTO utilisateur (nom, email, mot_de_passe)
            VALUES (?, ?, ?)
        `;

        db.query(sql, [nom, email, hashedPassword], (err, result) => {

            if (err) {
                return res.status(500).json({ error: err.sqlMessage });
            }

            res.json({ message: "Utilisateur créé avec succès" });
        });

    } catch (error) {
        res.status(500).json({ error: "Erreur serveur" });
    }
});

/*
============================
LOGIN
============================
*/
router.post("/login", async (req, res) => {

    const { email, password } = req.body;

    try {

        const user = await UserService.getUserByEmail(email);

        if (!user) {
            return res.status(401).json({ message: "Utilisateur non trouvé" });
        }

        const validPassword = await bcrypt.compare(
            password,
            user.mot_de_passe
        );

        if (!validPassword) {
            return res.status(401).json({ message: "Mot de passe incorrect" });
        }

        const token = jwt.sign(
            {
                id: user.id,
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        res.json({
            token,
            message: "Connexion réussie"
        });

    } catch (error) {
        res.status(500).json({ error: "Erreur serveur" });
    }

});

module.exports = router;