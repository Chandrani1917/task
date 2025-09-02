import axios from "axios";
import React, { useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Modal,
  ScrollView,
  Dimensions,
} from "react-native";

const { width, height } = Dimensions.get("window"); // ✅ Screen Dimension

interface Task {
  _id: string;
  title: string;
  completed: boolean;
}

export default function App() {
  const [task, setTask] = useState("");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editText, setEditText] = useState("");
  const [importantTaskIds, setImportantTaskIds] = useState<string[]>([]);
  const [viewModalVisible, setViewModalVisible] = useState(false);
  const [viewTask, setViewTask] = useState<Task | null>(null);

  useEffect(() => {
    fetchTasks();
  }, []);

  // ✅ Fetch Tasks
  const fetchTasks = async () => {
    try {
      setRefreshing(true);
      const token = await AsyncStorage.getItem("token");
      if (!token) return;
      const parsedToken = JSON.parse(token);

      const response = await axios.get("http://192.168.9.33:5000/task/alltask", {
        headers: { Authorization: `Bearer ${parsedToken}` },
      });

      setTasks(response.data.tasks);
    } catch (error) {
      Alert.alert("Error", "Failed to fetch tasks");
    } finally {
      setRefreshing(false);
    }
  };

  // ✅ Add Task
  const handleAddTask = async () => {
    if (!task.trim()) {
      Alert.alert("Error", "Task cannot be empty");
      return;
    }
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem("token");
      if (!token) return;
      const parsedToken = JSON.parse(token);

      const response = await axios.post(
        "http://192.168.9.33:5000/task/createtask",
        { title: task },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${parsedToken}`,
          },
        }
      );

      setTasks([response.data.task, ...tasks]);
      setTask("");
      Alert.alert("Success", "Task added ✅");
    } catch (error) {
      Alert.alert("Error", "Failed to add task ❌");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Delete Task
  const handleDeleteTask = async (id: string) => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem("token");
      if (!token) return;
      const parsedToken = JSON.parse(token);

      await axios.delete(`http://192.168.9.33:5000/task/deletetask/${id}`, {
        headers: { Authorization: `Bearer ${parsedToken}` },
      });

      setTasks(tasks.filter((t) => t._id !== id));
      setImportantTaskIds(importantTaskIds.filter((i) => i !== id));
      Alert.alert("Deleted", "Task removed ❌");
    } catch (error) {
      Alert.alert("Error", "Failed to delete task");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Toggle Completed
  const toggleTask = async (id: string) => {
    try {
      const taskToUpdate = tasks.find((t) => t._id === id);
      if (!taskToUpdate) return;

      setTasks(
        tasks.map((t) =>
          t._id === id ? { ...t, completed: !t.completed } : t
        )
      );

      const token = await AsyncStorage.getItem("token");
      if (!token) return;
      const parsedToken = JSON.parse(token);

      await axios.put(
        `http://192.168.9.33:5000/task/updatetask/${id}`,
        { completed: !taskToUpdate.completed },
        { headers: { Authorization: `Bearer ${parsedToken}` } }
      );
    } catch (error) {
      Alert.alert("Error", "Failed to update task status");
    }
  };

  // ✅ Open Edit Modal
  const openEditModal = (task: Task) => {
    setEditingTask(task);
    setEditText(task.title);
    setEditModalVisible(true);
  };

  // ✅ Update Task
  const handleUpdateTask = async () => {
    if (!editingTask || !editText.trim()) {
      Alert.alert("Error", "Task cannot be empty");
      return;
    }

    try {
      setLoading(true);
      const token = await AsyncStorage.getItem("token");
      if (!token) return;
      const parsedToken = JSON.parse(token);

      await axios.put(
        `http://192.168.9.33:5000/task/updatetask/${editingTask._id}`,
        { title: editText },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${parsedToken}`
          },
        }
      );

      setTasks(
        tasks.map((t) =>
          t._id === editingTask._id ? { ...t, title: editText } : t
        )
      );

      setEditModalVisible(false);
      setEditingTask(null);
      setEditText("");
      Alert.alert("Updated", "Task edited successfully ✏️");
    } catch (error) {
      Alert.alert("Error", "Failed to update task ❌");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Mark/Unmark Important
  const toggleImportant = (id: string) => {
    if (importantTaskIds.includes(id)) {
      setImportantTaskIds(importantTaskIds.filter((i) => i !== id));
    } else {
      setImportantTaskIds([...importantTaskIds, id]);
    }
  };

  // ✅ Open View Modal
  const openViewModal = (task: Task) => {
    setViewTask(task);
    setViewModalVisible(true);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>📝 Task Manager</Text>

      {/* Input Section */}
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Enter a task..."
          value={task}
          onChangeText={setTask}
          editable={!loading}
          multiline
          numberOfLines={3}
          textAlignVertical="top"
        />
        <TouchableOpacity
          style={[styles.addBtn, loading && styles.disabledBtn]}
          onPress={handleAddTask}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={{ color: "white", fontWeight: "bold" }}>Add</Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Task List */}
      <FlatList
        data={tasks}
        keyExtractor={(item) => item._id}
        refreshing={refreshing}
        onRefresh={fetchTasks}
        renderItem={({ item }) => {
          const words = item.title.split(" ");
          const isLong = words.length > 120;
          const preview = isLong ? words.slice(0, 120).join(" ") + "..." : item.title;

          return (
            <View
              style={[
                styles.taskItem,
                item.completed && styles.completedTaskItem,
                importantTaskIds.includes(item._id) && styles.importantTaskItem,
              ]}
            >
              {/* Toggle with Done Mark */}
              <TouchableOpacity
                onPress={() => toggleTask(item._id)}
                onLongPress={() => toggleImportant(item._id)}
                style={{ flexDirection: "row", alignItems: "center", flex: 1 }}
                disabled={loading}
              >
                <View style={styles.checkmarkContainer}>
                  {item.completed && <Text style={styles.doneMark}>✓</Text>}
                </View>

                <Text
                  style={[
                    styles.taskText,
                    item.completed && styles.completedTaskText,
                  ]}
                  numberOfLines={isLong ? 3 : undefined}
                >
                  {preview}
                </Text>

                {/* 📌 Important Mark */}
                {importantTaskIds.includes(item._id) && (
                  <Text style={styles.starMark}>📌</Text>
                )}
              </TouchableOpacity>

              {/* More button */}
              {isLong && (
                <TouchableOpacity onPress={() => openViewModal(item)}>
                  <Text style={{ color: "blue", marginLeft: 5 }}>More</Text>
                </TouchableOpacity>
              )}

              {/* Action Buttons */}
              <View style={styles.actionButtons}>
                <TouchableOpacity
                  onPress={() => openEditModal(item)}
                  disabled={loading}
                  style={styles.editBtn}
                >
                  <Text style={styles.editBtnText}>✍️</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => handleDeleteTask(item._id)}
                  disabled={loading}
                  style={styles.deleteBtnWrapper}
                >
                  <Text style={styles.deleteBtn}>🗑️</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        }}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            {refreshing ? "Loading tasks..." : "No tasks yet. Add one above!"}
          </Text>
        }
      />

      {/* Edit Modal */}
      <Modal
        visible={editModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setEditModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Edit Task</Text>

            <TextInput
              style={styles.modalInput}
              value={editText}
              onChangeText={setEditText}
              placeholder="Enter task title..."
              multiline
              numberOfLines={5}
              textAlignVertical="top"
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setEditModalVisible(false)}
              >
                <Text style={styles.buttonText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalButton, styles.updateButton]}
                onPress={handleUpdateTask}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <Text style={styles.buttonText}>Update</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Fullscreen View Modal */}
      <Modal
        visible={viewModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setViewModalVisible(false)}
      >
        <View style={styles.fullModalOverlay}>
          <View style={styles.fullModalContent}>
            <Text style={styles.modalTitle}>📖 Task Detail</Text>

            <ScrollView style={{ marginBottom: 15 }}>
              <Text style={{ fontSize: 16, color: "#333", lineHeight: 22 }}>
                {viewTask?.title}
              </Text>
            </ScrollView>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setViewModalVisible(false)}
              >
                <Text style={styles.buttonText}>Close</Text>
              </TouchableOpacity>

              {viewTask && (
                <TouchableOpacity
                  style={[styles.modalButton, styles.updateButton]}
                  onPress={() => {
                    setViewModalVisible(false);
                    openEditModal(viewTask);
                  }}
                >
                  <Text style={styles.buttonText}>Edit</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#dceeff", padding: 20, paddingTop: 50 },
  header: { fontSize: 22, fontWeight: "bold", marginBottom: 15, textAlign: "center" },
  inputContainer: { flexDirection: "row", marginBottom: 15 },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#aaa",
    borderRadius: 8,
    paddingHorizontal: 10,
    backgroundColor: "white",
    minHeight: 40,
    maxHeight: 100,
  },
  addBtn: {
    backgroundColor: "blue",
    paddingHorizontal: 20,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 8,
    marginLeft: 5,
    minWidth: 60,
    height: 40
  },
  disabledBtn: { backgroundColor: "#ccc" },

  taskItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "white",
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    elevation: 2
  },

  completedTaskItem: { backgroundColor: "#f0f9f0" },
  importantTaskItem: { backgroundColor: "#ffcdf4ff" },

  checkmarkContainer: {
    width: 24, height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#4CAF50",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
    backgroundColor: "white"
  },

  doneMark: { color: "#4CAF50", fontWeight: "bold", fontSize: 16 },
  taskText: { fontSize: 16, flex: 1, color: "#333", flexWrap: "wrap" },
  completedTaskText: { textDecorationLine: "line-through", color: "#4CAF50" },
  starMark: { fontSize: 18, marginLeft: 8, marginRight: 8, color: "#b99c71ff" },
  actionButtons: { flexDirection: "row", alignItems: "center", marginLeft: 10 },
  editBtn: { marginRight: 12 },
  editBtnText: { fontSize: 20 },
  deleteBtnWrapper: { marginLeft: 8 },
  deleteBtn: { fontSize: 20, color: "red" },
  emptyText: { textAlign: "center", marginTop: 20, fontSize: 16, color: "#666" },

  // Small Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center"
  },

  modalContent: {
    backgroundColor: "white",
    padding: 20,
    borderRadius: 10,
    width: width * 0.9,   // ✅ responsive width
    minHeight: height * 0.35, // ✅ responsive height
    elevation: 5
  },

  modalTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 15, textAlign: "center" },

  modalInput: {
    borderWidth: 1, borderColor: "#aaa",
    borderRadius: 8, padding: 10, marginBottom: 15,
    backgroundColor: "white",
    minHeight: height * 0.25, // ✅ responsive input box height
    maxHeight: height * 0.3,
    textAlignVertical: "top"
  },

  modalButtons: { flexDirection: "row", justifyContent: "space-between" },
  modalButton: { padding: 10, borderRadius: 8, minWidth: 100, alignItems: "center" },
  cancelButton: { backgroundColor: "#ccc" },
  updateButton: { backgroundColor: "blue" },
  buttonText: { color: "white", fontWeight: "bold" },

  // Fullscreen Modal
  fullModalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "center",
    alignItems: "center",
    padding: 15
  },

  fullModalContent: {
    backgroundColor: "white",
    borderRadius: 12,
    width: width * 0.95,  // ✅ responsive width
    height: height * 0.65, // ✅ responsive height
    padding: 20,
  },
});
