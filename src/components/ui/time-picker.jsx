import React from 'react';
import { Clock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const TimePicker = ({ value, onChange, className }) => {
  const [hour, minute] = value ? value.split(':').map(Number) : [0, 0];

  const handleHourChange = (newHour) => {
    onChange(`${String(newHour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`);
  };

  const handleMinuteChange = (newMinute) => {
    onChange(`${String(hour).padStart(2, '0')}:${String(newMinute).padStart(2, '0')}`);
  };

  return (
    <div className={cn('flex items-center space-x-2', className)}>
      <Clock className="w-4 h-4 text-yellow-500" />
      <Select value={hour} onValueChange={handleHourChange}>
        <SelectTrigger className="w-20">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {Array.from({ length: 24 }, (_, i) => (
            <SelectItem key={i} value={i}>
              {String(i).padStart(2, '0')}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <span>:</span>
      <Select value={minute} onValueChange={handleMinuteChange}>
        <SelectTrigger className="w-20">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {Array.from({ length: 60 }, (_, i) => (
            <SelectItem key={i} value={i}>
              {String(i).padStart(2, '0')}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

export { TimePicker };
