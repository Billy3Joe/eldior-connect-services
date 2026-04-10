import React, { useEffect, useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../../services/firebase';
import { COLORS } from '../../config/constants';

export default function RequestListScreen({ navigation }) {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchRequests = async () => {
    try {
      setLoading(true);

      const snapshot = await getDocs(collection(db, 'requests'));

      const data = snapshot.docs
        .map((docItem) => ({
          id: docItem.id,
          ...docItem.data(),
        }))
        .filter((item) => item.status !== 'confirmed' && item.status !== 'cancelled');

      console.log('DEMANDES DISPONIBLES :', data);
      setRequests(data);
    } catch (error) {
      console.log('Erreur récupération demandes :', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchRequests();
    }, [])
  );

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate('RequestDetail', { request: item })}
    >
      <Text style={styles.title}>
        {item.serviceType || 'Service non précisé'}
      </Text>

      <Text style={styles.subtitle}>
        {item.eventType || 'Événement non précisé'}
      </Text>

      <Text style={styles.text}>
        Lieu : {item.location || 'Non précisé'}
      </Text>

      <Text style={styles.text}>
        Date : {item.date || 'Non précisée'}
      </Text>

      <Text style={styles.text}>
        Heure : {item.time || 'Non précisée'}
      </Text>

      <Text style={styles.text}>
        Demandeur : {item.requestOwnerName || 'Inconnu'}
      </Text>

      <Text style={styles.status}>
        Statut : {item.status || 'open'}
      </Text>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text>Chargement des demandes...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={requests}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={
          requests.length === 0 ? styles.emptyContainer : styles.listContainer
        }
        ListEmptyComponent={<Text>Aucune demande disponible.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
    padding: 15,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContainer: {
    paddingBottom: 20,
  },
  card: {
    backgroundColor: '#F8FAFC',
    padding: 15,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.gray,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.primary,
  },
  subtitle: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 8,
    color: '#444',
  },
  text: {
    fontSize: 14,
    marginBottom: 3,
  },
  status: {
    marginTop: 8,
    fontWeight: '700',
    color: '#0F766E',
  },
});