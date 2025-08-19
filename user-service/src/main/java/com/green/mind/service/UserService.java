package com.green.mind.service;

import com.green.mind.dto.UserRequest;
import com.green.mind.dto.UserResponse;

import java.util.List;

public interface UserService {
    UserResponse createUser(UserRequest user);
    UserResponse getUserByEmail(String emailId);
    UserResponse getUserById(int userId);
    List<UserResponse> getAllUsers();
    UserResponse updateUser(UserRequest user);
    void deleteUserById(int userId);
    void deleteAllUsers();
}
