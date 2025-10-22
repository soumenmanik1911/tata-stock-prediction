import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LinearRegression
from sklearn.tree import DecisionTreeRegressor
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_squared_error
import joblib
import yfinance as yf
import os

# List of Tata stocks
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

def train_and_save_models():
    """Train and save ML models for each stock."""
    models = {
        'LinearRegression': LinearRegression(),
        'DecisionTree': DecisionTreeRegressor(random_state=42),
        'RandomForest': RandomForestRegressor(n_estimators=100, random_state=42)
    }

    for stock in STOCKS:
        print(f"Fetching data for {stock}...")
        data = fetch_stock_data(stock)

        if data.empty:
            print(f"No data for {stock}")
            continue

        X, y = prepare_data(data)
        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

        for model_name, model in models.items():
            print(f"Training {model_name} for {stock}...")
            model.fit(X_train, y_train)

            # Evaluate
            y_pred = model.predict(X_test)
            mse = mean_squared_error(y_test, y_pred)
            print(f"{model_name} MSE for {stock}: {mse}")

            # Save model
            os.makedirs('models', exist_ok=True)
            joblib.dump(model, f'models/{stock}_{model_name}.pkl')

if __name__ == "__main__":
    train_and_save_models()