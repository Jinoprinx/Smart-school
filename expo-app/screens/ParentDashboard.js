import React, { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, TextInput, Alert } from 'react-native';

export default function ParentDashboard({ 
  currentUser, 
  students, 
  classes, 
  payments, 
  onLogout,
  onLinkChild,
  onSubmitPayment,
  currency = '₦'
}) {
  const [activeTab, setActiveTab] = useState('kids');
  
  // Link child state
  const [linkStudentId, setLinkStudentId] = useState('');

  // Pay fees state
  const [showPayModal, setShowPayModal] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [payAmount, setPayAmount] = useState('');
  const [payTerm, setPayTerm] = useState('Term 1');
  const [mockSlipAttached, setMockSlipAttached] = useState(false);

  const handleLinkPress = () => {
    if (!linkStudentId) return;
    onLinkChild(linkStudentId);
    setLinkStudentId('');
    setActiveTab('kids');
  };

  const handlePayPress = (studentId) => {
    setSelectedStudentId(studentId);
    const student = students.find(s => s.id === studentId);
    if (student) {
      setPayAmount((student.feesTotal - student.feesPaid).toString());
    }
    setMockSlipAttached(false);
    setShowPayModal(true);
  };

  const handleSubmitPay = () => {
    if (!payAmount || !mockSlipAttached) {
      Alert.alert('Incomplete Fields', 'Please enter payment amount and attach receipt slip image.');
      return;
    }
    
    onSubmitPayment({
      studentId: selectedStudentId,
      amount: parseFloat(payAmount),
      term: payTerm,
      slipUrl: `slip_receipt_${Date.now()}.png`
    });

    setShowPayModal(false);
    setPayAmount('');
    setSelectedStudentId('');
  };

  const myChildrenIds = currentUser.childrenIds || [];
  const schoolStudents = students.filter(s => s.schoolId === currentUser.schoolId);
  const unlinkedStudents = schoolStudents.filter(s => !myChildrenIds.includes(s.id));

  return (
    <View style={styles.container}>
      {/* App Header */}
      <View style={styles.appHeader}>
        <View>
          <Text style={styles.headerTitle}>Parent Portal</Text>
          <Text style={styles.headerSubtitle}>User: {currentUser.name}</Text>
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={onLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContainer}>
        {activeTab === 'kids' ? (
          <View style={styles.tabContent}>
            <Text style={styles.sectionHeading}>My Children</Text>
            
            {myChildrenIds.map(id => {
              const student = students.find(s => s.id === id);
              if (!student) return null;
              const cls = classes.find(c => c.id === student.classId);
              const balance = student.feesTotal - student.feesPaid;
              const pctPaid = student.feesTotal > 0 ? (student.feesPaid / student.feesTotal) : 1;
              const childPayments = payments.filter(p => p.studentId === student.id);

              return (
                <View key={student.id} style={styles.kidCard}>
                  <View style={styles.kidHeader}>
                    <View>
                      <Text style={styles.kidName}>{student.name}</Text>
                      <Text style={styles.kidSub}>Class: {cls ? cls.name : 'Unassigned'}</Text>
                    </View>
                    <Text style={[styles.statusBadge, balance === 0 ? styles.statusPaid : styles.statusUnpaid]}>
                      {balance === 0 ? 'PAID' : 'DUE'}
                    </Text>
                  </View>

                  <View style={styles.feesBox}>
                    <View style={styles.feesRow}>
                      <Text style={styles.feesLabel}>Total Fees: {currency}{student.feesTotal}</Text>
                      <Text style={styles.feesLabel}>Paid: {currency}{student.feesPaid}</Text>
                    </View>
                    <View style={styles.progressBar}>
                      <View style={[styles.progressFill, { width: `${pctPaid * 100}%` }]} />
                    </View>
                    <Text style={styles.feesBalance}>Balance Outstanding: {currency}{balance}</Text>
                  </View>

                  {balance > 0 ? (
                    <TouchableOpacity style={styles.payTrigger} onPress={() => handlePayPress(student.id)}>
                      <Text style={styles.payTriggerText}>💳 Pay Term Fees ({currency}{balance} outstanding)</Text>
                    </TouchableOpacity>
                  ) : (
                    <Text style={styles.feesClearedText}>✓ All term fees fully cleared.</Text>
                  )}

                  {childPayments.length > 0 && (
                    <View style={styles.receiptSection}>
                      <Text style={styles.receiptHeader}>Receipt Logs:</Text>
                      {childPayments.map(p => (
                        <View key={p.id} style={styles.receiptRow}>
                          <Text style={styles.receiptText}>{currency}{p.amount} ({p.term})</Text>
                          <Text style={[styles.receiptStatus, p.status === 'approved' ? styles.greenText : styles.yellowText]}>
                            {p.status.toUpperCase()}
                          </Text>
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              );
            })}

            {myChildrenIds.length === 0 && (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyHeader}>No Linked Children</Text>
                <Text style={styles.emptyText}>
                  Please link yourself to your children to view their classes, check fees, and pay termly balances.
                </Text>
                <TouchableOpacity style={styles.emptyBtn} onPress={() => setActiveTab('add')}>
                  <Text style={styles.emptyBtnText}>Link Student profile</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        ) : (
          // Add Child Tab
          <View style={styles.tabContent}>
            <Text style={styles.sectionHeading}>Link Child Account</Text>
            <View style={styles.linkForm}>
              <Text style={styles.formTitle}>Tag student to your profile</Text>
              <Text style={styles.formDesc}>
                Enter the official registered Student ID or select their name below to associate them with your portal.
              </Text>
              
              <TextInput 
                style={styles.input}
                placeholder="Enter Student ID (e.g. std-alice)"
                value={linkStudentId}
                onChangeText={setLinkStudentId}
              />

              <TouchableOpacity style={styles.submitBtn} onPress={handleLinkPress}>
                <Text style={styles.submitBtnText}>Link Student Profile</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Pay Fees Modal */}
      {showPayModal && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Upload Payment Receipt Slip</Text>
            
            <View style={styles.formGroup}>
              <Text style={styles.label}>Amount Paid ({currency})</Text>
              <TextInput 
                style={styles.input}
                value={payAmount}
                onChangeText={setPayAmount}
                keyboardType="numeric"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Select Term</Text>
              <TextInput 
                style={styles.input}
                value={payTerm}
                onChangeText={setPayTerm}
              />
            </View>

            <TouchableOpacity 
              style={[styles.uploaderBox, mockSlipAttached && styles.uploadedBox]}
              onPress={() => setMockSlipAttached(true)}
            >
              <Text style={styles.uploaderText}>
                {mockSlipAttached ? '✓ receipt_slip_attached.png Ready' : '📂 Choose file / receipt image'}
              </Text>
              <Text style={styles.uploaderSub}>Click here to generate a mock receipt image</Text>
            </TouchableOpacity>

            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.modalCancel} onPress={() => setShowPayModal(false)}>
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalSubmit} onPress={handleSubmitPay}>
                <Text style={styles.modalSubmitText}>Submit Slip</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      {/* Tabs Bottom Bar */}
      <View style={styles.bottomBar}>
        <TouchableOpacity style={[styles.tabItem, activeTab === 'kids' && styles.activeTab]} onPress={() => setActiveTab('kids')}>
          <Text style={styles.tabIcon}>👦</Text>
          <Text style={[styles.tabLabel, activeTab === 'kids' && styles.activeLabel]}>My Children</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tabItem, activeTab === 'add' && styles.activeTab]} onPress={() => setActiveTab('add')}>
          <Text style={styles.tabIcon}>➕</Text>
          <Text style={[styles.tabLabel, activeTab === 'add' && styles.activeLabel]}>Add Child</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f1f5f9',
  },
  appHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1e3a8a',
  },
  headerSubtitle: {
    fontSize: 11,
    color: '#64748b',
  },
  logoutBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#fee2e2',
  },
  logoutText: {
    color: '#ef4444',
    fontSize: 12,
    fontWeight: 'bold',
  },
  scrollContainer: {
    flexGrow: 1,
  },
  tabContent: {
    padding: 16,
  },
  sectionHeading: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1e3a8a',
    marginBottom: 12,
  },
  kidCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 16,
  },
  kidHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1.5,
    borderBottomColor: '#e0f2fe',
    paddingBottom: 8,
    marginBottom: 12,
  },
  kidName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1e3a8a',
  },
  kidSub: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 2,
  },
  statusBadge: {
    fontSize: 10,
    fontWeight: 'bold',
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 6,
  },
  statusPaid: {
    backgroundColor: '#d1fae5',
    color: '#10b981',
  },
  statusUnpaid: {
    backgroundColor: '#fee2e2',
    color: '#ef4444',
  },
  feesBox: {
    backgroundColor: '#f0f9ff',
    borderRadius: 10,
    padding: 12,
    marginBottom: 14,
  },
  feesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  feesLabel: {
    fontSize: 11,
    color: '#64748b',
  },
  progressBar: {
    height: 6,
    backgroundColor: '#cbd5e1',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#db2777',
  },
  feesBalance: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#1e3a8a',
  },
  payTrigger: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#7dd3fc',
    backgroundColor: '#f0f9ff',
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  payTriggerText: {
    color: '#0369a1',
    fontSize: 12,
    fontWeight: 'bold',
  },
  feesClearedText: {
    color: '#10b981',
    fontWeight: 'bold',
    fontSize: 11,
    textAlign: 'center',
  },
  receiptSection: {
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    paddingTop: 10,
  },
  receiptHeader: {
    fontSize: 10,
    color: '#64748b',
    fontWeight: 'bold',
  },
  receiptRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
    backgroundColor: '#f8fafc',
    padding: 6,
    borderRadius: 6,
  },
  receiptText: {
    fontSize: 10,
    color: '#334155',
  },
  receiptStatus: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  greenText: {
    color: '#10b981',
  },
  yellowText: {
    color: '#f59e0b',
  },
  emptyContainer: {
    padding: 24,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    alignItems: 'center',
  },
  emptyHeader: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#1e3a8a',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 12,
    color: '#64748b',
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 18,
  },
  emptyBtn: {
    backgroundColor: '#db2777',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  emptyBtnText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 13,
  },
  linkForm: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  formTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#1e3a8a',
    marginBottom: 4,
  },
  formDesc: {
    fontSize: 11,
    color: '#64748b',
    marginBottom: 14,
    lineHeight: 16,
  },
  input: {
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    padding: 10,
    fontSize: 13,
    marginBottom: 12,
  },
  submitBtn: {
    backgroundColor: '#db2777',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  submitBtnText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 13,
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
    zIndex: 1000,
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
  },
  modalTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#1e3a8a',
    marginBottom: 14,
  },
  formGroup: {
    marginBottom: 12,
  },
  label: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#334155',
    marginBottom: 4,
  },
  uploaderBox: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#7dd3fc',
    backgroundColor: '#f0f9ff',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 16,
  },
  uploadedBox: {
    borderColor: '#10b981',
    backgroundColor: '#d1fae5',
  },
  uploaderText: {
    color: '#0369a1',
    fontSize: 12,
    fontWeight: 'bold',
  },
  uploaderSub: {
    fontSize: 9,
    color: '#64748b',
    marginTop: 2,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
  },
  modalCancel: {
    flex: 1,
    backgroundColor: '#f1f5f9',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  modalCancelText: {
    color: '#334155',
    fontWeight: 'bold',
  },
  modalSubmit: {
    flex: 1,
    backgroundColor: '#db2777',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  modalSubmitText: {
    color: '#ffffff',
    fontWeight: 'bold',
  },
  bottomBar: {
    flexDirection: 'row',
    height: 56,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  tabItem: {
    alignItems: 'center',
    flex: 1,
    paddingVertical: 4,
  },
  activeTab: {
    borderTopWidth: 2,
    borderTopColor: '#0284c7',
  },
  tabIcon: {
    fontSize: 18,
  },
  tabLabel: {
    fontSize: 9,
    color: '#64748b',
    marginTop: 2,
  },
  activeLabel: {
    color: '#0284c7',
    fontWeight: 'bold',
  },
});
