<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../middleware/cors.php';
require_once __DIR__ . '/../middleware/auth.php';

setCorsHeaders();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') sendResponse(false,'Méthode non autorisée',null,405);

$body     = getRequestBody();
$username = trim($body['username'] ?? '');
$password = trim($body['password'] ?? '');

if (empty($username) || empty($password)) sendResponse(false,'Identifiants requis',null,400);

try {
    $pdo  = getDB();
    $stmt = $pdo->prepare("SELECT id, username, password, nom FROM utilisateurs WHERE username = ?");
    $stmt->execute([$username]);
    $user = $stmt->fetch();

    if (!$user || !password_verify($password, $user['password'])) {
        sendResponse(false,'Identifiants incorrects. Vérifiez votre nom d\'utilisateur et votre mot de passe.',null,401);
    }

    $token = generateToken($user['id'], $user['username']);
    sendResponse(true,'Connexion réussie',[
        'token' => $token,
        'user'  => ['id'=>$user['id'],'username'=>$user['username'],'nom'=>$user['nom']],
    ]);
} catch (PDOException $e) {
    sendResponse(false,'Erreur serveur',null,500);
}
