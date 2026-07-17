// Smart School Management App Simulator - Application Logic & State Controller

// Core Database Keys
const DB_SCHOOLS = 'smartsch_schools';
const DB_USERS = 'smartsch_users';
const DB_CLASSES = 'smartsch_classes';
const DB_STUDENTS = 'smartsch_students';
const DB_ATTENDANCE = 'smartsch_attendance';
const DB_PAYMENTS = 'smartsch_payments';
const SESSION_USER = 'smartsch_session_user';
const HAS_ACCOUNT = 'smartsch_has_account';

// App State
let schools = [];
let users = [];
let classes = [];
let students = [];
let attendance = [];
let payments = [];
let currentUser = null;
let currentScreen = 'visitor-landing';
let activeAdminTab = 'home';
let activeTeacherTab = 'take-attendance';
let activeParentTab = 'kids';

// Active selection states
let selectedClassId = '';
let selectedStudentId = '';
let selectedDate = new Date().toISOString().split('T')[0];
let currentUploadedSlip = null;
let activeSignupRole = 'admin';

// Currency Helper
function getCurrencySymbol() {
  if (currentUser && currentUser.schoolId) {
    const school = schools.find(s => s.id === currentUser.schoolId);
    if (school && school.currency) {
      return school.currency;
    }
  }
  return '₦'; // Default to Naira
}

function switchSignupRole(role) {
  activeSignupRole = role;
  renderSignupScreen();
}

// Initialize Database on load
window.addEventListener('DOMContentLoaded', () => {
  loadDatabase();
  checkSession();
  setupEventListeners();
  updateUI();
});

// Load DB from LocalStorage
function loadDatabase() {
  schools = JSON.parse(localStorage.getItem(DB_SCHOOLS)) || [];
  users = JSON.parse(localStorage.getItem(DB_USERS)) || [];
  classes = JSON.parse(localStorage.getItem(DB_CLASSES)) || [];
  students = JSON.parse(localStorage.getItem(DB_STUDENTS)) || [];
  attendance = JSON.parse(localStorage.getItem(DB_ATTENDANCE)) || [];
  payments = JSON.parse(localStorage.getItem(DB_PAYMENTS)) || [];
  
  // Update control panel stats
  updateControlPanelStats();
}

// Save DB back to LocalStorage
function saveDatabase() {
  localStorage.setItem(DB_SCHOOLS, JSON.stringify(schools));
  localStorage.setItem(DB_USERS, JSON.stringify(users));
  localStorage.setItem(DB_CLASSES, JSON.stringify(classes));
  localStorage.setItem(DB_STUDENTS, JSON.stringify(students));
  localStorage.setItem(DB_ATTENDANCE, JSON.stringify(attendance));
  localStorage.setItem(DB_PAYMENTS, JSON.stringify(payments));
  
  updateControlPanelStats();
}

// Check session
function checkSession() {
  const session = localStorage.getItem(SESSION_USER);
  if (session) {
    currentUser = JSON.parse(session);
    // Find school details
    const school = schools.find(s => s.id === currentUser.schoolId);
    if (school) {
      if (currentUser.role === 'admin') {
        currentScreen = 'admin-dashboard';
        activeAdminTab = 'home';
      } else if (currentUser.role === 'teacher') {
        currentScreen = 'teacher-portal';
        activeTeacherTab = 'take-attendance';
      } else if (currentUser.role === 'parent') {
        currentScreen = 'parent-portal';
        activeParentTab = 'kids';
      }
    } else {
      currentUser = null;
      localStorage.removeItem(SESSION_USER);
      currentScreen = 'visitor-landing';
    }
  } else {
    // If not logged in, check if hasAccount flag is true to show returning landing page
    const hasAccount = localStorage.getItem(HAS_ACCOUNT);
    if (hasAccount === 'true') {
      currentScreen = 'returning-landing';
    } else {
      currentScreen = 'visitor-landing';
    }
  }
}

// Bootstrap Demo Data
function loadDemoData() {
  // Clear first
  localStorage.clear();
  
  // 1. Create a School
  const schoolId = 'sch-bright';
  const demoSchool = {
    id: schoolId,
    name: 'Bright Academy',
    subdomain: 'bright',
    currency: '₦'
  };
  schools = [demoSchool];
  
  // 2. Create Users (Admin, Teachers, Parents)
  const adminId = 'usr-admin';
  const teacher1Id = 'usr-teacher1';
  const teacher2Id = 'usr-teacher2';
  const parent1Id = 'usr-parent1';
  const parent2Id = 'usr-parent2';
  
  users = [
    {
      id: adminId,
      name: 'Principal Henderson',
      email: 'principal@bright.edu',
      password: 'admin123',
      role: 'admin',
      schoolId: schoolId
    },
    {
      id: teacher1Id,
      name: 'Mr. Davis',
      email: 'davis@bright.edu',
      password: 'teacher123',
      role: 'teacher',
      schoolId: schoolId,
      assignedClassId: 'cls-jh1'
    },
    {
      id: teacher2Id,
      name: 'Mrs. Carter',
      email: 'carter@bright.edu',
      password: 'teacher123',
      role: 'teacher',
      schoolId: schoolId,
      assignedClassId: 'cls-p2'
    },
    {
      id: parent1Id,
      name: 'Robert Smith',
      email: 'robert@mail.com',
      password: 'parent123',
      role: 'parent',
      schoolId: schoolId,
      childrenIds: ['std-alice', 'std-bob']
    },
    {
      id: parent2Id,
      name: 'Sarah Brown',
      email: 'sarah@mail.com',
      password: 'parent123',
      role: 'parent',
      schoolId: schoolId,
      childrenIds: ['std-charlie', 'std-daisy']
    }
  ];
  
  // 3. Create Classes
  classes = [
    {
      id: 'cls-jh1',
      name: 'Junior High 1',
      feesAmount: 1200,
      teacherId: teacher1Id,
      schoolId: schoolId
    },
    {
      id: 'cls-p2',
      name: 'Primary 2',
      feesAmount: 850,
      teacherId: teacher2Id,
      schoolId: schoolId
    },
    {
      id: 'cls-p1',
      name: 'Primary 1',
      feesAmount: 800,
      teacherId: null, // unassigned teacher
      schoolId: schoolId
    }
  ];
  
  // 4. Create Students
  students = [
    {
      id: 'std-alice',
      name: 'Alice Smith',
      classId: 'cls-jh1',
      feesTotal: 1200,
      feesPaid: 1200, // Fully paid
      parentId: parent1Id,
      schoolId: schoolId
    },
    {
      id: 'std-bob',
      name: 'Bob Smith',
      classId: 'cls-jh1',
      feesTotal: 1200,
      feesPaid: 600, // Part paid
      parentId: parent1Id,
      schoolId: schoolId
    },
    {
      id: 'std-charlie',
      name: 'Charlie Brown',
      classId: 'cls-jh1',
      feesTotal: 1200,
      feesPaid: 0, // Unpaid
      parentId: parent2Id,
      schoolId: schoolId
    },
    {
      id: 'std-daisy',
      name: 'Daisy Brown',
      classId: 'cls-p2',
      feesTotal: 850,
      feesPaid: 850, // Fully paid
      parentId: parent2Id,
      schoolId: schoolId
    },
    {
      id: 'std-ethan',
      name: 'Ethan Hunt',
      classId: 'cls-p2',
      feesTotal: 850,
      feesPaid: 0, // Outstanding
      parentId: null, // parent needs to link
      schoolId: schoolId
    }
  ];
  
  // 5. Create Payments History
  payments = [
    {
      id: 'pay-1',
      studentId: 'std-alice',
      amount: 1200,
      date: '2026-06-15',
      term: 'Term 1',
      slipUrl: 'slip_receipt_alice.jpg',
      status: 'approved',
      schoolId: schoolId
    },
    {
      id: 'pay-2',
      studentId: 'std-bob',
      amount: 600,
      date: '2026-06-20',
      term: 'Term 1',
      slipUrl: 'slip_receipt_bob.jpg',
      status: 'approved',
      schoolId: schoolId
    },
    {
      id: 'pay-3',
      studentId: 'std-ethan',
      amount: 400,
      date: '2026-07-01',
      term: 'Term 1',
      slipUrl: 'slip_receipt_ethan.jpg',
      status: 'pending', // Pending Admin review
      schoolId: schoolId
    }
  ];
  
  // 6. Create Attendance History
  attendance = [
    {
      id: 'att-1',
      date: selectedDate,
      classId: 'cls-jh1',
      studentRecords: {
        'std-alice': 'present',
        'std-bob': 'present',
        'std-charlie': 'absent'
      },
      status: 'submitted', // Mr. Davis submitted this attendance
      teacherId: teacher1Id,
      schoolId: schoolId
    }
  ];
  
  // Save flags
  localStorage.setItem(HAS_ACCOUNT, 'true');
  
  saveDatabase();
  showNotification('Demo data successfully loaded!');
  checkSession();
  updateUI();
}

// Clear Database & reset
function clearAllData() {
  localStorage.clear();
  schools = [];
  users = [];
  classes = [];
  students = [];
  attendance = [];
  payments = [];
  currentUser = null;
  currentScreen = 'visitor-landing';
  saveDatabase();
  showNotification('All data cleared.');
  updateUI();
}

// Setup action listeners
function setupEventListeners() {
  // Sidebar Controls
  document.getElementById('btn-load-demo').addEventListener('click', loadDemoData);
  document.getElementById('btn-clear-db').addEventListener('click', clearAllData);
  
  // Role toggles in the sidebar helper
  document.getElementById('tool-role-visitor').addEventListener('click', () => {
    localStorage.removeItem(SESSION_USER);
    localStorage.removeItem(HAS_ACCOUNT);
    currentUser = null;
    currentScreen = 'visitor-landing';
    updateUI();
  });
  
  document.getElementById('tool-role-returning').addEventListener('click', () => {
    localStorage.removeItem(SESSION_USER);
    localStorage.setItem(HAS_ACCOUNT, 'true');
    currentUser = null;
    currentScreen = 'returning-landing';
    updateUI();
  });
  
  document.getElementById('tool-role-admin').addEventListener('click', () => {
    simulateRoleLogin('admin');
  });
  
  document.getElementById('tool-role-teacher').addEventListener('click', () => {
    simulateRoleLogin('teacher');
  });
  
  document.getElementById('tool-role-parent').addEventListener('click', () => {
    simulateRoleLogin('parent');
  });
}

// Force login as role (helper tool)
function simulateRoleLogin(role) {
  if (users.length === 0) {
    loadDemoData();
  }
  const user = users.find(u => u.role === role);
  if (user) {
    currentUser = user;
    localStorage.setItem(SESSION_USER, JSON.stringify(currentUser));
    localStorage.setItem(HAS_ACCOUNT, 'true');
    checkSession();
    updateUI();
    showNotification(`Logged in as ${user.name} (${role.toUpperCase()})`);
  } else {
    showNotification(`No user with role ${role} found. Please load demo data first.`);
  }
}

// Trigger in-app notification popup
function showNotification(message) {
  const alertBox = document.getElementById('sim-alert');
  const alertText = document.getElementById('sim-alert-text');
  alertText.textContent = message;
  alertBox.classList.add('show');
  
  setTimeout(() => {
    alertBox.classList.remove('show');
  }, 4000);
}

// Handle dynamic screen navigation
function navigateTo(screen) {
  currentScreen = screen;
  updateUI();
}

// Toggle bottom navigation tabs
function switchAdminTab(tab) {
  activeAdminTab = tab;
  updateUI();
}

function switchTeacherTab(tab) {
  activeTeacherTab = tab;
  updateUI();
}

function switchParentTab(tab) {
  activeParentTab = tab;
  updateUI();
}

// Update control panel data labels
function updateControlPanelStats() {
  document.getElementById('stat-schools').textContent = schools.length;
  document.getElementById('stat-users').textContent = users.length;
  document.getElementById('stat-students').textContent = students.length;
  document.getElementById('stat-classes').textContent = classes.length;
  
  const statusBadge = document.getElementById('demo-status');
  if (schools.length > 0) {
    statusBadge.textContent = 'Loaded';
    statusBadge.className = 'data-badge loaded';
  } else {
    statusBadge.textContent = 'Empty';
    statusBadge.className = 'data-badge empty';
  }
}

// Render UI based on active screen and state
function updateUI() {
  // Hide all screens
  const screens = [
    'visitor-landing', 'returning-landing', 'login', 'signup',
    'admin-dashboard', 'teacher-portal', 'parent-portal'
  ];
  screens.forEach(s => {
    document.getElementById(`screen-${s}`).style.display = 'none';
  });
  
  // Show active screen
  document.getElementById(`screen-${currentScreen}`).style.display = 'flex';
  
  // Change simulator status bar styling if dark background
  const statusBar = document.querySelector('.sim-status-bar');
  if (currentScreen === 'visitor-landing') {
    statusBar.classList.add('dark-text');
  } else {
    statusBar.classList.remove('dark-text');
  }

  // Update simulator screen header text
  if (currentUser) {
    const userRoleBadges = document.querySelectorAll('.user-avatar-badge');
    const firstInitial = currentUser.name ? currentUser.name.charAt(0) : 'U';
    userRoleBadges.forEach(b => {
      b.textContent = firstInitial;
    });
  }

  // Handle specific screen rendering
  switch (currentScreen) {
    case 'visitor-landing':
      renderVisitorLanding();
      break;
    case 'returning-landing':
      renderReturningLanding();
      break;
    case 'login':
      renderLoginScreen();
      break;
    case 'signup':
      renderSignupScreen();
      break;
    case 'admin-dashboard':
      renderAdminDashboard();
      break;
    case 'teacher-portal':
      renderTeacherPortal();
      break;
    case 'parent-portal':
      renderParentPortal();
      break;
  }
  
  // Sync the quick control selector highlight active buttons
  document.querySelectorAll('.btn-control').forEach(btn => btn.classList.remove('active'));
  if (currentScreen === 'visitor-landing') {
    document.getElementById('tool-role-visitor').classList.add('active');
  } else if (currentScreen === 'returning-landing') {
    document.getElementById('tool-role-returning').classList.add('active');
  } else if (currentUser) {
    if (currentUser.role === 'admin') {
      document.getElementById('tool-role-admin').classList.add('active');
    } else if (currentUser.role === 'teacher') {
      document.getElementById('tool-role-teacher').classList.add('active');
    } else if (currentUser.role === 'parent') {
      document.getElementById('tool-role-parent').classList.add('active');
    }
  }
}

// ----------------------------------------------------
// VISITORS SCREEN RENDERERS & LOGIC
// ----------------------------------------------------
function renderVisitorLanding() {
  const container = document.getElementById('screen-visitor-landing');
  container.innerHTML = `
    <div class="visitor-landing">
      <div class="visitor-logo">
        <span style="font-weight:900;">🎓 SmartSch</span>
      </div>
      <div class="visitor-hero">
        <h2>Smart Schooling <span>Simplified</span></h2>
        <p>A multi-tenant system for seamless digital attendance, fee tracking, and parent onboarding.</p>
      </div>
      <div class="visitor-features">
        <div class="visitor-feature-card">
          <div class="visitor-feature-icon">📝</div>
          <div class="visitor-feature-info">
            <h4>Attendance Portal</h4>
            <p>Class teachers record attendance in seconds. Principals review and approve logs instantly.</p>
          </div>
        </div>
        <div class="visitor-feature-card">
          <div class="visitor-feature-icon">💰</div>
          <div class="visitor-feature-info">
            <h4>Smart Fees Tracking</h4>
            <p>Set term fees. Parents pay online, upload receipts, and check outstanding balances.</p>
          </div>
        </div>
        <div class="visitor-feature-card">
          <div class="visitor-feature-icon">🏢</div>
          <div class="visitor-feature-info">
            <h4>Multi-Tenant Setup</h4>
            <p>Onboard your entire school structure. Manage students, teachers, and admins easily.</p>
          </div>
        </div>
      </div>
      <div class="visitor-cta">
        <button class="btn-mobile-primary" onclick="navigateTo('signup')">Register Your School</button>
        <button class="btn-mobile-secondary" onclick="navigateTo('login')">Sign In</button>
      </div>
      <div class="visitor-footer">
        Powered by SmartSch Inc.
      </div>
    </div>
  `;
}

function renderReturningLanding() {
  const container = document.getElementById('screen-returning-landing');
  let userHeaderBlock = '';
  let actionsBlock = '';
  
  if (currentUser) {
    userHeaderBlock = `
      <div class="returning-welcome">
        <div class="returning-user-info">
          <h2>Hello, ${currentUser.name.split(' ')[0]}</h2>
          <p>${currentUser.role.toUpperCase()} @ ${schools.find(s=>s.id===currentUser.schoolId)?.name || 'Smart School'}</p>
        </div>
        <div class="user-avatar-badge">${currentUser.name.charAt(0)}</div>
      </div>
    `;
    actionsBlock = `
      <div class="returning-menu-section">
        <div class="returning-section-title">Your Dashboard</div>
        <div class="returning-shortcut-card" onclick="navigateTo('${currentUser.role}-dashboard' === 'admin-dashboard' ? 'admin-dashboard' : '${currentUser.role}-portal')">
          <div class="returning-shortcut-icon">🔑</div>
          <div class="returning-shortcut-text">
            <h4>Enter Dashboard</h4>
            <p>Access your ${currentUser.role} tools and reports</p>
          </div>
          <div class="returning-shortcut-arrow">→</div>
        </div>
        
        <div class="returning-shortcut-card pink" onclick="logout()">
          <div class="returning-shortcut-icon pink">🔒</div>
          <div class="returning-shortcut-text">
            <h4>Logout</h4>
            <p>Sign out of this session safely</p>
          </div>
          <div class="returning-shortcut-arrow">→</div>
        </div>
      </div>
    `;
  } else {
    userHeaderBlock = `
      <div class="returning-welcome">
        <div class="returning-user-info">
          <h2>Welcome Back!</h2>
          <p>Sign in to continue managing your school portal</p>
        </div>
        <div class="user-avatar-badge">?</div>
      </div>
    `;
    actionsBlock = `
      <div class="returning-menu-section">
        <div class="returning-section-title">Get Started</div>
        <div class="returning-shortcut-card" onclick="navigateTo('login')">
          <div class="returning-shortcut-icon">🔑</div>
          <div class="returning-shortcut-text">
            <h4>Sign In to Account</h4>
            <p>Principal, Teacher, or Parent Sign In</p>
          </div>
          <div class="returning-shortcut-arrow">→</div>
        </div>
        <div class="returning-shortcut-card pink" onclick="navigateTo('signup')">
          <div class="returning-shortcut-icon pink">🏢</div>
          <div class="returning-shortcut-text">
            <h4>Register New School</h4>
            <p>Setup a tenant account for your school</p>
          </div>
          <div class="returning-shortcut-arrow">→</div>
        </div>
      </div>
    `;
  }

  container.innerHTML = `
    <div class="returning-landing">
      <div class="returning-hero">
        <div class="returning-hero-glow"></div>
        ${userHeaderBlock}
        <div class="announcement-banner">
          <h4>SmartSch Termly Updates</h4>
          <p>Fees reports can now be generated and downloaded as PDF instantly inside the Admin Tab.</p>
        </div>
      </div>
      ${actionsBlock}
    </div>
  `;
}

// ----------------------------------------------------
// AUTHENTICATION LOGIC (Login & Signup)
// ----------------------------------------------------
function renderLoginScreen() {
  const container = document.getElementById('screen-login');
  container.innerHTML = `
    <div class="auth-screen">
      <div class="app-header-action" style="margin-bottom: 20px;" onclick="navigateToHome()">← Back</div>
      <div class="auth-header">
        <h2>Welcome Back</h2>
        <p>Sign in to your school management portal</p>
      </div>
      
      <form id="login-form" onsubmit="handleLogin(event)">
        <div class="form-group">
          <label>Email Address</label>
          <input type="email" id="login-email" class="input-mobile" required placeholder="name@school.edu">
        </div>
        
        <div class="form-group">
          <label>Password</label>
          <input type="password" id="login-password" class="input-mobile" required placeholder="••••••••">
        </div>
        
        <button type="submit" class="btn-mobile-primary" style="width:100%; margin-top: 10px;">Sign In</button>
      </form>
      
      <div class="auth-bottom">
        Don't have a school registered? <a onclick="navigateTo('signup')">Sign up here</a>
      </div>
    </div>
  `;
}

function renderSignupScreen() {
  const container = document.getElementById('screen-signup');
  let formFields = '';
  
  if (activeSignupRole === 'admin') {
    formFields = `
      <div class="form-group">
        <label>School Name</label>
        <input type="text" id="signup-school-name" class="input-mobile" required placeholder="Bright Academy">
      </div>
      <div class="form-group">
        <label>School Subdomain (Tenant Code)</label>
        <input type="text" id="signup-subdomain" class="input-mobile" required placeholder="bright">
      </div>
      <div class="form-group">
        <label>Principal Name</label>
        <input type="text" id="signup-admin-name" class="input-mobile" required placeholder="Mr. Henderson">
      </div>
      <div class="form-group">
        <label>Principal Email</label>
        <input type="email" id="signup-admin-email" class="input-mobile" required placeholder="principal@school.edu">
      </div>
      <div class="form-group">
        <label>Password</label>
        <input type="password" id="signup-admin-password" class="input-mobile" required placeholder="••••••••">
      </div>
    `;
  } else {
    formFields = `
      <div class="form-group">
        <label>School Subdomain (Tenant Code)</label>
        <input type="text" id="signup-subdomain" class="input-mobile" required placeholder="bright">
      </div>
      <div class="form-group">
        <label>Your Full Name</label>
        <input type="text" id="signup-user-name" class="input-mobile" required placeholder="John Doe">
      </div>
      <div class="form-group">
        <label>Email Address</label>
        <input type="email" id="signup-user-email" class="input-mobile" required placeholder="name@mail.com">
      </div>
      <div class="form-group">
        <label>Password</label>
        <input type="password" id="signup-user-password" class="input-mobile" required placeholder="••••••••">
      </div>
    `;
  }
  
  container.innerHTML = `
    <div class="auth-screen" style="overflow-y:auto; padding-bottom:30px;">
      <div class="app-header-action" style="margin-bottom: 20px;" onclick="navigateToHome()">← Back</div>
      <div class="auth-header" style="margin-bottom: 15px;">
        <h2>Register Account</h2>
        <p>Join a school tenant system as Admin, Teacher, or Parent</p>
      </div>
      
      <div class="form-group">
        <label>Register As</label>
        <div class="role-selector-group" style="display:flex; gap:8px; margin-bottom:12px;">
          <button type="button" class="btn-role-tab ${activeSignupRole === 'admin' ? 'active' : ''}" onclick="switchSignupRole('admin')" style="flex:1; padding:8px; border-radius:8px; border:1px solid var(--gray-200); background:${activeSignupRole==='admin'?'var(--pink-main)':'white'}; color:${activeSignupRole==='admin'?'white':'var(--dark-blue)'}; font-weight:bold; cursor:pointer; font-size:12px;">School</button>
          <button type="button" class="btn-role-tab ${activeSignupRole === 'teacher' ? 'active' : ''}" onclick="switchSignupRole('teacher')" style="flex:1; padding:8px; border-radius:8px; border:1px solid var(--gray-200); background:${activeSignupRole==='teacher'?'var(--pink-main)':'white'}; color:${activeSignupRole==='teacher'?'white':'var(--dark-blue)'}; font-weight:bold; cursor:pointer; font-size:12px;">Teacher</button>
          <button type="button" class="btn-role-tab ${activeSignupRole === 'parent' ? 'active' : ''}" onclick="switchSignupRole('parent')" style="flex:1; padding:8px; border-radius:8px; border:1px solid var(--gray-200); background:${activeSignupRole==='parent'?'var(--pink-main)':'white'}; color:${activeSignupRole==='parent'?'white':'var(--dark-blue)'}; font-weight:bold; cursor:pointer; font-size:12px;">Parent</button>
        </div>
      </div>
      
      <form id="signup-form" onsubmit="handleSignup(event)">
        ${formFields}
        <button type="submit" class="btn-mobile-primary" style="width:100%; margin-top: 10px;">Create Account</button>
      </form>
      
      <div class="auth-bottom">
        Already have an account? <a onclick="navigateTo('login')">Sign In</a>
      </div>
    </div>
  `;
}

function handleLogin(event) {
  event.preventDefault();
  const email = document.getElementById('login-email').value.trim();
  const pass = document.getElementById('login-password').value;
  
  // Find User by email and password
  const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === pass);
  if (user) {
    currentUser = user;
    localStorage.setItem(SESSION_USER, JSON.stringify(currentUser));
    localStorage.setItem(HAS_ACCOUNT, 'true');
    checkSession();
    updateUI();
    showNotification(`Welcome back, ${user.name}!`);
  } else {
    showNotification('Invalid email or password. Try principal@bright.edu / admin123');
  }
}

function handleSignup(event) {
  event.preventDefault();
  
  if (activeSignupRole === 'admin') {
    const schoolName = document.getElementById('signup-school-name').value.trim();
    const subdomain = document.getElementById('signup-subdomain').value.trim().toLowerCase();
    const adminName = document.getElementById('signup-admin-name').value.trim();
    const adminEmail = document.getElementById('signup-admin-email').value.trim();
    const adminPass = document.getElementById('signup-admin-password').value;
    
    // Check if school code exists
    if (schools.some(s => s.subdomain === subdomain)) {
      showNotification('This subdomain code is already registered.');
      return;
    }
    
    // Create School
    const schoolId = 'sch-' + Date.now();
    const newSchool = {
      id: schoolId,
      name: schoolName,
      subdomain: subdomain,
      currency: '₦'
    };
    schools.push(newSchool);
    
    // Create Admin User
    const adminUser = {
      id: 'usr-' + Date.now(),
      name: adminName,
      email: adminEmail,
      password: adminPass,
      role: 'admin',
      schoolId: schoolId
    };
    users.push(adminUser);
    
    // Register default classes for new school
    classes.push({
      id: 'cls-' + Date.now() + '-1',
      name: 'Grade 1',
      feesAmount: 500,
      teacherId: null,
      schoolId: schoolId
    });
    
    localStorage.setItem(HAS_ACCOUNT, 'true');
    saveDatabase();
    
    // Auto login
    currentUser = adminUser;
    localStorage.setItem(SESSION_USER, JSON.stringify(currentUser));
    
    showNotification('School tenant successfully created!');
    checkSession();
    updateUI();
  } else {
    const subdomain = document.getElementById('signup-subdomain').value.trim().toLowerCase();
    const userName = document.getElementById('signup-user-name').value.trim();
    const userEmail = document.getElementById('signup-user-email').value.trim();
    const userPass = document.getElementById('signup-user-password').value;
    
    // Find school by subdomain
    const school = schools.find(s => s.subdomain === subdomain);
    if (!school) {
      showNotification(`School with subdomain code "${subdomain}" not found.`);
      return;
    }
    
    // Check if email already registered
    if (users.some(u => u.email.toLowerCase() === userEmail.toLowerCase())) {
      showNotification('This email address is already registered.');
      return;
    }
    
    // Create User
    const newUser = {
      id: 'usr-' + Date.now(),
      name: userName,
      email: userEmail,
      password: userPass,
      role: activeSignupRole,
      schoolId: school.id
    };
    
    if (activeSignupRole === 'parent') {
      newUser.childrenIds = [];
    } else if (activeSignupRole === 'teacher') {
      newUser.assignedClassId = null;
    }
    
    users.push(newUser);
    localStorage.setItem(HAS_ACCOUNT, 'true');
    saveDatabase();
    
    // Auto login
    currentUser = newUser;
    localStorage.setItem(SESSION_USER, JSON.stringify(currentUser));
    
    showNotification(`${activeSignupRole.toUpperCase()} account successfully created!`);
    checkSession();
    updateUI();
  }
}

function logout() {
  currentUser = null;
  localStorage.removeItem(SESSION_USER);
  showNotification('Successfully logged out.');
  checkSession();
  updateUI();
}

function navigateToHome() {
  const hasAccount = localStorage.getItem(HAS_ACCOUNT);
  if (hasAccount === 'true') {
    navigateTo('returning-landing');
  } else {
    navigateTo('visitor-landing');
  }
}

// ----------------------------------------------------
// ADMIN DASHBOARD & CONTROLS
// ----------------------------------------------------
function renderAdminDashboard() {
  const container = document.getElementById('screen-admin-dashboard');
  
  // Tabs Layout Shell
  let tabContent = '';
  switch (activeAdminTab) {
    case 'home':
      tabContent = renderAdminHomeTab();
      break;
    case 'attendance':
      tabContent = renderAdminAttendanceTab();
      break;
    case 'fees':
      tabContent = renderAdminFeesTab();
      break;
    case 'manage':
      tabContent = renderAdminManageTab();
      break;
    case 'reports':
      tabContent = renderAdminReportsTab();
      break;
  }
  
  container.innerHTML = `
    <div class="app-tabs-layout">
      <div class="app-header">
        <h3>Admin Portal</h3>
        <span class="app-header-action" onclick="logout()">Logout</span>
      </div>
      <div class="tab-content-area">
        ${tabContent}
      </div>
      <div class="app-bottom-bar">
        <div class="tab-item ${activeAdminTab === 'home' ? 'active' : ''}" onclick="switchAdminTab('home')">
          <div class="tab-item-icon">🏠</div>
          <div>Home</div>
        </div>
        <div class="tab-item ${activeAdminTab === 'attendance' ? 'active' : ''}" onclick="switchAdminTab('attendance')">
          <div class="tab-item-icon">📋</div>
          <div>Attendance</div>
        </div>
        <div class="tab-item ${activeAdminTab === 'fees' ? 'active' : ''}" onclick="switchAdminTab('fees')">
          <div class="tab-item-icon">💰</div>
          <div>Fees</div>
        </div>
        <div class="tab-item ${activeAdminTab === 'manage' ? 'active' : ''}" onclick="switchAdminTab('manage')">
          <div class="tab-item-icon">⚙️</div>
          <div>Manage</div>
        </div>
        <div class="tab-item ${activeAdminTab === 'reports' ? 'active' : ''}" onclick="switchAdminTab('reports')">
          <div class="tab-item-icon">📊</div>
          <div>Reports</div>
        </div>
      </div>
    </div>
  `;
}

function renderAdminHomeTab() {
  const school = schools.find(s => s.id === currentUser.schoolId);
  const myStudents = students.filter(s => s.schoolId === currentUser.schoolId);
  const myTeachers = users.filter(u => u.schoolId === currentUser.schoolId && u.role === 'teacher');
  const myClasses = classes.filter(c => c.schoolId === currentUser.schoolId);
  
  // Calculate attendance status for today
  const todaysAtts = attendance.filter(a => a.schoolId === currentUser.schoolId && a.date === selectedDate);
  const classWithSubmissions = todaysAtts.filter(a => a.status === 'submitted' || a.status === 'approved').length;
  
  // Calculate fees collection
  let totalFeesDue = 0;
  let totalFeesCollected = 0;
  myStudents.forEach(st => {
    totalFeesDue += st.feesTotal;
    totalFeesCollected += st.feesPaid;
  });
  
  const pctFeesCollected = totalFeesDue > 0 ? Math.round((totalFeesCollected / totalFeesDue) * 100) : 0;

  return `
    <div class="app-screen-content">
      <div style="margin-bottom: 14px;">
        <h4 style="font-size: 18px;">${school ? school.name : 'School Management'}</h4>
        <p style="font-size: 11px; color: var(--gray-500);">Principal Console: ${currentUser.name}</p>
      </div>
      
      <div class="dashboard-summary-card">
        <div class="dashboard-summary-title">Today's Quick Summary</div>
        <div class="dashboard-summary-grid">
          <div class="summary-metric">
            <div class="val">${classWithSubmissions}/${myClasses.length}</div>
            <div class="lbl">Class Logs Submitted</div>
          </div>
          <div class="summary-metric">
            <div class="val">${pctFeesCollected}%</div>
            <div class="lbl">Fees Collection Rate</div>
          </div>
          <div class="summary-metric">
            <div class="val">${myStudents.length}</div>
            <div class="lbl">Students Enrolled</div>
          </div>
          <div class="summary-metric">
            <div class="val">${myTeachers.length}</div>
            <div class="lbl">Teachers Assigned</div>
          </div>
        </div>
      </div>
      
      <div class="announcement-banner" style="margin-top: 10px;">
        <h4>School Onboarding Guide</h4>
        <p>Use the <strong>Manage (⚙️)</strong> tab to create new classes, set fees, and assign teachers. Ensure teachers have accounts before assigning them!</p>
      </div>
    </div>
  `;
}

function renderAdminAttendanceTab() {
  const schoolClasses = classes.filter(c => c.schoolId === currentUser.schoolId);
  const schoolStudents = students.filter(s => s.schoolId === currentUser.schoolId);
  
  let rows = '';
  schoolClasses.forEach(cls => {
    const classAtt = attendance.find(a => a.classId === cls.id && a.date === selectedDate);
    const teacher = users.find(u => u.id === cls.teacherId);
    
    let statusBadge = '<span class="badge-status missing">Missing</span>';
    let actionBtn = '';
    
    if (classAtt) {
      if (classAtt.status === 'submitted') {
        statusBadge = `<span class="badge-status submitted" onclick="approveAttendance('${classAtt.id}')">Needs Review</span>`;
        actionBtn = `<button class="btn-small-action pink" onclick="approveAttendance('${classAtt.id}')">Approve</button>`;
      } else if (classAtt.status === 'approved') {
        statusBadge = '<span class="badge-status approved">Approved</span>';
      }
    }
    
    rows += `
      <div class="class-status-card">
        <div class="class-status-info">
          <h4>${cls.name}</h4>
          <p>Teacher: ${teacher ? teacher.name : 'None Assigned'}</p>
        </div>
        <div style="display:flex; align-items:center; gap:8px;">
          ${statusBadge}
          ${actionBtn}
        </div>
      </div>
    `;
  });
  
  return `
    <div class="app-screen-content">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 14px;">
        <h4 style="font-size: 16px;">School Attendance</h4>
        <input type="date" id="admin-att-date" value="${selectedDate}" onchange="changeAdminAttDate(this.value)" style="padding: 4px 8px; border-radius: 6px; border:1px solid var(--gray-300); font-size:11px;">
      </div>
      
      <p style="font-size:12px; color:var(--gray-500); margin-bottom: 12px;">Review today's student attendance logs submitted by class teachers.</p>
      
      <div class="class-status-list">
        ${rows || '<div class="parent-no-kids"><p>No classes registered in this school.</p></div>'}
      </div>
    </div>
  `;
}

function changeAdminAttDate(val) {
  selectedDate = val;
  updateUI();
}

function approveAttendance(attId) {
  const attIndex = attendance.findIndex(a => a.id === attId);
  if (attIndex !== -1) {
    attendance[attIndex].status = 'approved';
    saveDatabase();
    showNotification('Class attendance successfully approved!');
    updateUI();
  }
}

function renderAdminFeesTab() {
  const schoolStudents = students.filter(s => s.schoolId === currentUser.schoolId);
  const pendingPayments = payments.filter(p => p.schoolId === currentUser.schoolId && p.status === 'pending');
  const schoolClasses = classes.filter(c => c.schoolId === currentUser.schoolId);
  
  let slipApprovalSection = '';
  if (pendingPayments.length > 0) {
    let slips = '';
    pendingPayments.forEach(pay => {
      const student = schoolStudents.find(st => st.id === pay.studentId);
      const studentClass = schoolClasses.find(c => c.id === student?.classId);
      slips += `
        <div class="class-status-card" style="margin-bottom: 8px;">
          <div>
            <h5 style="font-size: 13px; color: var(--dark-blue);">${student ? student.name : 'Unknown Student'} (${studentClass ? studentClass.name : 'N/A'})</h5>
            <p style="font-size: 11px; color: var(--gray-500);">Amount Paid: <strong>${getCurrencySymbol()}${pay.amount}</strong> for ${pay.term}</p>
            <p style="font-size: 9px; color: var(--gray-500); cursor:pointer; text-decoration:underline; color:var(--sky-main);" onclick="viewMockSlip('${pay.slipUrl}')">📄 View uploaded slip image</p>
          </div>
          <div style="display:flex; gap: 4px;">
            <button class="btn-small-action pink" onclick="approvePayment('${pay.id}')">Approve</button>
            <button class="btn-small-action" style="background-color:var(--danger-light); color:var(--danger);" onclick="rejectPayment('${pay.id}')">Reject</button>
          </div>
        </div>
      `;
    });
    
    slipApprovalSection = `
      <div class="admin-section-card" style="border-color: var(--pink-accent); background-color:var(--pink-light);">
        <h4 style="font-size: 13px; color:var(--pink-main); margin-bottom:8px;">Pending Payment Slips (${pendingPayments.length})</h4>
        ${slips}
      </div>
    `;
  }
  
  let studentRows = '';
  schoolStudents.forEach(st => {
    const studentClass = schoolClasses.find(c => c.id === st.classId);
    const balance = st.feesTotal - st.feesPaid;
    studentRows += `
      <div class="compact-item">
        <div>
          <strong>${st.name}</strong>
          <span style="font-size:10px; color:var(--gray-500); block-display:block;">(${studentClass ? studentClass.name : 'No Class'})</span>
        </div>
        <div style="text-align: right;">
          <span style="font-size: 11px; font-weight:700; color:${balance === 0 ? 'var(--success)' : 'var(--danger)'}">
            ${getCurrencySymbol()}${balance} Bal
          </span>
          <p style="font-size: 9px; color: var(--gray-500)">Paid: ${getCurrencySymbol()}${st.feesPaid} / ${getCurrencySymbol()}${st.feesTotal}</p>
        </div>
      </div>
    `;
  });

  return `
    <div class="app-screen-content">
      <div style="margin-bottom: 12px;">
        <h4 style="font-size: 16px;">School Fees & Indebtedness</h4>
        <p style="font-size: 11px; color:var(--gray-500);">Review and approve payment slips, or view student balance logs.</p>
      </div>
      
      ${slipApprovalSection}
      
      <div class="admin-section-card">
        <div class="admin-section-card-title">
          <h4>Student Fee Balances</h4>
        </div>
        <div class="compact-list">
          ${studentRows || '<div style="text-align:center; padding: 10px; font-size:11px; color:var(--gray-500);">No students enrolled.</div>'}
        </div>
      </div>
    </div>
  `;
}

function viewMockSlip(filename) {
  showNotification(`Simulated Image: Parent uploaded ${filename}`);
  // We can show a temporary mockup image alert
  const modalContainer = document.createElement('div');
  modalContainer.className = 'sim-modal-overlay';
  modalContainer.id = 'slip-modal';
  modalContainer.innerHTML = `
    <div class="sim-modal-content" style="text-align:center;">
      <div class="sim-modal-header">
        <h4>Simulated Payment Slip Document</h4>
        <span class="close-modal-btn" onclick="document.getElementById('slip-modal').remove()">×</span>
      </div>
      <div style="padding: 20px; border: 2px dashed var(--gray-300); border-radius: 12px; margin-bottom: 15px; background: #fafafa;">
        <h3 style="font-size: 18px; color: var(--dark-blue); margin-bottom:5px;">💵 BANK WIRE TRANSFERRED</h3>
        <p style="font-size: 11px; color: var(--gray-500);">Receipt Ref: TXN-${Math.floor(Math.random()*900000 + 100000)}</p>
        <div style="height: 100px; width: 100%; display: flex; align-items:center; justify-content:center; background-color:var(--sky-pale); margin: 15px 0; border-radius:8px;">
          <strong style="color:var(--sky-dark); font-size:13px;">Bank Stamp: APPROVED TRANSACTION</strong>
        </div>
        <p style="font-size:12px; color: var(--gray-700);">File: <strong>${filename}</strong></p>
      </div>
      <button class="btn-mobile-primary" style="width:100%" onclick="document.getElementById('slip-modal').remove()">Close Viewer</button>
    </div>
  `;
  document.querySelector('.phone-screen').appendChild(modalContainer);
}

function approvePayment(payId) {
  const pay = payments.find(p => p.id === payId);
  if (pay) {
    const student = students.find(s => s.id === pay.studentId);
    if (student) {
      // update payment status
      pay.status = 'approved';
      // increment student's paid fees (making sure it doesn't exceed total fees)
      student.feesPaid = Math.min(student.feesTotal, student.feesPaid + pay.amount);
      
      saveDatabase();
      showNotification(`Approved ${getCurrencySymbol()}${pay.amount} for ${student.name}`);
      updateUI();
    }
  }
}

function rejectPayment(payId) {
  const payIndex = payments.findIndex(p => p.id === payId);
  if (payIndex !== -1) {
    payments[payIndex].status = 'rejected';
    saveDatabase();
    showNotification('Payment slip rejected.');
    updateUI();
  }
}

function renderAdminManageTab() {
  const schoolStudents = students.filter(s => s.schoolId === currentUser.schoolId);
  const schoolTeachers = users.filter(u => u.schoolId === currentUser.schoolId && u.role === 'teacher');
  const schoolClasses = classes.filter(c => c.schoolId === currentUser.schoolId);
  
  // Classes list items
  let classRows = '';
  schoolClasses.forEach(c => {
    const teacher = schoolTeachers.find(t => t.id === c.teacherId);
    classRows += `
      <div class="compact-item">
        <div>
          <strong>${c.name}</strong> 
          <span class="compact-item-meta"> - Fee: ${getCurrencySymbol()}${c.feesAmount} per term</span>
        </div>
        <div style="display:flex; align-items:center; gap: 4px;">
          <span style="font-size: 10px; color:var(--gray-500);">${teacher ? teacher.name : 'Unassigned'}</span>
          <button class="btn-small-action" onclick="showAssignTeacherModal('${c.id}')">Assign</button>
          <button class="btn-small-action pink" onclick="showRenameClassModal('${c.id}', '${c.name}', ${c.feesAmount})">Edit</button>
        </div>
      </div>
    `;
  });
  
  // Students list items
  let studentRows = '';
  schoolStudents.forEach(st => {
    const cls = schoolClasses.find(c => c.id === st.classId);
    studentRows += `
      <div class="compact-item">
        <span>${st.name} (${cls ? cls.name : 'No Class'})</span>
        <button class="btn-small-action" style="background-color:var(--danger-light); color:var(--danger);" onclick="removeStudent('${st.id}')">Remove</button>
      </div>
    `;
  });

  return `
    <div class="app-screen-content">
      <div style="margin-bottom: 12px;">
        <h4 style="font-size: 16px;">School Management</h4>
        <p style="font-size: 11px; color:var(--gray-500);">Add students, name/rename classes, assign teachers, create other admins.</p>
      </div>
      
      <!-- Classes Card -->
      <div class="admin-section-card">
        <div class="admin-section-card-title">
          <h4>Classes & Fees Amount</h4>
          <button class="btn-small-action pink" onclick="showAddClassModal()">+ Add Class</button>
        </div>
        <div class="compact-list">
          ${classRows || '<div style="text-align:center; padding: 10px; font-size:11px; color:var(--gray-500);">No classes created.</div>'}
        </div>
      </div>
      
      <!-- Students Card -->
      <div class="admin-section-card">
        <div class="admin-section-card-title">
          <h4>Students Directory</h4>
          <button class="btn-small-action pink" onclick="showAddStudentModal()">+ Add Student</button>
        </div>
        <div class="compact-list">
          ${studentRows || '<div style="text-align:center; padding: 10px; font-size:11px; color:var(--gray-500);">No students enrolled.</div>'}
        </div>
      </div>
      
      <!-- Teachers Card -->
      <div class="admin-section-card">
        <div class="admin-section-card-title">
          <h4>Teachers Directory</h4>
          <button class="btn-small-action pink" onclick="showAddTeacherModal()">+ Create Teacher</button>
        </div>
        <div class="compact-list">
          ${schoolTeachers.map(t => {
            const cls = schoolClasses.find(c => c.teacherId === t.id);
            return `
              <div class="compact-item">
                <div>
                  <strong>${t.name}</strong>
                  <span class="compact-item-meta"> - ${t.email} (${cls ? cls.name : 'No Class Assigned'})</span>
                </div>
                <button class="btn-small-action" style="background-color:var(--danger-light); color:var(--danger);" onclick="removeTeacher('${t.id}')">Remove</button>
              </div>
            `;
          }).join('') || '<div style="text-align:center; padding: 10px; font-size:11px; color:var(--gray-500);">No teachers registered.</div>'}
        </div>
      </div>

      <!-- Create Admin Card -->
      <div class="admin-section-card">
        <div class="admin-section-card-title">
          <h4>School Admins</h4>
          <button class="btn-small-action pink" onclick="showAddAdminModal()">+ Create Admin</button>
        </div>
        <div class="compact-list">
          ${users.filter(u => u.schoolId === currentUser.schoolId && u.role === 'admin').map(u => `
            <div class="compact-item">
              <span>${u.name}</span>
              <span style="font-size: 9px; color:var(--gray-500);">${u.email}</span>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- School Settings Card -->
      <div class="admin-section-card">
        <div class="admin-section-card-title">
          <h4>School Settings</h4>
        </div>
        <div class="form-group" style="padding: 10px 0 0 0; margin-bottom: 0;">
          <label>School Currency Symbol</label>
          <div style="display:flex; gap:10px; margin-top:6px;">
            <input type="text" id="setting-currency" class="input-mobile" style="flex:1;" value="${getCurrencySymbol()}" placeholder="₦">
            <button class="btn-small-action pink" onclick="updateSchoolCurrency(event)">Save</button>
          </div>
        </div>
      </div>

    </div>
  `;
}

function updateSchoolCurrency(event) {
  event.preventDefault();
  const symbol = document.getElementById('setting-currency').value.trim() || '₦';
  const school = schools.find(s => s.id === currentUser.schoolId);
  if (school) {
    school.currency = symbol;
    saveDatabase();
    showNotification(`Currency updated to ${symbol}`);
    updateUI();
  }
}

// ----------------------------------------------------
// POPUP DIALOGS SIMULATION FOR MANAGE ACTIONS
// ----------------------------------------------------
function showAddClassModal() {
  const modal = document.createElement('div');
  modal.className = 'sim-modal-overlay';
  modal.id = 'manage-modal';
  modal.innerHTML = `
    <div class="sim-modal-content">
      <div class="sim-modal-header">
        <h4>Create Class</h4>
        <span class="close-modal-btn" onclick="document.getElementById('manage-modal').remove()">×</span>
      </div>
      <form onsubmit="addClass(event)">
        <div class="form-group">
          <label>Class Name</label>
          <input type="text" id="modal-class-name" class="input-mobile" required placeholder="Primary 3">
        </div>
        <div class="form-group">
          <label>Fixed School Fees (${getCurrencySymbol()})</label>
          <input type="number" id="modal-class-fees" class="input-mobile" required placeholder="800" value="800">
        </div>
        <button type="submit" class="btn-mobile-primary" style="width:100%">Create Class</button>
      </form>
    </div>
  `;
  document.querySelector('.phone-screen').appendChild(modal);
}

function addClass(event) {
  event.preventDefault();
  const name = document.getElementById('modal-class-name').value.trim();
  const fees = parseFloat(document.getElementById('modal-class-fees').value);
  
  const newClass = {
    id: 'cls-' + Date.now(),
    name: name,
    feesAmount: fees,
    teacherId: null,
    schoolId: currentUser.schoolId
  };
  
  classes.push(newClass);
  saveDatabase();
  document.getElementById('manage-modal').remove();
  showNotification(`Created class ${name}`);
  updateUI();
}

function showRenameClassModal(classId, currentName, currentFees) {
  const modal = document.createElement('div');
  modal.className = 'sim-modal-overlay';
  modal.id = 'manage-modal';
  modal.innerHTML = `
    <div class="sim-modal-content">
      <div class="sim-modal-header">
        <h4>Edit Class Settings</h4>
        <span class="close-modal-btn" onclick="document.getElementById('manage-modal').remove()">×</span>
      </div>
      <form onsubmit="renameClass(event, '${classId}')">
        <div class="form-group">
          <label>Class Name</label>
          <input type="text" id="modal-class-name" class="input-mobile" required value="${currentName}">
        </div>
        <div class="form-group">
          <label>Fixed Termly School Fees (${getCurrencySymbol()})</label>
          <input type="number" id="modal-class-fees" class="input-mobile" required value="${currentFees}">
        </div>
        <button type="submit" class="btn-mobile-primary" style="width:100%">Save Changes</button>
      </form>
    </div>
  `;
  document.querySelector('.phone-screen').appendChild(modal);
}

function renameClass(event, classId) {
  event.preventDefault();
  const name = document.getElementById('modal-class-name').value.trim();
  const fees = parseFloat(document.getElementById('modal-class-fees').value);
  
  const clsIndex = classes.findIndex(c => c.id === classId);
  if (clsIndex !== -1) {
    classes[clsIndex].name = name;
    classes[clsIndex].feesAmount = fees;
    
    // Auto-update student fees if they belong to this class!
    students.forEach(st => {
      if (st.classId === classId) {
        st.feesTotal = fees;
      }
    });
    
    saveDatabase();
    document.getElementById('manage-modal').remove();
    showNotification('Class parameters updated!');
    updateUI();
  }
}

function showAssignTeacherModal(classId) {
  const schoolTeachers = users.filter(u => u.schoolId === currentUser.schoolId && u.role === 'teacher');
  const cls = classes.find(c => c.id === classId);
  
  const options = schoolTeachers.map(t => `<option value="${t.id}" ${cls.teacherId === t.id ? 'selected' : ''}>${t.name}</option>`).join('');
  
  const modal = document.createElement('div');
  modal.className = 'sim-modal-overlay';
  modal.id = 'manage-modal';
  modal.innerHTML = `
    <div class="sim-modal-content">
      <div class="sim-modal-header">
        <h4>Assign Teacher</h4>
        <span class="close-modal-btn" onclick="document.getElementById('manage-modal').remove()">×</span>
      </div>
      <form onsubmit="assignTeacher(event, '${classId}')">
        <div class="form-group">
          <label>Select Teacher for ${cls.name}</label>
          <select id="modal-teacher-select" class="select-mobile">
            <option value="">Unassigned</option>
            ${options}
          </select>
        </div>
        <p style="font-size:10px; color:var(--gray-500); margin-bottom:12px;">Note: Teachers must register and login to take attendance for this class.</p>
        <button type="submit" class="btn-mobile-primary" style="width:100%">Assign to Class</button>
      </form>
    </div>
  `;
  document.querySelector('.phone-screen').appendChild(modal);
}

function assignTeacher(event, classId) {
  event.preventDefault();
  const teacherId = document.getElementById('modal-teacher-select').value;
  
  const clsIndex = classes.findIndex(c => c.id === classId);
  if (clsIndex !== -1) {
    // 1. If this teacher was previously assigned to a different class, clear it from that class
    if (teacherId) {
      classes.forEach(c => {
        if (c.schoolId === currentUser.schoolId && c.teacherId === teacherId && c.id !== classId) {
          c.teacherId = null;
        }
      });
    }

    // 2. If another teacher was assigned to this class, clear their assignedClassId
    const oldTeacherId = classes[clsIndex].teacherId;
    if (oldTeacherId && oldTeacherId !== teacherId) {
      const oldTeacher = users.find(u => u.id === oldTeacherId);
      if (oldTeacher) {
        oldTeacher.assignedClassId = null;
      }
    }

    // 3. Update class teacherId
    classes[clsIndex].teacherId = teacherId || null;
    
    // 4. Update teachers' assignedClassId
    users.forEach(u => {
      if (u.role === 'teacher' && u.schoolId === currentUser.schoolId) {
        if (u.id === teacherId) {
          u.assignedClassId = classId;
        } else if (u.assignedClassId === classId) {
          // remove class association from previous teacher
          u.assignedClassId = null;
        }
      }
    });
    
    saveDatabase();
    document.getElementById('manage-modal').remove();
    showNotification('Teacher assigned successfully!');
    updateUI();
  }
}

function showAddTeacherModal() {
  const modal = document.createElement('div');
  modal.className = 'sim-modal-overlay';
  modal.id = 'manage-modal';
  modal.innerHTML = `
    <div class="sim-modal-content">
      <div class="sim-modal-header">
        <h4>Add Teacher</h4>
        <span class="close-modal-btn" onclick="document.getElementById('manage-modal').remove()">×</span>
      </div>
      <form onsubmit="addTeacher(event)">
        <div class="form-group">
          <label>Teacher Full Name</label>
          <input type="text" id="modal-teacher-name" class="input-mobile" required placeholder="Mrs. Carter">
        </div>
        <div class="form-group">
          <label>Teacher Email</label>
          <input type="email" id="modal-teacher-email" class="input-mobile" required placeholder="carter@school.edu">
        </div>
        <div class="form-group">
          <label>Password</label>
          <input type="password" id="modal-teacher-password" class="input-mobile" required placeholder="••••••••">
        </div>
        <button type="submit" class="btn-mobile-primary" style="width:100%">Create Teacher User</button>
      </form>
    </div>
  `;
  document.querySelector('.phone-screen').appendChild(modal);
}

function addTeacher(event) {
  event.preventDefault();
  const name = document.getElementById('modal-teacher-name').value.trim();
  const email = document.getElementById('modal-teacher-email').value.trim();
  const password = document.getElementById('modal-teacher-password').value;
  
  if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
    showNotification('Email is already registered.');
    return;
  }
  
  const newTeacher = {
    id: 'usr-' + Date.now(),
    name: name,
    email: email,
    password: password,
    role: 'teacher',
    schoolId: currentUser.schoolId,
    assignedClassId: null
  };
  
  users.push(newTeacher);
  saveDatabase();
  document.getElementById('manage-modal').remove();
  showNotification(`Created Teacher ${name}`);
  updateUI();
}

function removeTeacher(teacherId) {
  const tIndex = users.findIndex(u => u.id === teacherId && u.role === 'teacher' && u.schoolId === currentUser.schoolId);
  if (tIndex !== -1) {
    const tName = users[tIndex].name;
    users.splice(tIndex, 1);
    
    // Unassign class teacher reference
    classes.forEach(c => {
      if (c.teacherId === teacherId) {
        c.teacherId = null;
      }
    });
    
    saveDatabase();
    showNotification(`Teacher ${tName} removed.`);
    updateUI();
  }
}

function showAddStudentModal() {
  const schoolClasses = classes.filter(c => c.schoolId === currentUser.schoolId);
  const options = schoolClasses.map(c => `<option value="${c.id}">${c.name} (Fees: ${getCurrencySymbol()}${c.feesAmount})</option>`).join('');
  
  const modal = document.createElement('div');
  modal.className = 'sim-modal-overlay';
  modal.id = 'manage-modal';
  modal.innerHTML = `
    <div class="sim-modal-content">
      <div class="sim-modal-header">
        <h4>Add Student</h4>
        <span class="close-modal-btn" onclick="document.getElementById('manage-modal').remove()">×</span>
      </div>
      <form onsubmit="addStudent(event)">
        <div class="form-group">
          <label>Student Full Name</label>
          <input type="text" id="modal-std-name" class="input-mobile" required placeholder="John Doe">
        </div>
        <div class="form-group">
          <label>Assign to Class</label>
          <select id="modal-std-class" class="select-mobile" required>
            ${options || '<option value="">No Classes Created Yet</option>'}
          </select>
        </div>
        <button type="submit" class="btn-mobile-primary" style="width:100%" ${!options ? 'disabled' : ''}>Enroll Student</button>
      </form>
    </div>
  `;
  document.querySelector('.phone-screen').appendChild(modal);
}

function addStudent(event) {
  event.preventDefault();
  const name = document.getElementById('modal-std-name').value.trim();
  const classId = document.getElementById('modal-std-class').value;
  
  const cls = classes.find(c => c.id === classId);
  const fees = cls ? cls.feesAmount : 0;
  
  const newStudent = {
    id: 'std-' + Date.now(),
    name: name,
    classId: classId,
    feesTotal: fees,
    feesPaid: 0,
    parentId: null,
    schoolId: currentUser.schoolId
  };
  
  students.push(newStudent);
  saveDatabase();
  document.getElementById('manage-modal').remove();
  showNotification(`Enrolled student ${name}`);
  updateUI();
}

function removeStudent(studentId) {
  if (confirm("Are you sure you want to remove this student?")) {
    students = students.filter(s => s.id !== studentId);
    // remove from payments as well
    payments = payments.filter(p => p.studentId !== studentId);
    
    // remove from parent childrenIds lists
    users.forEach(u => {
      if (u.role === 'parent' && u.childrenIds) {
        u.childrenIds = u.childrenIds.filter(id => id !== studentId);
      }
    });
    
    saveDatabase();
    showNotification('Student record removed.');
    updateUI();
  }
}

function showAddAdminModal() {
  const modal = document.createElement('div');
  modal.className = 'sim-modal-overlay';
  modal.id = 'manage-modal';
  modal.innerHTML = `
    <div class="sim-modal-content">
      <div class="sim-modal-header">
        <h4>Create School Assistant Admin</h4>
        <span class="close-modal-btn" onclick="document.getElementById('manage-modal').remove()">×</span>
      </div>
      <form onsubmit="addAdmin(event)">
        <div class="form-group">
          <label>Admin Full Name</label>
          <input type="text" id="modal-admin-name" class="input-mobile" required placeholder="Mrs. Jones">
        </div>
        <div class="form-group">
          <label>Admin Email</label>
          <input type="email" id="modal-admin-email" class="input-mobile" required placeholder="jones@school.edu">
        </div>
        <div class="form-group">
          <label>Admin Password</label>
          <input type="password" id="modal-admin-password" class="input-mobile" required placeholder="••••••••">
        </div>
        <button type="submit" class="btn-mobile-primary" style="width:100%">Create Admin User</button>
      </form>
    </div>
  `;
  document.querySelector('.phone-screen').appendChild(modal);
}

function addAdmin(event) {
  event.preventDefault();
  const name = document.getElementById('modal-admin-name').value.trim();
  const email = document.getElementById('modal-admin-email').value.trim();
  const password = document.getElementById('modal-admin-password').value;
  
  if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
    showNotification('Email is already registered.');
    return;
  }
  
  const newAdmin = {
    id: 'usr-' + Date.now(),
    name: name,
    email: email,
    password: password,
    role: 'admin',
    schoolId: currentUser.schoolId
  };
  
  users.push(newAdmin);
  saveDatabase();
  document.getElementById('manage-modal').remove();
  showNotification(`Created Admin ${name}`);
  updateUI();
}

// ----------------------------------------------------
// REPORTS LOGIC & PDF BUILDER
// ----------------------------------------------------
function renderAdminReportsTab() {
  return `
    <div class="app-screen-content">
      <div style="margin-bottom: 14px;">
        <h4 style="font-size: 16px;">Reports & Downloads</h4>
        <p style="font-size: 11px; color:var(--gray-500);">Download daily, weekly, monthly administrative PDF reports.</p>
      </div>
      
      <div class="quick-instructions">
        <h5>PDF Exporter</h5>
        <p>Reports are dynamically generated using active school registry values and downloadable instantly as a PDF.</p>
      </div>
      
      <div class="class-status-list">
        <div class="report-item-row">
          <div class="report-item-meta">
            <h5>Daily Student Attendance</h5>
            <p>Export today's school-wide present/absent log</p>
          </div>
          <button class="btn-small-action pink" onclick="downloadReport('attendance', 'daily')">Download</button>
        </div>
        
        <div class="report-item-row">
          <div class="report-item-meta">
            <h5>Weekly Attendance Summary</h5>
            <p>Historical weekly metrics of attendance</p>
          </div>
          <button class="btn-small-action pink" onclick="downloadReport('attendance', 'weekly')">Download</button>
        </div>
        
        <div class="report-item-row">
          <div class="report-item-meta">
            <h5>School Fees Payment Status</h5>
            <p>Indebtedness, payment logs, and overall balance sheet</p>
          </div>
          <button class="btn-small-action pink" onclick="downloadReport('fees', 'monthly')">Download</button>
        </div>
      </div>
    </div>
  `;
}

// Client-side print layout downloader triggers PDF print layout directly
function downloadReport(type, period) {
  const school = schools.find(s => s.id === currentUser.schoolId);
  const myStudents = students.filter(s => s.schoolId === currentUser.schoolId);
  const myClasses = classes.filter(c => c.schoolId === currentUser.schoolId);
  const myPayments = payments.filter(p => p.schoolId === currentUser.schoolId);
  
  // Format HTML Template dynamically
  let title = '';
  let content = '';
  let totalsHtml = '';
  
  if (type === 'attendance') {
    title = `${period.toUpperCase()} ATTENDANCE REPORT`;
    
    // Attendance statistics
    const todayLog = attendance.filter(a => a.schoolId === currentUser.schoolId && a.date === selectedDate);
    let totalPresent = 0;
    let totalAbsent = 0;
    
    let tableRows = '';
    myStudents.forEach((st, idx) => {
      const cls = myClasses.find(c => c.id === st.classId);
      // find student status in today log
      let statusText = 'N/A (Missing Log)';
      todayLog.forEach(log => {
        if (log.studentRecords[st.id]) {
          statusText = log.studentRecords[st.id].toUpperCase();
          if (log.studentRecords[st.id] === 'present') totalPresent++;
          else totalAbsent++;
        }
      });
      
      tableRows += `
        <tr>
          <td>${idx + 1}</td>
          <td>${st.name}</td>
          <td>${cls ? cls.name : 'Unassigned'}</td>
          <td>${selectedDate}</td>
          <td style="font-weight:bold; color:${statusText === 'PRESENT' ? 'green' : 'red'}">${statusText}</td>
        </tr>
      `;
    });
    
    totalsHtml = `
      <div class="pdf-summary-card">
        <h4>Enrolled Students</h4>
        <p>${myStudents.length}</p>
      </div>
      <div class="pdf-summary-card">
        <h4>Present Today</h4>
        <p>${totalPresent}</p>
      </div>
      <div class="pdf-summary-card">
        <h4>Absent Today</h4>
        <p>${totalAbsent}</p>
      </div>
    `;
    
    content = `
      <table class="pdf-table">
        <thead>
          <tr>
            <th style="width:50px;">S/N</th>
            <th>Student Name</th>
            <th>Class</th>
            <th>Date</th>
            <th>Attendance Status</th>
          </tr>
        </thead>
        <tbody>
          ${tableRows || '<tr><td colspan="5" style="text-align:center;">No attendance records matching database search.</td></tr>'}
        </tbody>
      </table>
    `;
  } else {
    title = `${period.toUpperCase()} FEES COLLECTION SUMMARY`;
    
    let totalFeesCollected = 0;
    let totalOutstanding = 0;
    
    let tableRows = '';
    myStudents.forEach((st, idx) => {
      const cls = myClasses.find(c => c.id === st.classId);
      const balance = st.feesTotal - st.feesPaid;
      totalFeesCollected += st.feesPaid;
      totalOutstanding += balance;
      
      tableRows += `
        <tr>
          <td>${idx + 1}</td>
          <td>${st.name}</td>
          <td>${cls ? cls.name : 'Unassigned'}</td>
          <td>${getCurrencySymbol()}${st.feesTotal}</td>
          <td>${getCurrencySymbol()}${st.feesPaid}</td>
          <td style="font-weight:bold; color:${balance === 0 ? 'green' : 'red'}">${getCurrencySymbol()}${balance}</td>
        </tr>
      `;
    });
    
    totalsHtml = `
      <div class="pdf-summary-card">
        <h4>Total Expected Fees</h4>
        <p>${getCurrencySymbol()}${totalFeesCollected + totalOutstanding}</p>
      </div>
      <div class="pdf-summary-card">
        <h4>Total Collected</h4>
        <p>${getCurrencySymbol()}${totalFeesCollected}</p>
      </div>
      <div class="pdf-summary-card">
        <h4>Outstanding Debt</h4>
        <p>${getCurrencySymbol()}${totalOutstanding}</p>
      </div>
    `;
    
    content = `
      <table class="pdf-table">
        <thead>
          <tr>
            <th style="width:50px;">S/N</th>
            <th>Student Name</th>
            <th>Class</th>
            <th>Fees Amount</th>
            <th>Paid Amount</th>
            <th>Balance Due</th>
          </tr>
        </thead>
        <tbody>
          ${tableRows || '<tr><td colspan="6" style="text-align:center;">No students details found.</td></tr>'}
        </tbody>
      </table>
      
      <h3 style="margin-top: 40px; margin-bottom: 15px; color:var(--dark-blue);">Recent Payment Receipts</h3>
      <table class="pdf-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Student</th>
            <th>Amount Paid</th>
            <th>Term</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          ${myPayments.map(p => {
            const student = myStudents.find(st => st.id === p.studentId);
            return `
              <tr>
                <td>${p.date}</td>
                <td>${student ? student.name : 'Unknown'}</td>
                <td>${getCurrencySymbol()}${p.amount}</td>
                <td>${p.term}</td>
                <td style="text-transform:uppercase; font-weight:700;">${p.status}</td>
              </tr>
            `;
          }).join('') || '<tr><td colspan="5" style="text-align:center;">No payment receipts found.</td></tr>'}
        </tbody>
      </table>
    `;
  }
  
  // Inject contents and trigger printer interface
  const printableArea = document.getElementById('pdf-report-template');
  printableArea.innerHTML = `
    <div class="pdf-header">
      <div>
        <h1>${school ? school.name.toUpperCase() : 'SMARTSCH TENANT'}</h1>
        <p>Address: Administrative Office School Portal</p>
      </div>
      <div class="meta">
        <p>Report Date: ${new Date().toLocaleDateString()}</p>
        <p>Admin Officer: ${currentUser.name}</p>
        <p>Tenant ID: ${currentUser.schoolId}</p>
      </div>
    </div>
    
    <div class="pdf-title-block">
      <h2>${title}</h2>
      <p>Official School Administrative Document</p>
    </div>
    
    <div class="pdf-summary-grid">
      ${totalsHtml}
    </div>
    
    ${content}
    
    <div class="pdf-footer">
      <p>This document is generated digitally. Verified school administrative output. Generated via SmartSch Expo Portal.</p>
    </div>
  `;
  
  // Open printable area in a new blank frame and call print
  const printWindow = window.open('', '_blank', 'width=900,height=800');
  printWindow.document.write('<html><head><title>Administrative School Report</title>');
  printWindow.document.write('<style>');
  printWindow.document.write(`
    body { font-family: sans-serif; padding: 30px; }
    .pdf-header { display: flex; justify-content: space-between; border-bottom: 2px solid #1e3a8a; padding-bottom: 15px; margin-bottom: 20px; }
    .pdf-header h1 { margin:0; color: #1e3a8a; font-size: 22px; }
    .meta { text-align: right; font-size: 11px; color:#555; }
    .pdf-title-block { text-align: center; margin: 20px 0; }
    .pdf-title-block h2 { color: #1e3a8a; font-size:18px; margin:0; }
    .pdf-title-block p { font-size: 11px; color:#666; margin:4px 0 0 0; }
    .pdf-summary-grid { display: flex; gap: 15px; margin-bottom: 25px; }
    .pdf-summary-card { flex:1; border: 1px solid #ccc; border-radius: 6px; padding: 10px; text-align:center; }
    .pdf-summary-card h4 { font-size:11px; color:#555; margin:0 0 5px 0; }
    .pdf-summary-card p { font-size: 18px; font-weight:bold; margin:0; color:#1e3a8a; }
    .pdf-table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
    .pdf-table th { background-color: #1e3a8a; color: white; padding: 8px; text-align:left; font-size:11px; }
    .pdf-table td { border-bottom: 1px solid #ddd; padding: 8px; font-size:10px; }
    .pdf-footer { border-top: 1px solid #ddd; margin-top: 30px; padding-top: 15px; text-align:center; font-size: 9px; color:#666; }
  `);
  printWindow.document.write('</style></head><body>');
  printWindow.document.write(printableArea.innerHTML);
  printWindow.document.write('</body></html>');
  printWindow.document.close();
  
  // Trigger Print to save as PDF
  setTimeout(() => {
    printWindow.print();
  }, 500);
  
  showNotification('Opened report viewer. Please confirm to print/save as PDF.');
}

// ----------------------------------------------------
// TEACHER PORTAL SCREEN
// ----------------------------------------------------
function renderTeacherPortal() {
  const container = document.getElementById('screen-teacher-portal');
  
  // Find assigned class
  const assignedClass = classes.find(c => c.id === currentUser.assignedClassId);
  
  let tabContent = '';
  if (activeTeacherTab === 'take-attendance') {
    tabContent = renderTeacherTakeAttendance(assignedClass);
  } else {
    tabContent = renderTeacherHistory(assignedClass);
  }
  
  container.innerHTML = `
    <div class="app-tabs-layout">
      <div class="app-header">
        <div>
          <h3>Teacher Portal</h3>
          <p style="font-size:10px; color:var(--gray-500); margin:0;">Class: ${assignedClass ? assignedClass.name : 'No Class Assigned'}</p>
        </div>
        <span class="app-header-action" onclick="logout()">Logout</span>
      </div>
      <div class="tab-content-area">
        ${tabContent}
      </div>
      <div class="app-bottom-bar">
        <div class="tab-item ${activeTeacherTab === 'take-attendance' ? 'active' : ''}" onclick="switchTeacherTab('take-attendance')">
          <div class="tab-item-icon">📋</div>
          <div>Take Attendance</div>
        </div>
        <div class="tab-item ${activeTeacherTab === 'history' ? 'active' : ''}" onclick="switchTeacherTab('history')">
          <div class="tab-item-icon">⏳</div>
          <div>History Logs</div>
        </div>
      </div>
    </div>
  `;
}

function renderTeacherTakeAttendance(assignedClass) {
  if (!assignedClass) {
    return `
      <div class="app-screen-content">
        <div class="parent-no-kids">
          <h4>No Class Assigned</h4>
          <p>You have not been assigned to a class by the administrator yet. Please ask the Principal to link your profile to a class in the Manage panel.</p>
        </div>
      </div>
    `;
  }
  
  // Get students of this class
  const classStudents = students.filter(s => s.classId === assignedClass.id);
  
  // Find or create attendance entry for today
  let classAtt = attendance.find(a => a.classId === assignedClass.id && a.date === selectedDate);
  if (!classAtt) {
    // create draft attendance records
    classAtt = {
      id: 'att-' + Date.now(),
      date: selectedDate,
      classId: assignedClass.id,
      studentRecords: {},
      status: 'draft',
      teacherId: currentUser.id,
      schoolId: currentUser.schoolId
    };
    // default to present
    classStudents.forEach(st => {
      classAtt.studentRecords[st.id] = 'present';
    });
    // add to list
    attendance.push(classAtt);
    saveDatabase();
  }
  
  let checklistRows = '';
  classStudents.forEach(st => {
    const status = classAtt.studentRecords[st.id] || 'present';
    checklistRows += `
      <div class="checklist-item">
        <div class="checklist-info">
          <h5>${st.name}</h5>
          <span>Student ID: ${st.id}</span>
        </div>
        <div class="att-toggles">
          <button class="att-btn present ${status === 'present' ? 'active' : ''}" ${classAtt.status === 'approved' ? 'disabled' : ''} onclick="updateStudentAttStatus('${classAtt.id}', '${st.id}', 'present')">P</button>
          <button class="att-btn late ${status === 'late' ? 'active' : ''}" ${classAtt.status === 'approved' ? 'disabled' : ''} onclick="updateStudentAttStatus('${classAtt.id}', '${st.id}', 'late')">L</button>
          <button class="att-btn absent ${status === 'absent' ? 'active' : ''}" ${classAtt.status === 'approved' ? 'disabled' : ''} onclick="updateStudentAttStatus('${classAtt.id}', '${st.id}', 'absent')">A</button>
        </div>
      </div>
    `;
  });
  
  let submitBtn = '';
  if (classAtt.status === 'draft') {
    submitBtn = `<button class="btn-mobile-primary" style="width:100%; margin-top:20px;" onclick="submitAttendanceToAdmin('${classAtt.id}')">Submit Attendance to Principal</button>`;
  } else if (classAtt.status === 'submitted') {
    submitBtn = `
      <div style="background-color: var(--warning-light); border: 1.5px dashed var(--warning); border-radius:10px; padding:12px; margin-top:20px; text-align:center;">
        <span style="color:var(--warning); font-size:12px; font-weight:700;">Submitted to Admin (Pending Review)</span>
      </div>
    `;
  } else if (classAtt.status === 'approved') {
    submitBtn = `
      <div style="background-color: var(--success-light); border: 1.5px dashed var(--success); border-radius:10px; padding:12px; margin-top:20px; text-align:center;">
        <span style="color:var(--success); font-size:12px; font-weight:700;">Approved & Locked by Principal</span>
      </div>
    `;
  }

  return `
    <div class="app-screen-content">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
        <h4 style="font-size:14px; color:var(--dark-blue);">Onboard Sheet: ${assignedClass.name}</h4>
        <span style="font-size:11px; font-weight:bold; color:var(--pink-main);">${selectedDate}</span>
      </div>
      
      <div class="attendance-checklist">
        ${checklistRows || '<div style="text-align:center; padding:20px; color:var(--gray-500);">No students enrolled in this class.</div>'}
      </div>
      
      ${checklistRows ? submitBtn : ''}
    </div>
  `;
}

function updateStudentAttStatus(attId, studentId, status) {
  const att = attendance.find(a => a.id === attId);
  if (att && att.status === 'draft') {
    att.studentRecords[studentId] = status;
    saveDatabase();
    updateUI();
  }
}

function submitAttendanceToAdmin(attId) {
  const attIndex = attendance.findIndex(a => a.id === attId);
  if (attIndex !== -1) {
    attendance[attIndex].status = 'submitted';
    saveDatabase();
    showNotification('Class attendance submitted to Principal!');
    updateUI();
  }
}

function renderTeacherHistory(assignedClass) {
  if (!assignedClass) return '<div class="app-screen-content"><p>No history logs available.</p></div>';
  
  const classAtts = attendance.filter(a => a.classId === assignedClass.id);
  
  return `
    <div class="app-screen-content">
      <h4 style="font-size:15px; margin-bottom:12px;">Attendance History Logs</h4>
      
      <div class="class-status-list">
        ${classAtts.map(a => `
          <div class="class-status-card">
            <div>
              <strong style="color:var(--dark-blue); font-size:13px;">${a.date}</strong>
              <p style="font-size:10px; color:var(--gray-500)">Log status: <span style="text-transform:uppercase; font-weight:700;">${a.status}</span></p>
            </div>
            <span class="badge-status ${a.status === 'approved' ? 'approved' : 'submitted'}">${a.status}</span>
          </div>
        `).join('') || '<p style="text-align:center; font-size:12px; color:var(--gray-500); padding:20px;">No historical logs found.</p>'}
      </div>
    </div>
  `;
}

// ----------------------------------------------------
// PARENT PORTAL SCREEN
// ----------------------------------------------------
function renderParentPortal() {
  const container = document.getElementById('screen-parent-portal');
  
  let tabContent = '';
  if (activeParentTab === 'kids') {
    tabContent = renderParentKidsTab();
  } else {
    tabContent = renderParentAddKidTab();
  }
  
  container.innerHTML = `
    <div class="app-tabs-layout">
      <div class="app-header">
        <div>
          <h3>Parent Portal</h3>
          <p style="font-size:10px; color:var(--gray-500); margin:0;">User: ${currentUser.name}</p>
        </div>
        <span class="app-header-action" onclick="logout()">Logout</span>
      </div>
      <div class="tab-content-area">
        ${tabContent}
      </div>
      <div class="app-bottom-bar">
        <div class="tab-item ${activeParentTab === 'kids' ? 'active' : ''}" onclick="switchParentTab('kids')">
          <div class="tab-item-icon">👦</div>
          <div>My Children</div>
        </div>
        <div class="tab-item ${activeParentTab === 'add-kid' ? 'active' : ''}" onclick="switchParentTab('add-kid')">
          <div class="tab-item-icon">➕</div>
          <div>Add Child</div>
        </div>
      </div>
    </div>
  `;
}

function renderParentKidsTab() {
  const childrenIds = currentUser.childrenIds || [];
  
  if (childrenIds.length === 0) {
    return `
      <div class="app-screen-content">
        <div class="parent-no-kids">
          <h4>No Children Linked</h4>
          <p>Please tag yourself to your children to view their classes, check attendance logs, and pay termly school fees.</p>
          <button class="btn-mobile-primary" onclick="switchParentTab('add-kid')">Link a Student Account</button>
        </div>
      </div>
    `;
  }
  
  let cards = '';
  childrenIds.forEach(id => {
    const student = students.find(s => s.id === id);
    if (student) {
      const cls = classes.find(c => c.id === student.classId);
      const balance = student.feesTotal - student.feesPaid;
      const progressPercent = student.feesTotal > 0 ? (student.feesPaid / student.feesTotal) * 100 : 100;
      
      // Get recent payments
      const childPayments = payments.filter(p => p.studentId === student.id);
      
      cards += `
        <div class="kid-status-card">
          <div class="kid-header">
            <div class="kid-info">
              <h4>${student.name}</h4>
              <p>Class: <strong>${cls ? cls.name : 'Not Assigned'}</strong></p>
            </div>
            <span class="badge-status ${balance === 0 ? 'approved' : 'missing'}">${balance === 0 ? 'Paid' : 'Unpaid'}</span>
          </div>
          
          <div class="kid-fees-section">
            <div class="fees-metrics">
              <div>Total Fees: <strong>${getCurrencySymbol()}${student.feesTotal}</strong></div>
              <div>Balance: <strong>${getCurrencySymbol()}${balance}</strong></div>
            </div>
            <div class="progress-bar-container">
              <div class="progress-bar-fill" style="width: ${progressPercent}%"></div>
            </div>
          </div>
          
          <!-- Pay Fees trigger -->
          ${balance > 0 ? `
            <div class="slip-uploader" onclick="showFeePaymentModal('${student.id}', ${balance})">
              <p>💳 Pay Term Fees (${getCurrencySymbol()}${balance} outstanding)</p>
              <span>Click here to upload payment receipt slip</span>
            </div>
          ` : '<p style="font-size:11px; font-weight:700; color:var(--success); text-align:center;">✓ Term fees fully cleared.</p>'}
          
          <!-- Payment Receipts log -->
          ${childPayments.length > 0 ? `
            <div style="margin-top:12px;">
              <span style="font-size:10px; color:var(--gray-500); font-weight:700;">Receipt Logs:</span>
              <div style="display:flex; flex-direction:column; gap:4px; margin-top:4px;">
                ${childPayments.map(p => `
                  <div style="display:flex; justify-content:space-between; font-size:10px; background-color:var(--gray-100); padding:4px 8px; border-radius:6px;">
                    <span>${getCurrencySymbol()}${p.amount} (${p.term})</span>
                    <span style="font-weight:bold; color:${p.status === 'approved' ? 'green' : 'var(--warning)'}">${p.status.toUpperCase()}</span>
                  </div>
                `).join('')}
              </div>
            </div>
          ` : ''}
        </div>
      `;
    }
  });

  return `
    <div class="app-screen-content">
      <h4 style="font-size: 15px; margin-bottom: 12px;">Linked Children</h4>
      ${cards}
    </div>
  `;
}

function showFeePaymentModal(studentId, maxAmount) {
  selectedStudentId = studentId;
  currentUploadedSlip = null;
  
  const modal = document.createElement('div');
  modal.className = 'sim-modal-overlay';
  modal.id = 'payment-modal';
  modal.innerHTML = `
    <div class="sim-modal-content">
      <div class="sim-modal-header">
        <h4>Upload Fee Payment Slip</h4>
        <span class="close-modal-btn" onclick="document.getElementById('payment-modal').remove()">×</span>
      </div>
      <form onsubmit="submitPaymentSlip(event, '${studentId}')">
        <div class="form-group">
          <label>Amount Paid (${getCurrencySymbol()})</label>
          <input type="number" id="pay-amount" class="input-mobile" required min="1" max="${maxAmount}" value="${maxAmount}">
        </div>
        <div class="form-group">
          <label>Select Term</label>
          <select id="pay-term" class="select-mobile" required>
            <option value="Term 1">Term 1 (Current)</option>
            <option value="Term 2">Term 2</option>
            <option value="Term 3">Term 3</option>
          </select>
        </div>
        <div class="form-group">
          <label>Upload Slip Receipt</label>
          <div class="slip-uploader" style="border-style:dashed;" onclick="triggerFileMock()">
            <p id="mock-uploader-text">📂 Choose file / receipt image</p>
            <span id="mock-uploader-sub">Click here to generate a mock payment receipt.</span>
          </div>
          <div id="mock-upload-status" class="uploaded-slip-name" style="display:none;">
            ✓ receipt_stamp_slip.png Ready
          </div>
        </div>
        <button type="submit" class="btn-mobile-primary" style="width:100%">Submit Slip to Principal</button>
      </form>
    </div>
  `;
  document.querySelector('.phone-screen').appendChild(modal);
}

function triggerFileMock() {
  currentUploadedSlip = `slip_receipt_${Date.now()}.jpg`;
  document.getElementById('mock-uploader-text').textContent = '📄 Receipt Selected';
  document.getElementById('mock-uploader-sub').textContent = 'Click again to change';
  document.getElementById('mock-upload-status').style.display = 'flex';
  showNotification('Mock Payment Slip Attached!');
}

function submitPaymentSlip(event, studentId) {
  event.preventDefault();
  const amount = parseFloat(document.getElementById('pay-amount').value);
  const term = document.getElementById('pay-term').value;
  
  if (!currentUploadedSlip) {
    showNotification('Please attach/upload a receipt slip first.');
    return;
  }
  
  const paymentRecord = {
    id: 'pay-' + Date.now(),
    studentId: studentId,
    amount: amount,
    date: new Date().toISOString().split('T')[0],
    term: term,
    slipUrl: currentUploadedSlip,
    status: 'pending',
    schoolId: currentUser.schoolId
  };
  
  payments.push(paymentRecord);
  saveDatabase();
  document.getElementById('payment-modal').remove();
  showNotification('Payment slip submitted! Pending Principal approval.');
  updateUI();
}

function renderParentAddKidTab() {
  const schoolStudents = students.filter(s => s.schoolId === currentUser.schoolId);
  const childrenIds = currentUser.childrenIds || [];
  
  // filter out already linked students
  const unlinkedStudents = schoolStudents.filter(st => !childrenIds.includes(st.id));
  
  let options = unlinkedStudents.map(st => `<option value="${st.id}">${st.name}</option>`).join('');
  
  return `
    <div class="app-screen-content">
      <h4 style="font-size: 15px; margin-bottom: 12px;">Link Child Account</h4>
      
      <div class="parent-no-kids" style="text-align: left;">
        <h5 style="font-size: 13px; color:var(--dark-blue); margin-bottom:6px;">Tag student to your profile</h5>
        <p style="font-size:11px; margin-bottom: 14px;">Select your child or ward's name from the official school registration list below.</p>
        
        <form onsubmit="linkChild(event)">
          <div class="form-group">
            <label>Student Profile</label>
            <select id="link-student-select" class="select-mobile" required>
              <option value="">-- Choose Student --</option>
              ${options}
            </select>
          </div>
          <button type="submit" class="btn-mobile-primary" style="width:100%" ${!options ? 'disabled' : ''}>Link Student Profile</button>
        </form>
        
        ${!options ? '<p style="font-size:10px; color:var(--danger); margin-top:8px;">No unlinked students found. Ensure the admin has added students in the management database first.</p>' : ''}
      </div>
    </div>
  `;
}

function linkChild(event) {
  event.preventDefault();
  const studentId = document.getElementById('link-student-select').value;
  
  if (!studentId) return;
  
  if (!currentUser.childrenIds) {
    currentUser.childrenIds = [];
  }
  
  currentUser.childrenIds.push(studentId);
  
  // also link parentId in student record
  const stIndex = students.findIndex(s => s.id === studentId);
  if (stIndex !== -1) {
    students[stIndex].parentId = currentUser.id;
  }
  
  // update user record in users database
  const userIdx = users.findIndex(u => u.id === currentUser.id);
  if (userIdx !== -1) {
    users[userIdx].childrenIds = currentUser.childrenIds;
  }
  
  saveDatabase();
  showNotification('Child profile linked successfully!');
  activeParentTab = 'kids';
  updateUI();
}
