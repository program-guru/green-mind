package com.green.mind.entity;

import jakarta.persistence.*;
import lombok.*;
import java.sql.Date;
import java.time.LocalDateTime;

import org.springframework.stereotype.Component;

@Getter
@Setter
@ToString
@Data
@AllArgsConstructor
@NoArgsConstructor
@Entity
@Component
@Table(name = "user_journal")
@Builder
public class Journal {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String content;

    @Builder.Default
    @Column(nullable = false, unique = true)
    private Date createdAt = Date.valueOf(LocalDateTime.now().toLocalDate());

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;
}