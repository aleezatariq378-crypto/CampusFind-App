
<?php
session_start();

require_once "db.php";

header("Content-Type: application/json");

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    echo json_encode([
        "success" => false,
        "message" => "Invalid request method"
    ]);
    exit;
}

$email = trim($_POST["email"] ?? "");
$password = $_POST["password"] ?? "";

if ($email === "" || $password === "") {
    echo json_encode([
        "success" => false,
        "message" => "Email and password are required"
    ]);
    exit;
}

$sql = "SELECT user_id, full_name, email, password_hash, role
        FROM users WHERE email = ?";


$stmt = $conn->prepare($sql);

$stmt->execute([$email]);
$user = $stmt->fetch(PDO::FETCH_ASSOC);

if ($user) {

    if (password_verify($password, $user["password_hash"])) {

        session_regenerate_id(true);

        $_SESSION["user_id"] = $user["user_id"];
        $_SESSION["full_name"] = $user["full_name"];
        $_SESSION["email"] = $user["email"];
        $_SESSION["role"] = $user["role"];

        echo json_encode([
            "success" => true,
            "message" => "Login successful"
        ]);

    } else {
        echo json_encode([
            "success" => false,
            "message" => "Incorrect email or password"
        ]);
    }

} else {
    echo json_encode([
        "success" => false,
        "message" => "Incorrect email or password"
    ]);
}

// mysqli_stmt_close($stmt);
// ?>
