<?php
if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $to = "info@townbell.in";  
    $subject = "New Contact Form Submission - Townbell";

    $name = $_POST["name"];
    $phone = $_POST["phone"];
    $email = $_POST["email"];
    $message = $_POST["message"];

    $headers = "From: ".$email."\r\n";
    $headers .= "Reply-To: ".$email."\r\n";
    $headers .= "Content-Type: text/plain; charset=UTF-8\r\n";

    $body = "You have received a new message from your website contact form.\n\n".
            "Name: $name\n".
            "Phone: $phone\n".
            "Email: $email\n".
            "Message:\n$message\n";

    if (mail($to, $subject, $body, $headers)) {
        echo "success";
    } else {
        http_response_code(500);
        echo "error";
    }
}
?>
