package com.phishurloriginals.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record ReportContactRequest(
        @NotBlank(message = "Phone number is required")
        @Pattern(regexp = "^\\+?[0-9() .-]{7,20}$", message = "Enter a valid phone number")
        String phoneNumber
) {
}
