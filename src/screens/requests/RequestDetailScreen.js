import React, { useContext, useEffect, useState } from 'react';
import {
  ScrollView,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  View,
  ActivityIndicator,
} from 'react-native';
import {
  collection,
  addDoc,
  serverTimestamp,
  query,
  where,
  getDocs,
} from 'firebase/firestore';
import { db } from '../../services/firebase';
import { AuthContext } from '../../context/AuthContext';
import { COLORS } from '../../config/constants';

export default function RequestDetailScreen({ route, navigation }) {
  const request = route?.params?.request;
  const { user } = useContext(AuthContext);

  const [alreadyApplied, setAlreadyApplied] = useState(false);
  const [checkingApplication, setCheckingApplication] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  if (!request) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorTitle}>Demande introuvable</Text>
        <Text style={styles.errorText}>
          Aucune donnée de demande n’a été transmise à cet écran.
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

  // ✅ On ferme seulement si confirmé ou annulé
  const isClosed = request.status === 'confirmed' || request.status === 'cancelled';

  useEffect(() => {
    const checkIfAlreadyApplied = async () => {
      try {
        if (!user?.uid || !request?.id) {
          setCheckingApplication(false);
          return;
        }

        const q = query(
          collection(db, 'applications'),
          where('requestId', '==', request.id),
          where('ministerId', '==', user.uid)
        );

        const snapshot = await getDocs(q);
        setAlreadyApplied(!snapshot.empty);
      } catch (error) {
        console.log('Erreur vérification candidature :', error);
      } finally {
        setCheckingApplication(false);
      }
    };

    checkIfAlreadyApplied();
  }, [user, request]);

  const handleApply = async () => {
    try {
      if (alreadyApplied || submitting || isClosed) return;

      setSubmitting(true);

      await addDoc(collection(db, 'applications'), {
        requestId: request.id,
        requestOwnerId: request.requestOwnerId,
        requestOwnerName: request.requestOwnerName,
        ministerId: user.uid,
        ministerName: user.email,
        serviceType: request.serviceType,
        eventType: request.eventType,
        message: 'Je suis disponible pour ce service.',
        status: 'pending',
        createdAt: serverTimestamp(),
      });

      setAlreadyApplied(true);

      Alert.alert('Succès', 'Candidature envoyée', [
        {
          text: 'OK',
          onPress: () => navigation.navigate('MinisterDashboard'),
        },
      ]);
    } catch (error) {
      console.log('Erreur candidature :', error);
      Alert.alert('Erreur', 'Impossible de postuler');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>{request.serviceType || 'Service non précisé'}</Text>
      <Text style={styles.subtitle}>{request.eventType || 'Événement non précisé'}</Text>

      <Text style={styles.label}>Demandeur :</Text>
      <Text style={styles.value}>{request.requestOwnerName || 'Inconnu'}</Text>

      <Text style={styles.label}>Type de demandeur :</Text>
      <Text style={styles.value}>{request.requestOwnerType || 'Non précisé'}</Text>

      <Text style={styles.label}>Date :</Text>
      <Text style={styles.value}>{request.date || 'Non précisée'}</Text>

      <Text style={styles.label}>Heure :</Text>
      <Text style={styles.value}>{request.time || 'Non précisée'}</Text>

      <Text style={styles.label}>Lieu :</Text>
      <Text style={styles.value}>{request.location || 'Non précisé'}</Text>

      <Text style={styles.label}>Budget :</Text>
      <Text style={styles.value}>
        {request.budget ? `${request.budget} €` : 'Non précisé'}
      </Text>

      <Text style={styles.label}>Description :</Text>
      <Text style={styles.value}>
        {request.description ? request.description : 'Aucune description'}
      </Text>

      <Text style={styles.label}>Statut :</Text>
      <Text style={styles.value}>{request.status || 'open'}</Text>

      {checkingApplication ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="small" color={COLORS.primary} />
          <Text style={styles.loadingText}>Vérification de la candidature...</Text>
        </View>
      ) : (
        <TouchableOpacity
          style={[
            styles.button,
            (alreadyApplied || submitting || isClosed) && styles.disabledButton,
          ]}
          onPress={handleApply}
          disabled={alreadyApplied || submitting || isClosed}
        >
          <Text style={styles.buttonText}>
            {isClosed
              ? 'Demande déjà attribuée'
              : alreadyApplied
              ? 'Déjà postulé'
              : submitting
              ? 'Envoi en cours...'
              : 'Postuler'}
          </Text>
        </TouchableOpacity>
      )}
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
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#555',
    marginBottom: 20,
  },
  label: {
    fontWeight: '700',
    marginTop: 10,
    color: COLORS.primary,
  },
  value: {
    fontSize: 15,
    marginTop: 4,
    color: '#333',
  },
  button: {
    marginTop: 30,
    backgroundColor: COLORS.primary,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  disabledButton: {
    backgroundColor: '#9CA3AF',
  },
  buttonText: {
    color: COLORS.white,
    fontWeight: '700',
  },
  loadingBox: {
    marginTop: 30,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 8,
    color: '#555',
  },
  backButton: {
    marginTop: 10,
    backgroundColor: COLORS.primary,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    minWidth: 140,
  },
});