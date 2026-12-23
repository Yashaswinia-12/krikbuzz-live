
package com.placement.backend.ai;

import tools.jackson.databind.JsonNode;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;

import java.util.List;
import java.util.Map;

@Service
public class GeminiService {

    private static final Logger log =
            LoggerFactory.getLogger(GeminiService.class);

    private final RestClient restClient;

    @Value("${app.gemini.api-key:}")
    private String apiKey;

    @Value("${app.gemini.model:gemini-2.5-flash}")
    private String model;

    public GeminiService(RestClient.Builder builder) {
        this.restClient = builder
                .baseUrl("https://generativelanguage.googleapis.com")
                .build();
    }

    public String ask(String question) {

        if (apiKey == null || apiKey.isBlank()) {
            return "AI assistant is currently unavailable. Please configure the Gemini API key.";
        }

        try {
            Map<String, Object> requestBody = Map.of(
                    "contents", List.of(
                            Map.of(
                                    "parts", List.of(
                                            Map.of("text",
                                                    "You are an expert cricket assistant. "
                                                            + "Answer accurately using the supplied information:\n"
                                                            + question)
                                    )
                            )
                    )
            );

            JsonNode response = restClient.post()
                    .uri(uriBuilder -> uriBuilder
                            .path("/v1beta/models/{model}:generateContent")
                            .queryParam("key", apiKey)
                            .build(model))
                    .body(requestBody)
                    .retrieve()
                    .body(JsonNode.class);

            if (response == null) {
                return "AI service returned an empty response.";
            }

            JsonNode textNode = response
                    .path("candidates")
                    .path(0)
                    .path("content")
                    .path("parts")
                    .path(0)
                    .path("text");

            if (textNode.isMissingNode() || textNode.isNull()) {
                log.error("Gemini response did not contain generated text: {}", response);
                return "AI service returned no generated answer.";
            }

            return textNode.asText();

        } catch (RestClientResponseException e) {
            log.error("Gemini API HTTP error: {} - {}",
                    e.getStatusCode(), e.getResponseBodyAsString());
            return "Gemini API error: " + e.getStatusCode();

        } catch (Exception e) {
            log.error("Gemini API connection or processing error", e);
            return "Unable to contact AI service. Please try again.";
        }
    }
}
