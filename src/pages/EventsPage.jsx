import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Calendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import '@/components/ui/custom-calendar.css';
import EventFormModal from '@/components/EventFormModal';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Edit, Trash2 } from 'lucide-react';
import DeleteConfirmationDialog from '@/components/DeleteConfirmationDialog';
import { useTheme } from '@/contexts/ThemeContext';

const localizer = momentLocalizer(moment);

const EventsPage = () => {
  const [events, setEvents] = useState([]);
  const [clients, setClients] = useState([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isClientFormOpen, setIsClientFormOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [activeTab, setActiveTab] = useState('calendar');
  const [selectedClient, setSelectedClient] = useState(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const navigate = useNavigate();
  const { theme } = useTheme();

  const fetchEvents = () => {
    const token = localStorage.getItem('token');
    fetch(`${import.meta.env.VITE_API_BASE_URL}/events`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        const formattedEvents = data.map(event => {
          if (event.type === 'press_release') {
            return {
              ...event,
              title: event.name,
              start: moment(event.embargo_date).toDate(),
              end: moment(event.embargo_date).toDate(),
            };
          }
          const eventDate = moment(event.date, 'YYYY-MM-DDTHH:mm:ss.SSSZ').format('YYYY-MM-DD');
          return {
            ...event,
            title: event.name,
            start: moment(`${eventDate} ${event.start_time}`).toDate(),
            end: moment(`${eventDate} ${event.end_time}`).toDate(),
          };
        });
        setEvents(formattedEvents);
      });
  };

  useEffect(() => {
    fetchEvents();
    const token = localStorage.getItem('token');
    fetch(`${import.meta.env.VITE_API_BASE_URL}/clients`, {
        headers: { 'Authorization': `Bearer ${token}` }
    })
        .then(res => res.json())
        .then(data => setClients(data));
  }, []);

  const handleSaveClient = (clientData) => {
    const token = localStorage.getItem('token');
    fetch(`${import.meta.env.VITE_API_BASE_URL}/clients`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(clientData),
    })
      .then(res => res.json())
      .then(newClient => {
        if (selectedClient) {
          setClients(clients.map(c => c.id === newClient.id ? newClient : c));
        } else {
          setClients([...clients, newClient]);
        }
        setIsClientFormOpen(false);
        setSelectedClient(null);
      });
  };

  const handleEditClient = (client) => {
    setSelectedClient(client);
    setIsClientFormOpen(true);
  };

  const handleDeleteClient = (client) => {
    setSelectedClient(client);
    setIsConfirmOpen(true);
  };

  const confirmDeleteClient = () => {
    const token = localStorage.getItem('token');
    fetch(`${import.meta.env.VITE_API_BASE_URL}/clients/${selectedClient.id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(() => {
        setClients(clients.filter(c => c.id !== selectedClient.id));
        setIsConfirmOpen(false);
        setSelectedClient(null);
      });
  };

  const handleSaveEvent = async (formData) => {
    const token = localStorage.getItem('token');
    const method = selectedEvent ? 'PUT' : 'POST';
    const url = selectedEvent ? `${import.meta.env.VITE_API_BASE_URL}/events/${selectedEvent.id}` : `${import.meta.env.VITE_API_BASE_URL}/events`;
    
    const body = new FormData();
    for (const key in formData) {
      if (key === 'embargo_date' && formData[key]) {
        body.append(key, moment(formData[key], 'YYYY-MM-DDTHH:mm').format('YYYY-MM-DD HH:mm:ss'));
      } else if (formData[key]) {
        body.append(key, formData[key]);
      }
    }

    try {
      const response = await fetch(url, {
        method,
        headers: { 'Authorization': `Bearer ${token}` },
        body,
      });

      if (response.ok) {
        fetchEvents();
        setIsFormOpen(false);
      } else {
        console.error('Failed to save event');
      }
    } catch (error) {
      console.error('Error saving event:', error);
    }
  };

  const handleSelectEvent = (event) => {
    navigate(`/events/${event.id}`);
  };

  const dayPropGetter = (date) => {
    const day = moment(date).day();
    const isWeekend = day === 0 || day === 6;
    
    let style = {
      backgroundColor: isWeekend 
        ? (theme === 'dark' ? 'rgba(0, 0, 0, 0.2)' : 'rgba(0, 0, 0, 0.05)')
        : 'transparent',
    };

    return { style };
  };

  return (
    <>
      <EventFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSave={handleSaveEvent}
        event={selectedEvent}
        clients={clients}
      />
      <ClientFormDialog
        open={isClientFormOpen}
        onOpenChange={setIsClientFormOpen}
        onSave={handleSaveClient}
        client={selectedClient}
      />
      <DeleteConfirmationDialog
        open={isConfirmOpen}
        onOpenChange={setIsConfirmOpen}
        onConfirm={confirmDeleteClient}
        itemName={selectedClient?.name}
        itemType="client"
      />
      <div className="min-h-screen pt-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="container mx-auto px-6"
        >
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-4xl font-bold gradient-text mb-2">
                Event Manager
              </h1>
              <p className="text-muted-foreground">
                Organize, schedule, and manage all your events.
              </p>
            </div>
          </div>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <div className="flex justify-between items-center mb-4">
              <TabsList>
                <TabsTrigger value="calendar">Calendar</TabsTrigger>
                <TabsTrigger value="clients">Clients</TabsTrigger>
              </TabsList>
              <div>
                {activeTab === 'calendar' && (
                  <Button onClick={() => { setSelectedEvent(null); setIsFormOpen(true); }}>
                    <Plus className="w-4 h-4 mr-2" />
                    Create Event
                  </Button>
                )}
                {activeTab === 'clients' && (
                  <Button onClick={() => setIsClientFormOpen(true)}>
                    <Plus className="mr-2 h-4 w-4" /> Add Client
                  </Button>
                )}
              </div>
            </div>
            <TabsContent value="calendar">
              <div className={`rounded-xl p-6 ${theme === 'dark' ? 'glass-effect' : 'light-shadow'}`} style={{ height: '70vh' }}>
                <Calendar
                  localizer={localizer}
                  events={events}
                  startAccessor="start"
                  endAccessor="end"
                  style={{ height: '100%' }}
                  onSelectEvent={handleSelectEvent}
                  dayPropGetter={dayPropGetter}
                />
              </div>
            </TabsContent>
            <TabsContent value="clients">
              {clients.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {clients.map(client => (
                    <Card key={client.id} className={`card-hover ${theme === 'dark' ? 'glass-effect' : 'light-shadow'}`}>
                      <CardHeader>
                        <CardTitle>{client.name}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="flex justify-end space-x-2">
                          <Button variant="outline" size="sm" onClick={() => handleEditClient(client)}>
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button variant="destructive" size="sm" onClick={() => handleDeleteClient(client)}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-16">
                  <p className="text-muted-foreground">No clients found. Add a new client to get started.</p>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </motion.div>
      </div>
    </>
  );
};

const ClientFormDialog = ({ open, onOpenChange, onSave, client }) => {
  const [name, setName] = useState('');

  useEffect(() => {
    if (client) {
      setName(client.name);
    } else {
      setName('');
    }
  }, [client, open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{client ? 'Edit Client' : 'Add New Client'}</DialogTitle>
          <DialogDescription>
            Enter the details for the new client.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <Label htmlFor="name">Client Name</Label>
          <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <DialogFooter>
          <Button onClick={() => onSave({ name })}>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default EventsPage;
