<?php
declare(strict_types=1);

namespace Darija;

/** Client for the Darija translation REST endpoint (HTTP Basic authentication). */
final class TranslatorClient
{
    public function __construct(
        private readonly string $endpoint,
        private readonly string $user,
        private readonly string $pass,
    ) {
    }

    /** @throws TranslatorException */
    public function translate(string $text): string
    {
        $context = stream_context_create(['http' => [
            'method' => 'POST',
            'header' => "Content-Type: application/json\r\n"
                . 'Authorization: Basic ' . base64_encode($this->user . ':' . $this->pass) . "\r\n",
            'content' => json_encode(['text' => $text], JSON_UNESCAPED_UNICODE),
            'timeout' => 45,
            'ignore_errors' => true, // read the body even on 4xx/5xx
        ]]);

        $body = @file_get_contents($this->endpoint, false, $context);
        if ($body === false) {
            throw new TranslatorException(
                'Cannot reach the server at ' . $this->endpoint . '. Is it running?'
            );
        }

        $status = $this->statusCode($http_response_header ?? []);
        $data = json_decode($body, true);

        if ($status === 401) {
            throw new TranslatorException('Authentication failed (401): check API_USER and API_PASS');
        }
        if ($status !== 200) {
            throw new TranslatorException($data['error'] ?? "Server error $status");
        }
        return $data['translation'] ?? '';
    }

    /** @param string[] $headers */
    private function statusCode(array $headers): int
    {
        if (isset($headers[0]) && preg_match('#HTTP/\S+\s+(\d{3})#', $headers[0], $m)) {
            return (int) $m[1];
        }
        return 0;
    }
}