# 🏠 House Price Prediction – Full‑Stack ML Application

A full‑stack **Machine Learning powered House Price Prediction system** built with **FastAPI**, **Scikit‑Learn**, and a modern **Next.js (React + Tailwind)** frontend.

This project allows users to input property details (size, bedrooms, city, amenities, etc.) and get a real‑time estimated house price using a trained ML model.

---

## 🚀 Features

### 🔮 Machine Learning

* Trained on **multiple datasets** (merged & cleaned)
* Handles **missing columns gracefully**
* Supports numerical + categorical + binary amenity features
* Model persistence using `pickle`

### 🧠 Backend (FastAPI)

* REST API for predictions
* Pydantic schema validation
* Automatic Swagger documentation
* CORS enabled for frontend integration

### 🎨 Frontend (Next.js)

* Modern UI with Tailwind CSS
* Dynamic form with collapsible amenity sections
* Real‑time validation
* Axios‑based API integration
* INR currency formatting

---

## 🏗️ Tech Stack

### Backend

* Python 3.10+
* FastAPI
* Scikit‑Learn
* Pandas
* NumPy
* Uvicorn

### Frontend

* Next.js (App Router)
* React
* Tailwind CSS
* Axios

---

## 📂 Project Structure

```text
HousePricePrediction/
│
├── Backend/
│   ├── app/
│   │   ├── main.py            # FastAPI entry point
│   │   ├── predict.py         # Prediction logic
│   │   ├── model_loader.py    # Loads trained ML model
│   │   ├── schemas.py         # Request & response schemas
│   │   └── __init__.py
│   │
│   ├── model/
│   │   ├── train.py           # Model training script
│   │   └── house_model.pkl    # Saved ML model
│   │
│   └── requirements.txt
│
├── Frontend/
│   ├── app/
│   │   └── page.jsx           # Prediction UI
│   ├── styles/
│   └── package.json
│
└── README.md
```

---

## 📊 Dataset

The model is trained on **multiple house price datasets**, merged into a single dataframe.

### Typical Columns

* `square_feet`
* `num_bedrooms`
* `city`
* `location`
* Binary amenities (0/1):

  * gymnasium
  * swimming_pool
  * lift_available
  * power_backup
  * car_parking
  * security_24x7
  * etc.
* Target column: `price`

Missing columns are auto‑filled with defaults during training.

---

## 🧠 Model Training

### 1️⃣ Install dependencies

```bash
pip install -r requirements.txt
```

### 2️⃣ Train the model

```bash
cd Backend/model
python train.py
```

This will:

* Load all datasets
* Align feature columns
* Train the regression model
* Save `house_model.pkl`

---

## 🔌 Backend Setup

### Start the API server

```bash
cd Backend
uvicorn app.main:app --reload
```

### API will run at

```
http://127.0.0.1:8000
```

### Swagger Docs

```
http://127.0.0.1:8000/docs
```

---

## 📡 API Usage

### POST `/predict`

#### Request Body

```json
{
  "square_feet": 1800,
  "num_bedrooms": 3,
  "city": "Bangalore",
  "location": "JP Nagar",
  "gymnasium": 1,
  "swimming_pool": 1,
  "lift_available": 1,
  "power_backup": 1
}
```

#### Response

```json
{
  "predicted_price": 8500000.0
}
```

---

## 🌐 Frontend Setup

### Install dependencies

```bash
cd Frontend
npm install
```

### Run frontend

```bash
npm run dev
```

Frontend runs at:

```
http://localhost:3000
```

---

## 🔗 Axios Integration Example

```js
import axios from "axios";

const response = await axios.post(
  "http://127.0.0.1:8000/predict",
  payload,
  {
    headers: {
      "Content-Type": "application/json"
    }
  }
);

console.log(response.data.predicted_price);
```

---

## 🔐 CORS Configuration

CORS is enabled in FastAPI using:

```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)
```

---

## ⚠️ Common Issues

### ❌ 405 OPTIONS error

**Cause:** CORS not enabled
**Fix:** Add `CORSMiddleware` and restart server

### ❌ Negative predictions

**Cause:** Unscaled features or unseen data
**Fix:** Normalize inputs or retrain with more data

### ❌ Pickle loading error

**Cause:** Python / sklearn version mismatch
**Fix:** Retrain model using same environment

---

## 📈 Future Improvements

* Feature scaling & pipelines
* XGBoost / RandomForest models
* City‑wise price normalization
* Auth + saved predictions
* Docker deployment
* Cloud hosting (AWS / GCP / Render)

---

## 👨‍💻 Author

**Noble Paul**
B.Tech CSE | Full‑Stack & ML Developer

---

## ⭐️ Support

If you like this project:

* ⭐ Star the repo
* 🍴 Fork it
* 🧠 Improve the model

Happy coding 🚀
"# HousePridiction-Frontend" 
"# HouseFrontend" 
