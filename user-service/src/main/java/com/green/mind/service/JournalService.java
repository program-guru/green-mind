package com.green.mind.service;

import java.util.List;

import com.green.mind.dto.JournalRequest;
import com.green.mind.dto.JournalResponse;

public interface JournalService {
    public JournalResponse createJournal(JournalRequest journalRequest, String email); 
    public JournalResponse getJournalById(int id, int userId);
    public void deleteJournalById(int id, int userId);
    public JournalResponse updateJournal(int id, JournalRequest journalRequest, int userId);
    public List<JournalResponse> getAllJournals();
    public List<JournalResponse> getJournalsByUserId(int userId);
    public Integer getJournalStreakByID(int userId);
}
