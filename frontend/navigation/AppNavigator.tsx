import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { Register } from '../components/user/Register';
import { Login } from '../components/user/Login';
import { Home } from '../components/user/Home';
import { Dashboard } from '../components/user/UserDashboard';
import { ScanRegister } from '../components/ScanRegister';
import { UserAttendance } from "../components/user/UserAttendance"
import { UserVacations } from "../components/user/UserVacations"

import { AdminDashboard } from '../components/admin/AdminDashboard';
import { AdminAttendance } from '../components/admin/AdminAttendance';
import { AdminAttendanceHistory } from '../components/admin/AdminAttendanceHistory';
import { AdminSchedules } from '../components/admin/AdminSchedules';
import { AdminUsers } from '../components/admin/AdminUsers';
import { AdminVacations } from '../components/admin/AdminVacations';
import { AdminAreas } from "../components/admin/AdminArea"

import { Scan } from '../components/Scan';

import { useAuth } from '../components/AuthContext';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {

  const {
    token,
    usuario,
    cargando
  } = useAuth();

  // ==========================================
  // CARGANDO SESIÓN
  // ==========================================

  if (cargando) {
    return null;
  }

  // ==========================================
  // USUARIO NO AUTENTICADO
  // ==========================================

  if (!token || !usuario) {

    return (
      <Stack.Navigator>

        <Stack.Screen
          name="Home"
          component={Home}
          options={{
            headerShown: false
          }}
        />

        <Stack.Screen
          name="Scan"
          component={Scan}
          options={{
            headerShown: false
          }}
        />

        <Stack.Screen
          name="ScanRegister"
          component={ScanRegister}
          options={{
            headerShown: false
          }}
        />

        <Stack.Screen
          name="Login"
          component={Login}
          options={{
            headerShown: false
          }}
        />

        <Stack.Screen
          name="Register"
          component={Register}
          options={{
            title: 'Crear usuario',
            headerStyle: {
              backgroundColor: '#1e40af'
            },
            headerTintColor: '#ffffff'
          }}
        />

      </Stack.Navigator>
    );
  }

  // ==========================================
  // ADMINISTRADOR
  // ==========================================

  if (usuario.rol === 'Administrador') {

    return (
      <Stack.Navigator
        initialRouteName="AdminDashboard"
      >

        <Stack.Screen
          name="AdminDashboard"
          component={AdminDashboard}
          options={{
            headerShown: false
          }}
        />

        <Stack.Screen
          name="AdminAreas"
          component={AdminAreas}
          options={{
            headerShown: false
          }}
        />

        <Stack.Screen
          name="AdminAttendance"
          component={AdminAttendance}
          options={{
            headerShown: false
          }}
        />

        <Stack.Screen
          name="ScanRegister"
          component={ScanRegister}
          options={{
            headerShown: false
          }}
        />

        <Stack.Screen
          name="AdminAttendanceHistory"
          component={AdminAttendanceHistory}
          options={{
            headerShown: false
          }}
        />

        <Stack.Screen
          name="AdminSchedules"
          component={AdminSchedules}
          options={{
            headerShown: false
          }}
        />

        <Stack.Screen
          name="AdminUsers"
          component={AdminUsers}
          options={{
            headerShown: false
          }}
        />

        <Stack.Screen
          name="AdminVacations"
          component={AdminVacations}
          options={{
            headerShown: false
          }}
        />

        <Stack.Screen
          name="Scan"
          component={Scan}
          options={{
            headerShown: false
          }}
        />

      </Stack.Navigator>
    );
  }

  // ==========================================
  // USUARIO NORMAL
  // ==========================================

  return (
    <Stack.Navigator
      initialRouteName="Dashboard"
    >

      <Stack.Screen
        name="Dashboard"
        component={Dashboard}
        options={{
          headerShown: false
        }}
      />

      <Stack.Screen
        name="UserVacations"
        component={UserVacations}
        options={{
          headerShown: false
        }}
      />

      <Stack.Screen
        name="UserAttendance"
        component={UserAttendance}
        options={{
          headerShown: false
        }}
      />

      <Stack.Screen
        name="Scan"
        component={Scan}
        options={{
          headerShown: false
        }}
      />

    </Stack.Navigator>
  );
}