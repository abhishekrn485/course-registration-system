package com.college.courseregistration.exception;

/**
 * Thrown when a registration, cancellation, or academic record operation violates business rules.
 */
public class InvalidRegistrationException extends RuntimeException {
    public InvalidRegistrationException(String message) {
        super(message);
    }
}
