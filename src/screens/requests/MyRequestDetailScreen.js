import React from 'react';
import { ScrollView, Text, StyleSheet } from 'react-native';
import { COLORS } from '../../config/constants';

export default function MyRequestDetailScreen({ route }) {
  const request = route?.params?.request;

  if (!request) {
    return (
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Demande introuvable</Text>
      </ScrollView>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>{request.serviceType || 'Service non précisé'}</Text>
      <Text style={styles.subtitle}>{request.eventType || 'Événement non précisé'}</Text>

      <Text style={styles.label}>Lieu :</Text>
      <Text style={styles.value}>{request.location || 'Non précisé'}</Text>

      <Text style={styles.label}>Date :</Text>
      <Text style={styles.value}>{request.date || 'Non précisée'}</Text>

      <Text style={styles.label}>Heure :</Text>
      <Text style={styles.value}>{request.time || 'Non précisée'}</Text>

      <Text style={styles.label}>Budget :</Text>
      <Text style={styles.value}>
        {request.budget ? `${request.budget} €` : 'Non précisé'}
      </Text>

      <Text style={styles.label}>Description :</Text>
      <Text style={styles.value}>
        {request.description || 'Aucune description'}
      </Text>

      <Text style={styles.label}>Statut :</Text>
      <Text style={styles.value}>{request.status || 'open'}</Text>

      <Text style={styles.label}>Ministre sélectionné :</Text>
      <Text style={styles.value}>
        {request.selectedMinisterName || 'Aucun pour le moment'}
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: COLORS.white,
    flexGrow: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.primary,
  },
  subtitle: {
    fontSize: 18,
    color: '#555',
    marginBottom: 20,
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
});