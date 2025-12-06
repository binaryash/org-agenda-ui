import React, { useMemo } from 'react';
import { useOrgData } from '../contexts/OrgContext';
import { format, parseISO } from 'date-fns';
import { Tag, Calendar, AlertCircle } from 'lucide-react';
import { cn } from '../lib/utils';

export default function TaskListView({ openTask }) {
    const { filteredItems } = useOrgData();

    // Sort items: DOING > TODO > WAITING > DONE. Then by priority, then by date.
    const sortedItems = useMemo(() => {
        const order = { 'DOING': 0, 'TODO': 1, 'WAITING': 2, 'DONE': 3 };
        const priorityOrder = { 'A': 0, 'B': 1, 'C': 2, 'D': 3 };

        return [...filteredItems].sort((a, b) => {
            const kwA = order[a.keyword] ?? 99;
            const kwB = order[b.keyword] ?? 99;
            if (kwA !== kwB) return kwA - kwB;

            // Clean priorities before comparison if needed, but parser should handle it.
            // We use generic fallback just in case:
            const clean = (s) => s ? s.replace('#', '').replace('[', '').replace(']', '') : '';
            const prioA = priorityOrder[a.priority] ?? priorityOrder[clean(a.priority)] ?? 99;
            const prioB = priorityOrder[b.priority] ?? priorityOrder[clean(b.priority)] ?? 99;
            if (prioA !== prioB) return prioA - prioB;

            // Date sort (Scheduled or Deadline)
            const dateA = a.scheduled || a.deadline || '9999-99-99';
            const dateB = b.scheduled || b.deadline || '9999-99-99';
            return dateA.localeCompare(dateB);
        });
    }, [filteredItems]);

    const formatPropDate = (iso) => {
        if (!iso) return null;
        try {
            return format(parseISO(iso), 'yyyy-MM-dd HH:mm');
        } catch { return iso; }
    }

    if (sortedItems.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                <p>No tasks found.</p>
            </div>
        );
    }

    return (
        <div className="h-full overflow-y-auto p-4 animate-fade-in">
            <header className="mb-6">
                <h2 className="text-2xl font-bold">My Tasks <span className="text-sm font-normal text-muted-foreground ml-2">({sortedItems.length})</span></h2>
                <p className="text-xs text-muted-foreground mt-1">All tasks from your Org files</p>
            </header>

            <div className="space-y-3">
                {sortedItems.map((item) => {
                    // Defensive cleanup for priority
                    const priority = item.priority ? item.priority.replace(/[#[]]/g, '').replace(']', '') : null;

                    return (
                        <div
                            key={item.id}
                            onClick={() => openTask(item)}
                            className={cn(
                                "group flex items-start gap-3 p-4 rounded-xl border bg-card text-card-foreground shadow-sm transition-all hover:shadow-md cursor-pointer hover:border-primary/50",
                                item.keyword === 'DONE' && "opacity-60 bg-muted/20"
                            )}
                        >
                            {/* Status Circle / Checkbox */}
                            <div className="mt-1 shrink-0">
                                <div className={cn(
                                    "w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors",
                                    item.keyword === 'DONE' ? "border-green-500 bg-green-500/20 text-green-600" : "border-muted-foreground/30",
                                    item.keyword === 'TODO' && "group-hover:border-red-500",
                                    item.keyword === 'DOING' && "border-yellow-500 bg-yellow-500/10"
                                )}>
                                    {item.keyword === 'DONE' && <span className="text-[10px] font-bold">✓</span>}
                                </div>
                            </div>

                            <div className="flex-1 min-w-0 space-y-2">
                                {/* Header: Keyword + Priority + Title */}
                                <div className="flex items-start gap-2 flex-wrap text-sm">
                                    {item.keyword && (
                                        <span className={cn(
                                            "px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider self-center",
                                            item.keyword === 'TODO' && "bg-red-500/10 text-red-600 dark:text-red-400",
                                            item.keyword === 'DONE' && "bg-green-500/10 text-green-600 dark:text-green-400",
                                            item.keyword === 'DOING' && "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400",
                                            item.keyword === 'WAITING' && "bg-orange-500/10 text-orange-600 dark:text-orange-400"
                                        )}>
                                            {item.keyword}
                                        </span>
                                    )}

                                    {priority && (
                                        <span className={cn(
                                            "px-1.5 py-0.5 rounded text-[10px] font-bold border flex items-center justify-center h-6 min-w-[1.5rem] self-center",
                                            priority === 'A' && "border-red-500 text-red-500 bg-red-500/5",
                                            priority === 'B' && "border-yellow-500 text-yellow-500 bg-yellow-500/5",
                                            priority === 'C' && "border-blue-500 text-blue-500 bg-blue-500/5",
                                        )}>
                                            #{priority}
                                        </span>
                                    )}

                                    <h3 className={cn(
                                        "font-semibold text-base leading-snug break-words",
                                        item.keyword === 'DONE' && "line-through text-muted-foreground"
                                    )}>
                                        {item.title}
                                    </h3>
                                </div>

                                {/* Metadata Row: Dates */}
                                {(item.scheduled || item.deadline) && (
                                    <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                                        {item.scheduled && (
                                            <div className="flex items-center gap-1.5 text-blue-600 dark:text-blue-400 bg-blue-500/5 px-2 py-0.5 rounded">
                                                <Calendar size={12} />
                                                <span className="font-medium">Scheduled: {formatPropDate(item.scheduled)}</span>
                                            </div>
                                        )}
                                        {item.deadline && (
                                            <div className="flex items-center gap-1.5 text-red-600 dark:text-red-400 bg-red-500/5 px-2 py-0.5 rounded">
                                                <AlertCircle size={12} />
                                                <span className="font-medium">Deadline: {formatPropDate(item.deadline)}</span>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Tags */}
                                {item.tags && item.tags.length > 0 && (
                                    <div className="flex flex-wrap gap-2 text-xs pt-1">
                                        {item.tags.map(tag => (
                                            <span key={tag} className="inline-flex items-center px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground text-[10px]">
                                                <Tag size={10} className="mr-1 opacity-50" />
                                                {tag}
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
