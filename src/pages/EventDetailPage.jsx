import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Check, X, Mail, Link as LinkIcon, ArrowLeft, Calendar, Clock, MapPin, FileText, Trash2, Edit, MoreVertical } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import EventFormModal from '@/components/EventFormModal';
import DeleteConfirmationDialog from '@/components/DeleteConfirmationDialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import JournalistFilter from '@/components/JournalistFilter';
import ExcelJS from 'exceljs';

const EventDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [journalists, setJournalists] = useState([]);
  const [coverage, setCoverage] = useState([]);
  const [allJournalists, setAllJournalists] = useState([]);
  const [isInviting, setIsInviting] = useState(false);
  const [selectedJournalists, setSelectedJournalists] = useState(new Set());
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDesk, setFilterDesk] = useState('');
  const [desks, setDesks] = useState([]);
  const [client, setClient] = useState(null);
  const [media, setMedia] = useState([]);
  const [mediaGroups, setMediaGroups] = useState([]);
  const [clients, setClients] = useState([]);
  const [events, setEvents] = useState([]);
  const [selectedMedia, setSelectedMedia] = useState('');
  const [selectedMediaGroup, setSelectedMediaGroup] = useState('');
  const [selectedClient, setSelectedClient] = useState('');
  const [selectedEvent, setSelectedEvent] = useState('');
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const { toast } = useToast();

  const fetchEventDetails = async () => {
    const token = localStorage.getItem('token');
    const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/events/${id}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await res.json();
    setEvent(data);
    if (data.client_id) {
      const clientRes = await fetch(`${import.meta.env.VITE_API_BASE_URL}/clients/${data.client_id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const clientData = await clientRes.json();
      setClient(clientData);
    }
  };

  const fetchEventJournalists = async () => {
    const token = localStorage.getItem('token');
    const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/events/${id}/journalists`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await res.json();
    setJournalists(data);
  };

  const fetchCoverage = async () => {
    const token = localStorage.getItem('token');
    const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/events/${id}/coverage`, {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await res.json();
    setCoverage(data);
  };

  useEffect(() => {
    fetchEventDetails();
    fetchEventJournalists();
    fetchCoverage();
    const token = localStorage.getItem('token');
    fetch(`${import.meta.env.VITE_API_BASE_URL}/clients`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => setClients(data));
    if (isInviting) {
      const token = localStorage.getItem('token');
      let url = `${import.meta.env.VITE_API_BASE_URL}/journalists`;
      if (selectedMediaGroup) {
        url += `?media_group_id=${selectedMediaGroup}`;
      }
      fetch(url, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(data => setAllJournalists(data));
      
      fetch(`${import.meta.env.VITE_API_BASE_URL}/desks/names`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(data => setDesks(data));
      fetch(`${import.meta.env.VITE_API_BASE_URL}/media/names`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(data => setMedia(data));
      fetch(`${import.meta.env.VITE_API_BASE_URL}/media/groups`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(data => setMediaGroups(data));
      fetch(`${import.meta.env.VITE_API_BASE_URL}/clients`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(data => setClients(data));
      fetch(`${import.meta.env.VITE_API_BASE_URL}/events`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(data => setEvents(data));
    }
  }, [id, isInviting, selectedMediaGroup]);

  const handleSelectJournalist = (id) => {
    setSelectedJournalists(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const handleInvite = async () => {
    const token = localStorage.getItem('token');
    await fetch(`${import.meta.env.VITE_API_BASE_URL}/events/${id}/assign`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ journalistIds: Array.from(selectedJournalists) }),
    });
    setIsInviting(false);
    fetchEventJournalists();
  };

  const filteredJournalists = allJournalists.filter(journalist => {
    const lowerCaseSearch = searchTerm.toLowerCase();
    const matchesSearch = searchTerm === '' ||
      journalist.name.toLowerCase().includes(lowerCaseSearch) ||
      (journalist.position && journalist.position.toLowerCase().includes(lowerCaseSearch));

    const matchesMedia = selectedMedia === '' || selectedMedia === 'all' || journalist.media.includes(selectedMedia);
    const matchesDesk = filterDesk === '' || filterDesk === 'all' || journalist.desks.includes(filterDesk);
    
    const assignedToEvent = selectedEvent === '' || selectedEvent === 'all' || (journalist.events && journalist.events.includes(parseInt(selectedEvent)));

    return matchesSearch && matchesMedia && matchesDesk && assignedToEvent;
  });

  const handleSelectAll = (isChecked) => {
    if (isChecked) {
      const allIds = new Set(filteredJournalists.map(j => j.id));
      setSelectedJournalists(allIds);
    } else {
      setSelectedJournalists(new Set());
    }
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedMedia('');
    setFilterDesk('');
    setSelectedMediaGroup('');
    setSelectedClient('');
    setSelectedEvent('');
  };

  const handleExport = async () => {
    if (journalists.length === 0) {
      toast({
        title: 'No Data to Export',
        description: 'There are no journalists assigned to this event.',
        variant: 'destructive',
      });
      return;
    }

    try {
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Journalists');

      worksheet.columns = [
        { header: 'Name', key: 'name', width: 30 },
        { header: 'Position', key: 'position', width: 30 },
        { header: 'Email', key: 'email', width: 30 },
        { header: 'Phone', key: 'phone', width: 20 },
        { header: 'Location', key: 'location', width: 20 },
        { header: 'Media', key: 'media', width: 40 },
        { header: 'Desks', key: 'desks', width: 40 },
        { header: 'Status', key: 'status', width: 15 },
      ];

      journalists.forEach(j => {
        worksheet.addRow({
          name: j.name,
          position: j.position,
          email: j.email,
          phone: j.phone,
          location: j.location,
          media: j.media.join(', '),
          desks: j.desks.join(', '),
          status: j.status,
        });
      });

      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `${event.name}_journalists.xlsx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast({
        title: '✅ Export Successful',
        description: `${journalists.length} journalist(s) have been exported to Excel.`,
      });
    } catch (error) {
      console.error('Export failed:', error);
      toast({
        title: 'Export Failed',
        description: 'An unexpected error occurred while exporting the data.',
        variant: 'destructive',
      });
    }
  };
  
  const handleSendInvites = async () => {
    setIsSending(true);
    const token = localStorage.getItem('token');
    const journalistIds = journalists.map(j => j.id);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/events/${id}/send-invites`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ journalistIds }),
      });
      if (res.ok) {
        toast({ title: 'Success', description: 'Invitations sent successfully.' });
        // Update status to 'Invited' for all invited journalists
        for (const journalistId of journalistIds) {
          await handleStatusChange(journalistId, 'Invited');
        }
        fetchEventJournalists();
      } else {
        toast({ title: 'Error', description: 'Failed to send invitations.', variant: 'destructive' });
      }
    } catch (error) {
      toast({ title: 'Error', description: 'An unexpected error occurred.', variant: 'destructive' });
    } finally {
      setIsSending(false);
    }
  };

  const handleSendReminders = async () => {
    setIsSending(true);
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/events/${id}/send-reminders`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
      });
      if (res.ok) {
        toast({ title: 'Success', description: 'Reminders sent successfully.' });
      } else {
        toast({ title: 'Error', description: 'Failed to send reminders.', variant: 'destructive' });
      }
    } catch (error) {
      toast({ title: 'Error', description: 'An unexpected error occurred.', variant: 'destructive' });
    } finally {
      setIsSending(false);
    }
  };

  const handleStatusChange = async (journalistId, newStatus) => {
    const token = localStorage.getItem('token');
    await fetch(`${import.meta.env.VITE_API_BASE_URL}/events/${id}/journalists/${journalistId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ status: newStatus }),
    });
    fetchEventJournalists();
  };

  const handleDelete = async () => {
    const token = localStorage.getItem('token');
    await fetch(`${import.meta.env.VITE_API_BASE_URL}/events/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    toast({ title: 'Success', description: 'Event deleted successfully.' });
    navigate('/events');
  };

  const handleSaveEvent = async (formData) => {
    const token = localStorage.getItem('token');
    const method = 'PUT';
    const url = `${import.meta.env.VITE_API_BASE_URL}/events/${id}`;
    
    const body = new FormData();
    for (const key in formData) {
      if (formData[key]) {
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
        fetchEventDetails();
        setIsFormOpen(false);
      } else {
        console.error('Failed to save event');
      }
    } catch (error) {
      console.error('Error saving event:', error);
    }
  };

  if (!event) return <div>Loading...</div>;

  return (
    <>
      <EventFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSave={handleSaveEvent}
        event={event}
        clients={clients}
      />
      <DeleteConfirmationDialog
        open={isConfirmOpen}
        onOpenChange={setIsConfirmOpen}
        onConfirm={handleDelete}
        itemName={event.name}
        itemType="event"
      />
      <div className="container mx-auto p-4">
        <Link to="/events" className="flex items-center text-blue-400 hover:underline mb-4">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Calendar
      </Link>
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold">{event.name}</h1>
          {client && <p className="text-lg text-gray-400">{client.name}</p>}
        </div>
        <Badge>{event.type}</Badge>
      </div>
      
      <Tabs defaultValue="details" className="mt-4">
        <TabsList>
          <TabsTrigger value="details">Details</TabsTrigger>
          <TabsTrigger value="journalists">Journalists ({journalists.length})</TabsTrigger>
          <TabsTrigger value="coverage">Coverage ({coverage.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="details">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mt-4"
          >
            <Card className="glass-effect">
              <CardHeader>
                <CardTitle className="flex items-center"><Calendar className="mr-2 h-5 w-5 text-yellow-400" /> Date</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-lg">{new Date(event.date).toLocaleDateString()}</p>
              </CardContent>
            </Card>
            <Card className="glass-effect">
              <CardHeader>
                <CardTitle className="flex items-center"><Clock className="mr-2 h-5 w-5 text-yellow-400" /> Time</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-lg">{event.start_time} - {event.end_time}</p>
              </CardContent>
            </Card>
            <Card className="glass-effect">
              <CardHeader>
                <CardTitle className="flex items-center"><MapPin className="mr-2 h-5 w-5 text-yellow-400" /> Location</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-lg">{event.location}</p>
              </CardContent>
            </Card>
            <Card className="glass-effect md:col-span-2 lg:col-span-3">
              <CardHeader>
                <CardTitle className="flex items-center"><FileText className="mr-2 h-5 w-5 text-yellow-400" /> Description</CardTitle>
              </CardHeader>
              <CardContent>
                <p>{event.description}</p>
              </CardContent>
            </Card>
          </motion.div>
          <div className="flex justify-end space-x-2 mt-4">
            <Button variant="outline" onClick={() => setIsFormOpen(true)}>
              <Edit className="w-4 h-4 mr-2" />
              Edit Event
            </Button>
            <Button variant="destructive" onClick={() => setIsConfirmOpen(true)}>
              <Trash2 className="w-4 h-4 mr-2" />
              Delete Event
            </Button>
          </div>
        </TabsContent>
        <TabsContent value="journalists">
          {isInviting && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="mb-4"
            >
              <Card className="glass-effect">
                <CardHeader>
                  <CardTitle>Select Journalists to Invite</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center space-x-2 my-2">
                    <Input
                      placeholder="Search journalists..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="flex-grow"
                    />
                    <JournalistFilter
                      clients={clients}
                      events={events}
                      mediaGroups={mediaGroups}
                      media={media}
                      desks={desks}
                      selectedClient={selectedClient}
                      setSelectedClient={setSelectedClient}
                      selectedEvent={selectedEvent}
                      setSelectedEvent={setSelectedEvent}
                      selectedMediaGroup={selectedMediaGroup}
                      setSelectedMediaGroup={setSelectedMediaGroup}
                      selectedMedia={selectedMedia}
                      setSelectedMedia={setSelectedMedia}
                      selectedDesk={filterDesk}
                      setSelectedDesk={setFilterDesk}
                      clearFilters={clearFilters}
                    />
                  </div>
                  <div className="flex items-center space-x-2 my-2">
                    <Checkbox
                      id="select-all"
                      onCheckedChange={handleSelectAll}
                      checked={selectedJournalists.size === filteredJournalists.length && filteredJournalists.length > 0}
                    />
                    <label htmlFor="select-all">Select/Deselect All</label>
                  </div>
                  <div className="max-h-64 overflow-y-auto">
                    {filteredJournalists.map(j => (
                      <div key={j.id} className="flex items-center justify-between p-2">
                        <label htmlFor={`journalist-${j.id}`} className="flex items-center">
                          <Checkbox
                            id={`journalist-${j.id}`}
                            checked={selectedJournalists.has(j.id)}
                            onCheckedChange={() => handleSelectJournalist(j.id)}
                            className="mr-2"
                          />
                          {j.name}
                        </label>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-end space-x-2 mt-4">
                    <Button onClick={handleInvite}>Add Selected</Button>
                    <Button onClick={() => setIsInviting(false)} variant="ghost">Cancel</Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mt-4"
          >
            <div className="flex justify-end mb-4">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="icon" disabled={isSending}>
                    {isSending ? <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-900"></div> : <MoreVertical className="h-4 w-4" />}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => setIsInviting(true)} disabled={isSending}>Invite Journalists</DropdownMenuItem>
                  <DropdownMenuItem onClick={handleSendInvites} disabled={isSending}>Send Invites</DropdownMenuItem>
                  <DropdownMenuItem onClick={handleSendReminders} disabled={isSending}>Send Reminders</DropdownMenuItem>
                  <DropdownMenuItem onClick={handleExport} disabled={isSending}>Export to Excel</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
            <Card className="glass-effect">
              <CardContent>
                {journalists.map(j => (
                  <div key={j.id} className="flex items-center justify-between p-4 border-b border-white/10">
                    <div>
                      <p className="font-semibold text-white">{j.name}</p>
                      <p className="text-sm text-gray-400">{j.media.join(', ')}</p>
                    </div>
                    <Select
                      value={j.status}
                      onValueChange={(newStatus) => handleStatusChange(j.id, newStatus)}
                    >
                      <SelectTrigger className="w-[180px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Invited">Invited</SelectItem>
                        <SelectItem value="Attending">Attending</SelectItem>
                        <SelectItem value="Declined">Declined</SelectItem>
                        <SelectItem value="Maybe">Maybe</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                ))}
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>
        <TabsContent value="coverage">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mt-4"
          >
            {coverage.map(c => (
              <Card key={c.id} className="glass-effect">
                <CardHeader>
                  <CardTitle>{c.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-400 mb-4">{c.journalist_name}</p>
                  <a href={c.url} target="_blank" rel="noopener noreferrer" className="text-yellow-400 hover:underline flex items-center">
                    <LinkIcon className="inline mr-2 h-4 w-4" />
                    View Article
                  </a>
                </CardContent>
              </Card>
            ))}
          </motion.div>
        </TabsContent>
      </Tabs>
    </div>
    </>
  );
};

export default EventDetailPage;
