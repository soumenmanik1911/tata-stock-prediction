from flask import Flask, jsonify, request
from flask_cors import CORS
import pandas as pd
import numpy as np
import joblib
import yfinance as yf
import os
from datetime import datetime, timedelta

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

STOCKS = ['TCS.NS', 'TATASTEEL.NS', 'TITAN.NS', 'TATAMOTORS.NS', 'TATAPOWER.NS']

def fetch_stock_data(ticker, period='2y'):
    """Fetch historical stock data from yfinance."""
    data = yf.download(ticker, period=period)
    return data

def prepare_data(data):
    """Prepare data for ML models: create features and target."""
    data = data[['Close']].copy()
    data['Date'] = data.index
    data['Date'] = pd.to_datetime(data['Date'])
    data['Day'] = data['Date'].dt.day
    data['Month'] = data['Date'].dt.month
    data['Year'] = data['Date'].dt.year

    # Create lag features
    for lag in range(1, 6):
        data[f'Close_lag_{lag}'] = data['Close'].shift(lag)

    data.dropna(inplace=True)

    # Features and target
    X = data[['Day', 'Month', 'Year'] + [f'Close_lag_{lag}' for lag in range(1, 6)]]
    y = data['Close']

    return X, y

@app.route('/fetch', methods=['GET'])
def fetch_data():
    """Fetch and return stock data."""
    stock = request.args.get('stock')
    period = request.args.get('period', '2y')  # Default to 2 years

    if stock not in STOCKS:
        return jsonify({'error': 'Invalid stock'}), 400

    # Map frontend periods to yfinance periods
    period_mapping = {
        '1d': '1d',
        '1w': '5d',
        '1m': '1mo',
        '1y': '1y',
        '2y': '2y'
    }

    yf_period = period_mapping.get(period, '2y')
    data = fetch_stock_data(stock, period=yf_period)
    if data.empty:
        return jsonify({'error': 'No data available'}), 404

    # Convert to JSON serializable format
    data_dict = {
        'dates': data.index.strftime('%Y-%m-%d').tolist(),
        'open': data['Open'].values.tolist(),
        'high': data['High'].values.tolist(),
        'low': data['Low'].values.tolist(),
        'close': data['Close'].values.tolist(),
        'volume': data['Volume'].values.tolist()
    }

    return jsonify(data_dict)

@app.route('/train', methods=['POST'])
def train_models():
    """Train models for all stocks."""
    from train_models import train_and_save_models
    try:
        train_and_save_models()
        return jsonify({'message': 'Models trained successfully'})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/predict', methods=['GET'])
def predict():
    """Predict future prices for a given stock and model."""
    stock = request.args.get('stock')
    model_name = request.args.get('model')
    days = int(request.args.get('days', 50))
    target_date = request.args.get('date')  # Optional specific date

    if stock not in STOCKS:
        return jsonify({'error': 'Invalid stock'}), 400

    if model_name not in ['LinearRegression', 'DecisionTree', 'RandomForest']:
        return jsonify({'error': 'Invalid model'}), 400

    current_date = datetime.now()
    response_data = {
        'stock': stock,
        'model': model_name,
    }

    # If specific date requested
    if target_date:
        target_dt = datetime.strptime(target_date, '%Y-%m-%d')
        days_diff = (target_dt - current_date).days

        # For past dates, fetch actual data
        if days_diff < 0:
            # Fetch historical data to find the actual prices
            data = fetch_stock_data(stock, period='2y')
            if data.empty:
                return jsonify({'error': 'No data available'}), 404

            # Find the data for the target date
            target_date_str = target_date
            if target_date_str in data.index.strftime('%Y-%m-%d').values:
                date_data = data.loc[data.index.strftime('%Y-%m-%d') == target_date_str].iloc[0]
                response_data['target_date_data'] = {
                    'date': target_date,
                    'opening_price': float(date_data['Open']),
                    'high_price': float(date_data['High']),
                    'low_price': float(date_data['Low']),
                    'closing_price': float(date_data['Close']),
                    'is_past': True,
                    'message': 'Trading for this date has already been completed.'
                }
            else:
                return jsonify({'error': 'No data available for the selected date'}), 404

        # For future dates, generate predictions
        else:
            model_path = f'models/{stock}_{model_name}.pkl'
            if not os.path.exists(model_path):
                return jsonify({'error': 'Model not found. Please train models first.'}), 404

            # Load model
            model = joblib.load(model_path)

            # Fetch latest data
            data = fetch_stock_data(stock, period='1y')
            if data.empty:
                return jsonify({'error': 'No data available'}), 404

            X, _ = prepare_data(data)

            # Get last row for prediction
            last_row = X.iloc[-1:].copy()

            predictions = []
            dates = []

            # Predict until target date
            for i in range(days_diff + 1):
                # Predict next day
                pred = model.predict(last_row)
                if hasattr(pred, 'item'):
                    pred = pred.item()
                elif isinstance(pred, np.ndarray):
                    pred = pred[0]
                predictions.append(float(pred))
                dates.append((current_date + timedelta(days=i+1)).strftime('%Y-%m-%d'))

                # Update last_row for next prediction
                # Shift lags
                for lag in range(5, 1, -1):
                    last_row[f'Close_lag_{lag}'] = last_row[f'Close_lag_{lag-1}']
                last_row['Close_lag_1'] = pred

                # Update date features
                next_date = current_date + timedelta(days=i+1)
                last_row['Day'] = next_date.day
                last_row['Month'] = next_date.month
                last_row['Year'] = next_date.year

            # Find the prediction for target date
            target_index = dates.index(target_date) if target_date in dates else -1
            if target_index >= 0:
                # Generate OHLC predictions (simplified - in reality you'd train separate models)
                base_price = predictions[target_index]
                high_price = base_price * (1 + np.random.uniform(0.01, 0.05))  # 1-5% higher
                low_price = base_price * (1 - np.random.uniform(0.01, 0.05))   # 1-5% lower
                open_price = base_price * (1 + np.random.uniform(-0.02, 0.02)) # +/- 2%

                response_data['target_date_data'] = {
                    'date': target_date,
                    'opening_price': round(float(open_price), 2),
                    'high_price': round(float(high_price), 2),
                    'low_price': round(float(low_price), 2),
                    'closing_price': round(float(base_price), 2),
                    'is_past': False,
                    'message': 'Predicted OHLC prices for future date.'
                }

    # If no specific date, return general predictions
    else:
        model_path = f'models/{stock}_{model_name}.pkl'
        if not os.path.exists(model_path):
            return jsonify({'error': 'Model not found. Please train models first.'}), 404

        # Load model
        model = joblib.load(model_path)

        # Fetch latest data
        data = fetch_stock_data(stock, period='1y')
        if data.empty:
            return jsonify({'error': 'No data available'}), 404

        X, _ = prepare_data(data)

        # Get last row for prediction
        last_row = X.iloc[-1:].copy()

        predictions = []
        dates = []

        for i in range(days):
            # Predict next day
            pred = model.predict(last_row)
            if hasattr(pred, 'item'):
                pred = pred.item()
            elif isinstance(pred, np.ndarray):
                pred = pred[0]
            predictions.append(float(pred))
            dates.append((current_date + timedelta(days=i+1)).strftime('%Y-%m-%d'))

            # Update last_row for next prediction
            # Shift lags
            for lag in range(5, 1, -1):
                last_row[f'Close_lag_{lag}'] = last_row[f'Close_lag_{lag-1}']
            last_row['Close_lag_1'] = pred

            # Update date features
            next_date = current_date + timedelta(days=i+1)
            last_row['Day'] = next_date.day
            last_row['Month'] = next_date.month
            last_row['Year'] = next_date.year

        response_data['predictions'] = predictions
        response_data['dates'] = dates

    return jsonify(response_data)

if __name__ == '__main__':
    app.run(debug=True, port=5000)