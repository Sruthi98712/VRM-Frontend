import React, { useEffect, useState } from 'react';
import {
  Box, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Button, IconButton, Paper, Switch, Typography, Chip, Tooltip,
  Card, CardContent, InputAdornment, TextField, Avatar
} from '@mui/material';
import {
  Edit, Delete, Add, Search,
  DirectionsCar, Event, LocalOffer,
  HistoryEdu, MoreVert
} from '@mui/icons-material';
import api from '../api';
import VehicleForm from './VehicleForm';
import ConfirmDialog from './ConfirmDialog';


export default function VehicleList() {
  const [vehicles, setVehicles] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [openForm, setOpenForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirm, setConfirm] = useState({ open: false, id: null });

  const fetchVehicles = async () => {
    try {
      const res = await api.get('/');
      const data = res.data;
      if (Array.isArray(data)) {
        setVehicles(data);
      } else {
        setVehicles([]);
      }
    } catch (err) {
      console.error('Error fetching vehicles:', err);
      setVehicles([]);
    }
  };

  useEffect(() => { fetchVehicles(); }, []);

  const handleAdd = () => { setEditing(null); setOpenForm(true); };
  const handleEdit = (v) => { setEditing(v); setOpenForm(true); };
  const handleDelete = (id) => { setConfirm({ open: true, id }); };

  const confirmDelete = async (id) => {
    try {
      await api.delete(`/${id}`);
      setConfirm({ open: false, id: null });
      fetchVehicles();
    } catch (err) { console.error(err); }
  };

  const toggleAvailable = async (v) => {
    try {
      await api.put(`/${v._id}`, { ...v, available: !v.available });
      fetchVehicles();
    } catch (err) { console.error(err); }
  };

  const filteredVehicles = vehicles.filter(v =>
    `${v.make} ${v.model} ${v.licensePlate}`.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Box>
      <Card sx={{ mb: 3, borderRadius: 3 }}>
        <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2 }}>
            <TextField
              placeholder="Search vehicles..."
              size="small"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              sx={{ width: 300 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search fontSize="small" color="action" />
                  </InputAdornment>
                ),
              }}
            />
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={handleAdd}
              sx={{ borderRadius: 2, px: 3 }}
            >
              Add Vehicle
            </Button>
          </Box>
        </CardContent>
      </Card>

      <TableContainer component={Paper} sx={{ borderRadius: 3, overflow: 'hidden' }}>
        <Table>
          <TableHead sx={{ bgcolor: 'grey.50' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 700 }}>Vehicle Information</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Year</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>License Plate</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Daily Rate</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
              <TableCell align="right" sx={{ fontWeight: 700 }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredVehicles.map(v => (
              <TableRow key={v._id} hover sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Avatar sx={{ bgcolor: 'primary.light', mr: 2, width: 40, height: 40 }}>
                      <DirectionsCar fontSize="small" />
                    </Avatar>
                    <Box>
                      <Typography variant="body1" sx={{ fontWeight: 700 }}>{v.make} {v.model}</Typography>
                      <Typography variant="caption" color="text.secondary">ID: {v._id.slice(-6).toUpperCase()}</Typography>
                    </Box>
                  </Box>
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Event fontSize="small" color="action" sx={{ mr: 1 }} />
                    <Typography variant="body2">{v.year}</Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Typography variant="body2" sx={{ fontFamily: 'monospace', fontWeight: 600, bgcolor: 'action.hover', px: 1, py: 0.5, borderRadius: 1, display: 'inline-block' }}>
                    {v.licensePlate}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body1" sx={{ fontWeight: 700, color: 'primary.main' }}>
                    ${v.rentalPricePerDay}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Chip
                    label={v.available ? 'Available' : 'On Rent'}
                    size="small"
                    color={v.available ? 'success' : 'error'}
                    variant="soft"
                    sx={{
                      fontWeight: 700,
                      borderRadius: 1.5,
                      bgcolor: v.available ? 'success.light' : 'error.light',
                      color: v.available ? 'success.dark' : 'error.dark',
                      opacity: 0.8
                    }}
                  />
                  <Switch
                    size="small"
                    checked={v.available}
                    onChange={() => toggleAvailable(v)}
                    sx={{ ml: 1 }}
                  />
                </TableCell>
                <TableCell align="right">
                  <Tooltip title="Edit">
                    <IconButton size="small" onClick={() => handleEdit(v)} sx={{ mr: 1, color: 'primary.main' }}><Edit fontSize="small" /></IconButton>
                  </Tooltip>
                  <Tooltip title="Delete">
                    <IconButton size="small" onClick={() => handleDelete(v._id)} sx={{ color: 'error.main' }}><Delete fontSize="small" /></IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <VehicleForm
        open={openForm}
        onClose={() => setOpenForm(false)}
        onSaved={() => { setOpenForm(false); fetchVehicles(); }}
        editing={editing}
      />

      <ConfirmDialog
        open={confirm.open}
        title="Delete vehicle?"
        contentText="Are you sure you want to delete this vehicle? This action cannot be undone."
        onClose={() => setConfirm({ open: false, id: null })}
        onConfirm={() => confirmDelete(confirm.id)}
      />
    </Box>
  );
}
