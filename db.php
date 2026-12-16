
<?php

$host = "127.0.0.1";
$dbname = "campusfind_db";
$username = "root";
$password = "CampusFind@2026";

try {

    $conn = new PDO(
        "mysql:host=$host;dbname=$dbname;charset=utf8mb4",
        $username,
        $password
    );

    $conn->setAttribute(
        PDO::ATTR_ERRMODE,
        PDO::ERRMODE_EXCEPTION
    );

} catch (PDOException $e) {

    die("Database Connection Failed: " . $e->getMessage());

}

?>
