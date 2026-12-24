import InputError from '@/components/input-error';
import AuthLayout from '@/layouts/auth-layout';
import { Head, useForm } from '@inertiajs/react';
import { type FormEvent } from 'react';

type RegisterForm = { name: string; email: string; password: string; password_confirmation: string };
const fieldStyle = 'mt-2 block w-full rounded-xl border border-[#d8c8b6] bg-white px-4 py-3 text-[#382a22]';

// Visitor registration uses the existing Laravel registration action.
export default function Register() {
    const form = useForm<RegisterForm>({ name: '', email: '', password: '', password_confirmation: '' });

    function submit(event: FormEvent) {
        event.preventDefault();
        form.post(route('register'), { onFinish: () => form.reset('password', 'password_confirmation') });
    }

    return (
        <AuthLayout title="Create an account" description="Join Sakura Table as a visitor. You can also book a table without an account.">
            <Head title="Sign up" />
            <form onSubmit={submit} className="space-y-4">
                <label className="block font-medium">Full name
                    <input className={fieldStyle} autoComplete="name" required value={form.data.name}
                        onChange={(e) => form.setData('name', e.target.value)} placeholder="Your name" />
                    <InputError message={form.errors.name} />
                </label>
                <label className="block font-medium">Email address
                    <input className={fieldStyle} type="email" autoComplete="email" required value={form.data.email}
                        onChange={(e) => form.setData('email', e.target.value)} placeholder="you@example.com" />
                    <InputError message={form.errors.email} />
                </label>
                <label className="block font-medium">Password
                    <input className={fieldStyle} type="password" autoComplete="new-password" required value={form.data.password}
                        onChange={(e) => form.setData('password', e.target.value)} placeholder="Create a password" />
                    <InputError message={form.errors.password} />
                </label>
                <label className="block font-medium">Confirm password
                    <input className={fieldStyle} type="password" autoComplete="new-password" required value={form.data.password_confirmation}
                        onChange={(e) => form.setData('password_confirmation', e.target.value)} placeholder="Repeat your password" />
                    <InputError message={form.errors.password_confirmation} />
                </label>
                <button disabled={form.processing} className="w-full rounded-full bg-[#73392f] px-6 py-3 font-semibold text-white hover:bg-[#592b24] disabled:opacity-50">
                    {form.processing ? 'Creating account…' : 'Create account'}
                </button>
            </form>
            <p className="mt-6 text-center text-sm text-[#67574a]">
                Already have an account? <a href={route('login')} className="font-semibold text-[#73392f] underline underline-offset-4">Log in</a>
            </p>
        </AuthLayout>
    );
}
