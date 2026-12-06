package ma.darija;

import java.net.URI;
import org.glassfish.grizzly.http.server.HttpServer;
import org.glassfish.jersey.grizzly2.httpserver.GrizzlyHttpServerFactory;
import org.glassfish.jersey.jackson.JacksonFeature;
import org.glassfish.jersey.server.ResourceConfig;

public class Main {
    public static void main(String[] args) {
        String port = System.getenv().getOrDefault("PORT", "8080");
        ResourceConfig config = new ResourceConfig()
                .packages("ma.darija")
                .register(JacksonFeature.class);
        HttpServer server = GrizzlyHttpServerFactory.createHttpServer(
                URI.create("http://0.0.0.0:" + port + "/"), config);
        System.out.println("Server running on http://localhost:" + port);
        Runtime.getRuntime().addShutdownHook(new Thread(server::shutdownNow));
    }
}