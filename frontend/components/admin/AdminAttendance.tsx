import React, { useCallback, useState } from 'react'
import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
} from 'react-native'
import axios from 'axios'
import {
  useFocusEffect,
  useNavigation,
} from '@react-navigation/native'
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

type Filtro = 'semana' | 'mes' | 'año' | 'todo'

export const AdminAttendance = () => {
  const { token } = useAuth()

  const navigation = useNavigation<any>()

  const [asistencias, setAsistencias] =
    useState<Asistencia[]>([])

  const [usuarios, setUsuarios] =
    useState<Usuario[]>([])

  const [loading, setLoading] =
    useState(true)

  const [refreshing, setRefreshing] =
    useState(false)

  const [filtro, setFiltro] =
    useState<Filtro>('semana')

  // ==========================================
  // NUEVO: FILTRO POR USUARIO
  // ==========================================

  const [usuarioSeleccionado, setUsuarioSeleccionado] =
    useState<number | null>(null)


  const cargarAsistencias = async () => {
    if (!token) return

    try {
      setLoading(true)

      const [
        respuestaAsistencias,
        respuestaUsuarios,
      ] = await Promise.all([
        axios.get(`${API_URL}/asistencias/`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }),

        axios.get(`${API_URL}/users/`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }),
      ])

      const datosAsistencias =
        respuestaAsistencias.data?.asistencias || []

      const datosUsuarios =
        respuestaUsuarios.data?.usuarios || []

      setAsistencias(datosAsistencias)
      setUsuarios(datosUsuarios)
    } catch (error: any) {
      console.log(
        'ERROR ADMIN ATTENDANCE:',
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
      cargarAsistencias()
    }, [token])
  )

  const actualizar = async () => {
    try {
      setRefreshing(true)
      await cargarAsistencias()
    } finally {
      setRefreshing(false)
    }
  }

  const obtenerNombreUsuario = (usuarioId: number) => {
    const usuario = usuarios.find(
      (u) => u.id === usuarioId
    )

    if (!usuario) {
      return `Empleado #${usuarioId}`
    }

    return `${usuario.nombre} ${usuario.apellido}`
  }

  const formatearHora = (hora: string | null) => {
    if (!hora) return '--:--'

    const partes = hora.split(':')

    if (partes.length < 2) {
      return hora
    }

    const horas = Number(partes[0])
    const minutos = partes[1]

    const periodo = horas >= 12 ? 'PM' : 'AM'
    const hora12 = horas % 12 || 12

    return `${hora12}:${minutos} ${periodo}`
  }

  const formatearFecha = (fecha: string) => {
    const partes = fecha.split('-')

    if (partes.length !== 3) {
      return fecha
    }

    return `${partes[2]}/${partes[1]}/${partes[0]}`
  }

  const obtenerEstado = (asistencia: Asistencia) => {
    if (asistencia.hora_salida) {
      return 'Finalizada'
    }

    return 'En jornada'
  }

  // ==========================================
  // FILTRO DE FECHAS
  // ==========================================

  const obtenerFechaAsistencia = (fecha: string) => {
    const partes = fecha.split('-')

    if (partes.length !== 3) {
      return null
    }

    const año = Number(partes[0])
    const mes = Number(partes[1])
    const dia = Number(partes[2])

    if (
      Number.isNaN(año) ||
      Number.isNaN(mes) ||
      Number.isNaN(dia)
    ) {
      return null
    }

    return new Date(año, mes - 1, dia)
  }

  const obtenerInicioSemana = (fecha: Date) => {
    const resultado = new Date(fecha)
    const dia = resultado.getDay()

    const diferencia = dia === 0 ? -6 : 1 - dia

    resultado.setDate(
      resultado.getDate() + diferencia
    )

    resultado.setHours(0, 0, 0, 0)

    return resultado
  }

  const obtenerFinSemana = (fecha: Date) => {
    const inicio = obtenerInicioSemana(fecha)

    const fin = new Date(inicio)

    fin.setDate(fin.getDate() + 6)

    fin.setHours(23, 59, 59, 999)

    return fin
  }

  const filtrarAsistencias = () => {
    const hoy = new Date()

    return asistencias.filter((asistencia) => {
      // ========================================
      // NUEVO: FILTRO POR USUARIO
      // ========================================

      if (
        usuarioSeleccionado !== null &&
        asistencia.usuario_id !== usuarioSeleccionado
      ) {
        return false
      }

      const fechaAsistencia =
        obtenerFechaAsistencia(asistencia.fecha)

      if (!fechaAsistencia) {
        return false
      }

      // ========================================
      // NUEVO: TODO
      // ========================================

      if (filtro === 'todo') {
        return true
      }

      if (filtro === 'semana') {
        const inicioSemana =
          obtenerInicioSemana(hoy)

        const finSemana =
          obtenerFinSemana(hoy)

        return (
          fechaAsistencia >= inicioSemana &&
          fechaAsistencia <= finSemana
        )
      }

      if (filtro === 'mes') {
        return (
          fechaAsistencia.getMonth() ===
            hoy.getMonth() &&
          fechaAsistencia.getFullYear() ===
            hoy.getFullYear()
        )
      }

      if (filtro === 'año') {
        return (
          fechaAsistencia.getFullYear() ===
          hoy.getFullYear()
        )
      }

      return true
    })
  }

  const asistenciasFiltradas =
    filtrarAsistencias()

  const asistenciasOrdenadas = [
    ...asistenciasFiltradas,
  ].sort((a, b) => {
    const fechaA =
      `${a.fecha} ${a.hora_entrada || ''}`

    const fechaB =
      `${b.fecha} ${b.hora_entrada || ''}`

    return fechaB.localeCompare(fechaA)
  })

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

        {/* BOTÓN REGRESAR */}

        <TouchableOpacity
          onPress={() =>
            navigation.navigate('AdminDashboard')
          }
          className="mb-5 self-start rounded-xl bg-blue-800 px-5 py-3"
        >
          <Text className="font-bold text-white">
            ← Dashboard
          </Text>
        </TouchableOpacity>

        {/* HEADER */}

        <View className="mb-6 flex-row items-center justify-between">
          <View className="flex-1">
            <Text className="text-3xl font-bold text-slate-900">
              Asistencias
            </Text>

            <Text className="mt-1 text-sm text-slate-500">
              Historial de asistencia del personal
            </Text>
          </View>

          <View className="ml-4 min-w-[75px] items-center rounded-2xl bg-white px-4 py-3">
            <Text className="text-2xl font-bold text-blue-800">
              {asistenciasOrdenadas.length}
            </Text>

            <Text className="text-xs text-slate-500">
              registros
            </Text>
          </View>
        </View>

        {/* INFORMACIÓN */}

        <View className="mb-6 rounded-2xl bg-blue-800 p-5">
          <Text className="text-lg font-bold text-white">
            Historial de asistencias
          </Text>

          <Text className="mt-1 text-sm leading-5 text-blue-100">
            Consulta las entradas y salidas registradas
            por los empleados.
          </Text>
        </View>

        {/* FILTROS */}

        <View className="mb-6 rounded-2xl bg-white p-4">

          <Text className="mb-3 text-sm font-bold text-slate-700">
            Filtrar por periodo
          </Text>

          <View className="flex-row">

            <TouchableOpacity
              onPress={() => setFiltro('semana')}
              className={`mr-2 flex-1 rounded-xl px-3 py-3 ${
                filtro === 'semana'
                  ? 'bg-blue-800'
                  : 'bg-slate-100'
              }`}
            >
              <Text
                className={`text-center text-xs font-bold ${
                  filtro === 'semana'
                    ? 'text-white'
                    : 'text-slate-600'
                }`}
              >
                Semana
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setFiltro('mes')}
              className={`mr-2 flex-1 rounded-xl px-3 py-3 ${
                filtro === 'mes'
                  ? 'bg-blue-800'
                  : 'bg-slate-100'
              }`}
            >
              <Text
                className={`text-center text-xs font-bold ${
                  filtro === 'mes'
                    ? 'text-white'
                    : 'text-slate-600'
                }`}
              >
                Mes
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setFiltro('año')}
              className={`mr-2 flex-1 rounded-xl px-3 py-3 ${
                filtro === 'año'
                  ? 'bg-blue-800'
                  : 'bg-slate-100'
              }`}
            >
              <Text
                className={`text-center text-xs font-bold ${
                  filtro === 'año'
                    ? 'text-white'
                    : 'text-slate-600'
                }`}
              >
                Año
              </Text>
            </TouchableOpacity>

            {/* NUEVO: TODO */}

            <TouchableOpacity
              onPress={() => setFiltro('todo')}
              className={`flex-1 rounded-xl px-3 py-3 ${
                filtro === 'todo'
                  ? 'bg-blue-800'
                  : 'bg-slate-100'
              }`}
            >
              <Text
                className={`text-center text-xs font-bold ${
                  filtro === 'todo'
                    ? 'text-white'
                    : 'text-slate-600'
                }`}
              >
                Todo
              </Text>
            </TouchableOpacity>

          </View>
        </View>

        {/* ==========================================
            NUEVO: FILTRO POR USUARIO
        ========================================== */}

        <View className="mb-6 rounded-2xl bg-white p-4">

          <View className="mb-3 flex-row items-center justify-between">

            <Text className="text-sm font-bold text-slate-700">
              Filtrar por usuario
            </Text>

            {usuarioSeleccionado !== null && (
              <TouchableOpacity
                onPress={() =>
                  setUsuarioSeleccionado(null)
                }
              >
                <Text className="text-xs font-bold text-red-600">
                  Limpiar
                </Text>
              </TouchableOpacity>
            )}

          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
          >

            {/* TODOS */}

            <TouchableOpacity
              onPress={() =>
                setUsuarioSeleccionado(null)
              }
              className={`mr-2 rounded-xl px-4 py-3 ${
                usuarioSeleccionado === null
                  ? 'bg-blue-800'
                  : 'bg-slate-100'
              }`}
            >
              <Text
                className={`text-xs font-bold ${
                  usuarioSeleccionado === null
                    ? 'text-white'
                    : 'text-slate-600'
                }`}
              >
                Todos
              </Text>
            </TouchableOpacity>

            {/* USUARIOS */}

            {usuarios.map((usuario) => {
              const seleccionado =
                usuarioSeleccionado === usuario.id

              return (
                <TouchableOpacity
                  key={usuario.id}
                  onPress={() =>
                    setUsuarioSeleccionado(
                      usuario.id
                    )
                  }
                  className={`mr-2 rounded-xl px-4 py-3 ${
                    seleccionado
                      ? 'bg-blue-800'
                      : 'bg-slate-100'
                  }`}
                >
                  <Text
                    className={`text-xs font-bold ${
                      seleccionado
                        ? 'text-white'
                        : 'text-slate-600'
                    }`}
                  >
                    {usuario.nombre}{' '}
                    {usuario.apellido}
                  </Text>
                </TouchableOpacity>
              )
            })}

          </ScrollView>
        </View>

        {/* LOADING */}

        {loading ? (
          <View className="items-center py-12">

            <ActivityIndicator
              size="large"
              color="#1e40af"
            />

            <Text className="mt-4 text-sm text-slate-500">
              Cargando asistencias...
            </Text>

          </View>
        ) : asistenciasOrdenadas.length === 0 ? (

          /* SIN REGISTROS */

          <View className="items-center rounded-2xl bg-white px-6 py-10">

            <Text className="text-lg font-bold text-slate-800">
              No hay asistencias
            </Text>

            <Text className="mt-2 text-center text-sm text-slate-500">
              No existen registros para los filtros
              seleccionados.
            </Text>

          </View>

        ) : (

          /* LISTA */

          <View>

            {asistenciasOrdenadas.map(
              (asistencia) => {

                const finalizada =
                  !!asistencia.hora_salida

                return (
                  <View
                    key={asistencia.id}
                    className="mb-4 rounded-2xl bg-white p-5"
                  >

                    {/* CABECERA */}

                    <View className="flex-row items-start justify-between">

                      <View className="flex-1">

                        <Text className="text-lg font-bold text-slate-900">
                          {obtenerNombreUsuario(
                            asistencia.usuario_id
                          )}
                        </Text>

                        <Text className="mt-1 text-sm text-slate-500">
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
                          {obtenerEstado(
                            asistencia
                          )}
                        </Text>

                      </View>

                    </View>

                    {/* SEPARADOR */}

                    <View className="my-4 h-px bg-slate-100" />

                    {/* HORARIOS */}

                    <View className="flex-row">

                      <View className="mr-2 flex-1 rounded-xl bg-slate-50 p-4">

                        <Text className="text-xs font-bold uppercase text-slate-400">
                          Entrada
                        </Text>

                        <Text className="mt-1 text-xl font-bold text-blue-800">
                          {formatearHora(
                            asistencia.hora_entrada
                          )}
                        </Text>

                      </View>

                      <View className="ml-2 flex-1 rounded-xl bg-slate-50 p-4">

                        <Text className="text-xs font-bold uppercase text-slate-400">
                          Salida
                        </Text>

                        <Text className="mt-1 text-xl font-bold text-blue-800">
                          {formatearHora(
                            asistencia.hora_salida
                          )}
                        </Text>

                      </View>

                    </View>

                    {/* CONFIANZA */}

                    {asistencia.confianza !== null &&
                      asistencia.confianza !==
                        undefined && (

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

      </ScrollView>
    </View>
  )
}
