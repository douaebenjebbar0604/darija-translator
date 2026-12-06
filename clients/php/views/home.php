<?php
/** @var string $text */
/** @var string|null $result */
/** @var string|null $error */
$e = static fn (string $s): string => htmlspecialchars($s, ENT_QUOTES, 'UTF-8');
$hasResult = $result !== null && $result !== '';
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Darija Translator</title>
  <link rel="stylesheet" href="assets/css/tokens.css">
  <link rel="stylesheet" href="assets/css/app.css">
</head>
<body>
  <header class="site-header">
    <h1>Darija Translator <span class="ar" lang="ar">دارجة</span></h1>
    <p>Translate any text into Moroccan Arabic.</p>
  </header>

  <?php if ($error !== null): ?>
    <p class="notice" role="alert"><?= $e($error) ?></p>
  <?php endif; ?>

  <main class="workspace">
    <form method="post" class="panel" id="translate-form">
      <textarea name="text" aria-label="Text to translate" placeholder="Type or paste the text to translate" autofocus><?= $e($text) ?></textarea>
      <div class="bar">
        <span class="hint">Ctrl + Enter</span>
        <button class="btn primary" type="submit">Translate</button>
      </div>
    </form>

    <section class="panel result" aria-live="polite">
      <p id="output" class="output" lang="ar" dir="rtl"><?= $e($result ?? '') ?></p>
      <div class="bar">
        <button class="btn" id="copy" type="button" <?= $hasResult ? '' : 'disabled' ?>>Copy</button>
        <button class="btn" id="speak" type="button" <?= $hasResult ? '' : 'disabled' ?>>Read aloud</button>
      </div>
    </section>
  </main>

  <script src="assets/js/app.js"></script>
</body>
</html>