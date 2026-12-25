import { useEffect, useState } from 'react';

export type CartItems = Record<string, number>;

const storageKey = 'sakura-table-cart';
const changeEvent = 'sakura-cart-change';
let fallback: CartItems = {};

// Store only dish IDs and quantities. Prices always come from the current menu.
function readCart(): CartItems {
    try {
        const raw = window.localStorage.getItem(storageKey);
        const parsed: unknown = raw ? JSON.parse(raw) : {};
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
        return Object.fromEntries(Object.entries(parsed).filter(
            ([, quantity]) => Number.isInteger(quantity) && quantity > 0 && quantity <= 20,
        ));
    } catch {
        return fallback;
    }
}

function writeCart(items: CartItems) {
    fallback = items;
    try {
        window.localStorage.setItem(storageKey, JSON.stringify(items));
    } catch {
        // The cart still works on this page if browser storage is unavailable.
    }
    window.dispatchEvent(new Event(changeEvent));
}

// Shared by the menu cards, navigation and cart page.
export function useCart() {
    const [items, setItems] = useState<CartItems>(readCart);

    useEffect(() => {
        const sync = () => setItems(readCart());
        window.addEventListener(changeEvent, sync);
        window.addEventListener('storage', sync);
        return () => {
            window.removeEventListener(changeEvent, sync);
            window.removeEventListener('storage', sync);
        };
    }, []);

    function setQuantity(id: string, quantity: number) {
        const next = { ...readCart() };
        if (quantity <= 0) delete next[id];
        else next[id] = Math.min(20, Math.floor(quantity));
        writeCart(next);
    }

    return {
        items,
        count: Object.values(items).reduce((total, quantity) => total + quantity, 0),
        add: (id: string) => setQuantity(id, (readCart()[id] ?? 0) + 1),
        setQuantity,
        remove: (id: string) => setQuantity(id, 0),
        // Remove only the submitted quantities if another tab changed the cart.
        removePurchased: (purchased: CartItems) => {
            const next = { ...readCart() };
            for (const [id, quantity] of Object.entries(purchased)) {
                const remaining = (next[id] ?? 0) - quantity;
                if (remaining > 0) next[id] = remaining;
                else delete next[id];
            }
            writeCart(next);
        },
    };
}
