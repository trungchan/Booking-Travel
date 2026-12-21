package com.vti.exception;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.Instant;

/** Định dạng lỗi chung trả về cho FE: { status, message, path, timestamp } */
@Getter
@AllArgsConstructor
public class ErrorResponse {
    private final int status;
    private final String message;
    private final String path;
    private final Instant timestamp;

    public ErrorResponse(int status, String message, String path) {
        this(status, message, path, Instant.now());
    }
}
