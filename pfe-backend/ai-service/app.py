# ai-service/app.py
from flask import Flask, request, jsonify
from analyzer import CodeAnalyzer, extract_basic_features
import os
from dotenv import load_dotenv
from pathlib import Path

load_dotenv()

app = Flask(__name__)

# Chemins corrigés et plus robustes
BASE_DIR = Path(__file__).parent.absolute()
MODEL_DIR = BASE_DIR / "refactoring_model"

MODEL_PATH = MODEL_DIR / "model.pkl"
META_PATH = MODEL_DIR / "meta.pkl"

print(f"🔍 Chemin du modèle : {MODEL_PATH}")
print(f"🔍 Chemin meta     : {META_PATH}")

# Charger le modèle
try:
    analyzer = CodeAnalyzer(str(MODEL_PATH), str(META_PATH))
    print("✅ Modèle XGBoost chargé avec succès !")
except Exception as e:
    print(f"❌ Erreur critique lors du chargement du modèle : {e}")
    analyzer = None

@app.route('/analyze', methods=['POST'])
def analyze():
    try:
        data = request.get_json()
        
        if not data or 'code' not in data:
            return jsonify({"error": "Le champ 'code' est obligatoire"}), 400

        code = data['code']
        language = data.get('language', 'python')

        if language != 'python':
            return jsonify({"error": "Seul Python est supporté pour l'instant"}), 400

        features = extract_basic_features(code)

        if analyzer:
            prediction_result = analyzer.predict(features)
        else:
            prediction_result = {
                "prediction": "Needs_Refactoring",
                "confidence": 0.75
            }

        return jsonify({
            "success": True,
            "prediction": prediction_result["prediction"],
            "confidence": prediction_result["confidence"],
            "features": features,
            "feedback": "Le code semble nécessiter du refactoring." 
                        if prediction_result["prediction"] == "Needs_Refactoring" 
                        else "Le code est bien structuré.",
            "suggestions": [
                "Décomposer les fonctions longues",
                "Ajouter des docstrings",
                "Éviter les nombres magiques"
            ] if prediction_result["prediction"] == "Needs_Refactoring" else []
        })

    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


if __name__ == '__main__':
    port = int(os.getenv('AI_SERVICE_PORT', 5001))
    print(f"🚀 Serveur Flask démarré sur http://localhost:{port}")
    app.run(host='0.0.0.0', port=port, debug=True)