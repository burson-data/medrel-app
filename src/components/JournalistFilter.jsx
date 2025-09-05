import React from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Filter } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';

const JournalistFilter = ({
  clients,
  events,
  mediaGroups,
  media,
  desks,
  selectedClient,
  setSelectedClient,
  selectedEvent,
  setSelectedEvent,
  selectedMediaGroup,
  setSelectedMediaGroup,
  selectedMedia,
  setSelectedMedia,
  selectedDesk,
  setSelectedDesk,
  clearFilters,
}) => {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline">
          <Filter className="w-4 h-4 mr-2" />
          Filters
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80">
        <div className="grid gap-4">
          <div className="space-y-2">
            <h4 className="font-medium leading-none">Filter Journalists</h4>
            <p className="text-sm text-muted-foreground">
              Refine your search by selecting various criteria.
            </p>
          </div>
          <div className="grid gap-2">
            <div className="grid grid-cols-3 items-center gap-4">
              <Label htmlFor="client">Client</Label>
              <Select value={selectedClient} onValueChange={setSelectedClient}>
                <SelectTrigger className="col-span-2">
                  <SelectValue placeholder="All Clients" />
                </SelectTrigger>
                <SelectContent position="item-aligned">
                  <SelectItem value="all">All Clients</SelectItem>
                  {clients.map(client => (
                    <SelectItem key={client.id} value={String(client.id)}>{client.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-3 items-center gap-4">
              <Label htmlFor="event">Event</Label>
              <Select value={selectedEvent} onValueChange={setSelectedEvent}>
                <SelectTrigger className="col-span-2">
                  <SelectValue placeholder="All Events" />
                </SelectTrigger>
                <SelectContent position="item-aligned">
                  <SelectItem value="all">All Events</SelectItem>
                  {events
                    .filter(event => !selectedClient || selectedClient === 'all' || event.client_id === parseInt(selectedClient))
                    .map(event => (
                      <SelectItem key={event.id} value={String(event.id)}>{event.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-3 items-center gap-4">
              <Label htmlFor="media-group">Media Group</Label>
              <Select value={selectedMediaGroup} onValueChange={(value) => setSelectedMediaGroup(value === '__all__' ? '' : value)}>
                <SelectTrigger className="col-span-2">
                  <SelectValue placeholder="All Media Groups" />
                </SelectTrigger>
                <SelectContent position="item-aligned">
                  <SelectItem value="__all__">All Media Groups</SelectItem>
                  {mediaGroups.map(group => (
                    <SelectItem key={group.id} value={String(group.id)}>{group.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-3 items-center gap-4">
              <Label htmlFor="media">Media</Label>
              <Select value={selectedMedia} onValueChange={(value) => setSelectedMedia(value === '__all__' ? '' : value)}>
                <SelectTrigger className="col-span-2">
                  <SelectValue placeholder="All Media" />
                </SelectTrigger>
                <SelectContent position="item-aligned">
                  <SelectItem value="__all__">All Media</SelectItem>
                  {media.map(mediaItem => (
                    <SelectItem key={mediaItem} value={mediaItem}>{mediaItem}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-3 items-center gap-4">
              <Label htmlFor="desk">Desk</Label>
              <Select value={selectedDesk} onValueChange={(value) => setSelectedDesk(value === '__all__' ? '' : value)}>
                <SelectTrigger className="col-span-2">
                  <SelectValue placeholder="All Desks" />
                </SelectTrigger>
                <SelectContent position="item-aligned">
                  <SelectItem value="__all__">All Desks</SelectItem>
                  {desks.map(desk => (
                    <SelectItem key={desk} value={desk}>{desk}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <Button variant="outline" onClick={clearFilters}>Clear All Filters</Button>
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default JournalistFilter;
