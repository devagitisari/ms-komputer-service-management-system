<?php
require __DIR__.'/../vendor/autoload.php';
$app = require_once __DIR__.'/../bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Models\Service;

$s = Service::where('kode_service', 'SRV69FDABEDD3C09')->first();
if ($s) {
    foreach ($s->progress as $p) {
        // Since we already changed timezone to Asia/Jakarta, 
        // existing timestamps in DB (which were UTC) are now being read as WIB.
        // But the values themselves are still UTC values.
        // We need to add 7 hours to correct them.
        $p->created_at = $p->created_at->addHours(7);
        $p->save();
    }
    if ($s->payment) {
        $s->payment->paid_at = $s->payment->paid_at->addHours(7);
        $s->payment->save();
    }
    echo "SUCCESS: Time adjusted for SRV69FDABEDD3C09";
} else {
    echo "ERROR: Service not found";
}
