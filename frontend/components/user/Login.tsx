import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  Alert
} from 'react-native'
import axios from 'axios'
import { useState } from 'react'
import { LoginStyles } from '../../styles/styles_login'
import { useAuth } from '../AuthContext'
import { API_URL } from './Home'

export const Login = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const { login } = useAuth()

  const iniciarSesion = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Ingresa tu email y contraseña')
      return
    }

    try {
      setLoading(true)

      const respuesta = await axios.post(
        `${API_URL}/users/login`,
        {
          email,
          password
        }
      )

      if (!respuesta.data?.token || !respuesta.data?.usuario) {
        Alert.alert(
          'Error',
          respuesta.data?.error || 'No se pudo iniciar sesión'
        )
        return
      }

      await login(
        respuesta.data.token,
        respuesta.data.usuario
      )

      Alert.alert(
        'Login exitoso',
        `Bienvenido ${respuesta.data.usuario.nombre}`
      )

    } catch (error: any) {
      console.log('ERROR LOGIN:', error)
      console.log('ERROR STATUS:', error?.response?.status)
      console.log('ERROR RESPUESTA:', error?.response?.data)

      Alert.alert(
        'Error',
        error?.response?.data?.error ||
        'No se pudo conectar con el servidor'
      )

    } finally {
      setLoading(false)
    }
  }

  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <Image
        source={require('../../assets/Logo.png')}
        style={{
          width: 180,
          height: 180,
          resizeMode: 'contain',
          marginTop: 40
        }}
      />

      <Text style={LoginStyles.title}>
        Login
      </Text>

      <View style={LoginStyles.inputContainer}>
        <TextInput
          style={LoginStyles.input}
          placeholder="Ingresa tu email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />
      </View>

      <View style={LoginStyles.inputContainer}>
        <TextInput
          style={LoginStyles.input}
          placeholder="Ingresa tu password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
      </View>

      <TouchableOpacity
        style={LoginStyles.loginButton}
        onPress={iniciarSesion}
        disabled={loading}
      >
        <Text style={LoginStyles.loginButtonText}>
          {loading ? 'Ingresando...' : 'Ingresar'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity style={LoginStyles.loginButton}>
        <Text style={LoginStyles.loginButtonText}>
          Crear usuario
        </Text>
      </TouchableOpacity>
    </View>
  )
}