import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { ArrowLeft, RefreshCw, Info, ChevronRight, Heart } from 'lucide-react-native';
import { getHospitalInventory } from '../services/api';

const BloodInventory = ({ navigation, route }) => {
  const { hospitalId, hospitalName } = route.params;
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInventory();
  }, []);

  const fetchInventory = async () => {
    setLoading(true);
    try {
      const res = await getHospitalInventory(hospitalId);
      setInventory(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Available': return '#22c55e';
      case 'Low': return '#f59e0b';
      case 'Not Available': return '#ef4444';
      default: return '#94a3b8';
    }
  };

  const getStatusBg = (status) => {
    switch (status) {
      case 'Available': return '#f0fdf4';
      case 'Low': return '#fffbeb';
      case 'Not Available': return '#fef2f2';
      default: return '#f8fafc';
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <ArrowLeft size={24} color="#0f172a" />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>{hospitalName}</Text>
        <TouchableOpacity>
           <Heart size={24} color="#0f172a" />
        </TouchableOpacity>
      </View>

      <View style={styles.subHeader}>
         <View style={styles.subHeaderLeft}>
            <View style={styles.dropIcon}>
                <Text style={{ color: '#fff', fontSize: 12 }}>🩸</Text>
            </View>
            <Text style={styles.subHeaderTitle}>Available Blood Inventory</Text>
         </View>
         <TouchableOpacity style={styles.refreshBtn} onPress={fetchInventory}>
            <Text style={styles.refreshText}>Last updated: 9:40 AM</Text>
            <RefreshCw size={14} color="#64748b" style={{ marginLeft: 5 }} />
         </TouchableOpacity>
      </View>

      <View style={styles.tableHeader}>
         <Text style={styles.tableLabel}>Blood Group</Text>
         <Text style={styles.tableLabel}>Status</Text>
      </View>

      {loading ? (
        <ActivityIndicator color="#dc2626" style={{ marginTop: 50 }} />
      ) : (
        <FlatList 
          data={inventory}
          keyExtractor={item => item.blood_type}
          renderItem={({ item }) => (
            <View style={styles.row}>
              <View style={styles.rowLeft}>
                <View style={[styles.bloodIcon, { backgroundColor: getStatusColor(item.status) }]}>
                    <Text style={styles.bloodTypeText}>{item.blood_type}</Text>
                </View>
              </View>
              
              <View style={styles.rowRight}>
                 <View style={[styles.statusBadge, { backgroundColor: getStatusBg(item.status), borderColor: getStatusColor(item.status) + '33' }]}>
                    <View style={[styles.statusDot, { backgroundColor: getStatusColor(item.status) }]} />
                    <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>{item.status}</Text>
                    <Info size={14} color={getStatusColor(item.status) + '88'} style={{ marginLeft: 5 }} />
                 </View>
              </View>
            </View>
          )}
        />
      )}

      <View style={styles.infoBox}>
         <Info size={18} color="#3b82f6" />
         <View style={{ flex: 1, marginLeft: 10 }}>
            <Text style={styles.infoTitle}>Inventory is updated in real-time.</Text>
            <Text style={styles.infoSub}>Please check before you visit.</Text>
         </View>
      </View>

      <TouchableOpacity style={styles.footerBtn} onPress={() => navigation.navigate('HospitalList', { governorate: 'Cairo' })}>
         <Text style={styles.footerBtnText}>Find Another Hospital</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    paddingHorizontal: 20, 
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9'
  },
  headerTitle: { fontSize: 16, fontWeight: '700', color: '#1e293b', flex: 1, textAlign: 'center', marginHorizontal: 10 },
  subHeader: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: 20,
    marginBottom: 10
  },
  subHeaderLeft: { flexDirection: 'row', alignItems: 'center' },
  dropIcon: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#dc2626', justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  subHeaderTitle: { fontSize: 16, fontWeight: '800', color: '#0f172a' },
  refreshBtn: { flexDirection: 'row', alignItems: 'center' },
  refreshText: { fontSize: 11, color: '#64748b' },
  tableHeader: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    paddingHorizontal: 20, 
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    marginTop: 10
  },
  tableLabel: { fontSize: 13, fontWeight: '600', color: '#94a3b8' },
  row: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f8fafc'
  },
  bloodIcon: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
  bloodTypeText: { color: '#fff', fontSize: 13, fontWeight: 'bold' },
  statusBadge: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    paddingHorizontal: 12, 
    paddingVertical: 6, 
    borderRadius: 20,
    borderWidth: 1
  },
  statusDot: { width: 8, height: 8, borderRadius: 4, marginRight: 8 },
  statusText: { fontSize: 13, fontWeight: '700' },
  infoBox: { 
    flexDirection: 'row', 
    backgroundColor: '#eff6ff', 
    padding: 15, 
    borderRadius: 12, 
    margin: 20,
    alignItems: 'center'
  },
  infoTitle: { fontSize: 13, fontWeight: '700', color: '#1e40af' },
  infoSub: { fontSize: 12, color: '#3b82f6' },
  footerBtn: { 
    backgroundColor: '#dc2626', 
    height: 55, 
    margin: 20, 
    borderRadius: 12, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  footerBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});

export default BloodInventory;
