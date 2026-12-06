package ma.darija.dto;

/** source is optional (e.g. "English"); the LLM auto-detects when omitted. */
public record TranslationRequest(String text, String source) {}