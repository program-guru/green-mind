package com.green.mind.service;

import com.green.mind.dto.EmailRequest;
import com.green.mind.entity.EmailDetails;
import com.green.mind.mapper.EmailMapper;
import java.io.File;
import java.util.Objects;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class EmailServiceImpl implements EmailService {

  private final JavaMailSender javaMailSender;
  private final EmailMapper emailMapper;

  @Value("${spring.mail.username}")
  private String sender;

  public boolean sendSimpleMail(EmailRequest emailRequest) {
    try {
      // Convert EmailRequest to EmailDetails using mapper
      EmailDetails details = emailMapper.mapToEntity(emailRequest);

      // Check if HTML content is requested
      if (Boolean.TRUE.equals(details.getIsHtml())) {
        return sendHtmlMail(details);
      }

      // Creating a simple mail message
      SimpleMailMessage mailMessage = new SimpleMailMessage();
      // Setting up necessary details
      mailMessage.setFrom(Objects.requireNonNull(sender));
      mailMessage.setTo(Objects.requireNonNull(details.getRecipient()));
      mailMessage.setText(Objects.requireNonNull(details.getMsgBody()));
      mailMessage.setSubject(Objects.requireNonNull(details.getSubject()));

      // Sending the mail
      javaMailSender.send(mailMessage);
      return true;
    } catch (Exception e) {
      return false;
    }
  }

  private boolean sendHtmlMail(EmailDetails details) {
    MimeMessage mimeMessage = javaMailSender.createMimeMessage();

    try {
      MimeMessageHelper mimeMessageHelper = new MimeMessageHelper(mimeMessage, true, "UTF-8");
      mimeMessageHelper.setFrom(Objects.requireNonNull(sender));
      mimeMessageHelper.setTo(Objects.requireNonNull(details.getRecipient()));
      mimeMessageHelper.setSubject(Objects.requireNonNull(details.getSubject()));
      // Set HTML content with true flag
      mimeMessageHelper.setText(Objects.requireNonNull(details.getMsgBody()), true);

      javaMailSender.send(mimeMessage);
      return true;
    } catch (MessagingException e) {
      return false;
    }
  }

  public boolean sendMailWithAttachment(EmailRequest emailRequest) {
    // Convert EmailRequest to EmailDetails using mapper
    EmailDetails details = emailMapper.mapToEntity(emailRequest);

    // Creating a mime message
    MimeMessage mimeMessage = javaMailSender.createMimeMessage();
    MimeMessageHelper mimeMessageHelper;

    try {
      mimeMessageHelper = new MimeMessageHelper(mimeMessage, true, "UTF-8");
      mimeMessageHelper.setFrom(Objects.requireNonNull(sender));
      mimeMessageHelper.setTo(Objects.requireNonNull(details.getRecipient()));
      mimeMessageHelper.setSubject(Objects.requireNonNull(details.getSubject()));

      // Set text with HTML support if specified
      boolean isHtml = Boolean.TRUE.equals(details.getIsHtml());
      mimeMessageHelper.setText(Objects.requireNonNull(details.getMsgBody()), isHtml);

      // Adding the attachment
      FileSystemResource file = new FileSystemResource(new File(details.getAttachment()));
      mimeMessageHelper.addAttachment(file.getFilename(), file);

      // Sending the mail
      javaMailSender.send(mimeMessage);
      return true;
    } catch (MessagingException e) {
      return false;
    }
  }
}