# ai-service/analyzer.py
import pickle
import pandas as pd

class CodeAnalyzer:
    def __init__(self, model_path, meta_path):
        self.model = None
        self.meta = None
        self.load_model(model_path, meta_path)

    def load_model(self, model_path, meta_path):
        """Charge le modèle XGBoost"""
        try:
            with open(model_path, 'rb') as f:
                self.model = pickle.load(f)
            
            with open(meta_path, 'rb') as f:
                self.meta = pickle.load(f)
            
            print("✅ Modèle XGBoost chargé avec succès")
        except Exception as e:
            raise RuntimeError(f"Erreur chargement modèle : {e}")

    def predict(self, features):
        """Fait la prédiction"""
        try:
            df = pd.DataFrame([features])
            prediction = self.model.predict(df)[0]
            probabilities = self.model.predict_proba(df)[0]
            
            confidence = float(max(probabilities))
            label = "Needs_Refactoring" if prediction == 1 else "Good"
            
            return {
                "prediction": label,
                "confidence": confidence,
                "probability_good": float(probabilities[0]),
                "probability_refactoring": float(probabilities[1])
            }
        except Exception as e:
            raise Exception(f"Erreur de prédiction : {e}")


def extract_basic_features(code):
    """Extrait des features basiques du code Python"""
    lines = code.split('\n')
    return {
        'loc': len(lines),
        'sloc': len([l for l in lines if l.strip() and not l.strip().startswith('#')]),
        'comments': len([l for l in lines if l.strip().startswith('#')]),
        'n_funcs': code.count('def '),
        'n_classes': code.count('class '),
        'magic_numbers': len([w for w in code.split() if w.isdigit() and len(w) > 1]),
        'avg_line_len': sum(len(l) for l in lines) / len(lines) if lines else 0,
    }