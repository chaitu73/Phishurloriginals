from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import os

from app.schemas import (
    PredictRequest,
    PredictResponse,
    ModelMetricsResponse,
    HealthResponse,
    URLRequest,
    ExtractedFeaturesResponse,
    EvasionResponse,
)
from app.predictor import PhishingPredictor, MODEL_VERSION
from app.preprocessing import (
    extract_url_features,
    get_suspicious_indicators,
    detect_evasion,
)

app = FastAPI(
    title="phishurloriginals - ML Microservice",
    description="Machine Learning REST API for URL Phishing Risk Prediction",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

predictor = PhishingPredictor()

@app.get("/health", response_model=HealthResponse)
def health():
    return HealthResponse(
        status="UP",
        model_loaded=predictor.is_loaded(),
        model_version=MODEL_VERSION
    )

@app.post("/predict", response_model=PredictResponse)
def predict(request: PredictRequest):
    if not predictor.is_loaded():
        # Try reloading on demand
        predictor.load_model()
        if not predictor.is_loaded():
            raise HTTPException(
                status_code=503,
                detail="ML model is unavailable or training in progress."
            )

    try:
        data = request.model_dump()
        if data.get("url"):
            candidate = data["url"].strip()
            if "://" not in candidate:
                candidate = f"https://{candidate}"
            data.update(extract_url_features(candidate))
            from urllib.parse import urlsplit
            data["domain"] = urlsplit(candidate).hostname or ""
        label, proba, feature_contrib = predictor.predict(data)
        return PredictResponse(
            prediction=label,
            probability=proba,
            model_version=MODEL_VERSION,
            feature_importance_contrib=feature_contrib
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction failed: {str(e)}")

@app.get("/metrics")
def get_metrics():
    return predictor.get_metrics()


@app.get("/model-info")
def model_info():
    return {
        "model_loaded": predictor.is_loaded(),
        "model_version": MODEL_VERSION,
        "model_metrics": predictor.get_metrics(),
    }


@app.post("/extract-features", response_model=ExtractedFeaturesResponse)
def extract_features(request: URLRequest):
    try:
        candidate = request.url.strip()
        if "://" not in candidate:
            candidate = f"https://{candidate}"
        features = extract_url_features(candidate)
        from urllib.parse import urlsplit
        hostname = urlsplit(candidate).hostname or ""
        return ExtractedFeaturesResponse(
            url=candidate,
            hostname=hostname,
            features=features,
            suspicious_indicators=get_suspicious_indicators(candidate),
        )
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))


@app.post("/detect-evasion", response_model=EvasionResponse)
def detect_url_evasion(request: URLRequest):
    try:
        result = detect_evasion(request.url)
        return EvasionResponse(
            url=request.url.strip(),
            is_private_or_local=result["is_private_or_local"],
            indicators=result["indicators"],
        )
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))
