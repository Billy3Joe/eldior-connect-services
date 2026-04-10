import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { signOut } from 'firebase/auth';
import { auth } from '../../services/firebase';

export default function MinisterDashboard({ navigation }) {
  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.log('Erreur déconnexion :', error);
    }
  };

  const handleGoToRequests = () => {
    console.log('NAVIGATE -> RequestList');
    navigation.navigate('RequestList');
  };

  const handleGoToMyApplications = () => {
    console.log('NAVIGATE -> MyApplications');
    console.log('ROUTES DISPONIBLES :', navigation.getState()?.routeNames);
    navigation.navigate('MyApplications');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Dashboard Ministre</Text>
      <Text>Bienvenue sur votre espace ministre.</Text>

      <TouchableOpacity style={styles.button} onPress={handleGoToRequests}>
        <Text style={styles.buttonText}>Voir les demandes</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.button} onPress={handleGoToMyApplications}>
        <Text style={styles.buttonText}>Mes candidatures</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.buttonText}>Se déconnecter</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 10,
  },
  button: {
    marginTop: 20,
    backgroundColor: '#1E3A8A',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  logoutButton: {
    marginTop: 15,
    backgroundColor: '#444',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '700',
  },
});