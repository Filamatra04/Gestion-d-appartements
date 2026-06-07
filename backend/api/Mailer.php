<?php

use PHPMailer\PHPMailer\PHPMailer;

require 'vendor/autoload.php';

$mail = new PHPMailer(true);

$mail->isSMTP();
$mail->Host = 'smtp.gmail.com';
$mail->SMTPAuth = true;
$mail->Username = 'emilsonfilamatra@gmail.com';
$mail->Password = 'poac apax vxba tohc';
$mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
$mail->Port = 587;

$mail->setFrom('emilsonfilamatra@gmail.com', 'Mon Site');
$mail->addAddress('destinataire@gmail.com');

$mail->Subject = 'Test';
$mail->Body = 'Bonjour, ceci est un email automatique.';

$mail->send();

echo "Email envoyé avec succès";
?>