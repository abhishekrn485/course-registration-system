/**
 * Main UI controller for EduEnroll Pro (Course Registration & Enrollment System).
 */
document.addEventListener('DOMContentLoaded', () => {
    const state = {
        activeView: 'dashboard',
        students: [],
        courses: [],
        enrollments: [],
        dashboardStats: null,
        recentEnrollments: [],
        systemInfo: null,
        currentCourseRoster: null,
        pageSize: Number(localStorage.getItem('eduenroll_page_size') || 8),
        compactMode: localStorage.getItem('eduenroll_compact') === 'true',
        pagination: {
            students: 1,
            courses: 1,
            enrollments: 1
        },
        sort: {
            students: { key: 'id', dir: 'desc' },
            courses: { key: 'id', dir: 'desc' },
            enrollments: { key: 'enrollmentDate', dir: 'desc' }
        },
        charts: {
            dashboardEnrollment: null,
            dashboardDepartment: null,
            reportDept: null,
            reportCourses: null
        },
        confirmCallback: null
    };

    const viewMeta = {
        dashboard: {
            title: 'Dashboard',
            subtitle: 'Real-time overview of students, courses, seats & enrollments'
        },
        students: {
            title: 'Students',
            subtitle: 'Manage student profiles, departments, and academic records'
        },
        courses: {
            title: 'Courses',
            subtitle: 'Configure academic courses, faculty assignments, and seat capacities'
        },
        registration: {
            title: 'Course Registration',
            subtitle: 'Enroll students into courses with real-time seat & duplicate validation'
        },
        enrollments: {
            title: 'Enrollments',
            subtitle: 'Inspect registration records, filter by term, or cancel enrollments'
        },
        'course-students': {
            title: 'Course-wise Student List',
            subtitle: 'Generate, print, and export official enrolled rosters per course'
        },
        reports: {
            title: 'Reports & Analytics',
            subtitle: 'Department breakdowns, capacity utilization, and enrollment trends'
        },
        settings: {
            title: 'Settings',
            subtitle: 'System status, academic term configuration, and UI preferences'
        }
    };

    // Bootstrap Modal Instances
    const studentModal = new bootstrap.Modal(document.getElementById('studentModal'));
    const studentProfileModal = new bootstrap.Modal(document.getElementById('studentProfileModal'));
    const courseModal = new bootstrap.Modal(document.getElementById('courseModal'));
    const enrollmentDetailModal = new bootstrap.Modal(document.getElementById('enrollmentDetailModal'));
    const confirmModal = new bootstrap.Modal(document.getElementById('confirmModal'));

    init();

    async function init() {
        applyUiPreferences();
        bindEvents();
        await loadAllData();
    }

    function applyUiPreferences() {
        const pageSizeSel = document.getElementById('setPageSizeSelect');
        if (pageSizeSel) pageSizeSel.value = String(state.pageSize);
        const compactToggle = document.getElementById('setCompactModeToggle');
        if (compactToggle) compactToggle.checked = state.compactMode;

        document.querySelectorAll('.saas-table').forEach(tbl => {
            tbl.classList.toggle('table-sm', state.compactMode);
        });
    }

    function bindEvents() {
        // Sidebar Navigation
        document.querySelectorAll('.sidebar-link[data-view]').forEach(btn => {
            btn.addEventListener('click', () => switchView(btn.dataset.view));
        });

        // Quick navigation buttons inside views
        document.querySelectorAll('[data-nav-target]').forEach(btn => {
            btn.addEventListener('click', () => switchView(btn.dataset.navTarget));
        });

        // Mobile sidebar drawer
        const sidebar = document.getElementById('appSidebar');
        const backdrop = document.getElementById('sidebarBackdrop');
        document.getElementById('mobileMenuBtn').addEventListener('click', () => {
            sidebar.classList.add('open');
            backdrop.classList.add('show');
        });
        backdrop.addEventListener('click', closeMobileSidebar);

        // Global Refresh
        document.getElementById('refreshAllBtn').addEventListener('click', async () => {
            await loadAllData();
            UiUtils.showToast('Synchronized live data from MySQL.', 'info', 'Synced');
        });

        // Quick Add Buttons on Dashboard
        document.getElementById('quickAddStudentBtn').addEventListener('click', () => openStudentModal());
        document.getElementById('quickAddCourseBtn').addEventListener('click', () => openCourseModal());

        // Students filters & form
        document.getElementById('addStudentBtn').addEventListener('click', () => openStudentModal());
        document.getElementById('studentForm').addEventListener('submit', handleStudentSubmit);
        ['studentSearchInput', 'studentDeptFilter', 'studentSemFilter'].forEach(id => {
            document.getElementById(id).addEventListener('input', () => {
                state.pagination.students = 1;
                renderStudentsTable();
            });
            document.getElementById(id).addEventListener('change', () => {
                state.pagination.students = 1;
                renderStudentsTable();
            });
        });

        // Courses filters & form
        document.getElementById('addCourseBtn').addEventListener('click', () => openCourseModal());
        document.getElementById('courseForm').addEventListener('submit', handleCourseSubmit);
        ['courseSearchInput', 'courseDeptFilter', 'courseSemFilter'].forEach(id => {
            document.getElementById(id).addEventListener('input', () => {
                state.pagination.courses = 1;
                renderCoursesTable();
            });
            document.getElementById(id).addEventListener('change', () => {
                state.pagination.courses = 1;
                renderCoursesTable();
            });
        });

        // Course Registration Wizard
        document.getElementById('regStudentSearch').addEventListener('input', populateRegistrationSelectors);
        document.getElementById('regStudentSelect').addEventListener('change', updateRegistrationPreview);
        document.getElementById('regCourseDeptFilter').addEventListener('change', populateRegistrationSelectors);
        document.getElementById('regCourseSelect').addEventListener('change', updateRegistrationPreview);
        document.getElementById('regSubmitBtn').addEventListener('click', handleRegistrationSubmit);
        document.getElementById('regResetBtn').addEventListener('click', resetRegistrationForm);

        // Enrollments filters
        ['enrollSearchInput', 'enrollCourseFilter', 'enrollDeptFilter', 'enrollSemFilter', 'enrollStatusFilter'].forEach(id => {
            document.getElementById(id).addEventListener('input', () => {
                state.pagination.enrollments = 1;
                renderEnrollmentsTable();
            });
            document.getElementById(id).addEventListener('change', () => {
                state.pagination.enrollments = 1;
                renderEnrollmentsTable();
            });
        });

        // Course-wise student list
        document.getElementById('cwCourseSelect').addEventListener('change', handleCourseRosterChange);
        document.getElementById('cwPrintBtn').addEventListener('click', () => window.print());
        document.getElementById('cwExportCsvBtn').addEventListener('click', exportCourseRosterCsv);

        // Reports Print & CSV
        document.getElementById('repPrintBtn').addEventListener('click', () => window.print());
        document.getElementById('repExportCsvBtn').addEventListener('click', exportReportsCsv);

        // Settings
        document.getElementById('saveUiSettingsBtn').addEventListener('click', () => {
            state.pageSize = Number(document.getElementById('setPageSizeSelect').value || 8);
            state.compactMode = document.getElementById('setCompactModeToggle').checked;
            localStorage.setItem('eduenroll_page_size', String(state.pageSize));
            localStorage.setItem('eduenroll_compact', String(state.compactMode));
            state.pagination.students = 1;
            state.pagination.courses = 1;
            state.pagination.enrollments = 1;
            applyUiPreferences();
            renderStudentsTable();
            renderCoursesTable();
            renderEnrollmentsTable();
            UiUtils.showToast('Dashboard display preferences saved.', 'success');
        });

        // Sortable column headers
        document.querySelectorAll('th.sortable[data-sort-table]').forEach(th => {
            th.addEventListener('click', () => {
                const table = th.dataset.sortTable;
                const key = th.dataset.sortKey;
                const current = state.sort[table];
                if (current.key === key) {
                    current.dir = current.dir === 'asc' ? 'desc' : 'asc';
                } else {
                    current.key = key;
                    current.dir = 'asc';
                }
                if (table === 'students') renderStudentsTable();
                if (table === 'courses') renderCoursesTable();
                if (table === 'enrollments') renderEnrollmentsTable();
            });
        });

        // Confirmation Modal button
        document.getElementById('confirmModalBtn').addEventListener('click', async () => {
            if (typeof state.confirmCallback === 'function') {
                const fn = state.confirmCallback;
                state.confirmCallback = null;
                confirmModal.hide();
                await fn();
            }
        });
    }

    function closeMobileSidebar() {
        document.getElementById('appSidebar').classList.remove('open');
        document.getElementById('sidebarBackdrop').classList.remove('show');
    }

    function switchView(viewName) {
        if (!viewMeta[viewName]) return;
        state.activeView = viewName;

        document.querySelectorAll('.sidebar-link[data-view]').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.view === viewName);
        });
        document.querySelectorAll('.view-section').forEach(sec => {
            sec.classList.toggle('active', sec.id === `view-${viewName}`);
        });

        document.getElementById('topbarTitle').textContent = viewMeta[viewName].title;
        document.getElementById('topbarSubtitle').textContent = viewMeta[viewName].subtitle;
        closeMobileSidebar();

        if (viewName === 'reports' || viewName === 'dashboard') {
            renderDashboard();
            renderReports();
        }
    }

    async function loadAllData() {
        try {
            const [students, courses, enrollments, stats, recent, sysInfo] = await Promise.all([
                ApiClient.get('/api/students'),
                ApiClient.get('/api/courses'),
                ApiClient.get('/api/enrollments'),
                ApiClient.get('/api/dashboard/stats'),
                ApiClient.get('/api/dashboard/recent-enrollments'),
                ApiClient.get('/api/system/info')
            ]);

            state.students = students || [];
            state.courses = courses || [];
            state.enrollments = enrollments || [];
            state.dashboardStats = stats;
            state.recentEnrollments = recent || [];
            state.systemInfo = sysInfo;

            populateDepartmentDropdowns();
            populateEnrollmentCourseFilter();
            populateCourseWiseSelector();
            populateRegistrationSelectors();

            renderDashboard();
            renderStudentsTable();
            renderCoursesTable();
            renderEnrollmentsTable();
            renderReports();
            renderSettings();

            if (document.getElementById('cwCourseSelect').value) {
                await handleCourseRosterChange();
            }
        } catch (err) {
            UiUtils.showToast(err.message || 'Unable to connect to the backend API.', 'error', 'Connection Error');
        }
    }

    function populateDepartmentDropdowns() {
        const depts = new Set([
            'Computer Science',
            'Data Science',
            'Information Technology',
            'Electronics',
            'Mechanical',
            'Business Analytics'
        ]);
        state.students.forEach(s => s.department && depts.add(s.department));
        state.courses.forEach(c => c.department && depts.add(c.department));

        const sortedDepts = Array.from(depts).sort();
        const filterIds = ['studentDeptFilter', 'courseDeptFilter', 'enrollDeptFilter', 'regCourseDeptFilter'];

        filterIds.forEach(id => {
            const el = document.getElementById(id);
            if (!el) return;
            const prev = el.value || 'ALL';
            el.innerHTML = '<option value="ALL">All Departments</option>' +
                sortedDepts.map(d => `<option value="${UiUtils.escapeHtml(d)}">${UiUtils.escapeHtml(d)}</option>`).join('');
            el.value = sortedDepts.includes(prev) ? prev : 'ALL';
        });
    }

    function populateEnrollmentCourseFilter() {
        const el = document.getElementById('enrollCourseFilter');
        const prev = el.value;
        el.innerHTML = '<option value="">All Courses</option>' +
            state.courses.map(c =>
                `<option value="${c.id}">${UiUtils.escapeHtml(c.courseCode)} — ${UiUtils.escapeHtml(c.courseName)}</option>`
            ).join('');
        el.value = prev;
    }

    function populateCourseWiseSelector() {
        const el = document.getElementById('cwCourseSelect');
        const prev = el.value;
        el.innerHTML = '<option value="">-- Choose a Course --</option>' +
            state.courses.map(c =>
                `<option value="${c.id}">${UiUtils.escapeHtml(c.courseCode)} — ${UiUtils.escapeHtml(c.courseName)} (${c.maxSeats - c.availableSeats}/${c.maxSeats} enrolled)</option>`
            ).join('');
        if (prev) el.value = prev;
    }

    // =========================================================
    // 1. DASHBOARD
    // =========================================================
    function renderDashboard() {
        const stats = state.dashboardStats;
        if (!stats) return;

        document.getElementById('kpiTotalStudents').textContent = stats.totalStudents ?? 0;
        document.getElementById('kpiTotalCourses').textContent = stats.totalCourses ?? 0;
        document.getElementById('kpiTotalEnrollments').textContent = stats.totalEnrollments ?? 0;
        document.getElementById('kpiAvailableSeats').textContent = stats.availableSeats ?? 0;
        document.getElementById('kpiFullCourses').textContent = stats.fullCourses ?? 0;

        document.getElementById('kpiOccupancyMeta').textContent = `${stats.overallOccupancyRate || 0}% seat utilization`;
        document.getElementById('kpiSeatsMeta').textContent = `Out of ${stats.totalCapacity || 0} total seats`;
        document.getElementById('kpiFullMeta').textContent = stats.fullCourses > 0 ? 'At max capacity' : 'Seats open in all courses';

        renderDashboardCapacityList(stats.courseCapacityStats || []);
        renderDashboardPopularList(stats.popularCourses || []);
        renderDashboardRecentTable(state.recentEnrollments || []);
        renderDashboardCharts(stats);
    }

    function renderDashboardCapacityList(courses) {
        const container = document.getElementById('dashboardCapacityList');
        if (!courses.length) {
            container.innerHTML = `<div class="empty-state"><i class="bi bi-journal-x"></i>No courses available yet.</div>`;
            return;
        }
        container.innerHTML = courses.slice(0, 6).map(c => {
            const pct = Math.min(100, Math.round(c.fillPercentage || 0));
            const barClass = UiUtils.capacityColorClass(c.availableSeats, c.maxSeats);
            const badge = c.availableSeats <= 0
                ? '<span class="badge-soft badge-soft-danger">Full</span>'
                : `<span class="badge-soft badge-soft-success">${c.availableSeats} left</span>`;
            return `
                <div class="mb-3">
                    <div class="d-flex justify-content-between align-items-center mb-1">
                        <div>
                            <span class="fw-semibold text-dark">${UiUtils.escapeHtml(c.courseCode)}</span>
                            <span class="text-muted small ms-1">${UiUtils.escapeHtml(c.courseName)}</span>
                        </div>
                        <div class="d-flex align-items-center gap-2">
                            <span class="small fw-semibold text-secondary">${c.enrolledCount}/${c.maxSeats}</span>
                            ${badge}
                        </div>
                    </div>
                    <div class="capacity-progress">
                        <div class="progress-bar ${barClass}" style="width: ${pct}%"></div>
                    </div>
                </div>
            `;
        }).join('');
    }

    function renderDashboardPopularList(courses) {
        const container = document.getElementById('dashboardPopularList');
        if (!courses.length) {
            container.innerHTML = `<div class="empty-state"><i class="bi bi-fire"></i>No enrollment activity yet.</div>`;
            return;
        }
        container.innerHTML = courses.map((c, idx) => `
            <div class="d-flex align-items-center justify-content-between p-2 rounded-3 ${idx < courses.length - 1 ? 'mb-2 border-bottom pb-3' : ''}">
                <div class="d-flex align-items-center gap-3">
                    <div class="rounded-3 bg-light border d-flex align-items-center justify-content-center fw-bold text-primary" style="width:36px;height:36px;">
                        #${idx + 1}
                    </div>
                    <div>
                        <div class="fw-semibold text-dark">${UiUtils.escapeHtml(c.courseName)}</div>
                        <div class="small text-muted">${UiUtils.escapeHtml(c.courseCode)} • ${UiUtils.escapeHtml(c.department)}</div>
                    </div>
                </div>
                <div class="text-end">
                    <div class="fw-bold text-dark">${c.enrolledCount} enrolled</div>
                    <div class="small text-muted">${c.fillPercentage}% full</div>
                </div>
            </div>
        `).join('');
    }

    function renderDashboardRecentTable(recent) {
        const tbody = document.getElementById('dashboardRecentBody');
        if (!recent.length) {
            tbody.innerHTML = `<tr><td colspan="6"><div class="empty-state"><i class="bi bi-clock"></i>No registrations recorded yet.</div></td></tr>`;
            return;
        }
        tbody.innerHTML = recent.slice(0, 8).map(r => `
            <tr>
                <td class="fw-semibold text-muted">#${r.id}</td>
                <td>
                    <div class="fw-semibold">${UiUtils.escapeHtml(r.studentName)}</div>
                    <div class="small text-muted">${UiUtils.escapeHtml(r.studentCode)}</div>
                </td>
                <td>
                    <div class="fw-semibold">${UiUtils.escapeHtml(r.courseName)}</div>
                    <div class="small text-muted">${UiUtils.escapeHtml(r.courseCode)}</div>
                </td>
                <td><span class="badge-soft badge-soft-navy">${UiUtils.escapeHtml(r.courseDepartment)}</span></td>
                <td class="small text-muted">${UiUtils.formatDateTime(r.enrollmentDate)}</td>
                <td>${renderStatusBadge(r.status)}</td>
            </tr>
        `).join('');
    }

    function renderDashboardCharts(stats) {
        if (typeof Chart === 'undefined') return;

        const capList = (stats.courseCapacityStats || []).slice(0, 8);
        const ctx1 = document.getElementById('dashboardChartEnrollment');
        if (ctx1) {
            if (state.charts.dashboardEnrollment) state.charts.dashboardEnrollment.destroy();
            state.charts.dashboardEnrollment = new Chart(ctx1, {
                type: 'bar',
                data: {
                    labels: capList.map(c => c.courseCode),
                    datasets: [
                        {
                            label: 'Enrolled',
                            data: capList.map(c => c.enrolledCount),
                            backgroundColor: '#4f46e5',
                            borderRadius: 6
                        },
                        {
                            label: 'Available Seats',
                            data: capList.map(c => c.availableSeats),
                            backgroundColor: '#cbd5e1',
                            borderRadius: 6
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { position: 'top' } },
                    scales: {
                        x: { stacked: true, grid: { display: false } },
                        y: { stacked: true, beginAtZero: true, ticks: { precision: 0 } }
                    }
                }
            });
        }

        const deptMap = stats.departmentStudentCounts || {};
        const deptLabels = Object.keys(deptMap);
        const deptValues = Object.values(deptMap);
        const ctx2 = document.getElementById('dashboardChartDepartment');
        if (ctx2) {
            if (state.charts.dashboardDepartment) state.charts.dashboardDepartment.destroy();
            state.charts.dashboardDepartment = new Chart(ctx2, {
                type: 'doughnut',
                data: {
                    labels: deptLabels,
                    datasets: [{
                        data: deptValues,
                        backgroundColor: ['#4f46e5', '#1e3a8a', '#0ea5e9', '#10b981', '#f59e0b', '#ec4899'],
                        borderWidth: 2,
                        borderColor: '#ffffff'
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    cutout: '64%',
                    plugins: { legend: { position: 'bottom' } }
                }
            });
        }
    }

    // =========================================================
    // 2. STUDENTS MODULE
    // =========================================================
    function getFilteredStudents() {
        const q = document.getElementById('studentSearchInput').value.trim().toLowerCase();
        const dept = document.getElementById('studentDeptFilter').value;
        const sem = document.getElementById('studentSemFilter').value;

        const filtered = state.students.filter(s => {
            const matchQ = !q ||
                s.studentCode.toLowerCase().includes(q) ||
                s.name.toLowerCase().includes(q) ||
                s.email.toLowerCase().includes(q) ||
                s.department.toLowerCase().includes(q);
            const matchDept = dept === 'ALL' || s.department === dept;
            const matchSem = !sem || String(s.semester) === sem;
            return matchQ && matchDept && matchSem;
        });

        return sortList(filtered, state.sort.students);
    }

    function renderStudentsTable() {
        const list = getFilteredStudents();
        document.getElementById('studentsCountLabel').textContent = `${list.length} student${list.length === 1 ? '' : 's'} found`;

        const { pageItems, totalPages, currentPage } = paginateList(list, state.pagination.students, state.pageSize);
        state.pagination.students = currentPage;

        const tbody = document.getElementById('studentsTableBody');
        if (!pageItems.length) {
            tbody.innerHTML = `<tr><td colspan="7"><div class="empty-state"><i class="bi bi-people"></i>No students match your current search or filter criteria.</div></td></tr>`;
        } else {
            tbody.innerHTML = pageItems.map(s => `
                <tr>
                    <td><span class="badge-soft badge-soft-indigo fw-semibold">${UiUtils.escapeHtml(s.studentCode)}</span></td>
                    <td>
                        <div class="fw-semibold text-dark">${UiUtils.escapeHtml(s.name)}</div>
                        <div class="small text-muted">DOB: ${UiUtils.formatDate(s.dateOfBirth)}</div>
                    </td>
                    <td><span class="badge-soft badge-soft-navy">${UiUtils.escapeHtml(s.department)}</span></td>
                    <td>Sem ${s.semester}</td>
                    <td>
                        <div class="small">${UiUtils.escapeHtml(s.email)}</div>
                        <div class="small text-muted">${UiUtils.escapeHtml(s.phone)}</div>
                    </td>
                    <td>${UiUtils.escapeHtml(s.gender)}</td>
                    <td class="text-end text-nowrap">
                        <button class="btn btn-soft btn-sm me-1" title="View Profile" onclick="AppActions.viewStudentProfile(${s.id})">
                            <i class="bi bi-person-badge"></i>
                        </button>
                        <button class="btn btn-soft btn-sm me-1" title="Edit Student" onclick="AppActions.editStudent(${s.id})">
                            <i class="bi bi-pencil"></i>
                        </button>
                        <button class="btn btn-outline-danger btn-sm" title="Delete Student" onclick="AppActions.deleteStudent(${s.id})">
                            <i class="bi bi-trash"></i>
                        </button>
                    </td>
                </tr>
            `).join('');
        }

        renderPagination('studentsPagination', currentPage, totalPages, (page) => {
            state.pagination.students = page;
            renderStudentsTable();
        });
    }

    function openStudentModal(student = null) {
        const form = document.getElementById('studentForm');
        form.classList.remove('was-validated');
        document.getElementById('studentEditId').value = student ? student.id : '';
        document.getElementById('studentModalTitle').textContent = student ? 'Edit Student Details' : 'Add New Student';

        document.getElementById('studentCodeInput').value = student ? student.studentCode : '';
        document.getElementById('studentNameInput').value = student ? student.name : '';
        document.getElementById('studentEmailInput').value = student ? student.email : '';
        document.getElementById('studentPhoneInput').value = student ? student.phone : '';
        document.getElementById('studentDeptInput').value = student ? student.department : '';
        document.getElementById('studentSemInput').value = student ? String(student.semester) : '';
        document.getElementById('studentGenderInput').value = student ? student.gender : '';
        document.getElementById('studentDobInput').value = student ? student.dateOfBirth : '';

        studentModal.show();
    }

    async function handleStudentSubmit(e) {
        e.preventDefault();
        const form = e.target;
        if (!form.checkValidity()) {
            form.classList.add('was-validated');
            UiUtils.showToast('Please complete all required student fields validly.', 'warning', 'Validation');
            return;
        }

        const editId = document.getElementById('studentEditId').value;
        const payload = {
            studentCode: document.getElementById('studentCodeInput').value.trim(),
            name: document.getElementById('studentNameInput').value.trim(),
            email: document.getElementById('studentEmailInput').value.trim(),
            phone: document.getElementById('studentPhoneInput').value.trim(),
            department: document.getElementById('studentDeptInput').value,
            semester: Number(document.getElementById('studentSemInput').value),
            gender: document.getElementById('studentGenderInput').value,
            dateOfBirth: document.getElementById('studentDobInput').value
        };

        try {
            if (editId) {
                await ApiClient.put(`/api/students/${editId}`, payload);
                UiUtils.showToast('Student details updated successfully.', 'success');
            } else {
                await ApiClient.post('/api/students', payload);
                UiUtils.showToast('New student added successfully.', 'success');
            }
            studentModal.hide();
            await loadAllData();
        } catch (err) {
            UiUtils.showToast(err.message, 'error', 'Failed to Save Student');
        }
    }

    async function viewStudentProfile(id) {
        try {
            const profile = await ApiClient.get(`/api/students/${id}/profile`);
            const s = profile.student;
            const enrollmentsHtml = (profile.enrollments || []).length
                ? profile.enrollments.map(en => `
                    <tr>
                        <td><span class="fw-semibold">${UiUtils.escapeHtml(en.courseCode)}</span> — ${UiUtils.escapeHtml(en.courseName)}</td>
                        <td>${en.credits}</td>
                        <td class="small text-muted">${UiUtils.formatDate(en.enrollmentDate)}</td>
                        <td>${renderStatusBadge(en.status)}</td>
                    </tr>
                `).join('')
                : `<tr><td colspan="4" class="text-center text-muted py-3">No course registrations found for this student.</td></tr>`;

            document.getElementById('studentProfileBody').innerHTML = `
                <div class="d-flex flex-wrap align-items-center justify-content-between gap-3 p-3 rounded-3 bg-light border mb-4">
                    <div class="d-flex align-items-center gap-3">
                        <div class="profile-avatar" style="width:52px;height:52px;font-size:1.1rem;">
                            ${UiUtils.escapeHtml(s.name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase())}
                        </div>
                        <div>
                            <h5 class="fw-bold mb-0">${UiUtils.escapeHtml(s.name)}</h5>
                            <div class="small text-muted">${UiUtils.escapeHtml(s.studentCode)} • ${UiUtils.escapeHtml(s.department)} • Semester ${s.semester}</div>
                        </div>
                    </div>
                    <div class="d-flex gap-2">
                        <span class="badge-soft badge-soft-indigo">${profile.activeEnrollmentsCount} Active Courses</span>
                        <span class="badge-soft badge-soft-success">${profile.totalEnrolledCredits} Credits</span>
                    </div>
                </div>
                <div class="row g-3 mb-4 small">
                    <div class="col-sm-6"><strong>Email:</strong> ${UiUtils.escapeHtml(s.email)}</div>
                    <div class="col-sm-6"><strong>Phone:</strong> ${UiUtils.escapeHtml(s.phone)}</div>
                    <div class="col-sm-6"><strong>Gender:</strong> ${UiUtils.escapeHtml(s.gender)}</div>
                    <div class="col-sm-6"><strong>Date of Birth:</strong> ${UiUtils.formatDate(s.dateOfBirth)}</div>
                </div>
                <h6 class="fw-bold mb-2">Course Enrollment History</h6>
                <div class="table-responsive">
                    <table class="table table-sm saas-table">
                        <thead><tr><th>Course</th><th>Credits</th><th>Enrolled Date</th><th>Status</th></tr></thead>
                        <tbody>${enrollmentsHtml}</tbody>
                    </table>
                </div>
            `;
            studentProfileModal.show();
        } catch (err) {
            UiUtils.showToast(err.message, 'error');
        }
    }

    // =========================================================
    // 3. COURSES MODULE
    // =========================================================
    function getFilteredCourses() {
        const q = document.getElementById('courseSearchInput').value.trim().toLowerCase();
        const dept = document.getElementById('courseDeptFilter').value;
        const sem = document.getElementById('courseSemFilter').value;

        const filtered = state.courses.filter(c => {
            const matchQ = !q ||
                c.courseCode.toLowerCase().includes(q) ||
                c.courseName.toLowerCase().includes(q) ||
                c.facultyName.toLowerCase().includes(q) ||
                c.department.toLowerCase().includes(q);
            const matchDept = dept === 'ALL' || c.department === dept;
            const matchSem = !sem || String(c.semester) === sem;
            return matchQ && matchDept && matchSem;
        });

        return sortList(filtered, state.sort.courses);
    }

    function renderCoursesTable() {
        const list = getFilteredCourses();
        document.getElementById('coursesCountLabel').textContent = `${list.length} course${list.length === 1 ? '' : 's'} found`;

        const { pageItems, totalPages, currentPage } = paginateList(list, state.pagination.courses, state.pageSize);
        state.pagination.courses = currentPage;

        const tbody = document.getElementById('coursesTableBody');
        if (!pageItems.length) {
            tbody.innerHTML = `<tr><td colspan="7"><div class="empty-state"><i class="bi bi-journal-x"></i>No courses match your search or department filter.</div></td></tr>`;
        } else {
            tbody.innerHTML = pageItems.map(c => {
                const enrolled = c.maxSeats - c.availableSeats;
                const pct = c.maxSeats > 0 ? Math.round((enrolled * 100) / c.maxSeats) : 0;
                const barClass = UiUtils.capacityColorClass(c.availableSeats, c.maxSeats);
                const availBadge = c.availableSeats <= 0
                    ? '<span class="badge-soft badge-soft-danger">Full (0 left)</span>'
                    : `<span class="badge-soft badge-soft-success">${c.availableSeats} / ${c.maxSeats} open</span>`;

                return `
                    <tr>
                        <td><span class="badge-soft badge-soft-indigo fw-semibold">${UiUtils.escapeHtml(c.courseCode)}</span></td>
                        <td>
                            <div class="fw-semibold text-dark">${UiUtils.escapeHtml(c.courseName)}</div>
                            <div class="small text-muted text-truncate" style="max-width: 240px;">${UiUtils.escapeHtml(c.description || 'No description')}</div>
                        </td>
                        <td><span class="badge-soft badge-soft-navy">${UiUtils.escapeHtml(c.department)}</span></td>
                        <td>${UiUtils.escapeHtml(c.facultyName)}</td>
                        <td>Sem ${c.semester} • ${c.credits} Cr</td>
                        <td>
                            <div class="d-flex justify-content-between align-items-center mb-1">
                                <span class="small fw-semibold">${enrolled}/${c.maxSeats} (${pct}%)</span>
                                ${availBadge}
                            </div>
                            <div class="capacity-progress">
                                <div class="progress-bar ${barClass}" style="width: ${pct}%"></div>
                            </div>
                        </td>
                        <td class="text-end text-nowrap">
                            <button class="btn btn-soft btn-sm me-1" title="View Course Roster" onclick="AppActions.openCourseRoster(${c.id})">
                                <i class="bi bi-people"></i>
                            </button>
                            <button class="btn btn-soft btn-sm me-1" title="Edit Course" onclick="AppActions.editCourse(${c.id})">
                                <i class="bi bi-pencil"></i>
                            </button>
                            <button class="btn btn-outline-danger btn-sm" title="Delete Course" onclick="AppActions.deleteCourse(${c.id})">
                                <i class="bi bi-trash"></i>
                            </button>
                        </td>
                    </tr>
                `;
            }).join('');
        }

        renderPagination('coursesPagination', currentPage, totalPages, (page) => {
            state.pagination.courses = page;
            renderCoursesTable();
        });
    }

    function openCourseModal(course = null) {
        const form = document.getElementById('courseForm');
        form.classList.remove('was-validated');
        document.getElementById('courseEditId').value = course ? course.id : '';
        document.getElementById('courseModalTitle').textContent = course ? 'Edit Course Details' : 'Add New Course';

        document.getElementById('courseCodeInput').value = course ? course.courseCode : '';
        document.getElementById('courseNameInput').value = course ? course.courseName : '';
        document.getElementById('courseDeptInput').value = course ? course.department : '';
        document.getElementById('courseFacultyInput').value = course ? course.facultyName : '';
        document.getElementById('courseMaxSeatsInput').value = course ? course.maxSeats : 30;
        document.getElementById('courseSemInput').value = course ? String(course.semester) : '';
        document.getElementById('courseCreditsInput').value = course ? course.credits : 4;
        document.getElementById('courseDescInput').value = course ? (course.description || '') : '';

        courseModal.show();
    }

    async function handleCourseSubmit(e) {
        e.preventDefault();
        const form = e.target;
        if (!form.checkValidity()) {
            form.classList.add('was-validated');
            UiUtils.showToast('Please complete all required course fields validly.', 'warning', 'Validation');
            return;
        }

        const editId = document.getElementById('courseEditId').value;
        const payload = {
            courseCode: document.getElementById('courseCodeInput').value.trim(),
            courseName: document.getElementById('courseNameInput').value.trim(),
            department: document.getElementById('courseDeptInput').value,
            facultyName: document.getElementById('courseFacultyInput').value.trim(),
            maxSeats: Number(document.getElementById('courseMaxSeatsInput').value),
            semester: Number(document.getElementById('courseSemInput').value),
            credits: Number(document.getElementById('courseCreditsInput').value),
            description: document.getElementById('courseDescInput').value.trim()
        };

        try {
            if (editId) {
                await ApiClient.put(`/api/courses/${editId}`, payload);
                UiUtils.showToast('Course updated successfully.', 'success');
            } else {
                await ApiClient.post('/api/courses', payload);
                UiUtils.showToast('New course created successfully.', 'success');
            }
            courseModal.hide();
            await loadAllData();
        } catch (err) {
            UiUtils.showToast(err.message, 'error', 'Failed to Save Course');
        }
    }

    // =========================================================
    // 4. COURSE REGISTRATION MODULE
    // =========================================================
    function populateRegistrationSelectors() {
        const studentSearch = document.getElementById('regStudentSearch').value.trim().toLowerCase();
        const studentSel = document.getElementById('regStudentSelect');
        const prevStudent = studentSel.value;

        const filteredStudents = state.students.filter(s =>
            !studentSearch ||
            s.studentCode.toLowerCase().includes(studentSearch) ||
            s.name.toLowerCase().includes(studentSearch) ||
            s.department.toLowerCase().includes(studentSearch)
        );

        studentSel.innerHTML = '<option value="">-- Choose a Student --</option>' +
            filteredStudents.map(s =>
                `<option value="${s.id}">${UiUtils.escapeHtml(s.studentCode)} — ${UiUtils.escapeHtml(s.name)} (${UiUtils.escapeHtml(s.department)}, Sem ${s.semester})</option>`
            ).join('');
        if (prevStudent && filteredStudents.some(s => String(s.id) === prevStudent)) {
            studentSel.value = prevStudent;
        }

        const deptFilter = document.getElementById('regCourseDeptFilter').value;
        const courseSel = document.getElementById('regCourseSelect');
        const prevCourse = courseSel.value;

        const filteredCourses = state.courses.filter(c =>
            deptFilter === 'ALL' || c.department === deptFilter
        );

        courseSel.innerHTML = '<option value="">-- Choose a Course --</option>' +
            filteredCourses.map(c => {
                const statusTag = c.availableSeats <= 0 ? 'FULL' : `${c.availableSeats} seats left`;
                return `<option value="${c.id}">${UiUtils.escapeHtml(c.courseCode)} — ${UiUtils.escapeHtml(c.courseName)} [${statusTag}]</option>`;
            }).join('');
        if (prevCourse && filteredCourses.some(c => String(c.id) === prevCourse)) {
            courseSel.value = prevCourse;
        }

        renderQuickCoursesList(filteredCourses);
        updateRegistrationPreview();
    }

    function renderQuickCoursesList(courses) {
        const container = document.getElementById('regQuickCoursesList');
        if (!courses.length) {
            container.innerHTML = `<div class="empty-state"><i class="bi bi-journal"></i>No courses available.</div>`;
            return;
        }
        container.innerHTML = courses.map(c => {
            const enrolled = c.maxSeats - c.availableSeats;
            const pct = c.maxSeats > 0 ? Math.round((enrolled * 100) / c.maxSeats) : 0;
            const barClass = UiUtils.capacityColorClass(c.availableSeats, c.maxSeats);
            const badge = c.availableSeats <= 0
                ? '<span class="badge-soft badge-soft-danger">Full</span>'
                : `<span class="badge-soft badge-soft-success">${c.availableSeats} open</span>`;

            return `
                <div class="p-3 rounded-3 border mb-2 bg-white" style="cursor: pointer;" onclick="AppActions.selectRegCourse(${c.id})">
                    <div class="d-flex justify-content-between align-items-start mb-1">
                        <div>
                            <span class="fw-bold text-primary">${UiUtils.escapeHtml(c.courseCode)}</span>
                            <span class="fw-semibold text-dark ms-1">${UiUtils.escapeHtml(c.courseName)}</span>
                        </div>
                        ${badge}
                    </div>
                    <div class="small text-muted mb-2">${UiUtils.escapeHtml(c.facultyName)} • ${UiUtils.escapeHtml(c.department)} • Sem ${c.semester}</div>
                    <div class="capacity-progress">
                        <div class="progress-bar ${barClass}" style="width: ${pct}%"></div>
                    </div>
                </div>
            `;
        }).join('');
    }

    function updateRegistrationPreview() {
        const studentId = Number(document.getElementById('regStudentSelect').value);
        const courseId = Number(document.getElementById('regCourseSelect').value);

        const studentSummaryEl = document.getElementById('regStudentSummary');
        const courseBoxEl = document.getElementById('regCourseDetailsBox');
        const validationEl = document.getElementById('regValidationBanner');

        const student = state.students.find(s => s.id === studentId);
        const course = state.courses.find(c => c.id === courseId);

        if (student) {
            const activeEnrolls = state.enrollments.filter(
                e => e.studentId === student.id && e.status === 'ENROLLED'
            );
            studentSummaryEl.innerHTML = `
                <div class="p-2 px-3 rounded-3 bg-light border small d-flex flex-wrap justify-content-between align-items-center gap-2">
                    <span><strong>${UiUtils.escapeHtml(student.name)}</strong> (${UiUtils.escapeHtml(student.email)})</span>
                    <span class="badge-soft badge-soft-indigo">${activeEnrolls.length} active course(s)</span>
                </div>
            `;
        } else {
            studentSummaryEl.innerHTML = '';
        }

        if (course) {
            const enrolled = course.maxSeats - course.availableSeats;
            const pct = course.maxSeats > 0 ? Math.round((enrolled * 100) / course.maxSeats) : 0;
            const barClass = UiUtils.capacityColorClass(course.availableSeats, course.maxSeats);

            courseBoxEl.classList.remove('d-none');
            courseBoxEl.innerHTML = `
                <div class="course-preview-box">
                    <div class="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-2">
                        <div>
                            <span class="badge-soft badge-soft-indigo mb-1">${UiUtils.escapeHtml(course.courseCode)}</span>
                            <h5 class="fw-bold text-dark mb-0">${UiUtils.escapeHtml(course.courseName)}</h5>
                        </div>
                        <span class="badge-soft ${course.availableSeats > 0 ? 'badge-soft-success' : 'badge-soft-danger'}">
                            ${course.availableSeats > 0 ? `${course.availableSeats} Seats Available` : 'Course Full (0 Seats)'}
                        </span>
                    </div>
                    <p class="small text-secondary mb-3">${UiUtils.escapeHtml(course.description || 'No description provided.')}</p>
                    <div class="row g-2 small mb-3">
                        <div class="col-6"><strong>Faculty:</strong> ${UiUtils.escapeHtml(course.facultyName)}</div>
                        <div class="col-6"><strong>Department:</strong> ${UiUtils.escapeHtml(course.department)}</div>
                        <div class="col-6"><strong>Semester:</strong> Semester ${course.semester}</div>
                        <div class="col-6"><strong>Credits:</strong> ${course.credits} Credits</div>
                    </div>
                    <div class="d-flex justify-content-between small fw-semibold mb-1">
                        <span>Seat Occupancy</span>
                        <span>${enrolled} / ${course.maxSeats} (${pct}%)</span>
                    </div>
                    <div class="capacity-progress">
                        <div class="progress-bar ${barClass}" style="width: ${pct}%"></div>
                    </div>
                </div>
            `;
        } else {
            courseBoxEl.classList.add('d-none');
            courseBoxEl.innerHTML = '';
        }

        // Pre-check duplicate or full course indicator (backend also enforces strictly)
        validationEl.classList.add('d-none');
        if (student && course) {
            const alreadyEnrolled = state.enrollments.some(
                e => e.studentId === student.id && e.courseId === course.id && e.status === 'ENROLLED'
            );
            if (alreadyEnrolled) {
                validationEl.classList.remove('d-none');
                validationEl.innerHTML = `
                    <div class="alert alert-warning mb-0 d-flex align-items-center gap-2">
                        <i class="bi bi-exclamation-triangle-fill"></i>
                        <span><strong>Duplicate Check:</strong> ${UiUtils.escapeHtml(student.name)} is already registered for ${UiUtils.escapeHtml(course.courseCode)}. Submitting will be rejected.</span>
                    </div>
                `;
            } else if (course.availableSeats <= 0) {
                validationEl.classList.remove('d-none');
                validationEl.innerHTML = `
                    <div class="alert alert-danger mb-0 d-flex align-items-center gap-2">
                        <i class="bi bi-x-octagon-fill"></i>
                        <span><strong>Capacity Check:</strong> ${UiUtils.escapeHtml(course.courseCode)} has 0 available seats. Registration cannot be completed until a seat opens.</span>
                    </div>
                `;
            } else {
                validationEl.classList.remove('d-none');
                validationEl.innerHTML = `
                    <div class="alert alert-success mb-0 d-flex align-items-center gap-2">
                        <i class="bi bi-check-circle-fill"></i>
                        <span><strong>Eligible:</strong> Seat available and no duplicate registration detected. Ready to enroll.</span>
                    </div>
                `;
            }
        }
    }

    async function handleRegistrationSubmit() {
        const studentId = Number(document.getElementById('regStudentSelect').value);
        const courseId = Number(document.getElementById('regCourseSelect').value);
        const resultAlert = document.getElementById('regResultAlert');

        if (!studentId || !courseId) {
            UiUtils.showToast('Please select both a student and a course before submitting.', 'warning', 'Missing Selection');
            return;
        }

        try {
            const enrollment = await ApiClient.post('/api/enrollments', { studentId, courseId });
            resultAlert.classList.remove('d-none');
            resultAlert.innerHTML = `
                <div class="alert alert-success alert-dismissible fade show">
                    <div class="fw-bold"><i class="bi bi-check-circle-fill me-2"></i>Registration Completed!</div>
                    <div class="small mt-1">
                        <strong>${UiUtils.escapeHtml(enrollment.studentName)}</strong> (${UiUtils.escapeHtml(enrollment.studentCode)})
                        has been enrolled in <strong>${UiUtils.escapeHtml(enrollment.courseCode)} — ${UiUtils.escapeHtml(enrollment.courseName)}</strong>.
                        Remaining seats: <strong>${enrollment.courseAvailableSeats}</strong>.
                    </div>
                    <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
                </div>
            `;
            UiUtils.showToast(`Registered ${enrollment.studentName} in ${enrollment.courseCode}.`, 'success', 'Registration Confirmed');
            await loadAllData();
        } catch (err) {
            resultAlert.classList.remove('d-none');
            resultAlert.innerHTML = `
                <div class="alert alert-danger alert-dismissible fade show">
                    <div class="fw-bold"><i class="bi bi-exclamation-octagon-fill me-2"></i>Registration Rejected</div>
                    <div class="small mt-1">${UiUtils.escapeHtml(err.message)}</div>
                    <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
                </div>
            `;
            UiUtils.showToast(err.message, 'error', 'Registration Failed');
        }
    }

    function resetRegistrationForm() {
        document.getElementById('regStudentSearch').value = '';
        document.getElementById('regStudentSelect').value = '';
        document.getElementById('regCourseDeptFilter').value = 'ALL';
        document.getElementById('regCourseSelect').value = '';
        document.getElementById('regResultAlert').classList.add('d-none');
        populateRegistrationSelectors();
    }

    // =========================================================
    // 5. ENROLLMENTS MODULE
    // =========================================================
    function getFilteredEnrollments() {
        const q = document.getElementById('enrollSearchInput').value.trim().toLowerCase();
        const courseId = document.getElementById('enrollCourseFilter').value;
        const dept = document.getElementById('enrollDeptFilter').value;
        const sem = document.getElementById('enrollSemFilter').value;
        const status = document.getElementById('enrollStatusFilter').value;

        const filtered = state.enrollments.filter(e => {
            const matchQ = !q ||
                e.studentName.toLowerCase().includes(q) ||
                e.studentCode.toLowerCase().includes(q) ||
                e.courseName.toLowerCase().includes(q) ||
                e.courseCode.toLowerCase().includes(q);
            const matchCourse = !courseId || String(e.courseId) === courseId;
            const matchDept = dept === 'ALL' || e.courseDepartment === dept || e.studentDepartment === dept;
            const matchSem = !sem || String(e.courseSemester) === sem;
            const matchStatus = status === 'ALL' || e.status === status;
            return matchQ && matchCourse && matchDept && matchSem && matchStatus;
        });

        return sortList(filtered, state.sort.enrollments);
    }

    function renderEnrollmentsTable() {
        const list = getFilteredEnrollments();
        document.getElementById('enrollmentsCountLabel').textContent = `${list.length} enrollment record${list.length === 1 ? '' : 's'}`;

        const { pageItems, totalPages, currentPage } = paginateList(list, state.pagination.enrollments, state.pageSize);
        state.pagination.enrollments = currentPage;

        const tbody = document.getElementById('enrollmentsTableBody');
        if (!pageItems.length) {
            tbody.innerHTML = `<tr><td colspan="7"><div class="empty-state"><i class="bi bi-card-checklist"></i>No enrollment records match your filters.</div></td></tr>`;
        } else {
            tbody.innerHTML = pageItems.map(e => `
                <tr>
                    <td class="fw-semibold text-muted">#${e.id}</td>
                    <td>
                        <div class="fw-semibold text-dark">${UiUtils.escapeHtml(e.studentName)}</div>
                        <div class="small text-muted">${UiUtils.escapeHtml(e.studentCode)}</div>
                    </td>
                    <td>
                        <div class="fw-semibold text-dark">${UiUtils.escapeHtml(e.courseName)}</div>
                        <div class="small text-muted">${UiUtils.escapeHtml(e.courseCode)} • Sem ${e.courseSemester}</div>
                    </td>
                    <td><span class="badge-soft badge-soft-navy">${UiUtils.escapeHtml(e.courseDepartment)}</span></td>
                    <td class="small text-muted">${UiUtils.formatDateTime(e.enrollmentDate)}</td>
                    <td>${renderStatusBadge(e.status)}</td>
                    <td class="text-end text-nowrap">
                        <button class="btn btn-soft btn-sm me-1" title="View Details" onclick="AppActions.viewEnrollment(${e.id})">
                            <i class="bi bi-eye"></i>
                        </button>
                        ${e.status === 'ENROLLED'
                            ? `<button class="btn btn-outline-danger btn-sm" title="Cancel Enrollment" onclick="AppActions.cancelEnrollment(${e.id})">
                                   <i class="bi bi-x-circle me-1"></i>Cancel
                               </button>`
                            : `<span class="text-muted small">Cancelled</span>`
                        }
                    </td>
                </tr>
            `).join('');
        }

        renderPagination('enrollmentsPagination', currentPage, totalPages, (page) => {
            state.pagination.enrollments = page;
            renderEnrollmentsTable();
        });
    }

    function viewEnrollmentDetail(id) {
        const e = state.enrollments.find(item => item.id === id);
        if (!e) return;
        document.getElementById('enrollmentDetailBody').innerHTML = `
            <div class="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom">
                <span class="fw-bold fs-5">Enrollment #${e.id}</span>
                ${renderStatusBadge(e.status)}
            </div>
            <dl class="row mb-0 small">
                <dt class="col-sm-5 text-muted">Student Name</dt>
                <dd class="col-sm-7 fw-semibold">${UiUtils.escapeHtml(e.studentName)} (${UiUtils.escapeHtml(e.studentCode)})</dd>

                <dt class="col-sm-5 text-muted">Student Email</dt>
                <dd class="col-sm-7">${UiUtils.escapeHtml(e.studentEmail)}</dd>

                <dt class="col-sm-5 text-muted">Student Department</dt>
                <dd class="col-sm-7">${UiUtils.escapeHtml(e.studentDepartment)} (Sem ${e.studentSemester})</dd>

                <dt class="col-sm-5 text-muted">Course</dt>
                <dd class="col-sm-7 fw-semibold">${UiUtils.escapeHtml(e.courseCode)} — ${UiUtils.escapeHtml(e.courseName)}</dd>

                <dt class="col-sm-5 text-muted">Faculty</dt>
                <dd class="col-sm-7">${UiUtils.escapeHtml(e.facultyName)}</dd>

                <dt class="col-sm-5 text-muted">Credits / Semester</dt>
                <dd class="col-sm-7">${e.credits} Credits • Semester ${e.courseSemester}</dd>

                <dt class="col-sm-5 text-muted">Course Seat Availability</dt>
                <dd class="col-sm-7">${e.courseAvailableSeats} / ${e.courseMaxSeats} seats open</dd>

                <dt class="col-sm-5 text-muted">Registration Timestamp</dt>
                <dd class="col-sm-7">${UiUtils.formatDateTime(e.enrollmentDate)}</dd>
            </dl>
        `;
        enrollmentDetailModal.show();
    }

    // =========================================================
    // 6. COURSE-WISE STUDENT LIST
    // =========================================================
    async function handleCourseRosterChange() {
        const courseId = document.getElementById('cwCourseSelect').value;
        const summaryCard = document.getElementById('cwSummaryCard');
        const tbody = document.getElementById('cwStudentsTableBody');
        const printBtn = document.getElementById('cwPrintBtn');
        const exportBtn = document.getElementById('cwExportCsvBtn');

        if (!courseId) {
            state.currentCourseRoster = null;
            summaryCard.classList.add('d-none');
            printBtn.disabled = true;
            exportBtn.disabled = true;
            tbody.innerHTML = `<tr><td colspan="6"><div class="empty-state"><i class="bi bi-journal-text"></i>Select a course above to generate its enrolled student list.</div></td></tr>`;
            return;
        }

        try {
            const roster = await ApiClient.get(`/api/courses/${courseId}/students`);
            state.currentCourseRoster = roster;
            summaryCard.classList.remove('d-none');
            printBtn.disabled = false;
            exportBtn.disabled = false;

            document.getElementById('cwCourseTitle').textContent = `${roster.courseCode} — ${roster.courseName}`;
            document.getElementById('cwCourseMeta').textContent = `Faculty: ${roster.facultyName} • Department: ${roster.department} • Semester ${roster.semester} • ${roster.credits} Credits`;
            document.getElementById('cwMaxSeats').textContent = roster.maxSeats;
            document.getElementById('cwEnrolledCount').textContent = roster.enrolledCount;
            document.getElementById('cwAvailableSeats').textContent = roster.availableSeats;
            document.getElementById('cwPercentage').textContent = `${roster.enrollmentPercentage}%`;
            document.getElementById('cwPercentageBadge').textContent = `${roster.enrollmentPercentage}% Filled`;

            const bar = document.getElementById('cwProgressBar');
            bar.style.width = `${Math.min(100, roster.enrollmentPercentage)}%`;
            bar.className = `progress-bar ${UiUtils.capacityColorClass(roster.availableSeats, roster.maxSeats)}`;

            const students = roster.students || [];
            if (!students.length) {
                tbody.innerHTML = `<tr><td colspan="6"><div class="empty-state"><i class="bi bi-person-x"></i>No students are currently enrolled in this course.</div></td></tr>`;
            } else {
                tbody.innerHTML = students.map(s => `
                    <tr>
                        <td><span class="badge-soft badge-soft-indigo fw-semibold">${UiUtils.escapeHtml(s.studentCode)}</span></td>
                        <td class="fw-semibold text-dark">${UiUtils.escapeHtml(s.name)}</td>
                        <td>${UiUtils.escapeHtml(s.email)}</td>
                        <td><span class="badge-soft badge-soft-navy">${UiUtils.escapeHtml(s.department)}</span></td>
                        <td>Semester ${s.semester}</td>
                        <td class="small text-muted">${UiUtils.formatDateTime(s.enrollmentDate)}</td>
                    </tr>
                `).join('');
            }
        } catch (err) {
            UiUtils.showToast(err.message, 'error');
        }
    }

    function exportCourseRosterCsv() {
        const roster = state.currentCourseRoster;
        if (!roster) return;
        const headers = ['Course Code', 'Course Name', 'Student ID', 'Student Name', 'Email', 'Department', 'Semester', 'Enrollment Date'];
        const rows = (roster.students || []).map(s => [
            roster.courseCode,
            roster.courseName,
            s.studentCode,
            s.name,
            s.email,
            s.department,
            `Semester ${s.semester}`,
            UiUtils.formatDateTime(s.enrollmentDate)
        ]);
        UiUtils.downloadCsv(`${roster.courseCode}_enrolled_students.csv`, headers, rows);
        UiUtils.showToast(`Exported ${rows.length} student record(s) to CSV.`, 'success');
    }

    // =========================================================
    // 7. REPORTS & ANALYTICS
    // =========================================================
    function renderReports() {
        const stats = state.dashboardStats;
        if (!stats) return;

        document.getElementById('repTotalRegistrations').textContent = stats.totalEnrollments ?? 0;
        document.getElementById('repDeptCount').textContent = Object.keys(stats.departmentStudentCounts || {}).length;
        document.getElementById('repCoursesAvailable').textContent = (stats.availableCourses || []).length;
        document.getElementById('repCoursesFull').textContent = (stats.fullCoursesList || []).length;

        const capStats = stats.courseCapacityStats || [];
        document.getElementById('repCourseTableBody').innerHTML = capStats.length
            ? capStats.map(c => `
                <tr>
                    <td><span class="fw-semibold">${UiUtils.escapeHtml(c.courseCode)}</span> — ${UiUtils.escapeHtml(c.courseName)}</td>
                    <td>${UiUtils.escapeHtml(c.department)}</td>
                    <td class="fw-bold">${c.enrolledCount}</td>
                    <td>${c.maxSeats}</td>
                    <td>${c.availableSeats}</td>
                    <td><span class="badge-soft ${c.availableSeats <= 0 ? 'badge-soft-danger' : 'badge-soft-indigo'}">${c.fillPercentage}%</span></td>
                </tr>
            `).join('')
            : `<tr><td colspan="6" class="text-center text-muted py-3">No courses found.</td></tr>`;

        const deptNames = Array.from(new Set([
            ...Object.keys(stats.departmentStudentCounts || {}),
            ...Object.keys(stats.departmentCourseCounts || {}),
            ...Object.keys(stats.departmentEnrollmentCounts || {})
        ])).sort();

        document.getElementById('repDeptTableBody').innerHTML = deptNames.length
            ? deptNames.map(d => `
                <tr>
                    <td class="fw-semibold">${UiUtils.escapeHtml(d)}</td>
                    <td>${stats.departmentStudentCounts[d] || 0}</td>
                    <td>${stats.departmentCourseCounts[d] || 0}</td>
                    <td><span class="badge-soft badge-soft-success">${stats.departmentEnrollmentCounts[d] || 0}</span></td>
                </tr>
            `).join('')
            : `<tr><td colspan="4" class="text-center text-muted py-3">No department records.</td></tr>`;

        renderSimpleCourseList('repTopCoursesList', stats.popularCourses || [], 'No enrollments yet.');
        renderSimpleCourseList('repAvailCoursesList', stats.availableCourses || [], 'All courses are currently full.');
        renderSimpleCourseList('repFullCoursesList', stats.fullCoursesList || [], 'No full courses right now.');

        const recentEl = document.getElementById('repRecentList');
        const recent = (state.recentEnrollments || []).slice(0, 4);
        recentEl.innerHTML = recent.length
            ? recent.map(r => `
                <div class="small py-1 border-bottom">
                    <span class="fw-semibold">${UiUtils.escapeHtml(r.studentName)}</span>
                    <span class="text-muted">→ ${UiUtils.escapeHtml(r.courseCode)}</span>
                    <span class="float-end">${renderStatusBadge(r.status)}</span>
                </div>
            `).join('')
            : '<div class="small text-muted">No recent registration activity.</div>';

        renderReportCharts(stats, deptNames, capStats);
    }

    function renderSimpleCourseList(elementId, list, emptyMsg) {
        const el = document.getElementById(elementId);
        if (!list.length) {
            el.innerHTML = `<div class="small text-muted">${emptyMsg}</div>`;
            return;
        }
        el.innerHTML = list.map(c => `
            <div class="d-flex justify-content-between align-items-center py-2 border-bottom small">
                <div>
                    <span class="fw-semibold text-dark">${UiUtils.escapeHtml(c.courseCode)}</span>
                    <div class="text-muted">${UiUtils.escapeHtml(c.courseName)}</div>
                </div>
                <span class="badge-soft ${c.availableSeats <= 0 ? 'badge-soft-danger' : 'badge-soft-indigo'}">
                    ${c.enrolledCount}/${c.maxSeats}
                </span>
            </div>
        `).join('');
    }

    function renderReportCharts(stats, deptNames, capStats) {
        if (typeof Chart === 'undefined') return;

        const ctxDept = document.getElementById('reportChartDept');
        if (ctxDept) {
            if (state.charts.reportDept) state.charts.reportDept.destroy();
            state.charts.reportDept = new Chart(ctxDept, {
                type: 'bar',
                data: {
                    labels: deptNames,
                    datasets: [
                        {
                            label: 'Students',
                            data: deptNames.map(d => stats.departmentStudentCounts[d] || 0),
                            backgroundColor: '#1e3a8a',
                            borderRadius: 6
                        },
                        {
                            label: 'Active Enrollments',
                            data: deptNames.map(d => stats.departmentEnrollmentCounts[d] || 0),
                            backgroundColor: '#4f46e5',
                            borderRadius: 6
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: { y: { beginAtZero: true, ticks: { precision: 0 } } }
                }
            });
        }

        const ctxCourses = document.getElementById('reportChartCourses');
        if (ctxCourses) {
            if (state.charts.reportCourses) state.charts.reportCourses.destroy();
            state.charts.reportCourses = new Chart(ctxCourses, {
                type: 'bar',
                data: {
                    labels: capStats.map(c => c.courseCode),
                    datasets: [{
                        label: 'Occupancy %',
                        data: capStats.map(c => c.fillPercentage),
                        backgroundColor: capStats.map(c => c.availableSeats <= 0 ? '#dc2626' : '#4f46e5'),
                        borderRadius: 6
                    }]
                },
                options: {
                    indexAxis: 'y',
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: { x: { beginAtZero: true, max: 100 } }
                }
            });
        }
    }

    function exportReportsCsv() {
        const stats = state.dashboardStats;
        if (!stats) return;
        const headers = ['Course Code', 'Course Name', 'Department', 'Faculty', 'Semester', 'Credits', 'Enrolled', 'Max Seats', 'Available Seats', 'Occupancy %'];
        const rows = (stats.courseCapacityStats || []).map(c => [
            c.courseCode,
            c.courseName,
            c.department,
            c.facultyName,
            c.semester,
            c.credits,
            c.enrolledCount,
            c.maxSeats,
            c.availableSeats,
            `${c.fillPercentage}%`
        ]);
        UiUtils.downloadCsv('course_enrollment_analytics_report.csv', headers, rows);
        UiUtils.showToast('Analytics report exported to CSV.', 'success');
    }

    // =========================================================
    // 8. SETTINGS
    // =========================================================
    function renderSettings() {
        const info = state.systemInfo;
        if (!info) return;
        document.getElementById('setInstitutionName').textContent = info.institutionName || '—';
        document.getElementById('setAcademicYear').textContent = info.academicYear || '—';
        document.getElementById('setAcademicTerm').textContent = info.academicTerm || '—';
        document.getElementById('setServerTime').textContent = UiUtils.formatDateTime(info.serverTime);
        document.getElementById('topbarTermPill').innerHTML = `<i class="bi bi-calendar3"></i><span>${UiUtils.escapeHtml(info.academicYear)} • ${UiUtils.escapeHtml(info.academicTerm)}</span>`;
    }

    // =========================================================
    // SHARED HELPERS & GLOBAL ACTIONS
    // =========================================================
    function renderStatusBadge(status) {
        if (status === 'ENROLLED') {
            return '<span class="badge-soft badge-soft-success"><i class="bi bi-check-circle-fill"></i> Enrolled</span>';
        }
        return '<span class="badge-soft badge-soft-slate"><i class="bi bi-x-circle"></i> Cancelled</span>';
    }

    function sortList(items, sortCfg) {
        const { key, dir } = sortCfg;
        const factor = dir === 'asc' ? 1 : -1;
        return [...items].sort((a, b) => {
            const va = a[key] ?? '';
            const vb = b[key] ?? '';
            if (typeof va === 'number' && typeof vb === 'number') {
                return (va - vb) * factor;
            }
            return String(va).localeCompare(String(vb)) * factor;
        });
    }

    function paginateList(items, currentPage, pageSize) {
        const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
        const safePage = Math.min(Math.max(1, currentPage), totalPages);
        const start = (safePage - 1) * pageSize;
        return {
            pageItems: items.slice(start, start + pageSize),
            totalPages,
            currentPage: safePage
        };
    }

    function renderPagination(containerId, currentPage, totalPages, onPageChange) {
        const container = document.getElementById(containerId);
        if (!container) return;
        if (totalPages <= 1) {
            container.innerHTML = `<span class="small text-muted">Page ${currentPage} of ${totalPages}</span>`;
            return;
        }
        let buttons = '';
        buttons += `<li class="page-item ${currentPage === 1 ? 'disabled' : ''}">
                        <button class="page-link" data-page="${currentPage - 1}">Prev</button>
                    </li>`;
        for (let p = 1; p <= totalPages; p++) {
            buttons += `<li class="page-item ${p === currentPage ? 'active' : ''}">
                            <button class="page-link" data-page="${p}">${p}</button>
                        </li>`;
        }
        buttons += `<li class="page-item ${currentPage === totalPages ? 'disabled' : ''}">
                        <button class="page-link" data-page="${currentPage + 1}">Next</button>
                    </li>`;

        container.innerHTML = `
            <span class="small text-muted">Page ${currentPage} of ${totalPages}</span>
            <nav><ul class="pagination pagination-sm mb-0">${buttons}</ul></nav>
        `;
        container.querySelectorAll('button.page-link[data-page]').forEach(btn => {
            btn.addEventListener('click', () => {
                const targetPage = Number(btn.dataset.page);
                if (targetPage >= 1 && targetPage <= totalPages && targetPage !== currentPage) {
                    onPageChange(targetPage);
                }
            });
        });
    }

    function openConfirm(title, message, btnText, callback) {
        document.getElementById('confirmModalTitle').textContent = title;
        document.getElementById('confirmModalMessage').textContent = message;
        document.getElementById('confirmModalBtn').textContent = btnText;
        state.confirmCallback = callback;
        confirmModal.show();
    }

    // Exposed action handlers for inline table buttons
    window.AppActions = {
        viewStudentProfile: (id) => viewStudentProfile(id),
        editStudent: (id) => {
            const student = state.students.find(s => s.id === id);
            if (student) openStudentModal(student);
        },
        deleteStudent: (id) => {
            const student = state.students.find(s => s.id === id);
            if (!student) return;
            openConfirm(
                'Delete Student Record',
                `Are you sure you want to delete ${student.name} (${student.studentCode})? Any active enrollments will also be removed and seats restored.`,
                'Delete Student',
                async () => {
                    try {
                        await ApiClient.del(`/api/students/${id}`);
                        UiUtils.showToast(`Deleted student ${student.name}.`, 'success');
                        await loadAllData();
                    } catch (err) {
                        UiUtils.showToast(err.message, 'error');
                    }
                }
            );
        },
        editCourse: (id) => {
            const course = state.courses.find(c => c.id === id);
            if (course) openCourseModal(course);
        },
        deleteCourse: (id) => {
            const course = state.courses.find(c => c.id === id);
            if (!course) return;
            openConfirm(
                'Delete Course',
                `Are you sure you want to delete ${course.courseCode} — ${course.courseName}? Courses with active enrollments cannot be deleted.`,
                'Delete Course',
                async () => {
                    try {
                        await ApiClient.del(`/api/courses/${id}`);
                        UiUtils.showToast(`Deleted course ${course.courseCode}.`, 'success');
                        await loadAllData();
                    } catch (err) {
                        UiUtils.showToast(err.message, 'error', 'Cannot Delete Course');
                    }
                }
            );
        },
        openCourseRoster: async (courseId) => {
            document.getElementById('cwCourseSelect').value = String(courseId);
            switchView('course-students');
            await handleCourseRosterChange();
        },
        selectRegCourse: (courseId) => {
            document.getElementById('regCourseSelect').value = String(courseId);
            updateRegistrationPreview();
        },
        viewEnrollment: (id) => viewEnrollmentDetail(id),
        cancelEnrollment: (id) => {
            const e = state.enrollments.find(item => item.id === id);
            if (!e) return;
            openConfirm(
                'Cancel Enrollment',
                `Cancel registration #${e.id} for ${e.studentName} in ${e.courseCode} (${e.courseName})? One seat will be returned to available capacity.`,
                'Cancel Enrollment',
                async () => {
                    try {
                        await ApiClient.del(`/api/enrollments/${id}`);
                        UiUtils.showToast(`Enrollment #${id} cancelled and seat restored.`, 'success');
                        await loadAllData();
                    } catch (err) {
                        UiUtils.showToast(err.message, 'error');
                    }
                }
            );
        }
    };
});
