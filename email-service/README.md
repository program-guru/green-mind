# Email Service - Green Mind

This service handles email sending functionality with support for both plain text and HTML emails.

## Features

-    Send plain text emails
-    Send HTML emails for beautiful, styled messages
-    Send emails with attachments
-    Support for both text and HTML with attachments

## API Endpoints

### 1. Send Email (Plain Text or HTML)

**Endpoint:** `POST /sendMail`

**Request Body:**

```json
{
	"recipient": "user@example.com",
	"subject": "Email Subject",
	"msgBody": "Email content - can be plain text or HTML",
	"isHtml": false
}
```

**Parameters:**

-    `recipient` (string, required): Email address of the recipient
-    `subject` (string, required): Email subject line
-    `msgBody` (string, required): Email content (plain text or HTML)
-    `isHtml` (boolean, optional): Set to `true` for HTML emails, `false` or omit for plain text (default: `false`)

**Example - Plain Text Email:**

```json
{
	"recipient": "john@example.com",
	"subject": "Welcome!",
	"msgBody": "Welcome to Green Mind! We're glad to have you.",
	"isHtml": false
}
```

**Example - HTML Email:**

```json
{
	"recipient": "john@example.com",
	"subject": "Welcome!",
	"msgBody": "<html><body><h1>Welcome to Green Mind!</h1><p style='color: #667eea;'>We're excited to have you on board.</p></body></html>",
	"isHtml": true
}
```

### 2. Send Email with Attachment

**Endpoint:** `POST /sendMailWithAttachment`

**Request Body:**

```json
{
	"recipient": "user@example.com",
	"subject": "Email with Attachment",
	"msgBody": "Please find the attached document.",
	"attachment": "/path/to/file.pdf",
	"isHtml": false
}
```

**Parameters:**

-    `recipient` (string, required): Email address of the recipient
-    `subject` (string, required): Email subject line
-    `msgBody` (string, required): Email content (plain text or HTML)
-    `attachment` (string, required): Full path to the file to attach
-    `isHtml` (boolean, optional): Set to `true` for HTML emails (default: `false`)

**Example - HTML Email with Attachment:**

```json
{
	"recipient": "john@example.com",
	"subject": "Your Assessment Results",
	"msgBody": "<html><body><h2>Assessment Complete!</h2><p>Your results are attached.</p></body></html>",
	"attachment": "/data/results.pdf",
	"isHtml": true
}
```

## Response Format

**Success Response:**

```json
{
	"success": true,
	"message": "Mail Sent Successfully",
	"data": null
}
```

**Error Response:**

```json
{
	"success": false,
	"message": "Error while Sending Mail",
	"data": null
}
```

## HTML Email Tips

When sending HTML emails, keep these best practices in mind:

1. **Use inline CSS** for better compatibility:

     ```html
     <h1 style="color: #667eea; font-family: Arial, sans-serif;">Title</h1>
     ```

2. **Keep it simple** - Avoid complex layouts that may not render well in all email clients

3. **Include proper HTML structure**:

     ```html
     <html>
     	<body>
     		<h1>Your Content</h1>
     		<p>Your message here</p>
     	</body>
     </html>
     ```

4. **Test across different email clients** (Gmail, Outlook, Apple Mail, etc.)

5. **Use absolute URLs** for images and links

## Configuration

Email SMTP settings are configured in `application.yaml`:

```yaml
spring:
     mail:
          host: smtp.example.com
          port: 587
          username: your-email@example.com
          password: ${MAIL_PASSWORD:}
          properties:
               mail:
                    smtp:
                         auth: true
                         starttls:
                              enable: true
```

The Gmail app password is read from the `MAIL_PASSWORD` environment variable. Never commit it. Without it the service starts, but sending mail fails.

## Example Integration

### From Java Service:

```java
RestTemplate restTemplate = new RestTemplate();

EmailRequest request = new EmailRequest();
request.setRecipient("user@example.com");
request.setSubject("Welcome to Green Mind");
request.setMsgBody("<h1>Welcome!</h1><p>Thank you for joining us.</p>");
request.setIsHtml(true);

ResponseEntity<DTO<String>> response = restTemplate.postForEntity(
    "http://email-service/sendMail",
    request,
    DTO.class
);
```

### Using cURL:

```bash
curl -X POST http://localhost:8080/sendMail \
  -H "Content-Type: application/json" \
  -d '{
    "recipient": "user@example.com",
    "subject": "Test Email",
    "msgBody": "<h1>Test</h1><p>This is a test.</p>",
    "isHtml": true
  }'
```

## Service Discovery

This service registers with Eureka Server and can be accessed by other services using the service name `email-service`.
