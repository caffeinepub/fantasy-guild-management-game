import React from 'react';
import { ThemeProvider } from 'next-themes';
import { Toaster } from '@/components/ui/sonner';
import GuildManagementGame from './components/GuildManagementGame';

function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
      <div className="min-h-screen bg-background">
        <GuildManagementGame />
        <Toaster />
      </div>
    </ThemeProvider>
  );
}

export default App;
