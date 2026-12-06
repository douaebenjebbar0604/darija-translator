package ma.darija.config;

/** Single place where configuration is read from environment variables. */
public final class AppConfig {
    public static final String PORT = env("PORT", "8080");
    public static final String GEMINI_API_KEY = System.getenv("GEMINI_API_KEY");
    public static final String GEMINI_MODEL = env("GEMINI_MODEL", "gemini-3.5-flash-lite");
    public static final String API_USER = env("API_USER", "admin");
    public static final String API_PASS = env("API_PASS", "changeme");
    public static final int MAX_TEXT_LENGTH = 5000;

    private AppConfig() {}

    private static String env(String key, String fallback) {
        String v = System.getenv(key);
        return (v == null || v.isBlank()) ? fallback : v;
    }
}