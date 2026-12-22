package com.college.courseregistration.exception;

/**
 * Thrown when a student attempts to register for a course they are already enrolled in.
 */
public class DuplicateRegistrationException extends RuntimeException {
    public DuplicateRegistrationException(String message) {
        super(message);
    }
}
