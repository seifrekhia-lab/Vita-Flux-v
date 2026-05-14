import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, SafeAreaView, KeyboardAvoidingView, Platform, ScrollView, Image } from 'react-native';
import axios from 'axios';

const API_BASE_URL = 'http://192.168.1.100:5000'; // Replace with your computer's local IP

const AuthScreen = ({ navigation }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    phone: '',
    password: '',
    blood_type: ''
  });
  const [loading, setLoading] = useState(false);

  const handleAuth = async () => {
    setLoading(true);
    const endpoint = isLogin ? '/patient/login' : '/patient/register';
    try {
      const res = await axios.post(`${API_BASE_URL}${endpoint}`, formData);
      if (res.data.success) {
        // In a real app, save token to AsyncStorage
        navigation.navigate('GovernorateSelection');
      }
    } catch (err) {
      alert(err.response?.data?.error || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.header}>
             <View style={styles.logoCircle}>
                <Text style={styles.logoEmoji}>🩸</Text>
             </View>
             <Text style={styles.logoTitle}>Vita Flux</Text>
             <Text style={styles.logoSubtitle}>FLOW OF LIFE</Text>
          </View>

          <View style={styles.formCard}>
            <Text style={styles.formTitle}>{isLogin ? 'Welcome Back' : 'Join Vita Flux'}</Text>
            <Text style={styles.formSubtitle}>{isLogin ? 'Login to find blood quickly' : 'Create an account to save lives'}</Text>

            {!isLogin && (
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Full Name</Text>
                <TextInput 
                  style={styles.input} 
                  placeholder="John Doe" 
                  value={formData.full_name}
                  onChangeText={(val) => setFormData({...formData, full_name: val})}
                />
              </View>
            )}

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Email Address</Text>
              <TextInput 
                style={styles.input} 
                placeholder="name@email.com" 
                keyboardType="email-address"
                autoCapitalize="none"
                value={formData.email}
                onChangeText={(val) => setFormData({...formData, email: val})}
              />
            </View>

            {!isLogin && (
               <View style={styles.inputGroup}>
                <Text style={styles.label}>Phone Number</Text>
                <TextInput 
                  style={styles.input} 
                  placeholder="+20 123 456 7890" 
                  keyboardType="phone-pad"
                  value={formData.phone}
                  onChangeText={(val) => setFormData({...formData, phone: val})}
                />
              </View>
            )}

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Password</Text>
              <TextInput 
                style={styles.input} 
                placeholder="••••••••" 
                secureTextEntry
                value={formData.password}
                onChangeText={(val) => setFormData({...formData, password: val})}
              />
            </View>

            {!isLogin && (
               <View style={styles.inputGroup}>
                <Text style={styles.label}>Blood Type (Optional)</Text>
                <TextInput 
                  style={styles.input} 
                  placeholder="e.g. O+" 
                  autoCapitalize="characters"
                  value={formData.blood_type}
                  onChangeText={(val) => setFormData({...formData, blood_type: val})}
                />
              </View>
            )}

            <TouchableOpacity style={styles.mainBtn} onPress={handleAuth} disabled={loading}>
              <Text style={styles.mainBtnText}>{loading ? 'Processing...' : (isLogin ? 'Login' : 'Sign Up')}</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setIsLogin(!isLogin)} style={styles.switchBtn}>
              <Text style={styles.switchText}>
                {isLogin ? "Don't have an account? " : "Already have an account? "}
                <Text style={styles.switchLink}>{isLogin ? 'Sign Up' : 'Login'}</Text>
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  scrollContent: { padding: 30, paddingBottom: 50 },
  header: { alignItems: 'center', marginBottom: 40, marginTop: 20 },
  logoCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#fee2e2', justifyContent: 'center', alignItems: 'center', marginBottom: 15 },
  logoEmoji: { fontSize: 40 },
  logoTitle: { fontSize: 28, fontWeight: '900', color: '#dc2626', letterSpacing: 1 },
  logoSubtitle: { fontSize: 12, color: '#64748b', fontWeight: '700', letterSpacing: 3 },
  formCard: { flex: 1 },
  formTitle: { fontSize: 24, fontWeight: '800', color: '#1e293b', marginBottom: 5 },
  formSubtitle: { fontSize: 14, color: '#64748b', marginBottom: 30 },
  inputGroup: { marginBottom: 20 },
  label: { fontSize: 14, fontWeight: '600', color: '#475569', marginBottom: 8 },
  input: { 
    height: 55, 
    backgroundColor: '#f8fafc', 
    borderRadius: 12, 
    paddingHorizontal: 15, 
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0'
  },
  mainBtn: { 
    backgroundColor: '#dc2626', 
    height: 55, 
    borderRadius: 12, 
    justifyContent: 'center', 
    alignItems: 'center',
    marginTop: 10,
    shadowColor: '#dc2626',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4
  },
  mainBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  switchBtn: { marginTop: 25, alignItems: 'center' },
  switchText: { color: '#64748b', fontSize: 14 },
  switchLink: { color: '#dc2626', fontWeight: '800' }
});

export default AuthScreen;
