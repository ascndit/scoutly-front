import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Navbar } from './widgets/Navbar/Navbar';
import { AuthPage } from './pages/AuthPage';
import { VacanciesFeedPage } from './pages/VacanciesFeedPage';
import { VacancyEditorPage } from './pages/VacancyEditorPage';
import { MyApplicationsPage } from './pages/MyApplicationsPage';
import { ProfilePage } from './pages/ProfilePage';
import { EmployerDashboardPage } from './pages/EmployerDashboardPage';
import { ScoutingWorkspacePage } from './pages/ScoutingWorkspacePage';
import { EmployerResponsesPage } from './pages/EmployerResponsesPage';
import { CompanyProfilePage } from './pages/CompanyProfilePage';
import { authApi } from './features/auth/api/authApi';
import { clearAuthSession } from './shared/api/axiosInstance'; // поправь путь до api.ts

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            refetchOnWindowFocus: false,
            retry: 1,
        },
    },
});

type UserRole = 'specialist' | 'employer';

function RequireAuth({
                         children,
                         allowedRoles,
                     }: {
    children: React.ReactNode;
    allowedRoles?: UserRole[];
}) {
    const token = localStorage.getItem('accessToken');
    const isAuthenticated =
        Boolean(token) && localStorage.getItem('scoutly_authenticated') === 'true';

    if (!isAuthenticated) {
        return <Navigate to="/auth" replace />;
    }

    const role = (localStorage.getItem('scoutly_role') as UserRole) || 'specialist';
    if (allowedRoles && !allowedRoles.includes(role)) {
        return (
            <Navigate
                to={role === 'employer' ? '/dashboard' : '/vacancies'}
                replace
            />
        );
    }

    return <>{children}</>;
}

function RootRedirect() {
    const token = localStorage.getItem('accessToken');
    const isAuthenticated =
        Boolean(token) && localStorage.getItem('scoutly_authenticated') === 'true';

    if (!isAuthenticated) {
        return <Navigate to="/auth" replace />;
    }

    const role = localStorage.getItem('scoutly_role');
    return (
        <Navigate
            to={role === 'employer' ? '/dashboard' : '/vacancies'}
            replace
        />
    );
}

function SessionBootstrap() {
    useEffect(() => {
        const token = localStorage.getItem('accessToken');
        if (!token) return;

        authApi
            .getMe()
            .then((me) => {
                localStorage.setItem('scoutly_authenticated', 'true');
                localStorage.setItem('scoutly_role', me.role);
                localStorage.setItem('scoutly_user_id', String(me.userId));
                localStorage.setItem('scoutly_display_name', me.displayName);

                if (me.specialistProfileId) {
                    localStorage.setItem(
                        'scoutly_specialist_profile_id',
                        String(me.specialistProfileId)
                    );
                }
                if (me.companyId) {
                    localStorage.setItem('scoutly_company_id', String(me.companyId));
                }

                window.dispatchEvent(new Event('scoutly-auth-change'));
            })
            .catch(() => {
                clearAuthSession();
            });
    }, []);

    return null;
}

export function App() {
    return (
        <QueryClientProvider client={queryClient}>
            <BrowserRouter>
                <SessionBootstrap />
                <div className="min-h-screen bg-slate-50 text-slate-900">
                    <Navbar />
                    <main>
                        <Routes>
                            <Route path="/" element={<RootRedirect />} />
                            <Route path="/auth" element={<AuthPage />} />

                            <Route
                                path="/vacancies"
                                element={
                                    <RequireAuth>
                                        <VacanciesFeedPage />
                                    </RequireAuth>
                                }
                            />
                            <Route
                                path="/vacancies/create"
                                element={
                                    <RequireAuth allowedRoles={['employer']}>
                                        <VacancyEditorPage />
                                    </RequireAuth>
                                }
                            />
                            <Route
                                path="/vacancies/:id/edit"
                                element={
                                    <RequireAuth allowedRoles={['employer']}>
                                        <VacancyEditorPage />
                                    </RequireAuth>
                                }
                            />
                            <Route
                                path="/my-applications"
                                element={
                                    <RequireAuth allowedRoles={['specialist']}>
                                        <MyApplicationsPage />
                                    </RequireAuth>
                                }
                            />
                            <Route
                                path="/profile"
                                element={
                                    <RequireAuth allowedRoles={['specialist']}>
                                        <ProfilePage />
                                    </RequireAuth>
                                }
                            />
                            <Route
                                path="/dashboard"
                                element={
                                    <RequireAuth allowedRoles={['employer']}>
                                        <EmployerDashboardPage />
                                    </RequireAuth>
                                }
                            />
                            <Route
                                path="/scouting"
                                element={
                                    <RequireAuth allowedRoles={['employer']}>
                                        <ScoutingWorkspacePage />
                                    </RequireAuth>
                                }
                            />
                            <Route
                                path="/responses"
                                element={
                                    <RequireAuth allowedRoles={['employer']}>
                                        <EmployerResponsesPage />
                                    </RequireAuth>
                                }
                            />
                            <Route
                                path="/company"
                                element={
                                    <RequireAuth allowedRoles={['employer']}>
                                        <CompanyProfilePage />
                                    </RequireAuth>
                                }
                            />

                            <Route path="*" element={<Navigate to="/" replace />} />
                        </Routes>
                    </main>
                </div>
            </BrowserRouter>
        </QueryClientProvider>
    );
}

export default App;