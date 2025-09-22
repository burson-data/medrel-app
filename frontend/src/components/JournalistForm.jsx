import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import Select from 'react-select';
import CreatableSelect from 'react-select/creatable';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/use-toast';
import { X, Plus, UploadCloud, User } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

const JournalistForm = ({ open, onOpenChange, journalist, onSave }) => {
  const customSelectStyles = {
    control: (provided, state) => ({
      ...provided,
      backgroundColor: 'rgba(255, 255, 255, 0.05)',
      borderColor: state.isFocused ? 'rgba(255, 215, 0, 0.5)' : 'rgba(255, 255, 255, 0.1)',
      color: 'white',
      borderRadius: '0.375rem',
      boxShadow: state.isFocused ? '0 0 0 1px rgba(255, 215, 0, 0.5)' : 'none',
      '&:hover': {
        borderColor: state.isFocused ? 'rgba(255, 215, 0, 0.5)' : 'rgba(255, 255, 255, 0.2)',
      }
    }),
    menu: (provided) => ({
      ...provided,
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      backdropFilter: 'blur(10px)',
      borderColor: 'rgba(255, 255, 255, 0.1)',
    }),
    option: (provided, state) => ({
      ...provided,
      backgroundColor: state.isSelected ? 'rgba(252, 211, 77, 0.2)' : state.isFocused ? 'rgba(255, 255, 255, 0.1)' : 'transparent',
      color: 'white',
    }),
    control: (provided, state) => ({
      ...provided,
      backgroundColor: 'rgba(255, 255, 255, 0.05)',
      borderColor: state.isFocused ? 'rgba(255, 215, 0, 0.5)' : 'rgba(255, 255, 255, 0.1)',
      color: 'white',
      borderRadius: '0.375rem',
      boxShadow: state.isFocused ? '0 0 0 1px rgba(255, 215, 0, 0.5)' : 'none',
      '&:hover': {
        borderColor: state.isFocused ? 'rgba(255, 215, 0, 0.5)' : 'rgba(255, 255, 255, 0.2)',
      }
    }),
    singleValue: (provided) => ({
      ...provided,
      color: 'white',
    }),
    multiValue: (provided) => ({
      ...provided,
      backgroundColor: 'rgba(255, 255, 255, 0.1)',
    }),
    multiValueLabel: (provided) => ({
      ...provided,
      color: 'white',
    }),
    input: (provided) => ({
      ...provided,
      color: 'white',
    }),
  };

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    media: [],
    desks: [],
    location: '',
    position: '',
    avatar: null,
  });
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [currentMedia, setCurrentMedia] = useState('');
  const [currentDesk, setCurrentDesk] = useState('');
  const [availableMedia, setAvailableMedia] = useState([]);
  const [deskOptions, setDeskOptions] = useState([]);
  const { toast } = useToast();
  const { token } = useAuth();
  const fileInputRef = useRef(null);

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_BASE_URL}/media/names`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => setAvailableMedia(data));
    fetch(`${import.meta.env.VITE_API_BASE_URL}/desks`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => setDeskOptions(data.map(d => ({ value: d.name, label: d.name }))));
  }, [token, open]);

  useEffect(() => {
    if (journalist) {
      setFormData({
        name: journalist.name || '',
        email: journalist.email || '',
        phone: journalist.phone || '',
        location: journalist.location || '',
        position: journalist.position || '',
        media: Array.isArray(journalist.media) ? journalist.media.map(m => m.name) : [],
        desks: Array.isArray(journalist.desks) ? journalist.desks.map(d => d.name) : [],
        avatar: journalist.avatar || null,
      });
      setAvatarPreview(journalist.avatar || null);
    } else {
      setFormData({
        name: '',
        email: '',
        phone: '',
        media: [],
        desks: [],
        location: '',
        position: '',
        avatar: null,
      });
      setAvatarPreview(null);
    }
    setCurrentMedia('');
    setCurrentDesk('');
  }, [journalist, open]);

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result);
        setFormData(prev => ({ ...prev, avatar: reader.result }));
      };
      reader.readAsDataURL(file);
    } else {
      toast({
        title: 'Invalid File Type',
        description: 'Please select an image file.',
        variant: 'destructive',
      });
    }
  };

  const handleMediaChange = (selectedOptions) => {
    setFormData(prev => ({ ...prev, media: selectedOptions ? selectedOptions.map(o => o.value) : [] }));
  };

  const handleDeskChange = (selectedOptions) => {
    setFormData((prev) => ({ ...prev, desks: selectedOptions.map(o => o.value) }));
  };

  const handleCreateDesk = async (deskName) => {
    const newOption = { value: deskName, label: deskName };
    setDeskOptions((prev) => [...prev, newOption]);
    setFormData((prev) => ({
      ...prev,
      desks: [...prev.desks, newOption.value],
    }));

    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/desks`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ name: deskName }),
      });
      if (!response.ok) {
        throw new Error('Failed to save new desk.');
      }
    } catch (error) {
      console.error('Error creating desk:', error);
      toast({
        title: '⚠️ Error',
        description: 'Could not save the new desk. Please try again.',
        variant: 'destructive',
      });
      setDeskOptions((prev) => prev.filter(o => o.value !== deskName));
      setFormData((prev) => ({
        ...prev,
        desks: prev.desks.filter(d => d !== deskName),
      }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.name.trim() === '' || formData.media.length === 0 || formData.desks.length === 0) {
      toast({
        title: '⚠️ Validation Error',
        description: 'Name, Media, and Desks are required fields.',
        variant: 'destructive',
      });
      return;
    }
    if (formData.email.trim() === '' && formData.phone.trim() === '') {
      toast({
        title: '⚠️ Validation Error',
        description: 'Please provide either an email or a phone number.',
        variant: 'destructive',
      });
      return;
    }
    const finalData = {
      ...formData,
      id: journalist ? journalist.id : Date.now(),
      avatar: formData.avatar,
    };
    onSave(finalData);
    toast({
      title: `✅ Journalist ${journalist ? 'Updated' : 'Added'}`,
      description: `${finalData.name} has been successfully saved.`,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px] glass-effect border-white/10 text-white max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="gradient-text">{journalist ? 'Edit Journalist' : 'Add New Journalist'}</DialogTitle>
          <DialogDescription className="text-gray-400">
            {journalist ? 'Update the details for this journalist.' : 'Enter the details for the new journalist.'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">

            <div className="flex flex-col items-center gap-4">
              <Avatar className="w-24 h-24 border-4 border-yellow-500/30">
                <AvatarImage src={avatarPreview} alt={formData.name} className="object-cover" />
                <AvatarFallback className="bg-gray-800">
                  <User className="w-10 h-10 text-gray-500" />
                </AvatarFallback>
              </Avatar>
              <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()}>
                <UploadCloud className="w-4 h-4 mr-2" />
                Upload Photo
              </Button>
              <Input
                type="file"
                ref={fileInputRef}
                onChange={handleAvatarChange}
                className="hidden"
                accept="image/*"
              />
            </div>
            
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right text-gray-300">Name<span className="text-red-500">*</span></Label>
              <Input id="name" value={formData.name} onChange={handleChange} className="col-span-3 bg-white/5 border-white/10" required />
            </div>
            
            <div className="grid grid-cols-4 items-start gap-4">
              <Label htmlFor="media" className="text-right text-gray-300 pt-2">Media<span className="text-red-500">*</span></Label>
              <div className="col-span-3">
                <Select
                  id="media"
                  isMulti
                  options={availableMedia.map(m => ({ value: m, label: m }))}
                  value={formData.media.map(m => ({ value: m, label: m }))}
                  onChange={handleMediaChange}
                  styles={customSelectStyles}
                  placeholder="Select a media outlet"
                />
              </div>
            </div>

            <div className="grid grid-cols-4 items-start gap-4">
              <Label htmlFor="desks" className="text-right text-gray-300 pt-2">Desks<span className="text-red-500">*</span></Label>
              <CreatableSelect
                id="desks"
                isMulti
                options={deskOptions}
                value={deskOptions.filter(o => formData.desks.includes(o.value))}
                onChange={handleDeskChange}
                onCreateOption={handleCreateDesk}
                className="col-span-3"
                placeholder="Select or create desks..."
                styles={customSelectStyles}
              />
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="email" className="text-right text-gray-300">Email<span className="text-red-500">*</span></Label>
              <Input id="email" type="email" value={formData.email} onChange={handleChange} className="col-span-3 bg-white/5 border-white/10" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="phone" className="text-right text-gray-300">Phone<span className="text-red-500">*</span></Label>
              <Input id="phone" value={formData.phone} onChange={handleChange} className="col-span-3 bg-white/5 border-white/10" />
            </div>
             <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="location" className="text-right text-gray-300">Location</Label>
              <Input id="location" value={formData.location} onChange={handleChange} className="col-span-3 bg-white/5 border-white/10" />
            </div>
             <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="position" className="text-right text-gray-300">Position</Label>
              <Input id="position" value={formData.position} onChange={handleChange} className="col-span-3 bg-white/5 border-white/10" />
            </div>
          </div>
          <DialogFooter>
            <Button type="submit">Save changes</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default JournalistForm;
