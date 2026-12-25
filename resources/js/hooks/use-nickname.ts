import { useEffect, useState } from 'react';

const key = 'sakura-table-nickname';
const changed = 'sakura-nickname-change';
let fallback = '';

// This preference belongs to this browser and does not sync to an account.
function readNickname(): string {
    if (typeof window === 'undefined') return '';
    try {
        return window.localStorage.getItem(key) ?? fallback;
    } catch {
        return fallback;
    }
}

export function useNickname() {
    const [nickname, setNickname] = useState(readNickname);

    // Keep the header and profile in sync, including across browser tabs.
    useEffect(() => {
        const sync = () => setNickname(readNickname());
        window.addEventListener(changed, sync);
        window.addEventListener('storage', sync);
        return () => {
            window.removeEventListener(changed, sync);
            window.removeEventListener('storage', sync);
        };
    }, []);

    function saveNickname(value: string) {
        fallback = value.trim().slice(0, 40);
        try {
            window.localStorage.setItem(key, fallback);
        } catch {
            // Keep the preference for this page session if storage is unavailable.
        }
        window.dispatchEvent(new Event(changed));
    }

    return { nickname, saveNickname };
}
