import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import { Edit, Trash2, FileText } from 'lucide-react';

const MediaGroupManagementModal = ({ isOpen, onClose, onGroupUpdate }) => {
  const [groups, setGroups] = useState([]);
  const [editingGroup, setEditingGroup] = useState(null);
  const [groupName, setGroupName] = useState('');
  const [groupProfile, setGroupProfile] = useState(null);
  const { toast } = useToast();
  const token = localStorage.getItem('token');

  const fetchGroups = async () => {
    try {
      const response = await fetch('/api/media/groups');
      const data = await response.json();
      setGroups(data);
    } catch (error) {
      console.error('Error fetching media groups:', error);
      toast({ title: "Error", description: "Failed to fetch media groups.", variant: "destructive" });
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchGroups();
    }
  }, [isOpen]);

  const handleEdit = (group) => {
    setEditingGroup(group);
    setGroupName(group.name);
  };

  const handleCancelEdit = () => {
    setEditingGroup(null);
    setGroupName('');
    setGroupProfile(null);
  };

  const handleDelete = async (groupId) => {
    if (!window.confirm("Are you sure you want to delete this group?")) return;
    try {
      await fetch(`/api/media/groups/${groupId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      toast({ title: "Success", description: "Media group deleted." });
      fetchGroups();
      onGroupUpdate();
    } catch (error) {
      console.error('Error deleting media group:', error);
      toast({ title: "Error", description: "Failed to delete media group.", variant: "destructive" });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('name', groupName);
    if (groupProfile) {
      formData.append('group_profile', groupProfile);
    }

    const url = editingGroup
      ? `/api/media/groups/${editingGroup.id}`
      : '/api/media/groups';
    const method = editingGroup ? 'PUT' : 'POST';

    try {
      const response = await fetch(url, {
        method,
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData,
      });
      if (!response.ok) throw new Error('Failed to save media group');
      
      toast({ title: "Success", description: `Media group ${editingGroup ? 'updated' : 'created'}.` });
      handleCancelEdit();
      fetchGroups();
      onGroupUpdate();
    } catch (error) {
      console.error('Error saving media group:', error);
      toast({ title: "Error", description: "Failed to save media group.", variant: "destructive" });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl glass-effect">
        <DialogHeader>
          <DialogTitle>Manage Media Groups</DialogTitle>
        </DialogHeader>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-white">Existing Groups</h3>
            <div className="max-h-[60vh] overflow-y-auto pr-4">
              <div className="space-y-4">
                {groups.map((group) => (
                  <Card key={group.id} className="glass-effect">
                    <CardContent className="p-4 flex items-center justify-between">
                      <span className="font-medium text-white">{group.name}</span>
                      <div className="flex items-center space-x-2">
                        {group.group_profile_path && (
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => window.open(`/${group.group_profile_path}`, '_blank')}
                          >
                            <FileText className="h-4 w-4" />
                          </Button>
                        )}
                        <Button variant="outline" size="icon" onClick={() => handleEdit(group)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="destructive" size="icon" onClick={() => handleDelete(group.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-white">{editingGroup ? 'Edit Group' : 'Add New Group'}</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="group-name" className="text-gray-300">Group Name</Label>
                <Input id="group-name" value={groupName} onChange={(e) => setGroupName(e.target.value)} required className="bg-white/5 border-white/10" />
              </div>
              <div>
                <Label htmlFor="group-profile" className="text-gray-300">Group Profile (Word/PDF)</Label>
                <Input id="group-profile" type="file" accept=".doc,.docx,.pdf" onChange={(e) => setGroupProfile(e.target.files[0])} className="bg-white/5 border-white/10" />
              </div>
              <DialogFooter className="mt-6">
                {editingGroup && <Button type="button" variant="ghost" onClick={handleCancelEdit}>Cancel</Button>}
                <Button type="submit">{editingGroup ? 'Save Changes' : 'Add Group'}</Button>
              </DialogFooter>
            </form>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default MediaGroupManagementModal;
