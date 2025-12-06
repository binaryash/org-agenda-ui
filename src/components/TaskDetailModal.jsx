import React from 'react';
import { Calendar, Clock, Tag, AlertCircle, FileText, CheckCircle2, Circle } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "./ui/dialog"
import { Button } from './ui/button';
import { cn } from '../lib/utils';

export default function TaskDetailModal({ task, onClose }) {
    if (!task) return null;

    const formatDate = (dateStr) => {
        if (!dateStr) return '';
        try {
            return format(parseISO(dateStr), 'PPP p');
        } catch (e) {
            // Fallback
            try {
                return format(parseISO(dateStr + 'T00:00'), 'PPP');
            } catch (err) {
                return dateStr;
            }
        }
    };

    return (
        <Dialog open={!!task} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader className="mb-4">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                        {task.keyword && (
                            <span className={cn(
                                "font-mono font-bold text-sm px-2 py-0.5 rounded",
                                task.keyword === 'TODO' && "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400",
                                task.keyword === 'DONE' && "bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400",
                                task.keyword === 'DOING' && "bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400",
                                task.keyword === 'WAITING' && "bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400"
                            )}>
                                {task.keyword}
                            </span>
                        )}
                        {task.priority && (
                            <span className={cn(
                                "text-sm font-bold border rounded px-1.5 py-0.5",
                                task.priority === 'A' ? "border-red-500 text-red-500" :
                                    task.priority === 'B' ? "border-yellow-500 text-yellow-500" :
                                        "border-blue-500 text-blue-500"
                            )}>
                                #{task.priority}
                            </span>
                        )}
                    </div>
                    <DialogTitle className={cn(
                        "text-2xl font-bold leading-tight",
                        task.keyword === 'DONE' && "line-through text-muted-foreground"
                    )}>
                        {task.title}
                    </DialogTitle>
                    {/* <DialogDescription>
                        Task details and properties
                    </DialogDescription> */}
                </DialogHeader>

                <div className="space-y-6">
                    {/* Schedule Grid */}
                    {(task.scheduled || task.deadline) && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-muted/20 rounded-lg">
                            {task.scheduled && (
                                <div className="flex items-start gap-3">
                                    <Clock className="w-5 h-5 text-blue-500 mt-0.5" />
                                    <div>
                                        <p className="text-xs font-semibold text-muted-foreground uppercase">Scheduled</p>
                                        <p className="text-sm font-medium">{formatDate(task.scheduled)}</p>
                                    </div>
                                </div>
                            )}
                            {task.deadline && (
                                <div className="flex items-start gap-3">
                                    <AlertCircle className="w-5 h-5 text-red-500 mt-0.5" />
                                    <div>
                                        <p className="text-xs font-semibold text-muted-foreground uppercase">Deadline</p>
                                        <p className="text-sm font-medium text-red-600 dark:text-red-400">{formatDate(task.deadline)}</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Properties Drawer */}
                    {task.properties && Object.keys(task.properties).length > 0 && (
                        <div className="bg-secondary/10 p-4 rounded-lg border border-secondary/20">
                            <p className="text-xs font-semibold text-muted-foreground uppercase mb-2">Properties</p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-sm">
                                {Object.entries(task.properties).map(([key, value]) => (
                                    <div key={key} className="flex gap-2 min-w-0">
                                        <span className="font-mono text-muted-foreground shrink-0">{key}:</span>
                                        <span className="font-medium truncate" title={value}>{value}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Tags */}
                    {task.tags && task.tags.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                            {task.tags.map(tag => (
                                <span key={tag} className="flex items-center gap-1 bg-secondary text-secondary-foreground px-3 py-1 rounded-full text-xs font-medium">
                                    <Tag size={12} />
                                    {tag}
                                </span>
                            ))}
                        </div>
                    )}

                    {/* Body */}
                    <div className="prose dark:prose-invert prose-sm max-w-none">
                        {task.body && task.body.length > 0 ? (
                            task.body.map((line, i) => (
                                <p key={i} className="whitespace-pre-wrap leading-relaxed text-muted-foreground">
                                    {line}
                                </p>
                            ))
                        ) : (
                            <div className="flex flex-col items-center justify-center p-8 text-muted-foreground bg-muted/5 rounded-lg border border-dashed">
                                <FileText className="w-8 h-8 opacity-20 mb-2" />
                                <span className="text-sm italic">No description provided</span>
                            </div>
                        )}
                    </div>
                </div>

                <DialogFooter className="mt-6">
                    <Button onClick={onClose}>Close</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
