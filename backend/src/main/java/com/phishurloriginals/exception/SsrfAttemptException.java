package com.phishurloriginals.exception;

public class SsrfAttemptException extends RuntimeException {
    public SsrfAttemptException(String message) {
        super(message);
    }
}
