"""Build a PowerPoint presentation from the measured reports and plots."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.util import Inches, Pt

from src.data import PROJECT_ROOT

REPORTS_DIR = PROJECT_ROOT / "reports"
OUTPUT_PATH = REPORTS_DIR / "capstone_presentation.pptx"
NAVY = RGBColor(16, 35, 63)
TEAL = RGBColor(23, 107, 135)
WHITE = RGBColor(255, 255, 255)
DARK = RGBColor(38, 48, 62)
MUTED = RGBColor(95, 108, 124)
PALE = RGBColor(239, 245, 249)


def _add_text(
    slide: Any,
    text: str,
    x: float,
    y: float,
    width: float,
    height: float,
    *,
    size: int = 20,
    color: RGBColor = DARK,
    bold: bool = False,
    align: PP_ALIGN = PP_ALIGN.LEFT,
) -> Any:
    box = slide.shapes.add_textbox(
        Inches(x), Inches(y), Inches(width), Inches(height)
    )
    frame = box.text_frame
    frame.clear()
    frame.word_wrap = True
    frame.margin_left = Inches(0.04)
    frame.margin_right = Inches(0.04)
    frame.margin_top = Inches(0.02)
    frame.margin_bottom = Inches(0.02)
    paragraph = frame.paragraphs[0]
    paragraph.alignment = align
    paragraph.font.name = "Aptos"
    paragraph.font.size = Pt(size)
    paragraph.font.bold = bold
    paragraph.font.color.rgb = color
    paragraph.text = text
    return box


def _add_bullets(
    slide: Any,
    items: list[str],
    x: float,
    y: float,
    width: float,
    height: float,
    *,
    size: int = 19,
) -> None:
    box = slide.shapes.add_textbox(
        Inches(x), Inches(y), Inches(width), Inches(height)
    )
    frame = box.text_frame
    frame.clear()
    frame.word_wrap = True
    for index, item in enumerate(items):
        paragraph = frame.paragraphs[0] if index == 0 else frame.add_paragraph()
        paragraph.text = item
        paragraph.level = 0
        paragraph.font.name = "Aptos"
        paragraph.font.size = Pt(size)
        paragraph.font.color.rgb = DARK
        paragraph.space_after = Pt(11)


def _new_slide(presentation: Presentation, title: str) -> Any:
    slide = presentation.slides.add_slide(presentation.slide_layouts[6])
    slide.background.fill.solid()
    slide.background.fill.fore_color.rgb = WHITE
    _add_text(slide, title, 0.65, 0.35, 12.0, 0.55, size=28, color=NAVY, bold=True)
    line = slide.shapes.add_shape(
        1, Inches(0.65), Inches(1.02), Inches(12.0), Inches(0.035)
    )
    line.fill.solid()
    line.fill.fore_color.rgb = TEAL
    line.line.fill.background()
    _add_text(
        slide,
        "Phishing URL Detection · Capstone Project-I",
        0.65,
        7.12,
        12.0,
        0.22,
        size=9,
        color=MUTED,
    )
    return slide


def _add_table(slide: Any, rows: list[list[str]], x: float, y: float) -> None:
    table_shape = slide.shapes.add_table(
        len(rows), len(rows[0]), Inches(x), Inches(y), Inches(11.9), Inches(2.7)
    )
    table = table_shape.table
    column_widths = [2.4, 1.9, 1.9, 1.9, 1.9, 1.9]
    for column, width in enumerate(column_widths):
        table.columns[column].width = Inches(width)
    for row_index, values in enumerate(rows):
        for column_index, value in enumerate(values):
            cell = table.cell(row_index, column_index)
            cell.text = value
            cell.fill.solid()
            cell.fill.fore_color.rgb = NAVY if row_index == 0 else (
                PALE if row_index % 2 == 0 else WHITE
            )
            cell.vertical_anchor = MSO_ANCHOR.MIDDLE
            for paragraph in cell.text_frame.paragraphs:
                paragraph.alignment = PP_ALIGN.CENTER
                paragraph.font.name = "Aptos"
                paragraph.font.size = Pt(12)
                paragraph.font.bold = row_index == 0
                paragraph.font.color.rgb = WHITE if row_index == 0 else DARK


def create_presentation() -> Path:
    metrics_path = REPORTS_DIR / "model_metrics.json"
    dataset_path = REPORTS_DIR / "dataset_summary.json"
    required_plots = (
        REPORTS_DIR / "model_comparison.png",
        REPORTS_DIR / "roc_curve.png",
        REPORTS_DIR / "confusion_matrix.png",
        REPORTS_DIR / "calibration_curve.png",
    )
    for required in (metrics_path, dataset_path, *required_plots):
        if not required.is_file():
            raise FileNotFoundError(f"Required measured output is missing: {required}")

    metrics = json.loads(metrics_path.read_text(encoding="utf-8"))
    dataset = json.loads(dataset_path.read_text(encoding="utf-8"))
    comparison = metrics["test_comparison"]
    selected = metrics["selected_model_test_metrics"]

    presentation = Presentation()
    presentation.slide_width = Inches(13.333)
    presentation.slide_height = Inches(7.5)
    presentation.core_properties.title = (
        "Phishing URL and Website Detection Using Machine Learning"
    )
    presentation.core_properties.subject = "Capstone Project-I"
    presentation.core_properties.author = "phishurloriginals Capstone Team"

    title_slide = presentation.slides.add_slide(presentation.slide_layouts[6])
    title_slide.background.fill.solid()
    title_slide.background.fill.fore_color.rgb = NAVY
    _add_text(
        title_slide,
        "PHISHING URL\nDETECTION",
        0.8,
        1.15,
        11.7,
        1.65,
        size=38,
        color=WHITE,
        bold=True,
    )
    _add_text(
        title_slide,
        "Using Machine Learning · Capstone Project-I",
        0.85,
        3.05,
        11.4,
        0.55,
        size=24,
        color=RGBColor(158, 222, 226),
    )
    _add_text(
        title_slide,
        "Kalla Sudeer Kumar · Kallam Chaitanya · P Karthikeya\n"
        "Supervisor: Yellepeddi Krishna Assish, Assistant Professor",
        0.85,
        5.2,
        11.4,
        0.85,
        size=16,
        color=WHITE,
    )

    slide = _new_slide(presentation, "Problem and objective")
    _add_bullets(
        slide,
        [
            "Suspicious links can imitate trusted services and put users at risk.",
            "Estimate phishing likelihood from measurable URL-string patterns.",
            "Compare three classifiers using a held-out, hostname-grouped test set.",
            "Keep inference local: do not open, scrape, or execute submitted URLs.",
        ],
        0.9,
        1.55,
        11.5,
        3.9,
        size=21,
    )
    _add_text(
        slide,
        "The result is an educational prediction, not a safety guarantee.",
        0.9,
        5.9,
        11.4,
        0.55,
        size=18,
        color=TEAL,
        bold=True,
    )

    slide = _new_slide(presentation, "Dataset and preprocessing")
    _add_bullets(
        slide,
        [
            "Source: PhiUSIIL Phishing URL (Website), UCI Machine Learning Repository.",
            f"Downloaded rows: {dataset['raw_rows']:,}; cleaned unique URLs: {dataset['clean_rows']:,}.",
            f"Repeated URL strings removed: {dataset['duplicate_urls_removed']:,}; "
            f"conflicting labels: {dataset['conflicting_urls']}.",
            "Original labels: 0 = phishing, 1 = legitimate; class counts match UCI metadata.",
            "Only URL and label were retained; page/DNS-derived columns were excluded.",
        ],
        0.9,
        1.45,
        11.5,
        4.7,
        size=18,
    )

    slide = _new_slide(presentation, "Features and modeling")
    _add_bullets(
        slide,
        [
            "14 deterministic URL-only features: lengths, hostname/IP, HTTPS, "
            "punctuation, digits, keywords, shortener, and query structure.",
            "The same feature extractor is called in training and inference.",
            "Models: Logistic Regression, Decision Tree, Random Forest.",
            "Stratified groups by exact hostname: train / validation / test ≈ 60 / 20 / 20.",
            "Select on validation F1; calibrate the selected model with 3-fold sigmoid CV.",
        ],
        0.9,
        1.45,
        11.5,
        4.9,
        size=18,
    )

    slide = _new_slide(presentation, "Measured held-out performance")
    table_rows = [["Model", "Accuracy", "Precision", "Recall", "F1-score", "ROC-AUC"]]
    for row in comparison:
        table_rows.append(
            [
                str(row["model"]),
                f"{row['accuracy']:.2%}",
                f"{row['precision']:.2%}",
                f"{row['recall']:.2%}",
                f"{row['f1_score']:.2%}",
                f"{row['roc_auc']:.4f}",
            ]
        )
    _add_table(slide, table_rows, 0.7, 1.5)
    _add_text(
        slide,
        f"Selected: calibrated {metrics['selected_model']} · "
        f"test rows: {metrics['test_size']:,} · "
        f"F1 {selected['f1_score']:.2%} · ROC-AUC {selected['roc_auc']:.4f} · "
        f"Brier {selected['brier_score']:.4f}",
        0.85,
        4.65,
        11.8,
        0.65,
        size=18,
        color=TEAL,
        bold=True,
    )
    _add_text(
        slide,
        "Metrics characterize this dataset/split only; high scores do not establish field performance.",
        0.85,
        5.55,
        11.7,
        0.6,
        size=15,
        color=MUTED,
    )

    slide = _new_slide(presentation, "Evaluation visualizations")
    slide.shapes.add_picture(
        str(REPORTS_DIR / "model_comparison.png"),
        Inches(0.7),
        Inches(1.35),
        width=Inches(6.0),
    )
    slide.shapes.add_picture(
        str(REPORTS_DIR / "roc_curve.png"),
        Inches(6.85),
        Inches(1.35),
        width=Inches(5.7),
    )

    slide = _new_slide(presentation, "Confusion and probability calibration")
    slide.shapes.add_picture(
        str(REPORTS_DIR / "confusion_matrix.png"),
        Inches(1.0),
        Inches(1.5),
        width=Inches(5.4),
    )
    slide.shapes.add_picture(
        str(REPORTS_DIR / "calibration_curve.png"),
        Inches(6.8),
        Inches(1.5),
        width=Inches(5.5),
    )

    slide = _new_slide(presentation, "Streamlit demonstration and safety")
    _add_bullets(
        slide,
        [
            "Home: project overview and user instructions.",
            "URL Detection: validate text, predict locally, show class and URL signals.",
            "Model Performance: compare measured test metrics and view plots.",
            "About: team, supervisor, objective, and limitations.",
            "No network navigation, page scraping, JavaScript execution, or credential entry.",
        ],
        0.9,
        1.45,
        11.5,
        4.7,
        size=18,
    )
    _add_text(
        slide,
        "A Legitimate prediction is not proof of safety.",
        0.9,
        6.05,
        11.3,
        0.45,
        size=19,
        color=TEAL,
        bold=True,
    )

    slide = _new_slide(presentation, "Limitations and future work")
    _add_bullets(
        slide,
        [
            "URL lexical signals omit page content, DNS, domain age, and reputation.",
            "Exact-host grouping does not group sibling subdomains or campaigns.",
            "Dataset patterns and probability calibration can drift over time.",
            "Next: external and temporal evaluation, stronger domain grouping, drift monitoring.",
        ],
        0.9,
        1.55,
        11.5,
        4.0,
        size=20,
    )
    _add_text(
        slide,
        "Thank you",
        0.9,
        5.85,
        11.3,
        0.55,
        size=28,
        color=TEAL,
        bold=True,
    )

    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    presentation.save(OUTPUT_PATH)
    return OUTPUT_PATH


if __name__ == "__main__":
    print(f"Presentation saved to {create_presentation()}")
