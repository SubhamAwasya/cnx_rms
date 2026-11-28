import { Redirect } from 'expo-router';
import { useImei } from '../src/context/ImeiContext';

export default function Index() {
  const { imei, loading } = useImei();

  
  if (loading) {
    return null;
  }

  if (imei) {
    return <Redirect href="/(tabs)" />;
  }


  return <Redirect href="/(Auth)/login" />;
}
