"""Deterministic features computed from URL text only; no network access is used."""

from __future__ import annotations

import ipaddress
import re
import string
from urllib.parse import urlsplit

import pandas as pd

FEATURE_NAMES = [
    "url_length",
    "domain_length",
    "path_length",
    "subdomain_count",
    "has_ip",
    "has_https",
    "dot_count",
    "hyphen_count",
    "digit_count",
    "special_character_count",
    "keyword_count",
    "has_at_symbol",
    "has_shortener",
    "query_parameter_count",
]

SUSPICIOUS_KEYWORDS = (
    "account",
    "bank",
    "confirm",
    "login",
    "password",
    "pay",
    "secure",
    "signin",
    "update",
    "verify",
)

SHORTENER_HOSTS = frozenset(
    {
        "bit.ly",
        "buff.ly",
        "cutt.ly",
        "goo.gl",
        "is.gd",
        "ow.ly",
        "rebrand.ly",
        "shorturl.at",
        "t.co",
        "tiny.cc",
        "tinyurl.com",
    }
)


def _split_for_features(url: str):
    candidate = url.strip()
    parsed = urlsplit(candidate)
    if not parsed.scheme:
        parsed = urlsplit(f"//{candidate}")
    return parsed


def extract_features(url: str) -> dict[str, int]:
    """Extract the project's fixed feature set from a URL string."""
    if not isinstance(url, str):
        raise TypeError("URL must be a string.")

    parsed = _split_for_features(url)
    hostname = (parsed.hostname or "").rstrip(".").lower()
    host_labels = [part for part in hostname.split(".") if part]
    try:
        ipaddress.ip_address(hostname)
        has_ip = 1
    except ValueError:
        has_ip = 0

    suspicious_text = url.lower()
    return {
        "url_length": len(url),
        "domain_length": len(hostname),
        "path_length": len(parsed.path),
        # A simple label-count heuristic; it does not consult the Public Suffix List.
        "subdomain_count": max(len(host_labels) - 2, 0),
        "has_ip": has_ip,
        "has_https": int(parsed.scheme.lower() == "https"),
        "dot_count": url.count("."),
        "hyphen_count": url.count("-"),
        "digit_count": sum(character.isdigit() for character in url),
        "special_character_count": sum(
            character in string.punctuation for character in url
        ),
        "keyword_count": sum(suspicious_text.count(word) for word in SUSPICIOUS_KEYWORDS),
        "has_at_symbol": int("@" in url),
        "has_shortener": int(hostname in SHORTENER_HOSTS),
        "query_parameter_count": (
            sum(bool(part) for part in parsed.query.split("&")) if parsed.query else 0
        ),
    }


def extract_feature_frame(urls: pd.Series | list[str]) -> pd.DataFrame:
    """Return features in a stable, explicitly ordered schema."""
    return pd.DataFrame(
        [extract_features(url) for url in urls],
        columns=FEATURE_NAMES,
        dtype="int64",
    )


def normalize_input_url(value: str) -> str:
    """Validate and normalize an HTTP(S) URL without resolving or opening it."""
    if not isinstance(value, str) or not value.strip():
        raise ValueError("Enter a URL.")
    candidate = value.strip()
    if len(candidate) > 4096:
        raise ValueError("URL is too long (maximum 4096 characters).")
    if any(ord(character) < 32 or ord(character) == 127 for character in candidate):
        raise ValueError("URL must not contain control characters.")

    if "://" not in candidate:
        candidate = f"https://{candidate}"
    try:
        parsed = urlsplit(candidate)
        hostname = parsed.hostname
        _ = parsed.port
    except ValueError as error:
        raise ValueError("Enter a well-formed URL.") from error

    if parsed.scheme.lower() not in {"http", "https"} or not hostname:
        raise ValueError("URL must use HTTP or HTTPS and include a hostname.")
    if parsed.username is not None or parsed.password is not None:
        raise ValueError("URLs containing embedded credentials are not accepted.")
    if any(character.isspace() for character in hostname):
        raise ValueError("Hostname must not contain whitespace.")
    try:
        ascii_hostname = hostname.encode("idna").decode("ascii")
    except UnicodeError as error:
        raise ValueError("Hostname is not valid.") from error
    try:
        ipaddress.ip_address(ascii_hostname)
    except ValueError:
        labels = ascii_hostname.rstrip(".").split(".")
        if any(
            not label
            or len(label) > 63
            or not re.fullmatch(r"[a-zA-Z0-9-]+", label)
            or label.startswith("-")
            or label.endswith("-")
            for label in labels
        ):
            raise ValueError("Hostname is not valid.")
    return candidate
