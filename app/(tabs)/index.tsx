import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Modal,
  Alert,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import Icon from 'react-native-vector-icons/Feather';

const { width, height } = Dimensions.get('window');

interface Task {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  location: string;
  status: 'pending' | 'in-progress' | 'completed' | 'cancelled';
  createdAt: string;
}

interface TaskForm {
  title: string;
  description: string;
  date: string;
  time: string;
  location: string;
}

interface FormErrors {
  [key: string]: string;
}

export default function HomeScreen() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [sortBy, setSortBy] = useState<'date' | 'status'>('date');
  
  const [taskForm, setTaskForm] = useState<TaskForm>({
    title: '',
    description: '',
    date: '',
    time: '',
    location: ''
  });
  
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    const sampleTasks: Task[] = [
      {
        id: '1',
        title: 'Встреча с командой',
        description: 'Обсуждение нового проекта и распределение задач между участниками команды',
        date: '15.03.2024',
        time: '10:00',
        location: 'Офис, конференц-зал №1',
        status: 'pending',
        createdAt: new Date('2024-03-10').toISOString()
      },
      {
        id: '2',
        title: 'Презентация для клиента',
        description: 'Подготовка и проведение презентации нового продукта для потенциального клиента',
        date: '16.03.2024',
        time: '14:30',
        location: 'Удаленно (Zoom)',
        status: 'in-progress',
        createdAt: new Date('2024-03-09').toISOString()
      }
    ];
    setTasks(sampleTasks);
  }, []);

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};
    
    if (!taskForm.title.trim()) {
      newErrors.title = 'Название задачи обязательно';
    }
    
    if (!taskForm.description.trim()) {
      newErrors.description = 'Описание задачи обязательно';
    }
    
    if (!taskForm.date.trim()) {
      newErrors.date = 'Дата выполнения обязательна';
    } else {
      const dateRegex = /^\d{2}\.\d{2}\.\d{4}$/;
      if (!dateRegex.test(taskForm.date)) {
        newErrors.date = 'Формат даты: ДД.ММ.ГГГГ';
      }
    }
    
    if (!taskForm.time.trim()) {
      newErrors.time = 'Время выполнения обязательно';
    } else {
      const timeRegex = /^\d{2}:\d{2}$/;
      if (!timeRegex.test(taskForm.time)) {
        newErrors.time = 'Формат времени: ЧЧ:ММ';
      }
    }
    
    if (!taskForm.location.trim()) {
      newErrors.location = 'Местоположение обязательно';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const addTask = (): void => {
    if (!validateForm()) {
      return;
    }

    const newTask: Task = {
      id: Date.now().toString(),
      ...taskForm,
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    const updatedTasks = [...tasks, newTask];
    setTasks(updatedTasks);
    
    setTaskForm({
      title: '',
      description: '',
      date: '',
      time: '',
      location: ''
    });
    setErrors({});
    setModalVisible(false);
    
    Alert.alert('Успех', 'Задача успешно добавлена!');
  };

  const updateTaskStatus = (taskId: string, newStatus: Task['status']): void => {
    const updatedTasks = tasks.map(task => 
      task.id === taskId ? { ...task, status: newStatus } : task
    );
    setTasks(updatedTasks);
  };

  const deleteTask = (taskId: string): void => {
    Alert.alert(
      'Подтверждение',
      'Вы действительно хотите удалить эту задачу?',
      [
        { text: 'Отмена', style: 'cancel' },
        { 
          text: 'Удалить', 
          style: 'destructive',
          onPress: () => {
            const updatedTasks = tasks.filter(task => task.id !== taskId);
            setTasks(updatedTasks);
          }
        }
      ]
    );
  };

  const getStatusColor = (status: Task['status']): string => {
    switch (status) {
      case 'pending': return '#f59e0b';
      case 'in-progress': return '#3b82f6';
      case 'completed': return '#10b981';
      case 'cancelled': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getStatusIcon = (status: Task['status']): string => {
    switch (status) {
      case 'pending': return 'clock';
      case 'in-progress': return 'play';
      case 'completed': return 'check-circle';
      case 'cancelled': return 'x-circle';
      default: return 'clock';
    }
  };

  const getStatusText = (status: Task['status']): string => {
    switch (status) {
      case 'pending': return 'Ожидает';
      case 'in-progress': return 'Выполняется';
      case 'completed': return 'Завершена';
      case 'cancelled': return 'Отменена';
      default: return 'Неизвестно';
    }
  };

  const getSortedTasks = (): Task[] => {
    return [...tasks].sort((a, b) => {
      if (sortBy === 'date') {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      } else {
        const statusOrder = { 'in-progress': 0, 'pending': 1, 'completed': 2, 'cancelled': 3 };
        return (statusOrder[a.status] || 4) - (statusOrder[b.status] || 4);
      }
    });
  };

  const resetForm = (): void => {
    setTaskForm({
      title: '',
      description: '',
      date: '',
      time: '',
      location: ''
    });
    setErrors({});
  };

  const TaskCard: React.FC<{ task: Task }> = ({ task }) => (
    <View style={styles.taskCard}>
      <LinearGradient
        colors={['#667eea', '#764ba2']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.taskCardGradient}
      />
      
      <View style={styles.taskHeader}>
        <Text style={styles.taskTitle} numberOfLines={2}>{task.title}</Text>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(task.status) }]}>
          <Icon name={getStatusIcon(task.status)} size={10} color="white" />
          <Text style={styles.statusText}>{getStatusText(task.status)}</Text>
        </View>
      </View>
      
      <View style={styles.taskInfo}>
        <View style={styles.infoItem}>
          <Icon name="calendar" size={14} color="#64748b" />
          <Text style={styles.infoText}>{task.date} в {task.time}</Text>
        </View>
        <View style={styles.infoItem}>
          <Icon name="map-pin" size={14} color="#64748b" />
          <Text style={styles.infoText} numberOfLines={1}>{task.location}</Text>
        </View>
      </View>

      <View style={styles.taskActions}>
        <TouchableOpacity
          style={[styles.actionButton, styles.viewButton]}
          onPress={() => {
            setSelectedTask(task);
            setDetailModalVisible(true);
          }}
        >
          <Icon name="eye" size={16} color="#64748b" />
        </TouchableOpacity>

        {task.status === 'pending' && (
          <TouchableOpacity
            style={[styles.actionButton, styles.startButton]}
            onPress={() => updateTaskStatus(task.id, 'in-progress')}
          >
            <Icon name="play" size={16} color="#3b82f6" />
          </TouchableOpacity>
        )}

        {task.status === 'in-progress' && (
          <TouchableOpacity
            style={[styles.actionButton, styles.completeButton]}
            onPress={() => updateTaskStatus(task.id, 'completed')}
          >
            <Icon name="check-circle" size={16} color="#10b981" />
          </TouchableOpacity>
        )}

        {(task.status === 'pending' || task.status === 'in-progress') && (
          <TouchableOpacity
            style={[styles.actionButton, styles.cancelButton]}
            onPress={() => updateTaskStatus(task.id, 'cancelled')}
          >
            <Icon name="x-circle" size={16} color="#ef4444" />
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={[styles.actionButton, styles.deleteButton]}
          onPress={() => deleteTask(task.id)}
        >
          <Icon name="trash-2" size={16} color="#ef4444" />
        </TouchableOpacity>
      </View>
    </View>
  );

  interface FormInputProps {
    label: string;
    value: string;
    onChangeText: (text: string) => void;
    placeholder: string;
    error?: string;
    multiline?: boolean;
    [key: string]: any;
  }

  const FormInput: React.FC<FormInputProps> = ({ 
    label, 
    value, 
    onChangeText, 
    placeholder, 
    error, 
    multiline = false, 
    ...props 
  }) => (
    <View style={styles.formGroup}>
      <Text style={styles.formLabel}>{label}</Text>
      <TextInput
        style={[
          multiline ? styles.formTextArea : styles.formInput,
          error ? styles.formInputError : null
        ]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#94a3b8"
        multiline={multiline}
        numberOfLines={multiline ? 4 : 1}
        {...props}
      />
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#667eea', '#764ba2']}
        style={styles.backgroundGradient}
      >
        {/* Заголовок */}
        <BlurView intensity={20} tint="light" style={styles.header}>
          <Text style={styles.headerTitle}>Менеджер Задач</Text>
          <Text style={styles.headerSubtitle}>
            {tasks.length} {tasks.length === 1 ? 'задача' : tasks.length < 5 ? 'задачи' : 'задач'}
          </Text>
        </BlurView>

        {/* Панель управления */}
        <BlurView intensity={15} tint="light" style={styles.controlsPanel}>
          <View style={styles.sortControls}>
            <Text style={styles.sortLabel}>Сортировка:</Text>
            <TouchableOpacity
              style={[styles.sortButton, sortBy === 'date' && styles.sortButtonActive]}
              onPress={() => setSortBy('date')}
            >
              <Text style={[styles.sortButtonText, sortBy === 'date' && styles.sortButtonTextActive]}>
                По дате
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.sortButton, sortBy === 'status' && styles.sortButtonActive]}
              onPress={() => setSortBy('status')}
            >
              <Text style={[styles.sortButtonText, sortBy === 'status' && styles.sortButtonTextActive]}>
                По статусу
              </Text>
            </TouchableOpacity>
          </View>
          
          <TouchableOpacity
            style={styles.addTaskButton}
            onPress={() => setModalVisible(true)}
          >
            <LinearGradient
              colors={['#667eea', '#764ba2']}
              style={styles.addTaskButtonGradient}
            >
              <Icon name="plus" size={16} color="white" />
              <Text style={styles.addTaskButtonText}>Добавить</Text>
            </LinearGradient>
          </TouchableOpacity>
        </BlurView>

        {/* Список задач */}
        <ScrollView style={styles.tasksContainer} showsVerticalScrollIndicator={false}>
          {getSortedTasks().length === 0 ? (
            <BlurView intensity={20} tint="light" style={styles.emptyState}>
              <Text style={styles.emptyTitle}>Нет задач</Text>
              <Text style={styles.emptySubtitle}>Добавьте свою первую задачу</Text>
            </BlurView>
          ) : (
            getSortedTasks().map((task) => (
              <TaskCard key={task.id} task={task} />
            ))
          )}
        </ScrollView>

        {/* Модал добавления задачи */}
        <Modal
          animationType="slide"
          transparent={true}
          visible={modalVisible}
          onRequestClose={() => {
            setModalVisible(false);
            resetForm();
          }}
        >
          <BlurView intensity={50} tint="dark" style={styles.modalOverlay}>
            <View style={styles.modal}>
              <BlurView intensity={80} tint="light" style={styles.modalBlur}>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Новая Задача</Text>
                  <TouchableOpacity
                    onPress={() => {
                      setModalVisible(false);
                      resetForm();
                    }}
                    style={styles.closeButton}
                  >
                    <Icon name="x" size={20} color="#64748b" />
                  </TouchableOpacity>
                </View>
                
                <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
                  <FormInput
                    label="Название задачи *"
                    value={taskForm.title}
                    onChangeText={(text) => setTaskForm({...taskForm, title: text})}
                    placeholder="Введите название задачи"
                    error={errors.title}
                  />

                  <FormInput
                    label="Описание *"
                    value={taskForm.description}
                    onChangeText={(text) => setTaskForm({...taskForm, description: text})}
                    placeholder="Введите описание задачи"
                    error={errors.description}
                    multiline
                  />

                  <View style={styles.formRow}>
                    <View style={styles.formHalf}>
                      <FormInput
                        label="Дата *"
                        value={taskForm.date}
                        onChangeText={(text) => setTaskForm({...taskForm, date: text})}
                        placeholder="ДД.ММ.ГГГГ"
                        error={errors.date}
                      />
                    </View>

                    <View style={styles.formHalf}>
                      <FormInput
                        label="Время *"
                        value={taskForm.time}
                        onChangeText={(text) => setTaskForm({...taskForm, time: text})}
                        placeholder="ЧЧ:ММ"
                        error={errors.time}
                      />
                    </View>
                  </View>

                  <FormInput
                    label="Местоположение *"
                    value={taskForm.location}
                    onChangeText={(text) => setTaskForm({...taskForm, location: text})}
                    placeholder="Введите адрес"
                    error={errors.location}
                  />
                </ScrollView>

                <View style={styles.modalFooter}>
                  <TouchableOpacity
                    style={[styles.button, styles.buttonSecondary]}
                    onPress={() => {
                      setModalVisible(false);
                      resetForm();
                    }}
                  >
                    <Text style={styles.buttonSecondaryText}>Отмена</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.button}
                    onPress={addTask}
                  >
                    <LinearGradient
                      colors={['#667eea', '#764ba2']}
                      style={styles.buttonGradient}
                    >
                      <Text style={styles.buttonText}>Сохранить</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                </View>
              </BlurView>
            </View>
          </BlurView>
        </Modal>

        {/* Модал детальной информации */}
        <Modal
          animationType="slide"
          transparent={true}
          visible={detailModalVisible}
          onRequestClose={() => setDetailModalVisible(false)}
        >
          <BlurView intensity={50} tint="dark" style={styles.modalOverlay}>
            <View style={styles.modal}>
              <BlurView intensity={80} tint="light" style={styles.modalBlur}>
                <View style={styles.modalHeader}>
                  <View style={styles.detailHeader}>
                    <Text style={styles.modalTitle} numberOfLines={2}>
                      {selectedTask?.title}
                    </Text>
                    {selectedTask && (
                      <View style={[styles.statusBadge, { backgroundColor: getStatusColor(selectedTask.status) }]}>
                        <Icon name={getStatusIcon(selectedTask.status)} size={12} color="white" />
                        <Text style={styles.statusText}>{getStatusText(selectedTask.status)}</Text>
                      </View>
                    )}
                  </View>
                  <TouchableOpacity
                    onPress={() => setDetailModalVisible(false)}
                    style={styles.closeButton}
                  >
                    <Icon name="x" size={20} color="#64748b" />
                  </TouchableOpacity>
                </View>
                
                <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
                  {selectedTask && (
                    <>
                      <View style={styles.detailGroup}>
                        <Text style={styles.detailLabel}>ОПИСАНИЕ:</Text>
                        <Text style={styles.detailText}>{selectedTask.description}</Text>
                      </View>

                      <View style={styles.detailGroup}>
                        <Text style={styles.detailLabel}>ДАТА И ВРЕМЯ:</Text>
                        <Text style={styles.detailText}>{selectedTask.date} в {selectedTask.time}</Text>
                      </View>

                      <View style={styles.detailGroup}>
                        <Text style={styles.detailLabel}>МЕСТОПОЛОЖЕНИЕ:</Text>
                        <Text style={styles.detailText}>{selectedTask.location}</Text>
                      </View>

                      <View style={styles.detailGroup}>
                        <Text style={styles.detailLabel}>СОЗДАНА:</Text>
                        <Text style={styles.detailText}>
                          {new Date(selectedTask.createdAt).toLocaleString('ru-RU')}
                        </Text>
                      </View>
                    </>
                  )}
                </ScrollView>

                <View style={styles.modalFooter}>
                  <TouchableOpacity
                    style={[styles.button, styles.buttonFullWidth]}
                    onPress={() => setDetailModalVisible(false)}
                  >
                    <LinearGradient
                      colors={['#667eea', '#764ba2']}
                      style={styles.buttonGradient}
                    >
                      <Text style={styles.buttonText}>Закрыть</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                </View>
              </BlurView>
            </View>
          </BlurView>
        </Modal>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#667eea',
  },
  backgroundGradient: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 24,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.2)',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1a202c',
    marginBottom: 8,
  },
  headerSubtitle: {
    color: '#64748b',
    fontSize: 16,
    fontWeight: '500',
  },
  controlsPanel: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.2)',
  },
  sortControls: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  sortLabel: {
    color: '#64748b',
    fontSize: 14,
    fontWeight: '500',
    marginRight: 12,
  },
  sortButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 25,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    color: '#1a202c',
    // height: 100, // УДАЛИТЬ ЭТУ СТРОКУ
    // textAlignVertical: 'top', // УДАЛИТЬ ЭТУ СТРОКУ
  },
  formInputError: {
    borderColor: '#ef4444',
  },
  errorText: {
    color: '#ef4444',
    fontSize: 12,
    marginTop: 4,
    fontWeight: '500',
  },
  modalFooter: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    paddingVertical: 20,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.2)',
    gap: 12,
  },
  button: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  buttonFullWidth: {
    flex: 1,
  },
  buttonGradient: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  buttonSecondary: {
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    paddingVertical: 16,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonSecondaryText: {
    color: '#64748b',
    fontSize: 16,
    fontWeight: '600',
  },
  detailGroup: {
    marginBottom: 24,
  },
  detailLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748b',
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  detailText: {
    color: '#1a202c',
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '500',
  },
  sortButtonActive: {
    backgroundColor: '#667eea',
    borderColor: 'transparent',
  },
  sortButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748b',
  },
  sortButtonTextActive: {
    color: 'white',
  },
  addTaskButton: {
    borderRadius: 25,
    overflow: 'hidden',
  },
  addTaskButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  addTaskButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  tasksContainer: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
    marginVertical: 40,
    borderRadius: 20,
    marginHorizontal: 4,
  },
  emptyTitle: {
    color: '#64748b',
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 8,
  },
  emptySubtitle: {
    color: '#94a3b8',
    fontSize: 16,
  },
  taskCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 25,
    elevation: 8,
    position: 'relative',
    overflow: 'hidden',
  },
  taskCardGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 3,
  },
  taskHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  taskTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a202c',
    flex: 1,
    marginRight: 12,
    lineHeight: 24,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 25,
    minWidth: 80,
    justifyContent: 'center',
  },
  statusText: {
    color: 'white',
    fontSize: 11,
    fontWeight: '600',
    marginLeft: 4,
  },
  taskInfo: {
    marginBottom: 20,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoText: {
    color: '#64748b',
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 8,
    flex: 1,
  },
  taskActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    flexWrap: 'wrap',
    gap: 8,
  },
  actionButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  viewButton: {
    backgroundColor: 'rgba(100, 116, 139, 0.1)',
  },
  startButton: {
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
  },
  completeButton: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
  },
  cancelButton: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
  },
  deleteButton: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modal: {
    width: '100%',
    maxWidth: 500,
    maxHeight: height * 0.9,
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 25 },
    shadowOpacity: 0.25,
    shadowRadius: 60,
    elevation: 25,
  },
  modalBlur: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 24,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.2)',
  },
  detailHeader: {
    flex: 1,
    marginRight: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1a202c',
    marginBottom: 12,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: 'rgba(100, 116, 139, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    flex: 1,
    paddingHorizontal: 24,
    paddingVertical: 20,
  },
  formGroup: {
    marginBottom: 20,
  },
  formRow: {
    flexDirection: 'row',
    gap: 16,
  },
  formHalf: {
    flex: 1,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  formInput: {
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    color: '#1a202c',
  },
  formTextArea: {
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    color: '#1a202c',
  },
});