package com.socioconnect.safety;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Base64;

@Service
public class TwilioSmsService {

    private final String accountSid;
    private final String authToken;
    private final String fromNumber;
    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(5))
            .build();

    public TwilioSmsService(
            @Value("${app.safety.twilio.account-sid:}") String accountSid,
            @Value("${app.safety.twilio.auth-token:}") String authToken,
            @Value("${app.safety.twilio.from-number:}") String fromNumber
    ) {
        this.accountSid = accountSid == null ? "" : accountSid.trim();
        this.authToken = authToken == null ? "" : authToken.trim();
        this.fromNumber = fromNumber == null ? "" : fromNumber.trim();
    }

    public boolean isConfigured() {
        return !accountSid.isBlank() && !authToken.isBlank() && !fromNumber.isBlank();
    }

    public void sendSms(String toNumber, String message) {
        if (!isConfigured()) {
            throw new IllegalStateException("Twilio SMS is not configured.");
        }
        String normalizedTo = toNumber == null ? "" : toNumber.replaceAll("[\\s()\\-]", "");
        if (!normalizedTo.matches("^\\+[1-9][0-9]{7,14}$")) {
            throw new IllegalArgumentException("Emergency contact phone must include the country code, for example +919876543210.");
        }

        String form = "From=" + encode(fromNumber)
                + "&To=" + encode(normalizedTo)
                + "&Body=" + encode(message);

        String credentials = Base64.getEncoder().encodeToString(
                (accountSid + ":" + authToken).getBytes(StandardCharsets.UTF_8)
        );

        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create("https://api.twilio.com/2010-04-01/Accounts/"
                        + accountSid + "/Messages.json"))
                .timeout(Duration.ofSeconds(12))
                .header("Authorization", "Basic " + credentials)
                .header("Content-Type", "application/x-www-form-urlencoded")
                .POST(HttpRequest.BodyPublishers.ofString(form))
                .build();

        try {
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                throw new IllegalStateException("Twilio rejected the SMS request (HTTP "
                        + response.statusCode() + "). Check your Twilio credentials, sender number and destination.");
            }
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("SMS delivery was interrupted.", ex);
        } catch (java.io.IOException ex) {
            throw new IllegalStateException("Unable to reach the SMS provider.", ex);
        }
    }

    private String encode(String value) {
        return URLEncoder.encode(value, StandardCharsets.UTF_8);
    }
}
