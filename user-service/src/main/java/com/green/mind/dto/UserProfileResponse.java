package com.green.mind.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * User details that are safe to return to the browser. Unlike {@link UserResponse},
 * which auth-service needs for login, it never carries the password hash.
 */
@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class UserProfileResponse {
    private String email;
    private int id;
    private String name;
    private String dob;
    private String mobileNumber;
    private String emergencyContact;
    private Integer maxJournalStreak;
}
