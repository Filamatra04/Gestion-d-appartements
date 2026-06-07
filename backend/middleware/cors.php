<?php
function setCorsHeaders(): void {
    $allowed = ['http://localhost:5173','http://localhost:3000','http://127.0.0.1:5173'];
    $origin  = $_SERVER['HTTP_ORIGIN'] ?? '';
    header('Access-Control-Allow-Origin: ' . (in_array($origin,$allowed) ? $origin : 'http://localhost:5173'));
    header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
    header('Access-Control-Allow-Credentials: true');
    header('Content-Type: application/json; charset=UTF-8');
    if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }
}

function getRequestBody(): array {
    return json_decode(file_get_contents('php://input'), true) ?? [];
}

function sendResponse(bool $success, string $message, mixed $data = null, int $code = 200): void {
    http_response_code($code);
    $r = ['success'=>$success,'message'=>$message];
    if ($data !== null) $r['data'] = $data;
    echo json_encode($r, JSON_UNESCAPED_UNICODE);
    exit;
}
