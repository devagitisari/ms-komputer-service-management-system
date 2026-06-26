<?php
/**
 * Test script untuk Midtrans callback
 * Usage: php test-midtrans-callback.php
 */

$callback_url = 'http://localhost:8000/api/midtrans/callback';

// Sample callback data from Midtrans
$callback_data = [
    'order_id' => 'ORDER-1-' . time(),
    'status_code' => '200',
    'gross_amount' => '50000',
    'transaction_status' => 'settlement',
    'payment_type' => 'bank_transfer',
    'transaction_time' => date('Y-m-d H:i:s'),
    'signature_key' => 'dummy_signature_for_test'
];

echo "Testing Midtrans Callback...\n";
echo "URL: $callback_url\n";
echo "Data: " . json_encode($callback_data, JSON_PRETTY_PRINT) . "\n\n";

// Initialize cURL
$ch = curl_init();

curl_setopt_array($ch, [
    CURLOPT_URL => $callback_url,
    CURLOPT_POST => true,
    CURLOPT_POSTFIELDS => json_encode($callback_data),
    CURLOPT_HTTPHEADER => [
        'Content-Type: application/json',
        'Accept: application/json'
    ],
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT => 30
]);

$response = curl_exec($ch);
$http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
$curl_error = curl_error($ch);

curl_close($ch);

echo "Response Code: $http_code\n";

if ($curl_error) {
    echo "cURL Error: $curl_error\n";
} else {
    echo "Response: $response\n";
}

echo "\n--- Test Info Endpoint ---\n";
$info_response = file_get_contents($callback_url);
echo "Info Response: $info_response\n";
?>