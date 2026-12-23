
package com.placement.backend.security;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayDeque;
import java.util.Deque;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class ChatRateLimiter {

    private static final int MAX_MESSAGES = 5;
    private static final long WINDOW_MS = 60_000;

    private final ConcurrentHashMap<String, Deque<Long>> userMessages =
            new ConcurrentHashMap<>();

    public void checkLimit(String email) {

        long now = System.currentTimeMillis();

        Deque<Long> timestamps = userMessages.computeIfAbsent(
                email, key -> new ArrayDeque<>());

        synchronized (timestamps) {

            while (!timestamps.isEmpty()
                    && now - timestamps.peekFirst() >= WINDOW_MS) {
                timestamps.pollFirst();
            }

            if (timestamps.size() >= MAX_MESSAGES) {
                throw new ResponseStatusException(
                        HttpStatus.TOO_MANY_REQUESTS,
                        "Chat rate limit exceeded. Try again later."
                );
            }

            timestamps.addLast(now);
        }
    }
}
