<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\MenuController;
use App\Http\Controllers\CheckoutController;
use App\Http\Controllers\FoodOrderStatusController;
use App\Http\Controllers\AdminDashboardController;
use App\Http\Controllers\BookingController;
use App\Http\Controllers\BookingCancellationController;
use Inertia\Inertia;

// Anyone can visit the home page and menu without an account.
Route::get('/', [MenuController::class, 'home'])->name('home');
Route::get('/menu', [MenuController::class, 'index'])->name('menu');
Route::get('/cart', [MenuController::class, 'cart'])->name('cart');

// A browser-local display nickname profile.
Route::get('/profile/nickname', fn () => Inertia::render('customer-profile'))->name('customer.nickname');

// Guests can submit pickup or delivery orders without an account.
Route::get('/checkout', [CheckoutController::class, 'create'])->name('checkout.create');
Route::post('/checkout', [CheckoutController::class, 'store'])->name('checkout.store');
Route::get('/checkout/confirmation', [CheckoutController::class, 'confirmation'])->name('checkout.confirmation');

// Guests can check times and reserve without signing in.
Route::get('/booking', [BookingController::class, 'create'])->name('booking.create');
Route::get('/booking/slots', [BookingController::class, 'slots'])->name('booking.slots');
Route::post('/booking', [BookingController::class, 'store'])->name('booking.store');
Route::get('/booking/confirmation', [BookingController::class, 'confirmation'])->name('booking.confirmation');

// The email link opens a review page before the guest confirms cancellation.
Route::get('/booking/cancel/{reservation}', [BookingCancellationController::class, 'show'])
    ->middleware('signed')->name('booking.cancel.show');
Route::post('/booking/cancel/{reservation}', [BookingCancellationController::class, 'cancel'])
    ->middleware('signed')->name('booking.cancel.store');

Route::middleware(['auth'])->group(function () {
    Route::get('dashboard', function () {
        return Inertia::render('dashboard');
    })->name('dashboard');
});

// This is a separate staff sign-in screen using the existing login form.
// Staff permissions and the staff dashboard are planned for the next module.
Route::get('/staff/login', fn () => Inertia::render('auth/login', [
    'staff' => true,
    'canResetPassword' => Route::has('password.request'),
]))->name('staff.login');

// Local development management tools. Staff permissions are not implemented yet.
if (app()->environment(['local', 'testing'])) {
    // Update a local order as it moves through the kitchen.
    Route::patch('/admin/orders/{order}/status', FoodOrderStatusController::class)->name('admin.orders.status');
    Route::get('/admin', [AdminDashboardController::class, 'index'])->name('admin.dashboard');
    Route::post('/admin/dishes', [AdminDashboardController::class, 'store'])->name('admin.dishes.store');
    Route::put('/admin/dishes/{dish}', [AdminDashboardController::class, 'update'])->name('admin.dishes.update');
    Route::delete('/admin/dishes/{dish}', [AdminDashboardController::class, 'destroy'])->name('admin.dishes.destroy');
}

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
