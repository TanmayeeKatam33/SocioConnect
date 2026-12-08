package com.socioconnect.trust;

import org.springframework.stereotype.Service;

import java.util.Set;

@Service
public class RuleBasedSentimentService implements SentimentService {

    private static final Set<String> POSITIVE_WORDS = Set.of(
            "friendly",
            "safe",
            "helpful",
            "respectful",
            "punctual",
            "kind",
            "honest",
            "polite",
            "reliable",
            "comfortable",
            "great",
            "good",
            "nice",
            "amazing",
            "trustworthy",
            "supportive",
            "responsible",
            "pleasant",
            "professional",
            "excellent"
    );

    private static final Set<String> NEGATIVE_WORDS = Set.of(
            "unsafe",
            "rude",
            "dishonest",
            "uncomfortable",
            "late",
            "aggressive",
            "unfriendly",
            "disrespectful",
            "unreliable",
            "bad",
            "terrible",
            "awful",
            "dangerous",
            "creepy",
            "harassing",
            "threatening",
            "irresponsible",
            "inappropriate"
    );

    @Override
    public SentimentResult analyze(String text) {

        if (text == null || text.isBlank()) {
            return new SentimentResult(
                    "NEUTRAL",
                    0.0
            );
        }

        String normalizedText = text
                .toLowerCase()
                .replaceAll("[^a-z0-9\\s]", " ");

        String[] words =
                normalizedText.split("\\s+");

        int positiveCount = 0;
        int negativeCount = 0;

        for (String word : words) {

            if (POSITIVE_WORDS.contains(word)) {
                positiveCount++;
            }

            if (NEGATIVE_WORDS.contains(word)) {
                negativeCount++;
            }
        }

        int totalMatches =
                positiveCount + negativeCount;

        if (totalMatches == 0) {
            return new SentimentResult(
                    "NEUTRAL",
                    0.0
            );
        }

        double score =
                (double) (positiveCount - negativeCount)
                        / totalMatches;

        score = Math.max(
                -1.0,
                Math.min(1.0, score)
        );

        score =
                Math.round(score * 100.0) / 100.0;

        String sentiment;

        if (score > 0.2) {
            sentiment = "POSITIVE";
        } else if (score < -0.2) {
            sentiment = "NEGATIVE";
        } else {
            sentiment = "NEUTRAL";
        }

        return new SentimentResult(
                sentiment,
                score
        );
    }
}