import React, { useState } from 'react'
import {
  View,
  Text,
  ScrollView,
  Pressable,
  TextInput,
  Alert,
} from 'react-native'
import axios from 'axios'
import { useNavigation } from '@react-navigation/native'
import { useAuth } from '../AuthContext'
import { API_URL } from './Home'

export const Dashboard = () => {
  const navigation = useNavigation<any>()
  const { usuario, token, login, logout } = useAuth()

  const [editar, setEditar] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const cerrarSesion = async () => {
    await logout()
  }

  const abrirEdicion = () => {
    setEmail(usuario?.email || '')
    setPassword('')
    setEditar(true)
  }

  const guardarCambios = async () => {
    if (!usuario || !token) return

    if (!email.trim()) {
      Alert.alert('Error', 'El correo electrónico es obligatorio')
      return
    }

    if (password && password.length < 6) {
      Alert.alert(
        'Error',
        'La contraseña debe tener al menos 6 caracteres'
      )
      return
    }

    try {
      setLoading(true)

      const datos: any = {
        email: email.trim(),
      }

      if (password.trim()) {
        datos.password = password
      }

      const respuesta = await axios.put(
        `${API_URL}/users/update/${usuario.id}`,
        datos,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      if (respuesta.data?.usuario) {
        await login(token, respuesta.data.usuario)

        setEditar(false)
        setPassword('')

        Alert.alert(
          'Éxito',
          'Tus datos fueron actualizados correctamente'
        )
      } else {
        Alert.alert(
          'Error',
          respuesta.data?.error || 'No se pudieron actualizar los datos'
        )
      }
    } catch (error: any) {
      console.log(
        'ERROR ACTUALIZANDO USUARIO:',
        error?.response?.data || error?.message
      )

      Alert.alert(
        'Error',
        error?.response?.data?.error ||
          'No se pudieron actualizar tus datos'
      )
    } finally {
      setLoading(false)
    }
  }

  if (!usuario) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-100">
        <Text className="text-slate-600">
          No hay información del usuario.
        </Text>
      </View>
    )
  }

  const nombreCompleto = `${usuario.nombre} ${usuario.apellido}`

  const areaNombre =
    usuario.area?.nombre || 'Sin área asignada'

  const areaDescripcion =
    usuario.area?.descripcion || 'Sin descripción disponible'

  const horarioNombre =
    usuario.horario?.nombre || 'Sin horario asignado'

  const horarioEntrada =
    usuario.horario?.hora_entrada?.slice(0, 5) || '--:--'

  const horarioSalida =
    usuario.horario?.hora_salida?.slice(0, 5) || '--:--'

  const tolerancia =
    usuario.horario?.tolerancia_minutos ?? 0

  return (
    <View className="flex-1 bg-slate-100">
      <ScrollView
        contentContainerStyle={{
          padding: 20,
          paddingBottom: 100,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* HEADER */}

        <View className="mb-6">
          <Text className="text-sm font-medium text-blue-700">
            MI PERFIL
          </Text>

          <Text className="mt-1 text-3xl font-bold text-slate-900">
            Bienvenido
          </Text>

          <Text className="mt-1 text-base text-slate-500">
            {nombreCompleto}
          </Text>
        </View>

        {/* DATOS PERSONALES */}

        <View className="mb-5 rounded-2xl bg-white p-5">
          <Text className="mb-4 text-lg font-bold text-slate-900">
            Mis datos
          </Text>

          {/* AVATAR + NOMBRE */}

          <View className="mb-5 flex-row items-center">
            <View className="h-16 w-16 items-center justify-center rounded-full bg-blue-100">
              <Text className="text-2xl font-bold text-blue-700">
                {usuario.nombre
                  ?.charAt(0)
                  ?.toUpperCase()}
              </Text>
            </View>

            <View className="ml-4 flex-1">
              <Text className="text-xl font-bold text-slate-900">
                {nombreCompleto}
              </Text>

              <Text className="mt-1 text-sm text-slate-500">
                Empleado #{usuario.numero_empleado}
              </Text>
            </View>
          </View>

          {/* INFORMACIÓN */}

          <View className="border-t border-slate-100 pt-4">
            <View className="mb-4">
              <Text className="text-xs font-bold uppercase text-slate-500">
                Correo electrónico
              </Text>

              <Text className="mt-1 text-base text-slate-900">
                {usuario.email}
              </Text>
            </View>

            <View className="mb-4">
              <Text className="text-xs font-bold uppercase text-slate-500">
                Número de empleado
              </Text>

              <Text className="mt-1 text-base font-semibold text-slate-900">
                {usuario.numero_empleado}
              </Text>
            </View>

            <View>
              <Text className="text-xs font-bold uppercase text-slate-500">
                Rol
              </Text>

              <View className="mt-2 self-start rounded-full bg-blue-100 px-3 py-1">
                <Text className="text-xs font-bold uppercase text-blue-700">
                  {usuario.rol || 'Usuario'}
                </Text>
              </View>
            </View>
          </View>

          {/* EDITAR DATOS */}

          {!editar ? (
            <Pressable
              onPress={abrirEdicion}
              className="mt-5 rounded-xl bg-blue-800 p-4"
            >
              <Text className="text-center font-bold text-white">
                Editar correo y contraseña
              </Text>
            </Pressable>
          ) : (
            <View className="mt-5 border-t border-slate-100 pt-5">
              <Text className="mb-4 text-lg font-bold text-slate-900">
                Editar mis datos
              </Text>

              {/* EMAIL */}

              <Text className="mb-2 text-xs font-bold uppercase text-slate-500">
                Nuevo correo electrónico
              </Text>

              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="Correo electrónico"
                autoCapitalize="none"
                keyboardType="email-address"
                className="mb-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900"
              />

              {/* PASSWORD */}

              <Text className="mb-2 text-xs font-bold uppercase text-slate-500">
                Nueva contraseña
              </Text>

              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="Dejar vacío para no cambiar"
                secureTextEntry
                className="mb-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900"
              />

              <Pressable
                onPress={guardarCambios}
                disabled={loading}
                className={`mb-2 rounded-xl p-4 ${
                  loading
                    ? 'bg-slate-400'
                    : 'bg-blue-800'
                }`}
              >
                <Text className="text-center font-bold text-white">
                  {loading
                    ? 'Guardando...'
                    : 'Guardar cambios'}
                </Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  setEditar(false)
                  setPassword('')
                }}
                disabled={loading}
                className="rounded-xl border border-slate-200 bg-white p-4"
              >
                <Text className="text-center font-bold text-slate-600">
                  Cancelar
                </Text>
              </Pressable>
            </View>
          )}
        </View>

        {/* ÁREA */}

        <View className="mb-5 rounded-2xl bg-white p-5">
          <Text className="mb-4 text-lg font-bold text-slate-900">
            Mi área
          </Text>

          <View className="rounded-xl bg-blue-50 p-4">
            <Text className="text-xs font-bold uppercase text-blue-600">
              Área asignada
            </Text>

            <Text className="mt-2 text-xl font-bold text-slate-900">
              {areaNombre}
            </Text>

            <Text className="mt-2 text-sm leading-5 text-slate-500">
              {areaDescripcion}
            </Text>
          </View>
        </View>

        {/* HORARIO */}

        <View className="mb-5 rounded-2xl bg-white p-5">
          <Text className="mb-4 text-lg font-bold text-slate-900">
            Mi horario
          </Text>

          <View className="mb-4">
            <Text className="text-xs font-bold uppercase text-slate-500">
              Horario
            </Text>

            <Text className="mt-1 text-xl font-bold text-slate-900">
              {horarioNombre}
            </Text>
          </View>

          <View className="flex-row">
            <View className="mr-2 flex-1 rounded-xl bg-emerald-50 p-4">
              <Text className="text-xs font-bold uppercase text-emerald-700">
                Entrada
              </Text>

              <Text className="mt-2 text-2xl font-bold text-slate-900">
                {horarioEntrada}
              </Text>
            </View>

            <View className="ml-2 flex-1 rounded-xl bg-red-50 p-4">
              <Text className="text-xs font-bold uppercase text-red-700">
                Salida
              </Text>

              <Text className="mt-2 text-2xl font-bold text-slate-900">
                {horarioSalida}
              </Text>
            </View>
          </View>

          <View className="mt-3 rounded-xl bg-slate-50 p-4">
            <Text className="text-xs font-bold uppercase text-slate-500">
              Tolerancia de entrada
            </Text>

            <Text className="mt-1 text-base font-semibold text-slate-900">
              {tolerancia} minutos
            </Text>
          </View>
        </View>

        {/* ACCIONES */}

        <Text className="mb-3 text-lg font-bold text-slate-900">
          Mis opciones
        </Text>

        {/* VACACIONES */}

        <Pressable
          onPress={() =>
            navigation.navigate('UserVacations')
          }
          className="mb-3 rounded-2xl bg-white p-5"
        >
          <Text className="text-lg font-bold text-slate-900">
            Solicitar vacaciones o permiso
          </Text>

          <Text className="mt-1 text-sm text-slate-500">
            Solicita un permiso o registra tus vacaciones.
          </Text>

          <Text className="mt-3 font-bold text-blue-700">
            Solicitar permiso →
          </Text>
        </Pressable>

        {/* ASISTENCIAS */}

        <Pressable
          onPress={() =>
            navigation.navigate('UserAttendance')
          }
          className="mb-3 rounded-2xl bg-white p-5"
        >
          <Text className="text-lg font-bold text-slate-900">
            Mis asistencias
          </Text>

          <Text className="mt-1 text-sm text-slate-500">
            Consulta tus entradas y salidas y revisa tu historial de
            asistencia.
          </Text>

          <Text className="mt-3 font-bold text-blue-700">
            Ver mis asistencias →
          </Text>
        </Pressable>

        {/* INFORMACIÓN RÁPIDA */}

        <View className="mb-5 rounded-2xl bg-blue-800 p-5">
          <Text className="text-xs font-bold uppercase tracking-wider text-blue-200">
            Información laboral
          </Text>

          <Text className="mt-2 text-xl font-bold text-white">
            {areaNombre}
          </Text>

          <Text className="mt-1 text-sm text-blue-100">
            {horarioNombre}
          </Text>

          <Text className="mt-3 text-sm text-blue-100">
            Jornada: {horarioEntrada} - {horarioSalida}
          </Text>
        </View>

        {/* LOGOUT */}

        <Pressable
          onPress={cerrarSesion}
          className="mt-3 h-14 items-center justify-center rounded-2xl"
        >
          <Text className="font-bold text-red-600">
            Cerrar sesión
          </Text>
        </Pressable>
      </ScrollView>
    </View>
  )
}
