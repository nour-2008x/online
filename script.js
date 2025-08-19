// Initialize Firebase
const firebaseConfig = {
    apiKey: "AIzaSyAPd-LuhhGPJqg4f9v7-s8-KxHwVkDAfOo",
    authDomain: "omarocoo-5c4a1.firebaseapp.com",
    databaseURL: "https://omarocoo-5c4a1-default-rtdb.firebaseio.com",
    projectId: "omarocoo-5c4a1",
    storageBucket: "omarocoo-5c4a1.appspot.com",
    messagingSenderId: "643985793304",
    appId: "1:643985793304:web:b3caa2b157b64f2acd3e6d",
    measurementId: "G-15W4VSNSQP"
};

firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const database = firebase.database();

// DOM Elements
const loginTab = document.getElementById('login-tab');
const registerTab = document.getElementById('register-tab');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const loginBtn = document.getElementById('login-btn');
const registerBtn = document.getElementById('register-btn');
const authContainer = document.getElementById('auth-container');
const adminDashboard = document.getElementById('admin-dashboard');
const studentDashboard = document.getElementById('student-dashboard');
const addQuestionBtn = document.getElementById('add-question-btn');
const addTrainingQuestionBtn = document.getElementById('add-training-question-btn');
const questionsContainer = document.getElementById('questions-container');
const trainingQuestionsContainer = document.getElementById('training-questions-container');

// Switch between login and register forms
loginTab.addEventListener('click', () => {
    loginTab.classList.add('active');
    registerTab.classList.remove('active');
    loginForm.style.display = 'block';
    registerForm.style.display = 'none';
});

registerTab.addEventListener('click', () => {
    registerTab.classList.add('active');
    loginTab.classList.remove('active');
    registerForm.style.display = 'block';
    loginForm.style.display = 'none';
});

// Register new user
registerBtn.addEventListener('click', (e) => {
    e.preventDefault();
    
    const name = document.getElementById('register-name').value;
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;
    const grade = document.getElementById('register-grade').value;
    
    if (!name || !email || !password || !grade) {
        alert('الرجاء ملء جميع الحقول');
        return;
    }
    
    if (password.length < 6) {
        alert('كلمة المرور يجب أن تكون 6 أحرف على الأقل');
        return;
    }
    
    auth.createUserWithEmailAndPassword(email, password)
        .then((userCredential) => {
            const user = userCredential.user;
            
            // Save user data to database
            database.ref('users/' + user.uid).set({
                name: name,
                email: email,
                grade: grade,
                role: 'student',
                createdAt: firebase.database.ServerValue.TIMESTAMP
            }).then(() => {
                alert('تم إنشاء الحساب بنجاح');
                window.location.reload();
            });
        })
        .catch((error) => {
            alert(error.message);
        });
});

// Login user
loginBtn.addEventListener('click', (e) => {
    e.preventDefault();
    
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    
    if (!email || !password) {
        alert('الرجاء إدخال البريد الإلكتروني وكلمة المرور');
        return;
    }
    
    auth.signInWithEmailAndPassword(email, password)
        .then((userCredential) => {
            const userId = userCredential.user.uid;
            
            // Check user role
            database.ref('users/' + userId).once('value')
                .then((snapshot) => {
                    const userData = snapshot.val();
                    
                    if (userData.role === 'admin') {
                        showAdminDashboard(userData);
                    } else {
                        showStudentDashboard(userData);
                    }
                });
        })
        .catch((error) => {
            alert(error.message);
        });
});

// Show admin dashboard
function showAdminDashboard(userData) {
    authContainer.style.display = 'none';
    adminDashboard.style.display = 'flex';
    
    document.getElementById('user-name').textContent = userData.name;
    
    // Load admin sections
    loadAdminExams();
    loadAdminTraining();
    loadAdminLessons();
    loadResults();
    
    // Setup sidebar menu
    setupSidebarMenu('admin');
    
    // Setup logout button
    document.getElementById('logout-btn').addEventListener('click', logout);
}

// Show student dashboard
function showStudentDashboard(userData) {
    authContainer.style.display = 'none';
    studentDashboard.style.display = 'flex';
    
    document.getElementById('user-name-student').textContent = userData.name;
    document.getElementById('section-title-student').textContent = 'الامتحانات';
    
    // Load student sections based on their grade
    loadStudentExams(userData.grade);
    loadStudentTraining(userData.grade);
    loadStudentLessons(userData.grade);
    
    // Setup sidebar menu
    setupSidebarMenu('student');
    
    // Setup logout button
    document.getElementById('logout-btn-student').addEventListener('click', logout);
}

// Setup sidebar menu
function setupSidebarMenu(type) {
    const menuItems = document.querySelectorAll(`#${type}-dashboard .sidebar-menu li:not(#logout-btn):not(#logout-btn-student)`);
    
    menuItems.forEach(item => {
        item.addEventListener('click', () => {
            // Remove active class from all items
            menuItems.forEach(i => i.classList.remove('active'));
            
            // Add active class to clicked item
            item.classList.add('active');
            
            // Get section to show
            const section = item.getAttribute('data-section');
            
            // Hide all sections
            document.querySelectorAll(`#${type}-dashboard .content-section`).forEach(sec => {
                sec.style.display = 'none';
            });
            
            // Show selected section
            document.getElementById(`${section}-section${type === 'student' ? '-student' : ''}`).style.display = 'block';
            
            // Update section title
            if (type === 'student') {
                let title = '';
                switch(section) {
                    case 'exams': title = 'الامتحانات'; break;
                    case 'training': title = 'التدريب'; break;
                    case 'lessons': title = 'الشروحات'; break;
                    case 'about': title = 'نبذة عن المدرس'; break;
                }
                document.getElementById('section-title-student').textContent = title;
            }
        });
    });
}

// Logout function
function logout() {
    auth.signOut().then(() => {
        window.location.reload();
    });
}

// Check auth state
auth.onAuthStateChanged((user) => {
    if (user) {
        database.ref('users/' + user.uid).once('value')
            .then((snapshot) => {
                const userData = snapshot.val();
                
                if (userData.role === 'admin') {
                    showAdminDashboard(userData);
                } else {
                    showStudentDashboard(userData);
                }
            });
    } else {
        authContainer.style.display = 'flex';
        adminDashboard.style.display = 'none';
        studentDashboard.style.display = 'none';
    }
});

// Add question button functionality
addQuestionBtn.addEventListener('click', () => {
    const questionCount = questionsContainer.querySelectorAll('.question-group').length + 1;
    const newQuestion = document.createElement('div');
    newQuestion.className = 'question-group';
    newQuestion.innerHTML = `
        <div class="form-group">
            <label>السؤال ${questionCount}</label>
            <input type="text" class="question-text" placeholder="نص السؤال" required>
        </div>
        <div class="form-group">
            <label>الاختيار الأول</label>
            <input type="text" class="question-option" placeholder="النص" required>
        </div>
        <div class="form-group">
            <label>الاختيار الثاني</label>
            <input type="text" class="question-option" placeholder="النص" required>
        </div>
        <div class="form-group">
            <label>الاختيار الثالث</label>
            <input type="text" class="question-option" placeholder="النص" required>
        </div>
        <div class="form-group">
            <label>الاختيار الرابع</label>
            <input type="text" class="question-option" placeholder="النص" required>
        </div>
        <div class="form-group">
            <label>الإجابة الصحيحة</label>
            <select class="correct-answer" required>
                <option value="">اختر الإجابة الصحيحة</option>
                <option value="0">الاختيار الأول</option>
                <option value="1">الاختيار الثاني</option>
                <option value="2">الاختيار الثالث</option>
                <option value="3">الاختيار الرابع</option>
            </select>
        </div>
        <button type="button" class="remove-question-btn">حذف السؤال</button>
    `;
    questionsContainer.appendChild(newQuestion);
    
    // Add event listener for remove button
    newQuestion.querySelector('.remove-question-btn').addEventListener('click', () => {
        newQuestion.remove();
        updateQuestionNumbers();
    });
});

// Add training question button functionality
addTrainingQuestionBtn.addEventListener('click', () => {
    const questionCount = trainingQuestionsContainer.querySelectorAll('.question-group').length + 1;
    const newQuestion = document.createElement('div');
    newQuestion.className = 'question-group';
    newQuestion.innerHTML = `
        <div class="form-group">
            <label>السؤال ${questionCount}</label>
            <input type="text" class="question-text" placeholder="نص السؤال" required>
        </div>
        <div class="form-group">
            <label>الاختيار الأول</label>
            <input type="text" class="question-option" placeholder="النص" required>
        </div>
        <div class="form-group">
            <label>الاختيار الثاني</label>
            <input type="text" class="question-option" placeholder="النص" required>
        </div>
        <div class="form-group">
            <label>الاختيار الثالث</label>
            <input type="text" class="question-option" placeholder="النص" required>
        </div>
        <div class="form-group">
            <label>الاختيار الرابع</label>
            <input type="text" class="question-option" placeholder="النص" required>
        </div>
        <div class="form-group">
            <label>الإجابة الصحيحة</label>
            <select class="correct-answer" required>
                <option value="">اختر الإجابة الصحيحة</option>
                <option value="0">الاختيار الأول</option>
                <option value="1">الاختيار الثاني</option>
                <option value="2">الاختيار الثالث</option>
                <option value="3">الاختيار الرابع</option>
            </select>
        </div>
        <button type="button" class="remove-question-btn">حذف السؤال</button>
    `;
    trainingQuestionsContainer.appendChild(newQuestion);
    
    // Add event listener for remove button
    newQuestion.querySelector('.remove-question-btn').addEventListener('click', () => {
        newQuestion.remove();
        updateTrainingQuestionNumbers();
    });
});

// Update question numbers after deletion
function updateQuestionNumbers() {
    const questions = questionsContainer.querySelectorAll('.question-group');
    questions.forEach((question, index) => {
        question.querySelector('label').textContent = `السؤال ${index + 1}`;
    });
}

// Update training question numbers after deletion
function updateTrainingQuestionNumbers() {
    const questions = trainingQuestionsContainer.querySelectorAll('.question-group');
    questions.forEach((question, index) => {
        question.querySelector('label').textContent = `السؤال ${index + 1}`;
    });
}

// Modal functionality
const modals = {
    exam: {
        modal: document.getElementById('exam-modal'),
        openBtn: document.getElementById('add-exam-btn'),
        form: document.getElementById('exam-form'),
        title: document.getElementById('modal-exam-title')
    },
    training: {
        modal: document.getElementById('training-modal'),
        openBtn: document.getElementById('add-training-btn'),
        form: document.getElementById('training-form'),
        title: document.getElementById('modal-training-title')
    },
    lesson: {
        modal: document.getElementById('lesson-modal'),
        openBtn: document.getElementById('add-lesson-btn'),
        form: document.getElementById('lesson-form'),
        title: document.getElementById('modal-lesson-title')
    },
    video: {
        modal: document.getElementById('video-modal'),
        title: document.getElementById('video-modal-title'),
        iframe: document.getElementById('video-iframe')
    },
    takeExam: {
        modal: document.getElementById('take-exam-modal'),
        title: document.getElementById('take-exam-title'),
        form: document.getElementById('exam-answers-form'),
        time: document.getElementById('exam-time'),
        grade: document.getElementById('exam-grade-label'),
        container: document.getElementById('exam-questions-container')
    },
    examResult: {
        modal: document.getElementById('exam-result-modal'),
        examName: document.getElementById('result-exam-name'),
        examGrade: document.getElementById('result-exam-grade'),
        score: document.getElementById('result-score'),
        date: document.getElementById('result-date'),
        closeBtn: document.getElementById('close-result-btn')
    }
};

// Setup modal open/close
Object.values(modals).forEach(modal => {
    if (modal.openBtn) {
        modal.openBtn.addEventListener('click', () => {
            if (modal === modals.exam || modal === modals.training || modal === modals.lesson) {
                modal.form.reset();
                if (modal === modals.exam) {
                    modal.title.textContent = 'إضافة امتحان جديد';
                    questionsContainer.innerHTML = `
                        <div class="question-group">
                            <div class="form-group">
                                <label>السؤال 1</label>
                                <input type="text" class="question-text" placeholder="نص السؤال" required>
                            </div>
                            <div class="form-group">
                                <label>الاختيار الأول</label>
                                <input type="text" class="question-option" placeholder="النص" required>
                            </div>
                            <div class="form-group">
                                <label>الاختيار الثاني</label>
                                <input type="text" class="question-option" placeholder="النص" required>
                            </div>
                            <div class="form-group">
                                <label>الاختيار الثالث</label>
                                <input type="text" class="question-option" placeholder="النص" required>
                            </div>
                            <div class="form-group">
                                <label>الاختيار الرابع</label>
                                <input type="text" class="question-option" placeholder="النص" required>
                            </div>
                            <div class="form-group">
                                <label>الإجابة الصحيحة</label>
                                <select class="correct-answer" required>
                                    <option value="">اختر الإجابة الصحيحة</option>
                                    <option value="0">الاختيار الأول</option>
                                    <option value="1">الاختيار الثاني</option>
                                    <option value="2">الاختيار الثالث</option>
                                    <option value="3">الاختيار الرابع</option>
                                </select>
                            </div>
                        </div>
                    `;
                }
                if (modal === modals.training) {
                    modal.title.textContent = 'إضافة تدريب جديد';
                    trainingQuestionsContainer.innerHTML = `
                        <div class="question-group">
                            <div class="form-group">
                                <label>السؤال 1</label>
                                <input type="text" class="question-text" placeholder="نص السؤال" required>
                            </div>
                            <div class="form-group">
                                <label>الاختيار الأول</label>
                                <input type="text" class="question-option" placeholder="النص" required>
                            </div>
                            <div class="form-group">
                                <label>الاختيار الثاني</label>
                                <input type="text" class="question-option" placeholder="النص" required>
                            </div>
                            <div class="form-group">
                                <label>الاختيار الثالث</label>
                                <input type="text" class="question-option" placeholder="النص" required>
                            </div>
                            <div class="form-group">
                                <label>الاختيار الرابع</label>
                                <input type="text" class="question-option" placeholder="النص" required>
                            </div>
                            <div class="form-group">
                                <label>الإجابة الصحيحة</label>
                                <select class="correct-answer" required>
                                    <option value="">اختر الإجابة الصحيحة</option>
                                    <option value="0">الاختيار الأول</option>
                                    <option value="1">الاختيار الثاني</option>
                                    <option value="2">الاختيار الثالث</option>
                                    <option value="3">الاختيار الرابع</option>
                                </select>
                            </div>
                        </div>
                    `;
                }
                if (modal === modals.lesson) modal.title.textContent = 'إضافة شرح جديد';
            }
            modal.modal.style.display = 'block';
        });
    }
    
    const closeBtn = modal.modal.querySelector('.close-btn');
    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            modal.modal.style.display = 'none';
        });
    }
});

// Close modal when clicking outside
window.addEventListener('click', (e) => {
    Object.values(modals).forEach(modal => {
        if (e.target === modal.modal) {
            modal.modal.style.display = 'none';
        }
    });
});

// Admin: Load exams
function loadAdminExams() {
    const examsList = document.getElementById('admin-exams-list');
    examsList.innerHTML = '<p>جاري تحميل الامتحانات...</p>';
    
    database.ref('exams').once('value')
        .then(snapshot => {
            examsList.innerHTML = '';
            
            if (!snapshot.exists()) {
                examsList.innerHTML = '<p>لا توجد امتحانات متاحة</p>';
                return;
            }
            
            snapshot.forEach(examSnapshot => {
                const exam = examSnapshot.val();
                const examCard = createExamCard(exam, examSnapshot.key, true);
                examsList.appendChild(examCard);
            });
        });
}

// Admin: Load training
function loadAdminTraining() {
    const trainingList = document.getElementById('admin-training-list');
    trainingList.innerHTML = '<p>جاري تحميل التدريبات...</p>';
    
    database.ref('training').once('value')
        .then(snapshot => {
            trainingList.innerHTML = '';
            
            if (!snapshot.exists()) {
                trainingList.innerHTML = '<p>لا توجد تدريبات متاحة</p>';
                return;
            }
            
            snapshot.forEach(trainingSnapshot => {
                const training = trainingSnapshot.val();
                const trainingCard = createTrainingCard(training, trainingSnapshot.key, true);
                trainingList.appendChild(trainingCard);
            });
        });
}

// Admin: Load lessons
function loadAdminLessons() {
    const lessonsList = document.getElementById('admin-lessons-list');
    lessonsList.innerHTML = '<p>جاري تحميل الشروحات...</p>';
    
    database.ref('lessons').once('value')
        .then(snapshot => {
            lessonsList.innerHTML = '';
            
            if (!snapshot.exists()) {
                lessonsList.innerHTML = '<p>لا توجد شروحات متاحة</p>';
                return;
            }
            
            snapshot.forEach(lessonSnapshot => {
                const lesson = lessonSnapshot.val();
                const lessonCard = createLessonCard(lesson, lessonSnapshot.key, true);
                lessonsList.appendChild(lessonCard);
            });
        });
}

// Admin: Load results
function loadResults() {
    const resultsTable = document.getElementById('results-table-body');
    resultsTable.innerHTML = '<tr><td colspan="5">جاري تحميل النتائج...</td></tr>';
    
    database.ref('results').once('value')
        .then(snapshot => {
            resultsTable.innerHTML = '';
            
            if (!snapshot.exists()) {
                resultsTable.innerHTML = '<tr><td colspan="5">لا توجد نتائج متاحة</td></tr>';
                return;
            }
            
            // Setup grade filter
            const gradeFilter = document.getElementById('results-grade-filter');
            gradeFilter.addEventListener('change', () => {
                loadResults();
            });
            
            // Setup exam filter
            const examFilter = document.getElementById('results-exam-filter');
            examFilter.innerHTML = '<option value="">كل الامتحانات</option>';
            
            database.ref('exams').once('value').then(examsSnapshot => {
                if (examsSnapshot.exists()) {
                    examsSnapshot.forEach(exam => {
                        const option = document.createElement('option');
                        option.value = exam.key;
                        option.textContent = exam.val().title;
                        examFilter.appendChild(option);
                    });
                }
                
                examFilter.addEventListener('change', () => {
                    loadResults();
                });
            });
            
            snapshot.forEach(resultSnapshot => {
                const result = resultSnapshot.val();
                const selectedGrade = gradeFilter.value;
                const selectedExam = examFilter.value;
                
                if ((!selectedGrade || result.grade === selectedGrade) && 
                    (!selectedExam || result.examId === selectedExam)) {
                    
                    // Get student name
                    database.ref('users/' + result.userId).once('value')
                        .then(userSnapshot => {
                            const user = userSnapshot.val();
                            
                            // Get exam title
                            database.ref('exams/' + result.examId).once('value')
                                .then(examSnapshot => {
                                    const exam = examSnapshot.val();
                                    
                                    const row = document.createElement('tr');
                                    row.innerHTML = `
                                        <td>${user.name}</td>
                                        <td>${getGradeName(result.grade)}</td>
                                        <td>${exam ? exam.title : 'امتحان محذوف'}</td>
                                        <td>${result.score}/${result.total}</td>
                                        <td>${new Date(result.timestamp).toLocaleString()}</td>
                                    `;
                                    resultsTable.appendChild(row);
                                });
                        });
                }
            });
            
            if (resultsTable.innerHTML === '') {
                resultsTable.innerHTML = '<tr><td colspan="5">لا توجد نتائج تطابق معايير البحث</td></tr>';
            }
        });
}

// Student: Load exams
function loadStudentExams(grade) {
    const examsList = document.getElementById('student-exams-list');
    examsList.innerHTML = '<p>جاري تحميل الامتحانات...</p>';
    
    database.ref('exams').orderByChild('grade').equalTo(grade).once('value')
        .then(snapshot => {
            examsList.innerHTML = '';
            
            if (!snapshot.exists()) {
                examsList.innerHTML = '<p>لا توجد امتحانات متاحة لصفك</p>';
                return;
            }
            
            snapshot.forEach(examSnapshot => {
                const exam = examSnapshot.val();
                
                // Check if student already took this exam
                const userId = auth.currentUser.uid;
                database.ref('results').orderByChild('userId').equalTo(userId).once('value')
                    .then(resultsSnapshot => {
                        let canTakeExam = true;
                        
                        if (resultsSnapshot.exists()) {
                            resultsSnapshot.forEach(resultSnapshot => {
                                if (resultSnapshot.val().examId === examSnapshot.key) {
                                    canTakeExam = false;
                                }
                            });
                        }
                        
                        if (canTakeExam) {
                            const examCard = createExamCard(exam, examSnapshot.key, false);
                            examsList.appendChild(examCard);
                        }
                    });
            });
            
            if (examsList.innerHTML === '') {
                examsList.innerHTML = '<p>لقد أكملت جميع الامتحانات المتاحة لصفك</p>';
            }
        });
}

// Student: Load training
function loadStudentTraining(grade) {
    const trainingList = document.getElementById('student-training-list');
    trainingList.innerHTML = '<p>جاري تحميل التدريبات...</p>';
    
    database.ref('training').orderByChild('grade').equalTo(grade).once('value')
        .then(snapshot => {
            trainingList.innerHTML = '';
            
            if (!snapshot.exists()) {
                trainingList.innerHTML = '<p>لا توجد تدريبات متاحة لصفك</p>';
                return;
            }
            
            snapshot.forEach(trainingSnapshot => {
                const training = trainingSnapshot.val();
                const trainingCard = createTrainingCard(training, trainingSnapshot.key, false);
                trainingList.appendChild(trainingCard);
            });
        });
}

// Student: Load lessons
function loadStudentLessons(grade) {
    const lessonsList = document.getElementById('student-lessons-list');
    lessonsList.innerHTML = '<p>جاري تحميل الشروحات...</p>';
    
    database.ref('lessons').orderByChild('grade').equalTo(grade).once('value')
        .then(snapshot => {
            lessonsList.innerHTML = '';
            
            if (!snapshot.exists()) {
                lessonsList.innerHTML = '<p>لا توجد شروحات متاحة لصفك</p>';
                return;
            }
            
            snapshot.forEach(lessonSnapshot => {
                const lesson = lessonSnapshot.val();
                const lessonCard = createLessonCard(lesson, lessonSnapshot.key, false);
                lessonsList.appendChild(lessonCard);
            });
        });
}

// Create exam card
function createExamCard(exam, examId, isAdmin) {
    const examCard = document.createElement('div');
    examCard.className = 'exam-card';
    
    examCard.innerHTML = `
        <h3>${exam.title}</h3>
        <p>الصف: ${getGradeName(exam.grade)}</p>
        <p>المدة: ${exam.duration} دقيقة</p>
        <p>عدد الأسئلة: ${exam.questions.length}</p>
    `;
    
    const actions = document.createElement('div');
    actions.className = 'exam-actions';
    
    if (isAdmin) {
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'exam-btn delete';
        deleteBtn.textContent = 'حذف';
        deleteBtn.addEventListener('click', () => {
            if (confirm('هل أنت متأكد من حذف هذا الامتحان؟')) {
                database.ref('exams/' + examId).remove()
                    .then(() => {
                        examCard.remove();
                    });
            }
        });
        
        actions.appendChild(deleteBtn);
    } else {
        const takeBtn = document.createElement('button');
        takeBtn.className = 'exam-btn take';
        takeBtn.textContent = 'بدء الامتحان';
        takeBtn.addEventListener('click', () => {
            startExam(exam, examId);
        });
        
        actions.appendChild(takeBtn);
    }
    
    examCard.appendChild(actions);
    return examCard;
}

// Create training card
function createTrainingCard(training, trainingId, isAdmin) {
    const trainingCard = document.createElement('div');
    trainingCard.className = 'exam-card';
    
    trainingCard.innerHTML = `
        <h3>${training.title}</h3>
        <p>الصف: ${getGradeName(training.grade)}</p>
        <p>عدد الأسئلة: ${training.questions.length}</p>
    `;
    
    const actions = document.createElement('div');
    actions.className = 'exam-actions';
    
    if (isAdmin) {
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'exam-btn delete';
        deleteBtn.textContent = 'حذف';
        deleteBtn.addEventListener('click', () => {
            if (confirm('هل أنت متأكد من حذف هذا التدريب؟')) {
                database.ref('training/' + trainingId).remove()
                    .then(() => {
                        trainingCard.remove();
                    });
            }
        });
        
        actions.appendChild(deleteBtn);
    } else {
        const takeBtn = document.createElement('button');
        takeBtn.className = 'exam-btn take';
        takeBtn.textContent = 'بدء التدريب';
        takeBtn.addEventListener('click', () => {
            startTraining(training, trainingId);
        });
        
        actions.appendChild(takeBtn);
    }
    
    trainingCard.appendChild(actions);
    return trainingCard;
}

// Create lesson card
function createLessonCard(lesson, lessonId, isAdmin) {
    const lessonCard = document.createElement('div');
    lessonCard.className = 'lesson-card';
    
    lessonCard.innerHTML = `
        <h3>${lesson.title}</h3>
        <p>الصف: ${getGradeName(lesson.grade)}</p>
        <p>${lesson.description || 'لا يوجد وصف'}</p>
    `;
    
    const watchBtn = document.createElement('button');
    watchBtn.className = 'lesson-btn';
    watchBtn.textContent = isAdmin ? 'عرض' : 'مشاهدة الشرح';
    
    watchBtn.addEventListener('click', () => {
        modals.video.title.textContent = lesson.title;
        
        // Extract video ID from URL
        let videoId = '';
        const url = lesson.url;
        if (url.includes('youtube.com/watch?v=')) {
            videoId = url.split('v=')[1].split('&')[0];
        } else if (url.includes('youtu.be/')) {
            videoId = url.split('youtu.be/')[1].split('?')[0];
        }
        
        if (videoId) {
            modals.video.iframe.src = `https://www.youtube.com/embed/${videoId}?autoplay=1`;
            modals.video.modal.style.display = 'block';
        } else {
            alert('رابط اليوتيوب غير صالح');
        }
    });
    
    if (isAdmin) {
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'exam-btn delete';
        deleteBtn.textContent = 'حذف';
        deleteBtn.style.marginTop = '10px';
        deleteBtn.style.width = '100%';
        deleteBtn.addEventListener('click', () => {
            if (confirm('هل أنت متأكد من حذف هذا الشرح؟')) {
                database.ref('lessons/' + lessonId).remove()
                    .then(() => {
                        lessonCard.remove();
                    });
            }
        });
        
        lessonCard.appendChild(deleteBtn);
    }
    
    lessonCard.appendChild(watchBtn);
    return lessonCard;
}

// Start exam
function startExam(exam, examId) {
    modals.takeExam.title.textContent = exam.title;
    modals.takeExam.grade.textContent = `الصف: ${getGradeName(exam.grade)}`;
    
    // Set timer
    let timeLeft = exam.duration * 60; // in seconds
    updateTimer(timeLeft);
    
    const timerInterval = setInterval(() => {
        timeLeft--;
        updateTimer(timeLeft);
        
        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            submitExamAnswers(exam, examId, [], true);
        }
    }, 1000);
    
    // Display questions
    modals.takeExam.container.innerHTML = '';
    exam.questions.forEach((question, index) => {
        const questionDiv = document.createElement('div');
        questionDiv.className = 'exam-question';
        questionDiv.innerHTML = `
            <h3>السؤال ${index + 1}: ${question.text}</h3>
            <div class="options-container">
                ${question.options.map((option, optIndex) => `
                    <div class="option">
                        <input type="radio" id="q${index}-opt${optIndex}" name="q${index}" value="${optIndex}">
                        <label for="q${index}-opt${optIndex}">${option}</label>
                    </div>
                `).join('')}
            </div>
        `;
        modals.takeExam.container.appendChild(questionDiv);
    });
    
    // Handle form submission
    modals.takeExam.form.onsubmit = (e) => {
        e.preventDefault();
        clearInterval(timerInterval);
        
        const answers = [];
        const inputs = modals.takeExam.container.querySelectorAll('input[type="radio"]:checked');
        inputs.forEach(input => {
            answers.push(parseInt(input.value));
        });
        
        submitExamAnswers(exam, examId, answers);
    };
    
    modals.takeExam.modal.style.display = 'block';
}

// Start training
function startTraining(training, trainingId) {
    modals.takeExam.title.textContent = training.title;
    modals.takeExam.grade.textContent = `الصف: ${getGradeName(training.grade)}`;
    modals.takeExam.time.style.display = 'none';
    
    // Display questions
    modals.takeExam.container.innerHTML = '';
    training.questions.forEach((question, index) => {
        const questionDiv = document.createElement('div');
        questionDiv.className = 'exam-question';
        questionDiv.innerHTML = `
            <h3>السؤال ${index + 1}: ${question.text}</h3>
            <div class="options-container">
                ${question.options.map((option, optIndex) => `
                    <div class="option">
                        <input type="radio" id="t${index}-opt${optIndex}" name="t${index}" value="${optIndex}">
                        <label for="t${index}-opt${optIndex}">${option}</label>
                    </div>
                `).join('')}
            </div>
        `;
        modals.takeExam.container.appendChild(questionDiv);
    });
    
    // Handle form submission
    modals.takeExam.form.onsubmit = (e) => {
        e.preventDefault();
        
        const answers = [];
        const inputs = modals.takeExam.container.querySelectorAll('input[type="radio"]:checked');
        inputs.forEach(input => {
            answers.push(parseInt(input.value));
        });
        
        checkTrainingAnswers(training, answers);
    };
    
    modals.takeExam.modal.style.display = 'block';
}

// Update exam timer
function updateTimer(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    modals.takeExam.time.textContent = `الوقت المتبقي: ${mins}:${secs < 10 ? '0' + secs : secs}`;
}

// Submit exam answers
function submitExamAnswers(exam, examId, answers, isTimeout = false) {
    modals.takeExam.modal.style.display = 'none';
    
    // Calculate score
    let score = 0;
    answers.forEach((answer, index) => {
        if (answer === exam.questions[index].correctAnswer) {
            score++;
        }
    });
    
    // Save result
    const userId = auth.currentUser.uid;
    const resultData = {
        examId: examId,
        userId: userId,
        grade: exam.grade,
        score: score,
        total: exam.questions.length,
        timestamp: firebase.database.ServerValue.TIMESTAMP
    };
    
    database.ref('results').push(resultData)
        .then(() => {
            // Show result
            modals.examResult.examName.textContent = exam.title;
            modals.examResult.examGrade.textContent = getGradeName(exam.grade);
            modals.examResult.score.textContent = `${score}/${exam.questions.length}`;
            modals.examResult.date.textContent = new Date().toLocaleString();
            
            if (isTimeout) {
                modals.examResult.examName.textContent += ' (انتهى الوقت)';
            }
            
            modals.examResult.modal.style.display = 'block';
            
            // Reload student exams
            database.ref('users/' + userId).once('value')
                .then(snapshot => {
                    const userData = snapshot.val();
                    loadStudentExams(userData.grade);
                });
        });
}

// Check training answers
function checkTrainingAnswers(training, answers) {
    modals.takeExam.modal.style.display = 'none';
    
    let correctCount = 0;
    const results = training.questions.map((question, index) => {
        const isCorrect = answers[index] === question.correctAnswer;
        if (isCorrect) correctCount++;
        
        return {
            question: question.text,
            yourAnswer: answers[index] !== undefined ? question.options[answers[index]] : 'لم تجب',
            correctAnswer: question.options[question.correctAnswer],
            isCorrect: isCorrect
        };
    });
    
    // Show results
    const resultContent = document.createElement('div');
    resultContent.className = 'result-content';
    resultContent.innerHTML = `
        <h2>نتيجة التدريب: ${training.title}</h2>
        <p>عدد الإجابات الصحيحة: ${correctCount} من ${training.questions.length}</p>
    `;
    
    results.forEach((result, index) => {
        const resultDiv = document.createElement('div');
        resultDiv.className = 'training-result';
        resultDiv.innerHTML = `
            <h3>السؤال ${index + 1}: ${result.question}</h3>
            <p>إجابتك: ${result.yourAnswer}</p>
            <p>الإجابة الصحيحة: ${result.correctAnswer}</p>
            <p class="${result.isCorrect ? 'correct' : 'incorrect'}">
                ${result.isCorrect ? 'إجابة صحيحة' : 'إجابة خاطئة'}
            </p>
        `;
        resultContent.appendChild(resultDiv);
    });
    
    const closeBtn = document.createElement('button');
    closeBtn.className = 'submit-btn';
    closeBtn.textContent = 'حسناً';
    closeBtn.addEventListener('click', () => {
        document.getElementById('training-section-student').style.display = 'block';
        document.getElementById('student-training-list').appendChild(resultContent);
    });
    
    resultContent.appendChild(closeBtn);
    
    document.getElementById('training-section-student').style.display = 'none';
    document.getElementById('student-training-list').innerHTML = '';
    document.getElementById('student-training-list').appendChild(resultContent);
}

// Add new exam
modals.exam.form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const title = document.getElementById('exam-title').value;
    const grade = document.getElementById('exam-grade').value;
    const duration = document.getElementById('exam-duration').value;
    
    const questionGroups = questionsContainer.querySelectorAll('.question-group');
    const questions = [];
    
    questionGroups.forEach(group => {
        const questionText = group.querySelector('.question-text').value;
        const options = Array.from(group.querySelectorAll('.question-option')).map(opt => opt.value);
        const correctAnswer = parseInt(group.querySelector('.correct-answer').value);
        
        if (questionText && options.every(opt => opt) && !isNaN(correctAnswer)) {
            questions.push({
                text: questionText,
                options: options,
                correctAnswer: correctAnswer
            });
        }
    });
    
    if (questions.length === 0) {
        alert('الرجاء إضافة أسئلة صحيحة للامتحان');
        return;
    }
    
    const examData = {
        title: title,
        grade: grade,
        duration: duration,
        questions: questions,
        createdAt: firebase.database.ServerValue.TIMESTAMP
    };
    
    database.ref('exams').push(examData)
        .then(() => {
            alert('تم إضافة الامتحان بنجاح');
            modals.exam.modal.style.display = 'none';
            loadAdminExams();
        })
        .catch(error => {
            alert(error.message);
        });
});

// Add new training
modals.training.form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const title = document.getElementById('training-title').value;
    const grade = document.getElementById('training-grade').value;
    
    const questionGroups = trainingQuestionsContainer.querySelectorAll('.question-group');
    const questions = [];
    
    questionGroups.forEach(group => {
        const questionText = group.querySelector('.question-text').value;
        const options = Array.from(group.querySelectorAll('.question-option')).map(opt => opt.value);
        const correctAnswer = parseInt(group.querySelector('.correct-answer').value);
        
        if (questionText && options.every(opt => opt) && !isNaN(correctAnswer)) {
            questions.push({
                text: questionText,
                options: options,
                correctAnswer: correctAnswer
            });
        }
    });
    
    if (questions.length === 0) {
        alert('الرجاء إضافة أسئلة صحيحة للتدريب');
        return;
    }
    
    const trainingData = {
        title: title,
        grade: grade,
        questions: questions,
        createdAt: firebase.database.ServerValue.TIMESTAMP
    };
    
    database.ref('training').push(trainingData)
        .then(() => {
            alert('تم إضافة التدريب بنجاح');
            modals.training.modal.style.display = 'none';
            loadAdminTraining();
        })
        .catch(error => {
            alert(error.message);
        });
});

// Add new lesson
modals.lesson.form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const title = document.getElementById('lesson-title').value;
    const grade = document.getElementById('lesson-grade').value;
    const url = document.getElementById('lesson-url').value;
    const description = document.getElementById('lesson-description').value;
    
    const lessonData = {
        title: title,
        grade: grade,
        url: url,
        description: description,
        createdAt: firebase.database.ServerValue.TIMESTAMP
    };
    
    database.ref('lessons').push(lessonData)
        .then(() => {
            alert('تم إضافة الشرح بنجاح');
            modals.lesson.modal.style.display = 'none';
            loadAdminLessons();
        })
        .catch(error => {
            alert(error.message);
        });
});

// Close exam result modal
modals.examResult.closeBtn.addEventListener('click', () => {
    modals.examResult.modal.style.display = 'none';
});

// Helper function to get grade name
function getGradeName(gradeKey) {
    const grades = {
        'first_prep': 'أولى إعدادي',
        'second_prep': 'ثانية إعدادي',
        'third_prep': 'ثالثة إعدادي',
        'first_secondary': 'أولى ثانوي',
        'second_secondary': 'ثانية ثانوي',
        'third_secondary': 'ثالثة ثانوي'
    };
    
    return grades[gradeKey] || gradeKey;
}

// Add admin user on first run (you should remove this after creating the admin)
function createAdminUser() {
    const adminEmail = 'admin@example.com';
    const adminPassword = 'admin123';
    
    auth.createUserWithEmailAndPassword(adminEmail, adminPassword)
        .then((userCredential) => {
            const user = userCredential.user;
            
            database.ref('users/' + user.uid).set({
                name: 'مسؤول النظام',
                email: adminEmail,
                role: 'admin',
                createdAt: firebase.database.ServerValue.TIMESTAMP
            }).then(() => {
                console.log('تم إنشاء حساب المسؤول بنجاح');
            });
        })
        .catch(error => {
            if (error.code === 'auth/email-already-in-use') {
                console.log('حساب المسؤول موجود بالفعل');
            } else {
                console.error(error);
            }
        });
}

//Uncomment this line to create admin user on first run (then comment it again)
createAdminUser();