import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Calendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import '@/components/ui/custom-calendar.css';
import EventFormModal from '@/components/EventFormModal';
import { Button } from '@/components/ui/button';
import { Plus, Search, X } from 'lucide-react';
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
import { Table, TableBody, TableCell, TableHeader, TableHead, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const localizer = momentLocalizer(moment);

const EventsPage = () => {
  const [events, setEvents] = useState([]);
  const [clients, setClients] = useState([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isClientFormOpen, setIsClientFormOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [activeTab, setActiveTab] = useState('calendar');
  const [selectedClient, setSelectedClient] = useState(null);
  const [clientToEdit, setClientToEdit] = useState(null);
  const [clientToDelete, setClientToDelete] = useState(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [eventSearchTerm, setEventSearchTerm] = useState('');
  const [filterClientId, setFilterClientId] = useState('all');
  const [clientsPage, setClientsPage] = useState(1);
  const [eventsPage, setEventsPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(6);
  const navigate = useNavigate();
  const { theme } = useTheme();

  const fetchEvents = (clientId = null) => {
    const token = localStorage.getItem('token');
    let url = `${import.meta.env.VITE_API_BASE_URL}/events`;
    if (clientId) {
      url = `${import.meta.env.VITE_API_BASE_URL}/clients/${clientId}/events`;
    }
    fetch(url, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        const formattedEvents = data.map(event => {
          if (event.type === 'press_release') {
            return {
              ...event,
              title: event.name,
              start: moment(event.release_date).toDate(),
              end: moment(event.release_date).toDate(),
            };
          }
          
          if (event.start_time && event.end_time) {
            const eventDate = moment(event.date, 'YYYY-MM-DD').format('YYYY-MM-DD');
            return {
              ...event,
              title: event.name,
              start: moment(`${eventDate} ${event.start_time}`).toDate(),
              end: moment(`${eventDate} ${event.end_time}`).toDate(),
            };
          }

          return {
            ...event,
            title: event.name,
            start: moment(event.date, 'YYYY-MM-DD').toDate(),
            end: moment(event.date, 'YYYY-MM-DD').toDate(),
          }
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
    const method = clientToEdit ? 'PUT' : 'POST';
    const url = clientToEdit ? `${import.meta.env.VITE_API_BASE_URL}/clients/${clientToEdit.id}` : `${import.meta.env.VITE_API_BASE_URL}/clients`;
    
    fetch(url, {
      method,
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(clientData),
    })
      .then(res => res.json())
      .then(newClient => {
        if (clientToEdit) {
          setClients(clients.map(c => c.id === newClient.id ? newClient : c));
        } else {
          setClients([...clients, newClient]);
        }
        setIsClientFormOpen(false);
        setClientToEdit(null);
      });
  };

  const handleEditClient = (client) => {
    setClientToEdit(client);
    setIsClientFormOpen(true);
  };

  const handleDeleteClient = (client) => {
    setClientToDelete(client);
    setIsConfirmOpen(true);
  };

  const confirmDeleteClient = () => {
    const token = localStorage.getItem('token');
    fetch(`${import.meta.env.VITE_API_BASE_URL}/clients/${clientToDelete.id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(() => {
        setClients(clients.filter(c => c.id !== clientToDelete.id));
        setIsConfirmOpen(false);
        setClientToDelete(null);
      });
  };

  const handleSaveEvent = async (formData) => {
    const token = localStorage.getItem('token');
    const method = selectedEvent ? 'POST' : 'POST'; // Always POST for FormData with _method
    const url = selectedEvent ? `${import.meta.env.VITE_API_BASE_URL}/events/${selectedEvent.id}` : `${import.meta.env.VITE_API_BASE_URL}/events`;
    
    const body = new FormData();
    for (const key in formData) {
      if (formData[key] !== null && formData[key] !== '') {
        body.append(key, formData[key]);
      }
    }

    if (selectedEvent) {
      body.append('_method', 'PUT');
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

  const handleClientClick = (client) => {
    setSelectedClient(client);
    fetchEvents(client.id);
    setActiveTab('calendar');
  };

  const clearClientFilter = () => {
    setSelectedClient(null);
    fetchEvents();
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

  const filteredClients = clients.filter(client =>
    client.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredEvents = events.filter(event => {
    const lowerCaseSearch = eventSearchTerm.toLowerCase();
    const clientName = (clients.find(c => c.id === event.client_id)?.name || '').toLowerCase();
    return (
      (filterClientId === 'all' || event.client_id === parseInt(filterClientId)) &&
      (event.name.toLowerCase().includes(lowerCaseSearch) || clientName.includes(lowerCaseSearch))
    );
  });

  const paginatedClients = filteredClients.slice((clientsPage - 1) * itemsPerPage, clientsPage * itemsPerPage);
  const totalClientsPages = Math.ceil(filteredClients.length / itemsPerPage);

  const paginatedEvents = filteredEvents.slice((eventsPage - 1) * itemsPerPage, eventsPage * itemsPerPage);
  const totalEventsPages = Math.ceil(filteredEvents.length / itemsPerPage);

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
        client={clientToEdit}
      />
      <DeleteConfirmationDialog
        open={isConfirmOpen}
        onOpenChange={setIsConfirmOpen}
        onConfirm={confirmDeleteClient}
        itemName={clientToDelete?.name}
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
                {selectedClient ? `${selectedClient.name}'s Events` : 'Events'}
              </h1>
              <p className="text-muted-foreground">
                Organize, schedule, and manage all your events.
              </p>
            </div>
            {selectedClient && (
              <Button onClick={clearClientFilter} variant="outline">
                <X className="w-4 h-4 mr-2" />
                Clear Filter
              </Button>
            )}
          </div>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <div className="flex justify-between items-center mb-4">
              <TabsList>
                <TabsTrigger value="calendar">Calendar</TabsTrigger>
                <TabsTrigger value="clients">Clients</TabsTrigger>
                <TabsTrigger value="all">All</TabsTrigger>
              </TabsList>
              <div>
                {activeTab === 'calendar' && (
                  <Button onClick={() => { setSelectedEvent(null); setIsFormOpen(true); }}>
                    <Plus className="w-4 h-4 mr-2" />
                    Create Event
                  </Button>
                )}
                {activeTab === 'clients' && (
                  <Button onClick={() => { setClientToEdit(null); setIsClientFormOpen(true); }}>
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
              <div className="relative mb-4">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search clients..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              {paginatedClients.length > 0 ? (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {paginatedClients.map(client => (
                      <Card
                        key={client.id}
                      className={`card-hover cursor-pointer ${theme === 'dark' ? 'glass-effect' : 'light-shadow'}`}
                        onClick={() => handleClientClick(client)}
                      >
                        <CardHeader>
                          <CardTitle>{client.name}</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="flex justify-end space-x-2">
                            <Button variant="outline" size="sm" onClick={(e) => { e.stopPropagation(); handleEditClient(client); }}>
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button variant="destructive" size="sm" onClick={(e) => { e.stopPropagation(); handleDeleteClient(client); }}>
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                  <div className="flex justify-center items-center space-x-4 mt-4">
                    <div className="flex items-center space-x-2">
                      <p className="text-sm text-muted-foreground">Rows per page:</p>
                      <Select value={String(itemsPerPage)} onValueChange={value => { setItemsPerPage(Number(value)); setClientsPage(1); setEventsPage(1); }}>
                        <SelectTrigger className="w-[70px]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="6">6</SelectItem>
                          <SelectItem value="12">12</SelectItem>
                          <SelectItem value="24">24</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button onClick={() => setClientsPage(p => Math.max(1, p - 1))} disabled={clientsPage === 1}>Previous</Button>
                      <span>Page {clientsPage} of {totalClientsPages}</span>
                      <Button onClick={() => setClientsPage(p => Math.min(totalClientsPages, p + 1))} disabled={clientsPage === totalClientsPages}>Next</Button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center py-16">
                  <p className="text-muted-foreground">No clients found. Add a new client to get started.</p>
                </div>
              )}
            </TabsContent>
            <TabsContent value="all">
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      placeholder="Search events..."
                      value={eventSearchTerm}
                      onChange={(e) => setEventSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <Select value={filterClientId} onValueChange={setFilterClientId}>
                    <SelectTrigger className="w-[200px]">
                      <SelectValue placeholder="Filter by client" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Clients</SelectItem>
                      {clients.map(client => (
                        <SelectItem key={client.id} value={String(client.id)}>{client.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Card>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Event Name</TableHead>
                        <TableHead>Client</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {paginatedEvents.map(event => (
                        <TableRow key={event.id}>
                          <TableCell>{event.name}</TableCell>
                          <TableCell>{clients.find(c => c.id === event.client_id)?.name || 'N/A'}</TableCell>
                          <TableCell>{event.type ? event.type.replace('_', ' ') : 'N/A'}</TableCell>
                          <TableCell>{moment(event.start).format('MMMM D, YYYY')}</TableCell>
                          <TableCell>
                            <Button variant="outline" size="sm" onClick={() => navigate(`/events/${event.id}`)}>
                              View Details
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Card>
                <div className="flex justify-center items-center space-x-4 mt-4">
                  <div className="flex items-center space-x-2">
                    <p className="text-sm text-muted-foreground">Rows per page:</p>
                    <Select value={String(itemsPerPage)} onValueChange={value => { setItemsPerPage(Number(value)); setClientsPage(1); setEventsPage(1); }}>
                      <SelectTrigger className="w-[70px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="6">6</SelectItem>
                        <SelectItem value="12">12</SelectItem>
                        <SelectItem value="24">24</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button onClick={() => setEventsPage(p => Math.max(1, p - 1))} disabled={eventsPage === 1}>Previous</Button>
                    <span>Page {eventsPage} of {totalEventsPages}</span>
                    <Button onClick={() => setEventsPage(p => Math.min(totalEventsPages, p + 1))} disabled={eventsPage === totalEventsPages}>Next</Button>
                  </div>
                </div>
              </div>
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
