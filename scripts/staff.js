import db from './db.js';

const addStaffForm = document.getElementById('add-staff-form');
const staffListDiv = document.getElementById('staff-list');
const attendanceBtn = document.getElementById('sign-in-out-btn');
const attendanceLogDiv = document.getElementById('attendance-log');

// Function to render the staff roster
async function renderStaffList() {
    const staffMembers = await db.staff.toArray();
    
    if (staffMembers.length === 0) {
        staffListDiv.innerHTML = '<p>No staff members found.</p>';
        return;
    }

    staffListDiv.innerHTML = '';
    for (const member of staffMembers) {
        const staffCard = document.createElement('div');
        staffCard.className = 'card';
        staffCard.innerHTML = `
            <h3>${member.name}</h3>
            <p><strong>Role:</strong> ${member.role}</p>
            <p><strong>Phone:</strong> ${member.phone}</p>
        `;
        staffListDiv.appendChild(staffCard);
    }
}

// Function to handle new staff form submission
addStaffForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('staff-name').value;
    const role = document.getElementById('staff-role').value;
    const phone = document.getElementById('staff-phone').value;

    await db.staff.add({ name, role, phone });
    alert('Staff member added successfully!');
    addStaffForm.reset();
    renderStaffList();
});

// Function to handle attendance sign-in/out
attendanceBtn.addEventListener('click', async () => {
    const staffId = 1; // For demo, assuming a single logged-in user with ID 1
    const lastAttendance = await db.attendance
        .where({ staffId })
        .reverse()
        .first();

    const now = new Date();
    let type = 'in';
    if (lastAttendance && lastAttendance.type === 'in') {
        type = 'out';
    }

    await db.attendance.add({
        staffId: staffId,
        date: now.toISOString(),
        type: type
    });

    alert(`Signed ${type} successfully!`);
    renderAttendanceLog();
});

// Function to render attendance log
async function renderAttendanceLog() {
    const attendanceRecords = await db.attendance.reverse().limit(10).toArray();
    
    if (attendanceRecords.length === 0) {
        attendanceLogDiv.innerHTML = '<p>No attendance records.</p>';
        return;
    }

    attendanceLogDiv.innerHTML = '<h3>Recent Activity</h3>';
    attendanceRecords.forEach(record => {
        const date = new Date(record.date).toLocaleString();
        attendanceLogDiv.innerHTML += `
            <p><strong>${date}:</strong> Signed ${record.type}</p>
        `;
    });
}

// Initial render on page load
window.addEventListener('load', () => {
    renderStaffList();
    renderAttendanceLog();
});