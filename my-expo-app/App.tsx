import { ScreenContent } from 'components/ScreenContent';
import { StatusBar } from 'expo-status-bar';

import './global.css';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { View, Text } from 'react-native';

export default function App() {
  return (
    <SafeAreaProvider>
      <ScreenContent title="Home" path="App.tsx"></ScreenContent>
      <View>
        <Text>HOLA</Text>
      </View>
    </SafeAreaProvider>
  );
}
