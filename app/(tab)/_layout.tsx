import { Drawer } from "expo-router/drawer";
import { DrawerContentScrollView, DrawerItem } from "@react-navigation/drawer";
import { View, Text, Image, StyleSheet } from "react-native";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

function CustomDrawerContent(props: any) {
  const [userName, setUserName] = useState("");
  const [userEmail, setUserEmail] = useState("");

  useEffect(() => {
    // Fetch user data from storage when component mounts
    const fetchUserData = async () => {
      try {
        const name = await AsyncStorage.getItem('userName');
        const email = await AsyncStorage.getItem('userEmail');
        
        if (name) setUserName(name);
        if (email) setUserEmail(email);
      } catch (error) {
        console.error('Error fetching user data:', error);
      }
    };

    fetchUserData();
  }, []);

  // Add this to refresh data when drawer opens
  useEffect(() => {
    const unsubscribe = props.navigation.addListener('focus', () => {
      fetchUserData();
    });

    return unsubscribe;
  }, [props.navigation]);

  const fetchUserData = async () => {
    try {
      const name = await AsyncStorage.getItem('userName');
      const email = await AsyncStorage.getItem('userEmail');
      
      if (name) setUserName(name);
      if (email) setUserEmail(email);
    } catch (error) {
      console.error('Error fetching user data:', error);
    }
  };

  return (
    <DrawerContentScrollView {...props} contentContainerStyle={{ flex: 1 }}>
      {/* Profile Section */}
      <View style={styles.profileSection}>
        <Text style={styles.name}>{userName || "User"}</Text>
        <Text style={styles.email}>{userEmail || "user@example.com"}</Text>
      </View>

      {/* Drawer Items */}
      <View style={{ flex: 1, backgroundColor: "#f9fcfcff", paddingTop: 10 }}>
        <DrawerItem
          label="🏡 Home"
          labelStyle={styles.drawerLabel}
          onPress={() => props.navigation.navigate("home")}
        />
       
      </View>

      {/* Logout Button */}
      <DrawerItem
        label="🚪 Log Out"
        labelStyle={[styles.drawerLabel, { color: "red" }]}
        onPress={async () => {
          // Clear user data from storage on logout
          try {
            await AsyncStorage.removeItem('userName');
            await AsyncStorage.removeItem('userEmail');
          } catch (error) {
            console.error('Error clearing user data:', error);
          }
          router.push("/login");
        }}
      />
    </DrawerContentScrollView>
  );
}

export default function Layout() {
  return (
    <Drawer
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        drawerStyle: { backgroundColor: "#e9eaeeff", width: 250 },
      }}
    >
      <Drawer.Screen name="home" options={{ drawerLabel: "Home" , headerTintColor: "black",
         headerTitleStyle: { fontSize: 20, fontWeight: "bold" },
         headerStyle: { backgroundColor: "#dceeff" },
         }}  />
     
    </Drawer>
  );
}

const styles = StyleSheet.create({
  profileSection: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
    marginBottom: 10,
  },
  name: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#3122b6ff",
  },
  email: {
    fontSize: 14,
    color: "#3122b6ff",
  },
  drawerLabel: {
    color: "#050000ff",
    fontSize: 16,
    marginLeft: -10,
  },
});