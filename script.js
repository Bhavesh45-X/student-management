/**
 * =====================================================
 * STUDENT INFORMATION MANAGEMENT SYSTEM
 * =====================================================
 * 
 * This application manages student records with the following features:
 * - Add, Edit, and Delete student records
 * - Store data in JSON format using localStorage
 * - Search students by name or ID
 * - Sort students by name, roll number, or age
 * - Filter students by class/course
 * - Input validation
 * - Auto-generated unique IDs
 * - Export/Import data functionality
 * 
 * Data Structure:
 * Students are stored in localStorage as a JSON array:
 * {
 *   "students": [
 *     {
 *       "id": 1,
 *       "name": "John Doe",
 *       "rollNumber": "101",
 *       "className": "10th Grade",
 *       "age": 16,
 *       "contactNumber": "9876543210"
 *     },
 *     ...
 *   ]
 * }
 */

// ========================================
// LOCAL STORAGE CONSTANTS
// ========================================
const STORAGE_KEY = 'studentManagementData';

// ========================================
// DOM ELEMENTS REFERENCES
// ========================================
const studentForm = document.getElementById('studentForm');
const nameInput = document.getElementById('name');
const rollNumberInput = document.getElementById('rollNumber');
const classNameSelect = document.getElementById('className');
const ageInput = document.getElementById('age');
const contactNumberInput = document.getElementById('contactNumber');
const editIdInput = document.getElementById('editId');
const submitBtn = document.getElementById('submitBtn');
const resetBtn = document.getElementById('resetBtn');
const cancelBtn = document.getElementById('cancelBtn');
const tableBody = document.getElementById('tableBody');
const studentsTable = document.getElementById('studentsTable');
const searchInput = document.getElementById('searchInput');
const filterClassSelect = document.getElementById('filterClass');
const sortBySelect = document.getElementById('sortBy');
const messageContainer = document.getElementById('messageContainer');
const totalCountSpan = document.getElementById('totalCount');
const displayCountSpan = document.getElementById('displayCount');
const clearFiltersBtn = document.getElementById('clearFiltersBtn');
const exportBtn = document.getElementById('exportBtn');
const exportExcelBtn = document.getElementById('exportExcelBtn');
const importBtn = document.getElementById('importBtn');
const importFile = document.getElementById('importFile');
const clearAllBtn = document.getElementById('clearAllBtn');
const confirmModal = document.getElementById('confirmModal');
const confirmYes = document.getElementById('confirmYes');
const confirmNo = document.getElementById('confirmNo');

// Variable to store which student to delete
let studentToDelete = null;

// ========================================
// INITIALIZATION
// ========================================
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

/**
 * Initialize the application
 * - Load data from localStorage
 * - Render table
 * - Attach event listeners
 */
function initializeApp() {
    renderTable();
    attachEventListeners();
    showMessage('Application loaded successfully!', 'info');
}

// ========================================
// EVENT LISTENERS
// ========================================
/**
 * Attach all event listeners to form and UI elements
 */
function attachEventListeners() {
    // Form submission
    studentForm.addEventListener('submit', handleFormSubmit);

    // Reset button
    resetBtn.addEventListener('click', resetForm);

    // Cancel edit button
    cancelBtn.addEventListener('click', cancelEdit);

    // Search functionality
    searchInput.addEventListener('input', renderTable);

    // Filter and sort
    filterClassSelect.addEventListener('change', renderTable);
    sortBySelect.addEventListener('change', renderTable);

    // Clear filters
    clearFiltersBtn.addEventListener('click', clearFilters);

    // Export/Import buttons
    exportBtn.addEventListener('click', exportData);
    exportExcelBtn.addEventListener('click', exportToExcel);
    importBtn.addEventListener('click', () => importFile.click());
    importFile.addEventListener('change', handleImport);

    // Clear all data
    clearAllBtn.addEventListener('click', clearAllData);

    // Modal action buttons
    confirmYes.addEventListener('click', confirmDelete);
    confirmNo.addEventListener('click', closeModal);

    // Improve select dropdown behavior
    classNameSelect.addEventListener('change', function() {
        if (this.value === '') {
            this.style.color = '#999';
            this.style.fontWeight = '400';
        } else {
            this.style.color = '#2c3e50';
            this.style.fontWeight = '600';
        }
    });

    filterClassSelect.addEventListener('change', function() {
        if (this.value === '') {
            this.style.color = '#999';
            this.style.fontWeight = '400';
        } else {
            this.style.color = '#2c3e50';
            this.style.fontWeight = '600';
        }
    });
}

// ========================================
// FORM HANDLING
// ========================================
/**
 * Handle form submission (Add or Edit student)
 * @param {Event} e - Form submission event
 */
function handleFormSubmit(e) {
    e.preventDefault();

    // Validate form inputs
    if (!validateForm()) {
        showMessage('Please fill in all fields correctly!', 'error');
        return;
    }

    const formData = {
        name: nameInput.value.trim(),
        rollNumber: rollNumberInput.value.trim(),
        className: classNameSelect.value,
        age: parseInt(ageInput.value),
        contactNumber: contactNumberInput.value.trim()
    };

    const editId = editIdInput.value;

    if (editId) {
        // Edit existing student
        updateStudent(parseInt(editId), formData);
        showMessage('Student record updated successfully! ✏️', 'success');
    } else {
        // Add new student
        addStudent(formData);
        showMessage('Student added successfully! ✅', 'success');
    }

    resetForm();
    renderTable();
}

/**
 * Validate form inputs
 * @returns {boolean} - True if all inputs are valid
 */
function validateForm() {
    let isValid = true;

    // Clear previous error states
    document.querySelectorAll('.form-group input, .form-group select').forEach(el => {
        el.classList.remove('error');
    });

    // Validate name
    if (!nameInput.value.trim() || nameInput.value.trim().length < 2) {
        nameInput.classList.add('error');
        isValid = false;
    }

    // Validate roll number
    if (!rollNumberInput.value.trim()) {
        rollNumberInput.classList.add('error');
        isValid = false;
    }

    // Validate class
    if (!classNameSelect.value) {
        classNameSelect.classList.add('error');
        isValid = false;
    }

    // Validate age
    const age = parseInt(ageInput.value);
    if (isNaN(age) || age < 5 || age > 60) {
        ageInput.classList.add('error');
        isValid = false;
    }

    // Validate contact number (should be 10 digits)
    const contactRegex = /^[0-9]{10}$/;
    if (!contactRegex.test(contactNumberInput.value.trim())) {
        contactNumberInput.classList.add('error');
        isValid = false;
    }

    return isValid;
}

/**
 * Reset form to empty state
 */
function resetForm() {
    studentForm.reset();
    editIdInput.value = '';
    submitBtn.textContent = 'Add Student';
    cancelBtn.style.display = 'none';
    document.querySelectorAll('.form-group input, .form-group select').forEach(el => {
        el.classList.remove('error');
    });
}

/**
 * Cancel edit mode and reset form
 */
function cancelEdit() {
    resetForm();
    showMessage('Edit cancelled', 'info');
}

// ========================================
// STUDENT DATA MANAGEMENT
// ========================================
/**
 * Get all students from localStorage
 * @returns {Array} - Array of student objects
 */
function getAllStudents() {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) {
        return [];
    }
    try {
        const parsed = JSON.parse(data);
        return parsed.students || [];
    } catch (error) {
        console.error('Error parsing localStorage data:', error);
        return [];
    }
}

/**
 * Save students to localStorage
 * @param {Array} students - Array of student objects to save
 */
function saveStudents(students) {
    try {
        const data = {
            students: students,
            lastUpdated: new Date().toISOString()
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
        console.error('Error saving to localStorage:', error);
        showMessage('Error saving data!', 'error');
    }
}

/**
 * Generate a unique student ID
 * @returns {number} - New unique ID
 */
function generateId() {
    const students = getAllStudents();
    if (students.length === 0) return 1;
    const maxId = Math.max(...students.map(s => s.id));
    return maxId + 1;
}

/**
 * Add a new student
 * @param {Object} studentData - Student data object
 */
function addStudent(studentData) {
    const students = getAllStudents();
    const newStudent = {
        id: generateId(),
        ...studentData,
        createdAt: new Date().toISOString()
    };
    students.push(newStudent);
    saveStudents(students);
}

/**
 * Update an existing student
 * @param {number} id - Student ID to update
 * @param {Object} updatedData - Updated student data
 */
function updateStudent(id, updatedData) {
    let students = getAllStudents();
    students = students.map(student => {
        if (student.id === id) {
            return {
                ...student,
                ...updatedData,
                updatedAt: new Date().toISOString()
            };
        }
        return student;
    });
    saveStudents(students);
}

/**
 * Delete a student by ID
 * @param {number} id - Student ID to delete
 */
function deleteStudent(id) {
    let students = getAllStudents();
    students = students.filter(student => student.id !== id);
    saveStudents(students);
    showMessage('Student record deleted successfully! 🗑️', 'success');
    renderTable();
}

/**
 * Load student data for editing
 * @param {number} id - Student ID to load for editing
 */
function editStudent(id) {
    const students = getAllStudents();
    const student = students.find(s => s.id === id);

    if (student) {
        nameInput.value = student.name;
        rollNumberInput.value = student.rollNumber;
        classNameSelect.value = student.className;
        ageInput.value = student.age;
        contactNumberInput.value = student.contactNumber;
        editIdInput.value = student.id;

        submitBtn.textContent = 'Update Student';
        cancelBtn.style.display = 'block';

        // Scroll to form
        studentForm.scrollIntoView({ behavior: 'smooth' });
        showMessage('Editing student record... Update and click submit', 'info');
    }
}

/**
 * Request confirmation before deleting a student
 * @param {number} id - Student ID to delete
 */
function requestDeleteConfirmation(id) {
    const students = getAllStudents();
    const student = students.find(s => s.id === id);

    if (student) {
        studentToDelete = id;
        document.getElementById('confirmMessage').textContent = 
            `Are you sure you want to delete "${student.name}" (ID: ${student.rollNumber})?`;
        confirmModal.style.display = 'flex';
    }
}

/**
 * Confirm deletion from modal
 */
function confirmDelete() {
    if (studentToDelete !== null) {
        deleteStudent(studentToDelete);
        studentToDelete = null;
        closeModal();
    }
}

/**
 * Close confirmation modal
 */
function closeModal() {
    confirmModal.style.display = 'none';
    studentToDelete = null;
}

// ========================================
// FILTERING, SORTING, AND SEARCHING
// ========================================
/**
 * Get filtered and sorted students based on current filter/search/sort values
 * @returns {Array} - Filtered and sorted student array
 */
function getFilteredStudents() {
    let students = getAllStudents();

    // Apply search filter
    const searchTerm = searchInput.value.toLowerCase();
    if (searchTerm) {
        students = students.filter(student =>
            student.name.toLowerCase().includes(searchTerm) ||
            student.rollNumber.toLowerCase().includes(searchTerm)
        );
    }

    // Apply class filter
    const selectedClass = filterClassSelect.value;
    if (selectedClass) {
        students = students.filter(student => student.className === selectedClass);
    }

    // Apply sorting
    const sortBy = sortBySelect.value;
    students.sort((a, b) => {
        switch (sortBy) {
            case 'name':
                return a.name.localeCompare(b.name);
            case 'nameDesc':
                return b.name.localeCompare(a.name);
            case 'rollNumber':
                return a.rollNumber.localeCompare(b.rollNumber);
            case 'age':
                return a.age - b.age;
            default:
                return 0;
        }
    });

    return students;
}

/**
 * Clear all filters and search
 */
function clearFilters() {
    searchInput.value = '';
    filterClassSelect.value = '';
    sortBySelect.value = 'name';
    renderTable();
    showMessage('Filters cleared', 'info');
}

// ========================================
// TABLE RENDERING
// ========================================
/**
 * Render the students table with filtered, sorted data
 */
function renderTable() {
    const filteredStudents = getFilteredStudents();
    const totalStudents = getAllStudents().length;

    // Update statistics
    totalCountSpan.textContent = totalStudents;
    displayCountSpan.textContent = filteredStudents.length;

    // Clear table body
    tableBody.innerHTML = '';

    // Check if no students exist
    if (filteredStudents.length === 0) {
        const row = document.createElement('tr');
        row.className = 'empty-state';
        row.innerHTML = '<td colspan="7">No students found. Add a new student to get started! 👨‍🎓</td>';
        tableBody.appendChild(row);
        return;
    }

    // Populate table with student data
    filteredStudents.forEach(student => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><strong>${student.id}</strong></td>
            <td>${escapeHtml(student.name)}</td>
            <td>${escapeHtml(student.rollNumber)}</td>
            <td>${escapeHtml(student.className)}</td>
            <td>${student.age} years</td>
            <td>${escapeHtml(student.contactNumber)}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn-edit" onclick="editStudent(${student.id})">✏️ Edit</button>
                    <button class="btn-delete" onclick="requestDeleteConfirmation(${student.id})">🗑️ Delete</button>
                </div>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

/**
 * Escape HTML special characters to prevent XSS
 * @param {string} text - Text to escape
 * @returns {string} - Escaped text
 */
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

// ========================================
// MESSAGE NOTIFICATIONS
// ========================================
/**
 * Show a notification message
 * @param {string} message - Message text
 * @param {string} type - Message type: 'success', 'error', or 'info'
 */
function showMessage(message, type = 'info') {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    messageDiv.innerHTML = `
        <span>${message}</span>
        <span class="message-close" onclick="this.parentElement.remove()">×</span>
    `;
    messageContainer.appendChild(messageDiv);

    // Auto-remove message after 5 seconds
    setTimeout(() => {
        if (messageDiv.parentElement) {
            messageDiv.remove();
        }
    }, 5000);
}

// ========================================
// EXPORT AND IMPORT DATA
// ========================================
/**
 * Export all student data as JSON file
 */
function exportData() {
    const students = getAllStudents();
    
    if (students.length === 0) {
        showMessage('No data to export!', 'warning');
        return;
    }

    const dataToExport = {
        students: students,
        exportedAt: new Date().toISOString(),
        totalRecords: students.length
    };

    const jsonString = JSON.stringify(dataToExport, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    
    link.href = url;
    link.download = `student_data_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showMessage(`Exported ${students.length} student records successfully! 📥`, 'success');
}

/**
 * Export all student data as Excel file
 * Uses SheetJS library for Excel generation
 */
function exportToExcel() {
    const students = getAllStudents();
    
    if (students.length === 0) {
        showMessage('No data to export!', 'error');
        return;
    }

    try {
        // Check if SheetJS library is loaded
        if (typeof XLSX === 'undefined') {
            showMessage('Excel library not loaded. Please refresh the page.', 'error');
            return;
        }

        // Prepare data for Excel with proper formatting
        const excelData = students.map(student => ({
            'ID': student.id,
            'Name': student.name,
            'Roll Number': student.rollNumber,
            'Class/Course': student.className,
            'Age': student.age,
            'Contact Number': student.contactNumber,
            'Created At': formatDate(student.createdAt || new Date().toISOString()),
            'Updated At': formatDate(student.updatedAt || new Date().toISOString())
        }));

        // Create workbook and worksheet
        const worksheet = XLSX.utils.json_to_sheet(excelData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Students');

        // Style the header row (optional - colors and bold)
        const range = XLSX.utils.decode_range(worksheet['!ref']);
        for (let C = range.s.c; C <= range.e.c; ++C) {
            const address = XLSX.utils.encode_col(C) + '1';
            if (!worksheet[address]) continue;
            worksheet[address].s = {
                font: { bold: true, color: { rgb: 'FFFFFF' } },
                fill: { fgColor: { rgb: '3498DB' } },
                alignment: { horizontal: 'center', vertical: 'center' }
            };
        }

        // Set column widths
        worksheet['!cols'] = [
            { wch: 5 },   // ID
            { wch: 20 },  // Name
            { wch: 15 },  // Roll Number
            { wch: 15 },  // Class/Course
            { wch: 8 },   // Age
            { wch: 15 },  // Contact Number
            { wch: 20 },  // Created At
            { wch: 20 }   // Updated At
        ];

        // Generate filename with date
        const filename = `student_data_${new Date().toISOString().split('T')[0]}.xlsx`;

        // Write the file
        XLSX.writeFile(workbook, filename);

        showMessage(`Exported ${students.length} student records to Excel successfully! 📊`, 'success');
    } catch (error) {
        showMessage(`Error exporting to Excel: ${error.message}`, 'error');
        console.error('Excel export error:', error);
    }
}

/**
 * Handle file import for student data
 * @param {Event} event - File input change event
 */
function handleImport(event) {
    const file = event.target.files[0];
    
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const importedData = JSON.parse(e.target.result);
            
            if (!importedData.students || !Array.isArray(importedData.students)) {
                throw new Error('Invalid file format. Expected array of students.');
            }

            // Validate imported data structure
            const isValidStructure = importedData.students.every(student =>
                student.id !== undefined &&
                student.name &&
                student.rollNumber &&
                student.className &&
                student.age &&
                student.contactNumber
            );

            if (!isValidStructure) {
                throw new Error('Invalid student data structure in file.');
            }

            // Save imported data
            saveStudents(importedData.students);
            renderTable();
            showMessage(`Imported ${importedData.students.length} student records successfully! 📤`, 'success');
        } catch (error) {
            showMessage(`Error importing file: ${error.message}`, 'error');
            console.error('Import error:', error);
        }
    };

    reader.readAsText(file);
    
    // Reset file input
    importFile.value = '';
}

/**
 * Clear all student data with confirmation
 */
function clearAllData() {
    if (getAllStudents().length === 0) {
        showMessage('No data to clear!', 'info');
        return;
    }

    const confirmed = confirm(
        'Are you sure you want to delete ALL student records? This action cannot be undone!'
    );

    if (confirmed) {
        saveStudents([]);
        renderTable();
        resetForm();
        showMessage('All student data has been cleared! 🗑️', 'success');
    }
}

// ========================================
// UTILITY FUNCTIONS
// ========================================
/**
 * Format date to readable format
 * @param {string} dateString - ISO date string
 * @returns {string} - Formatted date
 */
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// ========================================
// JSON DATA STRUCTURE EXPLANATION
// ========================================
/**
 * 
 * JSON DATA STRUCTURE:
 * ======================
 * 
 * The application stores student data in localStorage with the following JSON structure:
 * 
 * {
 *   "students": [
 *     {
 *       "id": 1,                           // Auto-generated unique identifier
 *       "name": "John Doe",                // Student's full name
 *       "rollNumber": "101",               // Roll number or ID
 *       "className": "10th Grade",         // Class or course name
 *       "age": 16,                         // Student's age
 *       "contactNumber": "9876543210",     // 10-digit contact number
 *       "createdAt": "2024-01-15T10:30:00.000Z",  // Timestamp of creation
 *       "updatedAt": "2024-01-15T11:45:00.000Z"   // Timestamp of last update
 *     },
 *     {
 *       "id": 2,
 *       "name": "Jane Smith",
 *       "rollNumber": "102",
 *       "className": "11th Grade",
 *       "age": 17,
 *       "contactNumber": "9876543211",
 *       "createdAt": "2024-01-15T10:35:00.000Z",
 *       "updatedAt": "2024-01-15T10:35:00.000Z"
 *     }
 *   ],
 *   "lastUpdated": "2024-01-15T11:45:00.000Z"
 * }
 * 
 * STORAGE LOCATION:
 * =================
 * - Storage Key: "studentManagementData"
 * - Storage Method: Browser's localStorage API
 * - Persistence: Data persists across browser sessions
 * - Accessibility: Open browser DevTools → Application → Local Storage → [site URL]
 * 
 * LOCAL STORAGE LIMITS:
 * =====================
 * - Typical size limit: 5-10 MB per domain
 * - Current implementation can store ~1000+ student records
 * 
 * ACCESSING DATA IN CONSOLE:
 * ==========================
 * // View all data:
 * localStorage.getItem('studentManagementData')
 * 
 * // Parse and view nicely:
 * JSON.parse(localStorage.getItem('studentManagementData'))
 * 
 * // Clear all data:
 * localStorage.removeItem('studentManagementData')
 */
