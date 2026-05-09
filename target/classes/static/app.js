const API_BASE = '/api';

let allCourses = [];
let enrolledCourses = [];
let courseProgress = {};
let isLoggedIn = false;
let currentUser = null;

function loadFromLocalStorage() {
    const savedEnrolled = localStorage.getItem('enrolledCourses');
    const savedProgress = localStorage.getItem('courseProgress');
    const savedLogin = localStorage.getItem('isLoggedIn');
    const savedUser = localStorage.getItem('currentUser');
    
    enrolledCourses = savedEnrolled ? JSON.parse(savedEnrolled) : [];
    courseProgress = savedProgress ? JSON.parse(savedProgress) : {};
    isLoggedIn = savedLogin === 'true';
    currentUser = savedUser;
    
    console.log('Loaded from localStorage:', { enrolledCourses, courseProgress, isLoggedIn, currentUser });
}

function saveToLocalStorage() {
    localStorage.setItem('enrolledCourses', JSON.stringify(enrolledCourses));
    localStorage.setItem('courseProgress', JSON.stringify(courseProgress));
    localStorage.setItem('isLoggedIn', isLoggedIn);
    localStorage.setItem('currentUser', currentUser);
    console.log('Saved to localStorage:', { enrolledCourses, courseProgress, isLoggedIn, currentUser });
}

function showMessage(message, isError = false) {
    const toast = document.createElement('div');
    toast.textContent = message;
    toast.style.cssText = `
        position: fixed;
        bottom: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: ${isError ? '#dc2626' : '#1f1c19'};
        color: white;
        padding: 10px 20px;
        border-radius: 40px;
        font-size: 0.85rem;
        z-index: 2000;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    `;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

async function fetchCourses() {
    try {
        console.log('Fetching courses from:', `${API_BASE}/courses`);
        const res = await fetch(`${API_BASE}/courses`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        console.log('Fetched courses:', data);
        allCourses = data;
        return data;
    } catch (err) {
        console.error('Error fetching courses:', err);
        return [];
    }
}

function checkEnrollmentStatus(courseId) {
    return enrolledCourses.includes(courseId);
}

async function enrollInCourse(courseId) {
    if (!isLoggedIn) {
        showMessage('Please login first', true);
        const loginModal = document.getElementById('loginModal');
        if (loginModal) loginModal.style.display = 'flex';
        return false;
    }
    if (!enrolledCourses.includes(courseId)) {
        enrolledCourses.push(courseId);
        courseProgress[courseId] = 0;
        saveToLocalStorage();
        showMessage('Successfully enrolled! Check My Courses.');
        console.log('Enrolled in course:', courseId, enrolledCourses);
        return true;
    }
    showMessage('Already enrolled in this course');
    return false;
}

async function renderFeaturedCourses() {
    const grid = document.getElementById('featuredGrid');
    if (!grid) return;
    const courses = await fetchCourses();
    const featured = courses.slice(0, 3);
    grid.innerHTML = featured.map(course => `
        <div class="course-card" data-id="${course.id}">
            <div class="course-image" style="background-image: url('${course.imageUrl}');"></div>
            <div class="course-info">
                <div class="course-title">${escapeHtml(course.title)}</div>
                <div class="course-meta">${escapeHtml(course.instructor)} · ${course.duration} hours</div>
                <button class="enroll-btn" data-id="${course.id}">${checkEnrollmentStatus(course.id) ? 'Enrolled ✓' : 'Enroll'}</button>
            </div>
        </div>
    `).join('');
    attachCourseEvents();
}

async function renderAllCourses() {
    const grid = document.getElementById('coursesGrid');
    if (!grid) return;
    const courses = await fetchCourses();
    grid.innerHTML = courses.map(course => `
        <div class="course-card" data-id="${course.id}">
            <div class="course-image" style="background-image: url('${course.imageUrl}');"></div>
            <div class="course-info">
                <div class="course-title">${escapeHtml(course.title)}</div>
                <div class="course-meta">${escapeHtml(course.instructor)} · ${course.duration} hours · ${course.level}</div>
                <button class="enroll-btn" data-id="${course.id}">${checkEnrollmentStatus(course.id) ? 'Enrolled ✓' : 'Enroll'}</button>
            </div>
        </div>
    `).join('');
    attachCourseEvents();
}

async function renderMyCourses() {
    const container = document.getElementById('myCoursesContainer');
    if (!container) {
        console.log('My courses container not found');
        return;
    }
    
    console.log('renderMyCourses called, isLoggedIn:', isLoggedIn);
    console.log('enrolledCourses:', enrolledCourses);
    
    if (!isLoggedIn) {
        container.innerHTML = `<div class="empty-state"><p>Sign in to see your enrolled courses.</p><button class="btn-primary" id="loginPromptBtn">Sign in</button></div>`;
        const promptBtn = document.getElementById('loginPromptBtn');
        if (promptBtn) {
            promptBtn.addEventListener('click', () => {
                const loginModal = document.getElementById('loginModal');
                if (loginModal) loginModal.style.display = 'flex';
            });
        }
        return;
    }
    
    if (!enrolledCourses || enrolledCourses.length === 0) {
        container.innerHTML = `<div class="empty-state"><p>You haven't enrolled in any courses yet.</p><a href="courses.html" class="btn-primary">Browse courses</a></div>`;
        return;
    }
    
    const courses = await fetchCourses();
    const myEnrolled = courses.filter(c => enrolledCourses.includes(c.id));
    
    console.log('My enrolled courses:', myEnrolled);
    
    if (myEnrolled.length === 0) {
        container.innerHTML = `<div class="empty-state"><p>No matching courses found. Try enrolling first.</p><a href="courses.html" class="btn-primary">Browse courses</a></div>`;
        return;
    }
    
    container.innerHTML = myEnrolled.map(course => {
        const progress = courseProgress[course.id] || 0;
        const totalLessons = course.lessons?.length || 1;
        const completedLessons = Math.round((progress / 100) * totalLessons);
        return `
            <div class="my-course-card">
                <div class="my-course-info">
                    <div class="my-course-title">${escapeHtml(course.title)}</div>
                    <div class="course-meta">${escapeHtml(course.instructor)}</div>
                    <div class="progress-section">
                        <div class="progress-bar"><div class="progress-fill" style="width: ${progress}%;"></div></div>
                        <div class="progress-text">${progress}% complete · ${completedLessons} of ${totalLessons} lessons</div>
                    </div>
                </div>
                <a href="course-detail.html?id=${course.id}" class="continue-btn">Continue →</a>
            </div>
        `;
    }).join('');
}

async function renderAdminPanel() {
    const container = document.getElementById('adminCoursesList');
    if (!container) {
        console.log('Admin container not found');
        return;
    }
    
    console.log('renderAdminPanel called, isLoggedIn:', isLoggedIn, 'currentUser:', currentUser);
    
    if (!isLoggedIn || currentUser !== 'admin@learn.com') {
        container.innerHTML = '<div class="empty-state">Please login as Admin to access this page.</div>';
        return;
    }
    
    try {
        const courses = await fetchCourses();
        console.log('Courses loaded for admin:', courses);
        
        if (!courses || courses.length === 0) {
            container.innerHTML = '<div class="empty-state">No courses found. Add your first course above.</div>';
            return;
        }
        
        container.innerHTML = courses.map(course => `
            <div class="admin-course-item">
                <div class="course-info">
                    <div class="course-title">${escapeHtml(course.title)}</div>
                    <div class="course-meta">${escapeHtml(course.instructor)} · ${course.duration} hours · ${course.level}</div>
                </div>
                <button class="btn-danger delete-course" data-id="${course.id}">Delete</button>
            </div>
        `).join('');
        
        document.querySelectorAll('.delete-course').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                e.stopPropagation();
                const id = parseInt(btn.dataset.id);
                if (confirm('Delete this course permanently?')) {
                    try {
                        const res = await fetch(`${API_BASE}/courses/${id}`, { method: 'DELETE' });
                        if (res.ok) {
                            showMessage('Course deleted successfully');
                            renderAdminPanel();
                        } else {
                            showMessage('Failed to delete course', true);
                        }
                    } catch (err) {
                        showMessage('Error deleting course', true);
                    }
                }
            });
        });
    } catch (err) {
        console.error('Error in renderAdminPanel:', err);
        container.innerHTML = '<div class="empty-state">Error loading courses. Make sure backend is running.</div>';
    }
}

let currentVideoIndex = 0;
let currentCourseLessons = [];
let currentCourseId = null;

async function renderCourseDetail() {
    const container = document.getElementById('courseDetailContainer');
    if (!container) return;
    
    const urlParams = new URLSearchParams(window.location.search);
    const courseId = parseInt(urlParams.get('id'));
    if (!courseId) {
        container.innerHTML = '<p>Course not found.</p>';
        return;
    }
    
    currentCourseId = courseId;
    const courses = await fetchCourses();
    const course = courses.find(c => c.id === courseId);
    if (!course) {
        container.innerHTML = '<p>Course not found.</p>';
        return;
    }
    
    currentCourseLessons = course.lessons || [];
    const savedProgress = courseProgress[courseId] || 0;
    const totalLessons = currentCourseLessons.length;
    const completedLessonsCount = Math.round((savedProgress / 100) * totalLessons);
    const isEnrolled = enrolledCourses.includes(courseId);
    
    let activeLessonIndex = 0;
    for (let i = 0; i < totalLessons; i++) {
        if (i >= completedLessonsCount) {
            activeLessonIndex = i;
            break;
        }
    }
    currentVideoIndex = activeLessonIndex;
    const currentVideoUrl = currentCourseLessons[activeLessonIndex]?.videoUrl || currentCourseLessons[0]?.videoUrl || '';
    
    container.innerHTML = `
        <div class="course-header">
            <img src="${course.imageUrl}" class="course-header-img">
            <div class="course-header-info">
                <h1>${escapeHtml(course.title)}</h1>
                <p class="course-meta">By ${escapeHtml(course.instructor)} · ${course.duration} hours · ${course.level}</p>
                <p>${escapeHtml(course.description)}</p>
                ${!isEnrolled ? 
                    `<button id="enrollDetailBtn" class="btn-primary enroll-btn-large">Enroll in this course</button>` : 
                    `<div class="enrolled-badge">✓ Enrolled</div>`
                }
            </div>
        </div>
        
        ${isEnrolled ? `
            <div class="video-section">
                <div class="video-container">
                    <iframe id="videoPlayer" src="${currentVideoUrl}" frameborder="0" allowfullscreen></iframe>
                </div>
                <div class="video-controls">
                    <button id="prevLessonBtn" class="video-nav-btn" ${activeLessonIndex === 0 ? 'disabled' : ''}>← Previous</button>
                    <span id="currentLessonTitle" class="current-lesson-title">${escapeHtml(currentCourseLessons[activeLessonIndex]?.title || '')}</span>
                    <button id="nextLessonBtn" class="video-nav-btn" ${activeLessonIndex === totalLessons - 1 ? 'disabled' : ''}>Next →</button>
                </div>
            </div>
            
            <div class="progress-section-detail">
                <div class="progress-label">Your progress</div>
                <div class="progress-bar"><div class="progress-fill" style="width: ${savedProgress}%;"></div></div>
                <div class="progress-stats">${savedProgress}% complete · ${completedLessonsCount} of ${totalLessons} lessons completed</div>
            </div>
            
            <div class="lessons-section">
                <h3>Course lessons</h3>
                <div class="lesson-list">
                    ${currentCourseLessons.map((lesson, idx) => {
                        const isCompleted = idx < completedLessonsCount;
                        const isActive = idx === activeLessonIndex;
                        return `
                            <div class="lesson-item ${isActive ? 'active-lesson' : ''} ${isCompleted ? 'completed-lesson' : ''}" data-lesson-index="${idx}" data-lesson-video="${lesson.videoUrl}">
                                <div class="lesson-left">
                                    <div class="lesson-number">${idx + 1}</div>
                                    <div>
                                        <div class="lesson-title">${escapeHtml(lesson.title)}</div>
                                        <div class="lesson-duration">${lesson.duration} minutes</div>
                                    </div>
                                </div>
                                <div class="lesson-right">
                                    ${isCompleted ? '<span class="completed-badge">✓ Completed</span>' : '<span class="pending-badge">Pending</span>'}
                                    <input type="checkbox" class="complete-checkbox" data-lesson-index="${idx}" ${isCompleted ? 'checked' : ''}>
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        ` : `
            <div class="not-enrolled-message">
                <p>Enroll in this course to access lessons and track your progress.</p>
                <button id="enrollDetailBtn" class="btn-primary">Enroll now</button>
            </div>
        `}
    `;
    
    if (isEnrolled) {
        const prevBtn = document.getElementById('prevLessonBtn');
        const nextBtn = document.getElementById('nextLessonBtn');
        
        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                if (currentVideoIndex > 0) {
                    currentVideoIndex--;
                    updateVideoPlayer();
                }
            });
        }
        
        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                if (currentVideoIndex < totalLessons - 1) {
                    currentVideoIndex++;
                    updateVideoPlayer();
                }
            });
        }
        
        document.querySelectorAll('.lesson-item').forEach(item => {
            item.addEventListener('click', (e) => {
                if (e.target.classList.contains('complete-checkbox')) return;
                const index = parseInt(item.dataset.lessonIndex);
                if (!isNaN(index)) {
                    currentVideoIndex = index;
                    updateVideoPlayer();
                }
            });
        });
        
        document.querySelectorAll('.complete-checkbox').forEach(cb => {
            cb.addEventListener('change', (e) => {
                e.stopPropagation();
                const checked = document.querySelectorAll('.complete-checkbox:checked').length;
                const newProgress = Math.round((checked / totalLessons) * 100);
                courseProgress[courseId] = newProgress;
                saveToLocalStorage();
                renderCourseDetail();
                if (newProgress === 100) {
                    showCertificate(course.title);
                } else {
                    showMessage(`Progress updated: ${newProgress}% complete`);
                }
            });
        });
        
        function updateVideoPlayer() {
            const lesson = currentCourseLessons[currentVideoIndex];
            if (lesson) {
                const iframe = document.getElementById('videoPlayer');
                if (iframe) iframe.src = lesson.videoUrl;
                const titleSpan = document.getElementById('currentLessonTitle');
                if (titleSpan) titleSpan.textContent = lesson.title;
                
                document.querySelectorAll('.lesson-item').forEach((item, idx) => {
                    item.classList.remove('active-lesson');
                    if (idx === currentVideoIndex) {
                        item.classList.add('active-lesson');
                    }
                });
                
                const prevBtnEl = document.getElementById('prevLessonBtn');
                const nextBtnEl = document.getElementById('nextLessonBtn');
                if (prevBtnEl) prevBtnEl.disabled = currentVideoIndex === 0;
                if (nextBtnEl) nextBtnEl.disabled = currentVideoIndex === totalLessons - 1;
            }
        }
    }
    
    const enrollBtn = document.getElementById('enrollDetailBtn');
    if (enrollBtn) {
        enrollBtn.addEventListener('click', async () => {
            const success = await enrollInCourse(courseId);
            if (success) {
                renderCourseDetail();
                const myCoursesContainer = document.getElementById('myCoursesContainer');
                if (myCoursesContainer) {
                    renderMyCourses();
                }
            }
        });
    }
}

function showCertificate(courseTitle) {
    const modal = document.getElementById('certificateModal');
    const body = document.getElementById('certificateBody');
    const userName = localStorage.getItem('userName') || 'Student';
    const date = new Date().toLocaleDateString();
    
    if (body) {
        body.innerHTML = `
            <div class="certificate-body">
                <h2>Certificate of Completion</h2>
                <p>This certifies that</p>
                <div class="certificate-name">${escapeHtml(userName)}</div>
                <p>has successfully completed</p>
                <div class="certificate-name" style="font-size:1.2rem;">${escapeHtml(courseTitle)}</div>
                <p>with dedication and hard work</p>
                <p style="margin-top:1rem; font-size:0.8rem;">Date: ${date}</p>
                <button class="btn-primary" style="margin-top:1rem;" onclick="window.print()">Print certificate</button>
            </div>
        `;
    }
    if (modal) modal.style.display = 'flex';
    showMessage('Congratulations! You completed the course!');
}

function attachCourseEvents() {
    document.querySelectorAll('.enroll-btn').forEach(btn => {
        btn.removeEventListener('click', handleEnrollClick);
        btn.addEventListener('click', handleEnrollClick);
    });
    
    document.querySelectorAll('.course-card').forEach(card => {
        card.addEventListener('click', (e) => {
            if (e.target.classList.contains('enroll-btn')) return;
            const id = card.dataset.id;
            window.location.href = `course-detail.html?id=${id}`;
        });
    });
}

async function handleEnrollClick(e) {
    e.stopPropagation();
    const courseId = parseInt(this.dataset.id);
    const success = await enrollInCourse(courseId);
    if (success) {
        this.textContent = 'Enrolled ✓';
        this.dataset.enrolled = 'true';
        renderMyCourses();
    }
}

async function searchCourses() {
    const searchInput = document.getElementById('searchInput');
    if (!searchInput) return;
    const query = searchInput.value.toLowerCase();
    const courses = await fetchCourses();
    const filtered = courses.filter(c => 
        c.title.toLowerCase().includes(query) || 
        c.instructor.toLowerCase().includes(query)
    );
    const grid = document.getElementById('coursesGrid');
    if (grid) {
        grid.innerHTML = filtered.map(course => `
            <div class="course-card" data-id="${course.id}">
                <div class="course-image" style="background-image: url('${course.imageUrl}');"></div>
                <div class="course-info">
                    <div class="course-title">${escapeHtml(course.title)}</div>
                    <div class="course-meta">${escapeHtml(course.instructor)} · ${course.duration} hours</div>
                    <button class="enroll-btn" data-id="${course.id}">${checkEnrollmentStatus(course.id) ? 'Enrolled ✓' : 'Enroll'}</button>
                </div>
            </div>
        `).join('');
        attachCourseEvents();
    }
}

function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, function(m) {
        if (m === '&') return '&amp;';
        if (m === '<') return '&lt;';
        if (m === '>') return '&gt;';
        return m;
    });
}

// Login modal logic
const loginBtn = document.getElementById('loginBtn');
const loginModal = document.getElementById('loginModal');
const loginForm = document.getElementById('loginForm');

if (loginBtn) {
    loginBtn.addEventListener('click', () => {
        if (loginModal) loginModal.style.display = 'flex';
    });
}

document.querySelectorAll('.close-modal').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.modal').forEach(m => m.style.display = 'none');
    });
});

if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;
        
        if ((email === 'student@learn.com' && password === 'password') || 
            (email === 'admin@learn.com' && password === 'admin123')) {
            isLoggedIn = true;
            currentUser = email;
            const userName = email === 'admin@learn.com' ? 'Admin' : email.split('@')[0];
            localStorage.setItem('userName', userName);
            saveToLocalStorage();
            if (loginModal) loginModal.style.display = 'none';
            showMessage(`Welcome ${userName}!`);
            
            const loginBtnEl = document.getElementById('loginBtn');
            const logoutBtnEl = document.getElementById('logoutBtn');
            if (loginBtnEl) loginBtnEl.style.display = 'none';
            if (logoutBtnEl) logoutBtnEl.style.display = 'block';
            
            const adminLink = document.getElementById('adminLink');
            if (adminLink && currentUser === 'admin@learn.com') {
                adminLink.style.display = 'inline-block';
            }
            
            renderMyCourses();
            
            if (window.location.pathname.includes('admin.html')) {
                renderAdminPanel();
            }
        } else {
            showMessage('Invalid credentials. Use student@learn.com / password', true);
        }
    });
}

const heroLoginBtn = document.getElementById('heroLoginBtn');
if (heroLoginBtn) {
    heroLoginBtn.addEventListener('click', () => {
        if (loginModal) loginModal.style.display = 'flex';
    });
}

const logoutBtn = document.getElementById('logoutBtn');
if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
        isLoggedIn = false;
        currentUser = null;
        saveToLocalStorage();
        showMessage('Signed out.');
        
        const loginBtnEl = document.getElementById('loginBtn');
        const logoutBtnEl = document.getElementById('logoutBtn');
        const adminLink = document.getElementById('adminLink');
        
        if (loginBtnEl) loginBtnEl.style.display = 'block';
        if (logoutBtnEl) logoutBtnEl.style.display = 'none';
        if (adminLink) adminLink.style.display = 'none';
        
        renderMyCourses();
        
        if (window.location.pathname.includes('admin.html')) {
            window.location.href = 'index.html';
        }
    });
}

// Add course form handler
const addCourseForm = document.getElementById('addCourseForm');
if (addCourseForm) {
    addCourseForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const newCourse = {
            title: document.getElementById('courseTitle').value,
            instructor: document.getElementById('courseInstructor').value,
            description: document.getElementById('courseDescription').value,
            duration: parseInt(document.getElementById('courseDuration').value),
            level: document.getElementById('courseLevel').value,
            category: document.getElementById('courseCategory').value,
            imageUrl: document.getElementById('courseImage').value,
            lessons: []
        };
        
        try {
            const res = await fetch(`${API_BASE}/courses`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newCourse)
            });
            
            if (res.ok) {
                showMessage('Course added successfully!');
                addCourseForm.reset();
                renderAdminPanel();
            } else {
                showMessage('Failed to add course', true);
            }
        } catch (err) {
            showMessage('Error adding course', true);
        }
    });
}

function checkAuthAndUpdateUI() {
    const loginBtnEl = document.getElementById('loginBtn');
    const logoutBtnEl = document.getElementById('logoutBtn');
    const adminLink = document.getElementById('adminLink');
    
    if (isLoggedIn) {
        if (loginBtnEl) loginBtnEl.style.display = 'none';
        if (logoutBtnEl) logoutBtnEl.style.display = 'block';
        if (adminLink && currentUser === 'admin@learn.com') {
            adminLink.style.display = 'inline-block';
        }
    } else {
        if (loginBtnEl) loginBtnEl.style.display = 'block';
        if (logoutBtnEl) logoutBtnEl.style.display = 'none';
        if (adminLink) adminLink.style.display = 'none';
    }
}

// Initialize
loadFromLocalStorage();
checkAuthAndUpdateUI();

const path = window.location.pathname;
if (path.includes('courses.html')) {
    fetchCourses().then(() => renderAllCourses());
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', searchCourses);
    }
} else if (path.includes('course-detail.html')) {
    renderCourseDetail();
} else if (path.includes('my-courses.html')) {
    fetchCourses().then(() => renderMyCourses());
} else if (path.includes('admin.html')) {
    fetchCourses().then(() => renderAdminPanel());
} else {
    renderFeaturedCourses();
}