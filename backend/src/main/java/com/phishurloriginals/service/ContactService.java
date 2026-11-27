package com.phishurloriginals.service;

import com.phishurloriginals.dto.ContactRequest;
import jakarta.mail.internet.AddressException;
import jakarta.mail.internet.InternetAddress;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class ContactService {
    private static final String ACKNOWLEDGEMENT = """
            Dear User,

            Thank you for contacting PhishURLOriginals!

            We sincerely appreciate your interest in our project. Your message has been successfully received, and our team will review your enquiry and get back to you as soon as possible.

            Your trust and feedback motivate us to make the internet a safer place by detecting phishing URLs and protecting users from online threats.

            Thank you for reaching out to us!

            Best Regards,
            PhishURLOriginals Team
            Detect the Fake. Protect the Real.
            """;

    private final ObjectProvider<JavaMailSender> mailSenderProvider;

    @Value("${mail.from:}")
    private String fromAddress;

    @Value("${phishurloriginals.contact.admin-email:phishurloriginals@gmail.com}")
    private String adminAddress;

    public void submit(ContactRequest request) {
        JavaMailSender mailSender = configuredMailSender();
        String name = request.name().trim();
        String email = request.email().trim();
        String phone = request.phone().trim();
        String organization = request.organization() == null ? "" : request.organization().trim();
        String inquiryType = request.inquiryType() == null ? "" : request.inquiryType().trim();
        String subject = request.subject() == null ? "" : request.subject().trim();
        String query = request.query().trim();

        SimpleMailMessage adminMessage = new SimpleMailMessage();
        adminMessage.setFrom(fromAddress);
        adminMessage.setTo(adminAddress);
        adminMessage.setReplyTo(email);
        adminMessage.setSubject("New PhishURLOriginals contact enquiry");
        adminMessage.setText("A new contact form submission was received.\n\n"
                + "Name: " + name + "\n"
                + "Email: " + email + "\n"
                + "Phone: " + phone + "\n"
                + "Organization: " + (organization.isEmpty() ? "Not provided" : organization) + "\n"
                + "Inquiry type: " + (inquiryType.isEmpty() ? "Not provided" : inquiryType) + "\n"
                + "Subject: " + (subject.isEmpty() ? "Not provided" : subject) + "\n\n"
                + "Query:\n" + query);

        SimpleMailMessage acknowledgement = new SimpleMailMessage();
        acknowledgement.setFrom(fromAddress);
        acknowledgement.setTo(email);
        acknowledgement.setSubject("Thank you for contacting PhishURLOriginals");
        acknowledgement.setText(ACKNOWLEDGEMENT);

        try {
            mailSender.send(adminMessage);
            mailSender.send(acknowledgement);
        } catch (MailException exception) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Your message could not be emailed. Please try again later.",
                    exception
            );
        }
    }

    private JavaMailSender configuredMailSender() {
        JavaMailSender mailSender = mailSenderProvider.getIfAvailable();
        if (mailSender == null || !StringUtils.hasText(fromAddress) || !StringUtils.hasText(adminAddress)) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Contact email is not configured. Configure MAIL_HOST, MAIL_FROM, and CONTACT_ADMIN_EMAIL."
            );
        }

        validateAddress(fromAddress, "Contact email sender address is invalid.");
        validateAddress(adminAddress, "Contact admin email address is invalid.");
        return mailSender;
    }

    private static void validateAddress(String address, String errorMessage) {
        try {
            new InternetAddress(address, true);
        } catch (AddressException exception) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, errorMessage, exception);
        }
    }
}
