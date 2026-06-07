<?php
// backend/config/MailHelper.php
require_once __DIR__ . '/../vendor/autoload.php';

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

class MailHelper {
    private $mail;
    
    public function __construct() {
        $this->mail = new PHPMailer(true);
        $this->setup();
    }
    
    private function setup() {
        try {
            $this->mail->isSMTP();
            $this->mail->Host = 'smtp.gmail.com';
            $this->mail->SMTPAuth = true;
            $this->mail->Username = 'emilsonfilamatra@gmail.com';
            $this->mail->Password = 'poac apax vxba tohc';
            $this->mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
            $this->mail->Port = 587;
            $this->mail->setFrom('emilsonfilamatra@gmail.com', 'ImmoGest');
            $this->mail->CharSet = 'UTF-8';
            
            // Désactiver les vérifications SSL (utile pour certains serveurs)
            $this->mail->SMTPOptions = array(
                'ssl' => array(
                    'verify_peer' => false,
                    'verify_peer_name' => false,
                    'allow_self_signed' => true
                )
            );
        } catch (Exception $e) {
            error_log("Erreur configuration email: " . $e->getMessage());
        }
    }
    
    public function sendResetCode($toEmail, $username, $code) {
        try {
            $this->mail->clearAddresses();
            $this->mail->addAddress($toEmail, $username);
            $this->mail->Subject = 'Réinitialisation de votre mot de passe - ImmoGest';
            $this->mail->isHTML(true);
            $this->mail->Body = "
                <html>
                <head>
                    <style>
                        body { font-family: Arial, sans-serif; }
                        .container { max-width: 500px; margin: 0 auto; padding: 20px; }
                        .header { background: #e8a87c; color: white; padding: 20px; text-align: center; }
                        .code { font-size: 32px; font-weight: bold; color: #e8a87c; text-align: center; padding: 20px; letter-spacing: 5px; }
                    </style>
                </head>
                <body>
                    <div class='container'>
                        <div class='header'>
                            <h2>ImmoGest</h2>
                            <p>Réinitialisation du mot de passe</p>
                        </div>
                        <p>Bonjour <strong>$username</strong>,</p>
                        <p>Voici votre code de vérification :</p>
                        <div class='code'>$code</div>
                        <p>Ce code expirera dans <strong>15 minutes</strong>.</p>
                        <p>Si vous n'êtes pas à l'origine de cette demande, ignorez cet email.</p>
                        <hr>
                        <p style='font-size: 12px; color: #999;'>&copy; " . date('Y') . " ImmoGest</p>
                    </div>
                </body>
                </html>
            ";
            $this->mail->AltBody = "Bonjour $username,\n\nVotre code de réinitialisation est : $code\n\nCe code expire dans 15 minutes.\n\nSi vous n'êtes pas à l'origine de cette demande, ignorez cet email.";
            
            return $this->mail->send();
        } catch (Exception $e) {
            error_log("Erreur envoi email: " . $e->getMessage());
            return false;
        }
    }
    
    public function sendWelcomeEmail($toEmail, $username) {
        try {
            $this->mail->clearAddresses();
            $this->mail->addAddress($toEmail, $username);
            $this->mail->Subject = 'Bienvenue sur ImmoGest';
            $this->mail->isHTML(true);
            $this->mail->Body = "
                <html>
                <body>
                    <div style='max-width:500px;margin:0 auto;padding:20px;'>
                        <div style='background:#e8a87c;color:white;padding:20px;text-align:center;'>
                            <h2>ImmoGest</h2>
                            <p>Bienvenue !</p>
                        </div>
                        <div style='padding:20px;'>
                            <p>Bonjour <strong>$username</strong>,</p>
                            <p>Votre compte a été créé avec succès sur ImmoGest.</p>
                            <p>Vous pouvez maintenant vous connecter et gérer vos appartements.</p>
                            <p>Cordialement,<br>L'équipe ImmoGest</p>
                        </div>
                    </div>
                </body>
                </html>
            ";
            $this->mail->AltBody = "Bonjour $username,\n\nVotre compte a été créé avec succès sur ImmoGest.\n\nCordialement,\nL'équipe ImmoGest";
            
            return $this->mail->send();
        } catch (Exception $e) {
            error_log("Erreur envoi email bienvenue: " . $e->getMessage());
            return false;
        }
    }
}
?>