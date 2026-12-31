
// MULTIPLE ADMIN ACCOUNTS
const adminAccounts = [
    { email: "admin@gmail.com", password: "admin123" },
    { email: "rex@gmail.com", password: "rex123" },
    { email: "college@gmail.com", password: "college123" }
];

// GET HTML ELEMENTS
const loginSection = document.getElementById("loginSection");
const dashboardSection = document.getElementById("dashboardSection");
const loginForm = document.getElementById("loginForm");
const loginError = document.getElementById("loginError");

const studentForm = document.getElementById("studentForm");
const studentList = document.getElementById("studentList");

let students = JSON.parse(localStorage.getItem("students")) || [];
let college = JSON.parse(localStorage.getItem("college")) || {};
let editId = null;

// LOGIN
loginForm.addEventListener("submit", function(e) {
    e.preventDefault();

    const email = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    const validAdmin = adminAccounts.find(admin =>
        admin.email.toLowerCase() === email.toLowerCase() &&
        admin.password === password
    );

    if (validAdmin) {
        loginSection.hidden = true;
        dashboardSection.hidden = false;
        loginError.textContent = "";

        loadCollege();
        displayStudents();
    } else {
        loginError.textContent = "Invalid email or password!";
    }
});

// LOGOUT
document.getElementById("logoutBtn").addEventListener("click", function() {
    dashboardSection.hidden = true;
    loginSection.hidden = false;
    loginForm.reset();
});

// COLLEGE INFORMATION
function loadCollege() {
    document.getElementById("collegeName").value = college.name || "";
    document.getElementById("principalName").value = college.principal || "";
    document.getElementById("hodNames").value = college.hods || "";
    document.getElementById("facultyNames").value = college.faculty || "";

    document.getElementById("collegeHeading").textContent =
        college.name || "College Management System";
}

document.getElementById("saveCollegeBtn").addEventListener("click", function() {
    college = {
        name: document.getElementById("collegeName").value.trim(),
        principal: document.getElementById("principalName").value.trim(),
        hods: document.getElementById("hodNames").value.trim(),
        faculty: document.getElementById("facultyNames").value.trim()
    };

    localStorage.setItem("college", JSON.stringify(college));
    loadCollege();

    alert("College information saved successfully!");
});

// SAVE STUDENTS
function saveStudents() {
    localStorage.setItem("students", JSON.stringify(students));
}

// ADD OR UPDATE STUDENT
studentForm.addEventListener("submit", function(e) {
    e.preventDefault();

    const student = {
        id: editId || Date.now(),
        name: document.getElementById("studentName").value.trim(),
        roll: document.getElementById("roll").value.trim(),
        email: document.getElementById("studentEmail").value.trim(),
        mobile: document.getElementById("mobile").value.trim(),
        course: document.getElementById("course").value,
        year: document.getElementById("studyYear").value,
        department: document.getElementById("department").value.trim(),
        division: document.getElementById("division").value.trim(),
        admissionYear: document.getElementById("admissionYear").value,
        address: document.getElementById("address").value.trim()
    };

    // CHECK DUPLICATE ROLL NUMBER
    const duplicate = students.some(s =>
        s.roll.toLowerCase() === student.roll.toLowerCase() &&
        s.id !== editId
    );

    if (duplicate) {
        alert("This roll number already exists!");
        return;
    }

    if (editId) {
        students = students.map(s => s.id === editId ? student : s);
        editId = null;
        document.getElementById("formHeading").textContent = "Add New Student";
        document.getElementById("submitBtn").textContent = "Add Student";
        document.getElementById("cancelBtn").hidden = true;
    } else {
        students.push(student);
    }

    saveStudents();
    studentForm.reset();
    displayStudents();
});

// DISPLAY STUDENTS
function displayStudents() {
    const search = document.getElementById("search").value.toLowerCase();
    const courseFilter = document.getElementById("courseFilter").value;
    const yearFilter = document.getElementById("yearFilter").value;

    const filtered = students.filter(s => {
        const matchesSearch = [
            s.name, s.roll, s.email, s.mobile,
            s.course, s.department
        ].some(value => (value || "").toLowerCase().includes(search));

        return matchesSearch &&
            (!courseFilter || s.course === courseFilter) &&
            (!yearFilter || s.year === yearFilter);
    });

    studentList.innerHTML = "";

    filtered.forEach(s => {
        const row = document.createElement("tr");

        const values = [
            s.roll, s.name, s.mobile, s.email,
            s.course, s.year, s.department
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value || "-";
            row.appendChild(cell);
        });

        const actionCell = document.createElement("td");

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "edit";
        editButton.addEventListener("click", () => editStudent(s.id));

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete";
        deleteButton.addEventListener("click", () => deleteStudent(s.id));

        actionCell.append(editButton, deleteButton);
        row.appendChild(actionCell);

        studentList.appendChild(row);
    });

    document.getElementById("studentCount").textContent = students.length;

    document.getElementById("emptyMessage").hidden = filtered.length !== 0;

    updateCourseFilter();
}

// AUTOMATIC COURSE FILTER
function updateCourseFilter() {
    const filter = document.getElementById("courseFilter");
    const selected = filter.value;

    const courses = [...new Set(students.map(s => s.course))];

    filter.innerHTML = '<option value="">All Courses</option>';

    courses.forEach(course => {
        const option = document.createElement("option");
        option.value = course;
        option.textContent = course;
        filter.appendChild(option);
    });

    filter.value = courses.includes(selected) ? selected : "";
}

// EDIT STUDENT
function editStudent(id) {
    const s = students.find(student => student.id === id);

    if (!s) return;

    editId = id;

    document.getElementById("studentName").value = s.name;
    document.getElementById("roll").value = s.roll;
    document.getElementById("studentEmail").value = s.email;
    document.getElementById("mobile").value = s.mobile;
    document.getElementById("course").value = s.course;
    document.getElementById("studyYear").value = s.year;
    document.getElementById("department").value = s.department;
    document.getElementById("division").value = s.division;
    document.getElementById("admissionYear").value = s.admissionYear;
    document.getElementById("address").value = s.address;

    document.getElementById("formHeading").textContent = "Edit Student";
    document.getElementById("submitBtn").textContent = "Update Student";
    document.getElementById("cancelBtn").hidden = false;

    document.getElementById("studentForm").scrollIntoView({
        behavior: "smooth"
    });
}

// DELETE STUDENT
function deleteStudent(id) {
    if (confirm("Are you sure you want to delete this student?")) {
        students = students.filter(s => s.id !== id);
        saveStudents();
        displayStudents();
    }
}

// CANCEL EDIT
document.getElementById("cancelBtn").addEventListener("click", function() {
    editId = null;
    studentForm.reset();

    document.getElementById("formHeading").textContent = "Add New Student";
    document.getElementById("submitBtn").textContent = "Add Student";
    this.hidden = true;
});

// SEARCH AND FILTER EVENTS
document.getElementById("search").addEventListener("input", displayStudents);
document.getElementById("courseFilter").addEventListener("change", displayStudents);
document.getElementById("yearFilter").addEventListener("change", displayStudents);
