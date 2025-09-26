package com.green.mind.feign;


import com.green.mind.dto.DTO;
import com.green.mind.dto.PasswordUpdateRequest;
import com.green.mind.dto.UserRequest;
import com.green.mind.dto.UserResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@FeignClient(name = "USER-SERVICE", url = "${user.service.url:}")
public interface UserServiceCommunication {
    @GetMapping("/api/user/email/{email}")
    public DTO<UserResponse> getUserByEmail(@PathVariable("email") String email);

    @PostMapping("/api/user")
    public DTO<UserResponse> createUser(@RequestBody UserRequest userRequest);

    @PostMapping("/api/user/update-password")
    public DTO<String> updatePassword(@RequestBody PasswordUpdateRequest request);
}
