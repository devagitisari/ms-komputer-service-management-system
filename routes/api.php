<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\User\AuthController as UserAuthController;
use App\Http\Controllers\Api\User\ServiceController;
use App\Http\Controllers\Api\User\PaymentController;
use App\Http\Controllers\Api\User\ReviewController;
use App\Http\Controllers\Api\User\DeviceController;
use App\Http\Controllers\Api\User\KategoriMaintenanceController;
use App\Http\Controllers\Api\User\ProfileController;
use App\Http\Controllers\Api\User\GoogleController;

use App\Http\Controllers\Api\Technician\AuthController as TechnicianAuthController;
use App\Http\Controllers\Api\Technician\ServiceController as teknisiServiceController;
use App\Http\Controllers\Api\Technician\ReviewController as TechnicianReviewController;
use App\Http\Controllers\Api\Technician\ServiceProgressController;
use App\Http\Controllers\Api\Technician\TechNoteController;

use App\Http\Controllers\Api\Admin\AuthController as AdminAuthController;
use App\Http\Controllers\Api\Admin\ServiceController as adminServiceController;
use App\Http\Controllers\Api\Admin\ReviewController as AdminReviewController;
use App\Http\Controllers\Api\Owner\AuthController as OwnerAuthController;
use App\Http\Controllers\Api\Owner\DashboardController as OwnerDashboardController;
use App\Http\Controllers\Api\Owner\ServiceController as OwnerServiceController;
use App\Http\Controllers\Api\Owner\CustomerController as OwnerCustomerController;
use App\Http\Controllers\Api\Owner\ReviewController as OwnerReviewController;
use App\Http\Controllers\Api\Owner\ReportController as OwnerReportController;
use App\Http\Controllers\Api\Owner\KaryawanController as OwnerKaryawanController;
use App\Http\Controllers\Api\Owner\PerformaTeknisiController as OwnerPerformaTeknisiController;
use App\Http\Controllers\Api\Owner\EvaluasiController as OwnerEvaluasiController;
use App\Http\Controllers\Api\Technician\RankingController as TechnicianRankingController;
use App\Http\Controllers\Api\Admin\CustomerController;
use App\Http\Controllers\Api\Admin\QrController;
use App\Http\Controllers\Api\Admin\ReportController;
use App\Http\Controllers\Api\Admin\DashboardController;
use App\Http\Controllers\Api\Admin\SearchController;
use App\Http\Controllers\Api\Admin\TechNoteController as AdminTechNoteController;

// ================== CALLBACK TESTING ==================
Route::get('/test-callbacks', function() {
    return response()->json([
        'backend_url' => env('APP_URL'),
        'frontend_url' => env('FRONTEND_URL'),
        'callbacks' => [
            'google_oauth' => [
                'login' => env('APP_URL') . '/api/user/auth/google',
                'callback' => env('GOOGLE_REDIRECT_URI')
            ],
            'midtrans' => [
                'notification' => env('APP_URL') . '/api/midtrans/callback',
                'info' => env('APP_URL') . '/api/midtrans/callback'
            ]
        ],
        'test_links' => [
            'google_login' => '<a href="' . env('APP_URL') . '/api/user/auth/google">Test Google Login</a>',
            'midtrans_info' => '<a href="' . env('APP_URL') . '/api/midtrans/callback">Test Midtrans Info</a>'
        ]
    ]);
});

// ================== TAMBAHAN UNTUK TEST ==================
Route::get('/test-dashboard', function () {
    return response()->json([
        'message' => 'Dashboard test OK'
    ]);
});
// ========================================================


// Public routes (no auth required)
Route::get('/reviews/latest', [ReviewController::class, 'latest']);

Route::get('/test-redirect', function() {
    $frontendUrl = 'http://192.168.1.5:5173';
    return redirect($frontendUrl . '/login-success?token=test123');
});

Route::prefix('user')->group(function () {

    Route::post('/register', [UserAuthController::class, 'register']);
    Route::post('/login', [UserAuthController::class, 'login']);
    Route::post('/forgot-password', [UserAuthController::class, 'forgotPassword']);
    Route::post('/reset-password', [UserAuthController::class, 'resetPassword']);
    Route::get('/auth/google', [GoogleController::class, 'redirect']);
    Route::get('/auth/google/callback', [GoogleController::class, 'callback']);
    Route::post('/tech-notes', [TechNoteController::class, 'store']);

    Route::middleware('auth:user')->group(function () {
        Route::get('/me', [UserAuthController::class, 'me']);
        Route::post('/logout', [UserAuthController::class, 'logout']);

        Route::get('/devices', [DeviceController::class, 'index']);
        Route::get('/kategori-maintenance', [KategoriMaintenanceController::class, 'index']);

        Route::get('/services', [ServiceController::class, 'index']);
        Route::post('/services', [ServiceController::class, 'store']);
        Route::get('/services/{code}', [ServiceController::class, 'show']);
        Route::get('/services/{code}/progress', [ServiceController::class, 'progress']);
        Route::get('/services/{code}/qr', [ServiceController::class, 'qr']);
        Route::get('/history', [ServiceController::class, 'history']);

        Route::get('/payments/{id}', [PaymentController::class, 'show']);
        Route::get('/payments/{id}/pay', [PaymentController::class, 'pay']);
        Route::get('/payments/{id}/check-status', [PaymentController::class, 'checkStatus']);
        Route::get('/payments/{id}/details', [PaymentController::class, 'details']);

        Route::post('/reviews', [ReviewController::class, 'store']);
        Route::get('/reviews/{code}', [ReviewController::class, 'show']);

        Route::get('/profile', [ProfileController::class, 'show']);
        Route::put('/profile', [ProfileController::class, 'update']);
        Route::post('/profile/picture', [ProfileController::class, 'uploadPicture']);
        Route::put('/change-password', [ProfileController::class, 'changePassword']);
    });
});

Route::prefix('technician')->group(function () {
    Route::post('/login', [TechnicianAuthController::class, 'login']);

    Route::middleware('auth:technician')->group(function () {
        Route::get('/profile', [TechnicianAuthController::class, 'profile']);
        Route::put('/profile', [TechnicianAuthController::class, 'update']);
        Route::post('/profile/picture', [TechnicianAuthController::class, 'uploadPicture']);
        Route::post('/logout', [TechnicianAuthController::class, 'logout']);

        Route::get('/services', [teknisiServiceController::class, 'index']);
        Route::get('/services/{id}', [teknisiServiceController::class, 'show']);

        Route::get('/services/{id}/progress', [ServiceProgressController::class, 'index']);
        Route::post('/services/{id}/progress', [ServiceProgressController::class, 'store']);
        // 12 Juni 2026 | tmbhin ini untuk update catatan teknisi (diproses)
        Route::patch('/services/{id}/progress/catatan', [ServiceProgressController::class, 'updateProgressCatatan']);

        // ini tmbhn untuk update catatan teknisi yyaaa
        Route::patch('/services/{id}/catatan', [ServiceProgressController::class, 'updateCatatan']);

        Route::get('/notes', [TechNoteController::class, 'index']);
        Route::post('/notes', [TechNoteController::class, 'store']);
        Route::put('/notes/{id}', [TechNoteController::class, 'update']);
        Route::delete('/notes/{id}', [TechNoteController::class, 'destroy']);

        Route::get('/reviews', [TechnicianReviewController::class, 'index']);

        // ak tmbhin ini utk ranking personal teknisi sesuai bulannya
        Route::get('/ranking', [TechnicianRankingController::class, 'myRanking']);
    });
});

Route::prefix('admin')->group(function () {

    Route::post('/login', [AdminAuthController::class, 'login']);

    Route::middleware('auth:admin')->group(function () {
        Route::get('/dashboard', [DashboardController::class, 'index']);
        Route::get('/technicians', [adminServiceController::class, 'technicians']);
        Route::get('/search', [SearchController::class, 'search']);
        
        Route::get('/profile', [AdminAuthController::class, 'profile']);
        Route::put('/profile', [AdminAuthController::class, 'update']);
        Route::post('/profile/picture', [AdminAuthController::class, 'uploadPicture']);
        Route::post('/logout', [AdminAuthController::class, 'logout']);

        Route::get('/services', [adminServiceController::class, 'index']);
        Route::get('/services/{id}', [adminServiceController::class, 'show']);
        Route::patch('/services/{id}/approval', [adminServiceController::class, 'approval']);
        Route::post('/services/{id}/assign', [adminServiceController::class, 'assign']);
        Route::patch('/services/{id}/technician', [adminServiceController::class, 'updateTechnician']);
        Route::patch('/services/{id}/catatan', [adminServiceController::class, 'updateCatatan']);
        //ini yg ditambahin bwt update biaya
        Route::patch('/services/{id}/payment', [adminServiceController::class, 'updatePayment']);
        //================================
        Route::delete('/services/{id}', [adminServiceController::class, 'destroy']);

        Route::post('/qr/scan', [QrController::class, 'scan']);
        Route::post('/services/{id}/pickup', [QrController::class, 'pickup']);
        Route::get('/qr/pending', [QrController::class, 'pending']);
        Route::get('/qr/picked', [QrController::class, 'picked']);

        Route::get('/reviews', [AdminReviewController::class, 'index']);
        Route::get('/reviews/{id}', [AdminReviewController::class, 'show']);
        Route::post('/reviews/{id}/mark-testimonial', [AdminReviewController::class, 'markTestimonial']);
        Route::post('/reviews/{id}/mark-evaluation', [AdminReviewController::class, 'markEvaluation']);
        Route::get('/teknisi/{id}/rating', [AdminReviewController::class, 'technicianRating']);

        Route::get('/customers', [CustomerController::class, 'index']);
        Route::get('/customers/{id}', [CustomerController::class, 'show']);
        Route::get('/customers/{id}/services', [CustomerController::class, 'services']);

        Route::get('/tech-notes', [AdminTechNoteController::class, 'index']);
        Route::get('/tech-notes/{id}', [AdminTechNoteController::class, 'show']);

        Route::get('/reports/summary', [ReportController::class, 'summary']);
        Route::get('/reports/services', [ReportController::class, 'services']);
        Route::get('/reports/payments', [ReportController::class, 'payments']);
        Route::get('/reports/export/services', [ReportController::class, 'exportServices']);
        Route::get('/reports/export/payments', [ReportController::class, 'exportPayments']);
    });
});

// Owner routes
Route::prefix('owner')->group(function () {
    Route::post('/login', [OwnerAuthController::class, 'login']);
    
    Route::middleware('auth:owner')->group(function () {
        Route::get('/dashboard', [OwnerDashboardController::class, 'index']);
        
        Route::get('/profile', [OwnerAuthController::class, 'profile']);
        Route::put('/profile', [OwnerAuthController::class, 'update']);
        Route::post('/profile/picture', [OwnerAuthController::class, 'uploadPicture']);
        Route::post('/logout', [OwnerAuthController::class, 'logout']);

        Route::get('/services', [OwnerServiceController::class, 'index']);
        Route::get('/services/{id}', [OwnerServiceController::class, 'show']);
        Route::get('/technicians', [OwnerServiceController::class, 'technicians']);

        Route::get('/customers', [OwnerCustomerController::class, 'index']);
        Route::get('/customers/{id}', [OwnerCustomerController::class, 'show']);
        Route::get('/customers/{id}/services', [OwnerCustomerController::class, 'services']);

        Route::get('/reviews', [OwnerReviewController::class, 'index']);
        Route::get('/reviews/{id}', [OwnerReviewController::class, 'show']);
        Route::get('/teknisi/{id}/rating', [OwnerReviewController::class, 'technicianRating']);

        Route::get('/reports/summary', [OwnerReportController::class, 'summary']);
        Route::get('/reports/export/pdf', [OwnerReportController::class, 'exportPdf']);
        Route::get('/reports/export/excel', [OwnerReportController::class, 'exportExcel']);

        // aku tmbhhin ini utk laporan keuangan owner
        Route::get('/reports/omzet-per-bulan', [OwnerReportController::class, 'omzetPerBulan']);
        Route::get('/reports/breakdown-jenis', [OwnerReportController::class, 'breakdownJenis']);
        Route::get('/reports/breakdown-metode', [OwnerReportController::class, 'breakdownMetode']);
        Route::get('/reports/riwayat-transaksi', [OwnerReportController::class, 'riwayatTransaksi']);

        // update tgl 9 Juni 2026 | aku tmbhin ini utk performa Teknisi: Top 3 & Service Stats
        Route::get('/performa-teknisi/top3', [OwnerPerformaTeknisiController::class, 'top3']);
        Route::get('/performa-teknisi/service-stats', [OwnerPerformaTeknisiController::class, 'serviceStats']);
        Route::get('/teknisi/{id}/notes', [OwnerPerformaTeknisiController::class, 'technicianNotes']);

        // aku tmbhhin ini utk Data Karyawan (admin + teknisi)
        Route::get('/karyawan', [OwnerKaryawanController::class, 'index']);
        Route::post('/karyawan', [OwnerKaryawanController::class, 'store']);
        Route::put('/karyawan/{posisi}/{id}', [OwnerKaryawanController::class, 'update']);
        Route::delete('/karyawan/{posisi}/{id}', [OwnerKaryawanController::class, 'destroy']);

        // Evaluasi Bisnis
        Route::get('/evaluasi/summary', [OwnerEvaluasiController::class, 'summary']);
        Route::get('/evaluasi/rating-trend', [OwnerEvaluasiController::class, 'ratingTrend']);
        Route::get('/evaluasi/technician-ratings', [OwnerEvaluasiController::class, 'technicianRatings']);
        Route::get('/evaluasi/top-issues', [OwnerEvaluasiController::class, 'topIssues']);
    });
});

Route::get('/midtrans/callback', [PaymentController::class, 'callbackInfo']);
Route::post('/midtrans/callback', [PaymentController::class, 'callback']);
