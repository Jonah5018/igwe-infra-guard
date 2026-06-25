import React from 'react';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { LanguageToggle } from './components/LanguageToggle';
import { ReportForm } from './components/ReportForm';
import { AdminDashboard } from './components/AdminDashboard';
import { Toaster } from './components/ui/sonner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { ShieldAlert, FileText, UserCog } from 'lucide-react';

const AppContent: React.FC = () => {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-[#F8F9FA] font-sans text-foreground pb-12">
      {/* Header */}
      <header className="bg-primary text-white py-6 px-4 shadow-lg sticky top-0 z-50">
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-accent p-2 rounded-xl shadow-inner">
              <ShieldAlert className="w-8 h-8 text-black" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold leading-tight">{t.title}</h1>
              <p className="text-xs text-white/80 font-medium tracking-wide uppercase">Community Security Network</p>
            </div>
          </div>
          <LanguageToggle />
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 mt-8">
        <Tabs defaultValue="report" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-8 bg-primary/10 p-1 h-14 rounded-xl border border-primary/20">
            <TabsTrigger value="report" className="text-lg font-bold data-[state=active]:bg-primary data-[state=active]:text-white rounded-lg">
              <FileText className="w-5 h-5 mr-2" />
              {t.reportTitle}
            </TabsTrigger>
            <TabsTrigger value="admin" className="text-lg font-bold data-[state=active]:bg-primary data-[state=active]:text-white rounded-lg">
              <UserCog className="w-5 h-5 mr-2" />
              {t.adminDashboard.split('/')[0]}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="report" className="focus-visible:outline-none">
            <ReportForm />
          </TabsContent>

          <TabsContent value="admin" className="focus-visible:outline-none">
            <AdminDashboard />
          </TabsContent>
        </Tabs>
      </main>
      <Toaster position="top-center" richColors closeButton />
    </div>
  );
};

function App() {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  );
}
export default App;
