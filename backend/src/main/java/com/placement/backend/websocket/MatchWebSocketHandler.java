
package com.placement.backend.websocket;

import com.placement.backend.entity.Ball;
import com.placement.backend.repository.BallRepository;

import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;

import tools.jackson.databind.json.JsonMapper;

import java.net.URI;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class MatchWebSocketHandler extends TextWebSocketHandler {

    private final BallRepository ballRepository;
    private final JsonMapper objectMapper;

    private final Map<Long, Set<WebSocketSession>> matchSessions =
            new ConcurrentHashMap<>();

    public MatchWebSocketHandler(
            BallRepository ballRepository,
            JsonMapper objectMapper) {

        this.ballRepository = ballRepository;
        this.objectMapper = objectMapper;
    }

    @Override
    public void afterConnectionEstablished(WebSocketSession session)
            throws Exception {

        URI uri = session.getUri();

        if (uri == null) {
            session.close(CloseStatus.BAD_DATA);
            return;
        }

        try {
            Map<String, String> params = getQueryParams(uri);

            String matchValue = params.get("matchId");

            if (matchValue == null || matchValue.isBlank()) {
                session.close(CloseStatus.BAD_DATA);
                return;
            }

            Long matchId = Long.parseLong(matchValue);

            long since = Long.parseLong(
                    params.getOrDefault("since", "0")
            );

            if (since < 0) {
                session.close(CloseStatus.BAD_DATA);
                return;
            }

            session.getAttributes().put("matchId", matchId);

            matchSessions.computeIfAbsent(
                    matchId,
                    id -> ConcurrentHashMap.newKeySet()
            ).add(session);

            Map<String, Object> connected = new LinkedHashMap<>();
            connected.put("status", "connected");
            connected.put("matchId", matchId);

            sendJson(session, connected);

            // Replay missed deliveries individually in sequence order.
            List<Ball> missedBalls =
                    ballRepository.findByMatchIdAndSeqGreaterThanOrderBySeqAsc(
                            matchId, since
                    );

            for (Ball ball : missedBalls) {
                sendJson(session, toBallData(ball));
            }

        } catch (Exception e) {
            removeSession(session);

            if (session.isOpen()) {
                session.close(CloseStatus.BAD_DATA);
            }
        }
    }

    @Override
    public void afterConnectionClosed(
            WebSocketSession session,
            CloseStatus status) {

        removeSession(session);
    }

    @Override
    public void handleTransportError(
            WebSocketSession session,
            Throwable exception) {

        removeSession(session);

        try {
            if (session.isOpen()) {
                session.close();
            }
        } catch (Exception ignored) {
            // Session is already unavailable.
        }
    }

    // Send each ball as an individual WebSocket JSON message.
    public void broadcast(Long matchId, Ball ball) {

        Set<WebSocketSession> sessions = matchSessions.get(matchId);

        if (sessions == null) {
            return;
        }

        try {
            String json = objectMapper.writeValueAsString(
                    toBallData(ball)
            );

            for (WebSocketSession session : sessions) {

                try {
                    if (session.isOpen()) {
                        synchronized (session) {
                            session.sendMessage(new TextMessage(json));
                        }
                    } else {
                        removeSession(session);
                    }

                } catch (Exception e) {
                    removeSession(session);
                }
            }

        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    private Map<String, Object> toBallData(Ball ball) {

        Map<String, Object> data = new LinkedHashMap<>();

        data.put("type", "ball");
        data.put("seq", ball.getSeq());
        data.put("innings", ball.getInnings());
        data.put("runs", ball.getRuns());
        data.put("batsmanRuns", ball.getBatsmanRuns());
        data.put("extras", ball.getExtras());
        data.put("wickets", ball.getWickets());
        data.put("eventType", ball.getEventType());
        data.put("commentary", ball.getCommentary());

        return data;
    }

    private void sendJson(
            WebSocketSession session,
            Object data) throws Exception {

        String json = objectMapper.writeValueAsString(data);

        synchronized (session) {
            if (session.isOpen()) {
                session.sendMessage(new TextMessage(json));
            }
        }
    }

    private void removeSession(WebSocketSession session) {

        Object matchIdObject =
                session.getAttributes().get("matchId");

        if (matchIdObject instanceof Long) {

            Long matchId = (Long) matchIdObject;

            Set<WebSocketSession> sessions = matchSessions.get(matchId);

            if (sessions != null) {
                sessions.remove(session);

                if (sessions.isEmpty()) {
                    matchSessions.remove(matchId, sessions);
                }
            }
        }
    }

    private Map<String, String> getQueryParams(URI uri) {

        Map<String, String> params = new LinkedHashMap<>();

        String query = uri.getQuery();

        if (query == null) {
            return params;
        }

        for (String pair : query.split("&")) {

            String[] parts = pair.split("=", 2);

            String key = URLDecoder.decode(
                    parts[0],
                    StandardCharsets.UTF_8
            );

            String value = parts.length > 1
                    ? URLDecoder.decode(
                    parts[1],
                    StandardCharsets.UTF_8
            )
                    : "";

            params.put(key, value);
        }

        return params;
    }
}
