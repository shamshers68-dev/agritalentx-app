import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, FlatList, Image, ActivityIndicator, Alert,
  SafeAreaView, Modal, Platform
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Linking from 'expo-linking';

const API_URL = 'https://agritalentx.com';

const COLORS = {
  ink: '#0B1610',
  leaf: '#2D6A35',
  sprout: '#6BBF47',
  gold: '#C8922A',
  cream: '#F5F0E8',
  white: '#fff',
  fog: '#6E746F',
  border: 'rgba(0,0,0,0.08)',
};

export default function App() {
  const [screen, setScreen] = useState('login');
  const [user, setUser] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [filteredJobs, setFilteredJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [searchText, setSearchText] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [savedJobs, setSavedJobs] = useState([]);

  useEffect(() => {
    loadSavedJobs();
    checkUserLogin();
  }, []);

  useEffect(() => {
    if (screen === 'jobs') {
      fetchJobs();
    }
  }, [screen]);

  useEffect(() => {
    let filtered = jobs;
    if (searchText) {
      filtered = filtered.filter(j =>
        j.title.toLowerCase().includes(searchText.toLowerCase()) ||
        j.company.toLowerCase().includes(searchText.toLowerCase())
      );
    }
    if (locationFilter) {
      filtered = filtered.filter(j =>
        j.location.toLowerCase().includes(locationFilter.toLowerCase())
      );
    }
    setFilteredJobs(filtered);
  }, [searchText, locationFilter, jobs]);

  const checkUserLogin = async () => {
    try {
      const userData = await AsyncStorage.getItem('user');
      if (userData) {
        setUser(JSON.parse(userData));
        setScreen('jobs');
      }
    } catch (e) {
      console.log('No user data');
    }
  };

  const loadSavedJobs = async () => {
    try {
      const saved = await AsyncStorage.getItem('savedJobs');
      if (saved) {
        setSavedJobs(JSON.parse(saved));
      }
    } catch (e) {
      console.log('Error loading saved jobs');
    }
  };

  const saveSaveJobs = async (jobs) => {
    try {
      await AsyncStorage.setItem('savedJobs', JSON.stringify(jobs));
      setSavedJobs(jobs);
    } catch (e) {
      Alert.alert('Error', 'Could not save job');
    }
  };

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/jobs.php`);
      const data = await response.json();
      setJobs(data.jobs || []);
      setFilteredJobs(data.jobs || []);
    } catch (e) {
      const demoJobs = [
        {
          id: 1,
          title: 'Dairy Farm Manager',
          company: 'BigHaat',
          location: 'Maharashtra',
          salary: '₹8-12 LPA',
          jobType: 'Full-time',
          description: 'Manage dairy operations, 500+ cattle, procurement, quality control.',
          postedAt: '2h ago',
        },
        {
          id: 2,
          title: 'Procurement Officer',
          company: 'Ninjacart',
          location: 'Bangalore',
          salary: '₹6-9 LPA',
          jobType: 'Full-time',
          description: 'Handle agri procurement, vendor management, supply chain optimization.',
          postedAt: '4h ago',
        },
      ];
      setJobs(demoJobs);
      setFilteredJobs(demoJobs);
    }
    setLoading(false);
  };

  const handleLogin = async (email, password) => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }
    setLoading(true);
    const demoUser = { id: 1, name: 'User', email };
    await AsyncStorage.setItem('user', JSON.stringify(demoUser));
    setUser(demoUser);
    setScreen('jobs');
    setLoading(false);
  };

  const handleApply = (job) => {
    Alert.alert('✅ Applied!', `You applied for ${job.title}`);
  };

  if (screen === 'login' && !user) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: COLORS.cream }]}>
        <ScrollView contentContainerStyle={styles.loginContainer}>
          <View style={styles.logoBox}>
            <Text style={styles.logo}>🌾</Text>
            <Text style={styles.logoText}>AgriTalentX</Text>
            <Text style={styles.tagline}>India's Agri Hiring Platform</Text>
          </View>

          <View style={styles.form}>
            <Text style={styles.formTitle}>Login / Register</Text>
            <TextInput
              style={styles.input}
              placeholder="Email"
              placeholderTextColor={COLORS.fog}
              keyboardType="email-address"
            />
            <TextInput
              style={styles.input}
              placeholder="Password"
              placeholderTextColor={COLORS.fog}
              secureTextEntry
            />
            <TouchableOpacity
              style={styles.loginBtn}
              onPress={() => handleLogin('user@example.com', 'password')}
            >
              <Text style={styles.loginBtnText}>Login / Register</Text>
            </TouchableOpacity>
            <Text style={styles.demoText}>Demo: Any email/password works</Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (screen === 'jobs') {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: COLORS.cream }]}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Jobs</Text>
        </View>

        <View style={styles.searchBox}>
          <TextInput
            style={styles.searchInput}
            placeholder="Role, company..."
            placeholderTextColor={COLORS.fog}
            value={searchText}
            onChangeText={setSearchText}
          />
          <Text style={styles.searchIcon}>🔍</Text>
        </View>

        {loading ? (
          <View style={styles.centerLoader}>
            <ActivityIndicator size="large" color={COLORS.leaf} />
          </View>
        ) : (
          <FlatList
            data={filteredJobs}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.jobCard}
                onPress={() => handleApply(item)}
              >
                <Text style={styles.jobTitle}>{item.title}</Text>
                <Text style={styles.jobCompany}>{item.company}</Text>
                <Text style={styles.jobMeta}>📍 {item.location} • 💰 {item.salary}</Text>
                <Text style={styles.jobDesc} numberOfLines={2}>{item.description}</Text>
                <View style={styles.jobFooter}>
                  <Text style={styles.postedTime}>{item.postedAt}</Text>
                </View>
              </TouchableOpacity>
            )}
            contentContainerStyle={{ paddingBottom: 80 }}
          />
        )}
      </SafeAreaView>
    );
  }
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.cream },
  centerLoader: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loginContainer: { paddingVertical: 40, paddingHorizontal: 24 },
  logoBox: { alignItems: 'center', marginBottom: 40 },
  logo: { fontSize: 64, marginBottom: 12 },
  logoText: { fontSize: 28, fontWeight: '800', color: COLORS.ink },
  tagline: { fontSize: 14, color: COLORS.fog, marginTop: 8 },
  form: { backgroundColor: COLORS.white, padding: 24, borderRadius: 16, marginBottom: 32 },
  formTitle: { fontSize: 18, fontWeight: '700', color: COLORS.ink, marginBottom: 20 },
  input: {
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 14,
    marginBottom: 14,
    fontSize: 14,
    color: COLORS.ink,
  },
  loginBtn: {
    backgroundColor: COLORS.leaf,
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  loginBtnText: { color: COLORS.white, fontWeight: '700', fontSize: 15 },
  demoText: { textAlign: 'center', fontSize: 12, color: COLORS.fog, marginTop: 12 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  headerTitle: { fontSize: 22, fontWeight: '800', color: COLORS.ink },
  searchBox: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, backgroundColor: COLORS.white },
  searchInput: { flex: 1, borderWidth: 1.5, borderColor: COLORS.border, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, fontSize: 14 },
  searchIcon: { fontSize: 18, marginLeft: 12 },
  jobCard: { marginHorizontal: 16, marginBottom: 12, backgroundColor: COLORS.white, borderRadius: 14, padding: 16, borderWidth: 1, borderColor: COLORS.border },
  jobTitle: { fontSize: 16, fontWeight: '700', color: COLORS.ink, marginBottom: 4 },
  jobCompany: { fontSize: 13, color: COLORS.fog, marginBottom: 10 },
  jobMeta: { fontSize: 12, color: COLORS.fog, marginBottom: 8 },
  jobDesc: { fontSize: 13, color: COLORS.fog, lineHeight: 18, marginBottom: 10 },
  jobFooter: { borderTopWidth: 1, borderTopColor: COLORS.border, paddingTop: 10 },
  postedTime: { fontSize: 11, color: COLORS.fog },
});
