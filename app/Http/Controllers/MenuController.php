<?php

namespace App\Http\Controllers;

use App\Services\RestaurantMenu;
use Inertia\Inertia;
use Inertia\Response;

class MenuController extends Controller
{
    // The home page receives the same menu data for its featured dishes.
    public function home(RestaurantMenu $menu): Response
    {
        return Inertia::render('home', [
            'menu' => $menu->publicData(),
        ]);
    }

    // Send the menu data to the React page through Inertia.
    public function index(RestaurantMenu $menu): Response
    {
        return Inertia::render('menu', [
            'menu' => $menu->publicData(),
        ]);
    }
    // The cart uses current menu prices and availability.
    public function cart(RestaurantMenu $menu): Response
    {
        return Inertia::render('cart', [
            'menu' => $menu->publicData(),
        ]);
    }
}
