<?php

namespace App\Console\Commands;

use App\Models\Dish;
use App\Services\RestaurantMenu;
use Illuminate\Console\Command;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use function Laravel\Prompts\confirm;
use function Laravel\Prompts\multiselect;
use function Laravel\Prompts\select;
use function Laravel\Prompts\text;

class ManageDish extends Command
{
    protected $signature = 'menu:dish {--edit= : ID of an existing dish to update}';
    protected $description = 'Add or update a menu dish from the local terminal';

    public function handle(RestaurantMenu $menu): int
    {
        // The edit option loads existing values so they can be changed in place.
        $id = $this->option('edit');
        $dish = $id ? Dish::find($id) : null;
        if ($id && ! $dish) {
            $this->error('Dish not found.');

            return self::FAILURE;
        }

        $categories = collect(config('sakura_menu.categories'))->map(fn ($item) => $item['en'])->all();
        $allergens = collect(config('sakura_menu.allergens'))->map(fn ($label, $key) => ucfirst($key).' · '.$label)->all();
        $name = text('English name', default: $dish?->en ?? '', required: true);
        $details = [
            'id' => $dish?->id ?? Str::slug($name),
            'en' => $name,
            'ja' => text('Japanese name', default: $dish?->ja ?? '', required: true),
            'category' => select('Category', options: $categories, default: $dish?->category),
            'price' => text('Tax-inclusive price in yen', default: (string) ($dish?->price ?? 0), required: true),
            'allergens' => multiselect('Allergens', options: $allergens, default: $dish?->allergens ?? []),
            'ask_staff' => confirm('Does the allergen list change daily?', default: $dish?->ask_staff ?? false),
            'lunch_only' => confirm('Is this lunch only?', default: $dish?->lunch_only ?? false),
            'sold_out' => confirm('Is this sold out?', default: $dish?->sold_out ?? false),
            'image' => text('Photo path, if available', default: $dish?->image ?? '') ?: null,
            'image_source' => text('Photo source, if available', default: $dish?->image_source ?? '') ?: null,
            'sort_order' => $dish?->sort_order ?? ((int) Dish::max('sort_order') + 1),
        ];

        try {
            $saved = $menu->save($details, $dish);
        } catch (ValidationException $exception) {
            $this->error(implode(' ', $exception->validator->errors()->all()));

            return self::FAILURE;
        }

        $this->info("Saved dish: {$saved->en} ({$saved->id})");

        return self::SUCCESS;
    }
}
