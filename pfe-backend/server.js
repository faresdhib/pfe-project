require("dotenv").config();

const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
const utilisateurRoutes = require("./routes/utilisateurRoutes");
const testRoutes = require("./routes/testRoutes");

if (utilisateurRoutes) {
    app.use("/api/utilisateurs", utilisateurRoutes);
}

if (testRoutes) {
    app.use("/api/tests", testRoutes);
}

// Route test serveur
app.get("/", (req, res) => {
    res.send("Backend PFE AI Platform running 🚀");
});

// Start server
app.listen(PORT, () => {
    console.log("✅ Server running on http://localhost:" + PORT);
});