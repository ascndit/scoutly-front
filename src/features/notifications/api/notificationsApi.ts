import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../shared/api/axiosInstance';

export interface NotificationItem {
    id: number;
    title: string;
    message: string;
    type: string;
    targetUrl: string | null;
    isRead: boolean;
    createdAt: string;
}

export const notificationsApi = {
    getMine: async () => {
        const { data } = await api.get<NotificationItem[]>('/Notifications');
        return data;
    },

    markAsRead: async (id: number) => {
        await api.patch(`/Notifications/${id}/read`);
    },

    markAllAsRead: async () => {
        await api.patch('/Notifications/read-all');
    },
};

export function useNotificationsQuery(enabled: boolean) {
    return useQuery({
        queryKey: ['notifications'],
        queryFn: notificationsApi.getMine,
        enabled,
        refetchInterval: 30_000,
    });
}

export function useMarkNotificationReadMutation() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: notificationsApi.markAsRead,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['notifications'] });
        },
    });
}

export function useMarkAllNotificationsReadMutation() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: notificationsApi.markAllAsRead,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['notifications'] });
        },
    });
}