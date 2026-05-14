import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, FlatList, ActivityIndicator, Linking } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { MapPin, Phone, Droplet, Search } from 'lucide-react-native';
import api from '../services/api';

const GOVERNORATES = ['Cairo', 'Giza', 'Alexandria', 'Dakahlia', 'Red Sea', 'Sharkia'];
const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const PatientSearchScreen = () => {
  const [governorate, setGovernorate] = useState('Cairo');
  const [bloodType, setBloodType] = useState('A+');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async () => {
    setLoading(true);
    setHasSearched(true);
    try {
      // Calling the Public API we just created in the backend
      const response = await api.get(`/public/search-blood?blood_type=${encodeURIComponent(bloodType)}&governorate=${encodeURIComponent(governorate)}`);
      setResults(response.data.data);
    } catch (error) {
      console.error('Search error:', error);
      alert('Network error. Please make sure the server is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleCall = (phone) => {
    if (phone) {
      Linking.openURL(`tel:${phone}`);
    } else {
      alert('Phone number not available for this hospital.');
    }
  };

  const renderHospitalCard = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.hospitalName}>{item.hospital_name}</Text>
        <View style={styles.badgeContainer}>
          <Text style={styles.badgeText}>{item.available_units} Units</Text>
        </View>
      </View>
      
      <View style={styles.infoRow}>
        <MapPin size={16} color="#64748b" />
        <Text style={styles.infoText}>{item.address || item.city || 'Address not provided'}</Text>
      </View>
      
      <View style={styles.infoRow}>
        <Phone size={16} color="#64748b" />
        <Text style={styles.infoText}>{item.phone || 'Phone not available'}</Text>
      </View>

      <TouchableOpacity 
        style={[styles.callButton, !item.phone && styles.callButtonDisabled]} 
        onPress={() => handleCall(item.phone)}
        disabled={!item.phone}
      >
        <Phone size={18} color="#fff" />
        <Text style={styles.callButtonText}>Call Hospital</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Droplet size={32} color="#dc2626" />
        <Text style={styles.title}>Find Blood</Text>
        <Text style={styles.subtitle}>Locate available blood bags instantly</Text>
      </View>

      <View style={styles.searchSection}>
        <View style={styles.pickerContainer}>
          <Text style={styles.label}>Governorate</Text>
          <View style={styles.pickerWrapper}>
            <Picker
              selectedValue={governorate}
              onValueChange={(itemValue) => setGovernorate(itemValue)}
              style={styles.picker}
            >
              {GOVERNORATES.map(gov => <Picker.Item key={gov} label={gov} value={gov} />)}
            </Picker>
          </View>
        </View>

        <View style={styles.pickerContainer}>
          <Text style={styles.label}>Blood Type</Text>
          <View style={styles.pickerWrapper}>
            <Picker
              selectedValue={bloodType}
              onValueChange={(itemValue) => setBloodType(itemValue)}
              style={styles.picker}
            >
              {BLOOD_TYPES.map(type => <Picker.Item key={type} label={type} value={type} />)}
            </Picker>
          </View>
        </View>

        <TouchableOpacity style={styles.searchButton} onPress={handleSearch}>
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Search size={20} color="#fff" />
              <Text style={styles.searchButtonText}>Search Available Blood</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      <View style={styles.resultsContainer}>
        {hasSearched && (
          <Text style={styles.resultsHeader}>
            {results.length} Hospitals Found
          </Text>
        )}
        
        <FlatList
          data={results}
          keyExtractor={(item) => item.hospital_id}
          renderItem={renderHospitalCard}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            hasSearched && !loading ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyStateEmoji}>😔</Text>
                <Text style={styles.emptyStateText}>No available blood bags found in this area.</Text>
                <Text style={styles.emptyStateSub}>Try searching in nearby governorates.</Text>
              </View>
            ) : null
          }
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    padding: 24,
    paddingTop: 40,
    backgroundColor: '#fff',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#0f172a',
    marginTop: 10,
  },
  subtitle: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 4,
  },
  searchSection: {
    padding: 20,
    backgroundColor: '#fff',
    margin: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
  },
  pickerContainer: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 8,
  },
  pickerWrapper: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 10,
    backgroundColor: '#f8fafc',
    overflow: 'hidden',
  },
  picker: {
    height: 50,
  },
  searchButton: {
    backgroundColor: '#dc2626',
    flexDirection: 'row',
    height: 54,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
    shadowColor: '#dc2626',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  searchButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    marginLeft: 8,
  },
  resultsContainer: {
    flex: 1,
    paddingHorizontal: 16,
  },
  resultsHeader: {
    fontSize: 16,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 12,
  },
  listContent: {
    paddingBottom: 40,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  hospitalName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0f172a',
    flex: 1,
  },
  badgeContainer: {
    backgroundColor: '#ecfdf5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#34d399',
  },
  badgeText: {
    color: '#059669',
    fontWeight: '700',
    fontSize: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  infoText: {
    fontSize: 14,
    color: '#475569',
    marginLeft: 8,
    flex: 1,
  },
  callButton: {
    backgroundColor: '#0ea5e9',
    flexDirection: 'row',
    height: 48,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 12,
  },
  callButtonDisabled: {
    backgroundColor: '#cbd5e1',
  },
  callButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
    marginLeft: 8,
  },
  emptyState: {
    alignItems: 'center',
    marginTop: 40,
  },
  emptyStateEmoji: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyStateText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#334155',
    textAlign: 'center',
  },
  emptyStateSub: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 8,
    textAlign: 'center',
  }
});

export default PatientSearchScreen;
