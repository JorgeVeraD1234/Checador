import React, {
  useCallback,
  useState,
} from 'react'
import { API_URL } from 'components/user/Home'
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

type Usuario = {
  id: number
  nombre: string
  apellido: string
  email?: string
  numero_empleado?: string
  activo: boolean
}

type Vacacion = {
  id: number
  usuario_id: number
  fecha_inicio: string
  fecha_fin: string
  motivo: string | null
  estado: string
}

type FormularioVacacion = {
  usuario_id: string
  fecha_inicio: string
  fecha_fin: string
  motivo: string
  estado: string
}


// =====================================================
// API
// =====================================================



// =====================================================
// FUNCIONES AUXILIARES PARA FECHAS
// =====================================================

// Convierte Date -> YYYY-MM-DD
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


// Convierte YYYY-MM-DD -> Date
// sin problemas de zona horaria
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


// Formato visual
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

export const AdminVacations = () => {

  const navigation =
    useNavigation<any>()

  const { token } = useAuth()


  // ===================================================
  // DATOS
  // ===================================================

  const [vacaciones, setVacaciones] =
    useState<Vacacion[]>([])

  const [usuarios, setUsuarios] =
    useState<Usuario[]>([])


  // ===================================================
  // ESTADOS
  // ===================================================

  const [loading, setLoading] =
    useState(true)

  const [refreshing, setRefreshing] =
    useState(false)

  const [guardando, setGuardando] =
    useState(false)

  const [busqueda, setBusqueda] =
    useState('')


  // ===================================================
  // MODAL
  // ===================================================

  const [modalVisible, setModalVisible] =
    useState(false)

  const [editando, setEditando] =
    useState<Vacacion | null>(null)


  // ===================================================
  // SELECTOR DE USUARIO
  // ===================================================

  const [usuariosModalVisible, setUsuariosModalVisible] =
    useState(false)


  // ===================================================
  // SELECTOR DE FECHAS NATIVO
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
      usuario_id: '',
      fecha_inicio: '',
      fecha_fin: '',
      motivo: '',
      estado: 'PENDIENTE',
    })


  // ===================================================
  // CARGAR VACACIONES
  // ===================================================

  const cargarVacaciones =
    useCallback(async () => {

      if (!token) return

      try {

        setLoading(true)

        const response =
          await axios.get(
            `${API_URL}/vacaciones/`,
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
          'ERROR VACACIONES:',
          error?.response?.data ||
            error?.message
        )

        setVacaciones([])

        Alert.alert(
          'Error',
          'No se pudieron cargar las vacaciones.'
        )

      } finally {

        setLoading(false)

      }

    }, [token])


  // ===================================================
  // CARGAR USUARIOS
  // ===================================================

  const cargarUsuarios =
    useCallback(async () => {

      if (!token) return

      try {

        const response =
          await axios.get(
            `${API_URL}/users/`,
            {
              headers: {
                Authorization:
                  `Bearer ${token}`,
              },
            }
          )

        setUsuarios(
          response.data?.usuarios || []
        )

      } catch (error: any) {

        console.log(
          'ERROR USUARIOS:',
          error?.response?.data ||
            error?.message
        )

        Alert.alert(
          'Error',
          'No se pudieron cargar los usuarios.'
        )

      }

    }, [token])


  // ===================================================
  // CARGAR AL ENTRAR A LA PANTALLA
  // ===================================================

  useFocusEffect(
    useCallback(() => {

      cargarVacaciones()
      cargarUsuarios()

    }, [
      cargarVacaciones,
      cargarUsuarios,
    ])
  )


  // ===================================================
  // REFRESH
  // ===================================================

  const actualizar = async () => {

    try {

      setRefreshing(true)

      await Promise.all([
        cargarVacaciones(),
        cargarUsuarios(),
      ])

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
  // LIMPIAR
  // ===================================================

  const limpiarFormulario = () => {

    setFormulario({
      usuario_id: '',
      fecha_inicio: '',
      fecha_fin: '',
      motivo: '',
      estado: 'PENDIENTE',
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
      usuario_id:
        String(vacacion.usuario_id),

      fecha_inicio:
        vacacion.fecha_inicio,

      fecha_fin:
        vacacion.fecha_fin,

      motivo:
        vacacion.motivo || '',

      estado:
        vacacion.estado,
    })

    setModalVisible(true)
  }


  // ===================================================
  // CERRAR MODAL
  // ===================================================

  const cerrarModal = () => {

    if (guardando) return

    setModalVisible(false)

    setUsuariosModalVisible(false)

    limpiarFormulario()
  }


  // ===================================================
  // USUARIO SELECCIONADO
  // ===================================================

  const usuarioSeleccionado =
    usuarios.find(
      usuario =>
        String(usuario.id) ===
        formulario.usuario_id
    )


  // ===================================================
  // GUARDAR VACACIÓN
  // ===================================================

  const guardarVacacion =
    async () => {

      if (!token) return


      const usuarioId =
        formulario.usuario_id.trim()

      const fechaInicio =
        formulario.fecha_inicio.trim()

      const fechaFin =
        formulario.fecha_fin.trim()

      const motivo =
        formulario.motivo.trim()


      // -----------------------------------------------
      // VALIDACIONES
      // -----------------------------------------------

      if (!usuarioId) {

        Alert.alert(
          'Falta información',
          'Selecciona un usuario.'
        )

        return
      }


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

            estado:
              formulario.estado,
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


          Alert.alert(
            'Vacaciones actualizadas',
            'Las vacaciones fueron actualizadas correctamente.'
          )

        }

        // =============================================
        // CREAR
        // =============================================

        else {

          const data = {

            usuario_id:
              Number(usuarioId),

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
            'Vacaciones registradas',
            'Las vacaciones fueron registradas correctamente.'
          )
        }


        // =============================================
        // LIMPIAR Y RECARGAR
        // =============================================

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
                'La solicitud de vacaciones se eliminó correctamente.'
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
  // BUSCADOR
  // ===================================================

  const vacacionesFiltradas =
    vacaciones.filter(
      vacacion => {

        const texto =
          busqueda
            .trim()
            .toLowerCase()

        if (!texto) return true


        const usuario =
          usuarios.find(
            u =>
              u.id ===
              vacacion.usuario_id
          )


        const nombreUsuario =
          usuario
            ? `${usuario.nombre} ${usuario.apellido}`
                .toLowerCase()
            : ''


        return (
          nombreUsuario.includes(texto) ||

          vacacion.motivo
            ?.toLowerCase()
            .includes(texto) ||

          vacacion.estado
            ?.toLowerCase()
            .includes(texto)
        )
      }
    )


  // ===================================================
  // COLOR DEL ESTADO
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
                'AdminDashboard'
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
              ADMINISTRACIÓN
            </Text>

            <Text className="mt-1 text-3xl font-bold text-slate-900">
              Vacaciones
            </Text>

            <Text className="mt-1 text-sm text-slate-500">
              Administración de vacaciones del personal
            </Text>

          </View>


          <View className="ml-2 rounded-2xl bg-white px-4 py-3">

            <Text className="text-center text-2xl font-bold text-blue-800">
              {vacaciones.length}
            </Text>

            <Text className="text-center text-xs text-slate-500">
              registros
            </Text>

          </View>

        </View>


        {/* ========================================= */}
        {/* NUEVA VACACIÓN */}
        {/* ========================================= */}

        <Pressable

          onPress={abrirCrear}

          className="mb-5 h-14 items-center justify-center rounded-2xl bg-blue-800"

        >

          <Text className="text-base font-bold text-white">
            + Registrar vacaciones
          </Text>

        </Pressable>


        {/* ========================================= */}
        {/* BUSCADOR */}
        {/* ========================================= */}

        <TextInput

          value={busqueda}

          onChangeText={setBusqueda}

          placeholder="Buscar por usuario, motivo o estado..."

          placeholderTextColor="#94a3b8"

          className="mb-5 rounded-2xl bg-white px-5 py-4 text-slate-900"

        />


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
              Cargando vacaciones...
            </Text>

          </View>

        ) : vacacionesFiltradas.length === 0 ? (

          <View className="items-center rounded-2xl bg-white px-6 py-10">

            <Text className="text-lg font-bold text-slate-800">
              {vacaciones.length === 0
                ? 'No hay vacaciones'
                : 'Sin resultados'}
            </Text>

            <Text className="mt-2 text-center text-sm text-slate-500">
              {vacaciones.length === 0
                ? 'No existen registros de vacaciones.'
                : 'No encontramos registros con esa búsqueda.'}
            </Text>

          </View>

        ) : (

          <View>

            {vacacionesFiltradas.map(
              vacacion => {

                const usuario =
                  usuarios.find(
                    u =>
                      u.id ===
                      vacacion.usuario_id
                  )


                const colores =
                  obtenerColorEstado(
                    vacacion.estado
                  )


                return (

                  <View

                    key={vacacion.id}

                    className="mb-4 rounded-2xl bg-white p-5"

                  >

                    {/* USUARIO */}

                    <View className="flex-row items-start justify-between">

                      <View className="flex-1">

                        <Text className="text-lg font-bold text-slate-900">

                          {usuario
                            ? `${usuario.nombre} ${usuario.apellido}`
                            : `Usuario #${vacacion.usuario_id}`}

                        </Text>

                        {usuario?.numero_empleado && (

                          <Text className="mt-1 text-sm text-slate-500">
                            {usuario.numero_empleado}
                          </Text>

                        )}

                      </View>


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
                    : 'Registrar vacaciones'}

                </Text>

                <Text className="mt-1 text-sm text-slate-500">

                  {editando
                    ? 'Actualiza el registro'
                    : 'Registra un nuevo periodo'}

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


              {/* ========================================= */}
              {/* USUARIO */}
              {/* ========================================= */}

              <Text className="mb-2 text-sm font-bold text-slate-700">
                Usuario *
              </Text>


              <Pressable

                onPress={() => {

                  if (!editando) {
                    setUsuariosModalVisible(true)
                  }

                }}

                disabled={!!editando}

                className={`mb-4 rounded-xl px-4 py-4 ${
                  editando
                    ? 'bg-slate-200'
                    : 'bg-white'
                }`}

              >

                <Text
                  className={
                    usuarioSeleccionado
                      ? 'text-slate-900'
                      : 'text-slate-400'
                  }
                >

                  {usuarioSeleccionado

                    ? `${usuarioSeleccionado.nombre} ${usuarioSeleccionado.apellido}`

                    : 'Seleccionar usuario'}

                </Text>

              </Pressable>


              {/* ========================================= */}
              {/* FECHA INICIO */}
              {/* ========================================= */}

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


              {/* ========================================= */}
              {/* FECHA FIN */}
              {/* ========================================= */}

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


              {/* ========================================= */}
              {/* MOTIVO */}
              {/* ========================================= */}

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

                className="mb-4 min-h-[100px] rounded-xl bg-white px-4 py-4 text-slate-900"

              />


              {/* ========================================= */}
              {/* ESTADO */}
              {/* ========================================= */}

              {editando && (

                <>

                  <Text className="mb-2 text-sm font-bold text-slate-700">
                    Estado
                  </Text>


                  <View className="mb-6 flex-row">

                    {[
                      'PENDIENTE',
                      'APROBADA',
                      'RECHAZADA',
                    ].map(
                      estado => (

                        <Pressable

                          key={estado}

                          onPress={() =>
                            actualizarCampo(
                              'estado',
                              estado
                            )
                          }

                          className={`mr-2 rounded-xl px-4 py-3 ${
                            formulario.estado ===
                            estado
                              ? 'bg-blue-800'
                              : 'bg-white'
                          }`}

                        >

                          <Text

                            className={`text-xs font-bold ${
                              formulario.estado ===
                              estado
                                ? 'text-white'
                                : 'text-slate-700'
                            }`}

                          >

                            {estado}

                          </Text>

                        </Pressable>

                      )
                    )}

                  </View>

                </>

              )}


              {/* ========================================= */}
              {/* GUARDAR */}
              {/* ========================================= */}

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
                      : 'Registrar vacaciones'}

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


      {/* ================================================= */}
      {/* MODAL SELECCIONAR USUARIO */}
      {/* ================================================= */}

      <Modal

        visible={usuariosModalVisible}

        animationType="slide"

        transparent

        onRequestClose={() =>
          setUsuariosModalVisible(
            false
          )
        }

      >

        <View className="flex-1 justify-end bg-black/40">

          <View className="max-h-[75%] rounded-t-3xl bg-slate-100 px-5 pb-8 pt-5">


            {/* HEADER */}

            <View className="mb-5 flex-row items-center justify-between">

              <Text className="text-2xl font-bold text-slate-900">
                Seleccionar usuario
              </Text>


              <Pressable

                onPress={() =>
                  setUsuariosModalVisible(
                    false
                  )
                }

                className="h-10 w-10 items-center justify-center rounded-full bg-white"

              >

                <Text className="text-xl font-bold text-slate-700">
                  ×
                </Text>

              </Pressable>

            </View>


            <ScrollView>

              {usuarios
                .filter(
                  usuario =>
                    usuario.activo
                )
                .map(usuario => (

                  <Pressable

                    key={usuario.id}

                    onPress={() => {

                      actualizarCampo(
                        'usuario_id',
                        String(
                          usuario.id
                        )
                      )

                      setUsuariosModalVisible(
                        false
                      )

                    }}

                    className="mb-3 rounded-2xl bg-white p-4"

                  >

                    <Text className="text-base font-bold text-slate-900">

                      {usuario.nombre}{' '}
                      {usuario.apellido}

                    </Text>


                    {usuario.numero_empleado && (

                      <Text className="mt-1 text-sm text-slate-500">

                        {usuario.numero_empleado}

                      </Text>

                    )}


                    {usuario.email && (

                      <Text className="mt-1 text-sm text-slate-400">

                        {usuario.email}

                      </Text>

                    )}

                  </Pressable>

                ))}


              {usuarios.filter(
                usuario =>
                  usuario.activo
              ).length === 0 && (

                <View className="items-center py-10">

                  <Text className="text-lg font-bold text-slate-800">
                    No hay usuarios activos
                  </Text>

                  <Text className="mt-2 text-center text-sm text-slate-500">
                    Debe existir al menos un usuario activo para registrar vacaciones.
                  </Text>

                </View>

              )}

            </ScrollView>

          </View>

        </View>

      </Modal>

    </View>
  )
}