package com.college.courseregistration.exception;

/**
 * Thrown when a requested student ID or code cannot be found.
 */
public class StudentNotFoundException extends RuntimeException {
    public StudentNotFoundException(String message) {
        super(message);
    }
}
