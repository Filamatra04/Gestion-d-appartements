<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Logs pour déboguer
error_log("=== reset-password.php appelé ===");
error_log("Méthode: " . $_SERVER['REQUEST_METHOD']);

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/MailHelper.php';

$input = file_get_contents('php://input');
error_log("Données reçues: " . $input);

$data = json_decode($input, true);

if (!$data) {
    error_log("Erreur: JSON invalide");
    echo json_encode([
        'success' => false,
        'message' => 'Données JSON invalides'
    ]);
    exit();
}

$action = $data['action'] ?? '';
error_log("Action: " . $action);

try {
    $db = getDB();
    error_log("Connexion DB établie");
    
    // ACTION 1: Demander un code
    if ($action === 'forgot') {
        $email = trim($data['email'] ?? '');
        error_log("Email reçu: " . $email);
        
        if (empty($email)) {
            echo json_encode(['success' => false, 'message' => 'Email requis']);
            exit();
        }
        
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            echo json_encode(['success' => false, 'message' => 'Email invalide']);
            exit();
        }
        
        // Vérifier si l'email existe
        $stmt = $db->prepare("SELECT id, username FROM utilisateurs WHERE email = ?");
        $stmt->execute([$email]);
        
        if ($stmt->rowCount() === 0) {
            error_log("Email non trouvé: " . $email);
            echo json_encode(['success' => true, 'message' => 'Si cet email existe, un code vous a été envoyé.']);
            exit();
        }
        
        $user = $stmt->fetch();
        error_log("Utilisateur trouvé: ID=" . $user['id'] . ", username=" . $user['username']);
        
        $resetCode = sprintf("%06d", mt_rand(1, 999999));
        $resetExpires = date('Y-m-d H:i:s', strtotime('+15 minutes'));
        error_log("Code généré: " . $resetCode);
        
        // Sauvegarder le code
        $update = $db->prepare("UPDATE utilisateurs SET reset_code = ?, reset_expires = ?, reset_token = NULL WHERE id = ?");
        $update->execute([$resetCode, $resetExpires, $user['id']]);
        error_log("Code sauvegardé en BD");
        
        // Envoyer l'email
        $mailHelper = new MailHelper();
        $emailSent = $mailHelper->sendResetCode($email, $user['username'], $resetCode);
        error_log("Email envoyé: " . ($emailSent ? "OUI" : "NON"));
        
        echo json_encode([
            'success' => $emailSent,
            'message' => $emailSent ? 'Un code de réinitialisation a été envoyé à votre email.' : 'Erreur lors de l\'envoi de l\'email. Vérifiez la configuration SMTP.'
        ]);
        exit();
    }
    
    // ACTION 2: Vérifier le code
    if ($action === 'verify') {
        $email = trim($data['email'] ?? '');
        $code = trim($data['code'] ?? '');
        error_log("Vérification code: email=$email, code=$code");
        
        if (empty($email) || empty($code)) {
            echo json_encode(['success' => false, 'message' => 'Email et code requis']);
            exit();
        }
        
        $stmt = $db->prepare("SELECT id, reset_code, reset_expires FROM utilisateurs WHERE email = ?");
        $stmt->execute([$email]);
        
        if ($stmt->rowCount() === 0) {
            echo json_encode(['success' => false, 'message' => 'Code invalide']);
            exit();
        }
        
        $user = $stmt->fetch();
        error_log("Code stocké: " . $user['reset_code']);
        error_log("Expiration: " . $user['reset_expires']);
        
        if ($user['reset_code'] !== $code) {
            echo json_encode(['success' => false, 'message' => 'Code invalide']);
            exit();
        }
        
        if (strtotime('now') > strtotime($user['reset_expires'])) {
            echo json_encode(['success' => false, 'message' => 'Le code a expiré. Veuillez en demander un nouveau.']);
            exit();
        }
        
        $resetToken = bin2hex(random_bytes(32));
        $update = $db->prepare("UPDATE utilisateurs SET reset_token = ? WHERE email = ?");
        $update->execute([$resetToken, $email]);
        error_log("Token généré: " . substr($resetToken, 0, 20) . "...");
        
        echo json_encode([
            'success' => true,
            'message' => 'Code vérifié avec succès',
            'token' => $resetToken
        ]);
        exit();
    }
    
    // ACTION 3: Réinitialiser le mot de passe
    if ($action === 'reset') {
        $email = trim($data['email'] ?? '');
        $token = trim($data['token'] ?? '');
        $newPassword = $data['newPassword'] ?? '';
        error_log("Réinitialisation: email=$email");
        
        if (empty($email) || empty($token) || empty($newPassword)) {
            echo json_encode(['success' => false, 'message' => 'Tous les champs sont requis']);
            exit();
        }
        
        if (strlen($newPassword) < 6) {
            echo json_encode(['success' => false, 'message' => 'Le mot de passe doit contenir au moins 6 caractères']);
            exit();
        }
        
        $stmt = $db->prepare("SELECT id FROM utilisateurs WHERE email = ? AND reset_token = ?");
        $stmt->execute([$email, $token]);
        
        if ($stmt->rowCount() === 0) {
            echo json_encode(['success' => false, 'message' => 'Token invalide ou expiré']);
            exit();
        }
        
        $hashedPassword = password_hash($newPassword, PASSWORD_DEFAULT);
        
        $update = $db->prepare("UPDATE utilisateurs SET password = ?, reset_code = NULL, reset_token = NULL, reset_expires = NULL WHERE email = ?");
        $update->execute([$hashedPassword, $email]);
        error_log("Mot de passe réinitialisé pour: $email");
        
        echo json_encode([
            'success' => true,
            'message' => 'Mot de passe réinitialisé avec succès'
        ]);
        exit();
    }
    
    echo json_encode(['success' => false, 'message' => 'Action non reconnue']);
    
} catch (Exception $e) {
    error_log('ERREUR CRITIQUE: ' . $e->getMessage());
    error_log('Stack trace: ' . $e->getTraceAsString());
    echo json_encode([
        'success' => false,
        'message' => 'Erreur serveur: ' . $e->getMessage()
    ]);
}
?>