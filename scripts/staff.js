import db from './db.js';

const addStaffForm = document.getElementById('add-staff-form');
const staffList = document.getElementById('staff-list');
const signInOutBtn = document.getElementById('sign-in-out-btn');
const attendanceLog = document.getElementById('attendance-log');

// Function to render staff list
async function renderStaffList() {
    const staffMembers = await db.staff.toArray();
    staffList.innerHTML = '';
    
    for (const member of staffMembers) {
        const staffCard = document.createElement('div');
        staffCard.className = 'card';
        staffCard.innerHTML = `
            <h3>${member.name}</h3>
            <p>Role: ${member.role}</p>
            <p>Phone: ${member.phone}</p>
        `;
        staffList.appendChild(staffCard);
    }
}

// Handle add staff form submission
addStaffForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('staff-name').value;
    const role = document.getElementById('staff-role').value;
    const phone = document.getElementById('staff-phone').value;

    try {
        await db.staff.add({ name, role, phone });
        alert('Staff member added successfully!');
        addStaffForm.reset();
        renderStaffList();
    } catch (error) {
        console.error('Failed to add staff member:', error);
        alert('Failed to add staff member.');
    }
});

// Handle attendance
signInOutBtn.addEventListener('click', async () => {
    // This is a simplified attendance system. In a real-world app, you'd
    // need a way to identify the staff member (e.g., login status or unique ID).
    const staffId = 1; // Assuming a single logged-in staff for this demo
    const lastAttendance = await db.attendance.where('staffId').equals(staffId).last();
    const now = new Date();

    if (lastAttendance && lastAttendance.type === 'in') {
        await db.attendance.add({
            staffId,
            date: now.toISOString().slice(0, 10),
            time: now.toLocaleTimeString(),
            type: 'out'
        });
        alert('Signed out successfully.');
    } else {
        await db.attendance.add({
            staffId,
            date: now.toISOString().slice(0, 10),
            time: now.toLocaleTimeString(),
            type: 'in'
        });
        alert('Signed in successfully.');
    }
    renderAttendanceLog();
});

async function renderAttendanceLog() {
    const logs = await db.attendance.reverse().limit(10).toArray();
    attendanceLog.innerHTML = '<h3>Recent Activity</h3>';
    for (const log of logs) {
        attendanceLog.innerHTML += `<p>${log.type} at ${log.time} on ${log.date}</p>`;
    }
}

renderStaffList();
renderAttendanceLog();
