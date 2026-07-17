import React, { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity } from 'react-native';

export default function TeacherDashboard({ 
  currentUser, 
  classes, 
  students, 
  attendance, 
  onLogout,
  onUpdateAttendanceStatus,
  onSubmitAttendance
}) {
  const [activeTab, setActiveTab] = useState('take');
  const [selectedDate] = useState(new Date().toISOString().split('T')[0]);

  // Find class assigned to this teacher
  const myClass = classes.find(c => c.teacherId === currentUser.id);

  let tabContent = null;
  if (!myClass) {
    tabContent = (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyHeader}>No Class Assigned</Text>
        <Text style={styles.emptyText}>
          You have not been assigned to a class by the administrator yet. Please ask the Principal to link your profile to a class in the Manage panel.
        </Text>
      </View>
    );
  } else {
    const classStudents = students.filter(s => s.classId === myClass.id);
    const activeAttLog = attendance.find(a => a.classId === myClass.id && a.date === selectedDate) || {
      id: 'att-temp',
      status: 'draft',
      studentRecords: {}
    };

    if (activeTab === 'take') {
      tabContent = (
        <View style={styles.tabContent}>
          <View style={styles.sheetHeader}>
            <Text style={styles.sheetTitle}>Onboard Sheet: {myClass.name}</Text>
            <Text style={styles.sheetDate}>{selectedDate}</Text>
          </View>

          <ScrollView style={styles.checklist}>
            {classStudents.map(st => {
              const status = activeAttLog.studentRecords[st.id] || 'present';
              const isApproved = activeAttLog.status === 'approved';
              return (
                <View key={st.id} style={styles.checkItem}>
                  <View>
                    <Text style={styles.checkName}>{st.name}</Text>
                    <Text style={styles.checkSub}>ID: {st.id}</Text>
                  </View>
                  <View style={styles.toggles}>
                    <TouchableOpacity 
                      style={[styles.togBtn, status === 'present' && styles.presentActive]}
                      disabled={isApproved || activeAttLog.status === 'submitted'}
                      onPress={() => onUpdateAttendanceStatus(activeAttLog.id, myClass.id, st.id, 'present')}
                    >
                      <Text style={[styles.togBtnText, status === 'present' && styles.activeText]}>P</Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                      style={[styles.togBtn, status === 'late' && styles.lateActive]}
                      disabled={isApproved || activeAttLog.status === 'submitted'}
                      onPress={() => onUpdateAttendanceStatus(activeAttLog.id, myClass.id, st.id, 'late')}
                    >
                      <Text style={[styles.togBtnText, status === 'late' && styles.activeText]}>L</Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                      style={[styles.togBtn, status === 'absent' && styles.absentActive]}
                      disabled={isApproved || activeAttLog.status === 'submitted'}
                      onPress={() => onUpdateAttendanceStatus(activeAttLog.id, myClass.id, st.id, 'absent')}
                    >
                      <Text style={[styles.togBtnText, status === 'absent' && styles.activeText]}>A</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })}
          </ScrollView>

          {activeAttLog.status === 'draft' && classStudents.length > 0 && (
            <TouchableOpacity 
              style={styles.submitBtn}
              onPress={() => onSubmitAttendance(activeAttLog.id, myClass.id)}
            >
              <Text style={styles.submitBtnText}>Submit Attendance to Principal</Text>
            </TouchableOpacity>
          )}

          {activeAttLog.status === 'submitted' && (
            <View style={styles.statusBoxWarning}>
              <Text style={styles.statusTextWarning}>Submitted to Admin (Pending Review)</Text>
            </View>
          )}

          {activeAttLog.status === 'approved' && (
            <View style={styles.statusBoxSuccess}>
              <Text style={styles.statusTextSuccess}>Approved & Locked by Principal</Text>
            </View>
          )}
        </View>
      );
    } else {
      // History Tab
      const classLogs = attendance.filter(a => a.classId === myClass.id);
      tabContent = (
        <ScrollView style={styles.historyList}>
          <Text style={styles.sectionHeading}>Attendance History Logs</Text>
          {classLogs.map(log => (
            <View key={log.id} style={styles.historyCard}>
              <View>
                <Text style={styles.historyDate}>{log.date}</Text>
                <Text style={styles.historySub}>Status: {log.status.toUpperCase()}</Text>
              </View>
              <Text style={[styles.historyStatus, log.status === 'approved' ? styles.statusApproved : styles.statusSubmitted]}>
                {log.status}
              </Text>
            </View>
          ))}
          {classLogs.length === 0 && (
            <Text style={styles.emptyText}>No historical logs submitted.</Text>
          )}
        </ScrollView>
      );
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Teacher Portal</Text>
          <Text style={styles.headerSubtitle}>User: {currentUser.name}</Text>
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={onLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        {tabContent}
      </View>

      {myClass && (
        <View style={styles.bottomBar}>
          <TouchableOpacity style={[styles.tabItem, activeTab === 'take' && styles.activeTab]} onPress={() => setActiveTab('take')}>
            <Text style={styles.tabIcon}>📋</Text>
            <Text style={[styles.tabLabel, activeTab === 'take' && styles.activeLabel]}>Take Attendance</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.tabItem, activeTab === 'history' && styles.activeTab]} onPress={() => setActiveTab('history')}>
            <Text style={styles.tabIcon}>⏳</Text>
            <Text style={[styles.tabLabel, activeTab === 'history' && styles.activeLabel]}>History Logs</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f1f5f9',
  },
  header: {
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
  content: {
    flex: 1,
  },
  emptyContainer: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyHeader: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1e3a8a',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 12,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 18,
  },
  tabContent: {
    flex: 1,
    padding: 16,
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sheetTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1e3a8a',
  },
  sheetDate: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#db2777',
  },
  checklist: {
    flex: 1,
  },
  checkItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 8,
  },
  checkName: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#334155',
  },
  checkSub: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 2,
  },
  toggles: {
    flexDirection: 'row',
    gap: 4,
  },
  togBtn: {
    width: 32,
    height: 32,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  togBtnText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#334155',
  },
  presentActive: {
    backgroundColor: '#10b981',
    borderColor: '#10b981',
  },
  lateActive: {
    backgroundColor: '#f59e0b',
    borderColor: '#f59e0b',
  },
  absentActive: {
    backgroundColor: '#ef4444',
    borderColor: '#ef4444',
  },
  activeText: {
    color: '#ffffff',
  },
  submitBtn: {
    backgroundColor: '#db2777',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
  },
  submitBtnText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  statusBoxWarning: {
    backgroundColor: '#fef3c7',
    borderWidth: 1,
    borderColor: '#f59e0b',
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
    marginTop: 10,
  },
  statusTextWarning: {
    color: '#f59e0b',
    fontSize: 12,
    fontWeight: 'bold',
  },
  statusBoxSuccess: {
    backgroundColor: '#d1fae5',
    borderWidth: 1,
    borderColor: '#10b981',
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
    marginTop: 10,
  },
  statusTextSuccess: {
    color: '#10b981',
    fontSize: 12,
    fontWeight: 'bold',
  },
  historyList: {
    padding: 16,
  },
  sectionHeading: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1e3a8a',
    marginBottom: 12,
  },
  historyCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 8,
  },
  historyDate: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#1e3a8a',
  },
  historySub: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 2,
  },
  historyStatus: {
    fontSize: 10,
    fontWeight: 'bold',
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 6,
    textTransform: 'uppercase',
  },
  statusApproved: {
    backgroundColor: '#d1fae5',
    color: '#10b981',
  },
  statusSubmitted: {
    backgroundColor: '#fef3c7',
    color: '#f59e0b',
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
