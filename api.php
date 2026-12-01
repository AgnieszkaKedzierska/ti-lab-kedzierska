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
 
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'GET') {
    header('Allow: GET');
    odpowiedz(405, ['blad' => 'Metoda niedozwolona.']);
}
 
try {
    if (!is_file(__DIR__ . '/szprycha.sqlite')) {
        throw new RuntimeException('Brak bazy danych.');
    }
    require __DIR__ . '/baza.php';
    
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
        'SELECT id, nazwa, cena, popularnosc FROM uslugi ORDER BY cena'
    )->fetchAll();
}

odpowiedz(200, $uslugi);

} catch (Throwable $blad) {
    error_log($blad->getMessage());
    odpowiedz(500, ['blad' => 'Nie udało się pobrać cennika.']);
}