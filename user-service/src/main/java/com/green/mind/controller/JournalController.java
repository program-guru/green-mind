package com.green.mind.controller;

import com.green.mind.dto.DTO;
import com.green.mind.dto.JournalRequest;
import com.green.mind.dto.JournalResponse;
import com.green.mind.service.JournalService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class JournalController {
    private final JournalService service;
    
    @GetMapping("/user/journal/streak")
    public ResponseEntity<DTO<Integer>> getJournalStreak(@RequestHeader("X-User-Id") int userId) {
        Integer streak = service.getJournalStreakByID(userId);
        return ResponseEntity.ok(DTO.<Integer>builder()
                .success(true)
                .message("Journal streak fetched successfully")
                .data(streak)
                .build());
    }

    @GetMapping("/journal/{id}")
    public ResponseEntity<DTO<JournalResponse>> getJournalById(@PathVariable int id,
            @RequestHeader("X-User-Id") int userId) {
        JournalResponse journal = service.getJournalById(id, userId);
        return ResponseEntity.ok(DTO.<JournalResponse>builder()
                .success(true)
                .message("Journal found!")
                .data(journal)
                .build());
    }


    @GetMapping("/user/journals")
    public ResponseEntity<DTO<List<JournalResponse>>> getUserJournals(@RequestHeader("X-User-Id") int id) {
        List<JournalResponse> journals = service.getJournalsByUserId(id);
        return ResponseEntity.ok(DTO.<List<JournalResponse>>builder()
                .success(true)
                .message("User journals fetched successfully")
                .data(journals)
                .build());
    }

    @PostMapping("/journal")
    public ResponseEntity<DTO<JournalResponse>> createJournal(@RequestBody JournalRequest journal,
            @RequestHeader("X-User-Email") String email) {
        JournalResponse createdJournal = service.createJournal(journal, email);
        return ResponseEntity.status(201).body(DTO.<JournalResponse>builder()
                .success(true)
                .message("Journal created successfully!")
                .data(createdJournal)
                .build());
    }

    @PutMapping("/journal/{id}")
    public ResponseEntity<DTO<JournalResponse>> updateJournal(@PathVariable int id,
            @RequestBody JournalRequest journal,
            @RequestHeader("X-User-Id") int userId) {
        JournalResponse updatedJournal = service.updateJournal(id, journal, userId);
        return ResponseEntity.ok(DTO.<JournalResponse>builder()
                .success(true)
                .message("Journal updated successfully!")
                .data(updatedJournal)
                .build());
    }

    @DeleteMapping("/journal/{id}")
    public ResponseEntity<DTO<String>> deleteJournal(@PathVariable int id,
            @RequestHeader("X-User-Id") int userId) {
        service.deleteJournalById(id, userId);
        return ResponseEntity.ok(DTO.<String>builder()
                .success(true)
                .message("Journal deleted successfully")
                .data(null)
                .build());
    }
}
