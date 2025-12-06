import React, { useState, useMemo } from 'react';
import {
    format, addDays, startOfWeek, endOfWeek, eachDayOfInterval,
    isSameDay, parseISO, isToday, addWeeks, subWeeks, startOfDay
} from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useOrgData } from '../contexts/OrgContext';
import { Button } from './ui/button';
import { cn } from '../lib/utils';

export default function AgendaView({ viewMode = 'day', openTask }) {
    const { filteredItems } = useOrgData();
    const [currentDate, setCurrentDate] = useState(new Date());

    const navigate = (dir) => {
        if (viewMode === 'day') {
            setCurrentDate(prev => addDays(prev, dir));
        } else {
            setCurrentDate(prev => addWeeks(prev, dir));
        }
    };

    const jumpToToday = () => setCurrentDate(new Date());

    // Calculate range
    const days = useMemo(() => {
        if (viewMode === 'day') return [currentDate];
        // Week starts on Monday
        const start = startOfWeek(currentDate, { weekStartsOn: 1 });
        const end = endOfWeek(currentDate, { weekStartsOn: 1 });
        return eachDayOfInterval({ start, end });
    }, [currentDate, viewMode]);

    // Group items by day
    const itemsByDay = useMemo(() => {
        const map = new Map();
        days.forEach(day => map.set(format(day, 'yyyy-MM-dd'), []));

        filteredItems.forEach(item => {
            if (item.scheduled) {
                const dateStr = item.scheduled.split('T')[0];
                if (map.has(dateStr)) {
                    map.get(dateStr).push({ ...item, _date: item.scheduled, _type: 'scheduled' });
                }
            }
            if (item.deadline) {
                const dateStr = item.deadline.split('T')[0];
                if (map.has(dateStr)) {
                    const existing = map.get(dateStr).find(x => x.id === item.id);
                    if (!existing) {
                        map.get(dateStr).push({ ...item, _date: item.deadline, _type: 'deadline' });
                    }
                }
            }
        });

        map.forEach(list => {
            list.sort((a, b) => {
                const timeA = a._date.includes('T') ? a._date.split('T')[1] : '00:00';
                const timeB = b._date.includes('T') ? b._date.split('T')[1] : '00:00';
                return timeA.localeCompare(timeB);
            });
        });

        return map;
    }, [filteredItems, days]);

    const renderTaskCard = (item) => {
        const time = item._date.includes('T') ? item._date.split('T')[1] : null;
        return (
            <div
                key={item.id + item._type}
                className={cn(
                    "p-2 mb-2 rounded border-l-4 cursor-pointer hover:shadow-sm transition-all text-sm",
                    item.keyword === 'DONE'
                        ? "bg-muted/30 border-green-500/50 text-muted-foreground"
                        : "bg-card border-primary shadow-sm"
                )}
                onClick={() => openTask(item)}
            >
                <div className="flex justify-between items-center text-xs text-muted-foreground mb-1">
                    <span>{time || 'All Day'}</span>
                    <span className="uppercase text-[10px]">{item._type}</span>
                </div>
                <div className="font-medium truncate">
                    {item.keyword && (
                        <span className={cn(
                            "font-mono font-bold text-[10px] mr-1 px-1 rounded",
                            item.keyword === 'TODO' && "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400",
                            item.keyword === 'DONE' && "bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400"
                        )}>
                            {item.keyword.substring(0, 1)}
                        </span>
                    )}
                    <span className={item.keyword === 'DONE' ? "line-through" : ""}>
                        {item.title}
                    </span>
                </div>
            </div>
        );
    };

    // Views
    const renderDayView = () => (
        <div className="flex flex-col md:flex-row h-full">
            {/* Timeline Column */}
            <div className="flex-1 overflow-y-auto p-4 border-b md:border-b-0 md:border-r">
                <h3 className="text-sm font-semibold text-muted-foreground mb-4 uppercase tracking-wider">Schedule</h3>
                {itemsByDay.get(format(currentDate, 'yyyy-MM-dd'))?.length === 0 && (
                    <p className="text-muted-foreground text-sm italic">No scheduled items for today.</p>
                )}
                {itemsByDay.get(format(currentDate, 'yyyy-MM-dd'))?.map(item => renderTaskCard(item))}
            </div>
            {/* Todo Column (All TODOs) */}
            <div className="flex-1 overflow-y-auto p-4 bg-muted/5">
                <h3 className="text-sm font-semibold text-muted-foreground mb-4 uppercase tracking-wider">Backlog</h3>
                <div className="space-y-2">
                    {filteredItems.filter(i => i.keyword === 'TODO' && !i.scheduled && !i.deadline).map(item => (
                        <div
                            key={item.id}
                            onClick={() => openTask(item)}
                            className="p-3 bg-card border rounded shadow-sm cursor-pointer hover:shadow-md transition-all text-sm group"
                        >
                            <span className="font-mono text-xs font-bold text-red-500 mr-2 group-hover:underline">TODO</span>
                            {item.title}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );

    const renderWeekAgenda = () => (
        // Mobile: Stacked, Desktop: Grid
        <div className="flex flex-col md:grid md:grid-cols-7 h-full overflow-y-auto md:overflow-hidden">
            {days.map(day => {
                const dateKey = format(day, 'yyyy-MM-dd');
                const dayItems = itemsByDay.get(dateKey) || [];
                const isTodayDay = isToday(day);

                return (
                    <div key={dateKey} className={cn(
                        "flex flex-col border-b md:border-b-0 md:border-r min-h-[150px] md:h-full",
                        isTodayDay && "bg-primary/5"
                    )}>
                        <div className="p-2 text-center border-b bg-muted/10">
                            <div className={cn("text-xs uppercase", isTodayDay ? "text-primary font-bold" : "text-muted-foreground")}>
                                {format(day, 'EEE')}
                            </div>
                            <div className="text-lg font-bold">
                                {format(day, 'd')}
                            </div>
                        </div>
                        <div className="flex-1 p-2 overflow-y-auto custom-scrollbar">
                            {dayItems.map(item => renderTaskCard(item))}
                        </div>
                    </div>
                );
            })}
        </div>
    );

    const renderWeekList = () => (
        <div className="h-full overflow-y-auto p-4 md:p-8">
            {days.map(day => {
                const dateKey = format(day, 'yyyy-MM-dd');
                const dayItems = itemsByDay.get(dateKey) || [];
                if (dayItems.length === 0) return null;

                return (
                    <div key={dateKey} className="mb-8">
                        <h3 className={cn(
                            "text-lg font-semibold mb-4 pb-2 border-b flex items-center gap-2",
                            isToday(day) && "text-primary border-primary"
                        )}>
                            <span>{format(day, 'EEEE')}</span>
                            <span className="text-muted-foreground font-normal text-sm">{format(day, 'MMMM do')}</span>
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {dayItems.map(item => renderTaskCard(item))}
                        </div>
                    </div>
                );
            })}
            {Array.from(itemsByDay.values()).every(l => l.length === 0) && (
                <div className="text-center py-12 text-muted-foreground italic">No items scheduled for this week.</div>
            )}
        </div>
    );

    return (
        <div className="flex flex-col h-full bg-background text-foreground animate-fade-in">
            {/* Header */}
            <header className="flex items-center justify-between p-4 border-b shrink-0">
                <div className="flex items-center gap-4">
                    <h2 className="text-lg md:text-xl font-semibold truncate">
                        {viewMode === 'day' ? format(currentDate, 'MMMM do, yyyy') : `Week of ${format(days[0], 'MMM do')}`}
                    </h2>
                    <div className="flex gap-1">
                        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}><ChevronLeft size={20} /></Button>
                        <Button variant="ghost" size="icon" onClick={() => navigate(1)}><ChevronRight size={20} /></Button>
                    </div>
                    <Button variant="outline" size="sm" onClick={jumpToToday}>Today</Button>
                </div>
            </header>

            <div className="flex-1 overflow-hidden">
                {viewMode === 'day' && renderDayView()}
                {viewMode === 'week-agenda' && renderWeekAgenda()}
                {viewMode === 'week-list' && renderWeekList()}
            </div>
        </div>
    );
}
