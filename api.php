
<?php

ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');

function odpowiedz(int $kod, array $dane): void
{
    try {
        $json = json_encode($dane, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
    } catch (JsonException $blad) {
        $kod = 500;
        $json = '{"blad":"Nie udało się przygotować odpowiedzi."}';
    }

    http_response_code($kod);
    echo $json;
    exit;
}

$metoda = $_SERVER['REQUEST_METHOD'] ?? '';

if ($metoda === 'POST') {
    session_start();

    if (empty($_SESSION['uzytkownik'])) {
        odpowiedz(401, ['blad' => 'Brak autoryzacji.']);
    }

    $typ = $_SERVER['CONTENT_TYPE'] ?? '';

    if (!preg_match('~^application/json(?:\s*;|$)~i', $typ)) {
        odpowiedz(415, ['blad' => 'Wymagany format JSON.']);
    }
}

if ($metoda !== 'GET' && $metoda !== 'POST') {
    header('Allow: GET, POST');
    odpowiedz(405, ['blad' => 'Metoda niedozwolona.']);
}

try {
    if (!is_file(__DIR__ . '/szprycha.sqlite')) {
        throw new RuntimeException('Brak bazy danych.');
    }

    require __DIR__ . '/baza.php';

    if ($metoda === 'GET') {
        $max = trim($_GET['max'] ?? '');

        if ($max !== '') {
            if (!ctype_digit($max)) {
                odpowiedz(400, ['blad' => 'Nieprawidłowa cena.']);
            }

            $z = $pdo->prepare(
                'SELECT id, nazwa, cena, popularnosc
                 FROM uslugi
                 WHERE cena <= :max
                 ORDER BY cena'
            );

            $z->execute(['max' => (int) $max]);
            $uslugi = $z->fetchAll();

        } else {
            $uslugi = $pdo->query(
                'SELECT id, nazwa, cena, popularnosc
                 FROM uslugi ORDER BY cena'
            )->fetchAll();
        }

        odpowiedz(200, $uslugi);
    }

    if ($metoda === 'POST') {
        $dane = json_decode(file_get_contents('php://input'), true);

        if (!is_array($dane)) {
            odpowiedz(400, ['blad' => 'Nieprawidłowy JSON.']);
        }

        $nazwa = is_string($dane['nazwa'] ?? null)
            ? trim($dane['nazwa'])
            : '';

        $cena = $dane['cena'] ?? null;

        if ($nazwa === '' || strlen($nazwa) > 400 ||
            !is_int($cena) || $cena <= 0) {
            odpowiedz(400, ['blad' => 'Nieprawidłowa nazwa lub cena.']);
        }

        $z = $pdo->prepare(
            'INSERT INTO uslugi (nazwa, cena)
             VALUES (:nazwa, :cena)'
        );

        $z->execute([
            'nazwa' => $nazwa,
            'cena' => $cena
        ]);

        odpowiedz(201, [
            'id' => (int) $pdo->lastInsertId(),
            'nazwa' => $nazwa,
            'cena' => $cena,
            'popularnosc' => 0
        ]);
    }

} catch (Throwable $blad) {
    error_log($blad->getMessage());
    odpowiedz(500, ['blad' => 'Błąd serwera.']);
}
