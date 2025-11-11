package com.green.mind.mapper;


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
    public User mapToModel(UserRequest user){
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
