import React, { useState, useEffect } from 'react';
import { Calendar, List, Plus, FileText, Search, Moon, Sun, Clock, Menu, X, Trash2, Folder, Keyboard, ChevronLeft, ChevronRight } from 'lucide-react';
import { useOrgData } from '../contexts/OrgContext';
import { Button } from './ui/button';
import { Sheet, SheetContent, SheetTrigger } from './ui/sheet';
import { cn } from '../lib/utils';

export default function Layout({ currentView, setCurrentView, showEditor, setShowEditor, children }) {
    const [open, setOpen] = useState(false);
    const [isCollapsed, setIsCollapsed] = useState(false);

    return (
        <div className={cn("flex h-screen w-screen bg-background text-foreground animate-fade-in")}>

            {/* Desktop Sidebar */}
            <aside className={cn(
                "hidden md:flex border-r bg-card flex-col transition-all duration-300 relative",
                isCollapsed ? "w-16" : "w-72"
            )}>
                <div className="absolute -right-3 top-6 z-10">
                    <Button
                        variant="secondary"
                        size="icon"
                        className="h-6 w-6 rounded-full shadow-md border hover:bg-primary hover:text-primary-foreground"
                        onClick={() => setIsCollapsed(!isCollapsed)}
                    >
                        {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
                    </Button>
                </div>

                <SidebarContent
                    currentView={currentView}
                    setCurrentView={setCurrentView}
                    setShowEditor={setShowEditor}
                    setOpen={setOpen}
                    isCollapsed={isCollapsed}
                />
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-hidden flex flex-col relative bg-background">
                {/* Mobile Header */}
                <div className="md:hidden flex items-center p-4 border-b bg-card">
                    <Sheet open={open} onOpenChange={setOpen}>
                        <SheetTrigger asChild>
                            <Button variant="ghost" size="icon" className="mr-2">
                                <Menu className="h-6 w-6" />
                            </Button>
                        </SheetTrigger>
                        <SheetContent side="left" className="w-[300px] p-0">
                            <SidebarContent
                                currentView={currentView}
                                setCurrentView={setCurrentView}
                                setShowEditor={setShowEditor}
                                setOpen={setOpen}
                                isCollapsed={false}
                            />
                        </SheetContent>
                    </Sheet>
                    <h1 className="text-lg font-semibold">Org Agenda</h1>
                </div>

                <div className="flex-1 overflow-auto p-4 scroll-smooth">
                    {children}
                </div>
            </main>

        </div>
    );
}

function SidebarContent({ currentView, setCurrentView, setShowEditor, setOpen, isCollapsed }) {
    const { filteredItems, searchQuery, setSearchQuery, theme, toggleTheme, importFile, importFolder, savedViews, addView, deleteView, updateView, sources, deleteSource } = useOrgData();

    // Basic stats
    const todoCount = filteredItems.filter(i => i.keyword === 'TODO').length;

    const SourceItem = ({ source }) => (
        <div className="group flex items-center justify-between px-2 py-1.5 rounded-md hover:bg-muted text-xs text-muted-foreground transition-all">
            <div className="flex items-center gap-2 truncate">
                {source.type === 'folder' ? <Folder size={12} className="text-yellow-500" /> : <FileText size={12} className="text-blue-500" />}
                <span className="truncate max-w-[120px]" title={source.name}>{source.name}</span>
            </div>
            {source.type !== 'manual' && source.type !== 'sample' && (
                <button
                    onClick={(e) => { e.stopPropagation(); if (confirm('Remove source?')) deleteSource(source.id); }}
                    className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-500 transition-opacity"
                >
                    <Trash2 size={12} />
                </button>
            )}
        </div>
    );

    return (
        <div className={cn("flex flex-col h-full py-4", isCollapsed ? "px-2" : "px-4")}>
            {/* Header / Logo */}
            <div className={cn("flex items-center gap-3 mb-8 transition-all", isCollapsed && "justify-center mb-6")}>
                <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
                    <FileText className="text-primary-foreground w-6 h-6" />
                </div>
                {!isCollapsed && (
                    <h1 className="text-lg font-semibold tracking-tight">
                        Org Agenda
                    </h1>
                )}
            </div>

            {/* Quick Actions */}
            <div className="flex flex-col gap-2 mb-6">
                <Button
                    className={cn("justify-start gap-2", isCollapsed && "justify-center px-0")}
                    onClick={() => { setShowEditor(true); setOpen(false); }}
                >
                    <Plus size={18} />
                    {!isCollapsed && "New Item"}
                </Button>
            </div>

            {/* Navigation */}
            <nav className="flex flex-col gap-1 mb-6">
                <NavButton
                    active={currentView === 'calendar'}
                    onClick={() => { setCurrentView('calendar'); setOpen(false); }}
                    icon={<Calendar size={18} />}
                    label="Calendar"
                    collapsed={isCollapsed}
                />
                <NavButton
                    active={currentView === 'day-agenda'}
                    onClick={() => { setCurrentView('day-agenda'); setOpen(false); }}
                    icon={<Clock size={18} />}
                    label="Day Agenda"
                    collapsed={isCollapsed}
                />
                <NavButton
                    active={currentView === 'week-agenda'}
                    onClick={() => { setCurrentView('week-agenda'); setOpen(false); }}
                    icon={<Calendar size={18} />}
                    label="Week Agenda"
                    collapsed={isCollapsed}
                />
                <NavButton
                    active={currentView === 'week-list'}
                    onClick={() => { setCurrentView('week-list'); setOpen(false); }}
                    icon={<List size={18} />}
                    label="Week List"
                    collapsed={isCollapsed}
                />
                <NavButton
                    active={currentView === 'list'}
                    onClick={() => { setCurrentView('list'); setOpen(false); }}
                    icon={<List size={18} />}
                    label="All Tasks"
                    badge={!isCollapsed ? todoCount : null}
                    collapsed={isCollapsed}
                />
            </nav>

            {!isCollapsed && (
                <div className="flex-1 overflow-y-auto space-y-6 pr-1 custom-scrollbar">
                    {/* Search */}
                    <div className="space-y-2">
                        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Search</h3>
                        <div className="relative">
                            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                            <input
                                id="search-input"
                                placeholder="Filter..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full rounded-lg border bg-muted/50 px-8 py-2 text-sm focus:bg-background transition-colors focus:ring-2 focus:ring-primary/20 outline-none"
                            />
                        </div>
                    </div>

                    {/* Saved Views */}
                    <div className="space-y-1">
                        <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                            <span>Smart Views</span>
                            <button className="hover:text-primary transition-colors" onClick={() => {
                                const name = prompt("Name for this view?", "My Custom View");
                                if (name) addView(name, searchQuery);
                            }}>
                                <Plus size={12} />
                            </button>
                        </div>
                        {savedViews && savedViews.length > 0 ? (
                            savedViews.map(view => (
                                <div key={view.id} className="group flex items-center justify-between px-2 py-1.5 rounded-lg hover:bg-primary/10 text-sm cursor-pointer transition-colors" onClick={() => setSearchQuery(view.query)}>
                                    <span className="truncate">{view.name}</span>
                                    <div className="hidden group-hover:flex items-center gap-1">
                                        <button className="p-1 hover:text-blue-500" onClick={(e) => {
                                            e.stopPropagation();
                                            const newName = prompt("New Name?", view.name);
                                            const newQuery = prompt("New Query?", view.query);
                                            if (newName && newQuery) updateView(view.id, newName, newQuery);
                                        }}><FileText size={10} /></button>
                                        <button className="p-1 hover:text-red-500" onClick={(e) => {
                                            e.stopPropagation();
                                            if (confirm("Delete view?")) deleteView(view.id);
                                        }}><X size={10} /></button>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p className="text-xs text-muted-foreground italic px-2">No saved views</p>
                        )}
                    </div>

                    {/* Data Sources (CRUD) */}
                    <div className="space-y-1">
                        <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                            <span>Sources</span>
                            <div className="flex gap-1">
                                <button title="Import File" className="hover:text-primary transition-colors" onClick={importFile}><FileText size={12} /></button>
                                <button title="Import Folder" className="hover:text-primary transition-colors" onClick={() => importFolder && importFolder()}><Folder size={12} /></button>
                            </div>
                        </div>
                        {sources && sources.length > 0 ? (
                            sources.map(source => <SourceItem key={source.id} source={source} />)
                        ) : (
                            <p className="text-xs text-muted-foreground italic px-2">No sources</p>
                        )}
                    </div>
                </div>
            )}

            {/* Collapsed Footer Icons */}
            {isCollapsed && (
                <div className="mt-auto flex flex-col gap-4 items-center">
                    <Button variant="ghost" size="icon" onClick={() => setShowEditor(true)} title="Add Item">
                        <Plus size={18} />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={importFile} title="Import File">
                        <Search size={18} className="rotate-90" />
                    </Button>
                </div>
            )}

            {/* Footer */}
            <div className={cn("mt-auto pt-4 border-t transition-all", isCollapsed ? "flex flex-col items-center" : "")}>
                {isCollapsed ? (
                    <Button variant="ghost" size="icon" onClick={toggleTheme} className="h-8 w-8 rounded-full">
                        {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
                    </Button>
                ) : (
                    <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Theme</span>
                        <div className="flex items-center gap-2 bg-muted rounded-full p-1">
                            <button
                                onClick={() => theme === 'dark' && toggleTheme()}
                                className={cn("p-1.5 rounded-full transition-all", theme === 'light' ? "bg-background shadow-sm" : "text-muted-foreground")}
                            >
                                <Sun size={14} />
                            </button>
                            <button
                                onClick={() => theme === 'light' && toggleTheme()}
                                className={cn("p-1.5 rounded-full transition-all", theme === 'dark' ? "bg-background shadow-sm" : "text-muted-foreground")}
                            >
                                <Moon size={14} />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

function NavButton({ active, onClick, icon, label, badge, collapsed }) {
    return (
        <Button
            variant={active ? "secondary" : "ghost"}
            className={cn(
                "w-full mb-1 transition-all duration-200 relative overflow-hidden",
                collapsed ? "justify-center px-0 h-10 w-10 mx-auto rounded-xl" : "justify-start gap-3",
                active && "bg-primary/10 text-primary hover:bg-primary/15"
            )}
            onClick={onClick}
            title={collapsed ? label : undefined}
        >
            <span className={cn("transition-colors", active ? "text-primary" : "text-muted-foreground group-hover:text-foreground")}>
                {icon}
            </span>

            {!collapsed && <span className="flex-1 text-left truncate">{label}</span>}

            {!collapsed && badge > 0 && (
                <span className="bg-primary text-primary-foreground text-[10px] px-1.5 py-0.5 rounded-md min-w-[1.25rem] text-center">
                    {badge}
                </span>
            )}

            {active && <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary rounded-r-full" />}
        </Button>
    );
}
