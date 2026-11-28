import React from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import Constants from 'expo-constants';

type Props = {
  visible: boolean;
  onClose: () => void;
};

export default function AboutModal({ visible, onClose }: Props) {
  const appName = Constants.expoConfig?.name || 'CNX-Hybrid Inverter';
  const version = Constants.expoConfig?.version || '1.0.0';
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.card}>
          {/* HEADER */}
          <View style={styles.header}>
            <MaterialIcons name="info" size={22} color="#2563eb" />
            <Text style={styles.title}>About App</Text>
          </View>

          {/* CONTENT */}
          <View style={styles.row}>
            <Text style={styles.label}>App Name</Text>
            <Text style={styles.value}>{appName}</Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.label}>Version</Text>
            <Text style={styles.value}>{version}</Text>
          </View>

          {/* CLOSE */}
          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Text style={styles.closeText}>CLOSE</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}
const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  card: {
    width: '85%',
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    elevation: 10,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },

  title: {
    fontSize: 18,
    fontWeight: '900',
    marginLeft: 8,
    color: '#0f172a',
  },

  row: {
    marginBottom: 10,
  },

  label: {
    fontSize: 11,
    color: '#64748b',
  },

  value: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0f172a',
  },

  divider: {
    height: 1,
    backgroundColor: '#e5e7eb',
    marginVertical: 14,
  },

  footer: {
    textAlign: 'center',
    fontSize: 11,
    color: '#64748b',
  },

  closeBtn: {
    marginTop: 16,
    backgroundColor: '#2563eb',
    paddingVertical: 10,
    borderRadius: 14,
    alignItems: 'center',
  },

  closeText: {
    color: '#fff',
    fontWeight: '900',
    letterSpacing: 0.5,
  },
});
