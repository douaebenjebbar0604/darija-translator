<?php
declare(strict_types=1);

namespace Darija;

/** Reads configuration from environment variables, with local defaults. */
final class Config
{
    public static function endpoint(): string
    {
        return self::env('TRANSLATOR_URL', 'http://localhost:8080/api/translate');
    }

    public static function user(): string
    {
        return self::env('API_USER', 'admin');
    }

    public static function pass(): string
    {
        return self::env('API_PASS', 'admin');
    }

    private static function env(string $key, string $default): string
    {
        $value = getenv($key);
        return ($value === false || $value === '') ? $default : $value;
    }
}