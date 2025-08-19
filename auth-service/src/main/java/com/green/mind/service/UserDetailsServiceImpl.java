package com.green.mind.service;


import com.green.mind.dto.DTO;
import com.green.mind.dto.UserResponse;
import com.green.mind.entity.UserDetailsImpl;
import com.green.mind.feign.UserServiceCommunication;
import feign.FeignException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Component;

@Component
public class UserDetailsServiceImpl implements UserDetailsService {
    @Autowired
    private UserServiceCommunication communicator;

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        try {
            DTO<UserResponse> user = communicator.getUserByEmail(username);
            return new UserDetailsImpl(user.getData());
        } catch (FeignException.NotFound ex) {
            throw new UsernameNotFoundException("User with Email " + username + " not found.");
        }
    }
}
