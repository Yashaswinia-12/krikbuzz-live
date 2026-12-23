package com.placement.backend.controller;

import com.placement.backend.dto.ChatMessageResponse;
import com.placement.backend.entity.ChatMessage;
import com.placement.backend.service.ChatService;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/matches/{matchId}/chat")
public class ChatController {

    private final ChatService service;

    public ChatController(ChatService service) {
        this.service = service;
    }

    public record ChatRequest(String text) {}

    @PostMapping
    public ChatMessageResponse sendMessage(
            @PathVariable Long matchId,
            @RequestBody ChatRequest request,
            Authentication authentication) {

        ChatMessage saved = service.sendMessage(
                authentication.getName(),
                matchId,
                request.text()
        );

        return toResponse(saved);
    }

    @GetMapping
    public List<ChatMessageResponse> getMessages(
            @PathVariable Long matchId) {

        return service.getMessages(matchId)
                .stream()
                .map(ChatController::toResponse)
                .toList();
    }

    private static ChatMessageResponse toResponse(ChatMessage chat) {

        return new ChatMessageResponse(
                chat.getId(),
                chat.getUser().getId(),
                chat.getUser().getName(),
                chat.getMessage(),
                chat.getCreatedAt()
        );
    }
}