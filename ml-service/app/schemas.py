from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any

class PredictRequest(BaseModel):
    url: Optional[str] = Field(default=None, description="Raw URL for URL-only prediction")
    domain: Optional[str] = Field(default="", description="Hostname without protocol or path")
    url_length: int = Field(default=0, description="Length of full URL")
    domain_length: int = Field(default=0, description="Length of domain name")
    path_length: int = Field(default=0, description="Length of URL path")
    subdomain_count: int = Field(default=0, description="Number of subdomains")
    special_character_count: int = Field(default=0, description="Count of special characters like ?, =, &, -, _")
    has_ip: bool = Field(default=False, description="True if host is IP address")
    has_https: bool = Field(default=False, description="True if URL uses HTTPS")
    dot_count: Optional[int] = Field(default=0, description="Count of dots in URL")
    hyphen_count: Optional[int] = Field(default=0, description="Count of hyphens in URL")
    digit_count: Optional[int] = Field(default=0, description="Count of numeric digits in URL")
    keyword_count: Optional[int] = Field(default=0, description="Count of suspicious phishing keywords")

class PredictResponse(BaseModel):
    prediction: str = Field(..., description="PHISHING, SUSPICIOUS, or SAFE")
    probability: float = Field(..., description="Phishing probability (0.0 - 1.0)")
    model_version: str = Field(..., description="Model identifier version string")
    feature_importance_contrib: Optional[Dict[str, float]] = None

class ModelMetricsResponse(BaseModel):
    model_version: str
    algorithm: str
    accuracy: float
    precision: float
    recall: float
    f1_score: float
    roc_auc: float
    confusion_matrix: List[List[int]]
    dataset_size: int
    features_used: List[str]
    model_comparison: Optional[Dict[str, Dict[str, float]]] = None

class HealthResponse(BaseModel):
    status: str
    model_loaded: bool
    model_version: str

class URLRequest(BaseModel):
    url: str = Field(..., min_length=1, max_length=2048)

class ExtractedFeaturesResponse(BaseModel):
    url: str
    hostname: str
    features: Dict[str, Any]
    suspicious_indicators: List[str]

class EvasionResponse(BaseModel):
    url: str
    is_private_or_local: bool
    indicators: List[str]
