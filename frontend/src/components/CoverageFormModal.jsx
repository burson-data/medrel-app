import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { useToast } from '@/components/ui/use-toast';

const CoverageFormModal = ({ isOpen, onClose, onSave, eventId }) => {
  const [journalists, setJournalists] = useState([]);
  const [coverageItems, setCoverageItems] = useState([]);
  const [bulkText, setBulkText] = useState('');
  const { toast } = useToast();

  useEffect(() => {
    if (isOpen) {
      const token = localStorage.getItem('token');
      fetch(`${import.meta.env.VITE_API_BASE_URL}/journalists`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(data => setJournalists(data));
      
      // Reset state on open
      setCoverageItems([{ journalist_id: '', title: '', url: '', file: null }]);
      setBulkText('');
    }
  }, [isOpen]);

  const handleItemChange = (index, field, value) => {
    const newItems = [...coverageItems];
    newItems[index][field] = value;
    setCoverageItems(newItems);
  };

  const addItem = () => {
    setCoverageItems([...coverageItems, { journalist_id: '', title: '', url: '', file: null }]);
  };

  const removeItem = (index) => {
    const newItems = coverageItems.filter((_, i) => i !== index);
    setCoverageItems(newItems);
  };

  const handleParse = () => {
    const lines = bulkText.split('\n').filter(line => line.trim() !== '');
    const parsedItems = lines.map(line => {
      const [journalistName, title, url] = line.split('\t');
      const journalist = journalists.find(j => j.name.toLowerCase() === journalistName?.trim().toLowerCase());
      return {
        journalist_id: journalist ? journalist.id : '',
        title: title || '',
        url: url || '',
        file: null,
        error: !journalist ? `Journalist "${journalistName}" not found.` : null
      };
    });

    if (parsedItems.some(item => item.error)) {
      toast({
        title: 'Warning',
        description: 'Some journalists could not be found. Please select them manually.',
        variant: 'destructive',
      });
    }

    setCoverageItems(parsedItems);
  };

  const handleSave = () => {
    const payload = {
      event_id: eventId,
      coverages: coverageItems.map(item => ({
        journalist_id: item.journalist_id,
        title: item.title,
        url: item.url,
        // Note: file uploads are not supported in this bulk-paste method
      })),
    };
    onSave(payload);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle>Add Coverage</DialogTitle>
        </DialogHeader>
        
        <div className="grid gap-4 py-2">
          <Label htmlFor="bulk-add">Paste from spreadsheet (Journalist Name, Title, URL)</Label>
          <Textarea
            id="bulk-add"
            value={bulkText}
            onChange={(e) => setBulkText(e.target.value)}
            placeholder="John Doe\tMy Article Title\thttps://example.com/article"
            rows={5}
          />
          <Button onClick={handleParse} className="w-full">Parse Pasted Text</Button>
        </div>

        <div className="grid gap-4 py-4 max-h-[40vh] overflow-y-auto">
          {coverageItems.map((item, index) => (
            <div key={index} className="grid grid-cols-5 items-center gap-4 border-b pb-4">
              <Select 
                value={item.journalist_id}
                onValueChange={(value) => handleItemChange(index, 'journalist_id', value)}
              >
                <SelectTrigger className={item.error ? 'border-red-500' : ''}>
                  <SelectValue placeholder="Select a journalist" />
                </SelectTrigger>
                <SelectContent>
                  {journalists.map(j => (
                    <SelectItem key={j.id} value={j.id}>{j.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input placeholder="Title" value={item.title} onChange={(e) => handleItemChange(index, 'title', e.target.value)} />
              <Input placeholder="URL" value={item.url} onChange={(e) => handleItemChange(index, 'url', e.target.value)} />
              <Input type="file" onChange={(e) => handleItemChange(index, 'file', e.target.files[0])} />
              <Button variant="destructive" onClick={() => removeItem(index)}>Remove</Button>
            </div>
          ))}
        </div>
        <Button onClick={addItem} className="mt-4">Add Another Coverage</Button>
        <DialogFooter>
          <Button onClick={handleSave}>Save All</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CoverageFormModal;
