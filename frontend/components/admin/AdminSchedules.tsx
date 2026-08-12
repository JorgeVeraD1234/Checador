import React, { useCallback, useState } from 'react'
import {
  View,
  Text,
  ScrollView,
  Pressable,
  TextInput,
  ActivityIndicator,
  RefreshControl,
  Alert,
  Modal,
} from 'react-native'
import axios from 'axios'
import {
  useFocusEffect,
  useNavigation,
} from '@react-navigation/native'
import { useAuth } from '../AuthContext'
import { API_URL } from 'components/user/Home'

type Horario = {
  id: number
  nombre: string
  hora_entrada: string
  hora_salida: string
  tolerancia_minutos: number
}

export const AdminSchedules = () => {
  const { token } = useAuth()

  // BOTÓN REGRESAR
  const navigation = useNavigation<any>()

  const [horarios, setHorarios] = useState<Horario[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const [modalVisible, setModalVisible] = useState(false)
  const [editando, setEditando] = useState<Horario | null>(null)
  const [guardando, setGuardando] = useState(false)

  const [nombre, setNombre] = useState('')
  const [horaEntrada, setHoraEntrada] = useState('')
  const [horaSalida, setHoraSalida] = useState('')
  const [tolerancia, setTolerancia] = useState('')


  const cargarHorarios = async () => {
    if (!token) return

    try {
      setLoading(true)

      const response = await axios.get(
        `${API_URL}/horarios/`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      setHorarios(
        response.data?.horarios || []
      )
    } catch (error: any) {
      console.log(
        'ERROR HORARIOS:',
        error?.response?.data || error?.message
      )

      setHorarios([])

      Alert.alert(
        'Error',
        'No se pudieron cargar los horarios'
      )
    } finally {
      setLoading(false)
    }
  }

  useFocusEffect(
    useCallback(() => {
      cargarHorarios()
    }, [token])
  )

  const actualizar = async () => {
    setRefreshing(true)

    try {
      await cargarHorarios()
    } finally {
      setRefreshing(false)
    }
  }

  const limpiarFormulario = () => {
    setNombre('')
    setHoraEntrada('')
    setHoraSalida('')
    setTolerancia('')
    setEditando(null)
  }

  const abrirCrear = () => {
    limpiarFormulario()
    setModalVisible(true)
  }

  const abrirEditar = async (horario: Horario) => {
  if (!token) return

  try {
    const response = await axios.get(
      `${API_URL}/horarios/get/${horario.id}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    )

    const horarioActualizado: Horario =
      response.data?.horario

    if (!horarioActualizado) {
      Alert.alert(
        'Error',
        'No se encontró el horario.'
      )
      return
    }

    setEditando(horarioActualizado)

    setNombre(horarioActualizado.nombre)

    setHoraEntrada(
      horarioActualizado.hora_entrada?.slice(0, 5) || ''
    )

    setHoraSalida(
      horarioActualizado.hora_salida?.slice(0, 5) || ''
    )

    setTolerancia(
      String(
        horarioActualizado.tolerancia_minutos ?? ''
      )
    )

    setModalVisible(true)

  } catch (error: any) {

    console.log(
      'ERROR OBTENIENDO HORARIO:',
      error?.response?.data || error?.message
    )

    Alert.alert(
      'Error',
      error?.response?.data?.error ||
      'No se pudo obtener el horario.'
    )
  }
}

  const cerrarModal = () => {
    if (guardando) return

    setModalVisible(false)
    limpiarFormulario()
  }

  const validarHora = (hora: string) => {
    const regex = /^([01]\d|2[0-3]):([0-5]\d)$/
    return regex.test(hora)
  }

  const guardarHorario = async () => {
    if (!token) return

    const nombreLimpio = nombre.trim()
    const entradaLimpia = horaEntrada.trim()
    const salidaLimpia = horaSalida.trim()
    const toleranciaNumero = Number(tolerancia)

    if (!nombreLimpio) {
      Alert.alert(
        'Falta información',
        'Ingresa el nombre del horario.'
      )
      return
    }

    if (!validarHora(entradaLimpia)) {
      Alert.alert(
        'Hora inválida',
        'La hora de entrada debe tener el formato HH:MM.'
      )
      return
    }

    if (!validarHora(salidaLimpia)) {
      Alert.alert(
        'Hora inválida',
        'La hora de salida debe tener el formato HH:MM.'
      )
      return
    }

    if (
      tolerancia.trim() === '' ||
      !Number.isInteger(toleranciaNumero) ||
      toleranciaNumero < 0
    ) {
      Alert.alert(
        'Tolerancia inválida',
        'La tolerancia debe ser un número entero mayor o igual a 0.'
      )
      return
    }

    try {
      setGuardando(true)

      const datos = {
        nombre: nombreLimpio,
        hora_entrada: entradaLimpia,
        hora_salida: salidaLimpia,
        tolerancia_minutos: toleranciaNumero,
      }

      if (editando) {
        await axios.put(
          `${API_URL}/horarios/update/${editando.id}`,
          datos,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        )

        Alert.alert(
          'Correcto',
          'Horario actualizado correctamente'
        )
      } else {
        await axios.post(
          `${API_URL}/horarios/create`,
          datos,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        )

        Alert.alert(
          'Correcto',
          'Horario creado correctamente'
        )
      }

      setModalVisible(false)
      limpiarFormulario()

      await cargarHorarios()
    } catch (error: any) {
      console.log(
        'ERROR GUARDANDO HORARIO:',
        error?.response?.data || error?.message
      )

      Alert.alert(
        'Error',
        error?.response?.data?.error ||
          'No se pudo guardar el horario'
      )
    } finally {
      setGuardando(false)
    }
  }


  const eliminarHorario = (horario: Horario) => {
    if (!token) return

    Alert.alert(
      'Eliminar horario',
      `¿Estás seguro de que quieres eliminar el horario "${horario.nombre}"?`,
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Eliminar',
          style: 'destructive',

          onPress: async () => {
            try {
              const response = await axios.delete(
                `${API_URL}/horarios/delete/${horario.id}`,
                {
                  headers: {
                    Authorization: `Bearer ${token}`,
                  },
                  timeout: 10000,
                }
              )

              console.log(
                'RESPUESTA ELIMINAR:',
                response.data
              )

              if (response.data?.error) {
                Alert.alert(
                  'No se pudo eliminar',
                  response.data.error
                )

                return
              }

              Alert.alert(
                'Horario eliminado',
                'El horario se eliminó correctamente.'
              )

              await cargarHorarios()

            } catch (error: any) {
              console.log(
                'ERROR ELIMINANDO HORARIO:',
                error?.response?.data ||
                  error?.message
              )

              Alert.alert(
                'No se pudo eliminar',
                error?.response?.data?.error ||
                  'No se pudo eliminar el horario.'
              )
            }
          },
        },
      ]
    )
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

        {/* BOTÓN REGRESAR AL DASHBOARD */}

        <Pressable
          onPress={() =>
            navigation.navigate('AdminDashboard')
          }
          className="mb-5 self-start rounded-xl bg-blue-800 px-5 py-3"
        >
          <Text className="font-bold text-white">
            ← Dashboard
          </Text>
        </Pressable>

        {/* HEADER */}

        <View className="mb-6 flex-row items-center justify-between">

          <View className="flex-1">

            <Text className="text-sm font-medium text-blue-700">
              ADMINISTRACIÓN
            </Text>

            <Text className="mt-1 text-3xl font-bold text-slate-900">
              Horarios
            </Text>

            <Text className="mt-1 text-sm text-slate-500">
              Administra los horarios del personal
            </Text>

          </View>

          <View className="ml-3 rounded-2xl bg-white px-4 py-3">

            <Text className="text-center text-2xl font-bold text-blue-800">
              {horarios.length}
            </Text>

            <Text className="text-center text-xs text-slate-500">
              horarios
            </Text>

          </View>

        </View>

        {/* BOTÓN CREAR */}

        <Pressable
          onPress={abrirCrear}
          className="mb-6 h-14 items-center justify-center rounded-2xl bg-blue-800"
        >
          <Text className="text-base font-bold text-white">
            + Crear horario
          </Text>
        </Pressable>

        {/* LOADING */}

        {loading ? (

          <View className="items-center py-12">

            <ActivityIndicator
              size="large"
              color="#1e40af"
            />

            <Text className="mt-4 text-sm text-slate-500">
              Cargando horarios...
            </Text>

          </View>

        ) : horarios.length === 0 ? (

          /* EMPTY */

          <View className="items-center rounded-2xl bg-white px-6 py-10">

            <Text className="text-lg font-bold text-slate-800">
              No hay horarios
            </Text>

            <Text className="mt-2 text-center text-sm text-slate-500">
              Todavía no existen horarios registrados.
            </Text>

            <Pressable
              onPress={abrirCrear}
              className="mt-5 rounded-xl bg-blue-100 px-5 py-3"
            >
              <Text className="font-bold text-blue-800">
                Crear primer horario
              </Text>
            </Pressable>

          </View>

        ) : (

          /* LISTA */

          <View>

            {horarios.map((horario) => (

              <View
                key={horario.id}
                className="mb-4 rounded-2xl bg-white p-5"
              >

                {/* CABECERA */}

                <View className="flex-row items-start justify-between">

                  <View className="flex-1">

                    <Text className="text-lg font-bold text-slate-900">
                      {horario.nombre}
                    </Text>

                    <Text className="mt-1 text-xs text-slate-400">
                      Horario #{horario.id}
                    </Text>

                  </View>

                  <View className="rounded-full bg-blue-100 px-3 py-2">

                    <Text className="text-xs font-bold text-blue-800">
                      {horario.tolerancia_minutos} min
                    </Text>

                  </View>

                </View>

                {/* HORAS */}

                <View className="mt-5 flex-row">

                  <View className="mr-2 flex-1 rounded-xl bg-slate-50 p-4">

                    <Text className="text-xs font-bold uppercase text-slate-400">
                      Entrada
                    </Text>

                    <Text className="mt-1 text-2xl font-bold text-slate-900">
                      {horario.hora_entrada?.slice(0, 5) || '--:--'}
                    </Text>

                  </View>

                  <View className="ml-2 flex-1 rounded-xl bg-slate-50 p-4">

                    <Text className="text-xs font-bold uppercase text-slate-400">
                      Salida
                    </Text>

                    <Text className="mt-1 text-2xl font-bold text-slate-900">
                      {horario.hora_salida?.slice(0, 5) || '--:--'}
                    </Text>

                  </View>

                </View>

                {/* TOLERANCIA */}

                <View className="mt-4 flex-row items-center justify-between">

                  <Text className="text-sm text-slate-500">
                    Tolerancia permitida
                  </Text>

                  <Text className="text-sm font-bold text-slate-800">
                    {horario.tolerancia_minutos} minutos
                  </Text>

                </View>

                {/* ACCIONES */}

                <View className="mt-5 flex-row">

                  <Pressable
                    onPress={() => abrirEditar(horario)}
                    className="mr-2 flex-1 items-center justify-center rounded-xl bg-blue-100 py-3"
                  >
                    <Text className="font-bold text-blue-800">
                      Editar
                    </Text>
                  </Pressable>

                  <Pressable
                    onPress={() => eliminarHorario(horario)}
                    className="ml-2 flex-1 items-center justify-center rounded-xl border border-red-200 bg-red-50 py-3"
                  >
                    <Text className="font-bold text-red-600">
                      Eliminar
                    </Text>
                  </Pressable>

                </View>

              </View>

            ))}

          </View>

        )}

      </ScrollView>

      {/* MODAL */}

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={cerrarModal}
      >

        <View className="flex-1 justify-end bg-black/40">

          <View className="rounded-t-3xl bg-white px-5 pb-8 pt-6">

            {/* MODAL HEADER */}

            <View className="mb-5 flex-row items-center justify-between">

              <View>

                <Text className="text-2xl font-bold text-slate-900">
                  {editando
                    ? 'Editar horario'
                    : 'Nuevo horario'}
                </Text>

                <Text className="mt-1 text-sm text-slate-500">
                  Configura el horario del personal
                </Text>

              </View>

              <Pressable
                onPress={cerrarModal}
                disabled={guardando}
                className="h-10 w-10 items-center justify-center rounded-full bg-slate-100"
              >
                <Text className="text-lg font-bold text-slate-600">
                  ×
                </Text>
              </Pressable>

            </View>

            {/* NOMBRE */}

            <Text className="mb-2 text-sm font-bold text-slate-700">
              Nombre del horario
            </Text>

            <TextInput
              value={nombre}
              onChangeText={setNombre}
              placeholder="Ej. Turno matutino"
              placeholderTextColor="#94a3b8"
              className="mb-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 text-slate-900"
            />

            {/* HORAS */}

            <View className="flex-row">

              <View className="mr-2 flex-1">

                <Text className="mb-2 text-sm font-bold text-slate-700">
                  Hora entrada
                </Text>

                <TextInput
                  value={horaEntrada}
                  onChangeText={setHoraEntrada}
                  placeholder="08:00"
                  placeholderTextColor="#94a3b8"
                  keyboardType="numbers-and-punctuation"
                  maxLength={5}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 text-slate-900"
                />

              </View>

              <View className="ml-2 flex-1">

                <Text className="mb-2 text-sm font-bold text-slate-700">
                  Hora salida
                </Text>

                <TextInput
                  value={horaSalida}
                  onChangeText={setHoraSalida}
                  placeholder="17:00"
                  placeholderTextColor="#94a3b8"
                  keyboardType="numbers-and-punctuation"
                  maxLength={5}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 text-slate-900"
                />

              </View>

            </View>

            {/* TOLERANCIA */}

            <Text className="mb-2 mt-4 text-sm font-bold text-slate-700">
              Tolerancia en minutos
            </Text>

            <TextInput
              value={tolerancia}
              onChangeText={setTolerancia}
              placeholder="10"
              placeholderTextColor="#94a3b8"
              keyboardType="numeric"
              className="mb-5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 text-slate-900"
            />

            {/* GUARDAR */}

            <Pressable
              onPress={guardarHorario}
              disabled={guardando}
              className={`h-14 items-center justify-center rounded-2xl ${
                guardando
                  ? 'bg-blue-300'
                  : 'bg-blue-800'
              }`}
            >

              {guardando ? (

                <ActivityIndicator
                  color="#ffffff"
                />

              ) : (

                <Text className="text-base font-bold text-white">
                  {editando
                    ? 'Guardar cambios'
                    : 'Crear horario'}
                </Text>

              )}

            </Pressable>

            <Pressable
              onPress={cerrarModal}
              disabled={guardando}
              className="mt-3 h-12 items-center justify-center"
            >

              <Text className="font-bold text-slate-500">
                Cancelar
              </Text>

            </Pressable>

          </View>

        </View>

      </Modal>

    </View>
  )
}