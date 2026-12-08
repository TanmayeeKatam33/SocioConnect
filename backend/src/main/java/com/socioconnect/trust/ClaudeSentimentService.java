package com.socioconnect.trust;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Map;

@Service
public class ClaudeSentimentService {

    private final RuleBasedSentimentService fallbackService;
    private final ObjectMapper objectMapper;
    private final RestClient restClient;

    @Value("${app.claude.api-key:}")
    private String apiKey;

    @Value("${app.claude.model:claude-sonnet-4-5}")
    private String model;

    public ClaudeSentimentService(
            RuleBasedSentimentService fallbackService,
            ObjectMapper objectMapper
    ) {
        this.fallbackService = fallbackService;
        this.objectMapper = objectMapper;

        this.restClient = RestClient.builder()
                .baseUrl("https://api.anthropic.com")
                .build();
    }

    public SentimentResult analyze(String text) {

        if (text == null || text.isBlank()) {
            return new SentimentResult(
                    "NEUTRAL",
                    0.0
            );
        }

        if (apiKey == null || apiKey.isBlank()) {
            return fallbackService.analyze(text);
        }

        try {

            String prompt = """
                    Analyze the sentiment of this SocioConnect companion review.

                    Return ONLY valid JSON in exactly this format:
                    {"sentiment":"POSITIVE","score":0.8}

                    sentiment must be one of:
                    POSITIVE
                    NEUTRAL
                    NEGATIVE

                    score must be between -1.0 and 1.0.
                    Positive values mean positive sentiment.
                    Negative values mean negative sentiment.
                    Zero means neutral.

                    Review:
                    %s
                    """.formatted(text);

            Map<String, Object> requestBody = Map.of(
                    "model", model,
                    "max_tokens", 100,
                    "messages", List.of(
                            Map.of(
                                    "role", "user",
                                    "content", prompt
                            )
                    )
            );

            String response = restClient.post()
                    .uri("/v1/messages")
                    .header(
                            "x-api-key",
                            apiKey
                    )
                    .header(
                            "anthropic-version",
                            "2023-06-01"
                    )
                    .header(
                            HttpHeaders.CONTENT_TYPE,
                            MediaType.APPLICATION_JSON_VALUE
                    )
                    .body(requestBody)
                    .retrieve()
                    .body(String.class);

            JsonNode root =
                    objectMapper.readTree(response);

            String content =
                    root.path("content")
                            .path(0)
                            .path("text")
                            .asText();

            content = content
                    .replace("```json", "")
                    .replace("```", "")
                    .trim();

            JsonNode result =
                    objectMapper.readTree(content);

            String sentiment =
                    result.path("sentiment")
                            .asText("NEUTRAL")
                            .toUpperCase();

            double score =
                    result.path("score")
                            .asDouble(0.0);

            score = Math.max(
                    -1.0,
                    Math.min(1.0, score)
            );

            if (!sentiment.equals("POSITIVE")
                    && !sentiment.equals("NEUTRAL")
                    && !sentiment.equals("NEGATIVE")) {

                sentiment = "NEUTRAL";
            }

            return new SentimentResult(
                    sentiment,
                    score
            );

        } catch (Exception exception) {

            return fallbackService.analyze(text);
        }
    }
}