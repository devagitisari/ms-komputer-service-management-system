<?php
require __DIR__.'/../vendor/autoload.php';
$app = require_once __DIR__.'/../bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Models\Payment;
use App\Models\Service;
use Illuminate\Support\Str;

$p = Payment::where('status', 'pending')->latest()->first();
if ($p) {
    $p->update(['status' => 'paid', 'paid_at' => now()]);
    $s = Service::find($p->id_service);
    if ($s) {
        $s->update(['pickup_token' => Str::random(40)]);
        echo "SUCCESS: Status updated for " . $s->kode_service;
    } else {
        echo "ERROR: Service not found";
    }
} else {
    echo "ERROR: No pending payment found";
}
