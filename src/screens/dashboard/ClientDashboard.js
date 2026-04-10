import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { signOut } from 'firebase/auth';
import { auth } from '../../services/firebase';
import { COLORS } from '../../config/constants';

export default function ClientDashboard({ navigation }) {
  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.log('Erreur déconnexion :', error);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Dashboard Particulier</Text>
      <Text style={styles.subtitle}>Bienvenue sur votre espace particulier.</Text>

      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate('CreateRequest')}
      >
        <Text style={styles.buttonText}>Créer une demande</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate('MyRequests')}
      >
        <Text style={styles.buttonText}>Mes demandes</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate('ApplicationList')}
      >
        <Text style={styles.buttonText}>Voir les candidatures</Text>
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
    backgroundColor: COLORS.white,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 10,
    color: COLORS.primary,
  },
  subtitle: {
    fontSize: 14,
    color: '#555',
    marginBottom: 25,
    textAlign: 'center',
  },
  button: {
    marginTop: 15,
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 10,
    minWidth: 220,
    alignItems: 'center',
  },
  logoutButton: {
    marginTop: 20,
    backgroundColor: '#444',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 10,
    minWidth: 220,
    alignItems: 'center',
  },
  buttonText: {
    color: COLORS.white,
    fontWeight: '700',
  },
});