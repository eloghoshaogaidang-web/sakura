<?php

return [
    // Set the restaurant's delivery fee in yen when its pricing is decided.
    // Zero is the local development default.
    'delivery_fee_yen' => max(0, (int) env('DELIVERY_FEE_YEN', 0)),
];
