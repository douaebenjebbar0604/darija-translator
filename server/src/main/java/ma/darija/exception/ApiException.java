package ma.darija.exception;

/** An error that maps to an HTTP status and a JSON error body. */
public class ApiException extends RuntimeException {
    private final int status;

    public ApiException(int status, String message) {
        super(message);
        this.status = status;
    }

    public int getStatus() { return status; }
}