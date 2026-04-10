import React, { useContext, useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../../services/firebase';
import { AuthContext } from '../../context/AuthContext';
import { COLORS } from '../../config/constants';

export default function ApplicationListScreen({ navigation }) {
  const { user } = useContext(AuthContext);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchApplications = async () => {
    try {
      setLoading(true);

      const q = query(
        collection(db, 'applications'),
        where('requestOwnerId', '==', user.uid)
      );

      const snapshot = await getDocs(q);

      const data = snapshot.docs.map((docItem) => ({
        id: docItem.id,
        ...docItem.data(),
      }));

      console.log('CANDIDATURES RÉCUPÉRÉES :', data);
      setApplications(data);
    } catch (error) {
      console.log('Erreur récupération candidatures :', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchApplications();
    }, [])
  );

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => {
        console.log('CANDIDATURE CLIQUÉE :', item);
        navigation.navigate('ApplicationDetail', { application: item });
      }}
    >
      <Text style={styles.title}>{item.ministerName || 'Ministre inconnu'}</Text>
      <Text style={styles.subtitle}>
        {item.serviceType || 'Service non précisé'}
      </Text>
      <Text style={styles.text}>Événement : {item.eventType || 'Non précisé'}</Text>
      <Text style={styles.text}>
        Demandeur : {item.requestOwnerName || 'Inconnu'}
      </Text>
      <Text style={styles.status}>Statut : {item.status || 'pending'}</Text>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text>Chargement des candidatures...</Text>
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
        ListEmptyComponent={<Text>Aucune candidature reçue.</Text>}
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