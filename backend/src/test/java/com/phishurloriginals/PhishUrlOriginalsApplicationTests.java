package com.phishurloriginals;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.test.web.servlet.MockMvc;
import org.mockito.ArgumentCaptor;

import java.util.List;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@SpringBootTest(properties = "mail.from=no-reply@phishurloriginals.com")
@AutoConfigureMockMvc
class PhishUrlOriginalsApplicationTests {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private JavaMailSender mailSender;

    @Test
    void contextLoads() {
    }

    @Test
    void anonymousUsersCannotCreateScans() throws Exception {
        mockMvc.perform(post("/api/scans")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"url\":\"https://example.com\"}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void anonymousUsersCannotCompareUrls() throws Exception {
        mockMvc.perform(post("/api/scans/compare")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"urlA\":\"https://example.com\",\"urlB\":\"https://example.org\"}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void anonymousUsersCannotUseTheAssistant() throws Exception {
        mockMvc.perform(post("/api/assistant/chat")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"messages\":[{\"role\":\"user\",\"content\":\"How does this project scan URLs?\"}]}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void anonymousUsersCannotReadScanResultsOrReports() throws Exception {
        mockMvc.perform(get("/api/scans/1"))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/reports/1"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void anonymousVisitorsCanSubmitContactAndReceiveBothEmails() throws Exception {
        mockMvc.perform(post("/api/contact")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Alex User",
                                  "email": "alex@example.com",
                                  "phone": "+1 555 123 4567",
                                  "query": "I have a question about the project."
                                }
                                """))
                .andExpect(status().isAccepted());

        ArgumentCaptor<SimpleMailMessage> messageCaptor = ArgumentCaptor.forClass(SimpleMailMessage.class);
        verify(mailSender, times(2)).send(messageCaptor.capture());
        List<SimpleMailMessage> messages = messageCaptor.getAllValues();

        assertArrayEquals(new String[]{"phishurloriginals@gmail.com"}, messages.get(0).getTo());
        assertEquals("alex@example.com", messages.get(0).getReplyTo());
        assertTrue(messages.get(0).getText().contains("Name: Alex User"));
        assertTrue(messages.get(0).getText().contains("Phone: +1 555 123 4567"));
        assertTrue(messages.get(0).getText().contains("I have a question about the project."));

        assertArrayEquals(new String[]{"alex@example.com"}, messages.get(1).getTo());
        assertTrue(messages.get(1).getText().contains("Dear User,"));
        assertTrue(messages.get(1).getText().contains("Detect the Fake. Protect the Real."));
    }

    @Test
    void contactFormRejectsInvalidInputWithoutSendingEmail() throws Exception {
        mockMvc.perform(post("/api/contact")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Alex User",
                                  "email": "not-an-email",
                                  "phone": "+1 555 123 4567",
                                  "query": "I have a question."
                                }
                                """))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(mailSender);
    }
}
