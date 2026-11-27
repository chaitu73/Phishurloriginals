import re
from ipaddress import ip_address
from typing import Any
from urllib.parse import urlsplit, unquote

import numpy as np

FEATURE_NAMES = [
    "url_length",
    "domain_length",
    "path_length",
    "subdomain_count",
    "special_character_count",
    "has_ip",
    "has_https",
    "dot_count",
    "hyphen_count",
    "digit_count",
    "keyword_count",
]

SUSPICIOUS_KEYWORDS = {
    "login", "signin", "verify", "verification", "secure", "security",
    "account", "password", "update", "confirm", "authentication",
    "banking", "wallet", "payment", "bonus", "free", "urgent",
    "paypal", "appleid", "microsoft", "google", "netflix", "amazon", "support",
}
IPV4_PATTERN = re.compile(r"^(\d{1,3}\.){3}\d{1,3}$")
SHORTENERS = {
    "bit.ly", "tinyurl.com", "t.co", "goo.gl", "ow.ly", "is.gd",
    "buff.ly", "cutt.ly", "rebrand.ly", "shorturl.at",
}
SUSPICIOUS_TLDs = {"zip", "review", "country", "kim", "cricket", "top", "work"}


def normalize_url(url: str) -> str:
    candidate = url.strip()
    if "://" not in candidate:
        candidate = f"https://{candidate}"
    return candidate


def get_suspicious_indicators(url: str) -> list[str]:
    candidate = normalize_url(url)
    parsed = urlsplit(candidate)
    host = (parsed.hostname or "").lower()
    lower_url = candidate.lower()
    indicators: list[str] = []

    if parsed.scheme.lower() != "https":
        indicators.append("The URL does not use HTTPS.")
    if IPV4_PATTERN.fullmatch(host):
        indicators.append("The hostname is an IP address.")
    if "@" in candidate:
        indicators.append("The URL contains an @ symbol.")
    if "%" in candidate:
        indicators.append("The URL contains encoded characters.")
    if "xn--" in host or any(ord(char) > 127 for char in host):
        indicators.append("The hostname contains punycode or internationalized-domain characters.")
    if host in SHORTENERS:
        indicators.append("The domain is a known URL-shortening service.")
    if host:
        tld = host.rsplit(".", 1)[-1] if "." in host else ""
        if tld in SUSPICIOUS_TLDs:
            indicators.append("The hostname uses a commonly abused top-level domain.")
    if len(parsed.path) > 75:
        indicators.append("The URL has an unusually long path.")
    if len(parsed.query) > 100:
        indicators.append("The URL has an unusually long query string.")
    if parsed.port is not None and parsed.port not in {80, 443}:
        indicators.append("The URL uses an unusual port.")
    if sum(1 for keyword in SUSPICIOUS_KEYWORDS if keyword in lower_url) > 0:
        indicators.append("The URL contains suspicious authentication or payment keywords.")
    if host and len(host.split(".")) > 3:
        indicators.append("The hostname contains an excessive number of subdomains.")

    return indicators


def detect_evasion(url: str) -> dict[str, Any]:
    candidate = normalize_url(url)
    parsed = urlsplit(candidate)
    host = (parsed.hostname or "").lower()
    indicators: list[str] = []

    try:
        address = ip_address(host)
        is_private = address.is_private or address.is_loopback or address.is_link_local
    except ValueError:
        is_private = host in {"localhost", "localhost.localdomain"}

    if "%" in candidate:
        indicators.append("Percent-encoded characters detected.")
    if unquote(candidate).count("@") > 0:
        indicators.append("User-info or @-based URL disguising may be present.")
    if "xn--" in host:
        indicators.append("Punycode may represent a Unicode lookalike domain.")
    if parsed.port is not None and parsed.port not in {80, 443}:
        indicators.append("Non-standard URL port detected.")
    if host in SHORTENERS:
        indicators.append("Known URL-shortening redirect service detected.")

    return {
        "is_private_or_local": is_private,
        "indicators": indicators,
    }


def extract_url_features(url: str) -> dict[str, int | bool]:
    """Extract the same lexical features used by the Java URL scanner."""
    candidate = url.strip()
    if "://" not in candidate:
        candidate = f"https://{candidate}"

    parsed = urlsplit(candidate)
    host = parsed.hostname or ""
    if parsed.scheme.lower() not in {"http", "https"} or not host:
        raise ValueError("URL must have an HTTP(S) scheme and a hostname.")
    lower_url = candidate.lower()

    parsed_port = parsed.port
    punycode = "xn--" in host or any(ord(char) > 127 for char in host)
    return {
        "url_length": len(candidate),
        "domain_length": len(host),
        "path_length": len(parsed.path),
        "subdomain_count": (
            max(0, len(host.split(".")) - 2)
            if host and not IPV4_PATTERN.fullmatch(host)
            else 0
        ),
        "special_character_count": sum(
            not char.isalnum() and char not in "/:." for char in candidate
        ),
        "has_ip": bool(IPV4_PATTERN.fullmatch(host)),
        "has_https": parsed.scheme.lower() == "https",
        "dot_count": candidate.count("."),
        "hyphen_count": candidate.count("-"),
        "digit_count": sum(char.isdigit() for char in candidate),
        "keyword_count": sum(keyword in lower_url for keyword in SUSPICIOUS_KEYWORDS),
        "query_parameter_count": len([part for part in parsed.query.split("&") if part]) if parsed.query else 0,
        "excessive_path_length": len(parsed.path) > 75,
        "has_encoded_characters": "%" in candidate,
        "has_punycode_or_unicode": punycode,
        "uses_url_shortener": host in SHORTENERS,
        "uses_unusual_port": parsed_port is not None and parsed_port not in {80, 443},
        "suspicious_tld": bool(host and host.rsplit(".", 1)[-1] in SUSPICIOUS_TLDs),
    }


def extract_feature_vector(data: dict[str, Any]) -> np.ndarray:
    """Convert a feature mapping to the model's training feature order."""
    row = [
        float(data.get("url_length", 0)),
        float(data.get("domain_length", 0)),
        float(data.get("path_length", 0)),
        float(data.get("subdomain_count", 0)),
        float(data.get("special_character_count", 0)),
        1.0 if data.get("has_ip") else 0.0,
        1.0 if data.get("has_https") else 0.0,
        float(data.get("dot_count", 0)),
        float(data.get("hyphen_count", 0)),
        float(data.get("digit_count", 0)),
        float(data.get("keyword_count", 0)),
    ]
    return np.array(row, dtype=np.float64).reshape(1, -1)
