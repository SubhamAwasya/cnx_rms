import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import api from '../../src/services/api';
import { useImei } from '../../src/context/ImeiContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AxiosError } from 'axios';

export default function LoginScreen() {
  const router = useRouter();
  const { setImei, imei: storedImei, loading: contextLoading } = useImei();

  const [imeiInput, setImeiInput] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [btnLoading, setBtnLoading] = useState(false);

  const [showFirstLogin, setShowFirstLogin] = useState(false);
  const [endUserId, setEndUserId] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [setPassLoading, setSetPassLoading] = useState(false);

  const [error, setError] = useState('');

  useEffect(() => {
    if (!contextLoading && storedImei) {
      router.replace('/(tabs)');
    }
  }, [storedImei, contextLoading]);

  /* ================= LOGIN ================= */
  const handleLogin = async () => {
    setError('');

    if (!imeiInput || !password) {
      setError('IMEI and password are required');
      return;
    }

    try {
      setBtnLoading(true);

      const res = await api.post('/end-user/login', {
        imei: imeiInput,
        password,
      });

      if (res.data?.success) {
        if (res.data?.firstLogin === true) {
          setEndUserId(res.data.endUserId);
          setShowFirstLogin(true);
          return;
        }

        const token = res.data?.token || res.data?.accessToken;
        if (token) await AsyncStorage.setItem('token', token);

        setImei(imeiInput);
        router.replace('/(tabs)');
      } else {
        setError(res.data?.message || 'Invalid credentials');
      }
    } catch (err) {
      const e = err as AxiosError<any>;
      setError(e.response?.data?.message || 'Server error');
    } finally {
      setBtnLoading(false);
    }
  };

  /* ================= SET PASSWORD ================= */
  const handleSetPassword = async () => {
    setError('');

    if (!newPassword || newPassword.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    try {
      setSetPassLoading(true);

      const res = await api.post('/end-user/set-password', {
        endUserId,
        newPassword,
      });

      if (!res.data?.success) {
        setError(res.data?.message || 'Failed to set password');
        return;
      }

      const loginRes = await api.post('/end-user/login', {
        imei: imeiInput,
        password: newPassword,
      });

      if (loginRes.data?.success) {
        const token = loginRes.data?.token || loginRes.data?.accessToken;
        if (token) await AsyncStorage.setItem('token', token);

        setImei(imeiInput);
        setShowFirstLogin(false);
        setNewPassword('');
        router.replace('/(tabs)');
      } else {
        setError('Password set but login failed');
      }
    } catch (err) {
      const e = err as AxiosError<any>;
      setError(e.response?.data?.message || 'Server error');
    } finally {
      setSetPassLoading(false);
    }
  };

  if (contextLoading || storedImei) return null;

  /* ================= UI ================= */
  return (
    <View style={styles.root}>
      {/* Gradient Curve */}
      <View style={styles.topCurve} />

      {/* Brand */}
      <View style={styles.header}>
        <Text style={styles.brand}>CNX-Hybrid Inverter</Text>
        <Text style={styles.brandSub}>Monitoring System</Text>
      </View>

      <View style={styles.container}>
        <View style={styles.card}>
          {!showFirstLogin ? (
            <>
              <Text style={styles.title}>Login to your device</Text>
              <View style={styles.field}>
                <Text style={styles.label}>Device IMEI</Text>
                <TextInput
                  keyboardType="numeric"
                  value={imeiInput}
                  onChangeText={setImeiInput}
                  style={styles.input}
                />
              </View>
              <View style={styles.field}>
                <Text style={styles.label}>Password</Text>
                <View style={styles.passwordWrap}>
                  <TextInput
                    secureTextEntry={!showPassword}
                    value={password}
                    onChangeText={setPassword}
                    style={styles.input}
                  />
                  <TouchableOpacity
                    style={styles.eyeBtn}
                    onPress={() => setShowPassword(!showPassword)}
                  >
                    <MaterialIcons
                      name={showPassword ? 'visibility-off' : 'visibility'}
                      size={22}
                      color="#ff914d"
                    />
                  </TouchableOpacity>
                </View>
              </View>

              {error ? <Text style={styles.error}>{error}</Text> : null}

              <TouchableOpacity
                style={styles.primaryBtn}
                onPress={handleLogin}
                disabled={btnLoading}
              >
                {btnLoading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.btnText}>Login</Text>
                )}
              </TouchableOpacity>
            </>
          ) : (
            <>
              <Text style={styles.title}>Set New Password</Text>
              <Text style={styles.subtitle}>User ID: {endUserId}</Text>

              <View style={styles.field}>
                <Text style={styles.label}>New Password</Text>
                <TextInput
                  secureTextEntry
                  value={newPassword}
                  onChangeText={setNewPassword}
                  style={styles.input}
                />
              </View>

              {error ? <Text style={styles.error}>{error}</Text> : null}

              <TouchableOpacity
                style={styles.primaryBtn}
                onPress={handleSetPassword}
                disabled={setPassLoading}
              >
                {setPassLoading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.btnText}>Submit</Text>
                )}
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>
    </View>
  );
}

/* ================= STYLES ================= */
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#f4f3ff',
  },

  topCurve: {
    height: '30%',
    backgroundColor: '#ff914d',
    borderBottomLeftRadius: 260,
    borderBottomRightRadius: 260,
  },

  header: {
    position: 'absolute',
    top: 80,
    width: '100%',
    alignItems: 'center',
  },

  brand: {
    fontSize: 34,
    fontWeight: '900',
    color: '#ffffff',
    letterSpacing: 1.4,
  },

  brandSub: {
    fontSize: 13,
    color: '#ede9fe',
    marginTop: 6,
    letterSpacing: 0.8,
  },

  container: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    marginTop: -190,
  },

  card: {
    backgroundColor: '#ffffff',
    borderRadius: 32,
    padding: 32,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 30,
    shadowOffset: { width: 0, height: 18 },
    elevation: 20,
  },

  title: {
    fontSize: 26,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 6,
  },

  subtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 28,
  },

  field: {
    marginBottom: 18,
  },

  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6b7280',
    marginBottom: 6,
    marginLeft: 6,
  },

  input: {
    height: 54,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 16,
    paddingHorizontal: 18,
    fontSize: 15,
    backgroundColor: '#ffffff',
  },

  passwordWrap: {
    position: 'relative',
    justifyContent: 'center',
  },

  eyeBtn: {
    position: 'absolute',
    right: 16,
  },

  primaryBtn: {
    backgroundColor: '#ff914d',
    height: 56,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
    shadowColor: '#ff914d',
    shadowOpacity: 0.4,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 10 },
    elevation: 10,
  },

  btnText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.8,
  },

  error: {
    color: '#ef4444',
    fontSize: 12,
    marginTop: 4,
    marginLeft: 6,
  },
});
