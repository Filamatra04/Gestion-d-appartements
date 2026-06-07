<?php
function verifyToken(): array {
    $headers = getallheaders();
    $auth = $headers['Authorization'] ?? $headers['authorization'] ?? '';
    if (empty($auth) || !str_starts_with($auth, 'Bearer ')) {
        http_response_code(401);
        echo json_encode(['success'=>false,'message'=>'Token manquant ou invalide']);
        exit;
    }
    $token   = substr($auth, 7);
    $decoded = base64_decode($token, true);
    if (!$decoded) { http_response_code(401); echo json_encode(['success'=>false,'message'=>'Token invalide']); exit; }
    $data = json_decode($decoded, true);
    if (!$data || !isset($data['user_id'], $data['exp'])) {
        http_response_code(401); echo json_encode(['success'=>false,'message'=>'Token malformé']); exit;
    }
    if (time() > $data['exp']) {
        http_response_code(401); echo json_encode(['success'=>false,'message'=>'Session expirée, reconnectez-vous']); exit;
    }
    return $data;
}

function generateToken(int $userId, string $username): string {
    $payload = [
        'user_id'  => $userId,
        'username' => $username,
        'exp'      => time() + 86400,
        'iat'      => time(),
    ];
    return base64_encode(json_encode($payload));
}
