<?php

namespace App\Providers;

use Illuminate\Support\Facades\Vite;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Render serves the site over HTTPS. Relative asset links use the
        // same address and scheme as the page the visitor opened.
        if ($this->app->isProduction()) {
            Vite::createAssetPathsUsing(fn (string $path) => '/'.ltrim($path, '/'));
        }
    }
}
