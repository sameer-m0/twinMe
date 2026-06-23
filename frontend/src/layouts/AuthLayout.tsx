import React from 'react';
import { Box, Typography, Card, Grid } from '@mui/material';
import { Sparkles } from 'lucide-react';

interface AuthLayoutProps {
  children: React.ReactNode;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({ children }) => {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        overflow: 'hidden',
        background: 'radial-gradient(circle at 10% 20%, rgba(99, 102, 241, 0.15) 0%, rgba(3, 7, 18, 1) 90%)',
        p: 3,
      }}
    >
      {/* Decorative Blur Spheres */}
      <Box
        sx={{
          position: 'absolute',
          width: 400,
          height: 400,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(99, 102, 241, 0.12) 0%, rgba(0, 0, 0, 0) 70%)',
          top: '-10%',
          right: '5%',
          filter: 'blur(40px)',
          zIndex: 0,
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          width: 500,
          height: 500,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(6, 182, 212, 0.1) 0%, rgba(0, 0, 0, 0) 70%)',
          bottom: '-15%',
          left: '-5%',
          filter: 'blur(50px)',
          zIndex: 0,
        }}
      />

      <Grid container spacing={4} sx={{ maxWidth: 1200, width: '100%', zIndex: 1, alignItems: 'center' }}>
        {/* Brand/Vision side */}
        <Grid item xs={12} md={6} sx={{ display: { xs: 'none', md: 'block' } }}>
          <Box sx={{ p: 4 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 4 }}>
              <Sparkles size={36} color="#6366f1" />
              <Typography
                variant="h3"
                sx={{
                  fontFamily: 'Outfit',
                  fontWeight: 800,
                  background: 'linear-gradient(135deg, #f9fafb 0%, #9ca3af 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                TwinMe
              </Typography>
            </Box>

            <Typography variant="h2" sx={{ fontWeight: 800, mb: 2, lineHeight: 1.2 }}>
              Your AI-Powered <br />
              <Box component="span" sx={{
                background: 'linear-gradient(135deg, #6366f1 0%, #06b6d4 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}>
                Digital Twin
              </Box>
            </Typography>

            <Typography variant="body1" color="text.secondary" sx={{ mb: 4, fontSize: '1.1rem', maxWidth: 460 }}>
              The personal operating system that integrates with your email, calendar, repository contributions, and documents to map work habits, goals, and actions.
            </Typography>
            
            <Box sx={{ display: 'flex', gap: 3 }}>
              <Box>
                <Typography variant="h5" color="primary.light" sx={{ fontWeight: 700 }}>100%</Typography>
                <Typography variant="caption" color="text.secondary">Secure Integrations</Typography>
              </Box>
              <Box>
                <Typography variant="h5" color="secondary.light" sx={{ fontWeight: 700 }}>RAG</Typography>
                <Typography variant="caption" color="text.secondary">Vector Semantics</Typography>
              </Box>
              <Box>
                <Typography variant="h5" color="primary.light" sx={{ fontWeight: 700 }}>24/7</Typography>
                <Typography variant="caption" color="text.secondary">Predictive Analytics</Typography>
              </Box>
            </Box>
          </Box>
        </Grid>

        {/* Content Form side */}
        <Grid item xs={12} md={6} display="flex" justifyContent="center">
          <Card
            sx={{
              maxWidth: 460,
              width: '100%',
              p: { xs: 4, md: 5 },
              boxShadow: '0 20px 40px rgba(0, 0, 0, 0.4)',
            }}
          >
            {/* Mobile Brand Title */}
            <Box sx={{ display: { xs: 'flex', md: 'none' }, alignItems: 'center', justifyContent: 'center', gap: 1, mb: 3 }}>
              <Sparkles size={24} color="#6366f1" />
              <Typography variant="h5" sx={{ fontFamily: 'Outfit', fontWeight: 800 }}>
                TwinMe
              </Typography>
            </Box>
            {children}
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};
export default AuthLayout;
