
import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode
} from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'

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

  area: {
    id: number
    nombre: string
    descripcion: string | null
  } | null

  horario: {
    id: number
    nombre: string
    hora_entrada: string
    hora_salida: string
    tolerancia_minutos: number
  } | null
}

type AuthContextType = {
  token: string | null
  usuario: Usuario | null
  cargando: boolean
  login: (token: string, usuario: Usuario) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [token, setToken] = useState<string | null>(null)
  const [usuario, setUsuario] = useState<Usuario | null>(null)
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    cargarSesion()
  }, [])

  const cargarSesion = async () => {
    try {
      console.log("Cargando sesión...")

      const tokenGuardado = await AsyncStorage.getItem("token")
      const usuarioGuardado = await AsyncStorage.getItem("usuario")

      if (tokenGuardado && usuarioGuardado) {
        const usuarioParseado: Usuario = JSON.parse(usuarioGuardado)

        setToken(tokenGuardado)
        setUsuario(usuarioParseado)

        console.log("Sesión encontrada")
        console.log("Usuario:", usuarioParseado)
      } else {
        console.log("No existe una sesión guardada")
      }
    } catch (error) {
      console.log("Error al cargar sesión:", error)
    } finally {
      setCargando(false)
    }
  }

  const login = async (
    nuevoToken: string,
    nuevoUsuario: Usuario
  ) => {
    try {
      await AsyncStorage.setItem("token", nuevoToken)
      await AsyncStorage.setItem(
        "usuario",
        JSON.stringify(nuevoUsuario)
      )

      setToken(nuevoToken)
      setUsuario(nuevoUsuario)

      console.log("Sesión iniciada correctamente")
    } catch (error) {
      console.log("Error al guardar sesión:", error)
      throw error
    }
  }

  const logout = async () => {
    try {
      await AsyncStorage.removeItem("token")
      await AsyncStorage.removeItem("usuario")

      setToken(null)
      setUsuario(null)

      console.log("Sesión cerrada correctamente")
    } catch (error) {
      console.log("Error al cerrar sesión:", error)
      throw error
    }
  }

  return (
    <AuthContext.Provider
      value={{
        token,
        usuario,
        cargando,
        login,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error(
      "useAuth debe utilizarse dentro de AuthProvider"
    )
  }

  return context
}

