package com.green.mind.service;

import java.util.List;
import java.util.stream.Collectors;
import java.util.Objects;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.green.mind.dto.JournalRequest;
import com.green.mind.dto.JournalResponse;
import com.green.mind.dto.UserResponse;
import com.green.mind.entity.Journal;
import com.green.mind.exception.JournalNotFoundException;
import com.green.mind.exception.UserNotFoundException;
import com.green.mind.mapper.JournalMapper;
import com.green.mind.mapper.UserMapper;
import com.green.mind.repository.JournalRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class JournalServiceImpl implements JournalService {

    private final JournalRepository journalRepository;
    private final JournalMapper journalMapper;
    private final UserService userService;
    private final UserMapper userMapper;

    @Override
    public JournalResponse createJournal(JournalRequest journalRequest, String email) {
        UserResponse existingUser = userService.getUserByEmail(email);
        if (existingUser == null) {
            throw new UserNotFoundException("User with Email " + email + " not found.");
        }
        Journal journal = journalMapper.mapToModel(journalRequest, userMapper.mapToModel(existingUser));
        try {
            JournalResponse newJournal = journalMapper
                    .mapToDTO(journalRepository.save(Objects.requireNonNull(journal)));
            userService.updateMaxJournalStreak(existingUser.getId());
            return newJournal;
        } catch (DataIntegrityViolationException e) {
            throw new RuntimeException("Journal entry already exists for this date");
        }
    }

    @Override
    public JournalResponse getJournalById(int id, int userId) {
        Journal journal = journalRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new JournalNotFoundException("Journal with ID " + id + " not found"));
        return journalMapper.mapToDTO(journal);
    }

    @Override
    @Transactional
    public void deleteJournalById(int id, int userId) {
        Journal journal = journalRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new JournalNotFoundException("Cannot delete. Journal with ID " + id + " not found"));

        // Delete the journal first
        journalRepository.delete(journal);
        journalRepository.flush(); // Force the deletion to be executed immediately

        System.out.println("Deleted journal with ID: " + id);

        // Update streak after deletion
        userService.updateMaxJournalStreak(userId);
    }

    @Override
    public JournalResponse updateJournal(int id, JournalRequest journalRequest, int userId) {
        Journal existingJournal = journalRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new JournalNotFoundException("Cannot update. Journal with ID " + id + " not found"));

        // Update journal fields
        existingJournal.setTitle(journalRequest.getTitle());
        existingJournal.setContent(journalRequest.getContent());

        userService.updateMaxJournalStreak(userId);
        // Other fields might need updating depending on your Journal entity

        return journalMapper.mapToDTO(journalRepository.save(existingJournal));
    }

    @Override
    @Transactional(readOnly = true)
    public List<JournalResponse> getAllJournals() {
        List<Journal> journals = journalRepository.findAll();
        return journals.stream()
                .map(journalMapper::mapToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<JournalResponse> getJournalsByUserId(int userId) {
        List<Journal> journals = journalRepository.findByUserId(userId);
        // Assuming Journal has a getDate() method returning a Comparable (e.g.,
        // LocalDate or Date)
        return journals.stream()
                .sorted((j2, j1) -> j1.getCreatedAt().compareTo(j2.getCreatedAt()))
                .map(journalMapper::mapToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public Integer getJournalStreakByID(int userId) {
        List<Journal> journals = journalRepository.findByUserId(userId);
        if (journals.isEmpty()) {
            return 0;
        }
        return journalMapper.calculateStreak(journals);
    }
}
