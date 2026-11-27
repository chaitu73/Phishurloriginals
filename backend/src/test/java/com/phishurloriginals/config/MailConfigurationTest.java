package com.phishurloriginals.config;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import org.springframework.core.env.SystemEnvironmentPropertySource;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.JavaMailSenderImpl;

import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertInstanceOf;

class MailConfigurationTest {
    private final ApplicationContextRunner contextRunner = new ApplicationContextRunner()
            .withUserConfiguration(MailConfiguration.class);

    @Test
    void smtpBooleanSettingsAreStoredAsJavaMailProperties() {
        JavaMailSenderImpl mailSender = assertInstanceOf(
                JavaMailSenderImpl.class,
                new MailConfiguration().passwordResetMailSender(
                        "smtp.gmail.com",
                        587,
                        "sender@gmail.com",
                        "app-password",
                        true,
                        true
                )
        );

        assertEquals("true", mailSender.getJavaMailProperties().getProperty("mail.smtp.auth"));
        assertEquals("true", mailSender.getJavaMailProperties().getProperty("mail.smtp.starttls.enable"));
        assertEquals("true", mailSender.getJavaMailProperties().getProperty("mail.smtp.starttls.required"));
    }

    @Test
    void bindsUppercaseEnvironmentVariablesToMailSettings() {
        contextRunner
                .withInitializer(context -> context.getEnvironment().getPropertySources().addFirst(
                        new SystemEnvironmentPropertySource("testMailEnvironment", Map.of(
                                "MAIL_HOST", "smtp.gmail.com",
                                "MAIL_PORT", "587",
                                "MAIL_USERNAME", "sender@example.com",
                                "MAIL_PASSWORD", "test-app-password",
                                "MAIL_FROM", "sender@example.com",
                                "MAIL_SMTP_AUTH", "true",
                                "MAIL_STARTTLS_ENABLE", "true"
                        ))
                ))
                .run(context -> {
                    assertThat(context).hasSingleBean(JavaMailSender.class);
                    JavaMailSenderImpl mailSender = context.getBean(JavaMailSenderImpl.class);
                    assertThat(mailSender.getHost()).isEqualTo("smtp.gmail.com");
                    assertThat(mailSender.getPort()).isEqualTo(587);
                    assertThat(mailSender.getUsername()).isEqualTo("sender@example.com");
                });
    }
}
