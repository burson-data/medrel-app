import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { useToast } from '@/components/ui/use-toast';
import { DatePicker } from '@/components/ui/date-picker';
import { TimePicker } from '@/components/ui/time-picker';

const EventFormModal = ({ isOpen, onClose, onSave, event, clients }) => {
  const [formData, setFormData] = useState({
    name: '',
    type: 'event',
    date: '',
    start_time: '',
    end_time: '',
    location: '',
    description: '',
    client_id: '',
    file: null,
    release_date: '',
    release_time: '',
  });
  const { toast } = useToast();

  useEffect(() => {
    if (isOpen && event) {
      let releaseDate = '';
      let releaseTime = '';
      if (event.release_date) {
        const release = new Date(event.release_date);
        releaseDate = release.toISOString().split('T')[0];
        releaseTime = release.getHours().toString().padStart(2, '0') + ':' + release.getMinutes().toString().padStart(2, '0');
      }

      setFormData({
        name: event.name || '',
        type: event.type || 'event',
        date: event.date ? new Date(event.date).toISOString().split('T')[0] : '',
        start_time: event.start_time ? event.start_time.substring(0, 5) : '',
        end_time: event.end_time ? event.end_time.substring(0, 5) : '',
        location: event.location || '',
        description: event.description || '',
        client_id: event.client_id || '',
        file: null,
        release_date: releaseDate,
        release_time: releaseTime,
      });
    } else if (isOpen) {
      setFormData({
        name: '',
        type: 'event',
        date: '',
        start_time: '',
        end_time: '',
        location: '',
        description: '',
        client_id: '',
        file: null,
        release_date: '',
        release_time: '',
      });
    }
  }, [event, isOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleDateChange = (date, field = 'date') => {
    setFormData(prev => ({ ...prev, [field]: date ? date.toISOString().split('T')[0] : '' }));
  };

  const handleTimeChange = (time, field) => {
    if (time instanceof Date) {
      const formattedTime = time.getHours().toString().padStart(2, '0') + ':' + time.getMinutes().toString().padStart(2, '0');
      setFormData(prev => ({ ...prev, [field]: formattedTime }));
    } else {
      setFormData(prev => ({ ...prev, [field]: time }));
    }
  };

  const handleFileChange = (e) => {
    setFormData(prev => ({ ...prev, file: e.target.files[0] }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const dataToSave = { ...formData };

    if (dataToSave.type === 'press_release') {
      if (dataToSave.release_date && dataToSave.release_time) {
        dataToSave.release_date = `${dataToSave.release_date} ${dataToSave.release_time}`;
      }
      delete dataToSave.date;
      delete dataToSave.start_time;
      delete dataToSave.end_time;
    } else {
      delete dataToSave.release_date;
    }
    
    delete dataToSave.release_time;
    onSave(dataToSave);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="glass-effect border-white/10 text-white sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="gradient-text">{event ? 'Edit Event' : 'Create New Event'}</DialogTitle>
          <DialogDescription className="text-gray-400">
            Fill in the details for the event.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="type">Type</Label>
            <Select name="type" value={formData.type} onValueChange={(value) => setFormData(prev => ({ ...prev, type: value }))}>
              <SelectTrigger className="bg-white/5 border-white/10"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="event">Event</SelectItem>
                <SelectItem value="press_release">Press Release</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="name">Name</Label>
            <Input id="name" name="name" value={formData.name} onChange={handleChange} required className="bg-white/5 border-white/10" />
          </div>
          <div>
            <Label htmlFor="client_id">Client</Label>
            <Select name="client_id" value={String(formData.client_id)} onValueChange={(value) => setFormData(prev => ({ ...prev, client_id: value }))}>
              <SelectTrigger className="bg-white/5 border-white/10"><SelectValue placeholder="Select a client" /></SelectTrigger>
              <SelectContent>
                {clients.map(client => (
                  <SelectItem key={client.id} value={String(client.id)}>{client.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {formData.type === 'event' ? (
            <>
              <div>
                <Label htmlFor="date">Date</Label>
                <DatePicker date={formData.date ? new Date(formData.date) : null} setDate={(date) => handleDateChange(date, 'date')} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="start_time">Start Time</Label>
                  <TimePicker value={formData.start_time} onChange={(time) => handleTimeChange(time, 'start_time')} />
                </div>
                <div>
                  <Label htmlFor="end_time">End Time</Label>
                  <TimePicker value={formData.end_time} onChange={(time) => handleTimeChange(time, 'end_time')} />
                </div>
              </div>
              <div>
                <Label htmlFor="location">Location</Label>
                <Input id="location" name="location" value={formData.location} onChange={handleChange} className="bg-white/5 border-white/10" />
              </div>
            </>
          ) : (
            <>
              <div>
                <Label htmlFor="file">Press Release File</Label>
                <Input id="file" name="file" type="file" onChange={handleFileChange} className="bg-white/5 border-white/10" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="release_date">Release Date</Label>
                  <DatePicker date={formData.release_date ? new Date(formData.release_date) : null} setDate={(date) => handleDateChange(date, 'release_date')} />
                </div>
                <div>
                  <Label htmlFor="release_time">Release Time</Label>
                  <TimePicker value={formData.release_time} onChange={(time) => handleTimeChange(time, 'release_time')} />
                </div>
              </div>
            </>
          )}
          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" name="description" value={formData.description} onChange={handleChange} className="bg-white/5 border-white/10" />
          </div>
          <DialogFooter>
            <Button type="submit">Save</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EventFormModal;
