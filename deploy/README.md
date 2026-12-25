# Running Sakura Table on Render

## Build and startup

The Dockerfile builds the React assets with Node and installs Laravel with PHP 8.4. Apache serves the Laravel public directory. The startup script uses Render's PORT and applies pending database migrations before starting Apache.

## Render settings

- Service type: Web Service
- Runtime: Docker
- Dockerfile path: ./Dockerfile
- Docker command: leave blank to use the Dockerfile's default
- Root directory: leave blank if composer.json is at the repository root

Set APP_ENV to production, APP_URL to the Render service URL, DB_CONNECTION to pgsql and DB_URL to the private Neon connection string. Laravel also needs a production APP_KEY. Set these in Render's environment settings, keeping private values out of the repository.

## Neon

Create a PostgreSQL project in a nearby region and use its direct connection string for DB_URL. The initial migrations create the tables and load the starter menu. A new database will not automatically contain local orders or bookings.

## Before public launch

The management dashboard is local-only. Staff and administrator access and customer account nickname synchronization remain unfinished. Have the production access and privacy work reviewed before handling real customer data. Mail delivery also needs a provider configuration for real emails.

## Verification

A full image build and a Neon connection must be tested on Docker or Render. Check Render's deployment logs for build or migration errors.
