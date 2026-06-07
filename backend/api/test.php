<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);

require_once __DIR__ . '/../vendor/autoload.php';

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

echo "<h1>Test d'envoi d'email</h1>";

try {
    $mail = new PHPMailer(true);
    
    // Configuration SMTP
    $mail->isSMTP();
    $mail->Host = 'smtp.gmail.com';
    $mail->SMTPAuth = true;
    $mail->Username = 'emilsonfilamatra@gmail.com';
    $mail->Password = 'poac apax vxba tohc';
    $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
    $mail->Port = 587;
    $mail->SMTPDebug = 2; // Niveau de débogage
    $mail->Debugoutput = 'html';
    
    // Destinataire - REMPLACEZ PAR VOTRE EMAIL
    $mail->setFrom('emilsonfilamatra@gmail.com', 'ImmoGest');
    $mail->addAddress('emilsonfilamatra@gmail.com'); // <--- REMPLACEZ ICI
    
    $mail->Subject = 'Test de réinitialisation';
    $mail->Body = 'Votre code de réinitialisation est : <strong>123456</strong>';
    $mail->AltBody = 'Votre code de réinitialisation est : 123456';
    
    echo "Tentative d'envoi...<br>";
    
    if ($mail->send()) {
        echo "<strong style='color:green'>✅ Email envoyé avec succès !</strong>";
    } else {
        echo "<strong style='color:red'>❌ Erreur: " . $mail->ErrorInfo . "</strong>";
    }
    
} catch (Exception $e) {
    echo "<strong style='color:red'>❌ Exception: " . $e->getMessage() . "</strong>";
    echo "<br>Erreur PHPMailer: " . $mail->ErrorInfo;
}
?>