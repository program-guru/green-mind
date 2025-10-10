package com.green.mind.dto;
import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class JournalResponse {
    private int id;
    private String title;
    private String content;
    private String createdAt;
    private int userId;
}