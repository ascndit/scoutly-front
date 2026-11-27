import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../shared/api/axiosInstance';

export interface CompanyResponse {
    id: number;
    ownerUserId?: number;
    name: string;
    industry: string | null;
    city: string | null;
    website: string | null;
    contactEmail: string | null;
    contactPhone: string | null;
    description: string | null;
}

export interface UpdateCompanyRequest {
    id: number;
    name: string;
    industry: string | null;
    city: string | null;
    website: string | null;
    contactEmail: string | null;
    contactPhone: string | null;
    description: string | null;
}

export const companiesApi = {
    getById: async (id: number) => {
        const { data } = await api.get<CompanyResponse>(`/Companies/${id}`);
        return data;
    },

    update: async (payload: UpdateCompanyRequest) => {
        const { data } = await api.put<CompanyResponse>(
            `/Companies/${payload.id}`,
            payload
        );
        return data;
    },
};

export function useCompanyQuery(companyId: number) {
    return useQuery({
        queryKey: ['company', companyId],
        queryFn: () => companiesApi.getById(companyId),
        enabled: companyId > 0,
    });
}

export function useUpdateCompanyMutation() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: companiesApi.update,
        onSuccess: (updated) => {
            queryClient.setQueryData(['company', updated.id], updated);
            localStorage.setItem('scoutly_display_name', updated.name);
            window.dispatchEvent(new Event('scoutly-auth-change'));
        },
    });
}