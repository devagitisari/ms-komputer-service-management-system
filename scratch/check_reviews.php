<?php
require 'vendor/autoload.php';
$app = require 'bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();

$services = App\Models\Service::with(['payment','review'])
    ->whereIn('status', ['diambil', 'selesai'])
    ->get();

echo "=== Services eligible for review ===\n";
foreach ($services as $s) {
    echo "id_service: " . $s->id_service . "\n";
    echo "  status: " . $s->status . "\n";
    echo "  id_user: " . $s->id_user . "\n";
    echo "  payment: " . ($s->payment ? $s->payment->status : 'NONE') . "\n";
    echo "  review: " . ($s->review ? 'ALREADY REVIEWED' : 'not yet') . "\n";
    echo "---\n";
}

if ($services->isEmpty()) {
    echo "No services with status selesai/diambil found.\n";
    
    $all = App\Models\Service::select('id_service', 'status', 'id_user')->get();
    echo "\n=== All service statuses ===\n";
    foreach ($all as $s) {
        echo "id:" . $s->id_service . " status:" . $s->status . " user:" . $s->id_user . "\n";
    }
}
