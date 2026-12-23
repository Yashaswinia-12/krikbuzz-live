
package com.placement.backend.ai;

import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Locale;

@Service
public class ModerationService {

    private final List<String> blockedWords = List.of(
            "abuseword1",
            "abuseword2"
    );

    public boolean isAllowed(String message) {

        if (message == null || message.isBlank()
                || message.length() > 1000) {
            return false;
        }

        String normalized = message.toLowerCase(Locale.ROOT);

        return blockedWords.stream()
                .noneMatch(normalized::contains);
    }

    public String moderate(String message) {

        if (!isAllowed(message)) {
            return "Message rejected by moderation.";
        }

        return message.trim();
    }
}
