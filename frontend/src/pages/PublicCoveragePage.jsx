import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';

const PublicCoveragePage = () => {
  const { eventId, journalistId } = useParams();
  const [event, setEvent] = useState(null);
  const [journalist, setJournalist] = useState(null);
  const [formData, setFormData] = useState({ title: '', url: '', file: null });
  const { toast } = useToast();

  useEffect(() => {
    // In a real app, you'd fetch event and journalist details
    // For now, we'll just display the IDs
  }, [eventId, journalistId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    setFormData(prev => ({ ...prev, file: e.target.files[0] }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const body = new FormData();
    body.append('title', formData.title);
    body.append('url', formData.url);
    body.append('file', formData.file);

    const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/public/events/${eventId}/coverage/${journalistId}`, {
      method: 'POST',
      body,
    });

    if (res.ok) {
      toast({ title: 'Success', description: 'Coverage submitted successfully.' });
      setFormData({ title: '', url: '', file: null });
    } else {
      toast({ title: 'Error', description: 'Failed to submit coverage.', variant: 'destructive' });
    }
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Submit Coverage</h1>
      <p className="mb-4">Event ID: {eventId}, Journalist ID: {journalistId}</p>
      <form onSubmit={handleSubmit} className="space-y-4 max-w-lg mx-auto">
        <div>
          <Label htmlFor="title">Article Title</Label>
          <Input id="title" name="title" value={formData.title} onChange={handleChange} required />
        </div>
        <div>
          <Label htmlFor="url">Article URL</Label>
          <Input id="url" name="url" type="url" value={formData.url} onChange={handleChange} required />
        </div>
        <div>
          <Label htmlFor="file">File (Optional)</Label>
          <Input id="file" name="file" type="file" onChange={handleFileChange} />
        </div>
        <Button type="submit">Submit</Button>
      </form>
    </div>
  );
};

export default PublicCoveragePage;
