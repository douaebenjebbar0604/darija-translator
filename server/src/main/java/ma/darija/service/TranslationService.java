package ma.darija.service;

/** Abstraction over the translation engine. */
public interface TranslationService {
    String translate(String text, String source);
}