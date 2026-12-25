# Sakura Table project plan

## Version 1 modules

| Module | Scope | Status |
| --- | --- | --- |
| 1. Public home and menu | English and Japanese menu, tax-inclusive yen prices, allergens, categories and opening hours | Initial version built |
| 2. Availability | Japan-time dates, 30-minute slots, closures, 90-minute occupancy and 20-seat capacity | Initial version built |
| 3. Guest booking | Mobile form for 1–6 guests, no account, required guest details and clear errors | Initial form and confirmation screen built |
| 4. Confirmation and cancellation | Confirmation screen, email and online cancellation up to 24 hours before the booking | Initial version built |
| 5. Staff workspace | Staff login, daily booking view and dish availability controls | Planned |
| 6. Release review | Check phone layouts, booking boundaries, overlapping bookings, email delivery and privacy | Planned |

## Restaurant rules

- Open for lunch 11:30–14:30 and dinner 17:30–21:30.
- Booking starts every 30 minutes from 11:30–13:00 and 17:30–20:00.
- Closed Wednesdays and December 31 through January 3.
- Book up to 30 days ahead and at least 2 hours before the start.
- Larger parties must phone. The fictional restaurant's phone number is still to be chosen.

LINE reminders, Chinese and Korean menus, and staff menu editing are planned for later. Ordering and payments are outside the supplied version 1 brief.

## Editing the first module

- `config/sakura_menu.php` holds dish names, prices, allergens and categories.
- `app/Http/Controllers/MenuController.php` passes menu data to Inertia.
- `resources/js/pages/menu.tsx` displays the menu and language controls.
- `resources/js/components/DishIllustration.tsx` supplies original placeholder artwork.
- `resources/js/pages/home.tsx` displays the public home page.
- `resources/js/components/RestaurantHeader.tsx` holds shared navigation and language controls.
- `routes/web.php` connects the home and menu addresses to their pages.
- `resources/css/app.css` contains the starter Tailwind styles.

For a licensed photo, add its path as `image` and its source as `image_source` to the dish entry. Put the file in `public/images`. The artwork is displayed until a photo is supplied.

## Run locally

From the project folder, start the frontend development server with `npm run dev`. In a second terminal run `php artisan serve` and open the address it prints. If using Herd, link the folder with `herd link` and keep `npm run dev` running.

For a fresh checkout, install PHP dependencies with `composer install`, install frontend dependencies with `npm install`, create the local environment file from `.env.example`, generate the application key with `php artisan key:generate`, and run `php artisan migrate`. Configure mail delivery before working on confirmation emails.

The application timezone is Asia/Tokyo. The booking form is at /booking. Confirmation and cancellation are implemented.


## Booking module notes

- `resources/js/pages/book.tsx` displays dates, party size, available times and guest fields.
- `app/Services/BookingAvailability.php` calculates valid slots and checks overlapping seat use.
- `app/Http/Controllers/BookingController.php` validates submissions and saves a reservation after rechecking availability.
- `app/Models/Reservation.php` represents a saved booking.
- The booking migration creates the reservation and daily coordination tables.
- `resources/js/pages/booking-confirmation.tsx` shows the first confirmation screen.
- `tests/Feature/BookingTest.php` covers booking, closed dates, overlapping capacity and invalid details.

## What comes next

1. Configure real email delivery and verify it with the chosen mail provider.
2. Build a staff dashboard inside this same app for daily bookings and sold-out dishes.
3. Review the full flow on a phone and test simultaneous bookings and email delivery.

The starter account dashboard is separate from the planned staff workspace. Guest booking does not require an account.
## Updated priorities

- The public home, menu and booking form are available. The navigation and dish cards are shared React components.
- Booking confirmation emails and cancellation are implemented. Next, configure real email delivery and verify it.
- Then build the staff workspace for viewing bookings and marking dishes sold out.
- Add staff dish creation and editing to the workspace after the core staff functions. Include both language names, tax-inclusive price, allergens and an optional photo.
- Guest booking remains available without an account. Visitor accounts are optional. Staff accounts should be managed by the restaurant.
- The existing starter login and registration pages have not yet been separated into visitor and staff experiences.
## Testing confirmation emails

- The local environment currently uses `MAIL_MAILER=log`. Book a table and inspect `storage/logs/laravel.log` for the rendered email and cancellation link.
- Log mode does not deliver mail to a real inbox. Configure your mail provider in the local `.env` file when ready and clear cached configuration with `php artisan config:clear`.
- If a real mail send fails, the booking remains saved. Retry pending confirmations with `php artisan bookings:send-confirmations`.
- Online cancellation closes 24 hours before the Japan-time booking start. Cancelled bookings no longer count toward capacity.
- The confirmation email, cancellation review and cancellation result support English and Japanese.
## Account screen and ordering updates

- Modern visitor login, registration and a separate staff sign-in screen share the Sakura Table design.
- Staff sign-in currently uses the existing login action. Staff account administration, staff permissions and the restaurant dashboard remain unfinished.
- Visitors can book without an account. Staff accounts should be created by the restaurant administrator.
- Keep the menu available on its own page. Consider a shorter homepage with a restaurant introduction, hours, a booking link and a small selection of featured dishes.
- Future ordering module — make dishes selectable, add a cart, and support pickup or delivery. Decide delivery areas, fees, order status and payment options before implementation.
## Homepage and dashboard preview

- The homepage now shows three featured dishes, opening hours, booking links and a shared footer.
- The separate menu page lists all dishes with category filters and the same footer.
- The sample dashboard preview was removed. A live staff dashboard is still unfinished.
- Staff account approval and the live staff dashboard remain unfinished.
## Database menu management

- The original 13 dishes have been copied into the `dishes` database table.
- The home and menu pages now read dishes from the database through `app/Services/RestaurantMenu.php`.
- For local editing, run `php artisan menu:dish` to add a dish or `php artisan menu:dish --edit=fried-chicken` to edit one.
- The command asks for English and Japanese names, category, price, allergens, availability and optional photo details.
- The original menu configuration supplies the category and allergen labels and the initial migration data.
- Staff-only web management, account administration and the live booking dashboard remain unfinished.
## Local management dashboard

- Open `/admin` on the local Herd site to add, edit and remove dishes, change sold-out status, and view daily reservation summaries.
- Changes to dishes are saved in the database and appear on the public menu.
- Reservation summaries omit guest names and email addresses.
- The local dashboard has no staff approval or staff permissions. Its routes are enabled only in local and testing environments. Do not use it as a public production dashboard.
## Pickup and delivery checkout

- Add dishes from the menu to the cart, then continue to checkout.
- Choose pickup or delivery and enter contact details. Delivery also asks for a postal code and address.
- Laravel calculates the order total from current menu prices and saves the order and its items. The confirmation page displays the receipt.
- The local dashboard at /admin has an Orders tab showing saved order summaries.
- Set DELIVERY_FEE_YEN in .env to the desired whole-yen delivery fee. The default is 0. Run php artisan config:clear after changing it.
- Orders start as pending. Online payment, delivery zones, dispatch and order notification emails are not included yet.

## Order confirmation emails

- New checkouts send an English or Japanese receipt after the order is saved.
- The receipt shows the order number, fulfillment method, saved items and totals.
- If mail fails, the order stays saved. Run php artisan orders:send-confirmations to retry unsent receipts.
- Existing orders are not automatically emailed.
- MAIL_MAILER=log writes messages to the Laravel log for local testing. It does not deliver to an inbox.
- Configure a real mail provider and sender in Render before expecting actual email delivery. Log-mode receipts are marked processed and will not be retried automatically.