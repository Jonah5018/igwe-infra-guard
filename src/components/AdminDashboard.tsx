import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useTickets } from '../hooks/useTickets';
import { Ticket } from '../types';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Shield, CheckCircle, Clock, AlertTriangle } from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const { t } = useLanguage();
  const { tickets, updateStatus } = useTickets();

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'Vandalism Alert':
        return 'bg-[#FF0000] text-white animate-pulse';
      case 'High':
        return 'bg-orange-500 text-white';
      case 'Medium':
        return 'bg-yellow-500 text-black';
      default:
        return 'bg-blue-500 text-white';
    }
  };

  const getStatusIcon = (status: string) => {
    if (status.includes('Resolved')) {
      return <CheckCircle className="w-4 h-4 text-green-600" />;
    }
    return <Clock className="w-4 h-4 text-orange-500" />;
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-20">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-primary flex items-center gap-2">
          <Shield className="w-7 h-7" />
          {t.adminDashboard}
        </h2>
        <Badge variant="outline" className="text-primary border-primary">
          {tickets.length} Reports
        </Badge>
      </div>

      {tickets.length === 0 ? (
        <Card className="text-center p-12 bg-muted/30 border-dashed border-2">
          <CardContent className="pt-6">
            <p className="text-muted-foreground">{t.noTickets}</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {tickets.map((ticket: Ticket) => (
            <Card key={ticket.id} className={`overflow-hidden border-l-8 ${ticket.priority === 'Vandalism Alert' ? 'border-[#FF0000]' : 'border-primary'}`}>
              <CardHeader className="pb-2 flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-lg font-bold flex items-center gap-2">
                    {ticket.asset_type}
                    {ticket.priority === 'Vandalism Alert' && (
                      <AlertTriangle className="w-5 h-5 text-[#FF0000]" />
                    )}
                  </CardTitle>
                  <p className="text-sm text-muted-foreground font-medium">{ticket.location}</p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <Badge className={getPriorityColor(ticket.priority)}>
                    {ticket.priority === 'Vandalism Alert' ? t.vandalismAlert : ticket.priority}
                  </Badge>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    {getStatusIcon(ticket.status)}
                    <span className="truncate max-w-[150px] md:max-w-none">
                      {ticket.status === 'Resolved' ? t.resolved : t.activeAlert}
                    </span>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm mb-4 bg-muted/50 p-3 rounded-lg border border-muted italic">
                  "{ticket.description}"
                </p>
                
                {ticket.status !== 'Resolved' && (
                  <Button
                    onClick={() => updateStatus(ticket.id, 'Resolved')}
                    variant="outline"
                    className="w-full border-primary text-primary hover:bg-primary hover:text-white transition-all font-bold"
                  >
                    <CheckCircle className="w-4 h-4 mr-2" />
                    {t.resolve}
                  </Button>
                )}
                
                <div className="mt-4 pt-4 border-t flex justify-between items-center text-[10px] text-muted-foreground">
                  <span>ID: {ticket.id.slice(0, 8)}</span>
                  <span>{new Date(ticket.created_at).toLocaleString()}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
