import InputError from '@/components/input-error';
import AuthLayout from '@/layouts/auth-layout';
import { Head, useForm } from '@inertiajs/react';
import { type FormEvent } from 'react';

type LoginForm = { email: string; password: string; remember: boolean };

const fieldStyle = 'mt-2 block w-full rounded-xl border border-[#d8c8b6] bg-white px-4 py-3 text-[#382a22]';

// The form uses the existing Laravel login action.
export default function Login({ status, canResetPassword, staff = false }: { status?: string; canResetPassword: boolean; staff?: boolean }) {
    const form = useForm<LoginForm>({ email: '', password: '', remember: false });

    function submit(event: FormEvent) {
        event.preventDefault();
        form.post(route('login'), { onFinish: () => form.reset('password') });
    }

    return (
        <AuthLayout title={staff ? "Staff sign in" : "Welcome back"} description={staff ? "Sign in with your restaurant staff account." : "Log in to your Sakura Table account."}>
            <Head title={staff ? "Staff sign in" : "Log in"} />
            {status && <p role="status" className="mb-4 text-sm text-green-800">{status}</p>}
            <form onSubmit={submit} className="space-y-5">
                <label className="block font-medium">Email address
                    <input className={fieldStyle} type="email" autoComplete="email" required value={form.data.email}
                        onChange={(e) => form.setData('email', e.target.value)} placeholder="you@example.com" />
                    <InputError message={form.errors.email} />
                </label>
                <label className="block font-medium">Password
                    <input className={fieldStyle} type="password" autoComplete="current-password" required value={form.data.password}
                        onChange={(e) => form.setData('password', e.target.value)} placeholder="Enter your password" />
                    <InputError message={form.errors.password} />
                </label>
                <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
                    <label className="flex items-center gap-2">
                        <input type="checkbox" checked={form.data.remember} onChange={(e) => form.setData('remember', e.target.checked)} />
                        Remember me
                    </label>
                    {canResetPassword && <a href={route('password.request')} className="font-semibold text-[#73392f] underline underline-offset-4">Forgot password?</a>}
                </div>
                <button disabled={form.processing} className="w-full rounded-full bg-[#73392f] px-6 py-3 font-semibold text-white hover:bg-[#592b24] disabled:opacity-50">
                    {form.processing ? 'Logging in…' : 'Log in'}
                </button>
            </form>
            {/* Visitors can register. Staff accounts are created by the restaurant. */}
            {staff ? (
                <p className="mt-6 text-center text-sm text-[#67574a]">
                    <a href={route('login')} className="font-semibold text-[#73392f] underline underline-offset-4">Visitor login</a>
                </p>
            ) : (
                <div className="mt-6 space-y-3 text-center text-sm text-[#67574a]">
                    <p>New to Sakura Table? <a href={route('register')} className="font-semibold text-[#73392f] underline underline-offset-4">Create an account</a></p>
                    <p><a href={route('staff.login')} className="font-semibold text-[#73392f] underline underline-offset-4">Staff sign in</a></p>
                </div>
            )}
        </AuthLayout>
    );
}
