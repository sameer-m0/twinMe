import React from 'react';
import { Box, Grid, Typography, Card, CardContent, LinearProgress, Chip } from '@mui/material';
import { Sparkles, Calendar, CheckSquare, TrendingUp, Flame, AlertCircle } from 'lucide-react';
import { useAuthStore } from '../store/authStore';

export const DashboardPage: React.FC = () => {
  const { user } = useAuthStore();

  const mockRecommendations = [
    { id: 1, title: 'Prioritize Spring Boot goals', desc: 'You are currently behind on your "Build Side Project" goal milestones. We suggest blocking 2 hours today.' },
    { id: 2, title: 'Review outstanding PRs', desc: 'You have 3 unmerged pull requests in GitHub. Review them to close out today\'s contribution targets.' }
  ];

  return (
    <Box sx={{ animation: 'fadeIn 0.5s ease-in-out' }}>
      {/* Welcome Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontFamily: 'Outfit', fontWeight: 800, mb: 1 }}>
          Hello, {user?.firstName || 'User'}
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Here is your digital twin's overview for today.
        </Typography>
      </Box>

      {/* Metrics Grid */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Box sx={{ p: 1.5, borderRadius: 3, bgcolor: 'rgba(99, 102, 241, 0.15)', color: 'primary.light' }}>
                <Flame size={24} />
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">Productivity Score</Typography>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>88/100</Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Box sx={{ p: 1.5, borderRadius: 3, bgcolor: 'rgba(6, 182, 212, 0.15)', color: 'secondary.light' }}>
                <CheckSquare size={24} />
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">Pending Tasks</Typography>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>5 Active</Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Box sx={{ p: 1.5, borderRadius: 3, bgcolor: 'rgba(168, 85, 247, 0.15)', color: '#c084fc' }}>
                <Calendar size={24} />
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">Meetings Today</Typography>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>2 Scheduled</Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Box sx={{ p: 1.5, borderRadius: 3, bgcolor: 'rgba(16, 185, 129, 0.15)', color: '#34d399' }}>
                <TrendingUp size={24} />
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">Goal Status</Typography>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>On Track</Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Main Grid split */}
      <Grid container spacing={3}>
        {/* Goals Progress & Recent Activity */}
        <Grid item xs={12} md={7}>
          <Card sx={{ mb: 3, p: 1 }}>
            <CardContent>
              <Typography variant="h6" sx={{ fontFamily: 'Outfit', fontWeight: 700, mb: 3 }}>
                Active Goal Tracking
              </Typography>
              
              <Box sx={{ mb: 2.5 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>Build Side Project (TwinMe)</Typography>
                  <Typography variant="body2" color="text.secondary">65%</Typography>
                </Box>
                <LinearProgress variant="determinate" value={65} color="primary" sx={{ height: 6, borderRadius: 3 }} />
              </Box>

              <Box sx={{ mb: 2.5 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>Complete DSA Roadmap</Typography>
                  <Typography variant="body2" color="text.secondary">40%</Typography>
                </Box>
                <LinearProgress variant="determinate" value={40} color="secondary" sx={{ height: 6, borderRadius: 3 }} />
              </Box>

              <Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>Find a Startup Job</Typography>
                  <Typography variant="body2" color="text.secondary">80%</Typography>
                </Box>
                <LinearProgress variant="determinate" value={80} color="success" sx={{ height: 6, borderRadius: 3 }} />
              </Box>
            </CardContent>
          </Card>

          <Card sx={{ p: 1 }}>
            <CardContent>
              <Typography variant="h6" sx={{ fontFamily: 'Outfit', fontWeight: 700, mb: 2 }}>
                Recent Activities
              </Typography>
              
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: 'rgba(255, 255, 255, 0.02)', borderLeft: '3px solid #6366f1' }}>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>Pushed 4 commits to twinme/backend</Typography>
                  <Typography variant="caption" color="text.secondary">GitHub Integration • 2 hours ago</Typography>
                </Box>

                <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: 'rgba(255, 255, 255, 0.02)', borderLeft: '3px solid #06b6d4' }}>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>Completed task: "Design database schema"</Typography>
                  <Typography variant="caption" color="text.secondary">Tasks System • 4 hours ago</Typography>
                </Box>

                <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: 'rgba(255, 255, 255, 0.02)', borderLeft: '3px solid #a855f7' }}>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>Synced Google Calendar events</Typography>
                  <Typography variant="caption" color="text.secondary">Calendar Integration • 8 hours ago</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* AI Recommendations & Insights */}
        <Grid item xs={12} md={5}>
          <Card sx={{ p: 1, mb: 3 }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <Sparkles size={20} color="#6366f1" />
                <Typography variant="h6" sx={{ fontFamily: 'Outfit', fontWeight: 700 }}>
                  AI Recommendations
                </Typography>
              </Box>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {mockRecommendations.map((rec) => (
                  <Box key={rec.id} sx={{ p: 2, borderRadius: 3, border: '1px solid rgba(99, 102, 241, 0.15)', bgcolor: 'rgba(99, 102, 241, 0.02)' }}>
                    <Typography variant="body2" sx={{ fontWeight: 600, color: 'primary.light', mb: 0.5 }}>
                      {rec.title}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" display="block">
                      {rec.desc}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>

          <Card sx={{ p: 1 }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <AlertCircle size={20} color="#06b6d4" />
                <Typography variant="h6" sx={{ fontFamily: 'Outfit', fontWeight: 700 }}>
                  Weekly Insights
                </Typography>
              </Box>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2, lineHeight: 1.6 }}>
                Your coding activity peak was on Wednesday between 9:00 PM and 11:30 PM. You had 4.5 hours of meetings, which is 12% lower than last week, giving you more focused work windows.
              </Typography>
              <Chip label="High Focus Week" size="small" color="secondary" sx={{ fontWeight: 600 }} />
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};
export default DashboardPage;
