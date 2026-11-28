import React, { createContext, useContext, useEffect, useState } from 'react';
import * as SecureStore from 'expo-secure-store';

type LocationType = {
  lat: number;
  lng: number;
} | null;

type ImeiContextType = {
  imei: string | null;
  setImei: (imei: string | null) => void;

  location: LocationType;
  setLocation: (loc: LocationType) => void;

  loading: boolean;
};

const ImeiContext = createContext<ImeiContextType>({
  imei: null,
  setImei: () => { },

  location: null,
  setLocation: () => { },

  loading: true,
});

export const ImeiProvider = ({ children }: { children: React.ReactNode }) => {
  const [imei, setImeiState] = useState<string | null>(null);
  const [location, setLocation] = useState<LocationType>(null);
  const [loading, setLoading] = useState(true);


  useEffect(() => {
    (async () => {
      const savedImei = await SecureStore.getItemAsync('imei');
      if (savedImei) {
        setImeiState(savedImei);
      }
      setLoading(false);
    })();
  }, []);


  const setImei = async (value: string | null) => {
    if (value) {
      await SecureStore.setItemAsync('imei', value);
      setImeiState(value);
    } else {
      await SecureStore.deleteItemAsync('imei');
      setImeiState(null);
    }
  };

  return (
    <ImeiContext.Provider
      value={{
        imei,
        setImei,
        location,
        setLocation,
        loading,
      }}
    >
      {children}
    </ImeiContext.Provider>
  );
};

export const useImei = () => {
  const ctx = useContext(ImeiContext);
  if (!ctx) throw new Error('useImei must be used inside ImeiProvider');
  return ctx;
};