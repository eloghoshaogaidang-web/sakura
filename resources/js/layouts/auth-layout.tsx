import DishIllustration from '@/components/DishIllustration';
import { Head } from '@inertiajs/react';
import { type ReactNode } from 'react';

// Shared layout for account pages, including password recovery screens.
export default function AuthLayout({ children, title, description }: {
    children: ReactNode;
    title: string;
    description: string;
}) {
    return (
        <div className="min-h-screen bg-[#f8f1e5] text-[#382a22]">
            <Head title={title} />
            <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
                <a href="/" className="text-xl font-bold tracking-tight text-[#73392f]">桜 Sakura Table</a>
                <a href="/" className="text-sm font-semibold text-[#73392f] underline underline-offset-4">Back to home</a>
            </header>
            <main className="mx-auto grid max-w-5xl gap-6 px-5 pb-12 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)] md:items-stretch sm:px-8">
                {/* This panel introduces the restaurant on wider screens. */}
                <aside className="hidden flex-col justify-between overflow-hidden rounded-[2rem] bg-[#73392f] p-8 text-[#fffaf2] md:flex">
                    <div>
                        <p className="text-xs font-bold tracking-[0.2em] text-[#f0c7ab] uppercase">Kyoto · Japan</p>
                        <h2 className="mt-5 font-serif text-4xl leading-tight">A seat at Sakura Table.</h2>
                        <p className="mt-4 leading-7 text-[#f6dfcc]">Japanese home cooking, thoughtful hospitality and easy table reservations.</p>
                    </div>
                    <div className="mt-8 overflow-hidden rounded-2xl bg-[#e9d9c3]">
                        <DishIllustration category="mains" />
                    </div>
                </aside>
                {/* Each account form appears inside this shared, responsive card. */}
                <section className="min-w-0 rounded-[2rem] border border-[#e5d8c8] bg-[#fffaf2] p-4 sm:p-10">
                    <p className="text-xs font-bold tracking-[0.18em] text-[#8c3d31] uppercase">Sakura Table · Account</p>
                    <h1 className="mt-3 font-serif text-4xl font-semibold">{title}</h1>
                    <p className="mt-3 mb-7 leading-7 text-[#67574a]">{description}</p>
                    {children}
                </section>
            </main>
        </div>
    );
}
