package com.green.mind.controller;

import com.green.mind.dto.DTO;
import com.green.mind.dto.EmailRequest;
import com.green.mind.service.EmailService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class EmailController {

    private final EmailService emailService;

    @PostMapping("/sendMail")
    public ResponseEntity<DTO<String>> sendMail(@RequestBody EmailRequest details) {
        boolean status = emailService.sendSimpleMail(details);

        DTO<String> response = DTO.<String>builder()
                .success(status)
                .message(status ? "Mail Sent Successfully" : "Error while Sending Mail")
                .data(null)
                .build();

        return ResponseEntity.status(status ? HttpStatus.OK : HttpStatus.INTERNAL_SERVER_ERROR)
                .body(response);
    }

    @PostMapping("/sendMailWithAttachment")
    public ResponseEntity<DTO<String>> sendMailWithAttachment(@RequestBody EmailRequest details) {
        boolean status = emailService.sendMailWithAttachment(details);

        DTO<String> response = DTO.<String>builder()
                .success(status)
                .message(status ? "Mail Sent Successfully" : "Error while Sending Mail")
                .data(null)
                .build();

        return ResponseEntity.status(status ? HttpStatus.OK : HttpStatus.INTERNAL_SERVER_ERROR)
                .body(response);
    }
}