package com.green.mind.service;

import com.green.mind.dto.UserRequest;
import com.green.mind.dto.UserResponse;

public interface UserService {
    UserResponse createUser(UserRequest user);
    UserResponse getUserByEmail(String emailId);
    UserResponse updateUser(UserRequest user, String email);
    void deleteUserByEmail(String emailId);
    void updatePassword(String email, String newPassword);
    void updateMaxJournalStreak(int userId);
    Integer getMaxJournalStreak(int userId);
}
