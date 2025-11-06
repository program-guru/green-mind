package com.green.mind.service;

import com.green.mind.dto.UserRequest;
import com.green.mind.dto.UserResponse;
import com.green.mind.entity.User;
import com.green.mind.exception.NoUsersFoundException;
import com.green.mind.exception.UserAlreadyExistsException;
import com.green.mind.exception.UserNotFoundException;
import com.green.mind.mapper.UserMapper;
import com.green.mind.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final UserMapper userMapper;

    @Override
    public UserResponse createUser(UserRequest user) {
        if (userRepository.findByEmail(user.getEmail()).isPresent()) {
            throw new UserAlreadyExistsException("User with email " + user.getEmail() + " already exists");
        }
        return userMapper.mapToDTO(userRepository.save(Objects.requireNonNull(userMapper.mapToModel(user))));
    }

    @Override
    public UserResponse getUserByEmail(String emailId) {
        User exisitingUser = userRepository.findByEmail(emailId)
                .orElseThrow(() -> new UserNotFoundException("User with Email " + emailId + " not found."));
        return userMapper.mapToDTO(exisitingUser);
    }

    @Override
    public List<UserResponse> getAllUsers() {
        List<User> users = userRepository.findAll();
        if (users.isEmpty()) {
            throw new NoUsersFoundException("No Users Found");
        }
        return users.stream().map(userMapper::mapToDTO).collect(Collectors.toList());
    }

    public UserResponse updateUser(UserRequest user, String email){
        User existingUser = userRepository.findByEmail(email)
                .orElseThrow(() -> new UserNotFoundException("Cannot update. User not found with ID: " + user.getId()));
        if(!existingUser.getEmail().equals(user.getEmail()) &&
                userRepository.findByEmail(user.getEmail()).isPresent()) {
            throw new UserAlreadyExistsException("User with email " + user.getEmail() + " already exists");
        }
        existingUser.setName(user.getName());
        existingUser.setEmail(user.getEmail());
        existingUser.setDob(java.sql.Date.valueOf(user.getDob()));
        existingUser.setMobileNumber(user.getMobileNumber());
        existingUser.setEmergencyContact(user.getEmergencyContact());

        return userMapper.mapToDTO(userRepository.save(existingUser));
    }

    @Override
    public void deleteUserByEmail(String emailId) {
        User user = userRepository.findByEmail(emailId)
                .orElseThrow(() -> new UserNotFoundException("Cannot delete. User not found with Email: " + emailId));

        userRepository.deleteByEmail(user.getEmail());
    }

    @Override
    public void deleteAllUsers() {
        List<User> users = userRepository.findAll();
        if (users.isEmpty()) {
            throw new NoUsersFoundException("No users to delete.");
        }
        userRepository.deleteAll();
    }

    @Override
    public void updatePassword(String email, String newPassword) {
        User existingUser = userRepository.findByEmail(email)
                .orElseThrow(() -> new UserNotFoundException("Cannot update password. User not found with Email: " + email));
        existingUser.setPassword(newPassword);
        userRepository.save(existingUser);
    }
}
