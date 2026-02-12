import React, { useEffect, useState } from 'react';
import {
    Grid, Paper, Typography, Box, Card, CardContent,
    Avatar, useTheme, LinearProgress
} from '@mui/material';
import {
    DirectionsCar as CarIcon,
    CheckCircle as AvailableIcon,
    Cancel as UnavailableIcon,
    MonetizationOn as PriceIcon
} from '@mui/icons-material';
import api from '../api';

export default function Dashboard() {
    const [stats, setStats] = useState({
        total: 0,
        available: 0,
        unavailable: 0,
        avgPrice: 0,
        mostExpensive: 0
    });
    const [loading, setLoading] = useState(true);
    const theme = useTheme();

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await api.get('/');
                const vehicles = res.data;

                if (Array.isArray(vehicles)) {
                    const total = vehicles.length;
                    const available = vehicles.filter(v => v.available).length;
                    const prices = vehicles.map(v => v.rentalPricePerDay);
                    const avgPrice = total > 0 ? (prices.reduce((a, b) => a + b, 0) / total).toFixed(2) : 0;
                    const mostExpensive = total > 0 ? Math.max(...prices) : 0;

                    setStats({
                        total,
                        available,
                        unavailable: total - available,
                        avgPrice,
                        mostExpensive
                    });
                }
            } catch (err) {
                console.error('Error fetching dashboard stats:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    const StatCard = ({ title, value, icon, color, subtitle }) => (
        <Card sx={{ height: '100%', borderRadius: 4, position: 'relative', overflow: 'hidden' }}>
            <Box sx={{
                position: 'absolute', top: -10, right: -10, p: 3,
                bgcolor: `${color}15`, borderRadius: '50%', fontSize: 80
            }}>
                {React.cloneElement(icon, { sx: { fontSize: 80, color: `${color}20` } })}
            </Box>
            <CardContent sx={{ p: 3 }}>
                <Avatar sx={{ bgcolor: `${color}10`, color: color, mb: 2 }}>{icon}</Avatar>
                <Typography variant="h4" sx={{ fontWeight: 800, mb: 0.5 }}>{value}</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>{title}</Typography>
                {subtitle && <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>{subtitle}</Typography>}
            </CardContent>
        </Card>
    );

    if (loading) return <Box sx={{ width: '100%', mt: 4 }}><LinearProgress /></Box>;

    return (
        <Box>
            <Box sx={{ mb: 4 }}>
                <Typography variant="h4" sx={{ fontWeight: 800, mb: 1 }}>Overview</Typography>
                <Typography variant="body1" color="text.secondary">Welcome back! Here's what's happening with your fleet today.</Typography>
            </Box>

            <Grid container spacing={3}>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard
                        title="Total Vehicles"
                        value={stats.total}
                        icon={<CarIcon />}
                        color={theme.palette.primary.main}
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard
                        title="Available"
                        value={stats.available}
                        icon={<AvailableIcon />}
                        color="#10b981"
                        subtitle={`${((stats.available / stats.total) * 100 || 0).toFixed(0)}% of total fleet`}
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard
                        title="On Rent"
                        value={stats.unavailable}
                        icon={<UnavailableIcon />}
                        color="#f43f5e"
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard
                        title="Avg. Daily Rate"
                        value={`$${stats.avgPrice}`}
                        icon={<PriceIcon />}
                        color="#f59e0b"
                        subtitle={`Peak rate: $${stats.mostExpensive}`}
                    />
                </Grid>
            </Grid>

            <Box sx={{ mt: 5 }}>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}>Fleet Composition</Typography>
                <Paper sx={{ p: 4, borderRadius: 4 }}>
                    <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 8 }}>
                        Feature coming soon: Charts and detailed analytics will be displayed here.
                    </Typography>
                </Paper>
            </Box>
        </Box>
    );
}
