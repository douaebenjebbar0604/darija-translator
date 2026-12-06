package ma.darija;

import jakarta.inject.Singleton;
import java.net.URI;
import ma.darija.config.AppConfig;
import ma.darija.service.GeminiTranslationService;
import ma.darija.service.TranslationService;
import org.glassfish.grizzly.http.server.HttpServer;
import org.glassfish.hk2.utilities.binding.AbstractBinder;
import org.glassfish.jersey.grizzly2.httpserver.GrizzlyHttpServerFactory;
import org.glassfish.jersey.jackson.JacksonFeature;
import org.glassfish.jersey.server.ResourceConfig;

public class Main {
    public static void main(String[] args) {
        ResourceConfig config = new ResourceConfig()
                .packages("ma.darija")
                .register(JacksonFeature.class)
                .register(new AbstractBinder() {
                    @Override
                    protected void configure() {
                        // To switch to a local LLM later, bind a different implementation here
                        bind(GeminiTranslationService.class).to(TranslationService.class).in(Singleton.class);
                    }
                });
        HttpServer server = GrizzlyHttpServerFactory.createHttpServer(
                URI.create("http://0.0.0.0:" + AppConfig.PORT + "/"), config);
        System.out.println("Server running on http://localhost:" + AppConfig.PORT);
        Runtime.getRuntime().addShutdownHook(new Thread(server::shutdownNow));
    }
}