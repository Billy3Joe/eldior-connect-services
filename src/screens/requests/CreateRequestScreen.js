import React, { useContext, useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  Platform,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as Location from 'expo-location';
import {
  collection,
  addDoc,
  doc,
  getDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../../services/firebase';
import { AuthContext } from '../../context/AuthContext';
import { COLORS } from '../../config/constants';

export default function CreateRequestScreen({ navigation }) {
  const { user } = useContext(AuthContext);

  const [profile, setProfile] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(true);

  const [eventType, setEventType] = useState('');
  const [serviceType, setServiceType] = useState('');
  const [locationText, setLocationText] = useState('');
  const [budget, setBudget] = useState('');
  const [description, setDescription] = useState('');

  const [selectedDate, setSelectedDate] = useState(new Date());
  const [dateText, setDateText] = useState('');
  const [timeText, setTimeText] = useState('');

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        if (!user) return;

        const userRef = doc(db, 'users', user.uid);
        const userSnap = await getDoc(userRef);

        if (userSnap.exists()) {
          setProfile(userSnap.data());
        }
      } catch (error) {
        console.log('Erreur récupération profil :', error);
      } finally {
        setLoadingProfile(false);
      }
    };

    fetchProfile();
  }, [user]);

  const formatDate = (date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  const formatTime = (date) => {
    const h = String(date.getHours()).padStart(2, '0');
    const min = String(date.getMinutes()).padStart(2, '0');
    return `${h}:${min}`;
  };

  const onChangeDate = (event, pickedDate) => {
    setShowDatePicker(false);

    if (pickedDate) {
      const updated = new Date(selectedDate);
      updated.setFullYear(
        pickedDate.getFullYear(),
        pickedDate.getMonth(),
        pickedDate.getDate()
      );
      setSelectedDate(updated);
      setDateText(formatDate(updated));
    }
  };

  const onChangeTime = (event, pickedTime) => {
    setShowTimePicker(false);

    if (pickedTime) {
      const updated = new Date(selectedDate);
      updated.setHours(pickedTime.getHours());
      updated.setMinutes(pickedTime.getMinutes());
      setSelectedDate(updated);
      setTimeText(formatTime(updated));
    }
  };

  const handleUseCurrentLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== 'granted') {
        Alert.alert(
          'Permission refusée',
          'La permission de localisation est nécessaire pour récupérer votre position.'
        );
        return;
      }

      const currentPosition = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = currentPosition.coords;

      let finalAddress = `Lat: ${latitude}, Lng: ${longitude}`;

      try {
        const addresses = await Location.reverseGeocodeAsync({
          latitude,
          longitude,
        });

        if (addresses.length > 0) {
          const addr = addresses[0];
          finalAddress = [
            addr.name,
            addr.street,
            addr.city,
            addr.region,
            addr.postalCode,
            addr.country,
          ]
            .filter(Boolean)
            .join(', ');
        }
      } catch (geoError) {
        console.log('Reverse geocoding indisponible :', geoError);
      }

      setLocationText(finalAddress);
    } catch (error) {
      console.log('Erreur localisation :', error);
      Alert.alert('Erreur', 'Impossible de récupérer la localisation.');
    }
  };

  const handleRedirectAfterCreate = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
      return;
    }

    if (profile?.role === 'church') {
      navigation.navigate('ChurchDashboard');
    } else if (profile?.role === 'client') {
      navigation.navigate('ClientDashboard');
    } else if (profile?.role === 'minister') {
      navigation.navigate('MinisterDashboard');
    }
  };

  const handleCreate = async () => {
    try {
      if (
        !eventType.trim() ||
        !serviceType.trim() ||
        !dateText.trim() ||
        !timeText.trim() ||
        !locationText.trim()
      ) {
        Alert.alert(
          'Champs requis',
          'Remplis le type d’événement, le service, la date, l’heure et le lieu.'
        );
        return;
      }

      if (!profile) {
        Alert.alert('Erreur', 'Profil introuvable.');
        return;
      }

      await addDoc(collection(db, 'requests'), {
        requestOwnerId: user.uid,
        requestOwnerType: profile.role,
        requestOwnerName: profile.name || user.email,
        eventType: eventType.trim(),
        serviceType: serviceType.trim(),
        date: dateText,
        time: timeText,
        location: locationText.trim(),
        budget: budget ? Number(budget) : 0,
        description: description.trim(),
        status: 'open',
        createdAt: serverTimestamp(),
      });

      Alert.alert('Succès', 'Demande publiée avec succès.');

      setEventType('');
      setServiceType('');
      setLocationText('');
      setBudget('');
      setDescription('');
      setDateText('');
      setTimeText('');
      setSelectedDate(new Date());

      handleRedirectAfterCreate();
    } catch (error) {
      console.log('Erreur création demande :', error);
      Alert.alert('Erreur', 'La demande n’a pas pu être publiée.');
    }
  };

  if (loadingProfile) {
    return (
      <View style={styles.center}>
        <Text>Chargement...</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Créer une demande</Text>

      <Text style={styles.info}>
        Demandeur : {profile?.name || user?.email} ({profile?.role})
      </Text>

      <TextInput
        placeholder="Type d’événement (Mariage, Baptême, Conférence...)"
        style={styles.input}
        value={eventType}
        onChangeText={setEventType}
      />

      <TextInput
        placeholder="Service recherché (Chantre, Batteur, Pianiste...)"
        style={styles.input}
        value={serviceType}
        onChangeText={setServiceType}
      />

      <TouchableOpacity
        style={styles.selectorButton}
        onPress={() => setShowDatePicker(true)}
      >
        <Text style={styles.selectorText}>
          {dateText ? `Date : ${dateText}` : 'Choisir une date'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.selectorButton}
        onPress={() => setShowTimePicker(true)}
      >
        <Text style={styles.selectorText}>
          {timeText ? `Heure : ${timeText}` : 'Choisir une heure'}
        </Text>
      </TouchableOpacity>

      {showDatePicker && (
        <DateTimePicker
          value={selectedDate}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={onChangeDate}
        />
      )}

      {showTimePicker && (
        <DateTimePicker
          value={selectedDate}
          mode="time"
          is24Hour={true}
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={onChangeTime}
        />
      )}

      <TextInput
        placeholder="Lieu"
        style={styles.input}
        value={locationText}
        onChangeText={setLocationText}
      />

      <TouchableOpacity
        style={styles.locationButton}
        onPress={handleUseCurrentLocation}
      >
        <Text style={styles.buttonText}>Utiliser ma position actuelle</Text>
      </TouchableOpacity>

      <TextInput
        placeholder="Budget"
        style={styles.input}
        value={budget}
        onChangeText={setBudget}
        keyboardType="numeric"
      />

      <TextInput
        placeholder="Description"
        style={[styles.input, styles.textArea]}
        value={description}
        onChangeText={setDescription}
        multiline
        numberOfLines={4}
      />

      <TouchableOpacity style={styles.publishButton} onPress={handleCreate}>
        <Text style={styles.buttonText}>Publier la demande</Text>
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
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: 20,
  },
  info: {
    marginBottom: 15,
    color: COLORS.black,
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.gray,
    borderRadius: 10,
    padding: 14,
    marginBottom: 12,
    backgroundColor: COLORS.white,
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  selectorButton: {
    borderWidth: 1,
    borderColor: COLORS.gray,
    borderRadius: 10,
    padding: 14,
    marginBottom: 12,
    backgroundColor: '#F8FAFC',
  },
  selectorText: {
    color: COLORS.black,
    fontWeight: '500',
  },
  locationButton: {
    backgroundColor: '#0F766E',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 12,
  },
  publishButton: {
    backgroundColor: COLORS.primary,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonText: {
    color: COLORS.white,
    fontWeight: '700',
  },
});