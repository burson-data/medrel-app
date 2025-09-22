import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Mail, Phone, MapPin, Briefcase } from 'lucide-react';

const JournalistDetailModal = ({ journalist, isOpen, onClose }) => {
  if (!journalist) return null;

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

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="glass-effect border-white/10 text-white max-w-2xl">
        <DialogHeader>
          <DialogTitle className="gradient-text text-2xl">{journalist.name}</DialogTitle>
          <DialogDescription className="text-yellow-400">{journalist.position}</DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {renderField(Mail, "Email", journalist.email)}
            {renderField(Phone, "Phone", journalist.phone)}
            {renderField(MapPin, "Location", journalist.location)}
          </div>

          {journalist.media && journalist.media.length > 0 && (
            <div>
              <h4 className="text-lg font-semibold mb-2 text-gray-300">Media</h4>
              <div className="flex flex-wrap gap-2">
                {journalist.media.map(m => (
                  <Badge key={m.id} variant="outline" className="text-xs border-yellow-500/30 text-yellow-300">{m.name}</Badge>
                ))}
              </div>
            </div>
          )}

          {journalist.desks && journalist.desks.length > 0 && (
            <div>
              <h4 className="text-lg font-semibold mb-2 text-gray-300">Desks</h4>
              <div className="flex flex-wrap gap-2">
                {journalist.desks.map(desk => (
                  <Badge key={desk.id} variant="outline" className="text-xs border-white/20 text-gray-300">{desk.name}</Badge>
                ))}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default JournalistDetailModal;
