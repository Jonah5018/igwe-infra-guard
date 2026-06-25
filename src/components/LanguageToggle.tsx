import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { Switch } from './ui/switch';
import { Label } from './ui/label';

export const LanguageToggle: React.FC = () => {
  const { language, setLanguage } = useLanguage();

  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'ig' : 'en');
  };

  return (
    <div className="flex items-center space-x-2 bg-primary/10 px-3 py-1.5 rounded-full">
      <Label 
        htmlFor="language-toggle" 
        className={`text-sm font-medium transition-colors ${language === 'en' ? 'text-primary' : 'text-muted-foreground'}`}
      >
        English
      </Label>
      <Switch
        id="language-toggle"
        checked={language === 'ig'}
        onCheckedChange={toggleLanguage}
        className="data-[state=checked]:bg-accent data-[state=unchecked]:bg-primary"
      />
      <Label 
        htmlFor="language-toggle" 
        className={`text-sm font-medium transition-colors ${language === 'ig' ? 'text-primary' : 'text-muted-foreground'}`}
      >
        Igbo
      </Label>
    </div>
  );
};
