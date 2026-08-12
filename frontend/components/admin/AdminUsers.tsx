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
import { API_URL } from 'components/user/Home'
import axios from 'axios'

import {
  useFocusEffect,
  useNavigation,
} from '@react-navigation/native'

import { useAuth } from '../AuthContext'

// ==========================================
// TIPOS
// ==========================================

type Area = {
  id: number
  nombre: string
  descripcion?: string
}

type Horario = {
  id: number
  nombre: string
  hora_entrada: string
  hora_salida: string
  tolerancia_minutos: number
}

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

type FormularioUsuario = {
  nombre: string
  apellido: string
  email: string
  numero_empleado: string
  password: string
  area_id: string
  horario_id: string
}


// ==========================================
// COMPONENTE
// ==========================================

export const AdminUsers = () => {
  const navigation = useNavigation<any>()

  const { token } = useAuth()

  // ==========================================
  // USUARIOS
  // ==========================================

  const [usuarios, setUsuarios] =
    useState<Usuario[]>([])

  // ==========================================
  // ÁREAS Y HORARIOS
  // ==========================================

  const [areas, setAreas] =
    useState<Area[]>([])

  const [horarios, setHorarios] =
    useState<Horario[]>([])

  const [cargandoCatalogos, setCargandoCatalogos] =
    useState(false)

  // ==========================================
  // ESTADOS GENERALES
  // ==========================================

  const [loading, setLoading] =
    useState(true)

  const [refreshing, setRefreshing] =
    useState(false)

  const [guardando, setGuardando] =
    useState(false)

  const [busqueda, setBusqueda] =
    useState('')

  // ==========================================
  // MODAL USUARIO
  // ==========================================

  const [modalVisible, setModalVisible] =
    useState(false)

  const [editando, setEditando] =
    useState<Usuario | null>(null)

  // ==========================================
  // MODAL ÁREA
  // ==========================================

  const [areaSelectorVisible, setAreaSelectorVisible] =
    useState(false)

  // ==========================================
  // MODAL HORARIO
  // ==========================================

  const [horarioSelectorVisible, setHorarioSelectorVisible] =
    useState(false)

  // ==========================================
  // FORMULARIO
  // ==========================================

  const [formulario, setFormulario] =
    useState<FormularioUsuario>({
      nombre: '',
      apellido: '',
      email: '',
      numero_empleado: '',
      password: '',
      area_id: '',
      horario_id: '',
    })

  // ==========================================
  // CARGAR USUARIOS
  // ==========================================

  const cargarUsuarios = useCallback(async () => {
    if (!token) return

    try {
      setLoading(true)

      const response = await axios.get(
        `${API_URL}/users/`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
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

      setUsuarios([])

      Alert.alert(
        'Error',
        'No se pudieron cargar los usuarios.'
      )
    } finally {
      setLoading(false)
    }
  }, [token])

  // ==========================================
  // CARGAR ÁREAS Y HORARIOS
  // ==========================================

  const cargarCatalogos = useCallback(async () => {
    if (!token) return

    try {
      setCargandoCatalogos(true)

      const [
        areasResponse,
        horariosResponse,
      ] = await Promise.all([
        axios.get(
          `${API_URL}/areas/`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        ),

        axios.get(
          `${API_URL}/horarios/`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        ),
      ])

      setAreas(
        areasResponse.data?.areas || []
      )

      setHorarios(
        horariosResponse.data?.horarios || []
      )
    } catch (error: any) {
      console.log(
        'ERROR CARGANDO ÁREAS/HORARIOS:',
        error?.response?.data ||
          error?.message
      )

      setAreas([])
      setHorarios([])

      Alert.alert(
        'Error',
        'No se pudieron cargar las áreas y horarios.'
      )
    } finally {
      setCargandoCatalogos(false)
    }
  }, [token])

  // ==========================================
  // CARGAR AL ENTRAR A LA PANTALLA
  // ==========================================

  useFocusEffect(
    useCallback(() => {
      cargarUsuarios()
      cargarCatalogos()
    }, [
      cargarUsuarios,
      cargarCatalogos,
    ])
  )

  // ==========================================
  // REFRESH
  // ==========================================

  const actualizar = async () => {
    try {
      setRefreshing(true)

      await Promise.all([
        cargarUsuarios(),
        cargarCatalogos(),
      ])
    } finally {
      setRefreshing(false)
    }
  }

  // ==========================================
  // FORMULARIO
  // ==========================================

  const limpiarFormulario = () => {
    setFormulario({
      nombre: '',
      apellido: '',
      email: '',
      numero_empleado: '',
      password: '',
      area_id: '',
      horario_id: '',
    })
  }

  const actualizarCampo = (
    campo: keyof FormularioUsuario,
    valor: string
  ) => {
    setFormulario(prev => ({
      ...prev,
      [campo]: valor,
    }))
  }

  // ==========================================
  // CREAR
  // ==========================================

  const abrirCrear = () => {
    setEditando(null)

    limpiarFormulario()

    setModalVisible(true)
  }

  // ==========================================
  // EDITAR
  // ==========================================
  const abrirEditar = (usuario: Usuario) => {
    setEditando(usuario)

    setFormulario({
      nombre: usuario.nombre,
      apellido: usuario.apellido,
      email: usuario.email,
      numero_empleado:
        usuario.numero_empleado,
      password: '',
      area_id: String(usuario.area_id),
      horario_id: String(usuario.horario_id),
    })

    setModalVisible(true)
  }

  // ==========================================
  // CERRAR MODAL
  // ==========================================

  const cerrarModal = () => {
    if (guardando) return

    setModalVisible(false)

    setAreaSelectorVisible(false)
    setHorarioSelectorVisible(false)

    setEditando(null)

    limpiarFormulario()
  }

  // ==========================================
  // SELECCIONAR ÁREA
  // ==========================================

  const abrirSelectorArea = () => {
    if (cargandoCatalogos) return

    if (areas.length === 0) {
      Alert.alert(
        'Sin áreas',
        'No existen áreas registradas. Crea un área antes de asignarla.'
      )

      return
    }

    setAreaSelectorVisible(true)
  }

  // ==========================================
  // SELECCIONAR HORARIO
  // ==========================================

  const abrirSelectorHorario = () => {
    if (cargandoCatalogos) return

    if (horarios.length === 0) {
      Alert.alert(
        'Sin horarios',
        'No existen horarios registrados. Crea un horario antes de asignarlo.'
      )

      return
    }

    setHorarioSelectorVisible(true)
  }

  // ==========================================
  // REGISTRAR ROSTRO DESPUÉS DE CREAR USUARIO
  // ==========================================

  const irARegistrarRostro = (
    usuarioId: number,
    nombre: string,
    apellido: string
  ) => {
    navigation.navigate(
      'ScanRegister',
      {
        usuarioId,
        nombre,
        apellido,
      }
    )
  }

  // ==========================================
  // GUARDAR USUARIO
  // ==========================================

  const guardarUsuario = async () => {
    if (!token) return

    const nombre = formulario.nombre.trim()
    const apellido = formulario.apellido.trim()
    const email = formulario.email.trim()
    const numeroEmpleado = formulario.numero_empleado.trim()
    const password = formulario.password.trim()
    const areaId = formulario.area_id.trim()
    const horarioId = formulario.horario_id.trim()

    // ========================================
    // VALIDACIONES
    // ========================================

    if (
      !nombre ||
      !apellido ||
      !email ||
      !numeroEmpleado ||
      !areaId ||
      !horarioId
    ) {
      Alert.alert(
        'Datos incompletos',
        'Completa todos los campos obligatorios.'
      )

      return
    }

    if (!editando && !password) {
      Alert.alert(
        'Contraseña requerida',
        'La contraseña es obligatoria para crear un usuario.'
      )

      return
    }

    if (!email.includes('@')) {
      Alert.alert(
        'Email inválido',
        'Ingresa un correo electrónico válido.'
      )

      return
    }

    // ========================================
    // VALIDAR ÁREA
    // ========================================

    const areaSeleccionada = areas.find(
      area => area.id === Number(areaId)
    )

    if (!areaSeleccionada) {
      Alert.alert(
        'Área inválida',
        'El área seleccionada ya no existe.'
      )

      return
    }

    // ========================================
    // VALIDAR HORARIO
    // ========================================

    const horarioSeleccionado = horarios.find(
      horario => horario.id === Number(horarioId)
    )

    if (!horarioSeleccionado) {
      Alert.alert(
        'Horario inválido',
        'El horario seleccionado ya no existe.'
      )

      return
    }

    try {
      setGuardando(true)

      // ========================================
      // EDITAR USUARIO
      // ========================================

      if (editando) {
        const data: any = {
          nombre,
          apellido,
          email,
          area_id: Number(areaId),
          horario_id: Number(horarioId),
        }

        if (password) {
          data.password = password
        }

        const response = await axios.put(
          `${API_URL}/users/update/${editando.id}`,
          data,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
          }
        )

        if (response.data?.error) {
          throw new Error(response.data.error)
        }

        Alert.alert(
          'Usuario actualizado',
          `${nombre} ${apellido} fue actualizado correctamente.`
        )

        setModalVisible(false)
        setAreaSelectorVisible(false)
        setHorarioSelectorVisible(false)
        setEditando(null)
        limpiarFormulario()

        await cargarUsuarios()

        return
      }

      // ========================================
      // CREAR USUARIO
      // ========================================

      const data = {
        nombre,
        apellido,
        email,
        numero_empleado: numeroEmpleado,
        password,
        area_id: Number(areaId),
        horario_id: Number(horarioId),
      }


      const response = await axios.post(
        `${API_URL}/users/register`,
        data,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      )

      Alert.alert(
        'RESPUESTA BACKEND',
        JSON.stringify(response.data)
      )

      if (response.data?.error) {
        throw new Error(response.data.error)
      }

      // ========================================
      // OBTENER USUARIO CREADO
      // ========================================

      const usuarioCreado = response.data?.usuario

      if (!usuarioCreado) {
        throw new Error(
          'El servidor no devolvió el usuario creado.'
        )
      }

      const usuarioId = usuarioCreado.id

      if (!usuarioId) {
        throw new Error(
          'El servidor no devolvió el ID del usuario creado.'
        )
      }

      console.log(
        'USUARIO CREADO:',
        usuarioCreado
      )

      console.log(
        'ID PARA REGISTRAR ROSTRO:',
        usuarioId
      )

      // ========================================
      // CERRAR MODAL
      // ========================================

      setModalVisible(false)
      setAreaSelectorVisible(false)
      setHorarioSelectorVisible(false)

      setEditando(null)
      limpiarFormulario()

      // ========================================
      // IR A REGISTRAR ROSTRO
      // ========================================

      navigation.navigate('ScanRegister', {
        usuarioId: Number(usuarioId),
        nombre,
        apellido,
      })

    } catch (error: any) {

      console.log(
        'ERROR GUARDANDO USUARIO:',
        error?.response?.data ||
          error?.message
      )

      Alert.alert(
        'Error',
        error?.response?.data?.error ||
          error?.message ||
          'No se pudo guardar el usuario.'
      )

    } finally {
      setGuardando(false)
    }
  }

  
  const desactivarUsuario = async (usuario: Usuario) => {


    if (!token) {
      console.log('NO EXISTE TOKEN')

      Alert.alert(
        'Error',
        'No existe token de autenticación.'
      )

      return
    }

    Alert.alert(
      'Desactivar usuario',
      `¿Estás seguro de que quieres desactivar a ${usuario.nombre} ${usuario.apellido}?`,
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Desactivar',
          style: 'destructive',
          onPress: async () => {
            try {
              const response = await axios.delete(
                `${API_URL}/users/delete/${usuario.id}`,
                {
                  headers: {
                    Authorization: `Bearer ${token}`,
                  },
                  timeout: 10000,
                }
              )

              if (response.data?.error) {
                throw new Error(response.data.error)
              }

              Alert.alert(
                'Usuario desactivado',
                `${usuario.nombre} ${usuario.apellido} fue desactivado correctamente.`
              )

              await cargarUsuarios()

            } catch (error: any) {
              console.log(
                'MESSAGE:',
                error?.message
              )

              console.log(
                'CODE:',
                error?.code
              )

              console.log(
                'STATUS:',
                error?.response?.status
              )

              console.log(
                'DATA:',
                error?.response?.data
              )

              console.log(
                'REQUEST:',
                error?.request
              )

              Alert.alert(
                'Error',
                error?.response?.data?.error ||
                error?.message ||
                'No se pudo desactivar el usuario.'
              )
            }
          },
        },
      ]
    )
  }



  // ==========================================
  // BUSCADOR
  // ==========================================

  const usuariosFiltrados =
    usuarios.filter(usuario => {
      const texto =
        busqueda
          .trim()
          .toLowerCase()

      if (!texto) return true

      const nombreCompleto =
        `${usuario.nombre} ${usuario.apellido}`
          .toLowerCase()

      return (
        nombreCompleto.includes(texto) ||

        usuario.email
          ?.toLowerCase()
          .includes(texto) ||

        usuario.numero_empleado
          ?.toLowerCase()
          .includes(texto) ||

        usuario.rol
          ?.toLowerCase()
          .includes(texto) ||

        usuario.area?.nombre
          ?.toLowerCase()
          .includes(texto) ||

        usuario.horario?.nombre
          ?.toLowerCase()
          .includes(texto)
      )
    })

  // ==========================================
  // ESTADÍSTICAS
  // ==========================================

  const activos =
    usuarios.filter(
      usuario => usuario.activo
    ).length

  const inactivos =
    usuarios.filter(
      usuario => !usuario.activo
    ).length

  // ==========================================
  // INICIALES
  // ==========================================

  const obtenerIniciales = (
    usuario: Usuario
  ) => {
    const nombre =
      usuario.nombre
        ?.charAt(0) || ''

    const apellido =
      usuario.apellido
        ?.charAt(0) || ''

    return (
      nombre + apellido
    ).toUpperCase()
  }

  // ==========================================
  // RENDER
  // ==========================================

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
              Usuarios
            </Text>

            <Text className="mt-1 text-sm text-slate-500">
              Administración del personal
            </Text>

          </View>

          <View className="ml-2 rounded-2xl bg-white px-4 py-3">

            <Text className="text-center text-2xl font-bold text-blue-800">
              {usuarios.length}
            </Text>

            <Text className="text-center text-xs text-slate-500">
              usuarios
            </Text>

          </View>

        </View>

        {/* NUEVO USUARIO */}

        <Pressable
          onPress={abrirCrear}
          className="mb-5 h-14 items-center justify-center rounded-2xl bg-blue-800"
        >
          <Text className="text-base font-bold text-white">
            + Nuevo usuario
          </Text>
        </Pressable>

        {/* ESTADÍSTICAS */}

        <View className="mb-5 flex-row">

          <View className="mr-2 flex-1 rounded-2xl bg-white p-4">

            <Text className="text-xs font-bold uppercase text-slate-500">
              Activos
            </Text>

            <Text className="mt-2 text-3xl font-bold text-emerald-600">
              {activos}
            </Text>

          </View>

          <View className="ml-2 flex-1 rounded-2xl bg-white p-4">

            <Text className="text-xs font-bold uppercase text-slate-500">
              Inactivos
            </Text>

            <Text className="mt-2 text-3xl font-bold text-red-600">
              {inactivos}
            </Text>

          </View>

        </View>

        {/* BUSCADOR */}

        <TextInput
          value={busqueda}
          onChangeText={setBusqueda}
          placeholder="Buscar por nombre, correo, empleado, área..."
          placeholderTextColor="#94a3b8"
          className="mb-5 rounded-2xl bg-white px-5 py-4 text-slate-900"
        />

        {/* LISTA */}

        {loading ? (

          <View className="items-center py-12">

            <ActivityIndicator
              size="large"
              color="#1e40af"
            />

            <Text className="mt-4 text-sm text-slate-500">
              Cargando usuarios...
            </Text>

          </View>

        ) : usuariosFiltrados.length === 0 ? (

          <View className="items-center rounded-2xl bg-white px-6 py-10">

            <Text className="text-lg font-bold text-slate-800">
              {usuarios.length === 0
                ? 'No hay usuarios'
                : 'Sin resultados'}
            </Text>

            <Text className="mt-2 text-center text-sm text-slate-500">
              {usuarios.length === 0
                ? 'No existen usuarios registrados.'
                : 'No encontramos usuarios con esa búsqueda.'}
            </Text>

          </View>

        ) : (

          <View>

            {usuariosFiltrados.map(
              usuario => (

                <View
                  key={usuario.id}
                  className="mb-4 rounded-2xl bg-white p-5"
                >

                  {/* DATOS PRINCIPALES */}

                  <View className="flex-row items-center">

                    <View className="h-14 w-14 items-center justify-center rounded-full bg-blue-100">

                      <Text className="text-lg font-bold text-blue-800">
                        {obtenerIniciales(
                          usuario
                        )}
                      </Text>

                    </View>

                    <View className="ml-3 flex-1">

                      <Text className="text-lg font-bold text-slate-900">
                        {usuario.nombre}{' '}
                        {usuario.apellido}
                      </Text>

                      <Text className="mt-1 text-sm text-slate-500">
                        {usuario.numero_empleado}
                      </Text>

                    </View>

                    <View
                      className={`rounded-full px-3 py-2 ${
                        usuario.activo
                          ? 'bg-emerald-100'
                          : 'bg-red-100'
                      }`}
                    >

                      <Text
                        className={`text-xs font-bold ${
                          usuario.activo
                            ? 'text-emerald-700'
                            : 'text-red-700'
                        }`}
                      >
                        {usuario.activo
                          ? 'Activo'
                          : 'Inactivo'}
                      </Text>

                    </View>

                  </View>

                  {/* INFORMACIÓN */}

                  <View className="mt-5 border-t border-slate-100 pt-4">

                    <View className="mb-3">

                      <Text className="text-xs font-bold uppercase text-slate-400">
                        Correo
                      </Text>

                      <Text className="mt-1 text-sm font-semibold text-slate-800">
                        {usuario.email}
                      </Text>

                    </View>

                    <View className="mb-3 flex-row justify-between">

                      <Text className="text-sm text-slate-500">
                        Rol
                      </Text>

                      <Text className="text-sm font-semibold text-slate-800">
                        {usuario.rol}
                      </Text>

                    </View>

                    <View className="mb-3 flex-row justify-between">

                      <Text className="text-sm text-slate-500">
                        Área
                      </Text>

                      <Text className="ml-3 flex-1 text-right text-sm font-semibold text-slate-800">
                        {usuario.area?.nombre ||
                          `Área #${usuario.area_id}`}
                      </Text>

                    </View>

                    <View className="flex-row justify-between">

                      <Text className="text-sm text-slate-500">
                        Horario
                      </Text>

                      <Text className="ml-3 flex-1 text-right text-sm font-semibold text-slate-800">
                        {usuario.horario?.nombre ||
                          `Horario #${usuario.horario_id}`}
                      </Text>

                    </View>

                  </View>

                  {/* EDITAR */}

                  <Pressable
                    onPress={() =>
                      abrirEditar(usuario)
                    }
                    className="mt-5 h-12 items-center justify-center rounded-xl border border-blue-200 bg-blue-50"
                  >

                    <Text className="font-bold text-blue-700">
                      ✏️ Editar usuario
                    </Text>

                  </Pressable>

                  {/* REGISTRAR ROSTRO */}

                  {usuario.activo && (

                    <Pressable
                      onPress={() =>
                        irARegistrarRostro(
                          usuario.id,
                          usuario.nombre,
                          usuario.apellido
                        )
                      }
                      className="mt-3 h-12 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50"
                    >

                      <Text className="font-bold text-emerald-700">
                        📷 Registrar rostro
                      </Text>

                    </Pressable>

                  )}

                  {/* DESACTIVAR */}

                  {usuario.activo && (

                    <Pressable
                      onPress={() =>
                        desactivarUsuario(
                          usuario
                        )
                      }
                      className="mt-3 h-12 items-center justify-center rounded-xl border border-red-200 bg-red-50"
                    >

                      <Text className="font-bold text-red-600">
                        🗑️ Desactivar usuario
                      </Text>

                    </Pressable>

                  )}

                </View>
              )
            )}

          </View>

        )}

      </ScrollView>

      {/* =====================================
          MODAL CREAR / EDITAR
      ===================================== */}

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

            {/* HEADER MODAL */}

            <View className="mb-5 flex-row items-center justify-between">

              <View className="flex-1">

                <Text className="text-2xl font-bold text-slate-900">
                  {editando
                    ? 'Editar usuario'
                    : 'Nuevo usuario'}
                </Text>

                <Text className="mt-1 text-sm text-slate-500">
                  {editando
                    ? 'Actualiza los datos del usuario'
                    : 'Registra un nuevo usuario'}
                </Text>

              </View>

              <Pressable
                onPress={
                  cerrarModal
                }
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

              {/* NOMBRE */}

              <Text className="mb-2 text-sm font-bold text-slate-700">
                Nombre *
              </Text>

              <TextInput
                value={
                  formulario.nombre
                }
                onChangeText={value =>
                  actualizarCampo(
                    'nombre',
                    value
                  )
                }
                placeholder="Nombre"
                placeholderTextColor="#94a3b8"
                className="mb-4 rounded-xl bg-white px-4 py-4 text-slate-900"
              />

              {/* APELLIDO */}

              <Text className="mb-2 text-sm font-bold text-slate-700">
                Apellido *
              </Text>

              <TextInput
                value={
                  formulario.apellido
                }
                onChangeText={value =>
                  actualizarCampo(
                    'apellido',
                    value
                  )
                }
                placeholder="Apellido"
                placeholderTextColor="#94a3b8"
                className="mb-4 rounded-xl bg-white px-4 py-4 text-slate-900"
              />

              {/* EMAIL */}

              <Text className="mb-2 text-sm font-bold text-slate-700">
                Correo electrónico *
              </Text>

              <TextInput
                value={
                  formulario.email
                }
                onChangeText={value =>
                  actualizarCampo(
                    'email',
                    value
                  )
                }
                placeholder="correo@ejemplo.com"
                placeholderTextColor="#94a3b8"
                keyboardType="email-address"
                autoCapitalize="none"
                className="mb-4 rounded-xl bg-white px-4 py-4 text-slate-900"
              />

              {/* NUMERO EMPLEADO */}

              <Text className="mb-2 text-sm font-bold text-slate-700">
                Número de empleado *
              </Text>

              <TextInput
                value={
                  formulario.numero_empleado
                }
                onChangeText={value =>
                  actualizarCampo(
                    'numero_empleado',
                    value
                  )
                }
                editable={!editando}
                placeholder="EMP001"
                placeholderTextColor="#94a3b8"
                className={`mb-4 rounded-xl px-4 py-4 text-slate-900 ${
                  editando
                    ? 'bg-slate-200'
                    : 'bg-white'
                }`}
              />

              {/* PASSWORD */}

              <Text className="mb-2 text-sm font-bold text-slate-700">
                {editando
                  ? 'Nueva contraseña'
                  : 'Contraseña *'}
              </Text>

              <TextInput
                value={
                  formulario.password
                }
                onChangeText={value =>
                  actualizarCampo(
                    'password',
                    value
                  )
                }
                placeholder={
                  editando
                    ? 'Dejar vacío para conservar'
                    : 'Contraseña'
                }
                placeholderTextColor="#94a3b8"
                secureTextEntry
                className="mb-4 rounded-xl bg-white px-4 py-4 text-slate-900"
              />

              {/* ÁREA */}

              <Text className="mb-2 text-sm font-bold text-slate-700">
                Área *
              </Text>

              <Pressable
                onPress={
                  abrirSelectorArea
                }
                disabled={cargandoCatalogos}
                className="mb-4 rounded-xl bg-white px-4 py-4"
              >

                <View className="flex-row items-center justify-between">

                  <Text
                    className={
                      formulario.area_id
                        ? 'font-semibold text-slate-900'
                        : 'text-slate-400'
                    }
                  >
                    {formulario.area_id
                      ? areas.find(
                          area =>
                            area.id ===
                            Number(
                              formulario.area_id
                            )
                        )?.nombre ||
                        'Área no encontrada'
                      : 'Seleccionar área'}
                  </Text>

                  <Text className="text-slate-400">
                    ▼
                  </Text>

                </View>

              </Pressable>

              {/* HORARIO */}

              <Text className="mb-2 text-sm font-bold text-slate-700">
                Horario *
              </Text>

              <Pressable
                onPress={
                  abrirSelectorHorario
                }
                disabled={cargandoCatalogos}
                className="mb-6 rounded-xl bg-white px-4 py-4"
              >

                <View className="flex-row items-center justify-between">

                  <View className="flex-1">

                    <Text
                      className={
                        formulario.horario_id
                          ? 'font-semibold text-slate-900'
                          : 'text-slate-400'
                      }
                    >
                      {formulario.horario_id
                        ? horarios.find(
                            horario =>
                              horario.id ===
                              Number(
                                formulario.horario_id
                              )
                          )?.nombre ||
                            'Horario no encontrado'
                        : 'Seleccionar horario'}
                    </Text>

                    {formulario.horario_id &&
                      horarios.find(
                        horario =>
                          horario.id ===
                          Number(
                            formulario.horario_id
                          )
                      ) && (
                        <Text className="mt-1 text-xs text-slate-500">
                          {
                            horarios.find(
                              horario =>
                                horario.id ===
                                Number(
                                  formulario.horario_id
                                )
                            )?.hora_entrada
                          }
                          {' - '}
                          {
                            horarios.find(
                              horario =>
                                horario.id ===
                                Number(
                                  formulario.horario_id
                                )
                            )?.hora_salida
                          }
                        </Text>
                      )}

                  </View>

                  <Text className="ml-3 text-slate-400">
                    ▼
                  </Text>

                </View>

              </Pressable>

              {/* GUARDAR */}

              <Pressable
                onPress={
                  guardarUsuario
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
                      : 'Crear usuario'}
                  </Text>

                )}

              </Pressable>

              {/* CANCELAR */}

              <Pressable
                onPress={
                  cerrarModal
                }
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

      {/* =====================================
          MODAL SELECCIONAR ÁREA
      ===================================== */}

      <Modal
        visible={areaSelectorVisible}
        animationType="slide"
        transparent
        onRequestClose={() =>
          setAreaSelectorVisible(false)
        }
      >

        <View className="flex-1 justify-end bg-black/40">

          <View className="max-h-[70%] rounded-t-3xl bg-white px-5 pb-8 pt-6">

            <View className="mb-5 flex-row items-center justify-between">

              <View className="flex-1">

                <Text className="text-2xl font-bold text-slate-900">
                  Seleccionar área
                </Text>

                <Text className="mt-1 text-sm text-slate-500">
                  Selecciona el área del usuario
                </Text>

              </View>

              <Pressable
                onPress={() =>
                  setAreaSelectorVisible(false)
                }
                className="h-10 w-10 items-center justify-center rounded-full bg-slate-100"
              >

                <Text className="text-xl font-bold text-slate-600">
                  ×
                </Text>

              </Pressable>

            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
            >

              {areas.map(area => {

                const seleccionada =
                  Number(
                    formulario.area_id
                  ) === area.id

                return (
                  <Pressable
                    key={area.id}
                    onPress={() => {

                      actualizarCampo(
                        'area_id',
                        String(area.id)
                      )

                      setAreaSelectorVisible(
                        false
                      )
                    }}
                    className={`mb-3 rounded-2xl border p-4 ${
                      seleccionada
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-slate-200 bg-slate-50'
                    }`}
                  >

                    <View className="flex-row items-center justify-between">

                      <View className="flex-1">

                        <Text
                          className={`text-base font-bold ${
                            seleccionada
                              ? 'text-blue-800'
                              : 'text-slate-900'
                          }`}
                        >
                          {area.nombre}
                        </Text>

                        {area.descripcion ? (
                          <Text className="mt-1 text-sm text-slate-500">
                            {area.descripcion}
                          </Text>
                        ) : null}

                      </View>

                      {seleccionada && (
                        <Text className="ml-3 text-xl font-bold text-blue-700">
                          ✓
                        </Text>
                      )}

                    </View>

                  </Pressable>
                )
              })}

            </ScrollView>

          </View>

        </View>

      </Modal>

      {/* =====================================
          MODAL SELECCIONAR HORARIO
      ===================================== */}

      <Modal
        visible={horarioSelectorVisible}
        animationType="slide"
        transparent
        onRequestClose={() =>
          setHorarioSelectorVisible(false)
        }
      >

        <View className="flex-1 justify-end bg-black/40">

          <View className="max-h-[70%] rounded-t-3xl bg-white px-5 pb-8 pt-6">

            <View className="mb-5 flex-row items-center justify-between">

              <View className="flex-1">

                <Text className="text-2xl font-bold text-slate-900">
                  Seleccionar horario
                </Text>

                <Text className="mt-1 text-sm text-slate-500">
                  Selecciona el horario del usuario
                </Text>

              </View>

              <Pressable
                onPress={() =>
                  setHorarioSelectorVisible(
                    false
                  )
                }
                className="h-10 w-10 items-center justify-center rounded-full bg-slate-100"
              >

                <Text className="text-xl font-bold text-slate-600">
                  ×
                </Text>

              </Pressable>

            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
            >

              {horarios.map(horario => {

                const seleccionada =
                  Number(
                    formulario.horario_id
                  ) === horario.id

                return (
                  <Pressable
                    key={horario.id}
                    onPress={() => {

                      actualizarCampo(
                        'horario_id',
                        String(horario.id)
                      )

                      setHorarioSelectorVisible(
                        false
                      )
                    }}
                    className={`mb-3 rounded-2xl border p-4 ${
                      seleccionada
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-slate-200 bg-slate-50'
                    }`}
                  >

                    <View className="flex-row items-center justify-between">

                      <View className="flex-1">

                        <Text
                          className={`text-base font-bold ${
                            seleccionada
                              ? 'text-blue-800'
                              : 'text-slate-900'
                          }`}
                        >
                          {horario.nombre}
                        </Text>

                        <Text className="mt-2 text-sm text-slate-500">
                          {horario.hora_entrada?.slice(0, 5)}
                          {' - '}
                          {horario.hora_salida?.slice(0, 5)}
                        </Text>

                        <Text className="mt-1 text-xs text-slate-400">
                          Tolerancia:{' '}
                          {horario.tolerancia_minutos}{' '}
                          minutos
                        </Text>

                      </View>

                      {seleccionada && (
                        <Text className="ml-3 text-xl font-bold text-blue-700">
                          ✓
                        </Text>
                      )}

                    </View>

                  </Pressable>
                )
              })}

            </ScrollView>

          </View>

        </View>

      </Modal>

    </View>
  )
}
