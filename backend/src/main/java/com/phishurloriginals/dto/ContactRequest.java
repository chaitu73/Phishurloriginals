package com.phishurloriginals.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record ContactRequest(
        @NotBlank(message = "Name is required")
        @Size(max = 100, message = "Name must be 100 characters or fewer")
        String name,

        @NotBlank(message = "Email is required")
        @Email(message = "Enter a valid email address")
        @Size(max = 254, message = "Email must be 254 characters or fewer")
        String email,

        @NotBlank(message = "Phone number is required")
        @Pattern(regexp = "^\\+?[0-9() .-]{7,20}$", message = "Enter a valid phone number")
        String phone,

        @Size(max = 150, message = "Organization must be 150 characters or fewer")
        String organization,

        @Size(max = 100, message = "Inquiry type must be 100 characters or fewer")
        String inquiryType,

        @Size(max = 200, message = "Subject must be 200 characters or fewer")
        String subject,

        @NotBlank(message = "Query is required")
        @Size(max = 2000, message = "Query must be 2000 characters or fewer")
        String query
) {
}
