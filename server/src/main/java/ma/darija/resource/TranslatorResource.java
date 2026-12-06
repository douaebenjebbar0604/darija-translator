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

    @POST
    public Response translate(TranslationRequest request) {
        try {
            String translation = GeminiClient.translate(request.text(), request.source());
            return Response.ok(new TranslationResponse(translation)).build();
        } catch (Exception e) {
            return Response.status(Response.Status.BAD_GATEWAY)
                    .entity(new ErrorResponse(e.getMessage())).build();
        }
    }
}