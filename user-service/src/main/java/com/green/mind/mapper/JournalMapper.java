package com.green.mind.mapper;

import org.springframework.stereotype.Component;

import com.green.mind.dto.JournalRequest;
import com.green.mind.dto.JournalResponse;
import com.green.mind.entity.Journal;
import com.green.mind.entity.User;

import lombok.RequiredArgsConstructor;
import java.time.LocalDate;
import java.util.List;

@RequiredArgsConstructor
@Component
public class JournalMapper {
    public JournalResponse mapToDTO(Journal journal) {
        return JournalResponse.builder()
                .title(journal.getTitle())
                .content(journal.getContent())
                .createdAt(String.valueOf(journal.getCreatedAt()))
                .userId(journal.getUser().getId())
                .id(journal.getId())
                .build();
    }

    public Journal mapToModel(JournalRequest journalRequest, User user) {
        return Journal.builder()
                .title(journalRequest.getTitle())
                .content(journalRequest.getContent())
                .user(user)
                .build();
    }

    public Integer calculateStreak(List<Journal> journals) {
        if (journals.isEmpty()) {
            return 0;
        }

        // Sort journals by creation date in descending order
        journals.sort((j1, j2) -> j2.getCreatedAt().compareTo(j1.getCreatedAt()));

        LocalDate today = LocalDate.now();
        LocalDate expectedDate = today;
        int streak = 0;

        // Check if the most recent journal is from today or yesterday
        LocalDate mostRecentDate = journals.get(0).getCreatedAt().toLocalDate();
        if (mostRecentDate.isBefore(today.minusDays(1))) {
            return 0; // Streak is broken if no entry today or yesterday
        }

        // If most recent is yesterday, start counting from yesterday
        if (mostRecentDate.equals(today.minusDays(1))) {
            expectedDate = today.minusDays(1);
        }

        for (Journal journal : journals) {
            // Check if journal content is empty or null
            if (journal.getContent() == null || journal.getContent().trim().isEmpty()) {
                continue;
            }

            LocalDate journalDate = journal.getCreatedAt().toLocalDate();

            if (journalDate.equals(expectedDate)) {
                streak++;
                expectedDate = expectedDate.minusDays(1);
            } else if (journalDate.isBefore(expectedDate)) {
                break; // Gap found, streak is broken
            }
        }

        return streak;
    }
}
