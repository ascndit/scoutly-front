import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck, Circle } from 'lucide-react';
import {
    useNotificationsQuery,
    useMarkNotificationReadMutation,
    useMarkAllNotificationsReadMutation,
    type NotificationItem,
} from '../../features/notifications/api/notificationsApi';

interface NotificationsPopoverProps {
    enabled: boolean;
}

export function NotificationsPopover({ enabled }: NotificationsPopoverProps) {
    const navigate = useNavigate();
    const [open, setOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement | null>(null);

    const { data: notifications = [], isLoading } = useNotificationsQuery(enabled);
    const markReadMutation = useMarkNotificationReadMutation();
    const markAllReadMutation = useMarkAllNotificationsReadMutation();

    const unreadCount = notifications.filter((n) => !n.isRead).length;

    useEffect(() => {
        if (!open) return;

        const handleOutsideClick = (event: MouseEvent) => {
            if (
                containerRef.current &&
                !containerRef.current.contains(event.target as Node)
            ) {
                setOpen(false);
            }
        };

        document.addEventListener('mousedown', handleOutsideClick);
        return () => document.removeEventListener('mousedown', handleOutsideClick);
    }, [open]);

    const handleItemClick = async (item: NotificationItem) => {
        if (!item.isRead) {
            markReadMutation.mutate(item.id);
        }
        setOpen(false);
        if (item.targetUrl) {
            navigate(item.targetUrl);
        }
    };

    return (
        <div ref={containerRef} className="relative">
            <button
                type="button"
                onClick={() => setOpen((prev) => !prev)}
                aria-label="Уведомления"
                className="relative p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#A80036] text-white text-[10px] font-bold flex items-center justify-center shadow-sm">
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                )}
            </button>

            {open && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white border border-slate-200 shadow-xl z-50 overflow-hidden">
                    <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-slate-900">
                                Уведомления
                            </span>
                            {unreadCount > 0 && (
                                <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#1F4E79]/10 text-[#1F4E79]">
                                    {unreadCount} новых
                                </span>
                            )}
                        </div>

                        {unreadCount > 0 && (
                            <button
                                type="button"
                                disabled={markAllReadMutation.isPending}
                                onClick={() => markAllReadMutation.mutate()}
                                className="inline-flex items-center gap-1 text-xs font-semibold text-[#1F4E79] hover:underline disabled:opacity-50"
                            >
                                <CheckCheck className="w-3.5 h-3.5" />
                                Прочитать все
                            </button>
                        )}
                    </div>

                    <div className="max-h-96 overflow-y-auto divide-y divide-slate-100">
                        {isLoading ? (
                            <div className="p-6 text-center text-xs text-slate-400">
                                Загрузка уведомлений...
                            </div>
                        ) : notifications.length === 0 ? (
                            <div className="p-8 text-center text-xs text-slate-500">
                                У вас пока нет уведомлений.
                            </div>
                        ) : (
                            notifications.map((item) => (
                                <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => handleItemClick(item)}
                                    className={`w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors flex items-start gap-2.5 ${
                                        item.isRead ? 'bg-white' : 'bg-[#1F4E79]/[0.03]'
                                    }`}
                                >
                                    <div className="pt-1.5 shrink-0">
                                        <Circle
                                            className={`w-2 h-2 ${
                                                item.isRead
                                                    ? 'text-transparent'
                                                    : 'fill-[#A80036] text-[#A80036]'
                                            }`}
                                        />
                                    </div>

                                    <div className="flex-1 min-w-0 space-y-1">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="text-xs font-bold text-slate-900 truncate">
                                                {item.title}
                                            </span>
                                            <span className="text-[11px] text-slate-400 shrink-0">
                                                {new Date(item.createdAt).toLocaleString('ru-RU', {
                                                    day: '2-digit',
                                                    month: '2-digit',
                                                    hour: '2-digit',
                                                    minute: '2-digit',
                                                })}
                                            </span>
                                        </div>

                                        <p className="text-xs text-slate-600 leading-relaxed">
                                            {item.message}
                                        </p>
                                    </div>
                                </button>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}