package com.green.mind.mapper;

import org.springframework.stereotype.Component;

import com.green.mind.dto.JournalRequest;
import com.green.mind.dto.JournalResponse;
import com.green.mind.entity.Journal;
import com.green.mind.entity.User;

import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
@Component
public class JournalMapper {
    public JournalResponse mapToDTO(Journal journal){
        return JournalResponse.builder()
                .title(journal.getTitle())
                .content(journal.getContent())
                .createdAt(String.valueOf(journal.getCreatedAt()))
                .userId(journal.getUser().getId())
                .build();
    }

    public Journal mapToModel(JournalRequest journalRequest, User user){
        Journal j = Journal.builder()
                .title(journalRequest.getTitle())
                .content(journalRequest.getContent())
                .createdAt(java.sql.Date.valueOf(journalRequest.getCreatedAt()))
                .user(user)
                .build();
        System.out.println("Mapped Journal: " + j);
        return j;
    }
}
