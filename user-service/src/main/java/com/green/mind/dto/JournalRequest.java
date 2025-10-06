package com.green.mind.dto;
import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class JournalRequest {
    private String title;
    private String content;
    private String createdAt;
    private int userId;
}