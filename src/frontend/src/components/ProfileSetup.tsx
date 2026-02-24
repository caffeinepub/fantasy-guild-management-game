import React, { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { User } from 'lucide-react';

interface ProfileSetupProps {
  open: boolean;
  onSave: (name: string) => void;
  isSaving: boolean;
}

export default function ProfileSetup({ open, onSave, isSaving }: ProfileSetupProps) {
  const [name, setName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onSave(name.trim());
    }
  };

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent className="bg-slate-800 border-slate-700" onInteractOutside={(e) => e.preventDefault()}>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-2xl">
              <User className="w-6 h-6 text-emerald-400" />
              Welcome to Mystic Guild!
            </DialogTitle>
            <DialogDescription className="text-slate-300 text-base mt-4">
              Before you begin your adventure, please tell us your name.
            </DialogDescription>
          </DialogHeader>
          
          <div className="my-6">
            <Label htmlFor="name" className="text-slate-200">
              Your Name
            </Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              className="mt-2 bg-slate-700 border-slate-600"
              autoFocus
              required
              minLength={2}
              maxLength={30}
            />
          </div>

          <DialogFooter>
            <Button
              type="submit"
              disabled={!name.trim() || isSaving}
              className="bg-emerald-600 hover:bg-emerald-700"
            >
              {isSaving ? 'Saving...' : 'Start Adventure'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
