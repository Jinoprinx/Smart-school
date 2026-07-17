import React from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity } from 'react-native';

export default function VisitorLanding({ onNavigate }) {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.logo}>🎓 SmartSch</Text>
      
      <View style={styles.heroSection}>
        <Text style={styles.heroTitle}>
          Smart Schooling <Text style={styles.pinkText}>Simplified</Text>
        </Text>
        <Text style={styles.heroSubtitle}>
          A multi-tenant system for seamless digital attendance, fee tracking, and parent onboarding.
        </Text>
      </View>

      <View style={styles.featuresList}>
        <View style={styles.featureCard}>
          <Text style={styles.featureIcon}>📝</Text>
          <View style={styles.featureInfo}>
            <Text style={styles.featureTitle}>Attendance Portal</Text>
            <Text style={styles.featureDesc}>
              Class teachers record attendance in seconds. Principals review and approve logs instantly.
            </Text>
          </View>
        </View>

        <View style={styles.featureCard}>
          <Text style={styles.featureIcon}>💰</Text>
          <View style={styles.featureInfo}>
            <Text style={styles.featureTitle}>Smart Fees Tracking</Text>
            <Text style={styles.featureDesc}>
              Set term fees. Parents pay online, upload receipts, and check outstanding balances.
            </Text>
          </View>
        </View>

        <View style={styles.featureCard}>
          <Text style={styles.featureIcon}>🏢</Text>
          <View style={styles.featureInfo}>
            <Text style={styles.featureTitle}>Multi-Tenant Setup</Text>
            <Text style={styles.featureDesc}>
              Onboard your entire school structure. Manage students, teachers, and admins easily.
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.ctaContainer}>
        <TouchableOpacity 
          style={styles.primaryButton} 
          onPress={() => onNavigate('signup')}
        >
          <Text style={styles.primaryButtonText}>Register Your School</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.secondaryButton} 
          onPress={() => onNavigate('login')}
        >
          <Text style={styles.secondaryButtonText}>Sign In</Text>
        </TouchableOpacity>
      </View>
      
      <Text style={styles.footer}>Powered by SmartSch Inc.</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#1e3a8a',
    padding: 24,
    justifyContent: 'center',
  },
  logo: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#ffffff',
    textAlign: 'center',
    marginBottom: 30,
    marginTop: 20,
  },
  heroSection: {
    alignItems: 'center',
    marginBottom: 40,
  },
  heroTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#ffffff',
    textAlign: 'center',
    lineHeight: 38,
  },
  pinkText: {
    color: '#f472b6',
  },
  heroSubtitle: {
    fontSize: 14,
    color: '#dbeafe',
    textAlign: 'center',
    marginTop: 12,
    lineHeight: 20,
  },
  featuresList: {
    gap: 16,
    marginBottom: 40,
  },
  featureCard: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    gap: 14,
  },
  featureIcon: {
    fontSize: 24,
    backgroundColor: '#db2777',
    padding: 8,
    borderRadius: 12,
    overflow: 'hidden',
  },
  featureInfo: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 4,
  },
  featureDesc: {
    fontSize: 12,
    color: '#cbd5e1',
    lineHeight: 16,
  },
  ctaContainer: {
    gap: 12,
    marginTop: 'auto',
  },
  primaryButton: {
    backgroundColor: '#db2777',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#db2777',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 4,
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  secondaryButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  footer: {
    textAlign: 'center',
    color: '#94a3b8',
    fontSize: 10,
    marginTop: 20,
  },
});
