package com.green.mind.controller;

import com.green.mind.dto.DTO;
import com.green.mind.dto.PasswordUpdateRequest;
import com.green.mind.dto.UserRequest;
import com.green.mind.dto.UserResponse;
import com.green.mind.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class UserController {
    private final UserService service;

    @GetMapping("/user/email/{email}")
    public ResponseEntity<DTO<UserResponse>> getUserByEmail(@PathVariable String email) {
        UserResponse user = service.getUserByEmail(email);
        return ResponseEntity.ok(DTO.<UserResponse>builder()
                .success(true)
                .message("User found !")
                .data(user)
                .build());
    }

    @GetMapping("/me")
    public ResponseEntity<DTO<UserResponse>> getMyUser(@RequestHeader("X-User-Email") String email) {
        UserResponse user = service.getUserByEmail(email);
        return ResponseEntity.ok(DTO.<UserResponse>builder()
                .success(true)
                .message("User found !")
                .data(user)
                .build());
    }

    @GetMapping("/max-streak")
    public ResponseEntity<DTO<Integer>> getMaxJournalStreak(@RequestHeader("X-User-Id") Integer userId) {
        Integer maxStreak = service.getMaxJournalStreak(userId);
        return ResponseEntity.ok(DTO.<Integer>builder()
                .success(true)
                .message("Max Journal Streak fetched successfully!")
                .data(maxStreak)
                .build());
    }   

    @GetMapping("/users")
    public ResponseEntity<DTO<List<UserResponse>>> getAllUsers() {
        List<UserResponse> users = service.getAllUsers();
        return ResponseEntity.ok(DTO.<List<UserResponse>>builder()
                .success(true)
                .message("Users Fetched Successfully")
                .data(users)
                .build());
    }

    @PostMapping("/user")
    public ResponseEntity<DTO<UserResponse>> createUser(@RequestBody UserRequest user) {
        UserResponse createdUser = service.createUser(user);
        return ResponseEntity.status(201).body(DTO.<UserResponse>builder()
                .success(true)
                .message("User Created Successfully !")
                .data(createdUser)
                .build());
    }

    @PutMapping("/user")
    public ResponseEntity<DTO<UserResponse>> updateUser(@RequestBody UserRequest user,
            @RequestHeader("X-User-Email") String email) {
        UserResponse updateUser = service.updateUser(user, email);
        return ResponseEntity.status(200).body(DTO.<UserResponse>builder()
                .success(true)
                .message("User Updated Successfully !")
                .data(updateUser)
                .build());
    }

    @DeleteMapping("/me")
    private ResponseEntity<DTO<String>> deleteUserByEmail(@RequestHeader("X-User-Email") String email) {
        service.deleteUserByEmail(email);
        return ResponseEntity.ok(DTO.<String>builder()
                .success(true)
                .message("User Deleted Successfully")
                .data(null)
                .build());
    }

    @DeleteMapping("/users")
    private ResponseEntity<DTO<String>> deleteAllUsers() {
        service.deleteAllUsers();
        return ResponseEntity.ok(DTO.<String>builder()
                .success(true)
                .message("All Users Deleted Successfully")
                .data(null)
                .build());
    }

    @PostMapping("/user/update-password")
    public ResponseEntity<DTO<String>> updatePassword(
            @RequestBody PasswordUpdateRequest request) {
        service.updatePassword(request.getEmail(), request.getNewPassword());
        return ResponseEntity.ok(DTO.<String>builder()
                .success(true)
                .message("Password updated successfully")
                .data(null)
                .build());
    }
}
