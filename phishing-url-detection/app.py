"""Streamlit interface for the offline, URL-text-only phishing classifier."""

from __future__ import annotations

import json
from typing import Any

import pandas as pd
import streamlit as st

from src.data import PROJECT_ROOT
from src.predict import load_model_artifact, predict_url

REPORTS_DIR = PROJECT_ROOT / "reports"

st.set_page_config(
    page_title="Phishing URL Detection | Capstone",
    page_icon="🛡️",
    layout="wide",
    initial_sidebar_state="auto",
)

st.markdown(
    """
    <style>
    .stApp { background: #f5f8fc; }
    [data-testid="stSidebar"] { background: #10233f; }
    [data-testid="stSidebar"] * { color: #f5f8fc; }
    .hero {
      padding: 2rem 2.2rem; border-radius: 18px; color: white;
      background: linear-gradient(120deg, #10233f, #176b87);
      margin-bottom: 1.2rem;
    }
    .hero h1 {
      color: white; margin-bottom: .4rem;
      font-size: clamp(1.7rem, 3.2vw, 2.8rem); line-height: 1.12;
    }
    .note {
      padding: 1rem 1.2rem; border-left: 4px solid #e6a23c;
      background: #fff8e9; border-radius: 8px; color: #3a3a3a;
    }
    </style>
    """,
    unsafe_allow_html=True,
)


@st.cache_resource
def get_model() -> dict[str, Any]:
    return load_model_artifact()


def _show_home() -> None:
    st.markdown(
        """
        <div class="hero">
          <h1>Phishing URL and Website Detection</h1>
          <p>Capstone Project-I · Machine-learning-assisted URL risk assessment</p>
        </div>
        """,
        unsafe_allow_html=True,
    )
    st.write(
        "This academic prototype compares URL structure with patterns learned from "
        "the public PhiUSIIL dataset. It uses URL text only: it does not open a "
        "submitted address, fetch a webpage, resolve DNS, or execute JavaScript."
    )
    first, second, third = st.columns(3)
    first.metric("Dataset", "PhiUSIIL · UCI")
    second.metric("URL-only signals", "14")
    third.metric("Compared classifiers", "3")
    st.subheader("How to try the demonstration")
    st.markdown(
        "1. Open **URL Detection** in the sidebar.\n"
        "2. Paste a URL as text and select **Analyze URL**.\n"
        "3. Review the class, calibrated phishing probability, and extracted signals."
    )
    st.markdown(
        '<div class="note"><strong>Safety note:</strong> A Legitimate result is not '
        "proof that a website is safe. Treat every result as an estimate; do not "
        "enter credentials into unknown websites.</div>",
        unsafe_allow_html=True,
    )


def _show_detection() -> None:
    st.title("URL Detection")
    st.write(
        "The URL is processed locally as text. It will not be opened or sent to the "
        "website. HTTP and HTTPS URLs are accepted; a missing scheme defaults to HTTPS."
    )
    with st.form("url_detection"):
        url_text = st.text_input(
            "URL to analyze",
            placeholder="https://example.com/path",
            max_chars=4096,
        )
        submitted = st.form_submit_button("Analyze URL", type="primary")

    if not submitted:
        return
    try:
        with st.spinner("Loading the model and analyzing the URL locally..."):
            result = predict_url(url_text, get_model())
    except ValueError as error:
        st.error(str(error))
        return
    except FileNotFoundError as error:
        st.error(str(error))
        return

    if result["prediction"] == "Phishing":
        st.error(
            "Warning: the model classified this URL as likely phishing. "
            "Do not enter credentials or sensitive information."
        )
    else:
        st.success(
            "The model classified this URL as likely legitimate. "
            "This is not a safety guarantee."
        )
    score_column, class_column = st.columns(2)
    score_column.metric(
        "Estimated phishing probability",
        f"{result['phishing_probability']:.1%}",
        help="Sigmoid-calibrated on training folds; calibration may not transfer to new data.",
    )
    class_column.metric("Model classification", result["prediction"])
    st.progress(result["phishing_probability"])

    flagged = {
        "IP address used as hostname": result["features"]["has_ip"],
        "HTTPS scheme": result["features"]["has_https"],
        "Suspicious keyword(s) found": result["features"]["keyword_count"] > 0,
        "URL shortener hostname": result["features"]["has_shortener"],
        "At sign present": result["features"]["has_at_symbol"],
    }
    st.subheader("URL signals extracted")
    signal_columns = st.columns(2)
    signal_columns[0].markdown(
        "\n".join(
            f"- {'⚠️' if value else '✓'} {name}: {'yes' if value else 'no'}"
            for name, value in flagged.items()
        )
    )
    signal_columns[1].markdown(
        "\n".join(
            [
                f"- URL length: {result['features']['url_length']} characters",
                f"- Domain length: {result['features']['domain_length']} characters",
                f"- Subdomain count (approximate): {result['features']['subdomain_count']}",
                f"- Special characters: {result['features']['special_character_count']}",
                f"- Query parameters: {result['features']['query_parameter_count']}",
            ]
        )
    )
    st.caption(
        "Predictions use deterministic URL-string features. They do not inspect page "
        "content, domain age, DNS, or live reputation. Calibration may not transfer "
        "to new domains or future data."
    )


def _show_performance() -> None:
    st.title("Model Performance")
    metrics_path = REPORTS_DIR / "model_metrics.json"
    if not metrics_path.is_file():
        st.error("Evaluation results are not available. Run `python -m src.train` first.")
        return

    report = json.loads(metrics_path.read_text(encoding="utf-8"))
    st.write(
        f"Best validation model: **{report['selected_model']}**. "
        "The displayed test results are from a host-group-isolated hold-out set."
    )
    comparison = pd.DataFrame(report["test_comparison"])
    st.dataframe(
        comparison.style.format(
            {
                "accuracy": "{:.3%}",
                "precision": "{:.3%}",
                "recall": "{:.3%}",
                "f1_score": "{:.3%}",
                "roc_auc": "{:.4f}",
                "brier_score": "{:.4f}",
            }
        ),
        use_container_width=True,
        hide_index=True,
    )
    selected_metrics = report["selected_model_test_metrics"]
    st.subheader("Selected calibrated model — test set")
    columns = st.columns(6)
    for column, metric in zip(
        columns,
        ("accuracy", "precision", "recall", "f1_score", "roc_auc", "brier_score"),
    ):
        value = selected_metrics[metric]
        formatted_value = f"{value:.4f}" if metric in {"roc_auc", "brier_score"} else f"{value:.3%}"
        column.metric(metric.replace("_", " ").title(), formatted_value)
    st.caption(
        f"Threshold: 0.5 · Calibration: {report['selected_model_calibration']['method']} "
        f"({report['selected_model_calibration']['cross_validation_folds']}-fold CV). "
        f"Test rows: {report['test_size']:,}."
    )

    for image_name, caption in (
        ("model_comparison.png", "Classifier metrics on the held-out test data"),
        ("confusion_matrix.png", "Selected calibrated model confusion matrix"),
        ("roc_curve.png", "Selected calibrated model ROC curve"),
        ("calibration_curve.png", "Selected calibrated model probability calibration"),
        ("class_distribution.png", "Cleaned dataset class distribution"),
        ("url_length_by_class.png", "URL length distribution by class"),
        ("feature_correlation.png", "URL feature and target correlations"),
    ):
        image_path = REPORTS_DIR / image_name
        if image_path.is_file():
            st.image(str(image_path), caption=caption, use_container_width=True)
        else:
            st.warning(f"Plot is missing: {image_name}")
    st.warning(
        "These results measure this dataset and split only. Similar domains or data "
        "collection patterns may make results optimistic; live performance can differ."
    )


def _show_about() -> None:
    st.title("About the Project")
    st.markdown(
        """
        **Objective:** Compare URL structure with patterns in a public labeled dataset
        to provide an educational phishing-risk estimate before a user visits a link.

        **Scope:** URL-string features only. The project does not scrape pages, execute
        site code, look up DNS, or claim to determine whether a live site is safe.

        **Algorithms:** Logistic Regression, Decision Tree, and Random Forest.
        Model selection uses validation data; final metrics use a separate
        hostname-grouped test set.
        """
    )
    st.subheader("Project team")
    st.markdown(
        "- Kalla Sudeer Kumar — 2300032106\n"
        "- Kallam Chaitanya — 2300033066\n"
        "- P Karthikeya — 2300030529\n"
        "- Shaik Fayaz — 2300030770\n\n"
        "**Supervisor:** Yellepeddi Krishna Assish, Assistant Professor"
    )
    st.subheader("Technology")
    st.write(
        "Python · Pandas · NumPy · scikit-learn · Matplotlib · Seaborn · "
        "Streamlit · Joblib · pytest"
    )
    st.markdown(
        "[Dataset: PhiUSIIL Phishing URL (Website), UCI Machine Learning Repository]"
        "(https://archive.ics.uci.edu/dataset/967/phiusiil+phishing+url+dataset)"
    )
    st.caption(
        "Predictions are for educational and research use. They are probabilistic, "
        "can be wrong, and cannot guarantee website safety."
    )


pages = {
    "Home": _show_home,
    "URL Detection": _show_detection,
    "Model Performance": _show_performance,
    "About": _show_about,
}
selected_page = st.sidebar.radio("Navigation", list(pages), label_visibility="collapsed")
st.sidebar.caption("Capstone Project-I · URL text only")
pages[selected_page]()
