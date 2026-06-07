<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../middleware/cors.php';
require_once __DIR__ . '/../middleware/auth.php';

setCorsHeaders();
verifyToken();

$method = $_SERVER['REQUEST_METHOD'];
$pdo    = getDB();

function validateAppartement(array $d): array {
    $errors = [];
    $numApp = trim($d['numApp'] ?? '');
    $design = trim($d['design'] ?? '');
    $loyer  = $d['loyer'] ?? '';
    if (empty($numApp))          $errors[] = 'Le numéro d\'appartement est requis';
    elseif (strlen($numApp) > 50) $errors[] = 'Numéro trop long (max 50 car.)';
    if (empty($design))          $errors[] = 'La désignation est requise';
    elseif (strlen($design) > 255) $errors[] = 'Désignation trop longue (max 255 car.)';
    if ($loyer === '' || $loyer === null) $errors[] = 'Le loyer est requis';
    elseif (!is_numeric($loyer))  $errors[] = 'Le loyer doit être un nombre';
    elseif ((float)$loyer < 0)    $errors[] = 'Le loyer ne peut pas être négatif';
    return $errors;
}

switch ($method) {
    case 'GET':
        $id = $_GET['id'] ?? null;
        if ($id) {
            $st = $pdo->prepare("SELECT * FROM appartements WHERE id = ?");
            $st->execute([(int)$id]);
            $a = $st->fetch();
            if (!$a) sendResponse(false,'Appartement introuvable',null,404);
            sendResponse(true,'OK',$a);
        } else {
            $st = $pdo->query("SELECT * FROM appartements ORDER BY numApp ASC");
            sendResponse(true,'OK',$st->fetchAll());
        }
        break;

    case 'POST':
        $b = getRequestBody();
        $e = validateAppartement($b);
        if ($e) sendResponse(false,implode('. ',$e),null,422);
        $numApp = trim($b['numApp']); $design = trim($b['design']); $loyer = (float)$b['loyer'];
        $chk = $pdo->prepare("SELECT id FROM appartements WHERE numApp = ?");
        $chk->execute([$numApp]);
        if ($chk->fetch()) sendResponse(false,"Le numéro \"$numApp\" existe déjà",null,409);
        $st = $pdo->prepare("INSERT INTO appartements (numApp,design,loyer) VALUES (?,?,?)");
        if ($st->execute([$numApp,$design,$loyer])) {
            $id = $pdo->lastInsertId();
            $f = $pdo->prepare("SELECT * FROM appartements WHERE id = ?"); $f->execute([$id]);
            sendResponse(true,"✅ Appartement \"$numApp\" ajouté avec succès !",$f->fetch(),201);
        }
        sendResponse(false,"❌ Échec de l'insertion",null,500);
        break;

    case 'PUT':
        $id = $_GET['id'] ?? null;
        if (!$id) sendResponse(false,'ID requis',null,400);
        $ex = $pdo->prepare("SELECT id FROM appartements WHERE id = ?"); $ex->execute([(int)$id]);
        if (!$ex->fetch()) sendResponse(false,'Appartement introuvable',null,404);
        $b = getRequestBody();
        $e = validateAppartement($b);
        if ($e) sendResponse(false,implode('. ',$e),null,422);
        $numApp = trim($b['numApp']); $design = trim($b['design']); $loyer = (float)$b['loyer'];
        $chk = $pdo->prepare("SELECT id FROM appartements WHERE numApp = ? AND id != ?");
        $chk->execute([$numApp,(int)$id]);
        if ($chk->fetch()) sendResponse(false,"Le numéro \"$numApp\" est déjà utilisé",null,409);
        $st = $pdo->prepare("UPDATE appartements SET numApp=?,design=?,loyer=? WHERE id=?");
        if ($st->execute([$numApp,$design,$loyer,(int)$id]))
            sendResponse(true,"✅ Appartement \"$numApp\" modifié avec succès !");
        sendResponse(false,"❌ Échec de la modification",null,500);
        break;

    case 'DELETE':
        $id = $_GET['id'] ?? null;
        if (!$id) sendResponse(false,'ID requis',null,400);
        $st = $pdo->prepare("SELECT numApp FROM appartements WHERE id = ?"); $st->execute([(int)$id]);
        $a = $st->fetch();
        if (!$a) sendResponse(false,'Appartement introuvable',null,404);
        $del = $pdo->prepare("DELETE FROM appartements WHERE id = ?");
        if ($del->execute([(int)$id]))
            sendResponse(true,"✅ Appartement \"{$a['numApp']}\" supprimé avec succès !");
        sendResponse(false,"❌ Échec de la suppression",null,500);
        break;

    default:
        sendResponse(false,'Méthode non autorisée',null,405);
}
