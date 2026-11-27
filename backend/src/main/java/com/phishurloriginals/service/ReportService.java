package com.phishurloriginals.service;

import com.lowagie.text.*;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfPageEventHelper;
import com.lowagie.text.pdf.PdfWriter;
import com.lowagie.text.pdf.ColumnText;
import com.phishurloriginals.dto.ScanDtos.ScanResponse;
import com.phishurloriginals.dto.ScanDtos.ThreatIndicatorDto;
import com.phishurloriginals.entity.User;
import com.phishurloriginals.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.awt.Color;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ReportService {

    private static final Color INK = new Color(23, 28, 28);
    private static final Color TEAL = new Color(43, 111, 108);
    private static final Color PALE = new Color(239, 243, 230);
    private static final Color LINE = new Color(215, 222, 207);
    private static final Color MUTED = new Color(91, 103, 99);

    private final ScanService scanService;
    private final UserRepository userRepository;

    public ByteArrayInputStream generatePdfReport(
            Long scanId,
            String currentUserEmail,
            boolean isAdmin,
            String phoneNumber
    ) {
        ScanResponse scan = scanService.getScanById(scanId, currentUserEmail, isAdmin);
        User user = userRepository.findByEmailIgnoreCase(currentUserEmail)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED, "Account details could not be loaded."
                ));

        ByteArrayOutputStream out = new ByteArrayOutputStream();
        Document document = new Document(PageSize.A4, 38, 38, 40, 42);
        try {
            PdfWriter writer = PdfWriter.getInstance(document, out);
            writer.setPageEvent(new ReportFooter());
            document.open();

            addBrandHeader(document, "PERSONAL SECURITY REPORT");
            addSectionTitle(document, "Prepared for");
            PdfPTable contact = new PdfPTable(3);
            contact.setWidthPercentage(100);
            contact.setWidths(new float[]{1.1f, 1.5f, 1.1f});
            addDetailCell(contact, "NAME", safe(user.getName()));
            addDetailCell(contact, "EMAIL", safe(user.getEmail()));
            addDetailCell(contact, "PHONE", safe(phoneNumber));
            document.add(contact);

            addSectionTitle(document, "Security assessment");
            PdfPTable assessment = new PdfPTable(3);
            assessment.setWidthPercentage(100);
            assessment.setWidths(new float[]{1.25f, 1f, 1.3f});
            String classification = safe(scan.getClassification());
            Color statusColor = "PHISHING".equalsIgnoreCase(classification)
                    ? new Color(174, 45, 59)
                    : "SUSPICIOUS".equalsIgnoreCase(classification)
                    ? new Color(163, 103, 29)
                    : TEAL;
            addMetricCell(assessment, "CLASSIFICATION", classification, statusColor);
            addMetricCell(assessment, "RISK SCORE", safe(scan.getRiskScore()) + " / 100", INK);
            addMetricCell(assessment, "SCAN DATE", safe(scan.getCreatedAt()), INK);
            document.add(assessment);

            addSectionTitle(document, "Target details");
            PdfPTable target = new PdfPTable(1);
            target.setWidthPercentage(100);
            addDetailCell(target, "DOMAIN", safe(scan.getDomain()));
            addDetailCell(target, "ANALYZED URL", safe(scan.getUrl()));
            addDetailCell(target, "MODEL", safe(scan.getModelVersion()));
            document.add(target);

            addSectionTitle(document, "Executive summary");
            addCallout(document, safe(scan.getSummaryText()), PALE, INK);
            Paragraph recommendation = new Paragraph();
            recommendation.setSpacingBefore(7);
            recommendation.setSpacingAfter(0);
            recommendation.add(new Chunk("RECOMMENDATION  ", font(8, Font.BOLD, TEAL)));
            recommendation.add(new Chunk(safe(scan.getRecommendation()), font(9, Font.NORMAL, INK)));
            document.add(recommendation);

            document.newPage();
            addBrandHeader(document, "DETAILED FINDINGS");
            addSectionTitle(document, "Security signals");
            PdfPTable signals = new PdfPTable(new float[]{1.15f, 0.72f, 2.5f});
            signals.setWidthPercentage(100);
            signals.setHeaderRows(1);
            addHeaderCell(signals, "SIGNAL");
            addHeaderCell(signals, "SEVERITY");
            addHeaderCell(signals, "EVIDENCE");
            addSignals(signals, scan.getCriticalSignals(), "CRITICAL");
            addSignals(signals, scan.getWarningSignals(), "WARNING");
            addSignals(signals, scan.getPositiveSignals(), "POSITIVE");
            if (signals.getRows().size() == 1) {
                PdfPCell empty = new PdfPCell(new Phrase("No notable signals were recorded.", font(8, Font.NORMAL, MUTED)));
                empty.setColspan(3);
                empty.setPadding(8);
                empty.setBorderColor(LINE);
                signals.addCell(empty);
            }
            document.add(signals);

            addSectionTitle(document, "Technical details");
            PdfPTable technical = new PdfPTable(2);
            technical.setWidthPercentage(100);
            technical.setWidths(new float[]{1.2f, 2.8f});
            addKeyValue(technical, "ML prediction", safe(scan.getModelPrediction()));
            addKeyValue(technical, "ML probability", scan.getConfidence() == null
                    ? "Unavailable"
                    : String.format("%.1f%%", scan.getConfidence() * 100));
            if (scan.getUrlFeatures() != null) {
                var features = scan.getUrlFeatures();
                addKeyValue(technical, "URL profile",
                        "Length " + safe(features.getUrlLength())
                                + " · domain " + safe(features.getDomainLength())
                                + " · path " + safe(features.getPathLength()));
                addKeyValue(technical, "Structure",
                        "Subdomains " + safe(features.getSubdomainCount())
                                + " · dots " + safe(features.getDotCount())
                                + " · hyphens " + safe(features.getHyphenCount())
                                + " · digits " + safe(features.getDigitCount()));
                addKeyValue(technical, "Transport",
                        Boolean.TRUE.equals(features.getHasHttps()) ? "HTTPS" : "HTTP");
            }
            if (scan.getConnectionSecurity() != null) {
                addKeyValue(technical, "Certificate",
                        safe(scan.getConnectionSecurity().getStatus()));
                addKeyValue(technical, "TLS version",
                        safe(scan.getConnectionSecurity().getTlsVersion()));
            }
            if (scan.getDomainIntelligence() != null) {
                addKeyValue(technical, "DNS resolution",
                        safe(scan.getDomainIntelligence().getDnsResolution()));
                addKeyValue(technical, "Domain reputation",
                        safe(scan.getDomainIntelligence().getDomainReputation()));
            }
            if (scan.getWebsiteAnalysis() != null) {
                addKeyValue(technical, "Page analysis",
                        safe(scan.getWebsiteAnalysis().getStatusText()));
            }
            document.add(technical);

            Paragraph disclaimer = new Paragraph(
                    "This automated assessment is informational and is not a guarantee of safety. "
                            + "Verify unexpected links independently before sharing credentials or personal information.",
                    font(7, Font.ITALIC, MUTED)
            );
            disclaimer.setSpacingBefore(9);
            document.add(disclaimer);
            document.close();
        } catch (Exception exception) {
            if (document.isOpen()) {
                document.close();
            }
            throw new IllegalStateException("Unable to generate the security report PDF.", exception);
        }

        return new ByteArrayInputStream(out.toByteArray());
    }

    private void addBrandHeader(Document document, String eyebrow) throws DocumentException {
        PdfPTable banner = new PdfPTable(1);
        banner.setWidthPercentage(100);
        PdfPCell cell = new PdfPCell();
        cell.setBackgroundColor(INK);
        cell.setBorder(Rectangle.NO_BORDER);
        cell.setPadding(14);
        cell.addElement(new Paragraph("PhishURLOriginals", font(19, Font.BOLD, Color.WHITE)));
        Paragraph subtitle = new Paragraph(eyebrow, font(8, Font.BOLD, new Color(172, 213, 192)));
        subtitle.setSpacingBefore(3);
        cell.addElement(subtitle);
        banner.addCell(cell);
        banner.setSpacingAfter(12);
        document.add(banner);
    }

    private void addSectionTitle(Document document, String title) throws DocumentException {
        Paragraph section = new Paragraph(title, font(11, Font.BOLD, INK));
        section.setSpacingBefore(9);
        section.setSpacingAfter(5);
        document.add(section);
    }

    private void addDetailCell(PdfPTable table, String label, String value) {
        PdfPCell cell = new PdfPCell();
        cell.setBackgroundColor(PALE);
        cell.setBorderColor(LINE);
        cell.setPadding(7);
        cell.addElement(new Paragraph(label, font(7, Font.BOLD, MUTED)));
        cell.addElement(new Paragraph(value, font(8, Font.NORMAL, INK)));
        table.addCell(cell);
    }

    private void addMetricCell(PdfPTable table, String label, String value, Color valueColor) {
        PdfPCell cell = new PdfPCell();
        cell.setBackgroundColor(PALE);
        cell.setBorderColor(LINE);
        cell.setPadding(8);
        cell.addElement(new Paragraph(label, font(7, Font.BOLD, MUTED)));
        cell.addElement(new Paragraph(value, font(10, Font.BOLD, valueColor)));
        table.addCell(cell);
    }

    private void addCallout(Document document, String text, Color background, Color color) throws DocumentException {
        PdfPTable table = new PdfPTable(1);
        table.setWidthPercentage(100);
        PdfPCell cell = new PdfPCell(new Phrase(text, font(9, Font.NORMAL, color)));
        cell.setBackgroundColor(background);
        cell.setBorderColor(LINE);
        cell.setPadding(9);
        table.addCell(cell);
        document.add(table);
    }

    private void addHeaderCell(PdfPTable table, String text) {
        PdfPCell cell = new PdfPCell(new Phrase(text, font(7, Font.BOLD, Color.WHITE)));
        cell.setBackgroundColor(INK);
        cell.setBorderColor(INK);
        cell.setPadding(6);
        table.addCell(cell);
    }

    private void addSignals(PdfPTable table, List<ThreatIndicatorDto> indicators, String severity) {
        if (indicators == null) {
            return;
        }
        for (ThreatIndicatorDto indicator : indicators) {
            addBodyCell(table, safe(indicator.getIndicator()), true);
            addBodyCell(table, severity, true);
            addBodyCell(table, safe(indicator.getDescription()), false);
        }
    }

    private void addKeyValue(PdfPTable table, String key, String value) {
        addBodyCell(table, key, true);
        addBodyCell(table, value, false);
    }

    private void addBodyCell(PdfPTable table, String text, boolean bold) {
        PdfPCell cell = new PdfPCell(new Phrase(text, font(7.5f, bold ? Font.BOLD : Font.NORMAL, INK)));
        cell.setPadding(5);
        cell.setBorderColor(LINE);
        cell.setBackgroundColor(table.getRows().size() % 2 == 0 ? PALE : Color.WHITE);
        table.addCell(cell);
    }

    private Font font(float size, int style, Color color) {
        return FontFactory.getFont(FontFactory.HELVETICA, size, style, color);
    }

    private String safe(Object value) {
        return value == null || value.toString().isBlank() ? "Not provided" : value.toString();
    }

    private static final class ReportFooter extends PdfPageEventHelper {
        @Override
        public void onEndPage(PdfWriter writer, Document document) {
            var canvas = writer.getDirectContent();
            canvas.saveState();
            canvas.setColorStroke(LINE);
            canvas.moveTo(document.left(), document.bottom() - 12);
            canvas.lineTo(document.right(), document.bottom() - 12);
            canvas.stroke();
            ColumnText.showTextAligned(
                    canvas,
                    Element.ALIGN_LEFT,
                    new Phrase("PhishURLOriginals · Automated URL security report", fontStatic(7, MUTED)),
                    document.left(),
                    document.bottom() - 25,
                    0
            );
            ColumnText.showTextAligned(
                    canvas,
                    Element.ALIGN_RIGHT,
                    new Phrase("Page " + writer.getPageNumber(), fontStatic(7, MUTED)),
                    document.right(),
                    document.bottom() - 25,
                    0
            );
            canvas.restoreState();
        }

        private static Font fontStatic(float size, Color color) {
            return FontFactory.getFont(FontFactory.HELVETICA, size, Font.NORMAL, color);
        }
    }
}
