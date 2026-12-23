package com.placement.backend.dto;

import java.time.LocalDateTime;

public record ChatMessageResponse(
        Long id,
        Long userId,
        String userName,
        String message,
        LocalDateTime createdAt
) {}