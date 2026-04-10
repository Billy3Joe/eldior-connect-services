import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
} from 'react-native';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../../services/firebase';
import { COLORS } from '../../config/constants';

export default function ApplicationDetailScreen({ route, navigation }) {
  const application = route?.params?.application;

  if (!application) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorTitle}>Candidature introuvable</Text>
        <Text style={styles.errorText}>
          Aucune donnée de candidature n’a été transmise à cet écran.
        </Text>

        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.buttonText}>Retour</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const handleUpdateStatus = async (newStatus) => {
    try {
      const applicationRef = doc(db, 'applications', application.id);

      await updateDoc(applicationRef, {
        status: newStatus,
      });

      if (newStatus === 'accepted' && application.requestId) {
        const requestRef = doc(db, 'requests', application.requestId);

        await updateDoc(requestRef, {
          status: 'confirmed',
          selectedMinisterId: application.ministerId,
          selectedMinisterName: application.ministerName,
        });
      }

      Alert.alert(
        'Succès',
        `Candidature ${newStatus === 'accepted' ? 'acceptée' : 'refusée'}`,
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error) {
      console.log('Erreur mise à jour statut :', error);
      Alert.alert('Erreur', 'Impossible de mettre à jour la candidature.');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>
        {application.ministerName || 'Ministre inconnu'}
      </Text>
      <Text style={styles.subtitle}>
        {application.serviceType || 'Service non précisé'}
      </Text>

      <Text style={styles.label}>Événement :</Text>
      <Text style={styles.value}>{application.eventType || 'Non précisé'}</Text>

      <Text style={styles.label}>Demandeur :</Text>
      <Text style={styles.value}>
        {application.requestOwnerName || 'Inconnu'}
      </Text>

      <Text style={styles.label}>Message :</Text>
      <Text style={styles.value}>{application.message || 'Aucun message'}</Text>

      <Text style={styles.label}>Statut actuel :</Text>
      <Text style={styles.value}>{application.status || 'pending'}</Text>

      <TouchableOpacity
        style={[styles.button, styles.acceptButton]}
        onPress={() => handleUpdateStatus('accepted')}
      >
        <Text style={styles.buttonText}>Accepter</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, styles.rejectButton]}
        onPress={() => handleUpdateStatus('rejected')}
      >
        <Text style={styles.buttonText}>Refuser</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: COLORS.white,
    flexGrow: 1,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: COLORS.white,
  },
  errorTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: 10,
  },
  errorText: {
    textAlign: 'center',
    color: '#444',
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.primary,
  },
  subtitle: {
    fontSize: 18,
    marginBottom: 20,
    color: '#555',
  },
  label: {
    marginTop: 10,
    fontWeight: '700',
    color: COLORS.primary,
  },
  value: {
    marginTop: 4,
    color: '#333',
  },
  button: {
    marginTop: 20,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  acceptButton: {
    backgroundColor: '#15803D',
  },
  rejectButton: {
    backgroundColor: '#B91C1C',
  },
  backButton: {
    marginTop: 10,
    backgroundColor: COLORS.primary,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    minWidth: 140,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '700',
  },
});