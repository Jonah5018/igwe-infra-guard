import { useState, useEffect } from 'react';
import { Ticket, TicketStatus, Priority } from '../types';

export const useTickets = () => {
  const [tickets, setTickets] = useState<Ticket[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('incident_tickets');
    if (saved) {
      setTickets(JSON.parse(saved));
    }
  }, []);

  const saveTickets = (newTickets: Ticket[]) => {
    setTickets(newTickets);
    localStorage.setItem('incident_tickets', JSON.stringify(newTickets));
  };

  const addTicket = (ticket: Omit<Ticket, 'id' | 'created_at' | 'status'>) => {
    const newTicket: Ticket = {
      ...ticket,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString(),
      status: 'Active Alert (contacting Security/Community leader or King (Igwe))',
    };
    saveTickets([newTicket, ...tickets]);
  };

  const updateStatus = (id: string, status: TicketStatus) => {
    const updated = tickets.map(t => t.id === id ? { ...t, status } : t);
    saveTickets(updated);
  };

  return { tickets, addTicket, updateStatus };
};
