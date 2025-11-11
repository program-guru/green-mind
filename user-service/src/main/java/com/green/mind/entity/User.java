package com.green.mind.entity;

import jakarta.persistence.*;
import lombok.*;
import java.sql.Date;
import java.util.List;

import org.springframework.stereotype.Component;

@Getter
@Setter
@ToString
@Data
@AllArgsConstructor
@NoArgsConstructor
@Entity
@Component
@Table(name = "app_user")
@Builder
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private String password;

    @Column(nullable = false)
    private Date dob;

    @Column(nullable = false, unique = true)
    private String mobileNumber;
    
    @Column(nullable = false)
    private String emergencyContact;

    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Journal> journals;

    @Column(nullable = false, columnDefinition = "integer default 0")
    @Builder.Default
    private Integer maxJournalStreak = 0;

}