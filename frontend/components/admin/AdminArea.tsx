import React, { useCallback, useState } from 'react'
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
} from 'react-native'

import axios from 'axios'

import {
  useFocusEffect,
  useNavigation,
} from '@react-navigation/native'

import { useAuth } from '../AuthContext'


type Area = {
  id: number
  nombre: string
  descripcion?: string | null
}


type FormularioArea = {
  nombre: string
  descripcion: string
}




export const AdminAreas = () => {

  const navigation = useNavigation<any>()

  const { token } = useAuth()


  const [areas, setAreas] = useState<Area[]>([])

  const [loading, setLoading] = useState(true)

  const [refreshing, setRefreshing] = useState(false)

  const [busqueda, setBusqueda] = useState('')


  const [modalVisible, setModalVisible] = useState(false)

  const [editando, setEditando] = useState<Area | null>(null)

  const [guardando, setGuardando] = useState(false)


  const [formulario, setFormulario] =
    useState<FormularioArea>({
      nombre: '',
      descripcion: '',
    })


  // ==========================================
  // CARGAR ÁREAS
  // ==========================================

  const cargarAreas = async () => {

    if (!token) return

    try {

      setLoading(true)

      const response = await axios.get(
        `${API_URL}/areas/`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      setAreas(
        response.data?.areas || []
      )

    } catch (error: any) {

      console.log(
        'ERROR AREAS:',
        error?.response?.data || error?.message
      )

      setAreas([])

      Alert.alert(
        'Error',
        error?.response?.data?.error ||
          'No se pudieron cargar las áreas'
      )

    } finally {

      setLoading(false)

    }
  }


  // ==========================================
  // RECARGAR AL ENTRAR A LA PANTALLA
  // ==========================================

  useFocusEffect(
    useCallback(() => {

      cargarAreas()

    }, [token])
  )


  // ==========================================
  // REFRESH
  // ==========================================

  const actualizar = async () => {

    try {

      setRefreshing(true)

      await cargarAreas()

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
      descripcion: '',
    })

  }


  const abrirCrear = () => {

    setEditando(null)

    limpiarFormulario()

    setModalVisible(true)

  }


  const abrirEditar = (area: Area) => {

    setEditando(area)

    setFormulario({
      nombre: area.nombre,
      descripcion: area.descripcion || '',
    })

    setModalVisible(true)

  }


  const cerrarModal = () => {

    if (guardando) return

    setModalVisible(false)

    setEditando(null)

    limpiarFormulario()

  }


  const actualizarCampo = (
    campo: keyof FormularioArea,
    valor: string
  ) => {

    setFormulario(prev => ({
      ...prev,
      [campo]: valor,
    }))

  }


  // ==========================================
  // CREAR / EDITAR
  // ==========================================

  const guardarArea = async () => {

    if (!token) return


    if (!formulario.nombre.trim()) {

      Alert.alert(
        'Datos incompletos',
        'El nombre del área es obligatorio.'
      )

      return
    }


    try {

      setGuardando(true)


      if (editando) {

        const data = {
          nombre: formulario.nombre.trim(),
          descripcion:
            formulario.descripcion.trim() || null,
        }


        await axios.put(
          `${API_URL}/areas/update/${editando.id}`,
          data,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
          }
        )


        Alert.alert(
          'Correcto',
          'Área actualizada correctamente'
        )

      } else {

        const data = {
          nombre: formulario.nombre.trim(),
          descripcion:
            formulario.descripcion.trim() || null,
        }


        await axios.post(
          `${API_URL}/areas/create`,
          data,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
          }
        )


        Alert.alert(
          'Correcto',
          'Área creada correctamente'
        )

      }


      setModalVisible(false)

      setEditando(null)

      limpiarFormulario()

      await cargarAreas()

    } catch (error: any) {

      console.log(
        'ERROR GUARDANDO AREA:',
        error?.response?.data || error?.message
      )


      Alert.alert(
        'Error',
        error?.response?.data?.error ||
          'No se pudo guardar el área'
      )

    } finally {

      setGuardando(false)

    }
  }


  // ==========================================
  // ELIMINAR
  // ==========================================

  const eliminarArea = (area: Area) => {
    if (!token) return;

    Alert.alert(
      'Eliminar área',
      `¿Estás seguro de que quieres eliminar el área "${area.nombre}"?`,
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
                `${API_URL}/areas/delete/${area.id}`,
                {
                  headers: {
                    Authorization: `Bearer ${token}`,
                  },
                }
              );

              Alert.alert(
                'Área eliminada',
                'El área se eliminó correctamente.'
              );

              await cargarAreas();

            } catch (error: any) {
              console.log(
                'ERROR ELIMINANDO ÁREA:',
                error?.response?.data || error?.message
              );

              Alert.alert(
                'Error',
                error?.response?.data?.error ||
                  'No se pudo eliminar el área.'
              );
            }
          },
        },
      ]
    );
  };


  // ==========================================
  // BUSQUEDA
  // ==========================================

  const areasFiltradas = areas.filter(area => {

    const texto = busqueda
      .trim()
      .toLowerCase()


    if (!texto) return true


    return (
      area.nombre
        ?.toLowerCase()
        .includes(texto) ||

      area.descripcion
        ?.toLowerCase()
        .includes(texto)
    )

  })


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
              navigation.navigate('AdminDashboard')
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
              Áreas
            </Text>

            <Text className="mt-1 text-sm text-slate-500">
              Administración de las áreas de la empresa
            </Text>

          </View>


          <View className="ml-3 rounded-2xl bg-white px-4 py-3">

            <Text className="text-center text-2xl font-bold text-blue-800">
              {areas.length}
            </Text>

            <Text className="text-center text-xs text-slate-500">
              áreas
            </Text>

          </View>

        </View>


        {/* NUEVA ÁREA */}

        <Pressable

          onPress={abrirCrear}

          className="mb-5 h-14 items-center justify-center rounded-2xl bg-blue-800"

        >

          <Text className="text-base font-bold text-white">
            + Nueva área
          </Text>

        </Pressable>


        {/* BUSCAR */}

        <View className="mb-5">

          <TextInput

            value={busqueda}

            onChangeText={setBusqueda}

            placeholder="Buscar área..."

            placeholderTextColor="#94a3b8"

            className="rounded-2xl bg-white px-5 py-4 text-slate-900"

          />

        </View>


        {/* LISTA */}

        {loading ? (

          <View className="items-center py-12">

            <ActivityIndicator
              size="large"
              color="#1e40af"
            />

            <Text className="mt-4 text-sm text-slate-500">
              Cargando áreas...
            </Text>

          </View>

        ) : areasFiltradas.length === 0 ? (

          <View className="items-center rounded-2xl bg-white px-6 py-10">

            <Text className="text-lg font-bold text-slate-800">

              {areas.length === 0
                ? 'No hay áreas'
                : 'Sin resultados'}

            </Text>


            <Text className="mt-2 text-center text-sm text-slate-500">

              {areas.length === 0
                ? 'No existen áreas registradas.'
                : 'No encontramos áreas con esa búsqueda.'}

            </Text>

          </View>

        ) : (

          <View>

            {areasFiltradas.map(area => (

              <View

                key={area.id}

                className="mb-4 rounded-2xl bg-white p-5"

              >

                {/* INFORMACIÓN */}

                <View className="flex-row items-center">

                  <View className="h-14 w-14 items-center justify-center rounded-full bg-blue-100">

                    <Text className="text-lg font-bold text-blue-800">

                      {area.nombre
                        ?.charAt(0)
                        ?.toUpperCase() || '?'}

                    </Text>

                  </View>


                  <View className="ml-3 flex-1">

                    <Text className="text-base font-bold text-slate-900">

                      {area.nombre}

                    </Text>

                    <Text className="mt-1 text-sm text-slate-500">

                      ID: {area.id}

                    </Text>

                  </View>

                </View>


                {/* DESCRIPCIÓN */}

                <View className="mt-5 border-t border-slate-100 pt-4">

                  <Text className="text-xs font-bold uppercase text-slate-500">
                    Descripción
                  </Text>

                  <Text className="mt-2 text-sm leading-5 text-slate-700">

                    {area.descripcion ||
                      'Sin descripción'}

                  </Text>

                </View>


                {/* EDITAR */}

                <Pressable

                  onPress={() =>
                    abrirEditar(area)
                  }

                  className="mt-5 h-12 items-center justify-center rounded-xl border border-blue-200 bg-blue-50"

                >

                  <Text className="font-bold text-blue-700">
                    Editar área
                  </Text>

                </Pressable>


                {/* ELIMINAR */}

                <Pressable

                  onPress={() =>
                    eliminarArea(area)
                  }

                  className="mt-3 h-12 items-center justify-center rounded-xl border border-red-200 bg-red-50"

                >

                  <Text className="font-bold text-red-600">
                    Eliminar área
                  </Text>

                </Pressable>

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

          <View className="max-h-[85%] rounded-t-3xl bg-slate-100 px-5 pb-8 pt-5">

            {/* HEADER MODAL */}

            <View className="mb-5 flex-row items-center justify-between">

              <View>

                <Text className="text-2xl font-bold text-slate-900">

                  {editando
                    ? 'Editar área'
                    : 'Nueva área'}

                </Text>


                <Text className="mt-1 text-sm text-slate-500">

                  {editando
                    ? 'Actualiza los datos del área'
                    : 'Registra una nueva área'}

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

              {/* NOMBRE */}

              <Text className="mb-2 text-sm font-bold text-slate-700">
                Nombre *
              </Text>


              <TextInput

                value={formulario.nombre}

                onChangeText={value =>
                  actualizarCampo(
                    'nombre',
                    value
                  )
                }

                placeholder="Ej. Recursos Humanos"

                placeholderTextColor="#94a3b8"

                className="mb-4 rounded-xl bg-white px-4 py-4 text-slate-900"

              />


              {/* DESCRIPCIÓN */}

              <Text className="mb-2 text-sm font-bold text-slate-700">
                Descripción
              </Text>


              <TextInput

                value={formulario.descripcion}

                onChangeText={value =>
                  actualizarCampo(
                    'descripcion',
                    value
                  )
                }

                placeholder="Descripción del área"

                placeholderTextColor="#94a3b8"

                multiline

                numberOfLines={4}

                textAlignVertical="top"

                className="mb-6 min-h-[110px] rounded-xl bg-white px-4 py-4 text-slate-900"

              />


              {/* GUARDAR */}

              <Pressable

                onPress={guardarArea}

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
                      : 'Crear área'}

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