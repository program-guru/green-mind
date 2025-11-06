package com.green.mind.controller;

import com.green.mind.dto.*;
import com.green.mind.entity.UserDetailsImpl;
import com.green.mind.exception.CredentialsNotValidException;
import com.green.mind.exception.UserAlreadyExistsException;
import com.green.mind.feign.UserServiceCommunication;
import com.green.mind.service.JwtService;
import feign.FeignException;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import java.security.NoSuchAlgorithmException;
import java.security.spec.InvalidKeySpecException;
import java.util.Objects;

@RequiredArgsConstructor
@RestController
@RequestMapping("/api")
public class AuthController {
        private final AuthenticationManager authenticationManager;
        private final UserServiceCommunication communicator;
        private final JwtService jwtService;

        @PostMapping("/update-password")
        public ResponseEntity<DTO<String>> updatePassword(@RequestBody PasswordUpdateRequest request,
                        @RequestHeader("X-User-Email") String email) throws CredentialsNotValidException {
                try {
                        Authentication authentication = authenticationManager.authenticate(
                                        new UsernamePasswordAuthenticationToken(email,
                                                        request.getOldPassword()));
                        if (!authentication.isAuthenticated()) {
                                throw new CredentialsNotValidException("Old password is incorrect");
                        }
                        request.setNewPassword(new BCryptPasswordEncoder().encode(request.getNewPassword()));
                        request.setEmail(email);
                        DTO<String> response = communicator.updatePassword(request);
                        if (response != null && response.isSuccess()) {
                                return ResponseEntity.ok(
                                                DTO.<String>builder()
                                                                .success(true)
                                                                .message("Password updated successfully")
                                                                .data(null)
                                                                .build());
                        } else {
                                return ResponseEntity.badRequest().body(
                                                DTO.<String>builder()
                                                                .success(false)
                                                                .message("Failed to update password")
                                                                .data(null)
                                                                .build());
                        }
                } catch (FeignException.NotFound ex) {
                        throw new CredentialsNotValidException("Old password is incorrect");
                } catch (FeignException ex) {
                        throw new RuntimeException("Error communicating with User Service", ex);
                }
        }

        @PostMapping("/login")
        public ResponseEntity<DTO<AuthResponse>> authenticateAndGetToken(@RequestBody AuthRequest authRequest)
                        throws Exception {
                Authentication authentication = authenticationManager.authenticate(
                                new UsernamePasswordAuthenticationToken(authRequest.getEmail(),
                                                authRequest.getPassword()));

                if (authentication.isAuthenticated()) {
                        String email = authentication.getName();
                        String name = ((UserDetailsImpl) authentication.getPrincipal()).getName();
                        int id = ((UserDetailsImpl) authentication.getPrincipal()).getId();

                        final String token = jwtService.generateToken(email, id);

                        // ✅ Create secure cookie
                        ResponseCookie cookie = ResponseCookie.from("jwt", Objects.requireNonNull(token))
                                        .httpOnly(true) // not accessible to JS
                                        .secure(true) // only sent over HTTPS
                                        .path("/") // send for all requests
                                        .sameSite("Strict") // or "Lax" depending on your frontend
                                        .maxAge(60 * 60 * 24) // 1 day
                                        .build();

                        return ResponseEntity.ok()
                                        .header("Set-Cookie", cookie.toString())
                                        .body(DTO.<AuthResponse>builder()
                                                        .success(true)
                                                        .message("Logged In Successfully")
                                                        .data(AuthResponse.builder()
                                                                        .email(email)
                                                                        .name(name)
                                                                        .id(id)
                                                                        .build())
                                                        .build());
                } else {
                        throw new CredentialsNotValidException("Invalid user request!");
                }
        }

        @PostMapping("/register")
        public ResponseEntity<DTO<AuthResponse>> registerAndGetToken(@RequestBody UserRequest userRequest)
                        throws NoSuchAlgorithmException, InvalidKeySpecException {
                userRequest.setPassword(new BCryptPasswordEncoder().encode(userRequest.getPassword()));
                try {
                        DTO<UserResponse> userResponse = communicator.createUser(userRequest);
                        if (userResponse != null && userResponse.isSuccess()) {
                                final String token = jwtService.generateToken(userResponse.getData().getEmail(),
                                                userResponse.getData().getId());

                                ResponseCookie cookie = ResponseCookie.from("jwt", Objects.requireNonNull(token))
                                                .httpOnly(true)
                                                .secure(true)
                                                .path("/")
                                                .sameSite("Strict")
                                                .maxAge(24 * 60 * 60)
                                                .build();

                                return ResponseEntity.ok()
                                                .header("Set-Cookie", cookie.toString())
                                                .body(DTO.<AuthResponse>builder()
                                                                .success(true)
                                                                .message("Registered Successfully")
                                                                .data(AuthResponse.builder()
                                                                                .email(userResponse.getData()
                                                                                                .getEmail())
                                                                                .name(userResponse.getData().getName())
                                                                                .id(userResponse.getData().getId())
                                                                                .build())
                                                                .build());
                        } else {
                                return ResponseEntity.badRequest().body(
                                                DTO.<AuthResponse>builder()
                                                                .success(false)
                                                                .message("Failed to register user")
                                                                .build());
                        }
                } catch (FeignException.Conflict ex) {
                        throw new UserAlreadyExistsException("User with this email already exists");
                } catch (FeignException ex) {
                        throw new RuntimeException("Error communicating with User Service", ex);
                }
        }

        @PostMapping("/logout")
        public ResponseEntity<?> logout(HttpServletResponse response) {
                ResponseCookie cookie = ResponseCookie.from("jwt", "")
                                .httpOnly(true)
                                .secure(true)
                                .path("/")
                                .maxAge(0)
                                .build();

                response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
                return ResponseEntity.ok("Logged out successfully");
        }
}