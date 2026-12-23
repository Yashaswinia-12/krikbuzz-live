
package com.placement.backend.service;

import com.placement.backend.entity.ChatMessage;
import com.placement.backend.entity.Match;
import com.placement.backend.entity.User;
import com.placement.backend.repository.ChatMessageRepository;
import com.placement.backend.repository.MatchRepository;
import com.placement.backend.repository.UserRepository;
import com.placement.backend.security.ChatRateLimiter;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.util.List;
import java.util.Locale;

@Service
public class ChatService {

    private final ChatMessageRepository chatRepository;
    private final UserRepository userRepository;
    private final MatchRepository matchRepository;
    private final ChatRateLimiter rateLimiter;

    public ChatService(
            ChatMessageRepository chatRepository,
            UserRepository userRepository,
            MatchRepository matchRepository,
            ChatRateLimiter rateLimiter) {

        this.chatRepository = chatRepository;
        this.userRepository = userRepository;
        this.matchRepository = matchRepository;
        this.rateLimiter = rateLimiter;
    }

    @Transactional
    public ChatMessage sendMessage(
            String email,
            Long matchId,
            String message) {

        if (message == null || message.isBlank()
                || message.length() > 1000) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Message must contain 1 to 1000 characters"
            );
        }

        String cleanedMessage = message.trim();

        if (containsBlockedContent(cleanedMessage)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Message contains inappropriate content"
            );
        }

        rateLimiter.checkLimit(email);

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"));

        Match match = matchRepository.findById(matchId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Match not found"));

        ChatMessage chat = new ChatMessage();
        chat.setUser(user);
        chat.setMatch(match);
        chat.setMessage(cleanedMessage);

        return chatRepository.save(chat);
    }

    public List<ChatMessage> getMessages(Long matchId) {

        if (!matchRepository.existsById(matchId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Match not found"
            );
        }

        return chatRepository
                .findTop50ByMatchIdOrderByCreatedAtDesc(matchId);
    }

    private boolean containsBlockedContent(String message) {

        String normalized = message.toLowerCase(Locale.ROOT);

        String[] blockedWords = {
                "spam link",
                "kill yourself",
                "racial slur"
        };

        for (String word : blockedWords) {
            if (normalized.contains(word)) {
                return true;
            }
        }

        return false;
    }
}
