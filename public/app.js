// If the server says "not logged in", go to the login page
const originalFetch = window.fetch;
window.fetch = async (...args) => {
  const res = await originalFetch(...args);
  if (res.status === 401) {
    window.location.href = '/login.html';
    return new Promise(() => {});   // stop the rest of the code from running
  }
  return res;
};
const form = document.getElementById('studentForm');
const rows = document.getElementById('rows');
const message = document.getElementById('message');
const search = document.getElementById('search');
const cancelBtn = document.getElementById('cancelBtn');

let students = [];

// Stop HTML in names from running as code
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text ?? '';
  return div.innerHTML;
}

// Load students from the API and show them in the table
async function loadStudents() {
  const q = encodeURIComponent(search.value.trim());
  const res = await fetch('/api/students?q=' + q);
  students = await res.json();

  rows.innerHTML = students.map(s => `
    <tr>
      <td>${escapeHtml(s.name)}</td>
      <td>${escapeHtml(s.email)}</td>
      <td>${escapeHtml(s.course)}</td>
      <td>${s.year}</td>
      <td>${escapeHtml(s.phone || '-')}</td>
      <td>
        <button onclick="editStudent(${s.id})">Edit</button>
        <button class="delete" onclick="deleteStudent(${s.id})">Delete</button>
      </td>
    </tr>
  `).join('');
}

// Add a new student, or update one if we are editing
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  message.textContent = '';

  const id = document.getElementById('studentId').value;
  const data = {
    name: document.getElementById('name').value.trim(),
    email: document.getElementById('email').value.trim(),
    course: document.getElementById('course').value.trim(),
    year: document.getElementById('year').value,
    phone: document.getElementById('phone').value.trim()
  };

  const res = await fetch(id ? '/api/students/' + id : '/api/students', {
    method: id ? 'PUT' : 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });

  if (!res.ok) {
    const err = await res.json();
    message.textContent = err.error || 'Something went wrong.';
    return;
  }

  resetForm();
  loadStudents();
});

// Fill the form with a student's details
function editStudent(id) {
  const s = students.find(st => st.id === id);
  document.getElementById('studentId').value = s.id;
  document.getElementById('name').value = s.name;
  document.getElementById('email').value = s.email;
  document.getElementById('course').value = s.course;
  document.getElementById('year').value = s.year;
  document.getElementById('phone').value = s.phone || '';
  document.getElementById('formTitle').textContent = 'Edit student';
  document.getElementById('saveBtn').textContent = 'Update student';
  cancelBtn.hidden = false;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Delete a student after confirming
async function deleteStudent(id) {
  if (!confirm('Delete this student?')) return;
  await fetch('/api/students/' + id, { method: 'DELETE' });
  loadStudents();
}

function resetForm() {
  form.reset();
  document.getElementById('studentId').value = '';
  document.getElementById('formTitle').textContent = 'Add student';
  document.getElementById('saveBtn').textContent = 'Save student';
  cancelBtn.hidden = true;
}

cancelBtn.addEventListener('click', resetForm);

// Search as you type
let timer;
search.addEventListener('input', () => {
  clearTimeout(timer);
  timer = setTimeout(loadStudents, 250);
});

loadStudents();
document.getElementById('logoutBtn').addEventListener('click', async () => {
  await fetch('/api/logout', { method: 'POST' });
  window.location.href = '/login.html';
});