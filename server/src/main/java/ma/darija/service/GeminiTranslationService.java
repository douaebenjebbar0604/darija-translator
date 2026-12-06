package ma.darija.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.List;
import java.util.Map;
import ma.darija.config.AppConfig;
import ma.darija.exception.ApiException;

public class GeminiTranslationService implements TranslationService {
    private static final ObjectMapper MAPPER = new ObjectMapper();
    private static final HttpClient HTTP = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10)).build();

    private static final String SYSTEM_PROMPT = """
            You are a professional translator into Moroccan Arabic (Darija).
            Translate the user's text into natural, everyday Moroccan Darija written in Arabic script.
            Do not use Modern Standard Arabic unless there is no Darija equivalent.
            Output ONLY the translation, with no explanations, quotes or notes.
            """;

    @Override
    public String translate(String text, String source) {
        String key = AppConfig.GEMINI_API_KEY;
        if (key == null || key.isBlank()) {
            throw new ApiException(500, "GEMINI_API_KEY is not set on the server");
        }
        String userText = (source == null || source.isBlank())
                ? text
                : "(Source language: " + source + ")\n" + text;
        try {
            Map<String, Object> body = Map.of(
                    "systemInstruction", Map.of("parts", List.of(Map.of("text", SYSTEM_PROMPT))),
                    "contents", List.of(Map.of("role", "user", "parts", List.of(Map.of("text", userText)))),
                    "generationConfig", Map.of("temperature", 0.2));

            HttpRequest req = HttpRequest.newBuilder(URI.create(
                            "https://generativelanguage.googleapis.com/v1beta/models/"
                                    + AppConfig.GEMINI_MODEL + ":generateContent"))
                    .header("Content-Type", "application/json")
                    .header("x-goog-api-key", key)
                    .timeout(Duration.ofSeconds(30))
                    .POST(HttpRequest.BodyPublishers.ofString(MAPPER.writeValueAsString(body)))
                    .build();

            HttpResponse<String> res = HTTP.send(req, HttpResponse.BodyHandlers.ofString());
            if (res.statusCode() != 200) {
                throw new ApiException(502, "Gemini error " + res.statusCode() + ": " + res.body());
            }
            JsonNode root = MAPPER.readTree(res.body());
            return root.path("candidates").path(0).path("content")
                    .path("parts").path(0).path("text").asText("").trim();
        } catch (ApiException e) {
            throw e;
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new ApiException(502, "Translation was interrupted");
        } catch (Exception e) {
            throw new ApiException(502, "Could not reach Gemini: " + e.getMessage());
        }
    }
}