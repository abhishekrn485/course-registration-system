package com.college.courseregistration.exception;

/**
 * Thrown when a requested course ID or code cannot be found.
 */
public class CourseNotFoundException extends RuntimeException {
    public CourseNotFoundException(String message) {
        super(message);
    }
}
