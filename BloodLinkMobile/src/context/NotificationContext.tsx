import React, { createContext, useState, useContext, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, Animated, Dimensions, TouchableOpacity, SafeAreaView, Platform } from 'react-native';
import { Bell, MessageCircle, AlertCircle } from 'lucide-react-native';

interface NotificationContextType {
  showNotification: (title: string, message: string, type?: 'urgent' | 'message' | 'info') => void;
}

const NotificationContext = createContext<NotificationContextType>({
  showNotification: () => {},
});

export const useInAppNotification = () => useContext(NotificationContext);

const { width } = Dimensions.get('window');

const COLORS = {
  urgent: '#E63946',
  message: '#1D3557',
  info: '#3B82F6',
  white: '#FFFFFF',
  text: '#1E293B',
};

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [data, setData] = useState({ title: '', message: '', type: 'info' as 'urgent' | 'message' | 'info' });
  const translateY = useRef(new Animated.Value(-150)).current;

  const showNotification = (title: string, message: string, type: 'urgent' | 'message' | 'info' = 'info') => {
    setData({ title, message, type });
    setIsVisible(true);

    // Slide down
    Animated.spring(translateY, {
      toValue: 0,
      tension: 40,
      friction: 8,
      useNativeDriver: true,
    }).start();

    // Auto hide after 4 seconds
    setTimeout(() => {
      hideNotification();
    }, 4000);
  };

  const hideNotification = () => {
    Animated.timing(translateY, {
      toValue: -150,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setIsVisible(false);
    });
  };

  const getIcon = () => {
    switch (data.type) {
      case 'urgent': return <AlertCircle color={COLORS.white} size={24} />;
      case 'message': return <MessageCircle color={COLORS.white} size={24} />;
      default: return <Bell color={COLORS.white} size={24} />;
    }
  };

  const getBgColor = () => {
    switch (data.type) {
      case 'urgent': return COLORS.urgent;
      case 'message': return COLORS.message;
      default: return COLORS.info;
    }
  };

  return (
    <NotificationContext.Provider value={{ showNotification }}>
      <View style={{ flex: 1 }}>
        {children}

        {/* Banner de Notification In-App */}
        {isVisible && (
          <Animated.View
            style={[
              styles.notificationContainer,
              { transform: [{ translateY }] },
            ]}
          >
            <SafeAreaView>
              <TouchableOpacity
                activeOpacity={0.9}
                onPress={hideNotification}
                style={[styles.banner, { backgroundColor: getBgColor() }]}
              >
                <View style={styles.iconContainer}>{getIcon()}</View>
                <View style={styles.textContainer}>
                  <Text style={styles.title}>{data.title}</Text>
                  <Text style={styles.message} numberOfLines={2}>{data.message}</Text>
                </View>
              </TouchableOpacity>
            </SafeAreaView>
          </Animated.View>
        )}
      </View>
    </NotificationContext.Provider>
  );
};

const styles = StyleSheet.create({
  notificationContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 9999,
    elevation: 100,
  },
  banner: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginTop: Platform.OS === 'android' ? 40 : 10,
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  iconContainer: {
    marginRight: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    padding: 10,
    borderRadius: 12,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    color: COLORS.white,
    fontWeight: '800',
    fontSize: 16,
    marginBottom: 4,
  },
  message: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 14,
    lineHeight: 20,
  },
});
