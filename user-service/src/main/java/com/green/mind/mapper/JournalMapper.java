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
    public JournalResponse mapToDTO(Journal journal){
        return JournalResponse.builder()
                .title(journal.getTitle())
                .content(journal.getContent())
                .createdAt(String.valueOf(journal.getCreatedAt()))
                .userId(journal.getUser().getId())
                .id(journal.getId())
                .build();
    }

    public Journal mapToModel(JournalRequest journalRequest, User user){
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

        int streak = 1; // Start with a streak of 1 for the most recent journal
        LocalDate currentDate = journals.get(0).getCreatedAt().toLocalDate();

        for (int i = 1; i < journals.size(); i++) {
            LocalDate journalDate = journals.get(i).getCreatedAt().toLocalDate();
            if (journalDate.equals(currentDate.minusDays(1))) {
                streak++;
                currentDate = journalDate;
            } else if (journalDate.isBefore(currentDate.minusDays(1))) {
                break; // Streak is broken
            }
        }

        return streak;
    }   
}
