const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const db = require("../config/db");

exports.register = async (req, res) => {

    const { nom, email, mot_de_passe, role } = req.body;

    try {

        // Hash password
        const hashedPassword = await bcrypt.hash(mot_de_passe, 10);

        db.query(
            "INSERT INTO utilisateur (nom,email,mot_de_passe,role) VALUES (?,?,?,?)",
            [nom, email, hashedPassword, role || "student"],
            (err, result) => {

                if (err) return res.status(500).json(err);

                res.json({ message: "Utilisateur créé avec succès" });
            }
        );

    } catch (error) {
        res.status(500).json(error);
    }
};

exports.login = async (req, res) => {

    const { email, password } = req.body;

    try {

        const user = await UserService.getUserByEmail(email);

        if (!user) {
            return res.status(401).json({
                message: "Utilisateur non trouvé"
            });
        }

        const bcrypt = require("bcrypt");

        const validPassword = await bcrypt.compare(
            password,
            user.mot_de_passe
        );

        if (!validPassword) {
            return res.status(401).json({
                message: "Mot de passe incorrect"
            });
        }

        const jwt = require("jsonwebtoken");

        const token = jwt.sign(
            {
                id: user.id,
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        res.json({
            token
        });

    } catch (error) {
        res.status(500).json(error);
    }
};
exports.register = async (req, res) => {

    const { nom, email, mot_de_passe, role } = req.body;

    try {

        db.query("SELECT * FROM utilisateur WHERE email=?", [email], async (err, result) => {

            if (result.length > 0) {
                return res.status(400).json({ message: "Email déjà utilisé" });
            }

            const hashedPassword = await bcrypt.hash(mot_de_passe, 10);

            db.query(
                "INSERT INTO utilisateur (nom,email,mot_de_passe,role) VALUES (?,?,?,?)",
                [nom, email, hashedPassword, role || "student"],
                (err, result) => {

                    if (err) return res.status(500).json(err);

                    res.json({ message: "Utilisateur créé avec succès" });
                }
            );
        });

    } catch (error) {
        res.status(500).json(error);
    }
};
