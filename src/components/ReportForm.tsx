import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useTickets } from '../hooks/useTickets';
import { Priority } from '../types';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { Mic, Send, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';

export const ReportForm: React.FC = () => {
  const { t } = useLanguage();
  const { addTicket } = useTickets();
  const [assetType, setAssetType] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const detectPriority = (text: string): Priority => {
    const lowercase = text.toLowerCase();
    const vandalismKeywords = [
      'vandalism', 'breaking', 'stealing', 'theft', 'stolen',
      'mmebi', 'ịwa', 'izuru', 'ohi', 'mmebi ihe'
    ];
    if (vandalismKeywords.some(kw => lowercase.includes(kw))) {
      return 'Vandalism Alert';
    }
    return 'Medium';
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!assetType || !location || !description) {
      toast.error(t.errorMessage);
      return;
    }

    setIsSubmitting(true);
    try {
      // Simulate network delay for "low connectivity" feel but still fast
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const priority = detectPriority(description + ' ' + assetType);
      
      addTicket({
        asset_type: assetType,
        location: location,
        description: description,
        priority: priority,
      });

      toast.success(t.successMessage);
      setAssetType('');
      setLocation('');
      setDescription('');
      
      if (priority === 'Vandalism Alert') {
        toast.error(t.vandalismAlert, {
          style: { backgroundColor: '#FF0000', color: '#FFFFFF' },
          duration: 5000,
        });
      }
    } catch (error) {
      toast.error(t.errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const simulateDalaAI = () => {
    setIsListening(true);
    // Simulation of Dala AI detecting code-mixed input
    setTimeout(() => {
      const simulations = [
        {
          asset: 'Water Pump',
          loc: 'Umudioka Village Square',
          desc: 'Water pump is leaking, mana o nweghị mmiri na-apụta. I think someone is breaking it.'
        },
        {
          asset: 'Street Light',
          loc: "St. Peter's Road",
          desc: 'Street light anaghị achụ, and I saw boys stealing the wire (ohi wire).'
        },
        {
          asset: 'Electric Transformer',
          loc: 'Afor Market',
          desc: 'Transformer na-agba ọkụ, biko bịa nyere anyị aka ngwa ngwa.'
        }
      ];
      
      const random = simulations[Math.floor(Math.random() * simulations.length)];
      setAssetType(random.asset);
      setLocation(random.loc);
      setDescription(random.desc);
      setIsListening(false);
      toast.info('Dala AI: Spoken English & Igbo detected and transcribed.');
    }, 3000);
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-xl border-t-4 border-primary max-w-lg mx-auto">
      <h2 className="text-2xl font-bold text-primary mb-6 flex items-center gap-2">
        <Send className="w-6 h-6" />
        {t.reportTitle}
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="assetType">{t.assetType}</Label>
          <Input
            id="assetType"
            placeholder={t.placeholderAsset}
            value={assetType}
            onChange={(e) => setAssetType(e.target.value)}
            className="border-primary/20 focus:border-primary"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="location">{t.location}</Label>
          <Input
            id="location"
            placeholder={t.placeholderLocation}
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="border-primary/20 focus:border-primary"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="description">{t.description}</Label>
          <Textarea
            id="description"
            placeholder={t.placeholderDescription}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="min-h-[100px] border-primary/20 focus:border-primary"
          />
        </div>

        <div className="flex flex-col items-center py-4">
          <AnimatePresence mode="wait">
            {!isListening ? (
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="flex flex-col items-center"
              >
                <Button
                  type="button"
                  onClick={simulateDalaAI}
                  className="w-24 h-24 rounded-full bg-accent hover:bg-accent/90 shadow-lg flex items-center justify-center transition-transform active:scale-95"
                >
                  <Mic className="w-12 h-12 text-black" />
                </Button>
                <p className="mt-3 text-sm text-muted-foreground animate-pulse font-medium">
                  {t.voicePrompt}
                </p>
              </motion.div>
            ) : (
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="flex flex-col items-center"
              >
                <div className="w-24 h-24 rounded-full bg-destructive flex items-center justify-center animate-pulse">
                  <Loader2 className="w-12 h-12 text-white animate-spin" />
                </div>
                <p className="mt-3 text-sm text-destructive font-bold">
                  {t.voiceActive}
                </p>
                <p className="text-xs text-muted-foreground mt-1">Dala AI is analyzing Igbo/English mix...</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <Button
          type="submit"
          className="w-full bg-primary hover:bg-primary/90 text-white h-12 text-lg font-bold"
          disabled={isSubmitting || isListening}
        >
          {isSubmitting ? <Loader2 className="w-6 h-6 animate-spin" /> : t.submit}
        </Button>
      </form>
    </div>
  );
};
