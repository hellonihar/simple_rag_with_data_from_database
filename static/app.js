const API_URL = '/api/employees';
let employees = [];
let editingId = null;

// DOM Elements
const form = document.getElementById('employee-form');
const empIdInput = document.getElementById('emp-id');
const empNameInput = document.getElementById('emp-name');
const empSalaryInput = document.getElementById('emp-salary');
const empDepartmentInput = document.getElementById('emp-department');
const submitBtn = document.getElementById('submit-btn');
const cancelEditBtn = document.getElementById('cancel-edit-btn');
const formTitle = document.getElementById('form-title');
const employeeList = document.getElementById('employee-list');
const searchInput = document.getElementById('search-input');
const toast = document.getElementById('toast');
const toastMsg = document.getElementById('toast-msg');
const toastIcon = document.getElementById('toast-icon');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    fetchEmployees();
});

// Fetch all employees
async function fetchEmployees() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error('Failed to fetch data');
        
        employees = await response.json();
        renderEmployees(employees);
    } catch (error) {
        showToast('Error loading employees', 'error');
        employeeList.innerHTML = `
            <div class="empty-state">
                <i class="ri-error-warning-line" style="color: var(--danger)"></i>
                <p>Failed to load data. Ensure backend is running.</p>
            </div>
        `;
    }
}

// Render employees grid
function renderEmployees(data) {
    employeeList.innerHTML = '';

    if (data.length === 0) {
        employeeList.innerHTML = `
            <div class="empty-state">
                <i class="ri-folder-user-line"></i>
                <p>No employees found. Add one to get started.</p>
            </div>
        `;
        return;
    }

    data.forEach(emp => {
        const card = document.createElement('div');
        card.className = 'employee-card';
        
        // Generate initials for avatar
        const initials = emp.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
        
        // Format salary
        const formattedSalary = new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            maximumFractionDigits: 0
        }).format(emp.salary);

        card.innerHTML = `
            <div class="card-header">
                <div class="employee-avatar">${initials}</div>
                <div class="card-actions">
                    <button class="icon-btn" onclick="editEmployee(${emp.id})" title="Edit">
                        <i class="ri-edit-line"></i>
                    </button>
                    <button class="icon-btn danger" onclick="deleteEmployee(${emp.id})" title="Delete">
                        <i class="ri-delete-bin-line"></i>
                    </button>
                </div>
            </div>
            <div class="employee-name">${emp.name}</div>
            <div class="employee-dept">${emp.department}</div>
            <div class="employee-salary">
                ${formattedSalary}
            </div>
        `;
        
        employeeList.appendChild(card);
    });
}

// Handle Form Submit (Add / Update)
form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const employeeData = {
        name: empNameInput.value.trim(),
        salary: parseFloat(empSalaryInput.value),
        department: empDepartmentInput.value
    };

    try {
        if (editingId) {
            // Update
            const response = await fetch(`${API_URL}/${editingId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(employeeData)
            });
            
            if (!response.ok) throw new Error('Failed to update');
            showToast('Employee updated successfully', 'success');
        } else {
            // Create
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(employeeData)
            });
            
            if (!response.ok) throw new Error('Failed to create');
            showToast('Employee added successfully', 'success');
        }

        resetForm();
        fetchEmployees();
    } catch (error) {
        showToast(error.message, 'error');
    }
});

// Edit Employee (Populate form)
function editEmployee(id) {
    const emp = employees.find(e => e.id === id);
    if (!emp) return;

    editingId = id;
    empNameInput.value = emp.name;
    empSalaryInput.value = emp.salary;
    empDepartmentInput.value = emp.department;

    formTitle.textContent = 'Edit Employee';
    submitBtn.innerHTML = '<span>Update Employee</span><i class="ri-check-line"></i>';
    cancelEditBtn.classList.remove('hidden');
    
    // Scroll to form on mobile
    if (window.innerWidth < 900) {
        document.querySelector('.form-panel').scrollIntoView({ behavior: 'smooth' });
    }
}

// Cancel Edit
cancelEditBtn.addEventListener('click', (e) => {
    e.preventDefault();
    resetForm();
});

// Reset Form state
function resetForm() {
    form.reset();
    editingId = null;
    formTitle.textContent = 'Add Employee';
    submitBtn.innerHTML = '<span>Save Employee</span><i class="ri-arrow-right-line"></i>';
    cancelEditBtn.classList.add('hidden');
}

// Delete Employee
async function deleteEmployee(id) {
    if (!confirm('Are you sure you want to delete this employee?')) return;

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });
        
        if (!response.ok) throw new Error('Failed to delete');
        
        showToast('Employee deleted successfully', 'success');
        fetchEmployees();
    } catch (error) {
        showToast(error.message, 'error');
    }
}

// Search Functionality
searchInput.addEventListener('input', (e) => {
    const term = e.target.value.toLowerCase();
    const filtered = employees.filter(emp => 
        emp.name.toLowerCase().includes(term) || 
        emp.department.toLowerCase().includes(term)
    );
    renderEmployees(filtered);
});

// Toast Notification
let toastTimeout;
function showToast(message, type = 'success') {
    toastMsg.textContent = message;
    
    toast.className = 'toast show ' + type;
    
    if (type === 'success') {
        toastIcon.className = 'ri-checkbox-circle-line';
    } else {
        toastIcon.className = 'ri-error-warning-line';
    }

    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Chat Widget Logic
const chatFab = document.getElementById('chat-fab');
const chatWidget = document.getElementById('chat-widget');
const closeChatBtn = document.getElementById('close-chat-btn');
const chatInput = document.getElementById('chat-input');
const sendChatBtn = document.getElementById('send-chat-btn');
const chatMessages = document.getElementById('chat-messages');

chatFab.addEventListener('click', () => {
    chatWidget.classList.add('active');
    chatInput.focus();
});

closeChatBtn.addEventListener('click', () => {
    chatWidget.classList.remove('active');
});

async function sendChatMessage() {
    const text = chatInput.value.trim();
    if (!text) return;

    // Append user message
    const userMsg = document.createElement('div');
    userMsg.className = 'message user-message';
    userMsg.textContent = text;
    chatMessages.appendChild(userMsg);
    chatInput.value = '';
    scrollToBottom();

    // Show loading indicator
    const loadingMsg = document.createElement('div');
    loadingMsg.className = 'message bot-message';
    loadingMsg.innerHTML = '<i class="ri-loader-4-line ri-spin"></i> Thinking...';
    chatMessages.appendChild(loadingMsg);
    scrollToBottom();

    try {
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: text })
        });
        
        const data = await response.json();
        
        // Remove loading
        chatMessages.removeChild(loadingMsg);

        // Append bot message
        const botMsg = document.createElement('div');
        botMsg.className = 'message bot-message';
        botMsg.textContent = data.reply;
        chatMessages.appendChild(botMsg);
        scrollToBottom();

    } catch (error) {
        chatMessages.removeChild(loadingMsg);
        const errorMsg = document.createElement('div');
        errorMsg.className = 'message bot-message';
        errorMsg.style.color = 'var(--danger)';
        errorMsg.textContent = 'Oops! Failed to connect to the assistant.';
        chatMessages.appendChild(errorMsg);
        scrollToBottom();
    }
}

sendChatBtn.addEventListener('click', sendChatMessage);
chatInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        sendChatMessage();
    }
});

function scrollToBottom() {
    chatMessages.scrollTop = chatMessages.scrollHeight;
}
