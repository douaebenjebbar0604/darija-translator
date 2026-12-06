package ma.darija;

import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;

@Path("/api/translate")
@Produces(MediaType.APPLICATION_JSON + "; charset=UTF-8")
@Consumes(MediaType.APPLICATION_JSON)
public class TranslatorResource {

    @POST
    public TranslationResponse translate(TranslationRequest request) {
        // Stub: echoes the text. Replaced by the Gemini call in step 4.
        return new TranslationResponse("[stub] " + request.text());
    }
}