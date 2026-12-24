<?php

namespace App\Services;

use App\Models\Dish;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

// Read and validate the restaurant's menu in one place.
class RestaurantMenu
{
    public function publicData(): array
    {
        return [
            'allergens' => config('sakura_menu.allergens'),
            'categories' => config('sakura_menu.categories'),
            'dishes' => Dish::orderBy('sort_order')->orderBy('id')->get()->toArray(),
        ];
    }

    public function save(array $details, ?Dish $dish = null): Dish
    {
        $validated = Validator::make($details, [
            'id' => ['required', 'string', 'max:100', 'alpha_dash', Rule::unique('dishes', 'id')->ignore($dish?->id, 'id')],
            'category' => ['required', Rule::in(array_keys(config('sakura_menu.categories')))],
            'en' => ['required', 'string', 'max:160'],
            'ja' => ['required', 'string', 'max:160'],
            'price' => ['required', 'integer', 'min:0', 'max:1000000'],
            'allergens' => ['present', 'array'],
            'allergens.*' => [Rule::in(array_keys(config('sakura_menu.allergens')))],
            'ask_staff' => ['required', 'boolean'],
            'lunch_only' => ['required', 'boolean'],
            'sold_out' => ['required', 'boolean'],
            'image' => ['nullable', 'string', 'max:255'],
            'image_source' => ['nullable', 'string', 'max:255'],
            'sort_order' => ['required', 'integer', 'min:0'],
        ])->validate();

        if ($dish) {
            $dish->update($validated);

            return $dish->refresh();
        }

        return Dish::create($validated);
    }
}
