<?php
declare(strict_types=1);

use Darija\Config;
use Darija\TranslatorClient;
use Darija\TranslatorException;

// Minimal autoloader: Darija\Foo -> src/Foo.php
spl_autoload_register(static function (string $class): void {
    $prefix = 'Darija\\';
    if (strncmp($class, $prefix, strlen($prefix)) !== 0) {
        return;
    }
    $file = __DIR__ . '/../src/' . str_replace('\\', '/', substr($class, strlen($prefix))) . '.php';
    if (is_file($file)) {
        require $file;
    }
});

$text = is_string($_POST['text'] ?? null) ? trim($_POST['text']) : '';
$result = null;
$error = null;

if ($_SERVER['REQUEST_METHOD'] === 'POST' && $text !== '') {
    try {
        $client = new TranslatorClient(Config::endpoint(), Config::user(), Config::pass());
        $result = $client->translate($text);
    } catch (TranslatorException $e) {
        $error = $e->getMessage();
    }
}

require __DIR__ . '/../views/home.php';