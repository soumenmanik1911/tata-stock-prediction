from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import numpy as np
import pandas as pd
from sklearn.preprocessing import StandardScaler

app = Flask(__name__)
CORS(app, origins=["http://localhost:3000"])  # Enable CORS specifically for Next.js frontend

# Load the trained model and scaler
try:
    model = joblib.load('../crop_recommendation_model.pkl')
    scaler = joblib.load('../scaler.pkl')
    print("Model and scaler loaded successfully!")
except Exception as e:
    print(f"Error loading model: {e}")
    model = None
    scaler = None

# Load dataset for explanations
try:
    df = pd.read_csv('../Crop_recommendation2.csv')
    crop_stats = {}
    for crop in df['label'].unique():
        crop_data = df[df['label'] == crop]
        crop_stats[crop] = {
            'N': {'mean': crop_data['N'].mean(), 'std': crop_data['N'].std()},
            'P': {'mean': crop_data['P'].mean(), 'std': crop_data['P'].std()},
            'K': {'mean': crop_data['K'].mean(), 'std': crop_data['K'].std()},
            'temperature': {'mean': crop_data['temperature'].mean(), 'std': crop_data['temperature'].std()},
            'humidity': {'mean': crop_data['humidity'].mean(), 'std': crop_data['humidity'].std()},
            'ph': {'mean': crop_data['ph'].mean(), 'std': crop_data['ph'].std()},
            'rainfall': {'mean': crop_data['rainfall'].mean(), 'std': crop_data['rainfall'].std()},
            'count': len(crop_data)
        }
except Exception as e:
    print(f"Error loading dataset: {e}")
    crop_stats = {}

def get_crop_explanation(crop, input_features):
    """Generate explanation for why a crop is recommended"""
    if crop not in crop_stats:
        return "No statistical data available for this crop."

    stats = crop_stats[crop]
    explanations = []

    feature_names = ['N', 'P', 'K', 'temperature', 'humidity', 'ph', 'rainfall']
    feature_units = ['(Nitrogen)', '(Phosphorus)', '(Potassium)', '(°C)', '(%)', '(pH)', '(mm)']

    for i, (feature, unit) in enumerate(zip(feature_names, feature_units)):
        input_val = input_features[i]
        mean_val = stats[feature]['mean']
        std_val = stats[feature]['std']

        if abs(input_val - mean_val) <= std_val:
            explanations.append(f"{feature} {unit}: {input_val:.2f} is within optimal range (avg: {mean_val:.2f})")
        elif input_val < mean_val - std_val:
            explanations.append(f"{feature} {unit}: {input_val:.2f} is below optimal (avg: {mean_val:.2f})")
        else:
            explanations.append(f"{feature} {unit}: {input_val:.2f} is above optimal (avg: {mean_val:.2f})")

    return " | ".join(explanations)

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'healthy', 'message': 'Crop Recommendation API is running'})

@app.route('/api/predict', methods=['POST'])
def predict_crop():
    try:
        if model is None or scaler is None:
            return jsonify({'error': 'Model not loaded'}), 500

        data = request.get_json()

        # Validate input
        required_features = ['N', 'P', 'K', 'temperature', 'humidity', 'ph', 'rainfall']
        input_features = []

        for feature in required_features:
            if feature not in data:
                return jsonify({'error': f'Missing required feature: {feature}'}), 400

            try:
                value = float(data[feature])
                # Basic validation ranges
                if feature in ['N', 'P', 'K'] and (value < 0 or value > 200):
                    return jsonify({'error': f'{feature} must be between 0 and 200'}), 400
                elif feature == 'temperature' and (value < -50 or value > 60):
                    return jsonify({'error': f'{feature} must be between -50°C and 60°C'}), 400
                elif feature == 'humidity' and (value < 0 or value > 100):
                    return jsonify({'error': f'{feature} must be between 0% and 100%'}), 400
                elif feature == 'ph' and (value < 0 or value > 14):
                    return jsonify({'error': f'{feature} must be between 0 and 14'}), 400
                elif feature == 'rainfall' and (value < 0 or value > 500):
                    return jsonify({'error': f'{feature} must be between 0mm and 500mm'}), 400

                input_features.append(value)
            except ValueError:
                return jsonify({'error': f'Invalid value for {feature}'}), 400

        # Scale the input
        input_scaled = scaler.transform([input_features])

        # Get predictions and probabilities
        prediction = model.predict(input_scaled)[0]
        probabilities = model.predict_proba(input_scaled)[0]

        # Get top 3 recommendations
        top_indices = np.argsort(probabilities)[::-1][:3]
        crop_classes = model.classes_

        recommendations = []
        for idx in top_indices:
            crop = crop_classes[idx]
            confidence = probabilities[idx] * 100
            explanation = get_crop_explanation(crop, input_features)
            recommendations.append({
                'crop': crop,
                'confidence': round(confidence, 2),
                'explanation': explanation
            })

        return jsonify({
            'success': True,
            'recommendations': recommendations,
            'input_features': {
                'N': input_features[0],
                'P': input_features[1],
                'K': input_features[2],
                'temperature': input_features[3],
                'humidity': input_features[4],
                'ph': input_features[5],
                'rainfall': input_features[6]
            }
        })

    except Exception as e:
        return jsonify({'error': f'Prediction failed: {str(e)}'}), 500

@app.route('/api/crops', methods=['GET'])
def get_crops():
    """Get list of all available crops"""
    try:
        if model is None:
            return jsonify({'error': 'Model not loaded'}), 500

        crops = model.classes_.tolist()
        return jsonify({'crops': crops})
    except Exception as e:
        return jsonify({'error': f'Failed to get crops: {str(e)}'}), 500

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)