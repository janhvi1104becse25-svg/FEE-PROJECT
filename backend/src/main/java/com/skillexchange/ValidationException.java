package com.skillexchange;

/** 400: the request body is missing or has invalid fields. */
public class ValidationException extends ApiException {
    public ValidationException(String message) {
        super(400, message);
    }
}
