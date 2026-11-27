package com.phishurloriginals.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

public class AssistantDtos {

    @Getter
    @Setter
    @NoArgsConstructor
    public static class ChatRequest {
        @NotEmpty(message = "At least one chat message is required")
        @Size(max = 16, message = "A maximum of 16 chat messages is allowed")
        private List<@Valid ChatMessage> messages;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    public static class ChatMessage {
        @NotBlank
        @Pattern(regexp = "user|assistant", message = "Role must be user or assistant")
        private String role;

        @NotBlank
        @Size(max = 4000, message = "Message must be 4000 characters or fewer")
        private String content;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    public static class ChatResponse {
        private String reply;

        public ChatResponse(String reply) {
            this.reply = reply;
        }
    }
}
