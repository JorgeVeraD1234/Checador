import React, { useCallback, useState } from 'react'
import {
  View,
  Text,
  ScrollView,
  Pressable,
  RefreshControl,
  ActivityIndicator,
  Alert,
} from 'react-native'
import axios from 'axios'
import {
  useFocusEffect,
  useNavigation,
} from '@react-navigation/native'
import { useAuth } from '../AuthContext'
import { API_URL } from 'components/user/Home'


type Usuario = {
  id: number
  nombre: string
  apellido: string
  email: string
  numero_empleado: string
  rol: string
  activo: boolean
  area_id: number
  horario_id: number
  area?: {
    id: number
    nombre: string
    descripcion?: string
  } | null
  horario?: {
    id: number
    nombre: string
    hora_entrada: string
    hora_salida: string
    tolerancia_minutos: number
  } | null
}

type Asistencia = {
  id: number
  usuario_id: number
  fecha: string
  hora_entrada: string | null
  hora_salida: string | null
  confianza?: number | null
}


const obtenerFechaLocal = () => {
  const fecha = new Date()

  const año = fecha.getFullYear()
  const mes = String(fecha.getMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getDate()).padStart(2, '0')

  return `${año}-${mes}-${dia}`
}

export const AdminDashboard = () => {
  const navigation = useNavigation<any>()
  const { usuario, token, logout } = useAuth()

  const [usuarios, setUsuarios] = useState<Usuario[]>([])
  const [asistencias, setAsistencias] = useState<Asistencia[]>([])

  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const cargarDatos = useCallback(async () => {
    if (!token) return

    try {
      setLoading(true)

      const headers = {
        Authorization: `Bearer ${token}`,
      }

      const [
        usuariosResponse,
        asistenciasResponse,
      ] = await Promise.all([
        axios.get(`${API_URL}/users/`, {
          headers,
        }),
        axios.get(`${API_URL}/asistencias/`, {
          headers,
        }),
      ])

      setUsuarios(
        usuariosResponse.data?.usuarios || []
      )

      setAsistencias(
        asistenciasResponse.data?.asistencias || []
      )
    } catch (error: any) {
      console.log(
        'ERROR ADMIN DASHBOARD:',
        error?.response?.data || error?.message
      )

      Alert.alert(
        'Error',
        'No se pudieron cargar los datos del dashboard.'
      )
    } finally {
      setLoading(false)
    }
  }, [token])

  useFocusEffect(
    useCallback(() => {
      cargarDatos()
    }, [cargarDatos])
  )

  const actualizar = async () => {
    try {
      setRefreshing(true)
      await cargarDatos()
    } finally {
      setRefreshing(false)
    }
  }

  const cerrarSesion = async () => {
    await logout()
  }

  const fechaHoy = obtenerFechaLocal()

  const asistenciasHoy = asistencias.filter(
    asistencia => asistencia.fecha === fechaHoy
  )

  const presentes = asistenciasHoy.length

  const conSalida = asistenciasHoy.filter(
    asistencia => !!asistencia.hora_salida
  ).length

  const pendientes = asistenciasHoy.filter(
    asistencia => !asistencia.hora_salida
  ).length

  if (loading && usuarios.length === 0) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-100">
        <ActivityIndicator
          size="large"
          color="#1e40af"
        />

        <Text className="mt-4 text-slate-600">
          Cargando dashboard...
        </Text>
      </View>
    )
  }

  return (
    <View className="flex-1 bg-slate-100">
      <ScrollView
        contentContainerStyle={{
          padding: 20,
          paddingBottom: 100,
        }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={actualizar}
            colors={['#1e40af']}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* HEADER */}

        <View className="mb-6">
          <Text className="text-sm font-medium text-blue-700">
            PANEL DE ADMINISTRACIÓN
          </Text>

          <Text className="mt-1 text-3xl font-bold text-slate-900">
            Bienvenido
          </Text>

          <Text className="mt-1 text-base text-slate-500">
            {usuario?.nombre} {usuario?.apellido}
          </Text>
        </View>

        {/* RESUMEN */}

        <View className="mb-6">
          <Text className="mb-3 text-lg font-bold text-slate-900">
            Resumen de hoy
          </Text>

          <View className="flex-row">
            {/* USUARIOS */}

            <View className="mr-2 flex-1 rounded-2xl bg-white p-4">
              <Text className="text-xs font-bold uppercase text-slate-500">
                Usuarios
              </Text>

              <Text className="mt-2 text-3xl font-bold text-slate-900">
                {usuarios.length}
              </Text>
            </View>

            {/* PRESENTES */}

            <View className="ml-2 flex-1 rounded-2xl bg-white p-4">
              <Text className="text-xs font-bold uppercase text-slate-500">
                Presentes
              </Text>

              <Text className="mt-2 text-3xl font-bold text-emerald-600">
                {presentes}
              </Text>
            </View>
          </View>

          <View className="mt-3 flex-row">
            {/* EN JORNADA */}

            <View className="mr-2 flex-1 rounded-2xl bg-white p-4">
              <Text className="text-xs font-bold uppercase text-slate-500">
                En jornada
              </Text>

              <Text className="mt-2 text-3xl font-bold text-blue-700">
                {pendientes}
              </Text>
            </View>

            {/* SALIDAS */}

            <View className="ml-2 flex-1 rounded-2xl bg-white p-4">
              <Text className="text-xs font-bold uppercase text-slate-500">
                Salidas
              </Text>

              <Text className="mt-2 text-3xl font-bold text-slate-700">
                {conSalida}
              </Text>
            </View>
          </View>
        </View>

        {/* MENU ADMINISTRACIÓN */}

        <Text className="mb-3 text-lg font-bold text-slate-900">
          Administración
        </Text>

        <View className="space-y-3">

          {/* ÁREAS */}

          <Pressable
            onPress={() =>
              navigation.navigate('AdminAreas')
            }
            className="rounded-2xl bg-white p-5"
          >
            <Text className="text-lg font-bold text-slate-900">
              Áreas
            </Text>

            <Text className="mt-1 text-sm text-slate-500">
              Registrar, consultar y administrar áreas
            </Text>

            <Text className="mt-3 font-bold text-blue-700">
              Administrar áreas →
            </Text>
          </Pressable>

         {/* HORARIOS */}

          <Pressable
            onPress={() =>
              navigation.navigate('AdminSchedules')
            }
            className="rounded-2xl bg-white p-5"
          >
            <Text className="text-lg font-bold text-slate-900">
              Horarios
            </Text>

            <Text className="mt-1 text-sm text-slate-500">
              Administrar horarios de los empleados
            </Text>

            <Text className="mt-3 font-bold text-blue-700">
              Administrar horarios →
            </Text>
          </Pressable>

          {/* USUARIOS */}

          <Pressable
            onPress={() =>
              navigation.navigate('AdminUsers')
            }
            className="rounded-2xl bg-white p-5"
          >
            <Text className="text-lg font-bold text-slate-900">
              Usuarios
            </Text>

            <Text className="mt-1 text-sm text-slate-500">
              Registrar, consultar y administrar empleados
            </Text>

            <Text className="mt-3 font-bold text-blue-700">
              Ver usuarios →
            </Text>
          </Pressable>

          {/* ASISTENCIAS */}

          <Pressable
            onPress={() =>
              navigation.navigate('AdminAttendance')
            }
            className="rounded-2xl bg-white p-5"
          >
            <Text className="text-lg font-bold text-slate-900">
              Asistencias
            </Text>

            <Text className="mt-1 text-sm text-slate-500">
              Consultar las asistencias registradas
            </Text>

            <Text className="mt-3 font-bold text-blue-700">
              Ver asistencias →
            </Text>
          </Pressable>

          {/* VACACIONES */}

          <Pressable
            onPress={() =>
              navigation.navigate('AdminVacations')
            }
            className="rounded-2xl bg-white p-5"
          >
            <Text className="text-lg font-bold text-slate-900">
              Vacaciones y permisos
            </Text>

            <Text className="mt-1 text-sm text-slate-500">
              Consultar y administrar permisos
            </Text>

            <Text className="mt-3 font-bold text-blue-700">
              Ver permisos →
            </Text>
          </Pressable>

        </View>

        {/* ASISTENCIAS DE HOY */}

        <View className="mt-6 rounded-2xl bg-white p-5">
          <View className="flex-row items-center justify-between">
            <Text className="text-lg font-bold text-slate-900">
              Asistencias de hoy
            </Text>

            <Text className="font-bold text-blue-700">
              {presentes}
            </Text>
          </View>

          {asistenciasHoy.length === 0 ? (
            <Text className="mt-4 text-sm text-slate-500">
              No hay asistencias registradas hoy.
            </Text>
          ) : (
            asistenciasHoy
              .slice(0, 5)
              .map(asistencia => {
                const empleado = usuarios.find(
                  user =>
                    user.id === asistencia.usuario_id
                )

                return (
                  <View
                    key={asistencia.id}
                    className="mt-4 flex-row items-center border-t border-slate-100 pt-4"
                  >
                    {/* AVATAR */}

                    <View className="h-10 w-10 items-center justify-center rounded-full bg-blue-100">
                      <Text className="font-bold text-blue-700">
                        {empleado?.nombre
                          ?.charAt(0)
                          ?.toUpperCase() || '?'}
                      </Text>
                    </View>

                    {/* INFORMACIÓN */}

                    <View className="ml-3 flex-1">
                      <Text className="font-bold text-slate-900">
                        {empleado
                          ? `${empleado.nombre} ${empleado.apellido}`
                          : `Usuario #${asistencia.usuario_id}`}
                      </Text>

                      <Text className="text-xs text-slate-500">
                        Entrada:{' '}
                        {asistencia.hora_entrada?.slice(
                          0,
                          5
                        ) || '--:--'}
                      </Text>
                    </View>

                    {/* ESTADO */}

                    <View
                      className={`rounded-full px-3 py-1 ${
                        asistencia.hora_salida
                          ? 'bg-slate-100'
                          : 'bg-emerald-100'
                      }`}
                    >
                      <Text
                        className={`text-xs font-bold ${
                          asistencia.hora_salida
                            ? 'text-slate-600'
                            : 'text-emerald-700'
                        }`}
                      >
                        {asistencia.hora_salida
                          ? 'Finalizada'
                          : 'En jornada'}
                      </Text>
                    </View>
                  </View>
                )
              })
          )}

          {/* VER TODAS */}

          {asistenciasHoy.length > 5 && (
            <Pressable
              onPress={() =>
                navigation.navigate('Asistencias')
              }
              className="mt-5 items-center rounded-xl bg-blue-50 py-3"
            >
              <Text className="font-bold text-blue-700">
                Ver todas las asistencias
              </Text>
            </Pressable>
          )}
        </View>

        {/* LOGOUT */}

        <Pressable
          onPress={cerrarSesion}
          className="mt-8 h-14 items-center justify-center rounded-2xl"
        >
          <Text className="font-bold text-red-600">
            Cerrar sesión
          </Text>
        </Pressable>
      </ScrollView>
    </View>
  )
}

