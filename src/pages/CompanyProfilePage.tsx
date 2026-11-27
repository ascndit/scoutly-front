import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    Building2,
    Globe,
    MapPin,
    Mail,
    Phone,
    Briefcase,
    Plus,
    Pencil,
    Check,
    X,
} from 'lucide-react';
import { useVacanciesQuery } from '../features/vacancies/api/vacanciesApi';
import {
    useCompanyQuery,
    useUpdateCompanyMutation,
} from '../features/companies/api/companiesApi';

export function CompanyProfilePage() {
    const companyId = Number(localStorage.getItem('scoutly_company_id') || '0');
    const fallbackName =
        localStorage.getItem('scoutly_display_name') || 'Компания';

    const { data: company, isLoading } = useCompanyQuery(companyId);
    const updateMutation = useUpdateCompanyMutation();

    const { data: rawVacancies = [] } = useVacanciesQuery();
    const vacancies = rawVacancies as Array<{
        id: number;
        title: string;
        companyId?: number;
        companyName?: string;
        city?: string | null;
        workFormat?: string | null;
        salaryFrom?: number | null;
    }>;

    const [isEditing, setIsEditing] = useState(false);
    const [name, setName] = useState('');
    const [industry, setIndustry] = useState('');
    const [city, setCity] = useState('');
    const [website, setWebsite] = useState('');
    const [contactEmail, setContactEmail] = useState('');
    const [contactPhone, setContactPhone] = useState('');
    const [description, setDescription] = useState('');

    const handleStartEdit = () => {
        setName(company?.name ?? fallbackName);
        setIndustry(company?.industry ?? '');
        setCity(company?.city ?? '');
        setWebsite(company?.website ?? '');
        setContactEmail(company?.contactEmail ?? '');
        setContactPhone(company?.contactPhone ?? '');
        setDescription(company?.description ?? '');
        setIsEditing(true);
    };

    const displayCompanyName = company?.name || fallbackName;

    const companyVacancies = useMemo(
        () =>
            vacancies.filter((v) =>
                v.companyId != null
                    ? v.companyId === companyId
                    : (v.companyName ?? '').toLowerCase() ===
                    displayCompanyName.toLowerCase()
            ),
        [vacancies, companyId, displayCompanyName]
    );

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!companyId || !name.trim()) return;

        await updateMutation.mutateAsync({
            id: companyId,
            name: name.trim(),
            industry: industry.trim() || null,
            city: city.trim() || null,
            website: website.trim() || null,
            contactEmail: contactEmail.trim() || null,
            contactPhone: contactPhone.trim() || null,
            description: description.trim() || null,
        });
        setIsEditing(false);
    };

    if (isLoading) {
        return (
            <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
                <div className="h-64 rounded-2xl bg-slate-200/70 animate-pulse" />
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
                {!isEditing ? (
                    <>
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                            <div className="flex items-start gap-4">
                                <div className="w-14 h-14 rounded-2xl bg-[#1F4E79] text-white flex items-center justify-center shrink-0">
                                    <Building2 className="w-7 h-7" />
                                </div>
                                <div>
                                    <h1 className="text-2xl font-bold text-slate-900">
                                        {displayCompanyName}
                                    </h1>
                                    <p className="text-sm font-medium text-slate-600 mt-0.5">
                                        {company?.industry || 'Отрасль не указана'}
                                    </p>

                                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 mt-2">
                                        <span className="flex items-center gap-1">
                                            <MapPin className="w-3.5 h-3.5" />
                                            {company?.city || 'Локация не указана'}
                                        </span>
                                        {company?.website && (
                                            <a
                                                href={company.website}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="flex items-center gap-1 text-[#1F4E79] hover:underline"
                                            >
                                                <Globe className="w-3.5 h-3.5" />
                                                {company.website}
                                            </a>
                                        )}
                                        {company?.contactEmail && (
                                            <span className="flex items-center gap-1">
                                                <Mail className="w-3.5 h-3.5" />
                                                {company.contactEmail}
                                            </span>
                                        )}
                                        {company?.contactPhone && (
                                            <span className="flex items-center gap-1">
                                                <Phone className="w-3.5 h-3.5" />
                                                {company.contactPhone}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                                <button
                                    type="button"
                                    onClick={handleStartEdit}
                                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-sm font-semibold hover:bg-slate-50 transition-colors"
                                >
                                    <Pencil className="w-4 h-4" />
                                    Редактировать
                                </button>

                                <Link
                                    to="/vacancies/create"
                                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#A80036] text-white text-sm font-semibold hover:bg-[#8a002c] transition-colors"
                                >
                                    <Plus className="w-4 h-4" />
                                    Разместить вакансию
                                </Link>
                            </div>
                        </div>

                        <div className="pt-4 border-t border-slate-100">
                            <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                                О компании
                            </h2>
                            <p className="text-sm text-slate-700 leading-relaxed">
                                {company?.description ||
                                    'Описание компании пока не заполнено. Нажмите «Редактировать», чтобы рассказать о команде и продуктах.'}
                            </p>
                        </div>
                    </>
                ) : (
                    <form onSubmit={handleSave} className="space-y-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-bold text-slate-900">
                                Редактирование профиля компании
                            </h2>
                            <button
                                type="button"
                                onClick={() => setIsEditing(false)}
                                className="p-1.5 text-slate-400 hover:text-slate-600"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    Название компании
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:border-[#1F4E79] focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    Отрасль
                                </label>
                                <input
                                    type="text"
                                    value={industry}
                                    onChange={(e) => setIndustry(e.target.value)}
                                    placeholder="Например: FinTech, Enterprise SaaS"
                                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:border-[#1F4E79] focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    Город / формат
                                </label>
                                <input
                                    type="text"
                                    value={city}
                                    onChange={(e) => setCity(e.target.value)}
                                    placeholder="Москва / Remote"
                                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:border-[#1F4E79] focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    Сайт
                                </label>
                                <input
                                    type="url"
                                    value={website}
                                    onChange={(e) => setWebsite(e.target.value)}
                                    placeholder="https://example.ru"
                                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:border-[#1F4E79] focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    Контактный Email
                                </label>
                                <input
                                    type="email"
                                    value={contactEmail}
                                    onChange={(e) => setContactEmail(e.target.value)}
                                    placeholder="hr@example.ru"
                                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:border-[#1F4E79] focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    Контактный телефон
                                </label>
                                <input
                                    type="text"
                                    value={contactPhone}
                                    onChange={(e) => setContactPhone(e.target.value)}
                                    placeholder="+7 (999) 000-00-00"
                                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:border-[#1F4E79] focus:outline-none"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                                О компании
                            </label>
                            <textarea
                                rows={4}
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="Опишите стек, продукты и культуру компании..."
                                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:border-[#1F4E79] focus:outline-none"
                            />
                        </div>

                        <div className="flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setIsEditing(false)}
                                className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                            >
                                Отмена
                            </button>
                            <button
                                type="submit"
                                disabled={updateMutation.isPending}
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1F4E79] text-white text-sm font-semibold hover:bg-[#173b5c] disabled:opacity-50"
                            >
                                <Check className="w-4 h-4" />
                                {updateMutation.isPending ? 'Сохранение...' : 'Сохранить'}
                            </button>
                        </div>
                    </form>
                )}
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Briefcase className="w-4 h-4 text-[#1F4E79]" />
                    Открытые вакансии ({companyVacancies.length})
                </h2>

                {companyVacancies.length === 0 ? (
                    <p className="text-sm text-slate-500">
                        У компании «{displayCompanyName}» пока нет открытых вакансий.
                    </p>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {companyVacancies.map((v) => (
                            <Link
                                key={v.id}
                                to={`/vacancies/${v.id}/edit`}
                                className="p-4 rounded-xl border border-slate-200 hover:border-[#1F4E79] transition-colors flex items-center justify-between gap-3 group"
                            >
                                <div>
                                    <div className="font-bold text-sm text-slate-900 group-hover:text-[#1F4E79] transition-colors">
                                        {v.title}
                                    </div>
                                    <div className="text-xs text-slate-500 mt-0.5">
                                        {v.city ?? 'Город не указан'} • {v.workFormat ?? 'Remote'}
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                    {v.salaryFrom && (
                                        <span className="text-xs font-bold text-emerald-700">
                                            от {v.salaryFrom.toLocaleString('ru-RU')} ₽
                                        </span>
                                    )}
                                    <Pencil className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#1F4E79]" />
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}