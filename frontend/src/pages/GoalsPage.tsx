import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { goalApi, Goal, CreateGoalInput, UpdateGoalInput, CreateMilestoneInput } from '../api/goalApi';
import {
  Box,
  Card,
  CardContent,
  Typography,
  IconButton,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  LinearProgress,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Checkbox,
  Chip,
  Divider,
} from '@mui/material';
import {
  Plus,
  Trash2,
  Edit,
  Calendar,
  Milestone,
  TrendingUp,
  XCircle,
} from 'lucide-react';

export const GoalsPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [openModal, setOpenModal] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<Goal | null>(null);

  // Form states
  const [formTitle, setFormTitle] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formTargetDate, setFormTargetDate] = useState('');
  const [formStatus, setFormStatus] = useState('IN_PROGRESS');
  
  // Local list of milestones in form
  const [formMilestones, setFormMilestones] = useState<string[]>([]);
  const [newMilestoneText, setNewMilestoneText] = useState('');

  // Fetch Goals
  const { data: goals = [], isLoading } = useQuery<Goal[]>({
    queryKey: ['goals'],
    queryFn: goalApi.getGoals,
  });

  // Create Goal Mutation
  const createGoalMutation = useMutation({
    mutationFn: goalApi.createGoal,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals'] });
      handleCloseModal();
    },
  });

  // Update Goal Mutation
  const updateGoalMutation = useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateGoalInput }) => goalApi.updateGoal(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals'] });
      handleCloseModal();
    },
  });

  // Delete Goal Mutation
  const deleteGoalMutation = useMutation({
    mutationFn: goalApi.deleteGoal,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals'] });
      handleCloseModal();
    },
  });

  // Toggle Milestone Mutation
  const toggleMilestoneMutation = useMutation({
    mutationFn: goalApi.toggleMilestone,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals'] });
    },
  });

  const handleOpenModal = (goal?: Goal) => {
    if (goal) {
      setSelectedGoal(goal);
      setFormTitle(goal.title);
      setFormDesc(goal.description || '');
      setFormTargetDate(goal.targetDate ? goal.targetDate.substring(0, 16) : '');
      setFormStatus(goal.status);
      setFormMilestones(goal.milestones?.map((m) => m.title) || []);
    } else {
      setSelectedGoal(null);
      setFormTitle('');
      setFormDesc('');
      setFormTargetDate('');
      setFormStatus('IN_PROGRESS');
      setFormMilestones([]);
    }
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    setSelectedGoal(null);
    setFormMilestones([]);
    setNewMilestoneText('');
  };

  const handleAddMilestoneToForm = () => {
    if (newMilestoneText.trim() && !formMilestones.includes(newMilestoneText.trim())) {
      setFormMilestones([...formMilestones, newMilestoneText.trim()]);
      setNewMilestoneText('');
    }
  };

  const handleRemoveMilestoneFromForm = (index: number) => {
    setFormMilestones(formMilestones.filter((_, i) => i !== index));
  };

  const handleSaveGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) return;

    const milestonesInput: CreateMilestoneInput[] = formMilestones.map((title) => ({
      title,
    }));

    if (selectedGoal) {
      const input: UpdateGoalInput = {
        title: formTitle,
        description: formDesc || undefined,
        targetDate: formTargetDate || undefined,
        status: formStatus,
        milestones: milestonesInput,
      };
      updateGoalMutation.mutate({ id: selectedGoal.id, input });
    } else {
      const input: CreateGoalInput = {
        title: formTitle,
        description: formDesc || undefined,
        targetDate: formTargetDate || undefined,
        status: formStatus,
        milestones: milestonesInput,
      };
      createGoalMutation.mutate(input);
    }
  };

  const handleDeleteGoal = (id: string) => {
    if (window.confirm('Are you sure you want to delete this goal? All associated milestones will be deleted.')) {
      deleteGoalMutation.mutate(id);
    }
  };

  const getStatusChipColor = (status: string) => {
    switch (status) {
      case 'ACHIEVED':
        return 'success';
      case 'ABANDONED':
        return 'error';
      case 'IN_PROGRESS':
      default:
        return 'primary';
    }
  };

  const formatPredictionDate = (dateStr?: string) => {
    if (!dateStr) return 'N/A (needs completed milestones)';
    const date = new Date(dateStr);
    return date.toLocaleDateString([], {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <Box sx={{ py: 2 }}>
      {/* Header */}
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h5" sx={{ fontWeight: 700, fontFamily: 'Outfit' }}>
          Goals Tracker
        </Typography>
        <Button
          variant="contained"
          startIcon={<Plus size={18} />}
          onClick={() => handleOpenModal()}
        >
          Add Goal
        </Button>
      </Box>

      {/* Goals Grid */}
      {isLoading ? (
        <Typography variant="body1" align="center" color="text.secondary" sx={{ py: 8 }}>
          Loading goals...
        </Typography>
      ) : goals.length === 0 ? (
        <Typography variant="body1" align="center" color="text.secondary" sx={{ py: 8 }}>
          No goals established yet. Create one to start mapping your targets!
        </Typography>
      ) : (
        <Grid container spacing={3}>
          {goals.map((goal) => {
            const milestones = goal.milestones || [];
            const completed = milestones.filter((m) => m.isCompleted).length;
            const total = milestones.length;
            const progress = total > 0 ? (completed / total) * 100 : 0;

            return (
              <Grid item xs={12} md={6} key={goal.id}>
                <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                  <CardContent sx={{ p: 3, flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                    
                    {/* Goal Header */}
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                      <Box>
                        <Typography variant="h6" sx={{ fontWeight: 700, fontFamily: 'Outfit', mb: 0.5 }}>
                          {goal.title}
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                          <Chip
                            label={goal.status.replace('_', ' ')}
                            size="small"
                            color={getStatusChipColor(goal.status)}
                            sx={{ height: 20, fontSize: '0.65rem', fontWeight: 700 }}
                          />
                          {goal.targetDate && (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'text.secondary' }}>
                              <Calendar size={12} />
                              <Typography variant="caption" sx={{ fontWeight: 500 }}>
                                Target: {new Date(goal.targetDate).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                              </Typography>
                            </Box>
                          )}
                        </Box>
                      </Box>
                      <Box sx={{ display: 'flex', gap: 0.5 }}>
                        <IconButton size="small" onClick={() => handleOpenModal(goal)}>
                          <Edit size={16} style={{ color: '#9ca3af' }} />
                        </IconButton>
                        <IconButton size="small" color="error" onClick={() => handleDeleteGoal(goal.id)}>
                          <Trash2 size={16} />
                        </IconButton>
                      </Box>
                    </Box>

                    {/* Description */}
                    {goal.description && (
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                        {goal.description}
                      </Typography>
                    )}

                    {/* Progress Bar */}
                    <Box sx={{ mb: 3 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                        <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary' }}>
                          Milestones Progress
                        </Typography>
                        <Typography variant="caption" sx={{ fontWeight: 700, color: progress === 100 ? '#10b981' : '#6366f1' }}>
                          {completed}/{total} ({Math.round(progress)}%)
                        </Typography>
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={progress}
                        sx={{
                          height: 8,
                          borderRadius: 4,
                          backgroundColor: 'rgba(255, 255, 255, 0.05)',
                          '& .MuiLinearProgress-bar': {
                            borderRadius: 4,
                            background: progress === 100 
                              ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
                              : 'linear-gradient(135deg, #6366f1 0%, #06b6d4 100%)',
                          },
                        }}
                      />
                    </Box>

                    {/* Linear prediction completion output */}
                    <Box
                      sx={{
                        p: 1.5,
                        borderRadius: 2,
                        backgroundColor: 'rgba(99, 102, 241, 0.04)',
                        border: '1px solid rgba(99, 102, 241, 0.12)',
                        mb: 3,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1.5,
                      }}
                    >
                      <TrendingUp size={16} style={{ color: '#818cf8' }} />
                      <Box>
                        <Typography variant="caption" sx={{ display: 'block', color: 'text.secondary', fontWeight: 500 }}>
                          Projected Completion (Linear Engine)
                        </Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600, fontFamily: 'Outfit', color: '#fff' }}>
                          {goal.status === 'ACHIEVED' ? 'Achieved!' : formatPredictionDate(goal.predictionCompletionDate)}
                        </Typography>
                      </Box>
                    </Box>

                    <Divider sx={{ mb: 2 }} />

                    {/* Milestones checklist */}
                    <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1, fontFamily: 'Outfit', display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Milestone size={16} /> Milestones
                    </Typography>
                    <List dense disablePadding sx={{ flexGrow: 1 }}>
                      {milestones.length === 0 ? (
                        <Typography variant="caption" color="text.secondary" sx={{ pl: 0.5 }}>
                          No milestones added yet.
                        </Typography>
                      ) : (
                        milestones.map((m) => (
                          <ListItem
                            key={m.id}
                            disablePadding
                            sx={{
                              borderRadius: 1.5,
                              mb: 0.5,
                              '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.02)' },
                              transition: 'background-color 0.2s',
                            }}
                          >
                            <ListItemButton
                              dense
                              onClick={() => toggleMilestoneMutation.mutate(m.id)}
                              disabled={toggleMilestoneMutation.isPending}
                            >
                              <ListItemIcon sx={{ minWidth: 32 }}>
                                <Checkbox
                                  edge="start"
                                  checked={m.isCompleted}
                                  tabIndex={-1}
                                  disableRipple
                                />
                              </ListItemIcon>
                              <ListItemText
                                primary={m.title}
                                primaryTypographyProps={{
                                  variant: 'body2',
                                  style: {
                                    textDecoration: m.isCompleted ? 'line-through' : 'none',
                                    opacity: m.isCompleted ? 0.5 : 1,
                                    fontWeight: 500,
                                  },
                                }}
                              />
                            </ListItemButton>
                          </ListItem>
                        ))
                      )}
                    </List>

                  </CardContent>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}

      {/* Goal Modal (Add/Edit) */}
      <Dialog
        open={openModal}
        onClose={handleCloseModal}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            background: '#0b0f19',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 4,
          },
        }}
      >
        <form onSubmit={handleSaveGoal}>
          <DialogTitle sx={{ fontFamily: 'Outfit', fontWeight: 700 }}>
            {selectedGoal ? 'Goal Details' : 'Create Goal'}
          </DialogTitle>
          <DialogContent>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, mt: 1 }}>
              <TextField
                required
                fullWidth
                label="Goal Title"
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
              />

              <TextField
                fullWidth
                multiline
                rows={3}
                label="Description"
                value={formDesc}
                onChange={(e) => setFormDesc(e.target.value)}
              />

              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    type="datetime-local"
                    label="Target Date"
                    InputLabelProps={{ shrink: true }}
                    value={formTargetDate}
                    onChange={(e) => setFormTargetDate(e.target.value)}
                  />
                </Grid>
                <Grid item xs={6}>
                  <FormControl fullWidth>
                    <InputLabel>Status</InputLabel>
                    <Select
                      value={formStatus}
                      label="Status"
                      onChange={(e) => setFormStatus(e.target.value)}
                    >
                      <MenuItem value="IN_PROGRESS">In Progress</MenuItem>
                      <MenuItem value="ACHIEVED">Achieved</MenuItem>
                      <MenuItem value="ABANDONED">Abandoned</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>

              <Divider />

              {/* Milestones dynamic list input */}
              <Box>
                <Typography variant="subtitle2" sx={{ fontFamily: 'Outfit', fontWeight: 600, mb: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Milestone size={16} /> Milestones Builder
                </Typography>
                
                {/* Milestone additions */}
                <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                  <TextField
                    fullWidth
                    size="small"
                    label="Milestone Title"
                    value={newMilestoneText}
                    onChange={(e) => setNewMilestoneText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddMilestoneToForm();
                      }
                    }}
                  />
                  <Button variant="outlined" size="small" onClick={handleAddMilestoneToForm}>
                    Add
                  </Button>
                </Box>

                {/* Milestone chips */}
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {formMilestones.length === 0 ? (
                    <Typography variant="caption" color="text.secondary">
                      No milestones specified yet.
                    </Typography>
                  ) : (
                    formMilestones.map((text, idx) => (
                      <Chip
                        key={idx}
                        label={text}
                        onDelete={() => handleRemoveMilestoneFromForm(idx)}
                        deleteIcon={<XCircle size={14} />}
                        sx={{
                          backgroundColor: 'rgba(99, 102, 241, 0.08)',
                          border: '1px solid rgba(99, 102, 241, 0.2)',
                          '& .MuiChip-deleteIcon': {
                            color: '#9ca3af',
                            '&:hover': { color: '#ef4444' },
                          },
                        }}
                      />
                    ))
                  )}
                </Box>
              </Box>

            </Box>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3 }}>
            <Button color="inherit" onClick={handleCloseModal}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={createGoalMutation.isPending || updateGoalMutation.isPending}
            >
              {selectedGoal ? 'Save Changes' : 'Create Goal'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};
export default GoalsPage;
