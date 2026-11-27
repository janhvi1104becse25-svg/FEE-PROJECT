package com.skillexchange;

/** 409: the user already asked for this skill. */
public class DuplicateRequestException extends ApiException {
    public DuplicateRequestException(String message) {
        super(409, message);
    }
}
