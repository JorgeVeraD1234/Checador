import { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { CameraView } from 'expo-camera';
import axios from 'axios';
import { useNavigation } from '@react-navigation/native';

export const Scan = () => {
  const cameraRef = useRef<any>(null);

  const navigation = useNavigation<any>();

  // ==========================================
  // TIMEOUTS
  // ==========================================

  const timeoutRef =
    useRef<ReturnType<typeof setTimeout> | null>(null);

  const mensajeTimeoutRef =
    useRef<ReturnType<typeof setTimeout> | null>(null);

  const [procesando, setProcesando] = useState(false);

  const [mensaje, setMensaje] = useState('');

  const [tipoMensaje, setTipoMensaje] = useState<
    'exito' | 'aviso' | 'error' | ''
  >('');

  // ==========================================
  // MOSTRAR MENSAJE
  // ==========================================

  const mostrarMensaje = (
    texto: string,
    tipo: 'exito' | 'aviso' | 'error'
  ) => {
    if (mensajeTimeoutRef.current) {
      clearTimeout(mensajeTimeoutRef.current);
      mensajeTimeoutRef.current = null;
    }

    setMensaje(texto);
    setTipoMensaje(tipo);

    // La notificación desaparece después de 5 segundos
    mensajeTimeoutRef.current = setTimeout(() => {
      setMensaje('');
      setTipoMensaje('');
      mensajeTimeoutRef.current = null;
    }, 5000);
  };

  // ==========================================
  // LIMPIAR TIMEOUTS AL SALIR
  // ==========================================

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }

      if (mensajeTimeoutRef.current) {
        clearTimeout(mensajeTimeoutRef.current);
        mensajeTimeoutRef.current = null;
      }
    };
  }, []);

  // ==========================================
  // REGRESAR A HOME
  // ==========================================

  const regresarHome = () => {
    console.log('================================');
    console.log('REGRESANDO A HOME');
    console.log('================================');

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    if (mensajeTimeoutRef.current) {
      clearTimeout(mensajeTimeoutRef.current);
      mensajeTimeoutRef.current = null;
    }

    navigation.replace('Home');
  };

  // ==========================================
  // ESCANEAR ROSTRO
  // ==========================================

  const escanearRostro = async () => {
    if (procesando) {
      return;
    }

    if (!cameraRef.current) {
      mostrarMensaje(
        'La cámara no está disponible',
        'error'
      );

      return;
    }

    try {
      setProcesando(true);

      setMensaje('');
      setTipoMensaje('');

      console.log('================================');
      console.log(
        'INICIANDO RECONOCIMIENTO FACIAL'
      );
      console.log('================================');

      // ==========================================
      // ESPERAR ESTABILIZACIÓN
      // ==========================================

      await new Promise((resolve) =>
        setTimeout(resolve, 500)
      );

      // ==========================================
      // TOMAR FOTO
      // ==========================================

      const foto =
        await cameraRef.current.takePictureAsync({
          quality: 1,
          skipProcessing: false,
        });

      console.log('Foto capturada:', foto);

      if (!foto?.uri) {
        mostrarMensaje(
          'No se pudo obtener la fotografía',
          'error'
        );

        return;
      }

      console.log('URI:', foto.uri);
      console.log('Formato:', foto.format);

      console.log(
        'Dimensiones:',
        foto.width,
        'x',
        foto.height
      );

      // ==========================================
      // OBTENER BLOB
      // ==========================================

      const respuestaImagen =
        await fetch(foto.uri);

      console.log(
        'Respuesta fetch:',
        respuestaImagen.status,
        respuestaImagen.statusText
      );

      if (!respuestaImagen.ok) {
        mostrarMensaje(
          'No se pudo obtener la imagen',
          'error'
        );

        return;
      }

      const blob =
        await respuestaImagen.blob();

      console.log('================================');
      console.log('BLOB');
      console.log('Tipo:', blob.type);
      console.log('Tamaño:', blob.size);
      console.log('================================');

      if (!blob || blob.size === 0) {
        mostrarMensaje(
          'La imagen capturada está vacía',
          'error'
        );

        return;
      }

      // ==========================================
      // ARCHIVO
      // ==========================================

      const tipoImagen =
        blob.type === 'image/png'
          ? 'image/png'
          : 'image/jpeg';

      const extension =
        tipoImagen === 'image/png'
          ? 'png'
          : 'jpg';

      const archivo = new File(
        [blob],
        `rostro.${extension}`,
        {
          type: tipoImagen,
        }
      );

      console.log('================================');
      console.log('ARCHIVO');
      console.log('Nombre:', archivo.name);
      console.log('Tipo:', archivo.type);
      console.log('Tamaño:', archivo.size);
      console.log('================================');

      // ==========================================
      // FORMDATA
      // ==========================================

      const formData = new FormData();

      formData.append(
        'imagen',
        archivo
      );

      // ==========================================
      // FLASK
      // ==========================================

      const URL_FLASK =
        'http://127.0.0.1:5000/rostros/recognize';

      console.log('================================');
      console.log('ENVIANDO A FLASK');
      console.log(URL_FLASK);
      console.log('================================');

      const inicio = Date.now();

      const respuesta =
        await axios.post(
          URL_FLASK,
          formData,
          {
            headers: {
              'Content-Type':
                'multipart/form-data',
            },

            timeout: 30000,
          }
        );

      console.log(
        'Petición terminada en:',
        Date.now() - inicio,
        'ms'
      );

      const data = respuesta.data;

      console.log('================================');
      console.log('RESPUESTA FLASK');

      console.log(
        JSON.stringify(
          data,
          null,
          2
        )
      );

      console.log(
        'STATUS:',
        respuesta.status
      );

      console.log('================================');

      // ==========================================
      // ERROR DEL BACKEND
      // ==========================================

      if (data?.error) {
        console.log(
          'ERROR DEL BACKEND:',
          data.error
        );

        mostrarMensaje(
          data.error,
          'error'
        );

        return;
      }

      // ==========================================
      // ROSTRO RECONOCIDO
      // ==========================================

      if (data?.reconocido === true) {
        console.log('================================');
        console.log('ROSTRO RECONOCIDO');

        console.log(
          'Usuario:',
          data.usuario
        );

        console.log(
          'Rostro:',
          data.rostro_id
        );

        console.log(
          'Distancia:',
          data.distancia
        );

        console.log(
          'Tipo:',
          data.tipo
        );

        console.log('================================');

        // ========================================
        // MENSAJE DEVUELTO POR BACKEND
        // ========================================

        if (data.msg) {
          console.log(
            'Mensaje:',
            data.msg
          );

          mostrarMensaje(
            data.msg,
            data.tipo === 'completo'
              ? 'aviso'
              : data.tipo === 'entrada' ||
                data.tipo === 'salida'
              ? 'exito'
              : 'aviso'
          );

          // Si ya tiene entrada y salida,
          // NO regresamos automáticamente.
          if (data.tipo === 'completo') {
            return;
          }

          // Si el backend manda asistencia,
          // regresamos a Home después de 5 segundos.
          if (data.asistencia) {
            timeoutRef.current =
              setTimeout(() => {
                regresarHome();
              }, 5000);
          }

          return;
        }

        // ========================================
        // ASISTENCIA REGISTRADA
        // ========================================

        if (data.asistencia) {
          console.log('================================');
          console.log(
            'ASISTENCIA REGISTRADA'
          );

          console.log(
            'Tipo:',
            data.tipo
          );

          console.log(
            'Usuario:',
            data.usuario
          );

          console.log(
            'Asistencia:',
            data.asistencia
          );

          console.log('================================');

          // ======================================
          // ENTRADA
          // ======================================

          if (data.tipo === 'entrada') {
            mostrarMensaje(
              `¡Entrada registrada!\nBienvenido ${
                data.usuario?.nombre ?? ''
              }`,
              'exito'
            );
          }

          // ======================================
          // SALIDA
          // ======================================

          else if (data.tipo === 'salida') {
            mostrarMensaje(
              `¡Salida registrada!\nHasta luego ${
                data.usuario?.nombre ?? ''
              }`,
              'exito'
            );
          }

          // ======================================
          // RESPUESTA GENÉRICA
          // ======================================

          else {
            mostrarMensaje(
              `¡Asistencia registrada!\n${
                data.usuario?.nombre ?? ''
              }`,
              'exito'
            );
          }

          // Regresar a Home después de 5 segundos
          timeoutRef.current =
            setTimeout(() => {
              regresarHome();
            }, 5000);

          return;
        }

        // ========================================
        // ROSTRO RECONOCIDO
        // ========================================

        mostrarMensaje(
          'Rostro reconocido correctamente',
          'aviso'
        );

        return;
      }

      // ==========================================
      // ROSTRO NO RECONOCIDO
      // ==========================================

      if (data?.reconocido === false) {
        console.log(
          'ROSTRO NO RECONOCIDO'
        );

        mostrarMensaje(
          data.msg ||
            'Rostro no reconocido',
          'error'
        );

        return;
      }

      // ==========================================
      // RESPUESTA DESCONOCIDA
      // ==========================================

      console.log(
        'RESPUESTA INESPERADA:',
        data
      );

      mostrarMensaje(
        data?.msg ||
          'Respuesta inesperada del servidor',
        'error'
      );

    } catch (error: any) {
      console.log('================================');
      console.log('ERROR');
      console.log(error);
      console.log('================================');

      if (axios.isAxiosError(error)) {
        console.log(
          'Axios mensaje:',
          error.message
        );

        console.log(
          'Axios código:',
          error.code
        );

        console.log(
          'HTTP:',
          error.response?.status
        );

        console.log(
          'Respuesta:',
          error.response?.data
        );

        // ========================================
        // TIMEOUT
        // ========================================

        if (
          error.code ===
          'ECONNABORTED'
        ) {
          mostrarMensaje(
            'El reconocimiento tardó demasiado. Intenta nuevamente.',
            'error'
          );

          return;
        }

        // ========================================
        // ERROR DEL SERVIDOR
        // ========================================

        if (error.response) {
          const dataError =
            error.response.data;

          mostrarMensaje(
            dataError?.error ||
              dataError?.msg ||
              'El servidor rechazó la solicitud',
            'error'
          );

          return;
        }

        // ========================================
        // ERROR DE CONEXIÓN
        // ========================================

        if (error.request) {
          mostrarMensaje(
            'No se pudo conectar con el servidor Flask',
            'error'
          );

          return;
        }
      }

      mostrarMensaje(
        'Ocurrió un error inesperado',
        'error'
      );

    } finally {
      setProcesando(false);

      console.log('================================');
      console.log(
        'PROCESO FINALIZADO'
      );
      console.log('================================');
    }
  };

  // ==========================================
  // INTERFAZ
  // ==========================================

  return (
    <View className="flex-1 bg-black">

      {/* =====================================
          CÁMARA
      ====================================== */}

      <CameraView
        ref={cameraRef}
        style={{
          flex: 1,
        }}
        facing="front"
      />

      {/* =====================================
          MENSAJE
      ====================================== */}

      {mensaje !== '' && (
        <View
          className={`absolute left-5 right-5 top-10 rounded-2xl px-5 py-4 ${
            tipoMensaje === 'exito'
              ? 'bg-green-600'
              : tipoMensaje === 'aviso'
              ? 'bg-yellow-500'
              : 'bg-red-600'
          }`}
        >
          <Text className="text-center text-lg font-bold text-white">
            {mensaje}
          </Text>
        </View>
      )}

      {/* =====================================
          BOTONES
      ====================================== */}

      <View className="absolute bottom-10 w-full px-5">

        <View className="flex-row items-center justify-center">

          {/* =================================
              BOTÓN ESCANEAR
          ================================== */}

          <TouchableOpacity
            className={`mr-3 rounded-full px-8 py-4 ${
              procesando
                ? 'bg-gray-500'
                : 'bg-blue-600'
            }`}
            onPress={escanearRostro}
            disabled={procesando}
          >
            {procesando ? (
              <View className="flex-row items-center">

                <ActivityIndicator
                  size="small"
                  color="#ffffff"
                />

                <Text className="ml-3 text-lg font-bold text-white">
                  Procesando...
                </Text>

              </View>
            ) : (
              <Text className="text-lg font-bold text-white">
                Escanear
              </Text>
            )}
          </TouchableOpacity>

          {/* =================================
              BOTÓN REGRESAR
          ================================== */}

          <TouchableOpacity
            className="rounded-full bg-gray-700 px-8 py-4"
            onPress={regresarHome}
            disabled={procesando}
          >
            <Text className="text-lg font-bold text-white">
              Regresar
            </Text>
          </TouchableOpacity>

        </View>

      </View>

    </View>
  );
};