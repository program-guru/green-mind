package com.green.mind.mapper;

import com.green.mind.dto.EmailRequest;
import com.green.mind.entity.EmailDetails;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@RequiredArgsConstructor
@Component
public class EmailMapper {

  public EmailDetails mapToEntity(EmailRequest emailRequest) {
    return new EmailDetails(
        emailRequest.getRecipient(),
        emailRequest.getMsgBody(),
        emailRequest.getSubject(),
        emailRequest.getAttachment(),
        emailRequest.getIsHtml());
  }

  public EmailRequest mapToDTO(EmailDetails emailDetails) {
    return new EmailRequest(
        emailDetails.getRecipient(),
        emailDetails.getMsgBody(),
        emailDetails.getSubject(),
        emailDetails.getAttachment(),
        emailDetails.getIsHtml());
  }
}
