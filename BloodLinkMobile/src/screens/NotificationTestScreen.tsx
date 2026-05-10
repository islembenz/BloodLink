import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSettings } from '../context/SettingsContext';
import { useInAppNotification } from '../context/NotificationContext';
import { sendLocalNotification } from '../api/pushNotificationService';

export default function NotificationTestScreen({ onBack }: { onBack: () => void }) {
  const { colors, theme, t } = useSettings();
  const { showNotification } = useInAppNotification();
  const [testResults, setTestResults] = useState<string[]>([]);

  const addResult = (message: string) => {
    setTestResults(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  const testInAppNotificationUrgent = () => {
    showNotification(
      '🚨 Alerte Urgente Test',
      'Ceci est une notification urgente de test',
      'urgent'
    );
    addResult('✅ Notification in-app URGENTE envoyée');
  };

  const testInAppNotificationMessage = () => {
    showNotification(
      '💬 Message Test',
      'Ceci est une notification de message de test',
      'message'
    );
    addResult('✅ Notification in-app MESSAGE envoyée');
  };

  const testInAppNotificationInfo = () => {
    showNotification(
      'ℹ️ Info Test',
      'Ceci est une notification info de test',
      'info'
    );
    addResult('✅ Notification in-app INFO envoyée');
  };

  const testPushNotification = async () => {
    try {
      await sendLocalNotification(
        '🔔 Notification Push Test',
        'Ceci est une notification push locale de test'
      );
      addResult('✅ Notification push locale envoyée');
    } catch (error) {
      addResult('❌ Erreur lors de l\'envoi de la notification push');
      console.error(error);
    }
  };

  const clearResults = () => {
    setTestResults([]);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.secondary }]}>
        <TouchableOpacity onPress={onBack}>
          <Text style={styles.backBtn}>← {t('back') || 'Retour'}</Text>
        </TouchableOpacity>
        <Text style={styles.title}>{t('notifications.testTitle') || 'Test des Notifications'}</Text>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentInner}>
        <View style={[styles.section, { backgroundColor: colors.cardBg, borderColor: colors.border, borderWidth: 1 }]}>
          <Text style={[styles.sectionTitle, { color: colors.secondary }]}>Notifications In-App</Text>
          <TouchableOpacity style={[styles.button, { backgroundColor: '#E63946' }]} onPress={testInAppNotificationUrgent}>
            <Text style={styles.buttonText}>🚨 Test Urgent</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.button, { backgroundColor: colors.secondary }]} onPress={testInAppNotificationMessage}>
            <Text style={styles.buttonText}>💬 Test Message</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.button, { backgroundColor: '#3B82F6' }]} onPress={testInAppNotificationInfo}>
            <Text style={styles.buttonText}>ℹ️ Test Info</Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.section, { backgroundColor: colors.cardBg, borderColor: colors.border, borderWidth: 1 }]}>
          <Text style={[styles.sectionTitle, { color: colors.secondary }]}>Notifications Push</Text>
          <TouchableOpacity style={[styles.button, { backgroundColor: colors.primary }]} onPress={testPushNotification}>
            <Text style={styles.buttonText}>🔔 Test Push Local</Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.section, { backgroundColor: colors.cardBg, borderColor: colors.border, borderWidth: 1 }]}>
          <View style={styles.resultHeader}>
            <Text style={[styles.sectionTitle, { color: colors.secondary }]}>Résultats</Text>
            {testResults.length > 0 && (
              <TouchableOpacity onPress={clearResults}>
                <Text style={[styles.clearBtn, { color: colors.primary }]}>Effacer</Text>
              </TouchableOpacity>
            )}
          </View>
          {testResults.map((result, index) => (
            <Text key={index} style={[styles.resultText, { color: colors.secondary }]}>{result}</Text>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 12 },
  backBtn: { fontSize: 16, color: 'white', fontWeight: '600' },
  title: { color: 'white', fontSize: 20, fontWeight: '800', flex: 1 },
  content: { flex: 1 },
  contentInner: { padding: 16, gap: 16 },
  section: { borderRadius: 16, padding: 16, gap: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginBottom: 8 },
  button: { padding: 14, borderRadius: 12, alignItems: 'center' },
  buttonText: { color: 'white', fontWeight: '600', fontSize: 15 },
  resultHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  clearBtn: { fontSize: 14, fontWeight: '600' },
  resultText: { fontSize: 13, marginVertical: 6 },
});