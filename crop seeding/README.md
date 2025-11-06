# 🌱 Crop Seeding Recommendation System

A machine learning-based system that recommends optimal crops based on environmental conditions using a Random Forest classifier trained on agricultural data.

## 🚀 Features

- **ML-Powered Recommendations**: Random Forest model trained on 22 different crops
- **Real-time Predictions**: Flask API backend with instant crop recommendations
- **Interactive Web Interface**: Modern Next.js frontend with responsive design
- **Confidence Scores**: Each recommendation includes confidence percentage
- **Detailed Explanations**: AI-generated explanations for why each crop is recommended
- **Input Validation**: Comprehensive validation for all environmental parameters
- **Error Handling**: Robust error handling and user feedback

## 📊 Dataset

The system uses the Crop Recommendation dataset with the following features:
- **Nitrogen (N)**: kg/ha
- **Phosphorus (P)**: kg/ha
- **Potassium (K)**: kg/ha
- **Temperature**: °C
- **Humidity**: %
- **Soil pH**: 0-14 scale
- **Rainfall**: mm

**Supported Crops**: rice, maize, chickpea, kidneybeans, pigeonpeas, mothbeans, mungbean, blackgram, lentil, pomegranate, banana, mango, grapes, watermelon, muskmelon, apple, orange, papaya, coconut, cotton, jute, coffee

## 🏗️ Architecture

```
├── backend/           # Flask API server
│   └── app.py        # Main Flask application
├── frontend/         # Next.js web application
│   ├── src/
│   │   ├── app/      # Next.js app router
│   │   └── components/ # React components
├── models/           # Trained models and scalers
│   ├── crop_recommendation_model.pkl
│   └── scaler.pkl
└── Crop_recommendation2.csv  # Dataset
```

## 🛠️ Setup Instructions

### Prerequisites

- Python 3.8+
- Node.js 18+
- pip (Python package manager)
- npm (Node package manager)

### Backend Setup

1. **Install Python Dependencies**:
```bash
pip install pandas numpy scikit-learn flask flask-cors joblib
```

2. **Train the Model** (if needed):
```bash
python train_model.py
```

3. **Start Flask Backend**:
```bash
cd backend
python app.py
```
The backend will run on `http://localhost:5000`

### Frontend Setup

1. **Install Node Dependencies**:
```bash
cd frontend
npm install
```

2. **Start Next.js Development Server**:
```bash
npm run dev
```
The frontend will run on `http://localhost:3000`

## 🔧 API Endpoints

### POST `/api/predict`
Get crop recommendations based on environmental conditions.

**Request Body**:
```json
{
  "N": 90,
  "P": 42,
  "K": 43,
  "temperature": 20.9,
  "humidity": 82.0,
  "ph": 6.5,
  "rainfall": 202.9
}
```

**Response**:
```json
{
  "success": true,
  "recommendations": [
    {
      "crop": "rice",
      "confidence": 95.2,
      "explanation": "Nitrogen (Nitrogen): 90.0 is within optimal range (avg: 79.17) | ..."
    }
  ],
  "input_features": {...}
}
```

### GET `/api/health`
Check API health status.

### GET `/api/crops`
Get list of all available crops.

## 📈 Model Performance

- **Accuracy**: 99.55%
- **Algorithm**: Random Forest Classifier
- **Features**: 7 environmental parameters
- **Classes**: 22 crop types

**Feature Importance**:
1. Rainfall (22.05%)
2. Humidity (21.79%)
3. Potassium (18.60%)
4. Phosphorus (14.76%)
5. Nitrogen (10.06%)
6. Temperature (7.55%)
7. pH (5.19%)

## 🚀 Deployment

### Local Development
1. Start the Flask backend in one terminal
2. Start the Next.js frontend in another terminal
3. Access the application at `http://localhost:3000`

### Production Deployment
- **Backend**: Deploy Flask app to Heroku, AWS Elastic Beanstalk, or Google App Engine
- **Frontend**: Deploy Next.js app to Vercel, Netlify, or AWS Amplify

## 🔒 Security Features

- Input validation and sanitization
- Error handling with appropriate HTTP status codes
- Rate limiting can be added for production deployment

## 📝 Usage Example

1. **Input environmental conditions** in the web interface
2. **Click "Get Crop Recommendations"**
3. **View top 3 recommended crops** with confidence scores
4. **Click on any recommendation** to see detailed explanations
5. **Use the insights** to make informed farming decisions

## 🧪 Test Data for Different Crops

Use these sample environmental parameters to test the system with different crop recommendations. Each set of parameters is designed to produce specific crop recommendations based on optimal growing conditions.

### 🌾 Rice (Tropical/Asian Conditions)
```json
{
  "N": 90,
  "P": 42,
  "K": 43,
  "temperature": 20.9,
  "humidity": 82.0,
  "ph": 6.5,
  "rainfall": 202.9
}
```
*Expected: Rice as top recommendation*

### 🌽 Maize (Temperate Conditions)
```json
{
  "N": 77,
  "P": 48,
  "K": 42,
  "temperature": 22.8,
  "humidity": 65.7,
  "ph": 6.2,
  "rainfall": 67.7
}
```
*Expected: Maize as top recommendation*

### 🫘 Chickpea (Mediterranean Conditions)
```json
{
  "N": 40,
  "P": 59,
  "K": 86,
  "temperature": 18.9,
  "humidity": 16.7,
  "ph": 7.0,
  "rainfall": 67.2
}
```
*Expected: Chickpea as top recommendation*

### 🫘 Kidney Beans (Subtropical Conditions)
```json
{
  "N": 21,
  "P": 68,
  "K": 20,
  "temperature": 23.7,
  "humidity": 79.8,
  "ph": 5.7,
  "rainfall": 105.9
}
```
*Expected: Kidney beans as top recommendation*

### 🫘 Pigeon Peas (Tropical Dry Conditions)
```json
{
  "N": 20,
  "P": 67,
  "K": 20,
  "temperature": 27.7,
  "humidity": 48.4,
  "ph": 5.7,
  "rainfall": 149.2
}
```
*Expected: Pigeon peas as top recommendation*

### 🫘 Moth Beans (Arid Conditions)
```json
{
  "N": 21,
  "P": 48,
  "K": 20,
  "temperature": 28.7,
  "humidity": 53.2,
  "ph": 8.7,
  "rainfall": 51.2
}
```
*Expected: Moth beans as top recommendation*

### 🫘 Mung Bean (Subtropical Conditions)
```json
{
  "N": 20,
  "P": 47,
  "K": 19,
  "temperature": 27.9,
  "humidity": 85.0,
  "ph": 6.2,
  "rainfall": 48.0
}
```
*Expected: Mung bean as top recommendation*

### 🫘 Black Gram (Tropical Conditions)
```json
{
  "N": 40,
  "P": 67,
  "K": 19,
  "temperature": 29.1,
  "humidity": 65.1,
  "ph": 7.0,
  "rainfall": 67.4
}
```
*Expected: Black gram as top recommendation*

### 🫘 Lentil (Cool Temperate Conditions)
```json
{
  "N": 18,
  "P": 68,
  "K": 19,
  "temperature": 24.0,
  "humidity": 64.8,
  "ph": 6.9,
  "rainfall": 45.7
}
```
*Expected: Lentil as top recommendation*

### 🍑 Pomegranate (Mediterranean/Arid Conditions)
```json
{
  "N": 18,
  "P": 30,
  "K": 30,
  "temperature": 21.8,
  "humidity": 90.1,
  "ph": 6.2,
  "rainfall": 107.5
}
```
*Expected: Pomegranate as top recommendation*

### 🍌 Banana (Tropical Humid Conditions)
```json
{
  "N": 100,
  "P": 82,
  "K": 50,
  "temperature": 27.0,
  "humidity": 80.6,
  "ph": 5.9,
  "rainfall": 104.6
}
```
*Expected: Banana as top recommendation*

### 🥭 Mango (Tropical Conditions)
```json
{
  "N": 20,
  "P": 27,
  "K": 30,
  "temperature": 31.2,
  "humidity": 50.0,
  "ph": 5.0,
  "rainfall": 94.7
}
```
*Expected: Mango as top recommendation*

### 🍇 Grapes (Mediterranean Conditions)
```json
{
  "N": 23,
  "P": 132,
  "K": 200,
  "temperature": 23.0,
  "humidity": 81.9,
  "ph": 6.0,
  "rainfall": 69.8
}
```
*Expected: Grapes as top recommendation*

### 🍉 Watermelon (Hot Arid Conditions)
```json
{
  "N": 100,
  "P": 17,
  "K": 50,
  "temperature": 25.0,
  "humidity": 84.7,
  "ph": 6.0,
  "rainfall": 50.0
}
```
*Expected: Watermelon as top recommendation*

### 🍈 Muskmelon (Warm Temperate Conditions)
```json
{
  "N": 100,
  "P": 7,
  "K": 10,
  "temperature": 27.0,
  "humidity": 90.0,
  "ph": 6.2,
  "rainfall": 24.4
}
```
*Expected: Muskmelon as top recommendation*

### 🍎 Apple (Cool Temperate Conditions)
```json
{
  "N": 24,
  "P": 134,
  "K": 199,
  "temperature": 22.6,
  "humidity": 92.3,
  "ph": 5.9,
  "rainfall": 112.7
}
```
*Expected: Apple as top recommendation*

### 🍊 Orange (Subtropical Conditions)
```json
{
  "N": 22,
  "P": 30,
  "K": 12,
  "temperature": 25.6,
  "humidity": 84.7,
  "ph": 6.7,
  "rainfall": 110.9
}
```
*Expected: Orange as top recommendation*

### 🍈 Papaya (Tropical Conditions)
```json
{
  "N": 49,
  "P": 59,
  "K": 51,
  "temperature": 33.7,
  "humidity": 66.1,
  "ph": 6.8,
  "rainfall": 176.9
}
```
*Expected: Papaya as top recommendation*

### 🥥 Coconut (Tropical Coastal Conditions)
```json
{
  "N": 21,
  "P": 16,
  "K": 30,
  "temperature": 27.4,
  "humidity": 94.7,
  "ph": 5.7,
  "rainfall": 175.7
}
```
*Expected: Coconut as top recommendation*

### 🌿 Cotton (Semi-Arid Conditions)
```json
{
  "N": 117,
  "P": 46,
  "K": 36,
  "temperature": 23.8,
  "humidity": 79.8,
  "ph": 6.9,
  "rainfall": 80.0
}
```
*Expected: Cotton as top recommendation*

### 🌿 Jute (Tropical Humid Conditions)
```json
{
  "N": 78,
  "P": 46,
  "K": 39,
  "temperature": 24.0,
  "humidity": 79.6,
  "ph": 6.7,
  "rainfall": 174.8
}
```
*Expected: Jute as top recommendation*

### ☕ Coffee (Tropical Highland Conditions)
```json
{
  "N": 101,
  "P": 28,
  "K": 29,
  "temperature": 25.5,
  "humidity": 58.3,
  "ph": 6.8,
  "rainfall": 158.1
}
```
*Expected: Coffee as top recommendation*

### 🧪 Testing Instructions

1. **Copy any JSON object** from the test data above
2. **Use the "Load Demo" button** in the frontend to auto-populate the form
3. **Or manually enter the values** in the web interface
4. **Click "Get Crop Recommendations"** to see the predictions
5. **Verify the top recommendation** matches the expected crop
6. **Click on recommendations** to see detailed explanations

### 📊 Parameter Ranges for Testing

- **Nitrogen (N)**: 0-200 kg/ha
- **Phosphorus (P)**: 0-200 kg/ha
- **Potassium (K)**: 0-200 kg/ha
- **Temperature**: -50°C to 60°C
- **Humidity**: 0-100%
- **Soil pH**: 0-14
- **Rainfall**: 0-500 mm

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Dataset source: Kaggle Crop Recommendation Dataset
- Built with Flask, Next.js, and scikit-learn
- Icons from various open-source collections

---

**Made with ❤️ for sustainable agriculture**