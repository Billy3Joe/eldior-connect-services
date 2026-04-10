import React, { useContext, useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../../services/firebase';
import { AuthContext } from '../../context/AuthContext';
import { COLORS } from '../../config/constants';

export default function MyRequestsScreen({ navigation }) {
  const { user } = useContext(AuthContext);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchMyRequests = async () => {
    try {
      setLoading(true);

      const q = query(
        collection(db, 'requests'),
        where('requestOwnerId', '==', user.uid)
      );

      const snapshot = await getDocs(q);

      const data = snapshot.docs.map((docItem) => ({
        id: docItem.id,
        ...docItem.data(),
      }));

      console.log('MES DEMANDES :', data);
      setRequests(data);
    } catch (error) {
      console.log('Erreur récupération demandes :', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyRequests();
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchMyRequests();
    }, [])
  );

  const renderStatus = (status) => {
    if (status === 'confirmed') {
      return <Text style={[styles.status, styles.confirmed]}>Confirmée</Text>;
    }

    if (status === 'cancelled') {
      return <Text style={[styles.status, styles.cancelled]}>Annulée</Text>;
    }

    return <Text style={[styles.status, styles.open]}>Ouverte</Text>;
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate('MyRequestDetail', { request: item })}
    >
      <Text style={styles.title}>{item.serviceType || 'Service non précisé'}</Text>
      <Text style={styles.subtitle}>{item.eventType || 'Événement non précisé'}</Text>
      <Text style={styles.text}>Lieu : {item.location || 'Non précisé'}</Text>
      <Text style={styles.text}>Date : {item.date || 'Non précisée'}</Text>
      <Text style={styles.text}>Heure : {item.time || 'Non précisée'}</Text>
      {renderStatus(item.status)}
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text>Chargement de vos demandes...</Text>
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
        ListEmptyComponent={<Text>Vous n’avez encore publié aucune demande.</Text>}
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
    marginBottom: 4,
  },
  status: {
    marginTop: 10,
    fontWeight: '700',
  },
  confirmed: {
    color: '#15803D',
  },
  cancelled: {
    color: '#B91C1C',
  },
  open: {
    color: '#D97706',
  },
});