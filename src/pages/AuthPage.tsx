import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AxiosError } from 'axios';
import { RefreshCw, ShieldCheck, Lock, Mail, User, Building2 } from 'lucide-react';
import { authApi, type CaptchaResponse } from '../features/auth/api/authApi';
import { saveAuthSession } from '../shared/api/axiosInstance'; // поправь путь до api.ts

type AuthMode = 'login' | 'register';
type UserRole = 'specialist' | 'employer';

export function AuthPage() {
    const navigate = useNavigate();

    const [mode, setMode] = useState<AuthMode>('login');
    const [role, setRole] = useState<UserRole>('specialist');

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [companyName, setCompanyName] = useState('');

    const [captcha, setCaptcha] = useState<CaptchaResponse | null>(null);
    const [captchaCode, setCaptchaCode] = useState('');
    const [captchaLoading, setCaptchaLoading] = useState(false);

    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const loadCaptcha = async () => {
        setCaptchaLoading(true);
        try {
            const data = await authApi.getCaptcha();
            setCaptcha(data);
            setCaptchaCode('');
        } catch {
            setError('Не удалось загрузить капчу. Проверьте, запущен ли сервер.');
        } finally {
            setCaptchaLoading(false);
        }
    };

    useEffect(() => {
        if (
            localStorage.getItem('accessToken') &&
            localStorage.getItem('scoutly_authenticated') === 'true'
        ) {
            const savedRole = localStorage.getItem('scoutly_role');
            navigate(savedRole === 'employer' ? '/dashboard' : '/vacancies', {
                replace: true,
            });
            return;
        }
        loadCaptcha();
    }, [navigate]);

    const handleSwitchMode = (nextMode: AuthMode) => {
        setMode(nextMode);
        setError(null);
        loadCaptcha();
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!captcha) return;

        setSubmitting(true);
        setError(null);

        try {
            const session =
                mode === 'login'
                    ? await authApi.login({
                        email,
                        password,
                        captchaId: captcha.captchaId,
                        captchaCode,
                    })
                    : await authApi.register({
                        email,
                        password,
                        role,
                        captchaId: captcha.captchaId,
                        captchaCode,
                        firstName: role === 'specialist' ? firstName : null,
                        lastName: role === 'specialist' ? lastName : null,
                        companyName: role === 'employer' ? companyName : null,
                        companyId: null,
                    });

            saveAuthSession(session);
            navigate(session.role === 'employer' ? '/dashboard' : '/vacancies', {
                replace: true,
            });
        } catch (err) {
            const axiosErr = err as AxiosError<{ message?: string }>;
            setError(
                axiosErr.response?.data?.message ||
                'Ошибка авторизации. Проверьте введённые данные.'
            );
            // Одноразовая капча сгорела при попытке — запрашиваем новую
            await loadCaptcha();
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-10">
            <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8">
                <div className="flex items-center gap-2 text-[#1F4E79] text-xs font-bold uppercase tracking-wider mb-2">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Защищённый вход в Scoutly</span>
                </div>

                <h1 className="text-2xl font-extrabold text-slate-900 mb-1">
                    {mode === 'login' ? 'Вход в аккаунт' : 'Создание аккаунта'}
                </h1>
                <p className="text-sm text-slate-500 mb-6">
                    {mode === 'login'
                        ? 'Введите email, пароль и код с картинки'
                        : 'Выберите роль и заполните данные профиля'}
                </p>

                <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl mb-6">
                    <button
                        type="button"
                        onClick={() => handleSwitchMode('login')}
                        className={`py-2 text-xs font-bold rounded-lg transition-colors ${
                            mode === 'login'
                                ? 'bg-white text-[#1F4E79] shadow-sm'
                                : 'text-slate-600 hover:text-slate-900'
                        }`}
                    >
                        Вход
                    </button>
                    <button
                        type="button"
                        onClick={() => handleSwitchMode('register')}
                        className={`py-2 text-xs font-bold rounded-lg transition-colors ${
                            mode === 'register'
                                ? 'bg-white text-[#1F4E79] shadow-sm'
                                : 'text-slate-600 hover:text-slate-900'
                        }`}
                    >
                        Регистрация
                    </button>
                </div>

                {error && (
                    <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-[#A80036]">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    {mode === 'register' && (
                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                Роль в системе
                            </label>
                            <div className="grid grid-cols-2 gap-2">
                                <button
                                    type="button"
                                    onClick={() => setRole('specialist')}
                                    className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border text-xs font-semibold transition-colors ${
                                        role === 'specialist'
                                            ? 'border-[#1F4E79] bg-[#1F4E79]/5 text-[#1F4E79]'
                                            : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                                    }`}
                                >
                                    <User className="w-3.5 h-3.5" />
                                    Соискатель
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setRole('employer')}
                                    className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border text-xs font-semibold transition-colors ${
                                        role === 'employer'
                                            ? 'border-[#1F4E79] bg-[#1F4E79]/5 text-[#1F4E79]'
                                            : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                                    }`}
                                >
                                    <Building2 className="w-3.5 h-3.5" />
                                    Работодатель
                                </button>
                            </div>
                        </div>
                    )}

                    {mode === 'register' && role === 'specialist' && (
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1">
                                    Имя
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={firstName}
                                    onChange={(e) => setFirstName(e.target.value)}
                                    placeholder="Иван"
                                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1F4E79]"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1">
                                    Фамилия
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={lastName}
                                    onChange={(e) => setLastName(e.target.value)}
                                    placeholder="Петров"
                                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1F4E79]"
                                />
                            </div>
                        </div>
                    )}

                    {mode === 'register' && role === 'employer' && (
                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">
                                Название компании
                            </label>
                            <input
                                type="text"
                                required
                                value={companyName}
                                onChange={(e) => setCompanyName(e.target.value)}
                                placeholder="ООО ТехноСкаут"
                                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1F4E79]"
                            />
                        </div>
                    )}

                    <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                            Email
                        </label>
                        <div className="relative">
                            <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="user@scoutly.ru"
                                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1F4E79]"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                            Пароль
                        </label>
                        <div className="relative">
                            <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Минимум 8 символов (A-z, 0-9)"
                                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1F4E79]"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                            Проверка безопасности
                        </label>
                        <div className="flex items-center gap-2 mb-2">
                            <div className="h-14 w-[180px] rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-center overflow-hidden shrink-0">
                                {captcha ? (
                                    <img
                                        src={captcha.imageDataUrl}
                                        alt="Капча"
                                        className="w-full h-full object-contain select-none"
                                    />
                                ) : (
                                    <span className="text-xs text-slate-400">
                                        Загрузка...
                                    </span>
                                )}
                            </div>
                            <button
                                type="button"
                                onClick={loadCaptcha}
                                disabled={captchaLoading}
                                className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors"
                                title="Обновить картинку"
                            >
                                <RefreshCw
                                    className={`w-3.5 h-3.5 ${
                                        captchaLoading ? 'animate-spin' : ''
                                    }`}
                                />
                                Обновить
                            </button>
                        </div>

                        <input
                            type="text"
                            required
                            maxLength={5}
                            value={captchaCode}
                            onChange={(e) =>
                                setCaptchaCode(e.target.value.toUpperCase())
                            }
                            placeholder="Введите 5 символов с картинки"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono tracking-widest uppercase focus:outline-none focus:border-[#1F4E79]"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={submitting || !captcha}
                        className="w-full py-2.5 px-4 rounded-xl bg-[#1F4E79] hover:bg-[#173b5c] disabled:opacity-50 text-white text-sm font-bold transition-colors shadow-sm"
                    >
                        {submitting
                            ? 'Проверка...'
                            : mode === 'login'
                                ? 'Войти'
                                : 'Зарегистрироваться'}
                    </button>
                </form>
            </div>
        </div>
    );
}