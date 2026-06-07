<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once '../config/database.php';

$data = json_decode(file_get_contents('php://input'), true);

$username = trim($data['username'] ?? '');
$password = $data['password'] ?? '';
$nom = trim($data['nom'] ?? '');

// Validation
if (empty($username) || empty($password)) {
    echo json_encode([
        'success' => false,
        'message' => 'Nom d\'utilisateur et mot de passe requis'
    ]);
    exit();
}

if (strlen($password) < 6) {
    echo json_encode([
        'success' => false,
        'message' => 'Le mot de passe doit contenir au moins 6 caractères'
    ]);
    exit();
}

try {
    // Utiliser la fonction getDB() au lieu de new Database()
    $db = getDB();
    
    // Vérifier si l'utilisateur existe déjà
    $checkQuery = "SELECT id FROM utilisateurs WHERE username = :username";
    $checkStmt = $db->prepare($checkQuery);
    $checkStmt->execute([':username' => $username]);
    
    if ($checkStmt->rowCount() > 0) {
        echo json_encode([
            'success' => false,
            'message' => 'Ce nom d\'utilisateur existe déjà'
        ]);
        exit();
    }
    
    // Hacher le mot de passe
    $hashedPassword = password_hash($password, PASSWORD_DEFAULT);
    
    // Insérer le nouvel utilisateur
    $insertQuery = "INSERT INTO utilisateurs (username, password, nom, created_at) 
                    VALUES (:username, :password, :nom, NOW())";
    $insertStmt = $db->prepare($insertQuery);
    
    $result = $insertStmt->execute([
        ':username' => $username,
        ':password' => $hashedPassword,
        ':nom' => $nom ?: null
    ]);
    
    if ($result) {
        echo json_encode([
            'success' => true,
            'message' => 'Compte créé avec succès'
        ]);
    } else {
        echo json_encode([
            'success' => false,
            'message' => 'Erreur lors de la création du compte'
        ]);
    }
    
} catch (PDOException $e) {
    error_log('Erreur inscription: ' . $e->getMessage());
    echo json_encode([
        'success' => false,
        'message' => 'Erreur serveur: ' . $e->getMessage()
    ]);
}
?>