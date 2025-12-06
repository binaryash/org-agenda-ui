import React, { useState } from 'react';
import {
    format, startOfMonth, endOfMonth, startOfWeek, endOfWeek,
    eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths,
    isToday, parseISO
} from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useOrgData } from '../contexts/OrgContext';
import { Button } from './ui/button';
import { cn } from '../lib/utils';

export default function CalendarView({ openTask }) {
    const { filteredItems } = useOrgData();
    const [currentDate, setCurrentDate] = useState(new Date());

    const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
    const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));
    const jumpToToday = () => setCurrentDate(new Date());

    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const calendarDays = eachDayOfInterval({ start: startDate, end: endDate });

    const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    // Filter items that have dates
    const datedItems = filteredItems.filter(i => i.scheduled || i.deadline);

    const getItemsForDay = (day) => {
        return datedItems.filter(i => {
            const scheduled = i.scheduled ? parseISO(i.scheduled) : null;
            const deadline = i.deadline ? parseISO(i.deadline) : null;
            return (scheduled && isSameDay(scheduled, day)) || (deadline && isSameDay(deadline, day));
        });
    };

    return (
        <div className="flex flex-col h-full bg-background text-foreground animate-fade-in">
            {/* Header */}
            <header className="flex items-center justify-between p-4 border-b">
                <div className="flex items-center gap-4">
                    <h2 className="text-xl font-semibold">{format(currentDate, 'MMMM yyyy')}</h2>
                    <div className="flex gap-1">
                        <Button variant="ghost" size="icon" onClick={prevMonth}><ChevronLeft size={20} /></Button>
                        <Button variant="ghost" size="icon" onClick={nextMonth}><ChevronRight size={20} /></Button>
                    </div>
                    <Button variant="outline" size="sm" onClick={jumpToToday}>Today</Button>
                </div>
            </header>

            {/* Grid Container with horizontal scroll for mobile */}
            <div className="flex-1 overflow-hidden relative">
                <div className="absolute inset-0 overflow-auto">
                    <div className="min-w-[800px] h-full flex flex-col">
                        {/* Week Header */}
                        <div className="grid grid-cols-7 border-b bg-muted/20 shrink-0">
                            {weekDays.map(day => (
                                <div key={day} className="p-2 text-center text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                    {day}
                                </div>
                            ))}
                        </div>

                        {/* Grid */}
                        <div className="flex-1 grid grid-cols-7 auto-rows-fr">
                            {calendarDays.map((day) => {
                                const dayItems = getItemsForDay(day);
                                const isCurrentMonth = isSameMonth(day, monthStart);
                                const isDayToday = isToday(day);

                                return (
                                    <div key={day.toISOString()} className={cn(
                                        "border-r border-b p-1 sm:p-2 min-h-[100px] flex flex-col gap-1 transition-colors hover:bg-muted/5",
                                        !isCurrentMonth && "bg-muted/10 text-muted-foreground"
                                    )}>
                                        <div className="text-center mb-1">
                                            <span className={cn(
                                                "inline-flex w-7 h-7 items-center justify-center rounded-full text-sm",
                                                isDayToday && "bg-primary text-primary-foreground font-bold"
                                            )}>
                                                {format(day, 'd')}
                                            </span>
                                        </div>

                                        <div className="flex flex-col gap-1 overflow-y-auto custom-scrollbar">
                                            {dayItems.map((item, i) => (
                                                <div
                                                    key={i}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        openTask(item);
                                                    }}
                                                    className={cn(
                                                        "text-xs p-1 rounded border-l-2 cursor-pointer truncate shadow-sm hover:shadow-md transition-all",
                                                        item.keyword === 'DONE'
                                                            ? "bg-green-500/10 border-green-500 text-green-700 dark:text-green-300"
                                                            : "bg-primary/10 border-primary text-foreground"
                                                    )}
                                                    title={item.title}
                                                >
                                                    <span className={cn(
                                                        "inline-block mr-1 font-mono font-bold text-[10px]",
                                                        item.keyword === 'TODO' && "text-red-500",
                                                        item.keyword === 'DONE' && "text-green-500 line-through",
                                                        item.keyword === 'DOING' && "text-yellow-500",
                                                        item.keyword === 'WAITING' && "text-orange-500"
                                                    )}>
                                                        {item.keyword ? item.keyword.substring(0, 1) : ''}
                                                    </span>
                                                    <span className={item.keyword === 'DONE' ? "line-through opacity-70" : ""}>
                                                        {item.title}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
