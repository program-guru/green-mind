package com.green.mind.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class UserResponse {
    private String email;
    private int id;
    private String name;
    private String password;
    private String dob;
    private String mobileNumber;
    private String emergencyContact;
    private Integer maxJournalStreak;
}
