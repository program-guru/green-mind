package com.green.mind.controller;

import com.green.mind.dto.DTO;
import com.green.mind.dto.PasswordUpdateRequest;
import com.green.mind.dto.UserProfileResponse;
import com.green.mind.dto.UserRequest;
import com.green.mind.dto.UserResponse;
import com.green.mind.mapper.UserMapper;
import com.green.mind.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class UserController {
    private final UserService service;
    private final UserMapper userMapper;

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
    public ResponseEntity<DTO<UserProfileResponse>> getMyUser(@RequestHeader("X-User-Email") String email) {
        UserProfileResponse user = userMapper.mapToProfile(service.getUserByEmail(email));
        return ResponseEntity.ok(DTO.<UserProfileResponse>builder()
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
    public ResponseEntity<DTO<UserProfileResponse>> updateUser(@RequestBody UserRequest user,
            @RequestHeader("X-User-Email") String email) {
        UserProfileResponse updateUser = userMapper.mapToProfile(service.updateUser(user, email));
        return ResponseEntity.status(200).body(DTO.<UserProfileResponse>builder()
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
