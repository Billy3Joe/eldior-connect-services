import React, { useContext, useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, Text, ActivityIndicator } from 'react-native';
import { doc, getDoc } from 'firebase/firestore';

import { AuthContext } from '../context/AuthContext';
import { db } from '../services/firebase';

import AuthNavigator from './AuthNavigator';

// Dashboards
import ChurchDashboard from '../screens/dashboard/ChurchDashboard';
import ClientDashboard from '../screens/dashboard/ClientDashboard';
import MinisterDashboard from '../screens/dashboard/MinisterDashboard';

// Requests
import CreateRequestScreen from '../screens/requests/CreateRequestScreen';
import RequestListScreen from '../screens/requests/RequestListScreen';
import RequestDetailScreen from '../screens/requests/RequestDetailScreen';
import MyRequestsScreen from '../screens/requests/MyRequestsScreen';
import MyRequestDetailScreen from '../screens/requests/MyRequestDetailScreen';

// Applications
import ApplicationListScreen from '../screens/applications/ApplicationListScreen';
import ApplicationDetailScreen from '../screens/applications/ApplicationDetailScreen';
import MyApplicationsScreen from '../screens/applications/MyApplicationsScreen';

const Stack = createNativeStackNavigator();

function LoadingScreen() {
  return (
    <View
      style={{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <ActivityIndicator size="large" />
      <Text style={{ marginTop: 10 }}>Chargement...</Text>
    </View>
  );
}

function RoleErrorScreen() {
  return (
    <View
      style={{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
      }}
    >
      <Text style={{ fontSize: 18, fontWeight: '700', marginBottom: 10 }}>
        Rôle introuvable
      </Text>
      <Text style={{ textAlign: 'center' }}>
        Impossible de charger le bon espace utilisateur.
      </Text>
    </View>
  );
}

function MainStack({ role }) {
  return (
    <Stack.Navigator>
      {role === 'church' && (
        <>
          <Stack.Screen
            name="ChurchDashboard"
            component={ChurchDashboard}
            options={{ title: 'Dashboard Église' }}
          />
          <Stack.Screen
            name="CreateRequest"
            component={CreateRequestScreen}
            options={{ title: 'Créer une demande' }}
          />
          <Stack.Screen
            name="ApplicationList"
            component={ApplicationListScreen}
            options={{ title: 'Candidatures reçues' }}
          />
          <Stack.Screen
            name="ApplicationDetail"
            component={ApplicationDetailScreen}
            options={{ title: 'Détail candidature' }}
          />
          <Stack.Screen
            name="MyRequests"
            component={MyRequestsScreen}
            options={{ title: 'Mes demandes' }}
          />
          <Stack.Screen
            name="MyRequestDetail"
            component={MyRequestDetailScreen}
            options={{ title: 'Détail de ma demande' }}
          />
        </>
      )}

      {role === 'client' && (
        <>
          <Stack.Screen
            name="ClientDashboard"
            component={ClientDashboard}
            options={{ title: 'Dashboard Particulier' }}
          />
          <Stack.Screen
            name="CreateRequest"
            component={CreateRequestScreen}
            options={{ title: 'Créer une demande' }}
          />
          <Stack.Screen
            name="ApplicationList"
            component={ApplicationListScreen}
            options={{ title: 'Candidatures reçues' }}
          />
          <Stack.Screen
            name="ApplicationDetail"
            component={ApplicationDetailScreen}
            options={{ title: 'Détail candidature' }}
          />
          <Stack.Screen
            name="MyRequests"
            component={MyRequestsScreen}
            options={{ title: 'Mes demandes' }}
          />
          <Stack.Screen
            name="MyRequestDetail"
            component={MyRequestDetailScreen}
            options={{ title: 'Détail de ma demande' }}
          />
        </>
      )}

      {role === 'minister' && (
        <>
          <Stack.Screen
            name="MinisterDashboard"
            component={MinisterDashboard}
            options={{ title: 'Dashboard Ministre' }}
          />
          <Stack.Screen
            name="RequestList"
            component={RequestListScreen}
            options={{ title: 'Demandes disponibles' }}
          />
          <Stack.Screen
            name="RequestDetail"
            component={RequestDetailScreen}
            options={{ title: 'Détail de la demande' }}
          />
          <Stack.Screen
            name="MyApplications"
            component={MyApplicationsScreen}
            options={{ title: 'Mes candidatures' }}
          />
        </>
      )}

      {!role && (
        <Stack.Screen
          name="RoleError"
          component={RoleErrorScreen}
          options={{ title: 'Erreur' }}
        />
      )}
    </Stack.Navigator>
  );
}

export default function AppNavigator() {
  const { user, authLoading } = useContext(AuthContext);
  const [role, setRole] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);

  useEffect(() => {
    const fetchUserRole = async () => {
      if (!user) {
        setRole(null);
        setProfileLoading(false);
        return;
      }

      try {
        setProfileLoading(true);

        const userRef = doc(db, 'users', user.uid);
        const userSnap = await getDoc(userRef);

        if (userSnap.exists()) {
          const userData = userSnap.data();
          const cleanRole = (userData.role || '').trim().toLowerCase();

          console.log('ROLE FIRESTORE :', cleanRole);
          setRole(cleanRole);
        } else {
          console.log('Aucun profil trouvé');
          setRole(null);
        }
      } catch (error) {
        console.log('Erreur récupération rôle :', error);
        setRole(null);
      } finally {
        setProfileLoading(false);
      }
    };

    fetchUserRole();
  }, [user]);

  if (authLoading || profileLoading) {
    return <LoadingScreen />;
  }

  return (
    <NavigationContainer>
      {!user ? <AuthNavigator /> : <MainStack role={role} />}
    </NavigationContainer>
  );
}