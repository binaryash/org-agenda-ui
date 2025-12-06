import React, { useState } from 'react';
import { useOrgData } from '../contexts/OrgContext';
import { Save } from 'lucide-react';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "./ui/dialog"
import { Button } from './ui/button';

export default function OrgEditor({ onClose }) {
    const { rawText, updateOrgData } = useOrgData();
    const [text, setText] = useState(rawText);

    const handleSave = () => {
        updateOrgData(text);
        onClose();
    };

    return (
        <Dialog open={true} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="max-w-4xl h-[85vh] flex flex-col">
                <DialogHeader>
                    <DialogTitle>Edit Org File</DialogTitle>
                </DialogHeader>

                <div className="flex-1 min-h-0 py-4">
                    <textarea
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        className="w-full h-full bg-muted/30 text-foreground border rounded-md p-4 font-mono text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring"
                        placeholder="Paste your .org content here..."
                    />
                </div>

                <DialogFooter className="gap-2">
                    <Button variant="outline" onClick={onClose}>Cancel</Button>
                    <Button onClick={handleSave} className="gap-2">
                        <Save size={18} />
                        Save Changes
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
