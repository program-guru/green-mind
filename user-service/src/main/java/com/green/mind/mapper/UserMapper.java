package com.green.mind.mapper;


import com.green.mind.dto.UserProfileResponse;
import com.green.mind.dto.UserRequest;
import com.green.mind.dto.UserResponse;
import com.green.mind.entity.User;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@RequiredArgsConstructor
@Component
public class UserMapper {
    public UserResponse mapToDTO(User user){
        return UserResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .name(user.getName())
                .password(user.getPassword())
                .dob(String.valueOf(user.getDob()))
                .mobileNumber(user.getMobileNumber())
                .emergencyContact(user.getEmergencyContact())
                .maxJournalStreak(user.getMaxJournalStreak())
                .build();
    }
    public UserProfileResponse mapToProfile(UserResponse user){
        return UserProfileResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .name(user.getName())
                .dob(user.getDob())
                .mobileNumber(user.getMobileNumber())
                .emergencyContact(user.getEmergencyContact())
                .maxJournalStreak(user.getMaxJournalStreak())
                .build();
    }
    // The request id is ignored on purpose: saving a new user with a client-supplied id
    // would overwrite the existing user that has it.
    public User mapToModel(UserRequest user){
        return User.builder()
                .email(user.getEmail())
                .name(user.getName())
                .password(user.getPassword())
                .dob(java.sql.Date.valueOf(user.getDob()))
                .mobileNumber(user.getMobileNumber())
                .emergencyContact(user.getEmergencyContact())
                .build();
    }
    public User mapToModel(UserResponse user){
        return User.builder()
                .id(user.getId())
                .email(user.getEmail())
                .name(user.getName())
                .password(user.getPassword())
                .dob(java.sql.Date.valueOf(user.getDob()))
                .mobileNumber(user.getMobileNumber())
                .emergencyContact(user.getEmergencyContact())
                .build();
    }
}
