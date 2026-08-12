import { View, Text, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';



/* 
'http://127.0.0.1:5000'

'http://10.0.2.2:5000'
*/
export const API_URL = 'http://127.0.0.1:5000'
;

export const Home = () => {
  const navigation = useNavigation<any>();



  return (
    <View className="flex-1 items-center justify-center bg-white px-6">
      <Text className="mb-10 text-3xl font-bold">
        CHECADOR
      </Text>

      <TouchableOpacity
        className="mb-4 w-full rounded-xl bg-blue-600 p-4"
        onPress={() => navigation.navigate('Scan')}
      >
        <Text className="text-center text-lg font-bold text-white">
          Escanear rostro
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        className="w-full rounded-xl bg-gray-700 p-4"
        onPress={() => navigation.navigate('Login')}
      >
        <Text className="text-center text-lg font-bold text-white">
          Iniciar sesión
        </Text>
      </TouchableOpacity>
    </View>
  );
};