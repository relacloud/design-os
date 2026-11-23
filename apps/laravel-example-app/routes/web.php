<?php

use App\Http\Controllers\SiteController;
use Illuminate\Support\Facades\Route;

Route::get('/{path?}', SiteController::class)
    ->where('path', '.*')
    ->name('site.page');
