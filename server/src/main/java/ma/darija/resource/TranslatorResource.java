package ma.darija.resource;

import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import ma.darija.dto.ErrorResponse;
import ma.darija.dto.TranslationRequest;
import ma.darija.dto.TranslationResponse;
import ma.darija.service.GeminiClient;

@Path("/api/translate")
@Produces(MediaType.APPLICATION_JSON + "; charset=UTF-8")
@Consumes(MediaType.APPLICATION_JSON)
public class TranslatorResource {

    private static final int MAX_LENGTH = 5000;

    @POST
    public Response translate(TranslationRequest request) {
        if (request == null || request.text() == null || request.text().isBlank()) {
            return error(Response.Status.BAD_REQUEST, "'text' is required");
        }
        if (request.text().length() > MAX_LENGTH) {
            return error(Response.Status.REQUEST_ENTITY_TOO_LARGE,
                    "Text too long (max " + MAX_LENGTH + " characters)");
        }
        try {
            String translation = GeminiClient.translate(request.text(), request.source());
            return Response.ok(new TranslationResponse(translation)).build();
        } catch (Exception e) {
            return error(Response.Status.BAD_GATEWAY, e.getMessage());
        }
    }

    private static Response error(Response.Status status, String message) {
        return Response.status(status).entity(new ErrorResponse(message)).build();
    }
}