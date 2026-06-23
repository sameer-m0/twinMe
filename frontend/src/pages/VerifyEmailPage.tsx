import React, { useEffect, useState, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Box, Typography, Button, CircularProgress, Alert } from '@mui/material';
import { CheckCircle2, XCircle } from 'lucide-react';
import apiClient from '../api/client';

export const VerifyEmailPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token');
  
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('Verifying your email address...');
  const verifyRef = useRef(false);

  useEffect(() => {
    if (verifyRef.current) return;
    verifyRef.current = true;

    if (!token) {
      setStatus('error');
      setMessage('Invalid or missing verification token.');
      return;
    }

    const verify = async () => {
      try {
        const response = await apiClient.get(`/auth/verify?token=${token}`);
        setStatus('success');
        setMessage(response.data.message || 'Email verified successfully.');
      } catch (err: any) {
        setStatus('error');
        setMessage(err.response?.data?.message || 'Verification failed. Token may have expired.');
      }
    };

    verify();
  }, [token]);

  return (
    <Box sx={{ width: '100%', textAlign: 'center', py: 2 }}>
      {status === 'loading' && (
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
          <CircularProgress size={50} color="primary" />
          <Typography variant="h6" sx={{ fontFamily: 'Outfit', fontWeight: 600 }}>
            Validating...
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {message}
          </Typography>
        </Box>
      )}

      {status === 'success' && (
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
          <CheckCircle2 size={60} color="#10b981" />
          <Typography variant="h5" sx={{ fontFamily: 'Outfit', fontWeight: 700, mt: 1 }}>
            Email Verified!
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            {message}
          </Typography>
          <Button
            fullWidth
            variant="contained"
            onClick={() => navigate('/login')}
            sx={{ py: 1.2 }}
          >
            Sign In Now
          </Button>
        </Box>
      )}

      {status === 'error' && (
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
          <XCircle size={60} color="#ef4444" />
          <Typography variant="h5" sx={{ fontFamily: 'Outfit', fontWeight: 700, mt: 1 }}>
            Verification Failed
          </Typography>
          <Alert severity="error" sx={{ width: '100%', borderRadius: 2, mb: 3 }}>
            {message}
          </Alert>
          <Button
            fullWidth
            variant="outlined"
            onClick={() => navigate('/register')}
            sx={{ py: 1.2, mb: 1.5 }}
          >
            Create a New Account
          </Button>
          <Button
            fullWidth
            variant="text"
            onClick={() => navigate('/login')}
            sx={{ py: 1.2 }}
          >
            Back to Login
          </Button>
        </Box>
      )}
    </Box>
  );
};
export default VerifyEmailPage;
