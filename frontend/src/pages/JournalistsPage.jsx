import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { Users, MapPin, Mail, Plus, Edit, Trash2, Phone, Building, Briefcase, Filter, Search, FileDown, User, AtSign, List, LayoutGrid } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import { useTheme } from '@/contexts/ThemeContext';
import JournalistForm from '@/components/JournalistForm';
import JournalistFilter from '@/components/JournalistFilter';
import JournalistListView from '@/components/JournalistListView';
import JournalistDetailModal from '@/components/JournalistDetailModal';
import Pagination from '@/components/Pagination';
import DeleteConfirmationDialog from '@/components/DeleteConfirmationDialog';
import ExcelJS from 'exceljs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';


const JournalistsPage = () => {
  const [journalists, setJournalists] = useState([]);
  const [media, setMedia] = useState([]);
  const [desks, setDesks] = useState([]);
  const [mediaDetails, setMediaDetails] = useState([]);
  const [clients, setClients] = useState([]);
  const [events, setEvents] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMedia, setSelectedMedia] = useState('');
  const [selectedDesk, setSelectedDesk] = useState('');
  const [selectedMediaGroup, setSelectedMediaGroup] = useState('');
  const [mediaGroups, setMediaGroups] = useState([]);
  const [selectedClient, setSelectedClient] = useState('');
  const [selectedEvent, setSelectedEvent] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(6);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [selectedJournalist, setSelectedJournalist] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const { toast } = useToast();
  const { theme } = useTheme();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const fetchJournalists = (groupId = '') => {
      let url = `${import.meta.env.VITE_API_BASE_URL}/journalists`;
      if (groupId) {
        url += `?media_group_id=${groupId}`;
      }
      fetch(url, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(data => setJournalists(data));
    };

    fetchJournalists(selectedMediaGroup);

    fetch(`${import.meta.env.VITE_API_BASE_URL}/media/names`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => setMedia(data));
    fetch(`${import.meta.env.VITE_API_BASE_URL}/desks`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => setDesks(data.map(d => d.name)));
    fetch(`${import.meta.env.VITE_API_BASE_URL}/media`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => setMediaDetails(data));
    fetch(`${import.meta.env.VITE_API_BASE_URL}/clients`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => setClients(data));
    fetch(`${import.meta.env.VITE_API_BASE_URL}/events`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => setEvents(data));
    fetch(`${import.meta.env.VITE_API_BASE_URL}/media-groups`, {
        headers: { 'Authorization': `Bearer ${token}` }
    })
        .then(res => res.json())
        .then(data => setMediaGroups(data));
  }, [selectedMediaGroup]);

  const filteredJournalists = useMemo(() => {
    return journalists.filter(journalist => {
      const lowerCaseSearch = searchTerm.toLowerCase();
      const matchesSearch = searchTerm === '' ||
        journalist.name.toLowerCase().includes(lowerCaseSearch) ||
        (journalist.position && journalist.position.toLowerCase().includes(lowerCaseSearch));

      const matchesMedia = selectedMedia === '' || selectedMedia === 'all' || journalist.media.some(m => m.name === selectedMedia);
      const matchesDesk = selectedDesk === '' || selectedDesk === 'all' || journalist.desks.some(d => d.name === selectedDesk);
      
      const assignedToEvent = selectedEvent === '' || selectedEvent === 'all' || (journalist.events && journalist.events.some(e => e.id === parseInt(selectedEvent)));

      return matchesSearch && matchesMedia && matchesDesk && assignedToEvent;
    });
  }, [journalists, searchTerm, selectedMedia, selectedDesk, selectedEvent, selectedMediaGroup]);

  const paginatedJournalists = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredJournalists.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredJournalists, currentPage, itemsPerPage]);

  const totalPages = Math.ceil(filteredJournalists.length / itemsPerPage);

  const handleAddClick = () => {
    setSelectedJournalist(null);
    setIsFormOpen(true);
  };

  const handleEditClick = (journalist) => {
    setSelectedJournalist(journalist);
    setIsFormOpen(true);
  };

  const handleViewClick = (journalist) => {
    setSelectedJournalist(journalist);
    setIsDetailModalOpen(true);
  };

  const handleDeleteClick = (journalist) => {
    setSelectedJournalist(journalist);
    setIsConfirmOpen(true);
  };

  const handleSaveJournalist = (journalistData) => {
    const method = selectedJournalist ? 'PUT' : 'POST';
    const url = selectedJournalist
      ? `${import.meta.env.VITE_API_BASE_URL}/journalists/${selectedJournalist.id}`
      : `${import.meta.env.VITE_API_BASE_URL}/journalists`;

    const token = localStorage.getItem('token');
    fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(journalistData),
    })
      .then(res => res.json())
      .then(savedJournalist => {
        if (selectedJournalist) {
          setJournalists(journalists.map(j => j.id === savedJournalist.id ? savedJournalist : j));
        } else {
          setJournalists([...journalists, savedJournalist]);
        }
      });
  };

  const confirmDelete = () => {
    const token = localStorage.getItem('token');
    fetch(`${import.meta.env.VITE_API_BASE_URL}/journalists/${selectedJournalist.id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
    .then(res => {
      if (res.ok) {
        setJournalists(journalists.filter(j => j.id !== selectedJournalist.id));
        toast({
          title: '🗑️ Journalist Deleted',
          description: `${selectedJournalist.name} has been removed from the database.`,
        });
      } else {
        toast({
          title: 'Error',
          description: 'Failed to delete journalist.',
          variant: 'destructive',
        });
      }
    })
    .catch(() => {
      toast({
        title: 'Error',
        description: 'An error occurred while deleting the journalist.',
        variant: 'destructive',
      });
    })
    .finally(() => {
      setIsConfirmOpen(false);
      setSelectedJournalist(null);
    });
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedMedia('');
    setSelectedDesk('');
    setSelectedMediaGroup('');
    setSelectedClient('');
    setSelectedEvent('');
  };

  const handleExport = async () => {
    if (filteredJournalists.length === 0) {
      toast({
        title: 'No Data to Export',
        description: 'There are no journalists matching the current filters.',
        variant: 'destructive',
      });
      return;
    }

    try {
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Journalists');

      worksheet.columns = [
        { header: 'Name', key: 'name', width: 30 },
        { header: 'Position', key: 'position', width: 30 },
        { header: 'Email', key: 'email', width: 30 },
        { header: 'Phone', key: 'phone', width: 20 },
        { header: 'Location', key: 'location', width: 20 },
        { header: 'Media', key: 'media', width: 40 },
        { header: 'Desks', key: 'desks', width: 40 },
      ];

      filteredJournalists.forEach(j => {
        worksheet.addRow({
          name: j.name,
          position: j.position,
          email: j.email,
          phone: j.phone,
          location: j.location,
          media: j.media.map(m => m.name).join(', '),
          desks: j.desks.map(d => d.name).join(', '),
        });
      });

      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = 'journalists.xlsx';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast({
        title: '✅ Export Successful',
        description: `${filteredJournalists.length} journalist(s) have been exported to Excel.`,
      });
    } catch (error) {
      console.error('Export failed:', error);
      toast({
        title: 'Export Failed',
        description: 'An unexpected error occurred while exporting the data.',
        variant: 'destructive',
      });
    }
  };

  return (
    <>
      <Helmet>
        <title>Journalists - Professional Media Directory</title>
        <meta name="description" content="Search, filter, and manage journalists in our database. View profiles, contact information, media outlets, and desks of media professionals." />
        <meta property="og:title" content="Journalists - Professional Media Directory" />
        <meta property="og:description" content="Search, filter, and manage journalists in our database. View profiles, contact information, media outlets, and desks of media professionals." />
      </Helmet>

      <JournalistForm
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        journalist={selectedJournalist}
        onSave={handleSaveJournalist}
      />

      <DeleteConfirmationDialog
        open={isConfirmOpen}
        onOpenChange={setIsConfirmOpen}
        onConfirm={confirmDelete}
        journalistName={selectedJournalist?.name}
      />

      <JournalistDetailModal
        journalist={selectedJournalist}
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
      />

      <div className="min-h-screen pt-8">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="flex items-center justify-between mb-8"
          >
            <div>
              <h1 className="text-4xl font-bold gradient-text mb-2">
                Journalist Database
              </h1>
              <p className="text-muted-foreground">
                Search, filter, and manage professional profiles.
              </p>
            </div>
            
            <div className="flex items-center space-x-2">
              <div className="flex items-center rounded-lg bg-muted p-1">
                <Button
                  onClick={() => setViewMode('grid')}
                  variant={viewMode === 'grid' ? 'primary' : 'ghost'}
                  size="sm"
                  className="px-3"
                >
                  <LayoutGrid className="w-4 h-4" />
                </Button>
                <Button
                  onClick={() => setViewMode('list')}
                  variant={viewMode === 'list' ? 'primary' : 'ghost'}
                  size="sm"
                  className="px-3"
                >
                  <List className="w-4 h-4" />
                </Button>
              </div>
              <Button
                onClick={handleExport}
                variant="outline"
              >
                <FileDown className="w-4 h-4 mr-2" />
                Export to Excel
              </Button>
              <Button
                onClick={handleAddClick}
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Journalist
              </Button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className={`rounded-xl p-6 mb-8 ${theme === 'dark' ? 'glass-effect' : 'light-shadow'}`}
          >
            <div className="flex items-center space-x-4">
              <div className="flex-grow">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
                  <Input
                    placeholder="Search by name or position..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 search-glow"
                  />
                </div>
              </div>
              <JournalistFilter
                clients={clients}
                events={events}
                mediaGroups={mediaGroups}
                media={media}
                desks={desks}
                selectedClient={selectedClient}
                setSelectedClient={setSelectedClient}
                selectedEvent={selectedEvent}
                setSelectedEvent={setSelectedEvent}
                selectedMediaGroup={selectedMediaGroup}
                setSelectedMediaGroup={setSelectedMediaGroup}
                selectedMedia={selectedMedia}
                setSelectedMedia={setSelectedMedia}
                selectedDesk={selectedDesk}
                setSelectedDesk={setSelectedDesk}
                clearFilters={clearFilters}
              />
            </div>
            <div className="flex items-center justify-between mt-6">
                <div className="flex items-center space-x-2 text-muted-foreground">
                    <Users className="w-5 h-5" />
                    <span className="font-medium">
                      {filteredJournalists.length} journalist{filteredJournalists.length !== 1 ? 's' : ''} found
                    </span>
                </div>
                {(searchTerm || selectedMedia || selectedDesk || selectedMediaGroup || selectedClient || selectedEvent) && (
                    <Button
                    variant="outline"
                    onClick={clearFilters}
                    >
                    Clear Filters
                    </Button>
                )}
            </div>
          </motion.div>

          {viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {paginatedJournalists.map((journalist, index) => {
                const mediaContacts = journalist.media
                  .map(mediaName => mediaDetails.find(m => m.name === mediaName))
                  .filter(details => details && details.redaksiEmail);

                return (
                  <motion.div
                    key={journalist.id}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: index * 0.1 }}
                    onClick={() => handleViewClick(journalist)}
                    className="cursor-pointer"
                  >
                    <Card className={`h-full flex flex-col card-hover ${theme === 'dark' ? 'glass-effect' : 'light-shadow'}`}>
                      <CardHeader className="pb-4">
                        <div className="flex items-start space-x-4">
                          <Avatar className="w-16 h-16 border-2 border-primary/30">
                            <AvatarImage src={`${import.meta.env.VITE_API_BASE_URL}${journalist.avatar}`} alt={journalist.name} className="object-cover" />
                            <AvatarFallback>
                              <User className="w-8 h-8 text-muted-foreground" />
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <CardTitle className="text-lg mb-1">
                              {journalist.name}
                            </CardTitle>
                            {journalist.position && <div className="flex items-center space-x-2 text-muted-foreground text-sm">
                              <span>{journalist.position}</span>
                            </div>}
                            {journalist.location && <div className="flex items-center space-x-2 text-muted-foreground text-sm mt-1">
                              <MapPin className="w-4 h-4 text-primary" />
                              <span>{journalist.location}</span>
                            </div>}
                          </div>
                        </div>
                      </CardHeader>
                      
                      <CardContent className="space-y-4 flex-grow">
                        <div>
                          <p className="text-muted-foreground text-sm mb-2 flex items-center"><Building className="w-4 h-4 mr-2 text-primary"/> Media</p>
                          <div className="flex flex-wrap gap-2">
                            {journalist.media.map(m => (
                              <Badge key={m.id} variant="outline">
                                {m.name}
                              </Badge>
                            ))}
                          </div>
                        </div>
                         <div>
                          <p className="text-muted-foreground text-sm mb-2 flex items-center"><Briefcase className="w-4 h-4 mr-2 text-primary"/> Desks</p>
                          <div className="flex flex-wrap gap-2">
                            {journalist.desks.map(desk => (
                              <Badge key={desk.id} variant="secondary">
                                {desk.name}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </CardContent>
                      <div className="p-6 pt-0 mt-auto">
                        <div className="space-y-3 pt-4 border-t">
                          {(journalist.email || journalist.phone) && (
                            <div className="space-y-2">
                               <p className="text-muted-foreground text-sm flex items-center"><User className="w-4 h-4 mr-2 text-primary"/> Personal Contact</p>
                              {journalist.email && <div className="flex items-center space-x-2 text-sm pl-6 text-white">
                                <Mail className="w-4 h-4" />
                                <span className="truncate">{journalist.email}</span>
                              </div>}
                              {journalist.phone && <div className="flex items-center space-x-2 text-sm pl-6 text-white">
                                <Phone className="w-4 h-4" />
                                <span className="truncate">{journalist.phone}</span>
                              </div>}
                            </div>
                          )}

                          {mediaContacts.length > 0 && (
                            <div className="space-y-2">
                               <p className="text-muted-foreground text-sm flex items-center"><AtSign className="w-4 h-4 mr-2 text-primary"/> Media Contact (Redaksi)</p>
                              {mediaContacts.map(media => (
                                 <div key={media.id} className="flex items-center space-x-2 text-sm pl-6 text-white">
                                    <Mail className="w-4 h-4" />
                                    <span className="truncate">{media.redaksiEmail}</span>
                                  </div>
                              ))}
                            </div>
                          )}
                        </div>
                        
                         <div className="flex space-x-2 mt-4">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEditClick(journalist);
                            }}
                          >
                            <Edit className="w-4 h-4 mr-2" />
                            Edit
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteClick(journalist);
                            }}
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete
                          </Button>
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                )
              })}
            </div>
          ) : (
            <JournalistListView
              journalists={paginatedJournalists}
              onEdit={handleEditClick}
              onDelete={handleDeleteClick}
              onView={handleViewClick}
            />
          )}

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            itemsPerPage={itemsPerPage}
            onItemsPerPageChange={setItemsPerPage}
            totalItems={filteredJournalists.length}
          />

          {filteredJournalists.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-16"
            >
              <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-muted flex items-center justify-center">
                <Users className="w-12 h-12 text-muted-foreground" />
              </div>
              <h3 className="2xl font-semibold mb-2">No journalists found</h3>
              <p className="text-muted-foreground max-w-md mx-auto">
                Try adjusting your search criteria or add a new journalist to get started.
              </p>
            </motion.div>
          )}
        </div>
      </div>
    </>
  );
};

export default JournalistsPage;
