import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { taskApi, Task, CreateTaskInput, UpdateTaskInput } from '../api/taskApi';
import {
  Box,
  Grid,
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
  Chip,
  Checkbox,
  FormControlLabel,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  ListItemButton,
} from '@mui/material';
import {
  Plus,
  Trash2,
  Calendar,
  Repeat,
  Tag,
  CheckSquare,
} from 'lucide-react';

export const TasksPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [openModal, setOpenModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  
  // Filters & Form States
  const [filterCategory, setFilterCategory] = useState('');
  const [filterPriority, setFilterPriority] = useState('');
  
  const [formTitle, setFormTitle] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formPriority, setFormPriority] = useState('MEDIUM');
  const [formCategory, setFormCategory] = useState('');
  const [formDeadline, setFormDeadline] = useState('');
  const [formStatus, setFormStatus] = useState('TODO');
  const [formIsRecurring, setFormIsRecurring] = useState(false);
  const [formRecurrenceRule, setFormRecurrenceRule] = useState('');
  
  // Subtask local adding state
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');

  // Fetch tasks
  const { data: tasks = [], isLoading } = useQuery<Task[]>({
    queryKey: ['tasks', filterCategory, filterPriority],
    queryFn: () => taskApi.getTasks({
      category: filterCategory || undefined,
      priority: filterPriority || undefined,
    }),
  });

  // Create Task Mutation
  const createTaskMutation = useMutation({
    mutationFn: taskApi.createTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      handleCloseModal();
    },
  });

  // Update Task Mutation
  const updateTaskMutation = useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateTaskInput }) => taskApi.updateTask(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      handleCloseModal();
    },
  });

  // Delete Task Mutation
  const deleteTaskMutation = useMutation({
    mutationFn: taskApi.deleteTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      handleCloseModal();
    },
  });

  // Drag and Drop State and Handlers
  const [draggedOverColumn, setDraggedOverColumn] = useState<string | null>(null);

  const handleDragStart = (e: React.DragEvent, id: string) => {
    e.dataTransfer.setData('text/plain', id);
  };

  const handleDragOver = (e: React.DragEvent, status: string) => {
    e.preventDefault();
    setDraggedOverColumn(status);
  };

  const handleDragLeave = () => {
    setDraggedOverColumn(null);
  };

  const handleDrop = async (e: React.DragEvent, targetStatus: 'TODO' | 'IN_PROGRESS' | 'COMPLETED') => {
    e.preventDefault();
    setDraggedOverColumn(null);
    const taskId = e.dataTransfer.getData('text/plain');
    const task = tasks.find((t) => t.id === taskId);
    
    if (task && task.status !== targetStatus) {
      const updateInput: UpdateTaskInput = {
        title: task.title,
        description: task.description,
        priority: task.priority,
        category: task.category,
        deadline: task.deadline,
        status: targetStatus,
        parentTaskId: task.parentTaskId,
        isRecurring: task.isRecurring,
        recurrenceRule: task.recurrenceRule,
      };
      
      // Optimistic Update
      queryClient.setQueryData<Task[]>(['tasks', filterCategory, filterPriority], (old) => {
        if (!old) return [];
        return old.map((t) => (t.id === taskId ? { ...t, status: targetStatus } : t));
      });

      try {
        await taskApi.updateTask(taskId, updateInput);
        queryClient.invalidateQueries({ queryKey: ['tasks'] });
      } catch (err) {
        queryClient.invalidateQueries({ queryKey: ['tasks'] });
      }
    }
  };

  const handleOpenModal = (task?: Task) => {
    if (task) {
      setSelectedTask(task);
      setFormTitle(task.title);
      setFormDesc(task.description || '');
      setFormPriority(task.priority);
      setFormCategory(task.category || '');
      setFormDeadline(task.deadline ? task.deadline.substring(0, 16) : '');
      setFormStatus(task.status);
      setFormIsRecurring(task.isRecurring);
      setFormRecurrenceRule(task.recurrenceRule || '');
    } else {
      setSelectedTask(null);
      setFormTitle('');
      setFormDesc('');
      setFormPriority('MEDIUM');
      setFormCategory('');
      setFormDeadline('');
      setFormStatus('TODO');
      setFormIsRecurring(false);
      setFormRecurrenceRule('');
    }
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    setSelectedTask(null);
    setNewSubtaskTitle('');
  };

  const handleSaveTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) return;

    const input: CreateTaskInput = {
      title: formTitle,
      description: formDesc || undefined,
      priority: formPriority,
      category: formCategory || undefined,
      deadline: formDeadline || undefined,
      status: formStatus,
      isRecurring: formIsRecurring,
      recurrenceRule: formIsRecurring ? formRecurrenceRule : undefined,
    };

    if (selectedTask) {
      updateTaskMutation.mutate({ id: selectedTask.id, input });
    } else {
      createTaskMutation.mutate(input);
    }
  };

  const handleDeleteTask = (id: string) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      deleteTaskMutation.mutate(id);
    }
  };

  // Add subtask dynamically
  const handleAddSubtask = async () => {
    if (!selectedTask || !newSubtaskTitle.trim()) return;

    const input: CreateTaskInput = {
      title: newSubtaskTitle,
      priority: 'MEDIUM',
      status: 'TODO',
      parentTaskId: selectedTask.id,
      isRecurring: false,
    };

    try {
      await taskApi.createTask(input);
      setNewSubtaskTitle('');
      // Refetch the updated parent task
      const updatedParent = await taskApi.getTaskById(selectedTask.id);
      setSelectedTask(updatedParent);
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    } catch (err) {
      console.error(err);
    }
  };

  // Toggle subtask status directly
  const handleToggleSubtask = async (subtask: Task) => {
    if (!selectedTask) return;

    const nextStatus = subtask.status === 'COMPLETED' ? 'TODO' : 'COMPLETED';
    const input: UpdateTaskInput = {
      title: subtask.title,
      description: subtask.description,
      priority: subtask.priority,
      category: subtask.category,
      deadline: subtask.deadline,
      status: nextStatus,
      parentTaskId: selectedTask.id,
      isRecurring: subtask.isRecurring,
      recurrenceRule: subtask.recurrenceRule,
    };

    try {
      await taskApi.updateTask(subtask.id, input);
      const updatedParent = await taskApi.getTaskById(selectedTask.id);
      setSelectedTask(updatedParent);
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    } catch (err) {
      console.error(err);
    }
  };

  // Delete subtask
  const handleDeleteSubtask = async (subtaskId: string) => {
    if (!selectedTask) return;

    try {
      await taskApi.deleteTask(subtaskId);
      const updatedParent = await taskApi.getTaskById(selectedTask.id);
      setSelectedTask(updatedParent);
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    } catch (err) {
      console.error(err);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'HIGH':
        return '#ef4444'; // Red
      case 'MEDIUM':
        return '#f59e0b'; // Amber
      case 'LOW':
      default:
        return '#10b981'; // Green
    }
  };

  const columns: { label: string; status: 'TODO' | 'IN_PROGRESS' | 'COMPLETED'; color: string }[] = [
    { label: 'Todo', status: 'TODO', color: 'rgba(99, 102, 241, 0.4)' },
    { label: 'In Progress', status: 'IN_PROGRESS', color: 'rgba(6, 182, 212, 0.4)' },
    { label: 'Completed', status: 'COMPLETED', color: 'rgba(16, 185, 129, 0.4)' },
  ];

  return (
    <Box sx={{ py: 2, display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Header controls */}
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <TextField
            size="small"
            label="Filter Category"
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            sx={{ width: 180 }}
          />
          <FormControl size="small" sx={{ width: 150 }}>
            <InputLabel>Priority</InputLabel>
            <Select
              value={filterPriority}
              label="Priority"
              onChange={(e) => setFilterPriority(e.target.value)}
            >
              <MenuItem value="">All</MenuItem>
              <MenuItem value="LOW">Low</MenuItem>
              <MenuItem value="MEDIUM">Medium</MenuItem>
              <MenuItem value="HIGH">High</MenuItem>
            </Select>
          </FormControl>
        </Box>
        <Button
          variant="contained"
          startIcon={<Plus size={18} />}
          onClick={() => handleOpenModal()}
        >
          Add Task
        </Button>
      </Box>

      {/* Kanban Grid */}
      <Grid container spacing={3} sx={{ flexGrow: 1, minHeight: '65vh' }}>
        {columns.map((col) => {
          const colTasks = tasks.filter((t) => t.status === col.status);
          const isDraggingOver = draggedOverColumn === col.status;

          return (
            <Grid
              item
              xs={12}
              md={4}
              key={col.status}
              onDragOver={(e) => handleDragOver(e, col.status)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, col.status)}
            >
              <Box
                sx={{
                  background: 'rgba(11, 15, 25, 0.5)',
                  borderRadius: 4,
                  p: 2,
                  height: '100%',
                  minHeight: 500,
                  border: isDraggingOver ? `1px solid ${col.color}` : '1px solid rgba(255,255,255,0.05)',
                  boxShadow: isDraggingOver ? `0 0 15px ${col.color}` : 'none',
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                {/* Column header */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, px: 0.5 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, fontFamily: 'Outfit', display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: col.color.replace('0.4', '1') }} />
                    {col.label}
                  </Typography>
                  <Chip
                    label={colTasks.length}
                    size="small"
                    sx={{ backgroundColor: 'rgba(255, 255, 255, 0.05)', fontWeight: 600 }}
                  />
                </Box>

                {/* Column Cards */}
                <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', gap: 2, overflowY: 'auto' }}>
                  {isLoading ? (
                    <Typography variant="body2" color="text.secondary" align="center" sx={{ py: 4 }}>
                      Loading...
                    </Typography>
                  ) : colTasks.length === 0 ? (
                    <Typography variant="body2" color="text.secondary" align="center" sx={{ py: 8 }}>
                      No tasks
                    </Typography>
                  ) : (
                    colTasks.map((task) => {
                      const completedSubtasks = task.subtasks?.filter((s) => s.status === 'COMPLETED').length || 0;
                      const totalSubtasks = task.subtasks?.length || 0;

                      return (
                        <Card
                          key={task.id}
                          draggable
                          onDragStart={(e) => handleDragStart(e, task.id)}
                          onClick={() => handleOpenModal(task)}
                          sx={{
                            cursor: 'grab',
                            '&:active': { cursor: 'grabbing' },
                            '&:hover': {
                              transform: 'translateY(-2px)',
                              borderColor: 'rgba(255, 255, 255, 0.15)',
                              boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
                            },
                            transition: 'all 0.2s ease',
                          }}
                        >
                          <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.5 }}>
                              {/* Left tag and priority */}
                              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                                <Chip
                                  label={task.priority}
                                  size="small"
                                  sx={{
                                    height: 18,
                                    fontSize: '0.65rem',
                                    fontWeight: 700,
                                    color: '#fff',
                                    backgroundColor: getPriorityColor(task.priority),
                                  }}
                                />
                                {task.category && (
                                  <Chip
                                    icon={<Tag size={10} />}
                                    label={task.category}
                                    size="small"
                                    sx={{
                                      height: 18,
                                      fontSize: '0.65rem',
                                      backgroundColor: 'rgba(255, 255, 255, 0.05)',
                                    }}
                                  />
                                )}
                              </Box>

                              {/* Right delete button */}
                              <IconButton
                                size="small"
                                color="error"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteTask(task.id);
                                }}
                                sx={{ p: 0.5, opacity: 0.6, '&:hover': { opacity: 1 } }}
                              >
                                <Trash2 size={14} />
                              </IconButton>
                            </Box>

                            {/* Task title & description */}
                            <Typography variant="body1" sx={{ fontWeight: 600, mb: task.description ? 0.5 : 1.5, fontFamily: 'Outfit' }}>
                              {task.title}
                            </Typography>
                            {task.description && (
                              <Typography
                                variant="caption"
                                color="text.secondary"
                                sx={{
                                  mb: 1.5,
                                  display: '-webkit-box',
                                  WebkitLineClamp: 2,
                                  WebkitBoxOrient: 'vertical',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                }}
                              >
                                {task.description}
                              </Typography>
                            )}

                            {/* Progress & meta metadata indicators */}
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pt: 1, borderTop: '1px solid rgba(255,255,255,0.04)' }}>
                              {/* Subtasks Count */}
                              {totalSubtasks > 0 ? (
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'text.secondary' }}>
                                  <CheckSquare size={12} />
                                  <Typography variant="caption" sx={{ fontWeight: 500 }}>
                                    {completedSubtasks}/{totalSubtasks}
                                  </Typography>
                                </Box>
                              ) : (
                                <Box />
                              )}

                              {/* Deadline or recurrence badge */}
                              <Box sx={{ display: 'flex', gap: 1 }}>
                                {task.isRecurring && (
                                  <Repeat size={12} style={{ color: '#06b6d4' }} />
                                )}
                                {task.deadline && (
                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'text.secondary' }}>
                                    <Calendar size={12} />
                                    <Typography variant="caption" sx={{ fontSize: '0.7rem' }}>
                                      {new Date(task.deadline).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                                    </Typography>
                                  </Box>
                                )}
                              </Box>
                            </Box>
                          </CardContent>
                        </Card>
                      );
                    })
                  )}
                </Box>
              </Box>
            </Grid>
          );
        })}
      </Grid>

      {/* Task Modal (Add/Edit) */}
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
        <form onSubmit={handleSaveTask}>
          <DialogTitle sx={{ fontFamily: 'Outfit', fontWeight: 700, pb: 1 }}>
            {selectedTask ? 'Task Details' : 'Create Task'}
          </DialogTitle>
          <DialogContent>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, mt: 1 }}>
              <TextField
                required
                fullWidth
                label="Task Title"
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
                  <FormControl fullWidth>
                    <InputLabel>Priority</InputLabel>
                    <Select
                      value={formPriority}
                      label="Priority"
                      onChange={(e) => setFormPriority(e.target.value)}
                    >
                      <MenuItem value="LOW">Low</MenuItem>
                      <MenuItem value="MEDIUM">Medium</MenuItem>
                      <MenuItem value="HIGH">High</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={6}>
                  <FormControl fullWidth>
                    <InputLabel>Status</InputLabel>
                    <Select
                      value={formStatus}
                      label="Status"
                      onChange={(e) => setFormStatus(e.target.value)}
                    >
                      <MenuItem value="TODO">Todo</MenuItem>
                      <MenuItem value="IN_PROGRESS">In Progress</MenuItem>
                      <MenuItem value="COMPLETED">Completed</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>

              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label="Category"
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    type="datetime-local"
                    label="Deadline"
                    InputLabelProps={{ shrink: true }}
                    value={formDeadline}
                    onChange={(e) => setFormDeadline(e.target.value)}
                  />
                </Grid>
              </Grid>

              {/* Recurrence Setup */}
              <Box sx={{ p: 1.5, border: '1px solid rgba(255,255,255,0.04)', borderRadius: 2, background: 'rgba(255,255,255,0.01)' }}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={formIsRecurring}
                      onChange={(e) => setFormIsRecurring(e.target.checked)}
                    />
                  }
                  label="Recurring Task"
                />
                {formIsRecurring && (
                  <TextField
                    fullWidth
                    size="small"
                    label="Recurrence Rule (e.g. Daily, Weekly)"
                    value={formRecurrenceRule}
                    onChange={(e) => setFormRecurrenceRule(e.target.value)}
                    sx={{ mt: 1.5 }}
                  />
                )}
              </Box>

              {/* Subtasks Section for Existing Task */}
              {selectedTask && (
                <>
                  <Divider />
                  <Typography variant="subtitle2" sx={{ fontFamily: 'Outfit', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 1 }}>
                    <CheckSquare size={16} /> Subtasks Checklist
                  </Typography>

                  {/* Subtask list */}
                  <List dense sx={{ maxHighlightHeight: 180, overflowY: 'auto' }}>
                    {selectedTask.subtasks && selectedTask.subtasks.length > 0 ? (
                      selectedTask.subtasks.map((sub) => (
                        <ListItem
                          key={sub.id}
                          secondaryAction={
                            <IconButton edge="end" color="error" size="small" onClick={() => handleDeleteSubtask(sub.id)}>
                              <Trash2 size={14} />
                            </IconButton>
                          }
                          disablePadding
                        >
                          <ListItemButton onClick={() => handleToggleSubtask(sub)} dense sx={{ py: 0 }}>
                            <ListItemIcon sx={{ minWidth: 32 }}>
                              <Checkbox
                                edge="start"
                                checked={sub.status === 'COMPLETED'}
                                tabIndex={-1}
                                disableRipple
                              />
                            </ListItemIcon>
                            <ListItemText
                              primary={sub.title}
                              primaryTypographyProps={{
                                style: {
                                  textDecoration: sub.status === 'COMPLETED' ? 'line-through' : 'none',
                                  opacity: sub.status === 'COMPLETED' ? 0.5 : 1,
                                },
                              }}
                            />
                          </ListItemButton>
                        </ListItem>
                      ))
                    ) : (
                      <Typography variant="caption" color="text.secondary" sx={{ pl: 1 }}>
                        No subtasks added yet.
                      </Typography>
                    )}
                  </List>

                  {/* Add subtask inputs */}
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <TextField
                      fullWidth
                      size="small"
                      label="New Subtask Title"
                      value={newSubtaskTitle}
                      onChange={(e) => setNewSubtaskTitle(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddSubtask();
                        }
                      }}
                    />
                    <Button variant="outlined" size="small" onClick={handleAddSubtask}>
                      Add
                    </Button>
                  </Box>
                </>
              )}
            </Box>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3 }}>
            <Button color="inherit" onClick={handleCloseModal}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={createTaskMutation.isPending || updateTaskMutation.isPending}
            >
              {selectedTask ? 'Save Changes' : 'Create Task'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};
export default TasksPage;
