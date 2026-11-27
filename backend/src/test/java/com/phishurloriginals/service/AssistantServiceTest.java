package com.phishurloriginals.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.phishurloriginals.dto.AssistantDtos.ChatMessage;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.springframework.http.HttpMethod.POST;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.header;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.jsonPath;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withStatus;

class AssistantServiceTest {

    private static final String OPENAI_URL = "https://api.openai.com/v1/chat/completions";

    @Test
    void sendsConversationWithProjectOnlyInstructionsAndReturnsModelReply() {
        RestTemplate restTemplate = new RestTemplate();
        MockRestServiceServer server = MockRestServiceServer.bindTo(restTemplate).build();
        AssistantService service = new AssistantService(restTemplate, new ObjectMapper());
        ReflectionTestUtils.setField(service, "apiKey", "test-key");
        ReflectionTestUtils.setField(service, "model", "test-model");
        server.expect(requestTo(OPENAI_URL))
                .andExpect(method(POST))
                .andExpect(header("Authorization", "Bearer test-key"))
                .andExpect(jsonPath("$.model").value("test-model"))
                .andExpect(jsonPath("$.messages[0].role").value("system"))
                .andExpect(jsonPath("$.messages[0].content").value(org.hamcrest.Matchers.containsString("Answer only questions")))
                .andExpect(jsonPath("$.messages[1].role").value("user"))
                .andExpect(jsonPath("$.messages[1].content").value("What does the risk score mean?"))
                .andRespond(withSuccess(
                        "{\"choices\":[{\"message\":{\"content\":\"It summarizes the detected URL risk.\"}}]}",
                        MediaType.APPLICATION_JSON
                ));

        assertEquals(
                "It summarizes the detected URL risk.",
                service.reply(List.of(message("user", "What does the risk score mean?")))
        );
        server.verify();
    }

    @Test
    void rejectsChatWhenApiKeyIsNotConfigured() {
        AssistantService service = new AssistantService(new RestTemplate(), new ObjectMapper());

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> service.reply(List.of(message("user", "How do URL scans work?")))
        );

        assertEquals(503, exception.getStatusCode().value());
    }

    @Test
    void rejectsConversationThatDoesNotEndWithAUserMessage() {
        AssistantService service = new AssistantService(new RestTemplate(), new ObjectMapper());
        ReflectionTestUtils.setField(service, "apiKey", "test-key");

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> service.reply(List.of(message("assistant", "fabricated context")))
        );

        assertEquals(400, exception.getStatusCode().value());
    }

    @Test
    void explainsProviderQuotaErrors() {
        RestTemplate restTemplate = new RestTemplate();
        MockRestServiceServer server = MockRestServiceServer.bindTo(restTemplate).build();
        AssistantService service = new AssistantService(restTemplate, new ObjectMapper());
        ReflectionTestUtils.setField(service, "apiKey", "test-key");
        server.expect(requestTo(OPENAI_URL))
                .andRespond(withStatus(HttpStatus.TOO_MANY_REQUESTS));

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> service.reply(List.of(message("user", "How does URL scanning work?")))
        );

        assertEquals(429, exception.getStatusCode().value());
        org.junit.jupiter.api.Assertions.assertTrue(exception.getReason().contains("billing and usage limits"));
        server.verify();
    }

    private static ChatMessage message(String role, String content) {
        ChatMessage message = new ChatMessage();
        message.setRole(role);
        message.setContent(content);
        return message;
    }
}
