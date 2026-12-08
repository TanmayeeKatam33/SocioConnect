
package com.socioconnect.auth;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${app.mail.from}")
    private String fromEmail;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void sendVerificationOtp(
            String email,
            String fullName,
            String otp
    ) {

        SimpleMailMessage message = new SimpleMailMessage();

        message.setFrom(fromEmail);
        message.setTo(email);
        message.setSubject("Your SocioConnect Verification Code");

        message.setText(
                "Hello " + fullName + ",\n\n"
                + "Welcome to SocioConnect!\n\n"
                + "Your email verification OTP is:\n\n"
                + otp + "\n\n"
                + "This OTP is valid for 5 minutes.\n"
                + "Please do not share this code with anyone.\n\n"
                + "If you did not create this account, please ignore this email.\n\n"
                + "Regards,\n"
                + "SocioConnect Team"
        );

        mailSender.send(message);
    }

    public void sendSosAlertEmail(
            String toEmail,
            String contactName,
            String userName,
            String alertBody
    ) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(fromEmail);
        message.setTo(toEmail);
        message.setSubject("URGENT: SocioConnect SOS Alert for " + userName);
        message.setText(
                "Hello " + (contactName != null ? contactName : "Emergency Contact") + ",\n\n"
                        + alertBody
                        + "\n\n---\nThis alert was triggered via SocioConnect's Meetup Safety feature."
        );
        mailSender.send(message);
    }
}
