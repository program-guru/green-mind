package com.green.mind.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.green.mind.entity.Journal;

public interface JournalRepository extends JpaRepository<Journal, Integer> {
    public List<Journal> findByUserId(int userId);

    public Optional<Journal> findByIdAndUserId(int id, int userId);
}