import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../../services/firebase';
import { COLORS, ROLES } from '../../config/constants';

export default function RegisterScreen() {
  const [name, setName] = useState('');
  const [role, setRole] = useState(ROLES.CHURCH);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleRegister = async () => {
    try {
      setError('');
      const userCredential = await createUserWithEmailAndPassword(auth, email.trim(), password);
      const uid = userCredential.user.uid;

      await setDoc(doc(db, 'users', uid), {
        name,
        email: email.trim(),
        role,
        photoURL: '',
        createdAt: serverTimestamp(),
      });
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Créer un compte</Text>

      <TextInput
        placeholder="Nom"
        style={styles.input}
        value={name}
        onChangeText={setName}
      />

      <Text style={styles.label}>Choisissez votre rôle :</Text>

      <TouchableOpacity
        style={[styles.roleButton, role === ROLES.CHURCH && styles.roleSelected]}
        onPress={() => setRole(ROLES.CHURCH)}
      >
        <Text style={styles.roleText}>Je suis une Église</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.roleButton, role === ROLES.CLIENT && styles.roleSelected]}
        onPress={() => setRole(ROLES.CLIENT)}
      >
        <Text style={styles.roleText}>Je suis un Particulier</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.roleButton, role === ROLES.MINISTER && styles.roleSelected]}
        onPress={() => setRole(ROLES.MINISTER)}
      >
        <Text style={styles.roleText}>Je suis un Ministre</Text>
      </TouchableOpacity>

      <TextInput
        placeholder="Email"
        style={styles.input}
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
      />

      <TextInput
        placeholder="Mot de passe"
        style={styles.input}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      {!!error && <Text style={styles.error}>{error}</Text>}

      <TouchableOpacity style={styles.button} onPress={handleRegister}>
        <Text style={styles.buttonText}>S'inscrire</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: COLORS.white },
  title: { fontSize: 24, fontWeight: '700', textAlign: 'center', marginBottom: 30, color: COLORS.primary },
  input: {
    borderWidth: 1,
    borderColor: COLORS.gray,
    borderRadius: 10,
    padding: 14,
    marginBottom: 15,
  },
  roleButton: {
    borderWidth: 1,
    borderColor: COLORS.gray,
    borderRadius: 10,
    padding: 14,
    marginBottom: 10,
    alignItems: 'center',
  },
  roleSelected: {
    borderColor: COLORS.gold,
    backgroundColor: '#FFF8E6',
  },
  button: {
    backgroundColor: COLORS.primary,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonText: { color: COLORS.white, fontWeight: '700' },
  error: { color: 'red', marginBottom: 10, textAlign: 'center' },
});