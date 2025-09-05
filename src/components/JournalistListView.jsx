import React from 'react';
import { motion } from 'framer-motion';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Edit, Trash2, User } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table.jsx";

const JournalistListView = ({ journalists, onEdit, onDelete, onView }) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="glass-effect rounded-xl overflow-hidden"
    >
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[300px]">Journalist</TableHead>
            <TableHead>Media</TableHead>
            <TableHead>Desks</TableHead>
            <TableHead>Contact</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {journalists.map((journalist) => (
            <TableRow key={journalist.id} onClick={() => onView(journalist)} className="cursor-pointer">
              <TableCell>
                <div className="flex items-center space-x-4">
                  <Avatar className="w-12 h-12 border-2 border-yellow-500/30">
                    <AvatarImage src={journalist.avatar} alt={journalist.name} className="object-cover" />
                    <AvatarFallback className="bg-gray-800">
                      <User className="w-6 h-6 text-gray-500" />
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium text-white">{journalist.name}</p>
                    <p className="text-sm text-gray-400">{journalist.position}</p>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <div className="flex flex-wrap gap-1">
                  {journalist.media.map(m => (
                    <Badge key={m} variant="outline" className="text-xs border-yellow-500/30 text-yellow-300">
                      {m}
                    </Badge>
                  ))}
                </div>
              </TableCell>
              <TableCell>
                <div className="flex flex-wrap gap-1">
                  {journalist.desks.map(desk => (
                    <Badge key={desk} variant="outline" className="text-xs border-white/20 text-gray-300">
                      {desk}
                    </Badge>
                  ))}
                </div>
              </TableCell>
              <TableCell>
                <div className="text-sm text-gray-300">
                  {journalist.email && <div>{journalist.email}</div>}
                  {journalist.phone && <div>{journalist.phone}</div>}
                </div>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex space-x-2 justify-end">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={(e) => {
                      e.stopPropagation();
                      onEdit(journalist);
                    }}
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(journalist);
                    }}
                    className="border-red-500/30 text-red-400 hover:bg-red-500/10 hover:text-red-300"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </motion.div>
  );
};

export default JournalistListView;
