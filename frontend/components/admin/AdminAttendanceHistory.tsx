import React, {
  useCallback,
  useMemo,
  useState,
} from 'react'
import {
  View,
  Text,
  ScrollView,
  Pressable,
  ActivityIndicator,
  RefreshControl,
} from 'react-native'
import axios from 'axios'
import { useFocusEffect } from '@react-navigation/native'
import { useAuth } from '../AuthContext'
import { API_URL } from 'components/user/Home'


type Asistencia = {
  id: number
  usuario_id: number
  fecha: string
  hora_entrada: string | null
  hora_salida: string | null
  confianza?: number | null
}

type Usuario = {
  id: number
  nombre: string
  apellido: string
}

type Filtro = 'todas' | 'semana' | 'mes' | 'año'

export const AdminAttendanceHistory = () => {
  const { token } = useAuth()

  const [asistencias, setAsistencias] = useState<Asistencia[]>([])
  const [usuarios, setUsuarios] = useState<Usuario[]>([])
  const [filtro, setFiltro] = useState<Filtro>('todas')
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)


  const cargarHistorial = async () => {
    if (!token) return

    try {
      setLoading(true)

      const [
        respuestaAsistencias,
        respuestaUsuarios,
      ] = await Promise.all([
        axios.get(
          `${API_URL}/asistencias/`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        ),

        axios.get(
          `${API_URL}/users/`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        ),
      ])

      const datos =
        respuestaAsistencias.data?.asistencias || []

      const usuariosDatos =
        respuestaUsuarios.data?.usuarios || []

      setAsistencias(datos)
      setUsuarios(usuariosDatos)

    } catch (error: any) {
      console.log(
        'ERROR ADMIN ATTENDANCE HISTORY:',
        error?.response?.data || error?.message
      )

      setAsistencias([])
      setUsuarios([])
    } finally {
      setLoading(false)
    }
  }

  useFocusEffect(
    useCallback(() => {
      cargarHistorial()
    }, [token])
  )

  const actualizar = async () => {
    try {
      setRefreshing(true)
      await cargarHistorial()
    } finally {
      setRefreshing(false)
    }
  }

  const cambiarFiltro = (nuevoFiltro: Filtro) => {
    setFiltro(nuevoFiltro)
  }

  const obtenerNombreUsuario = (
    usuarioId: number
  ) => {
    const usuario = usuarios.find(
      (u) => u.id === usuarioId
    )

    if (!usuario) {
      return `Empleado #${usuarioId}`
    }

    return `${usuario.nombre} ${usuario.apellido}`
  }

  const asistenciasOrdenadas = useMemo(() => {
    return [...asistencias].sort((a, b) => {
      const fechaA =
        `${a.fecha} ${a.hora_entrada || ''}`

      const fechaB =
        `${b.fecha} ${b.hora_entrada || ''}`

      return fechaB.localeCompare(fechaA)
    })
  }, [asistencias])

  const asistenciasFiltradas = useMemo(() => {
    const ahora = new Date()

    return asistenciasOrdenadas.filter(
      (asistencia) => {
        const fecha = new Date(
          `${asistencia.fecha}T00:00:00`
        )

        if (filtro === 'todas') {
          return true
        }

        if (filtro === 'año') {
          return (
            fecha.getFullYear() ===
            ahora.getFullYear()
          )
        }

        if (filtro === 'mes') {
          return (
            fecha.getFullYear() ===
              ahora.getFullYear() &&
            fecha.getMonth() ===
              ahora.getMonth()
          )
        }

        if (filtro === 'semana') {
          const inicioSemana = new Date(ahora)

          const dia = inicioSemana.getDay()

          const diferencia =
            dia === 0 ? 6 : dia - 1

          inicioSemana.setDate(
            inicioSemana.getDate() -
              diferencia
          )

          inicioSemana.setHours(
            0,
            0,
            0,
            0
          )

          const finSemana =
            new Date(inicioSemana)

          finSemana.setDate(
            finSemana.getDate() + 7
          )

          return (
            fecha >= inicioSemana &&
            fecha < finSemana
          )
        }

        return true
      }
    )
  }, [asistenciasOrdenadas, filtro])

  const formatearFecha = (
    fecha: string
  ) => {
    const fechaLocal = new Date(
      `${fecha}T00:00:00`
    )

    return fechaLocal.toLocaleDateString(
      'es-MX',
      {
        weekday: 'short',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }
    )
  }

  const formatearHora = (
    hora: string | null
  ) => {
    if (!hora) return '--:--'

    const partes = hora.split(':')

    if (partes.length < 2) {
      return hora
    }

    const horas = Number(partes[0])
    const minutos = partes[1]

    const periodo =
      horas >= 12 ? 'PM' : 'AM'

    const hora12 =
      horas % 12 || 12

    return `${hora12}:${minutos} ${periodo}`
  }

  return (
    <View className="flex-1 bg-slate-100">

      <ScrollView
        contentContainerStyle={{
          padding: 20,
          paddingBottom: 100,
        }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={actualizar}
            colors={['#1e40af']}
          />
        }
      >

        {/* HEADER */}

        <View className="mb-6">

          <Text className="text-sm font-medium text-blue-700">
            ADMINISTRACIÓN
          </Text>

          <Text className="mt-1 text-3xl font-bold text-slate-900">
            Historial de asistencias
          </Text>

          <Text className="mt-1 text-sm text-slate-500">
            Consulta los registros de asistencia
            del personal.
          </Text>

        </View>

        {/* FILTROS */}

        <View className="mb-5">

          <Text className="mb-3 text-sm font-bold text-slate-700">
            Filtrar por
          </Text>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
          >

            <Pressable
              onPress={() =>
                cambiarFiltro('todas')
              }
              className={`mr-2 rounded-full px-5 py-3 ${
                filtro === 'todas'
                  ? 'bg-blue-800'
                  : 'bg-white'
              }`}
            >
              <Text
                className={`font-semibold ${
                  filtro === 'todas'
                    ? 'text-white'
                    : 'text-slate-600'
                }`}
              >
                Todas
              </Text>
            </Pressable>

            <Pressable
              onPress={() =>
                cambiarFiltro('semana')
              }
              className={`mr-2 rounded-full px-5 py-3 ${
                filtro === 'semana'
                  ? 'bg-blue-800'
                  : 'bg-white'
              }`}
            >
              <Text
                className={`font-semibold ${
                  filtro === 'semana'
                    ? 'text-white'
                    : 'text-slate-600'
                }`}
              >
                Semana
              </Text>
            </Pressable>

            <Pressable
              onPress={() =>
                cambiarFiltro('mes')
              }
              className={`mr-2 rounded-full px-5 py-3 ${
                filtro === 'mes'
                  ? 'bg-blue-800'
                  : 'bg-white'
              }`}
            >
              <Text
                className={`font-semibold ${
                  filtro === 'mes'
                    ? 'text-white'
                    : 'text-slate-600'
                }`}
              >
                Mes
              </Text>
            </Pressable>

            <Pressable
              onPress={() =>
                cambiarFiltro('año')
              }
              className={`rounded-full px-5 py-3 ${
                filtro === 'año'
                  ? 'bg-blue-800'
                  : 'bg-white'
              }`}
            >
              <Text
                className={`font-semibold ${
                  filtro === 'año'
                    ? 'text-white'
                    : 'text-slate-600'
                }`}
              >
                Año
              </Text>
            </Pressable>

          </ScrollView>

        </View>

        {/* CONTADOR */}

        <View className="mb-5 rounded-2xl bg-blue-800 p-5">

          <Text className="text-sm font-medium text-blue-200">
            Registros encontrados
          </Text>

          <Text className="mt-1 text-3xl font-bold text-white">
            {asistenciasFiltradas.length}
          </Text>

        </View>

        {/* LOADING */}

        {loading ? (

          <View className="items-center py-12">

            <ActivityIndicator
              size="large"
              color="#1e40af"
            />

            <Text className="mt-4 text-sm text-slate-500">
              Cargando historial...
            </Text>

          </View>

        ) : asistenciasFiltradas.length === 0 ? (

          <View className="items-center rounded-2xl bg-white px-6 py-10">

            <Text className="text-lg font-bold text-slate-800">
              Sin registros
            </Text>

            <Text className="mt-2 text-center text-sm text-slate-500">
              No existen asistencias para
              el período seleccionado.
            </Text>

          </View>

        ) : (

          <View>

            {asistenciasFiltradas.map(
              (asistencia) => {

                const finalizada =
                  !!asistencia.hora_salida

                return (

                  <View
                    key={asistencia.id}
                    className="mb-4 rounded-2xl bg-white p-5"
                  >

                    {/* EMPLEADO */}

                    <View className="flex-row items-center justify-between">

                      <View className="flex-1">

                        <Text className="text-lg font-bold text-slate-900">
                          {obtenerNombreUsuario(
                            asistencia.usuario_id
                          )}
                        </Text>

                        <Text className="mt-1 capitalize text-slate-500">
                          {formatearFecha(
                            asistencia.fecha
                          )}
                        </Text>

                      </View>

                      <View
                        className={`rounded-full px-3 py-2 ${
                          finalizada
                            ? 'bg-slate-100'
                            : 'bg-emerald-100'
                        }`}
                      >

                        <Text
                          className={`text-xs font-bold ${
                            finalizada
                              ? 'text-slate-600'
                              : 'text-emerald-700'
                          }`}
                        >
                          {finalizada
                            ? 'Completa'
                            : 'En jornada'}
                        </Text>

                      </View>

                    </View>

                    {/* HORARIOS */}

                    <View className="mt-4 flex-row">

                      <View className="mr-2 flex-1 rounded-xl bg-slate-50 p-4">

                        <Text className="text-xs font-bold uppercase text-slate-400">
                          Entrada
                        </Text>

                        <Text className="mt-1 text-xl font-bold text-slate-900">
                          {formatearHora(
                            asistencia.hora_entrada
                          )}
                        </Text>

                      </View>

                      <View className="ml-2 flex-1 rounded-xl bg-slate-50 p-4">

                        <Text className="text-xs font-bold uppercase text-slate-400">
                          Salida
                        </Text>

                        <Text className="mt-1 text-xl font-bold text-slate-900">
                          {formatearHora(
                            asistencia.hora_salida
                          )}
                        </Text>

                      </View>

                    </View>

                    {/* CONFIANZA */}

                    {asistencia.confianza !== null &&
                      asistencia.confianza !== undefined && (

                        <View className="mt-4 flex-row items-center justify-between border-t border-slate-100 pt-3">

                          <Text className="text-xs text-slate-500">
                            Reconocimiento facial
                          </Text>

                          <Text className="text-xs font-bold text-blue-700">
                            {(
                              Number(
                                asistencia.confianza
                              ) * 100
                            ).toFixed(1)}
                            %
                          </Text>

                        </View>

                      )}

                  </View>

                )
              }
            )}

          </View>

        )}

        {/* ACTUALIZAR */}

        <Pressable
          onPress={actualizar}
          className="mt-2 h-14 items-center justify-center rounded-2xl bg-blue-100"
        >
          <Text className="font-bold text-blue-800">
            Actualizar historial
          </Text>
        </Pressable>

      </ScrollView>

    </View>
  )
}

