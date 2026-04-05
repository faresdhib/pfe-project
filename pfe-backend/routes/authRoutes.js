const { verifyToken } = require("../middleware/authMiddleware");

router.get("/profile", verifyToken, (req, res) => {
    res.json({
        message: "Accès autorisé",
        user: req.user
    });
});
