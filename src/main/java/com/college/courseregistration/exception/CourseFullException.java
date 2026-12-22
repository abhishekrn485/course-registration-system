package com.college.courseregistration.exception;

/**
 * Thrown when a student attempts to register for a course with zero available seats.
 */
public class CourseFullException extends RuntimeException {
    public CourseFullException(String message) {
        super(message);
    }
}
