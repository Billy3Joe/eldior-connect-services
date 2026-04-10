import React, { useContext, useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../../services/firebase';
import { AuthContext } from '../../context/AuthContext';
import { COLORS } from '../../config/constants';

export default function MyApplicationsScreen() {
  const { user } = useContext(AuthContext);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchMyApplications = async () => {
    try {
      setLoading(true);

      const q = query(
        collection(db, 'applications'),
        where('ministerId', '==', user.uid)
      );

      const snapshot = await getDocs(q);

      const data = snapshot.docs.map((docItem) => ({
        id: docItem.id,
        ...docItem.data(),
      }));

      console.log('MES CANDIDATURES :', data);
      setApplications(data);
    } catch (error) {
      console.log('Erreur récupération mes candidatures :', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyApplications();
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchMyApplications();
    }, [])
  );

  const renderStatus = (status) => {
    if (status === 'accepted') {
      return <Text style={[styles.status, styles.accepted]}>Acceptée</Text>;
    }

    if (status === 'rejected') {
      return <Text style={[styles.status, styles.rejected]}>Refusée</Text>;
    }

    return <Text style={[styles.status, styles.pending]}>En attente</Text>;
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <Text style={styles.title}>{item.serviceType || 'Service non précisé'}</Text>
      <Text style={styles.subtitle}>{item.eventType || 'Événement non précisé'}</Text>
      <Text style={styles.text}>
        Demandeur : {item.requestOwnerName || 'Inconnu'}
      </Text>
      <Text style={styles.text}>
        Message : {item.message || 'Aucun message'}
      </Text>
      {renderStatus(item.status)}
    </View>
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text>Chargement de vos candidatures...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={applications}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={
          applications.length === 0 ? styles.emptyContainer : styles.listContainer
        }
        ListEmptyComponent={<Text>Vous n’avez encore postulé à aucune demande.</Text>}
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
  accepted: {
    color: '#15803D',
  },
  rejected: {
    color: '#B91C1C',
  },
  pending: {
    color: '#D97706',
  },
});