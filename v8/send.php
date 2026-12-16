<?php
// GRÜNDECK · почтальон заявок (16.12).
// Принимает заявку с формы сайта и пересылает её в Telegram. Ключ бота здесь НЕ хранится:
// он лежит в файле .env рядом с public_html (на уровень выше папки сайта), в git и в код не попадает.
//
// .env — две строки:
//   TG_BOT_TOKEN=токен от @BotFather
//   TG_CHAT_ID=ID чата (для группы — с минусом)
//
// Ответ всегда JSON: {"ok":true} или {"ok":false,"error":"…"}.

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

function reply($ok, $error = '', $code = 200) {
    http_response_code($code);
    echo json_encode($ok ? ['ok' => true] : ['ok' => false, 'error' => $error], JSON_UNESCAPED_UNICODE);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') reply(false, 'method', 405);

// ── Ключи: сначала .env рядом с public_html (вне сайта), запасной вариант — в корне сайта (закрыт .htaccess)
function env_keys() {
    $root = rtrim($_SERVER['DOCUMENT_ROOT'] ?? __DIR__, '/');
    foreach ([dirname($root) . '/.env', $root . '/.env'] as $file) {
        if (!is_readable($file)) continue;
        $out = [];
        foreach (file($file, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $line) {
            $line = trim($line);
            if ($line === '' || $line[0] === '#' || strpos($line, '=') === false) continue;
            [$k, $v] = array_map('trim', explode('=', $line, 2));
            $out[$k] = trim($v, "\"'");
        }
        return $out;
    }
    return [];
}
$env = env_keys();
$token = $env['TG_BOT_TOKEN'] ?? '';
$chat  = $env['TG_CHAT_ID'] ?? '';
if ($token === '' || $chat === '') reply(false, 'keys', 500);

// ── Поля формы: обрезаем длину, ловушка для ботов (скрытое поле website должно быть пустым)
$in = json_decode(file_get_contents('php://input'), true);
if (!is_array($in)) $in = $_POST;
$f = function ($k, $max = 200) use ($in) { return mb_substr(trim((string)($in[$k] ?? '')), 0, $max); };
if ($f('website') !== '') reply(true);   // бот заполнил ловушку — делаем вид, что всё хорошо

$name = $f('name', 80); $tel = $f('tel', 40);
if ($name === '' || strlen(preg_replace('/\D/', '', $tel)) < 11) reply(false, 'fields', 422);

// не чаще одной заявки в 20 секунд с одного адреса
$lock = sys_get_temp_dir() . '/gd-send-' . md5($_SERVER['REMOTE_ADDR'] ?? '');
if (is_file($lock) && time() - filemtime($lock) < 20) reply(false, 'often', 429);
@touch($lock);

$h = function ($s) { return htmlspecialchars($s === '' ? '—' : $s, ENT_QUOTES, 'UTF-8'); };
$offer = $f('offer', 80); $calc = $f('calc', 160);
$text = '<b>Заявка с сайта · ' . $h($offer) . "</b>\n\n"
      . 'Имя: ' . $h($name) . "\nТелефон: " . $h($tel)
      . "\nГород: " . $h($f('city', 80)) . "\nКто: " . $h($f('who', 40))
      . ($calc !== '' ? "\nРасчёт: " . $h($calc) : '')
      . "\n\nСтраница: " . $h($f('page', 300));

$ch = curl_init('https://api.telegram.org/bot' . $token . '/sendMessage');
curl_setopt_array($ch, [
    CURLOPT_POST => true,
    CURLOPT_POSTFIELDS => http_build_query(['chat_id' => $chat, 'text' => $text, 'parse_mode' => 'HTML', 'disable_web_page_preview' => 'true']),
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT => 10,
]);
$res = curl_exec($ch);
$j = json_decode((string)$res, true);
curl_close($ch);
if (!is_array($j) || empty($j['ok'])) reply(false, 'telegram', 502);
reply(true);
