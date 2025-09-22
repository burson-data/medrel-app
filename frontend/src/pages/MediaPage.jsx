import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { Building2, Users, MapPin, Calendar, Globe, Plus, Mail, Edit, Trash2, List, LayoutGrid, Phone, Search } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';
import { useTheme } from '@/contexts/ThemeContext';
import MediaForm from '@/components/MediaForm';
import MediaListView from '@/components/MediaListView';
import Pagination from '@/components/Pagination';
import DeleteConfirmationDialog from '@/components/DeleteConfirmationDialog';
import MediaGroupManagementModal from '@/components/MediaGroupManagementModal';
import MediaDetailModal from '@/components/MediaDetailModal';

const MediaPage = () => {
  const [mediaList, setMediaList] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(6);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState(null);
  const { toast } = useToast();
  const { theme } = useTheme();

  const fetchMedia = () => {
    const token = localStorage.getItem('token');
    fetch(`${import.meta.env.VITE_API_BASE_URL}/media`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => setMediaList(data));
  };

  useEffect(() => {
    fetchMedia();
  }, []);

  const filteredMedia = useMemo(() => {
    if (!Array.isArray(mediaList)) return [];
    return mediaList.filter(media => {
      if (!media || typeof media.name !== 'string') return false;
      const term = searchTerm.toLowerCase();
      return (
        media.name.toLowerCase().includes(term) ||
        (media.type && typeof media.type === 'string' && media.type.toLowerCase().includes(term)) ||
        (media.focus && typeof media.focus === 'string' && media.focus.toLowerCase().includes(term))
      );
    });
  }, [mediaList, searchTerm]);

  const paginatedMedia = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredMedia.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredMedia, currentPage, itemsPerPage]);

  const totalPages = Math.ceil(filteredMedia.length / itemsPerPage);

  const handleAddClick = () => {
    setSelectedMedia(null);
    setIsFormOpen(true);
  };

  const handleEditClick = (media) => {
    setSelectedMedia(media);
    setIsFormOpen(true);
  };

  const handleDeleteClick = (media) => {
    setSelectedMedia(media);
    setIsConfirmOpen(true);
  };

  const handleCardClick = (media) => {
    setSelectedMedia(media);
    setIsDetailModalOpen(true);
  };

  const handleSaveMedia = (mediaData, plainFormData) => {
    const token = localStorage.getItem('token');
    const isEdit = !!selectedMedia;
    
    const url = isEdit
      ? `${import.meta.env.VITE_API_BASE_URL}/media/${selectedMedia.id}`
      : `${import.meta.env.VITE_API_BASE_URL}/media`;

    if (isEdit) {
      mediaData.append('_method', 'PUT');
    }

    fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json',
      },
      body: mediaData,
    })
    .then(async res => {
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({ error: 'An unknown error occurred' }));
        throw new Error(errorData.error || res.statusText);
      }
      return res.json();
    })
      .then(savedMedia => {
        // Use plainFormData for the optimistic update to ensure desks is an array
        const updatedMediaData = { ...savedMedia, desks: plainFormData.desks };

        if (selectedMedia) {
          setMediaList(mediaList.map(m => m.id === updatedMediaData.id ? updatedMediaData : m));
        } else {
          setMediaList(prev => [...prev, updatedMediaData]);
        }
        fetchMedia(); // Refetch to get updated group info if any
      })
      .catch(error => {
      toast({
        title: '❌ Error Saving Media',
        description: error.message,
        variant: 'destructive',
      });
    });
  };

  const confirmDelete = () => {
    const token = localStorage.getItem('token');
    fetch(`${import.meta.env.VITE_API_BASE_URL}/media/${selectedMedia.id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
      .then(() => {
        setMediaList(mediaList.filter(m => m.id !== selectedMedia.id));
      });
    toast({
      title: '🗑️ Media Deleted',
      description: `${selectedMedia.name} has been removed from the database.`,
    });
    setIsConfirmOpen(false);
    setSelectedMedia(null);
  };

  const handleGroupUpdate = () => {
    fetchMedia();
  };

  return (
    <>
      <Helmet>
        <title>Media Organizations - Professional Media Directory</title>
        <meta name="description" content="Browse media organizations and news outlets. View details about publications, their focus areas, and journalist teams." />
        <meta property="og:title" content="Media Organizations - Professional Media Directory" />
        <meta property="og:description" content="Browse media organizations and news outlets. View details about publications, their focus areas, and journalist teams." />
      </Helmet>

      <MediaForm
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        media={selectedMedia}
        onSave={handleSaveMedia}
      />

      <DeleteConfirmationDialog
        open={isConfirmOpen}
        onOpenChange={setIsConfirmOpen}
        onConfirm={confirmDelete}
        journalistName={selectedMedia?.name}
      />

      <MediaGroupManagementModal
        isOpen={isGroupModalOpen}
        onClose={() => setIsGroupModalOpen(false)}
        onGroupUpdate={handleGroupUpdate}
      />

      <MediaDetailModal
        media={selectedMedia}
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
                Media Organizations
              </h1>
              <p className="text-muted-foreground">
                Explore news outlets, publications, and media companies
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
                onClick={() => setIsGroupModalOpen(true)}
                variant="outline"
              >
                Manage Groups
              </Button>
              <Button
                onClick={handleAddClick}
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Media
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
                    placeholder="Search media organizations..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 search-glow"
                />
                </div>
              </div>
              <div className="flex items-center space-x-2 text-muted-foreground">
                <Building2 className="w-5 h-5" />
                <span className="font-medium">
                  {filteredMedia.length} organization{filteredMedia.length !== 1 ? 's' : ''}
                </span>
              </div>
            </div>
          </motion.div>

          {viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {paginatedMedia.map((media, index) => (
                <motion.div
                  key={media.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                >
                  <Card 
                    className={`h-full flex flex-col cursor-pointer card-hover ${theme === 'dark' ? 'glass-effect' : 'light-shadow'}`}
                    onClick={() => handleCardClick(media)}
                  >
                    <CardHeader className="pb-4 relative">
                      <Avatar className="w-16 h-16 border-2 border-primary/30 absolute top-4 right-4">
                        <AvatarImage src={`${import.meta.env.VITE_API_BASE_URL}/${media.logo}`} alt={media.name} className="object-contain" />
                        <AvatarFallback>
                          <Building2 className="w-8 h-8 text-muted-foreground" />
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex items-start space-x-4">
                        <div className="flex-1">
                          <CardTitle className="text-xl mb-1 pr-20 text-primary">
                            {media.name}
                          </CardTitle>
                          <Badge variant="secondary">
                            {media.type}
                          </Badge>
                        </div>
                      </div>
                    </CardHeader>
                    
                    <CardContent className="space-y-3 flex-grow">
                      {media.media_group_name ? (
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">Media Group</p>
                          <p className="text-sm text-white">{media.media_group_name}</p>
                        </div>
                      ) : (
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">Focus</p>
                          <p className="text-sm text-white">{media.focus}</p>
                        </div>
                      )}
                      <div className="flex items-center space-x-2 text-sm text-white">
                        <MapPin className="w-4 h-4 text-primary flex-shrink-0" />
                        <span className="truncate">{media.headquarters}</span>
                      </div>
                      {media.redaksiEmail && (
                        <div className="flex items-center space-x-2 text-sm text-white">
                          <Mail className="w-4 h-4 text-primary flex-shrink-0" />
                          <span className="truncate">{media.redaksiEmail}</span>
                        </div>
                      )}
                      {media.phone && (
                        <div className="flex items-center space-x-2 text-sm text-white">
                          <Phone className="w-4 h-4 text-primary flex-shrink-0" />
                          <span className="truncate">{media.phone}</span>
                        </div>
                      )}
                      <div>
                        <p className="text-xs text-muted-foreground mt-2 mb-1">Desks</p>
                        <div className="flex flex-wrap gap-1">
                          {media.desks && media.desks.length > 0 ? (
                            <>
                              {media.desks.slice(0, 3).map(desk => (
                                <Badge key={desk.id} variant="outline">{desk.name}</Badge>
                              ))}
                              {media.desks.length > 3 && (
                                <Badge variant="outline">+{media.desks.length - 3} more</Badge>
                              )}
                            </>
                          ) : (
                            <p className="text-xs text-muted-foreground">No desks specified</p>
                          )}
                        </div>
                      </div>
                    </CardContent>
                    <div className="p-6 pt-0 mt-auto">
                      <div className="flex space-x-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={(e) => { e.stopPropagation(); handleEditClick(media); }}
                        >
                          <Edit className="w-4 h-4 mr-2" />
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={(e) => { e.stopPropagation(); handleDeleteClick(media); }}
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          Delete
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={(e) => { e.stopPropagation(); window.open(`${import.meta.env.VITE_API_BASE_URL}/${media.profile_path}`, '_blank'); }}
                          disabled={!media.profile_path}
                        >
                          View Profile
                        </Button>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          ) : (
            <MediaListView
              media={paginatedMedia}
              onEdit={handleEditClick}
              onDelete={handleDeleteClick}
              onView={handleCardClick}
            />
          )}

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            itemsPerPage={itemsPerPage}
            onItemsPerPageChange={setItemsPerPage}
            totalItems={filteredMedia.length}
          />

          {filteredMedia.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-16"
            >
              <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-muted flex items-center justify-center">
                <Building2 className="w-12 h-12 text-muted-foreground" />
              </div>
              <h3 className="text-2xl font-semibold mb-2">No media organizations found</h3>
              <p className="text-muted-foreground max-w-md mx-auto">
                Try adjusting your search term or add a new media organization to get started.
              </p>
            </motion.div>
          )}
        </div>
      </div>
    </>
  );
};

export default MediaPage;
