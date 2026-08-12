import { useRef, useState } from 'react'

import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native'

import { CameraView } from 'expo-camera'

import axios from 'axios'

import {
  useNavigation,
  useRoute,
  useIsFocused,
} from '@react-navigation/native'

import { useAuth } from './AuthContext'


export const ScanRegister = () => {

  // ==========================================
  // REFERENCIAS
  // ==========================================

  const cameraRef = useRef<any>(null)

  const navigation = useNavigation<any>()

  const route = useRoute<any>()

  const { token } = useAuth()

  // ==========================================
  // SABER SI LA PANTALLA ESTÁ ACTIVA
  // ==========================================

  const isFocused = useIsFocused()

  // ==========================================
  // DATOS DEL USUARIO
  // ==========================================

  const usuarioId = route.params?.usuarioId

  // ==========================================
  // ESTADOS
  // ==========================================

  const [procesando, setProcesando] =
    useState(false)

  const [mensaje, setMensaje] =
    useState('')


  // ==========================================
  // REGISTRAR ROSTRO
  // ==========================================

  const registrarRostro = async () => {

    if (procesando) {
      return
    }

    if (!usuarioId) {

      setMensaje(
        'No se recibió el ID del usuario'
      )

      return
    }

    if (!cameraRef.current) {

      setMensaje(
        'La cámara no está disponible'
      )

      return
    }

    try {

      setProcesando(true)

      setMensaje('')

      console.log('================================')
      console.log('REGISTRO DE ROSTRO')
      console.log('================================')

      console.log(
        'Usuario ID:',
        usuarioId
      )

      // ==========================================
      // ESPERAR A QUE LA CÁMARA SE ESTABILICE
      // ==========================================

      await new Promise((resolve) =>
        setTimeout(resolve, 500)
      )


      // ==========================================
      // TOMAR FOTO
      // ==========================================

      console.log(
        'Tomando fotografía...'
      )

      const foto =
        await cameraRef.current.takePictureAsync({
          quality: 1,
          skipProcessing: false,
        })


      console.log(
        'Foto capturada:',
        foto
      )


      if (!foto?.uri) {

        setMensaje(
          'No se pudo obtener la fotografía'
        )

        return
      }


      // ==========================================
      // OBTENER ARCHIVO
      // ==========================================

      console.log(
        'Obteniendo archivo de imagen...'
      )

      const respuestaImagen =
        await fetch(foto.uri)


      if (!respuestaImagen.ok) {

        setMensaje(
          'No se pudo obtener la imagen'
        )

        return
      }


      const blob =
        await respuestaImagen.blob()


      if (!blob || blob.size === 0) {

        setMensaje(
          'La imagen capturada está vacía'
        )

        return
      }


      console.log(
        'Tipo imagen:',
        blob.type
      )

      console.log(
        'Tamaño:',
        blob.size
      )


      // ==========================================
      // CREAR ARCHIVO
      // ==========================================

      const tipoImagen =
        blob.type === 'image/png'
          ? 'image/png'
          : 'image/jpeg'


      const extension =
        tipoImagen === 'image/png'
          ? 'png'
          : 'jpg'


      const archivo = new File(
        [blob],
        `rostro.${extension}`,
        {
          type: tipoImagen,
        }
      )


      console.log(
        'Archivo creado:',
        archivo.name
      )


      // ==========================================
      // FORMDATA
      // ==========================================

      const formData =
        new FormData()


      formData.append(
        'usuario_id',
        String(usuarioId)
      )


      formData.append(
        'imagen',
        archivo as any
      )


      console.log('================================')
      console.log('ENVIANDO REGISTRO FACIAL')
      console.log('================================')

      console.log(
        'Usuario:',
        usuarioId
      )

      console.log(
        'Archivo:',
        archivo.name
      )


      // ==========================================
      // API
      // ==========================================

      const API =
        'http://127.0.0.1:5000'


      // ==========================================
      // ENVIAR AL BACKEND
      // ==========================================

      const response =
        await axios.post(
          `${API}/rostros/register`,
          formData,
          {
            headers: {
              Authorization:
                `Bearer ${token}`,

              'Content-Type':
                'multipart/form-data',
            },

            timeout: 60000,
          }
        )


      console.log('================================')

      console.log(
        'RESPUESTA REGISTRO FACIAL:'
      )

      console.log(
        response.data
      )

      console.log('================================')


      const data =
        response.data


      // ==========================================
      // ERROR DEL BACKEND
      // ==========================================

      if (data?.error) {

        console.log(
          'ERROR DEL BACKEND:',
          data.error
        )

        setMensaje(
          data.error
        )

        return
      }


      // ==========================================
      // REGISTRO EXITOSO
      // ==========================================

      if (data?.msg) {

        console.log('================================')
        console.log(
          'ROSTRO REGISTRADO CORRECTAMENTE'
        )
        console.log('================================')

        console.log(
          'Regresando a AdminUsers...'
        )


        // ========================================
        // REGRESAR A ADMINUSERS
        // ========================================

        navigation.replace(
          'AdminUsers'
        )


        return
      }


      // ==========================================
      // RESPUESTA INESPERADA
      // ==========================================

      setMensaje(
        'El servidor devolvió una respuesta inesperada'
      )

    } catch (error: any) {

      console.log('================================')

      console.log(
        'ERROR REGISTRANDO ROSTRO'
      )

      console.log(
        error
      )

      console.log('================================')


      // ==========================================
      // ERROR AXIOS
      // ==========================================

      if (axios.isAxiosError(error)) {

        console.log(
          'STATUS:',
          error.response?.status
        )

        console.log(
          'DATA:',
          error.response?.data
        )


        // ========================================
        // TIMEOUT
        // ========================================

        if (
          error.code ===
          'ECONNABORTED'
        ) {

          setMensaje(
            'El registro tardó demasiado. Intenta nuevamente.'
          )

          return
        }


        // ========================================
        // RESPUESTA DEL SERVIDOR
        // ========================================

        if (error.response) {

          setMensaje(
            error.response.data?.error ||
            error.response.data?.msg ||
            'El servidor rechazó la solicitud'
          )

          return
        }


        // ========================================
        // NO HAY RESPUESTA
        // ========================================

        if (error.request) {

          setMensaje(
            'No se pudo conectar con el servidor Flask'
          )

          return
        }
      }


      // ==========================================
      // ERROR DESCONOCIDO
      // ==========================================

      setMensaje(
        'Ocurrió un error inesperado'
      )

    } finally {

      setProcesando(false)

    }
  }


  // ==========================================
  // RENDER
  // ==========================================

  return (

    <View className="flex-1 bg-black">

      {/* ======================================
          CÁMARA
          ====================================== */}

      {isFocused && (

        <CameraView
          ref={cameraRef}
          style={{ flex: 1 }}
          facing="front"
        />

      )}


      {/* ======================================
          INFORMACIÓN
          ====================================== */}

      <View className="absolute left-5 right-5 top-10 rounded-2xl bg-black/60 px-5 py-4">

        <Text className="text-center text-lg font-bold text-white">

          Registro facial

        </Text>


        <Text className="mt-1 text-center text-sm text-slate-300">

          Coloca el rostro dentro de la cámara

        </Text>

      </View>


      {/* ======================================
          MENSAJE DE ERROR
          ====================================== */}

      {mensaje !== '' && (

        <View className="absolute left-5 right-5 top-32 rounded-2xl bg-red-600 px-5 py-4">

          <Text className="text-center text-base font-bold text-white">

            {mensaje}

          </Text>

        </View>

      )}


      {/* ======================================
          BOTÓN
          ====================================== */}

      <View className="absolute bottom-10 w-full items-center">

        <TouchableOpacity
          className={`rounded-full px-8 py-4 ${
            procesando
              ? 'bg-gray-500'
              : 'bg-blue-600'
          }`}
          onPress={registrarRostro}
          disabled={procesando}
        >

          {procesando ? (

            <View className="flex-row items-center">

              <ActivityIndicator
                size="small"
                color="#ffffff"
              />

              <Text className="ml-3 text-lg font-bold text-white">

                Registrando rostro...

              </Text>

            </View>

          ) : (

            <Text className="text-lg font-bold text-white">

              Registrar rostro

            </Text>

          )}

        </TouchableOpacity>

      </View>

    </View>
  )
}