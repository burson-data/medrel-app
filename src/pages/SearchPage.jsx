import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet';
import { Search, Filter, MapPin, Clock, Mail, ExternalLink } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { sampleJournalists, getAllDesks, getAllMedia } from '@/data/sampleData';
import { useToast } from '@/components/ui/use-toast';

const SearchPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMedia, setSelectedMedia] = useState('');
  const [selectedDesk, setSelectedDesk] = useState('');
  const { toast } = useToast();

  const filteredJournalists = useMemo(() => {
    return sampleJournalists.filter(journalist => {
      const matchesSearch = searchTerm === '' || 
        journalist.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        journalist.specialties.some(specialty => 
          specialty.toLowerCase().includes(searchTerm.toLowerCase())
        );
      
      const matchesMedia = selectedMedia === '' || journalist.media === selectedMedia;
      const matchesDesk = selectedDesk === '' || journalist.desk === selectedDesk;
      
      return matchesSearch && matchesMedia && matchesDesk;
    });
  }, [searchTerm, selectedMedia, selectedDesk]);

  const handleContactJournalist = (journalist) => {
    toast({
      title: "🚧 This feature isn't implemented yet—but don't worry! You can request it in your next prompt! 🚀",
      description: `Contact feature for ${journalist.name} will be available soon.`
    });
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedMedia('');
    setSelectedDesk('');
  };

  return (
    <>
      <Helmet>
        <title>Search Journalists - Professional Media Directory</title>
        <meta name="description" content="Search and filter journalists by media organization and desk specialization. Find the right media professional for your story." />
        <meta property="og:title" content="Search Journalists - Professional Media Directory" />
        <meta property="og:description" content="Search and filter journalists by media organization and desk specialization. Find the right media professional for your story." />
      </Helmet>

      <div className="min-h-screen pt-8">
        <div className="container mx-auto px-6">
          {/* Hero Section */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h1 className="text-5xl font-bold gradient-text mb-4">
              Find the Right Journalist
            </h1>
            <p className="text-xl text-gray-300 max-w-2xl mx-auto">
              Search our comprehensive database of media professionals by organization, desk, and expertise
            </p>
          </motion.div>

          {/* Search and Filters */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="glass-effect rounded-2xl p-8 mb-8"
          >
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="md:col-span-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <Input
                    placeholder="Search by name or specialty..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 search-glow bg-white/5 border-white/10 text-white placeholder:text-gray-400"
                  />
                </div>
              </div>
              
              <Select value={selectedMedia} onValueChange={(value) => setSelectedMedia(value === '__all__' ? '' : value)}>
                <SelectTrigger className="bg-white/5 border-white/10 text-white">
                  <SelectValue placeholder="Select Media" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__all__">All Media</SelectItem>
                  {getAllMedia().map(media => (
                    <SelectItem key={media} value={media}>{media}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={selectedDesk} onValueChange={(value) => setSelectedDesk(value === '__all__' ? '' : value)}>
                <SelectTrigger className="bg-white/5 border-white/10 text-white">
                  <SelectValue placeholder="Select Desk" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__all__">All Desks</SelectItem>
                  {getAllDesks().map(desk => (
                    <SelectItem key={desk} value={desk}>{desk}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between mt-6">
              <div className="flex items-center space-x-2 text-gray-300">
                <Filter className="w-4 h-4" />
                <span className="text-sm">
                  {filteredJournalists.length} journalist{filteredJournalists.length !== 1 ? 's' : ''} found
                </span>
              </div>
              
              {(searchTerm || selectedMedia || selectedDesk) && (
                <Button
                  variant="outline"
                  onClick={clearFilters}
                  className="border-white/20 text-white hover:bg-white/10"
                >
                  Clear Filters
                </Button>
              )}
            </div>
          </motion.div>

          {/* Results Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredJournalists.map((journalist, index) => (
              <motion.div
                key={journalist.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
              >
                <Card className="glass-effect border-white/10 card-hover h-full">
                  <CardHeader className="pb-4">
                    <div className="flex items-start space-x-4">
                      <img
                        src={journalist.avatar}
                        alt={journalist.name}
                        className="w-16 h-16 rounded-full object-cover border-2 border-yellow-500/30"
                      />
                      <div className="flex-1">
                        <CardTitle className="text-white text-lg mb-1">
                          {journalist.name}
                        </CardTitle>
                        <p className="text-yellow-400 font-medium text-sm mb-2">
                          {journalist.media}
                        </p>
                        <Badge variant="secondary" className="bg-yellow-500/20 text-yellow-300 border-yellow-500/30">
                          {journalist.desk}
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="space-y-4">
                    <div className="flex items-center space-x-2 text-gray-300 text-sm">
                      <MapPin className="w-4 h-4" />
                      <span>{journalist.location}</span>
                    </div>
                    
                    <div className="flex items-center space-x-2 text-gray-300 text-sm">
                      <Clock className="w-4 h-4" />
                      <span>{journalist.experience} experience</span>
                    </div>

                    <div>
                      <p className="text-gray-400 text-sm mb-2">Specialties:</p>
                      <div className="flex flex-wrap gap-2">
                        {journalist.specialties.map(specialty => (
                          <Badge
                            key={specialty}
                            variant="outline"
                            className="text-xs border-white/20 text-gray-300"
                          >
                            {specialty}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="flex space-x-2 pt-4">
                      <Button
                        size="sm"
                        onClick={() => handleContactJournalist(journalist)}
                      >
                        <Mail className="w-4 h-4 mr-2" />
                        Contact
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleContactJournalist(journalist)}
                        className="border-white/20 text-white hover:bg-white/10"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          {filteredJournalists.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-16"
            >
              <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gray-800/50 flex items-center justify-center">
                <Search className="w-12 h-12 text-gray-500" />
              </div>
              <h3 className="text-2xl font-semibold text-white mb-2">No journalists found</h3>
              <p className="text-gray-400 max-w-md mx-auto">
                Try adjusting your search criteria or clearing the filters to see more results.
              </p>
            </motion.div>
          )}
        </div>
      </div>
    </>
  );
};

export default SearchPage;