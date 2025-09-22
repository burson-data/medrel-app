import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Users, Calendar, Newspaper } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';

const DashboardPage = () => {
  const [stats, setStats] = useState(null);
  const { theme } = useTheme();

  useEffect(() => {
    const token = localStorage.getItem('token');
    fetch(`${import.meta.env.VITE_API_BASE_URL}/dashboard/stats`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => setStats(data));
  }, []);

  if (!stats) {
    return <div>Loading...</div>;
  }

  const chartStrokeColor = theme === 'dark' ? '#9ca3af' : '#6b7280';
  const tooltipContentStyle = theme === 'dark' 
    ? { backgroundColor: 'rgba(17, 24, 39, 0.8)', borderColor: 'rgba(255, 255, 255, 0.1)', color: '#e0e0e0' }
    : { backgroundColor: 'rgba(255, 255, 255, 0.8)', borderColor: 'rgba(0, 0, 0, 0.1)', color: '#374151' };

  return (
    <div className="min-h-screen pt-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="container mx-auto px-6"
      >
        <div className="mb-8">
          <h1 className="text-4xl font-bold gradient-text mb-2">Dashboard</h1>
          <p className="text-muted-foreground">An overview of your media relations activities.</p>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          <Card className={theme === 'dark' ? 'glass-effect' : 'light-shadow'}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Events</CardTitle>
              <Calendar className="h-5 w-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.total_events}</div>
            </CardContent>
          </Card>
          <Card className={theme === 'dark' ? 'glass-effect' : 'light-shadow'}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Journalists</CardTitle>
              <Users className="h-5 w-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.total_journalists}</div>
            </CardContent>
          </Card>
          <Card className={theme === 'dark' ? 'glass-effect' : 'light-shadow'}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Media Outlets</CardTitle>
              <Newspaper className="h-5 w-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.total_media}</div>
            </CardContent>
          </Card>
        </div>
        <div className="mt-8">
          <Card className={theme === 'dark' ? 'glass-effect' : 'light-shadow'}>
            <CardHeader>
              <CardTitle>Top Media Coverage</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={stats.media_coverage}>
                  <CartesianGrid strokeDasharray="3 3" stroke={chartStrokeColor} />
                  <XAxis dataKey="name" stroke={chartStrokeColor} />
                  <YAxis stroke={chartStrokeColor} />
                  <Tooltip contentStyle={tooltipContentStyle} />
                  <Legend />
                  <Bar dataKey="coverage_count" fill="hsl(var(--primary))" name="Coverage Count" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </motion.div>
    </div>
  );
};

export default DashboardPage;
