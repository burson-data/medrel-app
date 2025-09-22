import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { UploadCloud, Building2 } from 'lucide-react';
import { Label } from '@/components/ui/label';
import Select from 'react-select/creatable';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { useToast } from '@/components/ui/use-toast';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/contexts/AuthContext';
const MediaForm = ({ open, onOpenChange, media, onSave }) => {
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
    type: '',
    focus: '',
    headquarters: '',
    redaksiEmail: '',
    phone: '',
    website: '',
    social_media: '',
    distribution_area: '',
    notes: '',
    desks: [],
    media_group_id: null,
  });
  const [deskOptions, setDeskOptions] = useState([]);
  const [mediaGroupOptions, setMediaGroupOptions] = useState([]);
  const [mediaProfile, setMediaProfile] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);
  const [logoFile, setLogoFile] = useState(null);
  const { toast } = useToast();
  const { token } = useAuth();
  const fileInputRef = useRef(null);

  useEffect(() => {
    const fetchDesks = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/desks`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        setDeskOptions(data.map(d => ({ value: d.name, label: d.name })));
      } catch (error) {
        console.error('Error fetching desks:', error);
      }
    };
    const fetchMediaGroups = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/media-groups`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        setMediaGroupOptions(data.map(g => ({ value: g.id, label: g.name })));
      } catch (error) {
        console.error('Error fetching media groups:', error);
      }
    };
    if (open) {
      fetchDesks();
      fetchMediaGroups();
    }
  }, [open]);

  useEffect(() => {
    if (media) {
      setFormData({
        name: media.name || '',
        type: media.type || '',
        focus: media.focus || '',
        headquarters: media.headquarters || '',
        redaksiEmail: media.redaksiEmail || '',
        phone: media.phone || '',
        website: media.website || '',
        social_media: media.social_media || '',
        distribution_area: media.distribution_area || '',
        notes: media.notes || '',
        desks: media.desks ? media.desks.map(d => d.name) : [],
        media_group_id: media.media_group_id || null,
        logo: media.logo || null,
      });
      setLogoPreview(media.logo ? `/${media.logo}` : null);
      setLogoFile(null);
    } else {
      setFormData({
        name: '',
        type: '',
        focus: '',
        headquarters: '',
        redaksiEmail: '',
        phone: '',
        website: '',
        social_media: '',
        distribution_area: '',
        notes: '',
        desks: [],
        media_group_id: null,
        logo: null,
      });
      setLogoPreview(null);
      setLogoFile(null);
    }
    setMediaProfile(null);
  }, [media, open]);

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith('image/')) {
      setLogoFile(file);
      setLogoPreview(URL.createObjectURL(file));
    } else {
      toast({
        title: 'Invalid File Type',
        description: 'Please select an image file.',
        variant: 'destructive',
      });
    }
  };

  const handleDeskChange = (selectedOptions) => {
    setFormData((prev) => ({ ...prev, desks: selectedOptions.map(o => o.value) }));
  };

  const handleMediaGroupChange = (selectedOption) => {
    setFormData((prev) => ({ ...prev, media_group_id: selectedOption ? selectedOption.value : null }));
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
    if (formData.name.trim() === '') {
      toast({
        title: '⚠️ Validation Error',
        description: 'Media Name is a required field.',
        variant: 'destructive',
      });
      return;
    }
    
    const dataToSend = new FormData();
    for (const key in formData) {
      if (key === 'desks') {
        formData[key].forEach(desk => dataToSend.append('desks[]', desk));
      } else if (formData[key] !== null) {
        dataToSend.append(key, formData[key]);
      }
    }
    if (mediaProfile) {
      dataToSend.append('media_profile', mediaProfile);
    }
    if (logoFile) {
      dataToSend.append('logo', logoFile);
    }

    // This is a workaround because FormData doesn't nicely show up in console.log
    const plainFormData = { ...formData };
    if (mediaProfile) {
      plainFormData.media_profile = mediaProfile.name;
    }
    
    onSave(dataToSend, plainFormData);
    toast({
      title: `✅ Media ${media ? 'Updated' : 'Added'}`,
      description: `${plainFormData.name} has been successfully saved.`,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] glass-effect border-white/10 text-white flex flex-col max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="gradient-text">{media ? 'Edit Media' : 'Add New Media'}</DialogTitle>
          <DialogDescription className="text-gray-400">
            {media ? 'Update the details for this media organization.' : 'Enter the details for the new media organization.'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex-grow overflow-y-auto pr-6">
          <div className="grid gap-4 py-4">
            <div className="flex flex-col items-center gap-4">
              <Avatar className="w-24 h-24 border-4 border-yellow-500/30">
                <AvatarImage src={logoPreview} alt={formData.name} className="object-cover" />
                <AvatarFallback className="bg-gray-800">
                  <Building2 className="w-10 h-10 text-gray-500" />
                </AvatarFallback>
              </Avatar>
              <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()}>
                <UploadCloud className="w-4 h-4 mr-2" />
                Upload Logo
              </Button>
              <Input
                type="file"
                ref={fileInputRef}
                onChange={handleLogoChange}
                className="hidden"
                accept="image/*"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right text-gray-300">Name<span className="text-red-500">*</span></Label>
              <Input id="name" value={formData.name} onChange={handleChange} className="col-span-3 bg-white/5 border-white/10" required />
            </div>
            <div className="grid grid-cols-4 items-start gap-4">
              <Label htmlFor="media_group_id" className="text-right text-gray-300 pt-2">Media Group</Label>
              <Select
                id="media_group_id"
                isClearable
                options={mediaGroupOptions}
                value={mediaGroupOptions.find(o => o.value === formData.media_group_id)}
                onChange={handleMediaGroupChange}
                className="col-span-3"
                placeholder="Select a media group..."
                styles={customSelectStyles}
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="type" className="text-right text-gray-300">Jenis media</Label>
              <Input id="type" value={formData.type} onChange={handleChange} className="col-span-3 bg-white/5 border-white/10" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="focus" className="text-right text-gray-300">Focus</Label>
              <Input id="focus" value={formData.focus} onChange={handleChange} className="col-span-3 bg-white/5 border-white/10" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="headquarters" className="text-right text-gray-300">Headquarters</Label>
              <Input id="headquarters" value={formData.headquarters} onChange={handleChange} className="col-span-3 bg-white/5 border-white/10" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="redaksiEmail" className="text-right text-gray-300">Editorial Email</Label>
              <Input id="redaksiEmail" type="email" value={formData.redaksiEmail} onChange={handleChange} className="col-span-3 bg-white/5 border-white/10" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="phone" className="text-right text-gray-300">Nomor telepon redaksi</Label>
              <Input id="phone" value={formData.phone} onChange={handleChange} className="col-span-3 bg-white/5 border-white/10" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="website" className="text-right text-gray-300">Website</Label>
              <Input id="website" value={formData.website} onChange={handleChange} className="col-span-3 bg-white/5 border-white/10" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="social_media" className="text-right text-gray-300">Akun media sosial</Label>
              <Input id="social_media" value={formData.social_media} onChange={handleChange} className="col-span-3 bg-white/5 border-white/10" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="distribution_area" className="text-right text-gray-300">Wilayah distribusi</Label>
              <Input id="distribution_area" value={formData.distribution_area} onChange={handleChange} className="col-span-3 bg-white/5 border-white/10" />
            </div>
            <div className="grid grid-cols-4 items-start gap-4">
              <Label htmlFor="desks" className="text-right text-gray-300 pt-2">Desk tersedia</Label>
              <Select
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
            <div className="grid grid-cols-4 items-start gap-4">
              <Label htmlFor="media_profile" className="text-right text-gray-300 pt-2">Media Profile</Label>
              <Input id="media_profile" type="file" accept=".doc,.docx,.pdf" onChange={(e) => setMediaProfile(e.target.files[0])} className="col-span-3 bg-white/5 border-white/10" />
            </div>
            <div className="grid grid-cols-4 items-start gap-4">
              <Label htmlFor="notes" className="text-right text-gray-300 pt-2">Notes</Label>
              <Textarea id="notes" value={formData.notes} onChange={handleChange} className="col-span-3 bg-white/5 border-white/10" placeholder="Add any notes or description..."/>
            </div>
          </div>
          <DialogFooter className="mt-4">
            <Button type="submit">Save changes</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default MediaForm;
