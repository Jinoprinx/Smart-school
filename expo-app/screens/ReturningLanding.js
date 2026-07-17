import React from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity } from 'react-native';

export default function ReturningLanding({ currentUser, schoolName, onNavigate, onLogout }) {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.heroSection}>
        <View style={styles.heroGlow} />
        
        {currentUser ? (
          <View style={styles.welcomeRow}>
            <View>
              <Text style={styles.welcomeTitle}>Hello, {currentUser.name.split(' ')[0]}</Text>
              <Text style={styles.welcomeSubtitle}>
                {currentUser.role.toUpperCase()} @ {schoolName || 'Smart School'}
              </Text>
            </View>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{currentUser.name.charAt(0)}</Text>
            </View>
          </View>
        ) : (
          <View style={styles.welcomeRow}>
            <View>
              <Text style={styles.welcomeTitle}>Welcome Back!</Text>
              <Text style={styles.welcomeSubtitle}>Sign in to access your portal</Text>
            </View>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>?</Text>
            </View>
          </View>
        )}

        <View style={styles.announcementCard}>
          <Text style={styles.announcementTitle}>SmartSch Termly Updates</Text>
          <Text style={styles.announcementDesc}>
            Fees reports can now be generated and downloaded as PDF instantly inside the Admin Tab.
          </Text>
        </View>
      </View>

      <View style={styles.menuSection}>
        <Text style={styles.sectionTitle}>Quick Access</Text>

        {currentUser ? (
          <>
            <TouchableOpacity 
              style={styles.menuCard}
              onPress={() => {
                if (currentUser.role === 'admin') onNavigate('admin-dashboard');
                else if (currentUser.role === 'teacher') onNavigate('teacher-portal');
                else if (currentUser.role === 'parent') onNavigate('parent-portal');
              }}
            >
              <Text style={styles.menuIcon}>🔑</Text>
              <View style={styles.menuTextContainer}>
                <Text style={styles.menuTitle}>Enter Dashboard</Text>
                <Text style={styles.menuDesc}>Access your {currentUser.role} tools and reports</Text>
              </View>
              <Text style={styles.arrow}>→</Text>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.menuCard, styles.menuCardPink]} onPress={onLogout}>
              <Text style={[styles.menuIcon, styles.menuIconPink]}>🔒</Text>
              <View style={styles.menuTextContainer}>
                <Text style={styles.menuTitle}>Logout</Text>
                <Text style={styles.menuDesc}>Sign out of this session safely</Text>
              </View>
              <Text style={styles.arrow}>→</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <TouchableOpacity 
              style={styles.menuCard} 
              onPress={() => onNavigate('login')}
            >
              <Text style={styles.menuIcon}>🔑</Text>
              <View style={styles.menuTextContainer}>
                <Text style={styles.menuTitle}>Sign In to Account</Text>
                <Text style={styles.menuDesc}>Principal, Teacher, or Parent Sign In</Text>
              </View>
              <Text style={styles.arrow}>→</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.menuCard, styles.menuCardPink]} 
              onPress={() => onNavigate('signup')}
            >
              <Text style={[styles.menuIcon, styles.menuIconPink]}>🏢</Text>
              <View style={styles.menuTextContainer}>
                <Text style={styles.menuTitle}>Register New School</Text>
                <Text style={styles.menuDesc}>Setup a tenant account for your school</Text>
              </View>
              <Text style={styles.arrow}>→</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#f0f9ff',
  },
  heroSection: {
    backgroundGradient: 'linear-gradient(135deg, #1e3a8a, #0369a1)',
    backgroundColor: '#1e3a8a',
    padding: 24,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    position: 'relative',
    overflow: 'hidden',
  },
  heroGlow: {
    position: 'absolute',
    top: -50,
    right: -50,
    width: 150,
    height: 150,
    backgroundColor: 'rgba(219, 39, 119, 0.2)',
    borderRadius: 75,
  },
  welcomeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  welcomeTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  welcomeSubtitle: {
    fontSize: 12,
    color: '#e0f2fe',
    marginTop: 2,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#db2777',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#ffffff',
  },
  avatarText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  announcementCard: {
    backgroundColor: '#db2777',
    borderRadius: 16,
    padding: 16,
  },
  announcementTitle: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  announcementDesc: {
    color: '#fce7f3',
    fontSize: 11,
    lineHeight: 16,
  },
  menuSection: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#1e3a8a',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  menuCard: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  menuCardPink: {
    borderColor: '#fbcfe8',
  },
  menuIcon: {
    fontSize: 20,
    backgroundColor: '#e0f2fe',
    color: '#0369a1',
    padding: 10,
    borderRadius: 12,
    overflow: 'hidden',
    textAlign: 'center',
  },
  menuIconPink: {
    backgroundColor: '#fce7f3',
    color: '#db2777',
  },
  menuTextContainer: {
    flex: 1,
    marginLeft: 14,
  },
  menuTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1e3a8a',
    marginBottom: 2,
  },
  menuDesc: {
    fontSize: 11,
    color: '#6b7280',
  },
  arrow: {
    fontSize: 16,
    color: '#d1d5db',
    fontWeight: 'bold',
  },
});
