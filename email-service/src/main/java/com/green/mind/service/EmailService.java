package com.green.mind.service;

import com.green.mind.dto.EmailRequest;

public interface EmailService {
    boolean sendSimpleMail(EmailRequest emailRequest);

    boolean sendMailWithAttachment(EmailRequest emailRequest);
};