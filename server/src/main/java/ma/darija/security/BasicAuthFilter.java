package ma.darija.security;

import jakarta.annotation.Priority;
import jakarta.ws.rs.Priorities;
import jakarta.ws.rs.container.ContainerRequestContext;
import jakarta.ws.rs.container.ContainerRequestFilter;
import jakarta.ws.rs.core.HttpHeaders;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.ext.Provider;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Base64;

/** HTTP Basic authentication. Credentials come from API_USER / API_PASS env vars. */
@Provider
@Priority(Priorities.AUTHENTICATION)
public class BasicAuthFilter implements ContainerRequestFilter {
    private static final String USER = System.getenv().getOrDefault("API_USER", "admin");
    private static final String PASS = System.getenv().getOrDefault("API_PASS", "changeme");

    @Override
    public void filter(ContainerRequestContext ctx) {
        if ("OPTIONS".equals(ctx.getMethod())) {
            return; // CORS preflight requests carry no credentials
        }
        String header = ctx.getHeaderString(HttpHeaders.AUTHORIZATION);
        if (header != null && header.startsWith("Basic ")) {
            try {
                String decoded = new String(
                        Base64.getDecoder().decode(header.substring(6)), StandardCharsets.UTF_8);
                int i = decoded.indexOf(':');
                if (i > 0 && same(decoded.substring(0, i), USER) && same(decoded.substring(i + 1), PASS)) {
                    return; // authenticated
                }
            } catch (IllegalArgumentException ignored) {
                // malformed base64 -> fall through to 401
            }
        }
        ctx.abortWith(Response.status(Response.Status.UNAUTHORIZED)
                .header(HttpHeaders.WWW_AUTHENTICATE, "Basic realm=\"Darija Translator\"")
                .build());
    }

    /** Constant-time comparison, so response timing doesn't leak how much of a password matched. */
    private static boolean same(String a, String b) {
        return MessageDigest.isEqual(
                a.getBytes(StandardCharsets.UTF_8), b.getBytes(StandardCharsets.UTF_8));
    }
}