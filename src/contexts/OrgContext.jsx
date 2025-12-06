import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { parseOrgText, sampleOrgFile } from '../lib/org-parser';
import { filterItems } from '../lib/search';

const OrgContext = createContext();

export const useOrgData = () => useContext(OrgContext);

export const OrgProvider = ({ children }) => {
    // Sources: { id, name, items: [], type }
    const [sources, setSources] = useState(() => {
        try {
            const saved = JSON.parse(localStorage.getItem('orgSources'));
            if (Array.isArray(saved) && saved.length > 0) return saved;

            // Create initial sample source with parsed items
            try {
                const parsed = parseOrgText(sampleOrgFile);
                return [{ id: 'sample', name: 'Sample Data', items: parsed, type: 'sample' }];
            } catch (err) {
                console.error('Failed to parse sample data:', err);
                return [{ id: 'sample', name: 'Sample Data', items: [], type: 'sample' }];
            }
        } catch {
            return [{ id: 'sample', name: 'Sample Data', items: [], type: 'sample' }];
        }
    });

    const [searchQuery, setSearchQuery] = useState('');
    const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');

    // Flatten all items from all sources
    const items = useMemo(() => {
        return sources.flatMap(s => s.items || []);
    }, [sources]);

    useEffect(() => {
        localStorage.setItem('orgSources', JSON.stringify(sources));
    }, [sources]);

    useEffect(() => {
        const root = window.document.documentElement;
        root.classList.remove('light', 'dark');
        root.classList.add(theme);
        localStorage.setItem('theme', theme);
    }, [theme]);

    const toggleTheme = () => {
        setTheme(prev => prev === 'dark' ? 'light' : 'dark');
    };

    const updateOrgData = (newText) => {
        setSources(prev => {
            const manualIndex = prev.findIndex(s => s.type === 'manual' || s.type === 'sample');
            try {
                const parsed = parseOrgText(newText);
                if (manualIndex >= 0) {
                    const newSources = [...prev];
                    newSources[manualIndex] = { ...newSources[manualIndex], items: parsed, type: 'manual' };
                    return newSources;
                } else {
                    return [{ id: Date.now().toString(), name: 'Manual Input', items: parsed, type: 'manual' }, ...prev];
                }
            } catch (err) {
                console.error('Failed to parse org data:', err);
                alert('Failed to parse org data. Please check the format.');
                return prev;
            }
        });
    };

    const addSource = (name, content, type = 'file') => {
        try {
            const parsed = parseOrgText(content);
            setSources(prev => [
                ...prev,
                { id: Date.now().toString() + Math.random(), name, items: parsed, type }
            ]);
        } catch (err) {
            console.error(`Failed to parse ${name}:`, err);
            alert(`Failed to parse ${name}. Skipping this file.`);
        }
    };

    const deleteSource = (id) => {
        setSources(prev => prev.filter(s => s.id !== id));
    };

    const renameSource = (id, newName) => {
        setSources(prev => prev.map(s => s.id === id ? { ...s, name: newName } : s));
    };

    const readDirectory = async (dirHandle) => {
        const files = [];
        for await (const entry of dirHandle.values()) {
            if (entry.kind === 'file') {
                if (entry.name.endsWith('.org') || entry.name.endsWith('.txt')) {
                    const file = await entry.getFile();
                    const text = await file.text();
                    files.push({ name: entry.name, content: text });
                }
            } else if (entry.kind === 'directory') {
                const subFiles = await readDirectory(entry);
                files.push(...subFiles);
            }
        }
        return files;
    };

    const importFolder = async () => {
        try {
            if ('showDirectoryPicker' in window) {
                const dirHandle = await window.showDirectoryPicker({
                    id: 'org-folder',
                    mode: 'read'
                });
                const files = await readDirectory(dirHandle);
                if (files.length > 0) {
                    files.forEach(({ name, content }) => {
                        addSource(name, content, 'folder');
                    });
                } else {
                    alert('No .org or .txt files found in the folder.');
                }
            } else {
                alert('Folder import not supported in this browser. Please use Chrome/Edge or simple file import.');
            }
        } catch (err) {
            if (err.name !== 'AbortError') {
                console.error('Failed to import folder:', err);
                alert('Failed to import folder.');
            }
        }
    };

    const importFile = async () => {
        try {
            if ('showOpenFilePicker' in window) {
                const fileHandles = await window.showOpenFilePicker({
                    types: [{
                        description: 'Org Files',
                        accept: { 'text/plain': ['.org', '.txt'] }
                    }],
                    multiple: true
                });

                for (const handle of fileHandles) {
                    const file = await handle.getFile();
                    const text = await file.text();
                    addSource(file.name, text, 'file');
                }
            } else {
                const input = document.createElement('input');
                input.type = 'file';
                input.accept = '.org,.txt';
                input.multiple = true;
                input.onchange = async (e) => {
                    for (const file of e.target.files) {
                        const text = await file.text();
                        addSource(file.name, text, 'file');
                    }
                };
                input.click();
            }
        } catch (err) {
            if (err.name !== 'AbortError') {
                console.error('Failed to import file:', err);
                alert('Failed to import file.');
            }
        }
    };

    const filteredItems = useMemo(() => {
        return filterItems(items, searchQuery);
    }, [items, searchQuery]);

    // Saved Views State
    const [savedViews, setSavedViews] = useState(() => {
        try {
            const saved = JSON.parse(localStorage.getItem('savedViews'));
            return Array.isArray(saved) ? saved : [];
        } catch { return []; }
    });

    useEffect(() => {
        localStorage.setItem('savedViews', JSON.stringify(savedViews));
    }, [savedViews]);

    const addView = (name, query) => {
        if (!name.trim()) return;
        const newView = {
            id: Date.now().toString(),
            name: name.trim(),
            query: query
        };
        setSavedViews(prev => [...prev, newView]);
    };

    const deleteView = (id) => {
        setSavedViews(prev => prev.filter(v => v.id !== id));
    };

    const updateView = (id, newName, newQuery) => {
        setSavedViews(prev => prev.map(v => v.id === id ? { ...v, name: newName, query: newQuery } : v));
    };

    return (
        <OrgContext.Provider value={{
            sources,
            addSource,
            deleteSource,
            renameSource,
            items,
            filteredItems,
            rawText: '', // Not needed anymore
            updateOrgData,
            importFile,
            importFolder,
            searchQuery,
            setSearchQuery,
            theme,
            toggleTheme,
            savedViews,
            addView,
            deleteView,
            updateView
        }}>
            {children}
        </OrgContext.Provider>
    );
};
