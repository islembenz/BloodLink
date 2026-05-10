import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Configurer comment les notifications doivent se comporter
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export const initializePushNotifications = async () => {
  try {
    // Demander les permissions
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      console.warn('Permission pour les notifications refusée');
      return null;
    }

    // Récupérer le token de notification
    let token: string | undefined;
    
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#E63946',
      });
    }

    try {
      // Pour les notifications push, vous devez avoir un projectId Expo valide
      // Pour les tests locaux, le projectId n'est pas nécessaire
      const notificationToken = await Notifications.getExpoPushTokenAsync();
      token = notificationToken.data;
      console.log('Push notification token:', token);
    } catch (tokenError) {
      console.warn('Impossible de récupérer le token Expo. Notifications locales uniquement.', tokenError);
      token = 'local-notifications-only';
    }
    
    return token;
  } catch (error) {
    console.error('Erreur lors de l\'initialisation des notifications:', error);
    return null;
  }
};

export const sendLocalNotification = async (
  title: string,
  body: string,
  data?: { [key: string]: any }
) => {
  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data: data || {},
        sound: 'default',
      },
      trigger: { seconds: 2 }, // Envoyer après 2 secondes
    });
  } catch (error) {
    console.error('Erreur lors de l\'envoi de la notification locale:', error);
  }
};

// Écouter les notifications reçues
export const setupNotificationListeners = () => {
  const notificationListener = Notifications.addNotificationReceivedListener(
    (notification) => {
      console.log('Notification reçue:', notification);
    }
  );

  const responseListener = Notifications.addNotificationResponseReceivedListener(
    (response) => {
      console.log('Notification appuyée:', response);
      const { notification } = response;
      const data = notification.request.content.data;
      
      // Gérer la navigation basée sur les données de la notification
      if (data.screen) {
        // Vous pouvez ajouter la logique de navigation ici
        console.log('Naviguer vers:', data.screen);
      }
    }
  );

  return () => {
    notificationListener.remove();
    responseListener.remove();
  };
};
