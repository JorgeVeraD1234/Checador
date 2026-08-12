import React, {
  useCallback,
  useState,
} from 'react'
import { API_URL } from './Home'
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
  Platform,
} from 'react-native'

import axios from 'axios'

import DateTimePicker from '@react-native-community/datetimepicker'

import {
  useFocusEffect,
  useNavigation,
} from '@react-navigation/native'

import { useAuth } from '../AuthContext'


// =====================================================
// TIPOS
// =====================================================

type Vacacion = {
  id: number
  usuario_id: number
  fecha_inicio: string
  fecha_fin: string
  motivo: string | null
  estado: string
}

type FormularioVacacion = {
  fecha_inicio: string
  fecha_fin: string
  motivo: string
}


// =====================================================
// API
// =====================================================



// =====================================================
// FECHAS
// =====================================================

const fechaAString = (fecha: Date) => {
  const año = fecha.getFullYear()

  const mes = String(
    fecha.getMonth() + 1
  ).padStart(2, '0')

  const dia = String(
    fecha.getDate()
  ).padStart(2, '0')

  return `${año}-${mes}-${dia}`
}


const stringAFecha = (valor: string) => {
  if (!valor) {
    return new Date()
  }

  const partes = valor.split('-')

  if (partes.length !== 3) {
    return new Date()
  }

  const año = Number(partes[0])
  const mes = Number(partes[1]) - 1
  const dia = Number(partes[2])

  return new Date(
    año,
    mes,
    dia
  )
}


const fechaBonita = (valor: string) => {
  if (!valor) {
    return 'Seleccionar fecha'
  }

  const fecha = stringAFecha(valor)

  return fecha.toLocaleDateString(
    'es-MX',
    {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }
  )
}


// =====================================================
// COMPONENTE
// =====================================================

export const UserVacations = () => {

  const navigation =
    useNavigation<any>()

  const {
    usuario,
    token,
  } = useAuth()


  // ===================================================
  // DATOS
  // ===================================================

  const [vacaciones, setVacaciones] =
    useState<Vacacion[]>([])


  // ===================================================
  // ESTADOS
  // ===================================================

  const [loading, setLoading] =
    useState(true)

  const [refreshing, setRefreshing] =
    useState(false)

  const [guardando, setGuardando] =
    useState(false)


  // ===================================================
  // MODAL
  // ===================================================

  const [modalVisible, setModalVisible] =
    useState(false)

  const [editando, setEditando] =
    useState<Vacacion | null>(null)


  // ===================================================
  // FECHAS
  // ===================================================

  const [mostrarFechaInicio, setMostrarFechaInicio] =
    useState(false)

  const [mostrarFechaFin, setMostrarFechaFin] =
    useState(false)


  // ===================================================
  // FORMULARIO
  // ===================================================

  const [formulario, setFormulario] =
    useState<FormularioVacacion>({
      fecha_inicio: '',
      fecha_fin: '',
      motivo: '',
    })


  // ===================================================
  // CARGAR MIS VACACIONES
  // ===================================================

  const cargarVacaciones =
    useCallback(async () => {

      if (!token || !usuario?.id) {
        setVacaciones([])
        setLoading(false)
        return
      }

      try {

        setLoading(true)

        const response =
          await axios.get(
            `${API_URL}/vacaciones/user`,
            {
              headers: {
                Authorization:
                  `Bearer ${token}`,
              },
            }
          )

        setVacaciones(
          response.data?.vacaciones || []
        )

      } catch (error: any) {

        console.log(
          'ERROR MIS VACACIONES:',
          error?.response?.data ||
            error?.message
        )

        setVacaciones([])

        Alert.alert(
          'Error',
          'No se pudieron cargar tus vacaciones.'
        )

      } finally {

        setLoading(false)

      }

    }, [token, usuario?.id])


  // ===================================================
  // CARGAR AL ENTRAR
  // ===================================================

  useFocusEffect(
    useCallback(() => {

      cargarVacaciones()

    }, [cargarVacaciones])
  )


  // ===================================================
  // REFRESH
  // ===================================================

  const actualizar = async () => {

    try {

      setRefreshing(true)

      await cargarVacaciones()

    } finally {

      setRefreshing(false)

    }

  }


  // ===================================================
  // ACTUALIZAR CAMPO
  // ===================================================

  const actualizarCampo = (
    campo: keyof FormularioVacacion,
    valor: string
  ) => {

    setFormulario(prev => ({
      ...prev,
      [campo]: valor,
    }))

  }


  // ===================================================
  // LIMPIAR FORMULARIO
  // ===================================================

  const limpiarFormulario = () => {

    setFormulario({
      fecha_inicio: '',
      fecha_fin: '',
      motivo: '',
    })

    setEditando(null)

    setMostrarFechaInicio(false)
    setMostrarFechaFin(false)

  }


  // ===================================================
  // CREAR
  // ===================================================

  const abrirCrear = () => {

    limpiarFormulario()

    setModalVisible(true)

  }


  // ===================================================
  // EDITAR
  // ===================================================

  const abrirEditar = (
    vacacion: Vacacion
  ) => {

    setEditando(vacacion)

    setFormulario({
      fecha_inicio:
        vacacion.fecha_inicio,

      fecha_fin:
        vacacion.fecha_fin,

      motivo:
        vacacion.motivo || '',
    })

    setModalVisible(true)

  }


  // ===================================================
  // CERRAR MODAL
  // ===================================================

  const cerrarModal = () => {

    if (guardando) return

    setModalVisible(false)

    limpiarFormulario()

  }


  // ===================================================
  // GUARDAR
  // ===================================================

  const guardarVacacion =
    async () => {

      if (!token || !usuario?.id) {
        return
      }

      const fechaInicio =
        formulario.fecha_inicio.trim()

      const fechaFin =
        formulario.fecha_fin.trim()

      const motivo =
        formulario.motivo.trim()


      // -------------------------------------------------
      // VALIDACIONES
      // -------------------------------------------------

      if (!fechaInicio) {

        Alert.alert(
          'Falta información',
          'Selecciona la fecha de inicio.'
        )

        return
      }


      if (!fechaFin) {

        Alert.alert(
          'Falta información',
          'Selecciona la fecha de fin.'
        )

        return
      }


      const inicio =
        stringAFecha(fechaInicio)

      const fin =
        stringAFecha(fechaFin)


      if (fin < inicio) {

        Alert.alert(
          'Fechas inválidas',
          'La fecha de fin no puede ser anterior a la fecha de inicio.'
        )

        return
      }


      try {

        setGuardando(true)


        // =============================================
        // EDITAR
        // =============================================

        if (editando) {

          const data = {
            fecha_inicio:
              fechaInicio,

            fecha_fin:
              fechaFin,

            motivo:
              motivo || 'Sin especificar',
          }


          const response =
            await axios.put(
              `${API_URL}/vacaciones/update/${editando.id}`,
              data,
              {
                headers: {
                  Authorization:
                    `Bearer ${token}`,

                  'Content-Type':
                    'application/json',
                },
              }
            )


          if (response.data?.error) {

            throw new Error(
              response.data.error
            )
          }




        }


        // =============================================
        // CREAR
        // =============================================

        else {

          const data = {

            // El controller /vacaciones/create
            // requiere usuario_id.

            usuario_id:
              usuario.id,

            fecha_inicio:
              fechaInicio,

            fecha_fin:
              fechaFin,

            motivo:
              motivo || 'Sin especificar',
          }


          const response =
            await axios.post(
              `${API_URL}/vacaciones/create`,
              data,
              {
                headers: {
                  Authorization:
                    `Bearer ${token}`,

                  'Content-Type':
                    'application/json',
                },
              }
            )


          if (response.data?.error) {

            throw new Error(
              response.data.error
            )
          }


          Alert.alert(
            'Solicitud registrada',
            'Tu solicitud de vacaciones fue registrada correctamente.'
          )

        }


        setModalVisible(false)

        limpiarFormulario()

        await cargarVacaciones()

      } catch (error: any) {

        console.log(
          'ERROR GUARDANDO VACACIONES:',
          error?.response?.data ||
            error?.message
        )


        Alert.alert(
          'Error',
          error?.response?.data?.error ||
            error?.message ||
            'No se pudieron guardar las vacaciones.'
        )

      } finally {

        setGuardando(false)

      }

    }


  // ===================================================
  // ELIMINAR
  // ===================================================

    const eliminarVacacion = (vacacion: Vacacion) => {

    if (!token) return

    Alert.alert(
        'Eliminar vacaciones',
        '¿Estás seguro de que quieres eliminar esta solicitud de vacaciones?',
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

                await axios.delete(
                `${API_URL}/vacaciones/delete/${vacacion.id}`,
                {
                    headers: {
                    Authorization: `Bearer ${token}`,
                    },
                }
                )

                await cargarVacaciones()

                Alert.alert(
                'Vacaciones eliminadas',
                'La solicitud se eliminó correctamente.'
                )

            } catch (error: any) {

                console.log(
                'ERROR ELIMINANDO VACACIONES:',
                error?.response?.data ||
                    error?.message
                )

                Alert.alert(
                'Error',
                error?.response?.data?.error ||
                    error?.message ||
                    'No se pudo eliminar la solicitud de vacaciones.'
                )
            }
            },
        },
        ]
    )
    }

  // ===================================================
  // COLOR ESTADO
  // ===================================================

  const obtenerColorEstado =
    (estado: string) => {

      switch (
        estado.toUpperCase()
      ) {

        case 'APROBADA':

          return {
            fondo: 'bg-emerald-100',
            texto: 'text-emerald-700',
          }


        case 'RECHAZADA':

          return {
            fondo: 'bg-red-100',
            texto: 'text-red-700',
          }


        case 'PENDIENTE':

        default:

          return {
            fondo: 'bg-amber-100',
            texto: 'text-amber-700',
          }

      }

    }


  // ===================================================
  // RENDER
  // ===================================================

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

        {/* ========================================= */}
        {/* HEADER */}
        {/* ========================================= */}

        <View className="mb-6 flex-row items-center">

          <Pressable
            onPress={() =>
              navigation.navigate(
                'Dashboard'
              )
            }
            className="mr-3 h-12 w-12 items-center justify-center rounded-full bg-blue-800"
          >

            <Text className="text-2xl font-bold text-white">
              ←
            </Text>

          </Pressable>


          <View className="flex-1">

            <Text className="text-sm font-medium text-blue-700">
              MI PERFIL
            </Text>

            <Text className="mt-1 text-3xl font-bold text-slate-900">
              Mis vacaciones
            </Text>

            <Text className="mt-1 text-sm text-slate-500">
              Consulta y administra tus solicitudes
            </Text>

          </View>


          <View className="ml-2 rounded-2xl bg-white px-4 py-3">

            <Text className="text-center text-2xl font-bold text-blue-800">
              {vacaciones.length}
            </Text>

            <Text className="text-center text-xs text-slate-500">
              solicitudes
            </Text>

          </View>

        </View>


        {/* ========================================= */}
        {/* NUEVA SOLICITUD */}
        {/* ========================================= */}

        <Pressable
          onPress={abrirCrear}
          className="mb-5 h-14 items-center justify-center rounded-2xl bg-blue-800"
        >

          <Text className="text-base font-bold text-white">
            + Solicitar vacaciones
          </Text>

        </Pressable>


        {/* ========================================= */}
        {/* LISTA */}
        {/* ========================================= */}

        {loading ? (

          <View className="items-center py-12">

            <ActivityIndicator
              size="large"
              color="#1e40af"
            />

            <Text className="mt-4 text-sm text-slate-500">
              Cargando tus vacaciones...
            </Text>

          </View>

        ) : vacaciones.length === 0 ? (

          <View className="items-center rounded-2xl bg-white px-6 py-10">

            <Text className="text-lg font-bold text-slate-800">
              No tienes vacaciones registradas
            </Text>

            <Text className="mt-2 text-center text-sm text-slate-500">
              Puedes registrar una nueva solicitud utilizando el botón de arriba.
            </Text>

          </View>

        ) : (

          <View>

            {vacaciones.map(
              vacacion => {

                const colores =
                  obtenerColorEstado(
                    vacacion.estado
                  )


                return (

                  <View
                    key={vacacion.id}
                    className="mb-4 rounded-2xl bg-white p-5"
                  >

                    {/* CABECERA */}

                    <View className="flex-row items-start justify-between">

                      <View className="flex-1">

                        <Text className="text-lg font-bold text-slate-900">
                          Solicitud de vacaciones
                        </Text>

                        <Text className="mt-1 text-sm text-slate-500">
                          Solicitud #{vacacion.id}
                        </Text>

                      </View>


                      {/* ESTADO SOLO LECTURA */}

                      <View
                        className={`rounded-full px-3 py-2 ${colores.fondo}`}
                      >

                        <Text
                          className={`text-xs font-bold ${colores.texto}`}
                        >
                          {vacacion.estado}
                        </Text>

                      </View>

                    </View>


                    {/* FECHAS */}

                    <View className="mt-5 flex-row">

                      <View className="mr-2 flex-1 rounded-xl bg-slate-50 p-4">

                        <Text className="text-xs font-bold uppercase text-slate-400">
                          Inicio
                        </Text>

                        <Text className="mt-1 text-lg font-bold text-slate-900">
                          {fechaBonita(
                            vacacion.fecha_inicio
                          )}
                        </Text>

                      </View>


                      <View className="ml-2 flex-1 rounded-xl bg-slate-50 p-4">

                        <Text className="text-xs font-bold uppercase text-slate-400">
                          Fin
                        </Text>

                        <Text className="mt-1 text-lg font-bold text-slate-900">
                          {fechaBonita(
                            vacacion.fecha_fin
                          )}
                        </Text>

                      </View>

                    </View>


                    {/* MOTIVO */}

                    <View className="mt-4">

                      <Text className="text-xs font-bold uppercase text-slate-400">
                        Motivo
                      </Text>

                      <Text className="mt-1 text-sm text-slate-700">
                        {vacacion.motivo ||
                          'Sin especificar'}
                      </Text>

                    </View>


                    {/* ACCIONES */}

                    <View className="mt-5 flex-row">

                      <Pressable
                        onPress={() =>
                          abrirEditar(
                            vacacion
                          )
                        }
                        className="mr-2 flex-1 items-center justify-center rounded-xl bg-blue-100 py-3"
                      >

                        <Text className="font-bold text-blue-800">
                          Editar
                        </Text>

                      </Pressable>


                      <Pressable
                        onPress={() =>
                          eliminarVacacion(
                            vacacion
                          )
                        }
                        className="ml-2 flex-1 items-center justify-center rounded-xl border border-red-200 bg-red-50 py-3"
                      >

                        <Text className="font-bold text-red-600">
                          Eliminar
                        </Text>

                      </Pressable>

                    </View>

                  </View>

                )

              }
            )}

          </View>

        )}

      </ScrollView>


      {/* ================================================= */}
      {/* MODAL CREAR / EDITAR */}
      {/* ================================================= */}

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={
          cerrarModal
        }
      >

        <View className="flex-1 justify-end bg-black/40">

          <View className="max-h-[90%] rounded-t-3xl bg-slate-100 px-5 pb-8 pt-5">

            {/* HEADER */}

            <View className="mb-5 flex-row items-center justify-between">

              <View className="flex-1">

                <Text className="text-2xl font-bold text-slate-900">

                  {editando
                    ? 'Editar vacaciones'
                    : 'Solicitar vacaciones'}

                </Text>

                <Text className="mt-1 text-sm text-slate-500">

                  {editando
                    ? 'Modifica las fechas o el motivo'
                    : 'Registra tu solicitud de vacaciones'}

                </Text>

              </View>


              <Pressable
                onPress={cerrarModal}
                disabled={guardando}
                className="h-10 w-10 items-center justify-center rounded-full bg-white"
              >

                <Text className="text-xl font-bold text-slate-700">
                  ×
                </Text>

              </Pressable>

            </View>


            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >

              {/* ======================================= */}
              {/* USUARIO */}
              {/* ======================================= */}

              <Text className="mb-2 text-sm font-bold text-slate-700">
                Usuario
              </Text>

              <View className="mb-4 rounded-xl bg-slate-200 px-4 py-4">

                <Text className="font-semibold text-slate-900">
                  {usuario?.nombre}{' '}
                  {usuario?.apellido}
                </Text>

                {usuario?.numero_empleado && (

                  <Text className="mt-1 text-sm text-slate-500">
                    Empleado #{usuario.numero_empleado}
                  </Text>

                )}

              </View>


              {/* ======================================= */}
              {/* FECHA INICIO */}
              {/* ======================================= */}

              <Text className="mb-2 text-sm font-bold text-slate-700">
                Fecha de inicio *
              </Text>


              {Platform.OS === 'web' ? (

                <View className="mb-4 rounded-xl bg-white px-4 py-1">

                  {React.createElement(
                    'input',
                    {
                      type: 'date',

                      value:
                        formulario.fecha_inicio,

                      onChange:
                        (event: any) => {

                          actualizarCampo(
                            'fecha_inicio',
                            event.target.value
                          )

                        },

                      style: {
                        width: '100%',
                        height: 50,
                        border: 'none',
                        outline: 'none',
                        backgroundColor:
                          'transparent',
                        color: '#0f172a',
                        fontSize: 16,
                        fontFamily:
                          'inherit',
                      },
                    }
                  )}

                </View>

              ) : (

                <>

                  <Pressable
                    onPress={() =>
                      setMostrarFechaInicio(
                        true
                      )
                    }
                    className="mb-4 rounded-xl bg-white px-4 py-4"
                  >

                    <Text className="text-slate-900">

                      {formulario.fecha_inicio
                        ? fechaBonita(
                            formulario.fecha_inicio
                          )
                        : 'Seleccionar fecha de inicio'}

                    </Text>

                  </Pressable>


                  {mostrarFechaInicio && (

                    <DateTimePicker
                      value={
                        formulario.fecha_inicio
                          ? stringAFecha(
                              formulario.fecha_inicio
                            )
                          : new Date()
                      }
                      mode="date"
                      display="default"
                      onChange={(
                        event,
                        date
                      ) => {

                        setMostrarFechaInicio(
                          false
                        )

                        if (date) {

                          actualizarCampo(
                            'fecha_inicio',
                            fechaAString(
                              date
                            )
                          )

                        }

                      }}
                    />

                  )}

                </>

              )}


              {/* ======================================= */}
              {/* FECHA FIN */}
              {/* ======================================= */}

              <Text className="mb-2 text-sm font-bold text-slate-700">
                Fecha de fin *
              </Text>


              {Platform.OS === 'web' ? (

                <View className="mb-4 rounded-xl bg-white px-4 py-1">

                  {React.createElement(
                    'input',
                    {
                      type: 'date',

                      value:
                        formulario.fecha_fin,

                      min:
                        formulario.fecha_inicio ||
                        undefined,

                      onChange:
                        (event: any) => {

                          actualizarCampo(
                            'fecha_fin',
                            event.target.value
                          )

                        },

                      style: {
                        width: '100%',
                        height: 50,
                        border: 'none',
                        outline: 'none',
                        backgroundColor:
                          'transparent',
                        color: '#0f172a',
                        fontSize: 16,
                        fontFamily:
                          'inherit',
                      },
                    }
                  )}

                </View>

              ) : (

                <>

                  <Pressable
                    onPress={() =>
                      setMostrarFechaFin(
                        true
                      )
                    }
                    className="mb-4 rounded-xl bg-white px-4 py-4"
                  >

                    <Text className="text-slate-900">

                      {formulario.fecha_fin
                        ? fechaBonita(
                            formulario.fecha_fin
                          )
                        : 'Seleccionar fecha de fin'}

                    </Text>

                  </Pressable>


                  {mostrarFechaFin && (

                    <DateTimePicker
                      value={
                        formulario.fecha_fin
                          ? stringAFecha(
                              formulario.fecha_fin
                            )
                          : formulario.fecha_inicio
                            ? stringAFecha(
                                formulario.fecha_inicio
                              )
                            : new Date()
                      }
                      minimumDate={
                        formulario.fecha_inicio
                          ? stringAFecha(
                              formulario.fecha_inicio
                            )
                          : undefined
                      }
                      mode="date"
                      display="default"
                      onChange={(
                        event,
                        date
                      ) => {

                        setMostrarFechaFin(
                          false
                        )

                        if (date) {

                          actualizarCampo(
                            'fecha_fin',
                            fechaAString(
                              date
                            )
                          )

                        }

                      }}
                    />

                  )}

                </>

              )}


              {/* ======================================= */}
              {/* MOTIVO */}
              {/* ======================================= */}

              <Text className="mb-2 text-sm font-bold text-slate-700">
                Motivo
              </Text>

              <TextInput
                value={
                  formulario.motivo
                }
                onChangeText={value =>
                  actualizarCampo(
                    'motivo',
                    value
                  )
                }
                placeholder="Ej. Vacaciones familiares"
                placeholderTextColor="#94a3b8"
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                className="mb-5 min-h-[100px] rounded-xl bg-white px-4 py-4 text-slate-900"
              />


              {/* ======================================= */}
              {/* ESTADO SOLO LECTURA AL EDITAR */}
              {/* ======================================= */}

              {editando && (

                <View className="mb-5">

                  <Text className="mb-2 text-sm font-bold text-slate-700">
                    Estado
                  </Text>

                  <View className="rounded-xl bg-slate-200 px-4 py-4">

                    <Text className="font-bold text-slate-700">
                      {editando.estado}
                    </Text>

                  </View>

                  <Text className="mt-2 text-xs text-slate-400">
                    El estado de la solicitud solo puede ser modificado por un administrador.
                  </Text>

                </View>

              )}


              {/* ======================================= */}
              {/* GUARDAR */}
              {/* ======================================= */}

              <Pressable
                onPress={
                  guardarVacacion
                }
                disabled={guardando}
                className={`mb-3 h-14 items-center justify-center rounded-xl ${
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
                      : 'Solicitar vacaciones'}

                  </Text>

                )}

              </Pressable>


              {/* CANCELAR */}

              <Pressable
                onPress={cerrarModal}
                disabled={guardando}
                className="h-14 items-center justify-center rounded-xl bg-white"
              >

                <Text className="font-bold text-slate-700">
                  Cancelar
                </Text>

              </Pressable>

            </ScrollView>

          </View>

        </View>

      </Modal>

    </View>

  )

}