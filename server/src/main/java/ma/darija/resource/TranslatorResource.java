package ma.darija.resource;

import jakarta.inject.Inject;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import ma.darija.config.AppConfig;
import ma.darija.dto.TranslationRequest;
import ma.darija.dto.TranslationResponse;
import ma.darija.exception.ApiException;
import ma.darija.service.TranslationService;

@Path("/api/translate")
@Produces(MediaType.APPLICATION_JSON + "; charset=UTF-8")
@Consumes(MediaType.APPLICATION_JSON)
public class TranslatorResource {

    private final TranslationService service;

    @Inject
    public TranslatorResource(TranslationService service) {
        this.service = service;
    }

    @POST
    public TranslationResponse translate(TranslationRequest request) {
        if (request == null || request.text() == null || request.text().isBlank()) {
            throw new ApiException(400, "'text' is required");
        }
        if (request.text().length() > AppConfig.MAX_TEXT_LENGTH) {
            throw new ApiException(413, "Text too long (max " + AppConfig.MAX_TEXT_LENGTH + " characters)");
        }
        return new TranslationResponse(service.translate(request.text(), request.source()));
    }
}