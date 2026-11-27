package com.phishurloriginals.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.JavaMailSenderImpl;

import java.util.Properties;

@Configuration
public class MailConfiguration {

    @Bean
    @ConditionalOnProperty(prefix = "mail", name = "host")
    public JavaMailSender passwordResetMailSender(
            @Value("${mail.host}") String host,
            @Value("${mail.port:587}") int port,
            @Value("${mail.username:}") String username,
            @Value("${mail.password:}") String password,
            @Value("${mail.smtp.auth:true}") boolean smtpAuth,
            @Value("${mail.starttls.enable:true}") boolean startTlsEnabled) {
        JavaMailSenderImpl mailSender = new JavaMailSenderImpl();
        mailSender.setHost(host);
        mailSender.setPort(port);
        mailSender.setUsername(username);
        mailSender.setPassword(password);
        mailSender.setDefaultEncoding("UTF-8");

        Properties mailProperties = mailSender.getJavaMailProperties();
        mailProperties.put("mail.smtp.auth", Boolean.toString(smtpAuth));
        mailProperties.put("mail.smtp.starttls.enable", Boolean.toString(startTlsEnabled));
        mailProperties.put("mail.smtp.starttls.required", Boolean.toString(startTlsEnabled));
        mailProperties.put("mail.smtp.connectiontimeout", "5000");
        mailProperties.put("mail.smtp.timeout", "5000");
        mailProperties.put("mail.smtp.writetimeout", "5000");
        return mailSender;
    }
}
