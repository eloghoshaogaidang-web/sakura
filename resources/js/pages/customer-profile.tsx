import RestaurantHeader, { type Language } from '@/components/RestaurantHeader';
import RestaurantFooter from '@/components/RestaurantFooter';
import { useNickname } from '@/hooks/use-nickname';
import { Head } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';

export default function CustomerProfile() {
    const [language, setLanguage] = useState<Language>('en');
    const { nickname, saveNickname } = useNickname();
    const [draft, setDraft] = useState(nickname);
    const [saved, setSaved] = useState(false);
    const ja = language === 'ja';

    // Save only the display nickname on this device.
    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        saveNickname(draft);
        setDraft(draft.trim());
        setSaved(true);
    }

    return (
        <div lang={language} className="flex min-h-screen flex-col bg-[#f8f1e5] text-[#382a22]">
            <Head title={ja ? 'お客様プロフィール' : 'Customer profile'} />
            <RestaurantHeader language={language} onLanguageChange={setLanguage} />
            <main className="mx-auto w-full max-w-xl flex-1 px-5 py-12">
                <h1 className="font-serif text-4xl font-semibold">{ja ? 'お客様プロフィール' : 'Customer profile'}</h1>
                <p className="mt-3 text-[#67574a]">{ja ? 'このブラウザーで使うニックネームを設定します。' : 'Set a nickname for this browser. It does not sync to your account or other devices.'}</p>
                <form onSubmit={submit} className="mt-6 space-y-4 rounded-2xl border border-[#e5d8c8] bg-[#fffaf2] p-6">
                    <label className="block font-semibold">{ja ? '表示名' : 'Display nickname'}
                        <input value={draft} maxLength={40} onChange={(event) => { setDraft(event.target.value); setSaved(false); }}
                            className="mt-2 block w-full rounded-xl border border-[#d8c8b6] bg-white px-4 py-3" />
                    </label>
                    <p className="text-sm text-[#67574a]">{ja ? '空欄にすると注文時に自動生成されます。' : 'Leave blank to generate a nickname at checkout.'}</p>
                    <button className="rounded-full bg-[#73392f] px-5 py-3 font-semibold text-white">{ja ? '保存' : 'Save nickname'}</button>
                    {saved && <p role="status" className="text-sm font-semibold text-[#73392f]">{ja ? '保存しました。' : 'Nickname saved on this browser.'}</p>}
                </form>
            </main>
            <RestaurantFooter language={language} />
        </div>
    );
}
