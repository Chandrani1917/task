// screens/LoginScreen.tsx
import React, { useState } from "react";
import {
  View,
  Text,
  Alert,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handelLogin = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Please fill all fields");
      return;
    }

    try {
      const result = await axios.post(
        "http://192.168.9.33:5000/user/login",
        { email, password },
        { headers: { "Content-Type": "application/json" } }
      );

      // ✅ server থেকে data destructure করা
      const { token, user } = result.data; 
      // ধরে নিচ্ছি তোমার backend response এ আছে:
      // { success: true, token: "...", user: { name: "abc", email: "abc@gmail.com" } }

      // ✅ AsyncStorage এ save করা
      await AsyncStorage.setItem("token", JSON.stringify(token));
      if (user?.name) await AsyncStorage.setItem("userName", user.name);
      if (user?.email) await AsyncStorage.setItem("userEmail", user.email);

      Alert.alert("Success", "Login successful ✅");

      router.replace("/home");
    } catch (error: any) {
      console.log(error.response?.data || error.message);

      if (error.response?.status === 404) {
        Alert.alert("Not Registered", "Please register first", [
          { text: "OK", onPress: () => router.replace("/register") },
        ]);
      } else {
        Alert.alert("Error", "Login failed. Try again!");
      }
    }
  };

  return (
    <LinearGradient colors={["#007aff", "#00c6ff"]} style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Welcome Back 👋</Text>

        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor="#888"
          value={email}
          onChangeText={setEmail}
        />

        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor="#888"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <TouchableOpacity style={styles.button} onPress={handelLogin}>
          <Text style={styles.buttonText}>Login</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => router.push("/register")}>
          <Text style={styles.link}>New here? Register</Text>
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center" },
  card: {
    backgroundColor: "#fff",
    margin: 20,
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    padding: 12,
    borderRadius: 10,
    marginBottom: 15,
    backgroundColor: "#f9f9f9",
  },
  button: {
    backgroundColor: "#007aff",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
  },
  buttonText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  link: { textAlign: "center", color: "#007aff", marginTop: 15 },
});
