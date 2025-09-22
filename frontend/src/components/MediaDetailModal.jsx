import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Users, MapPin, Mail, Phone, Globe } from 'lucide-react';

const MediaDetailModal = ({ media, isOpen, onClose }) => {
  if (!media) return null;

  const renderField = (Icon, label, value) => {
    if (!value) return null;
    return (
      <div className="flex items-start space-x-3">
        <Icon className="w-5 h-5 text-yellow-400 mt-1 flex-shrink-0" />
        <div>
          <p className="text-sm text-gray-400">{label}</p>
          <p className="text-white">{value}</p>
        </div>
      </div>
    );
  };

  let desks = [];
  try {
    if (typeof media.desks === 'string') {
      desks = JSON.parse(media.desks);
    } else if (Array.isArray(media.desks)) {
      desks = media.desks;
    }
  } catch (e) {
    console.error("Failed to parse desks:", media.desks);
    desks = [];
  }
  if (!Array.isArray(desks)) {
    desks = [];
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="glass-effect border-white/10 text-white max-w-2xl">
        <DialogHeader>
          <DialogTitle className="gradient-text text-2xl">{media.name}</DialogTitle>
          {media.media_group_name && (
            <DialogDescription className="text-yellow-400">{media.media_group_name}</DialogDescription>
          )}
        </DialogHeader>
        <div className="py-4 space-y-6">
          <div className="flex items-center space-x-4">
            <Badge variant="secondary" className="bg-yellow-500/20 text-yellow-300 border-yellow-500/30">{media.type}</Badge>
            <p className="text-gray-300"><span className="font-semibold">Focus:</span> {media.focus}</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {renderField(MapPin, "Headquarters", media.headquarters)}
            {renderField(Mail, "Editorial Email", media.redaksiEmail)}
            {renderField(Phone, "Phone", media.phone)}
            {renderField(Globe, "Website", media.website)}
            {renderField(Users, "Social Media", media.social_media)}
            {renderField(MapPin, "Distribution Area", media.distribution_area)}
          </div>

          {desks.length > 0 && (
            <div>
              <h4 className="text-lg font-semibold mb-2 text-gray-300">Desks</h4>
              <div className="flex flex-wrap gap-2">
                {desks.map(desk => (
                  <Badge key={desk.id} variant="outline" className="text-xs border-white/20 text-gray-300">{desk.name}</Badge>
                ))}
              </div>
            </div>
          )}

          {media.notes && (
            <div>
              <h4 className="text-lg font-semibold mb-2 text-gray-300">Notes</h4>
              <p className="text-gray-400 border-l-2 border-yellow-500/30 pl-3 italic">{media.notes}</p>
            </div>
          )}

          {media.profile_path && (
            <div className="mt-6">
              <Button onClick={() => window.open(`${import.meta.env.VITE_API_BASE_URL}/${media.profile_path}`, '_blank')}>
                View Media Profile
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default MediaDetailModal;
