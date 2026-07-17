import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, ScrollView } from 'react-native';

export default function LoginSignup({ type, onNavigate, onLogin, onSignup }) {
  const isLogin = type === 'login';
  
  // Login State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Signup State
  const [signupRole, setSignupRole] = useState('admin'); // 'admin', 'teacher', 'parent'
  
  // Admin School Signup
  const [schoolName, setSchoolName] = useState('');
  const [subdomain, setSubdomain] = useState('');
  const [adminName, setAdminName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');

  // Teacher / Parent Signup
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [userPassword, setUserPassword] = useState('');
  const [tenantCode, setTenantCode] = useState('');

  const handleSubmit = () => {
    if (isLogin) {
      onLogin(email, password);
    } else {
      if (signupRole === 'admin') {
        onSignup({
          role: 'admin',
          schoolName,
          subdomain,
          adminName,
          adminEmail,
          adminPassword
        });
      } else {
        onSignup({
          role: signupRole,
          name: userName,
          email: userEmail,
          password: userPassword,
          subdomain: tenantCode
        });
      }
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <TouchableOpacity style={styles.backButton} onPress={() => onNavigate('home')}>
        <Text style={styles.backButtonText}>← Back to Home</Text>
      </TouchableOpacity>

      <View style={styles.header}>
        <Text style={styles.title}>{isLogin ? 'Welcome Back' : 'Register Your School'}</Text>
        <Text style={styles.subtitle}>
          {isLogin ? 'Sign in to access your portal' : 'Create a tenant account for your school system'}
        </Text>
      </View>

      {isLogin ? (
        // LOGIN FORM
        <View style={styles.form}>
          <View style={styles.formGroup}>
            <Text style={styles.label}>Email Address</Text>
            <TextInput 
              style={styles.input} 
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholder="name@school.edu"
              placeholderTextColor="#94a3b8"
            />
          </View>
          <View style={styles.formGroup}>
            <Text style={styles.label}>Password</Text>
            <TextInput 
              style={styles.input} 
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              placeholder="••••••••"
              placeholderTextColor="#94a3b8"
            />
          </View>
        </View>
      ) : (
        // SIGNUP FORM
        <View style={styles.form}>
          <Text style={styles.label}>Register As</Text>
          <View style={styles.roleChips}>
            <TouchableOpacity 
              style={[styles.roleChip, signupRole === 'admin' && styles.roleChipSelected]} 
              onPress={() => setSignupRole('admin')}
            >
              <Text style={[styles.roleChipText, signupRole === 'admin' && styles.roleChipSelectedText]}>School</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.roleChip, signupRole === 'teacher' && styles.roleChipSelected]} 
              onPress={() => setSignupRole('teacher')}
            >
              <Text style={[styles.roleChipText, signupRole === 'teacher' && styles.roleChipSelectedText]}>Teacher</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.roleChip, signupRole === 'parent' && styles.roleChipSelected]} 
              onPress={() => setSignupRole('parent')}
            >
              <Text style={[styles.roleChipText, signupRole === 'parent' && styles.roleChipSelectedText]}>Parent</Text>
            </TouchableOpacity>
          </View>

          {signupRole === 'admin' ? (
            <>
              <View style={styles.formGroup}>
                <Text style={styles.label}>School Name</Text>
                <TextInput 
                  style={styles.input} 
                  value={schoolName}
                  onChangeText={setSchoolName}
                  placeholder="Bright Academy"
                  placeholderTextColor="#94a3b8"
                />
              </View>
              <View style={styles.formGroup}>
                <Text style={styles.label}>School Subdomain</Text>
                <TextInput 
                  style={styles.input} 
                  value={subdomain}
                  onChangeText={setSubdomain}
                  autoCapitalize="none"
                  placeholder="bright"
                  placeholderTextColor="#94a3b8"
                />
              </View>
              <View style={styles.formGroup}>
                <Text style={styles.label}>Principal Name</Text>
                <TextInput 
                  style={styles.input} 
                  value={adminName}
                  onChangeText={setAdminName}
                  placeholder="Mr. Henderson"
                  placeholderTextColor="#94a3b8"
                />
              </View>
              <View style={styles.formGroup}>
                <Text style={styles.label}>Principal Email</Text>
                <TextInput 
                  style={styles.input} 
                  value={adminEmail}
                  onChangeText={setAdminEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  placeholder="principal@school.edu"
                  placeholderTextColor="#94a3b8"
                />
              </View>
              <View style={styles.formGroup}>
                <Text style={styles.label}>Password</Text>
                <TextInput 
                  style={styles.input} 
                  value={adminPassword}
                  onChangeText={setAdminPassword}
                  secureTextEntry
                  placeholder="••••••••"
                  placeholderTextColor="#94a3b8"
                />
              </View>
            </>
          ) : (
            <>
              <View style={styles.formGroup}>
                <Text style={styles.label}>School Subdomain (Tenant Code)</Text>
                <TextInput 
                  style={styles.input} 
                  value={tenantCode}
                  onChangeText={setTenantCode}
                  autoCapitalize="none"
                  placeholder="bright"
                  placeholderTextColor="#94a3b8"
                />
              </View>
              <View style={styles.formGroup}>
                <Text style={styles.label}>Your Full Name</Text>
                <TextInput 
                  style={styles.input} 
                  value={userName}
                  onChangeText={setUserName}
                  placeholder="John Doe"
                  placeholderTextColor="#94a3b8"
                />
              </View>
              <View style={styles.formGroup}>
                <Text style={styles.label}>Email Address</Text>
                <TextInput 
                  style={styles.input} 
                  value={userEmail}
                  onChangeText={setUserEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  placeholder="name@mail.com"
                  placeholderTextColor="#94a3b8"
                />
              </View>
              <View style={styles.formGroup}>
                <Text style={styles.label}>Password</Text>
                <TextInput 
                  style={styles.input} 
                  value={userPassword}
                  onChangeText={setUserPassword}
                  secureTextEntry
                  placeholder="••••••••"
                  placeholderTextColor="#94a3b8"
                />
              </View>
            </>
          )}
        </View>
      )}

      <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
        <Text style={styles.submitButtonText}>
          {isLogin ? 'Sign In' : 'Create Account'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.switchContainer}
        onPress={() => onNavigate(isLogin ? 'signup' : 'login')}
      >
        <Text style={styles.switchText}>
          {isLogin ? "Don't have a school registered? " : "Already have an account? "}
          <Text style={styles.switchHighlight}>{isLogin ? 'Sign up here' : 'Sign In'}</Text>
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#ffffff',
    padding: 24,
  },
  backButton: {
    marginBottom: 20,
    marginTop: 10,
  },
  backButtonText: {
    color: '#db2777',
    fontWeight: 'bold',
    fontSize: 14,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1e3a8a',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 12,
    color: '#6b7280',
    textAlign: 'center',
  },
  form: {
    gap: 16,
    marginBottom: 24,
  },
  formGroup: {
    gap: 6,
  },
  label: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#374151',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
    color: '#111827',
  },
  submitButton: {
    backgroundColor: '#0284c7',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
  },
  submitButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  switchContainer: {
    alignItems: 'center',
    marginTop: 20,
  },
  switchText: {
    fontSize: 12,
    color: '#6b7280',
  },
  switchHighlight: {
    color: '#db2777',
    fontWeight: 'bold',
  },
  roleChips: {
    flexDirection: 'row',
    gap: 8,
    marginVertical: 10,
  },
  roleChip: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: '#d1d5db',
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    backgroundColor: '#ffffff',
  },
  roleChipSelected: {
    borderColor: '#db2777',
    backgroundColor: '#fce7f3',
  },
  roleChipText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#374151',
  },
  roleChipSelectedText: {
    color: '#db2777',
  },
});
