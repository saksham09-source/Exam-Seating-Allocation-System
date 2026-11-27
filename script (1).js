// ==================== DATA ====================
let db = { students: [], rooms: [], exams: [], allocations: [], history: [], attendance: {}, incidents: [], commandCenter: {blockedSeats:{}} };

function loadDB() {
  const saved = localStorage.getItem('seatwiseProDB');
  if (saved) { db = JSON.parse(saved); db.history = db.history || []; db.attendance = db.attendance || {}; db.incidents = db.incidents || []; db.commandCenter = db.commandCenter || {blockedSeats:{}}; return; }
  // Strong sample data
  db.students = [
    {id:1, roll:'1220XXXX1', name:'Aarav Sharma', course:'B.Tech CSE', year:'3'},
    {id:2, roll:'1220XXXX2', name:'Priya Patel', course:'B.Tech CSE', year:'3'},
    {id:3, roll:'1220XXXX3', name:'Rahul Verma', course:'B.Tech CSE', year:'3'},
    {id:4, roll:'1220XXXX4', name:'Sneha Reddy', course:'B.Tech ECE', year:'3'},
    {id:5, roll:'1220XXXX5', name:'Vikram Singh', course:'B.Tech ECE', year:'3'},
    {id:6, roll:'1220XXXX6', name:'Ananya Gupta', course:'B.Tech ME', year:'2'},
    {id:7, roll:'1220XXXX7', name:'Karan Mehta', course:'B.Tech ME', year:'2'},
    {id:8, roll:'1220XXXX8', name:'Isha Nair', course:'B.Tech CSE', year:'3'},
    {id:9, roll:'1220XXXX9', name:'Arjun Das', course:'B.Tech CSE', year:'3'},
    {id:10, roll:'1220XXX10', name:'Meera Joshi', course:'B.Tech ECE', year:'3'},
    {id:11, roll:'1221XXXX1', name:'Rohan Kapoor', course:'B.Tech CSE', year:'2'},
    {id:12, roll:'1221XXXX2', name:'Neha Shah', course:'B.Tech CSE', year:'2'},
    {id:13, roll:'1220XXX11', name:'Aditya Roy', course:'BCA', year:'3'},
    {id:14, roll:'1220XXX12', name:'Kavya Iyer', course:'BCA', year:'3'},
    {id:15, roll:'1220XXX13', name:'Siddharth Jain', course:'B.Tech CSE', year:'3'}
  ];
  db.rooms = [
    {id:1, code:'LH-101', name:'Lecture Hall A', building:'Block 32', rows:5, cols:8, capacity:40},
    {id:2, code:'SH-02', name:'Seminar Hall', building:'Block 32', rows:4, cols:6, capacity:24},
    {id:3, code:'LAB-1', name:'Computer Lab 1', building:'Block 34', rows:5, cols:6, capacity:30}
  ];
  db.exams = [
    {id:1, subject:'Data Structures', date:'2026-12-05', time:'09:30', duration:180},
    {id:2, subject:'Digital Electronics', date:'2026-12-06', time:'14:00', duration:180}
  ];
  db.allocations = [];
  saveDB();
}
function saveDB() { localStorage.setItem('seatwiseProDB', JSON.stringify(db)); }
function nextId(arr) { return arr.length ? Math.max(...arr.map(x => x.id)) + 1 : 1; }

// ==================== NAV ====================
document.querySelectorAll('.nav-item').forEach(item => {
  item.addEventListener('click', () => {
    document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
    item.classList.add('active');
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById('page-' + item.dataset.page).classList.add('active');
    const p = item.dataset.page;
    if (p === 'dashboard') renderDashboard();
    if (p === 'students') renderStudents();
    if (p === 'rooms') renderRooms();
    if (p === 'exams') renderExams();
    if (p === 'allocate') prepareAllocatePage();
    if (p === 'plans') renderPlans();
    if (p === 'reports') renderReports();
    if (p === 'intelligence') renderIntelligence();
    if (p === 'liveops') renderLiveOps();
    if (p === 'command') renderCommandCenter();
    if (p === 'radar') renderRadar();
    if (window.innerWidth < 900) document.getElementById('sidebar').classList.remove('open');
  });
});
function toggleSidebar() { document.getElementById('sidebar').classList.toggle('open'); }

// ==================== MODALS ====================
function openModal(id) { document.getElementById(id).classList.add('show'); }
function closeModal(id) { document.getElementById(id).classList.remove('show'); }

// ==================== STUDENTS ====================
function openStudentModal(id = null) {
  document.getElementById('student-id').value = id || '';
  document.getElementById('student-modal-title').textContent = id ? 'Edit Student' : 'Add Student';
  if (id) {
    const s = db.students.find(x => x.id === id);
    document.getElementById('student-roll').value = s.roll;
    document.getElementById('student-name').value = s.name;
    document.getElementById('student-course').value = s.course;
    document.getElementById('student-year').value = s.year;
  } else {
    ['student-roll','student-name','student-course'].forEach(id => document.getElementById(id).value = '');
    document.getElementById('student-year').value = '1';
  }
  openModal('student-modal');
}
function saveStudent() {
  const id = document.getElementById('student-id').value;
  const roll = document.getElementById('student-roll').value.trim();
  const name = document.getElementById('student-name').value.trim();
  const course = document.getElementById('student-course').value.trim();
  const year = document.getElementById('student-year').value;
  if (!roll || !name || !course) return alert('Fill all required fields');
  if (db.students.find(s => s.roll.toLowerCase() === roll.toLowerCase() && s.id != id))
    return alert('Roll number already exists');
  if (id) {
    const s = db.students.find(x => x.id == id);
    Object.assign(s, {roll, name, course, year});
  } else {
    db.students.push({id: nextId(db.students), roll, name, course, year});
  }
  saveDB(); closeModal('student-modal'); renderStudents(); renderDashboard();
}
function deleteStudent(id) {
  if (!confirm('Delete this student?')) return;
  db.students = db.students.filter(s => s.id !== id);
  db.allocations.forEach(a => a.rooms.forEach(r => {
    r.grid = r.grid.map(row => row.map(cell => cell && cell.studentId === id ? null : cell));
  }));
  saveDB(); renderStudents(); renderDashboard();
}
function renderStudents() {
  const q = (document.getElementById('student-search')?.value || '').toLowerCase();
  const filtered = db.students.filter(s =>
    s.name.toLowerCase().includes(q) || s.roll.toLowerCase().includes(q) || s.course.toLowerCase().includes(q)
  );
  const tbody = document.getElementById('students-table');
  if (!filtered.length) {
    tbody.innerHTML = '<tr><td colspan="5" class="empty-state">No students found</td></tr>';
    return;
  }
  tbody.innerHTML = filtered.map(s => `
    <tr>
      <td><strong>${esc(s.roll)}</strong></td>
      <td>${esc(s.name)}</td>
      <td>${esc(s.course)}</td>
      <td>${s.year}${['','st','nd','rd','th'][s.year]||'th'} Year</td>
      <td class="actions">
        <button class="btn btn-outline btn-sm" onclick="openStudentModal(${s.id})">Edit</button>
        <button class="btn btn-danger btn-sm" onclick="deleteStudent(${s.id})">Delete</button>
      </td>
    </tr>`).join('');
}

// ==================== ROOMS ====================
function openRoomModal(id = null) {
  document.getElementById('room-id').value = id || '';
  document.getElementById('room-modal-title').textContent = id ? 'Edit Room' : 'Add Room';
  if (id) {
    const r = db.rooms.find(x => x.id === id);
    document.getElementById('room-code').value = r.code;
    document.getElementById('room-name').value = r.name;
    document.getElementById('room-building').value = r.building || '';
    document.getElementById('room-rows').value = r.rows;
    document.getElementById('room-cols').value = r.cols;
  } else {
    document.getElementById('room-code').value = '';
    document.getElementById('room-name').value = '';
    document.getElementById('room-building').value = '';
    document.getElementById('room-rows').value = 5;
    document.getElementById('room-cols').value = 8;
  }
  openModal('room-modal');
}
function saveRoom() {
  const id = document.getElementById('room-id').value;
  const code = document.getElementById('room-code').value.trim();
  const name = document.getElementById('room-name').value.trim();
  const building = document.getElementById('room-building').value.trim();
  const rows = parseInt(document.getElementById('room-rows').value);
  const cols = parseInt(document.getElementById('room-cols').value);
  if (!code || !name || !rows || !cols || rows < 1 || cols < 1) return alert('Fill valid values');
  const capacity = rows * cols;
  if (id) {
    const r = db.rooms.find(x => x.id == id);
    Object.assign(r, {code, name, building, rows, cols, capacity});
  } else {
    db.rooms.push({id: nextId(db.rooms), code, name, building, rows, cols, capacity});
  }
  saveDB(); closeModal('room-modal'); renderRooms(); renderDashboard();
}
function deleteRoom(id) {
  if (!confirm('Delete this room?')) return;
  db.rooms = db.rooms.filter(r => r.id !== id);
  saveDB(); renderRooms(); renderDashboard();
}
function renderRooms() {
  const tbody = document.getElementById('rooms-table');
  if (!db.rooms.length) {
    tbody.innerHTML = '<tr><td colspan="7" class="empty-state">No rooms yet</td></tr>';
    return;
  }
  tbody.innerHTML = db.rooms.map(r => `
    <tr>
      <td><strong>${esc(r.code)}</strong></td>
      <td>${esc(r.name)}</td>
      <td>${esc(r.building||'-')}</td>
      <td>${r.rows}</td>
      <td>${r.cols}</td>
      <td><span class="badge badge-info">${r.capacity}</span></td>
      <td class="actions">
        <button class="btn btn-outline btn-sm" onclick="openRoomModal(${r.id})">Edit</button>
        <button class="btn btn-danger btn-sm" onclick="deleteRoom(${r.id})">Delete</button>
      </td>
    </tr>`).join('');
}

// ==================== EXAMS ====================
function openExamModal(id = null) {
  document.getElementById('exam-id').value = id || '';
  document.getElementById('exam-modal-title').textContent = id ? 'Edit Exam' : 'Add Exam';
  if (id) {
    const e = db.exams.find(x => x.id === id);
    document.getElementById('exam-subject').value = e.subject;
    document.getElementById('exam-date').value = e.date;
    document.getElementById('exam-time').value = e.time;
    document.getElementById('exam-duration').value = e.duration;
  } else {
    document.getElementById('exam-subject').value = '';
    document.getElementById('exam-date').value = '';
    document.getElementById('exam-time').value = '';
    document.getElementById('exam-duration').value = 180;
  }
  openModal('exam-modal');
}
function saveExam() {
  const id = document.getElementById('exam-id').value;
  const subject = document.getElementById('exam-subject').value.trim();
  const date = document.getElementById('exam-date').value;
  const time = document.getElementById('exam-time').value;
  const duration = parseInt(document.getElementById('exam-duration').value) || 180;
  if (!subject || !date || !time) return alert('Fill required fields');
  if (id) {
    const e = db.exams.find(x => x.id == id);
    Object.assign(e, {subject, date, time, duration});
  } else {
    db.exams.push({id: nextId(db.exams), subject, date, time, duration});
  }
  saveDB(); closeModal('exam-modal'); renderExams(); renderDashboard();
}
function deleteExam(id) {
  if (!confirm('Delete exam and its allocation?')) return;
  db.exams = db.exams.filter(e => e.id !== id);
  db.allocations = db.allocations.filter(a => a.examId !== id);
  saveDB(); renderExams(); renderDashboard();
}
function hasAllocation(examId) { return db.allocations.some(a => a.examId === examId); }
function renderExams() {
  const tbody = document.getElementById('exams-table');
  if (!db.exams.length) {
    tbody.innerHTML = '<tr><td colspan="6" class="empty-state">No exams yet</td></tr>';
    return;
  }
  tbody.innerHTML = db.exams.map(e => `
    <tr>
      <td><strong>${esc(e.subject)}</strong></td>
      <td>${formatDate(e.date)}</td>
      <td>${e.time}</td>
      <td>${e.duration} min</td>
      <td>${hasAllocation(e.id) ? '<span class="badge badge-success">Allocated</span>' : '<span class="badge badge-warning">Pending</span>'}</td>
      <td class="actions">
        <button class="btn btn-outline btn-sm" onclick="openExamModal(${e.id})">Edit</button>
        <button class="btn btn-danger btn-sm" onclick="deleteExam(${e.id})">Delete</button>
      </td>
    </tr>`).join('');
}
function formatDate(d) {
  if (!d) return '-';
  return new Date(d + 'T00:00:00').toLocaleDateString('en-IN', {day:'2-digit', month:'short', year:'numeric'});
}

// ==================== SMART ALLOCATION ====================
function prepareAllocatePage() {
  document.getElementById('alloc-exam').innerHTML = db.exams.map(e =>
    `<option value="${e.id}">${esc(e.subject)} — ${formatDate(e.date)} ${e.time}</option>`
  ).join('') || '<option value="">No exams</option>';

  document.getElementById('alloc-rooms-list').innerHTML = db.rooms.map(r => `
    <label style="display:flex;align-items:center;gap:.5rem;padding:.55rem;background:#f8fafc;border-radius:8px;cursor:pointer;border:1px solid var(--border);">
      <input type="checkbox" class="alloc-room-cb" value="${r.id}" checked>
      <span><strong>${esc(r.code)}</strong> — ${esc(r.name)} (${r.rows}×${r.cols} = ${r.capacity})</span>
    </label>
  `).join('') || '<p class="empty-state">Add rooms first</p>';
  document.getElementById('alloc-result').innerHTML = '';
}

function generateAllocation() {
  const examId = parseInt(document.getElementById('alloc-exam').value);
  if (!examId) return alert('Select an exam');
  const selectedIds = [...document.querySelectorAll('.alloc-room-cb:checked')].map(cb => parseInt(cb.value));
  if (!selectedIds.length) return alert('Select at least one room');

  const sortMethod = document.getElementById('alloc-sort').value;
  const strategy = document.getElementById('alloc-strategy').value;
  const bufferPct = parseInt(document.getElementById('alloc-buffer').value) || 0;
  const doSeparate = document.getElementById('alloc-separate').value === 'yes';

  let students = [...db.students];
  if (sortMethod === 'roll') students.sort((a,b) => a.roll.localeCompare(b.roll));
  else if (sortMethod === 'name') students.sort((a,b) => a.name.localeCompare(b.name));
  else if (sortMethod === 'course') students.sort((a,b) => a.course.localeCompare(b.course) || a.roll.localeCompare(b.roll));
  else students = shuffle(students);

  // Smart interleave by course for separation
  if (doSeparate) {
    students = interleaveByCourse(students);
  }

  let roomsData = selectedIds.map(id => {
    const r = db.rooms.find(x => x.id === id);
    const effective = Math.floor(r.capacity * (1 - bufferPct / 100));
    return {...r, effective, grid: createEmptyGrid(r.rows, r.cols)};
  });

  const totalCap = roomsData.reduce((s,r) => s + r.effective, 0);
  if (students.length > totalCap) {
    document.getElementById('alloc-result').innerHTML = `<div class="alert alert-danger">
      Not enough seats! Students: ${students.length}, Capacity after buffer: ${totalCap}
    </div>`;
    return;
  }

  // Conflict check
  const currentExam = db.exams.find(e => e.id === examId);
  const conflictIds = new Set();
  db.allocations.forEach(a => {
    if (a.examId === examId) return;
    const other = db.exams.find(e => e.id === a.examId);
    if (other && datesOverlap(currentExam, other)) {
      a.rooms.forEach(r => {
        if (r.grid) r.grid.forEach(row => row.forEach(cell => { if (cell) conflictIds.add(cell.studentId); }));
      });
    }
  });
  const conflictStudents = students.filter(s => conflictIds.has(s.id));
  students = students.filter(s => !conflictIds.has(s.id));

  // Fill seats
  let idx = 0;
  if (strategy === 'sequential') {
    for (const room of roomsData) {
      for (let r = 0; r < room.rows && idx < students.length; r++) {
        for (let c = 0; c < room.cols && idx < students.length; c++) {
          if (countFilled(room.grid) >= room.effective) break;
          room.grid[r][c] = {studentId: students[idx].id};
          idx++;
        }
      }
      if (doSeparate) improveSeparation(room.grid, students);
    }
  } else {
    // Balanced
    let roomIdx = 0;
    while (idx < students.length) {
      const room = roomsData[roomIdx];
      if (countFilled(room.grid) < room.effective) {
        const pos = nextEmpty(room.grid);
        if (pos) {
          room.grid[pos.r][pos.c] = {studentId: students[idx].id};
          idx++;
        }
      }
      roomIdx = (roomIdx + 1) % roomsData.length;
      // safety
      if (roomsData.every(r => countFilled(r.grid) >= r.effective)) break;
    }
    roomsData.forEach(room => { if (doSeparate) improveSeparation(room.grid, students); });
  }

  // Save with reversible history snapshot
  const previousAllocation = db.allocations.find(a => a.examId === examId) || null;
  db.history = db.history || [];
  db.history.push({ examId, at: new Date().toISOString(), previous: previousAllocation ? JSON.parse(JSON.stringify(previousAllocation)) : null });
  if (db.history.length > 30) db.history.shift();
  db.allocations = db.allocations.filter(a => a.examId !== examId);
  db.allocations.push({
    examId,
    createdAt: new Date().toISOString(),
    rooms: roomsData.map(r => ({
      roomId: r.id,
      rows: r.rows,
      cols: r.cols,
      grid: r.grid
    }))
  });
  saveDB();

  let html = `<div class="alert alert-success">✅ Allocated <strong>${idx}</strong> students across <strong>${roomsData.length}</strong> room(s) with ${doSeparate ? 'smart class separation' : 'standard'} rules.</div>`;
  if (conflictStudents.length) {
    html += `<div class="alert alert-warning">⚠️ ${conflictStudents.length} student(s) skipped due to time conflict.</div>`;
  }
  html += `<button class="btn btn-primary" onclick="document.querySelector('[data-page=plans]').click()">View Seating Maps →</button>`;
  document.getElementById('alloc-result').innerHTML = html;
  renderDashboard();
}

function createEmptyGrid(rows, cols) {
  return Array.from({length: rows}, () => Array(cols).fill(null));
}
function countFilled(grid) {
  return grid.reduce((s, row) => s + row.filter(c => c).length, 0);
}
function nextEmpty(grid) {
  for (let r = 0; r < grid.length; r++)
    for (let c = 0; c < grid[r].length; c++)
      if (!grid[r][c]) return {r, c};
  return null;
}
function interleaveByCourse(list) {
  const by = {};
  list.forEach(s => { (by[s.course] = by[s.course] || []).push(s); });
  const keys = Object.keys(by);
  const out = [];
  const max = Math.max(...keys.map(k => by[k].length));
  for (let i = 0; i < max; i++) {
    const shuffled = [...keys].sort(() => Math.random() - .5);
    shuffled.forEach(k => { if (by[k][i]) out.push(by[k][i]); });
  }
  return out;
}
function improveSeparation(grid, allStudents) {
  const getCourse = id => (allStudents.find(s => s.id === id) || {}).course || '';
  const rows = grid.length, cols = grid[0]?.length || 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols - 1; c++) {
      const a = grid[r][c], b = grid[r][c+1];
      if (a && b && getCourse(a.studentId) === getCourse(b.studentId)) {
        // try swap with someone else
        outer: for (let rr = 0; rr < rows; rr++) {
          for (let cc = 0; cc < cols; cc++) {
            if (rr === r && (cc === c || cc === c+1)) continue;
            const other = grid[rr][cc];
            if (other && getCourse(other.studentId) !== getCourse(a.studentId)) {
              grid[r][c+1] = other;
              grid[rr][cc] = b;
              break outer;
            }
          }
        }
      }
    }
  }
}
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function datesOverlap(e1, e2) {
  if (e1.date !== e2.date) return false;
  const toMin = t => { const [h,m] = t.split(':').map(Number); return h*60+m; };
  const s1 = toMin(e1.time), e1e = s1 + e1.duration;
  const s2 = toMin(e2.time), e2e = s2 + e2.duration;
  return s1 < e2e && s2 < e1e;
}

// ==================== PLANS ====================
function renderPlans() {
  const filter = document.getElementById('plan-exam-filter');
  filter.innerHTML = '<option value="">All Exams</option>' + db.exams.map(e =>
    `<option value="${e.id}">${esc(e.subject)}</option>`).join('');

  const container = document.getElementById('plans-container');
  if (!db.allocations.length) {
    container.innerHTML = `<div class="card empty-state"><div class="icon">🗺️</div><p>No seating maps yet.<br>Go to Smart Allocate.</p></div>`;
    return;
  }
  const selected = filter.value;
  let allocs = db.allocations;
  if (selected) allocs = allocs.filter(a => a.examId == selected);

  container.innerHTML = allocs.map(a => {
    const exam = db.exams.find(e => e.id === a.examId);
    if (!exam) return '';
    let total = 0;
    const roomsHtml = a.rooms.map(rd => {
      const room = db.rooms.find(x => x.id === rd.roomId);
      if (!room || !rd.grid) return '';
      const filled = countFilled(rd.grid);
      total += filled;
      let map = `<div class="col-headers">${Array.from({length: rd.cols}, (_,c) => `<span>C${c+1}</span>`).join('')}</div>`;
      map += '<div class="seat-map">';
      for (let r = 0; r < rd.rows; r++) {
        map += `<div class="seat-row"><div class="row-label">R${r+1}</div>`;
        for (let c = 0; c < rd.cols; c++) {
          const cell = rd.grid[r][c];
          if (cell) {
            const stu = db.students.find(s => s.id === cell.studentId);
            map += `<div class="seat-cell filled" title="${stu ? esc(stu.name)+' ('+esc(stu.roll)+')' : ''}">
              <div class="s-num">R${r+1}-C${c+1}</div>
              <div class="s-name">${stu ? esc(stu.name) : '?'}</div>
              <div class="s-roll">${stu ? esc(stu.roll) : ''}</div>
            </div>`;
          } else {
            map += `<div class="seat-cell"><div class="s-num">R${r+1}-C${c+1}</div><div>Empty</div></div>`;
          }
        }
        map += '</div>';
      }
      map += '</div>';
      return `<div class="card" style="margin-bottom:1rem;">
        <h3>${esc(room.code)} — ${esc(room.name)}
          <span class="badge badge-info">${filled}/${room.capacity}</span>
        </h3>
        ${map}
      </div>`;
    }).join('');

    return `<div class="card" style="border-left:4px solid var(--primary);">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:.7rem;margin-bottom:1rem;">
        <div>
          <h3 style="margin:0;">${esc(exam.subject)}</h3>
          <p style="color:var(--text-muted);font-size:.85rem;margin-top:3px;">
            ${formatDate(exam.date)} • ${exam.time} • ${total} students
          </p>
        </div>
        <div class="no-print" style="display:flex;gap:.4rem;">
          <button class="btn btn-outline btn-sm" onclick="window.print()">🖨️ Print</button>
          <button class="btn btn-danger btn-sm" onclick="deleteAllocation(${a.examId})">Delete</button>
        </div>
      </div>
      ${roomsHtml}
    </div>`;
  }).join('');
}
function filterPlan() {
  const q = (document.getElementById('plan-search').value || '').toLowerCase();
  document.querySelectorAll('#plans-container .seat-cell').forEach(cell => {
    cell.style.outline = (q && cell.textContent.toLowerCase().includes(q)) ? '2px solid #f59e0b' : '';
  });
}
function deleteAllocation(examId) {
  if (!confirm('Delete this seating plan?')) return;
  db.allocations = db.allocations.filter(a => a.examId !== examId);
  saveDB(); renderPlans(); renderDashboard();
}

// ==================== FIND SEAT ====================
function findSeat() {
  const roll = document.getElementById('find-roll').value.trim().toLowerCase();
  const result = document.getElementById('find-result');
  if (!roll) { result.innerHTML = '<div class="alert alert-warning">Enter a roll number</div>'; return; }

  const student = db.students.find(s => s.roll.toLowerCase() === roll);
  if (!student) {
    result.innerHTML = `<div class="alert alert-danger">No student found with roll "<strong>${esc(roll)}</strong>"</div>`;
    return;
  }

  let found = [];
  db.allocations.forEach(a => {
    const exam = db.exams.find(e => e.id === a.examId);
    a.rooms.forEach(rd => {
      const room = db.rooms.find(x => x.id === rd.roomId);
      if (!rd.grid || !room) return;
      for (let r = 0; r < rd.grid.length; r++) {
        for (let c = 0; c < rd.grid[r].length; c++) {
          if (rd.grid[r][c] && rd.grid[r][c].studentId === student.id) {
            found.push({exam, room, seat: `R${r+1}-C${c+1}`, row: r+1, col: c+1});
          }
        }
      }
    });
  });

  if (!found.length) {
    result.innerHTML = `<div class="alert alert-warning">Student found but <strong>no seat allocated</strong> yet.</div>`;
    return;
  }

  result.innerHTML = found.map(f => `
    <div class="card seat-pass" style="background:linear-gradient(135deg,#1e40af,#7c3aed);color:#fff;border:none;">
      <h3 style="color:#fff;margin-bottom:.4rem;">${esc(student.name)}</h3>
      <p style="opacity:.9;font-size:.85rem;">${esc(student.roll)} • ${esc(student.course)}</p>
      <div style="font-size:1.8rem;font-weight:800;margin:12px 0;">${f.seat}</div>
      <p style="font-size:.9rem;">${esc(f.room.code)} — ${esc(f.room.name)}</p>
      <p style="font-size:.85rem;opacity:.9;">${esc(f.exam.subject)} • ${formatDate(f.exam.date)} ${f.exam.time}</p>
      <p style="font-size:.75rem;margin-top:.6rem;opacity:.8">SEAT PASS • ${esc(student.roll)}-${f.examId}-${f.room.id}-${f.row}-${f.col}</p>
      <button class="btn btn-outline no-print" style="margin-top:.7rem;background:white;color:#1e40af" onclick="printSeatPass()">🖨️ Print Seat Pass</button>
    </div>
  `).join('');
}

function printSeatPass() { document.body.classList.add('print-pass'); window.print(); }
window.addEventListener('afterprint', () => document.body.classList.remove('print-pass'));

// ==================== SEATING INTELLIGENCE ====================
function renderIntelligence() {
  const allocs = db.allocations || [];
  let assigned = 0, capacity = 0, sameCourseAdj = 0, checkedAdj = 0;
  const roomRows = [];
  allocs.forEach(a => a.rooms.forEach(rd => {
    const room = db.rooms.find(r => r.id === rd.roomId);
    if (!room || !rd.grid) return;
    const filled = countFilled(rd.grid); assigned += filled; capacity += room.capacity;
    // Count horizontal same-course neighbors only; this is a transparent indicator, not a cheating guarantee.
    rd.grid.forEach(row => row.forEach((cell, c) => {
      if (!cell || !row[c+1]) return;
      const s1 = db.students.find(s => s.id === cell.studentId), s2 = db.students.find(s => s.id === row[c+1].studentId);
      if (s1 && s2) { checkedAdj++; if ((s1.course||'').toLowerCase() === (s2.course||'').toLowerCase()) sameCourseAdj++; }
    }));
    roomRows.push({examId:a.examId,room,filled,percent:room.capacity ? Math.round(filled/room.capacity*100) : 0});
  }));
  const fillPct = capacity ? Math.round(assigned/capacity*100) : 0;
  const separationPct = checkedAdj ? Math.round((1-sameCourseAdj/checkedAdj)*100) : 100;
  const score = allocs.length ? Math.max(0, Math.round(fillPct*.45 + separationPct*.55)) : 0;
  document.getElementById('intel-summary').innerHTML = `
    <div class="stat-card"><div class="label">Allocation Quality Index</div><div class="value">${allocs.length ? score+'%' : '—'}</div><small>Weighted indicator: utilization + course-neighbor separation</small></div>
    <div class="stat-card"><div class="label">Seat Utilization</div><div class="value">${fillPct}%</div><small>${assigned} allocated / ${capacity} capacity</small></div>
    <div class="stat-card"><div class="label">Same-course Neighbor Pairs</div><div class="value">${sameCourseAdj}</div><small>Horizontal adjacent pairs checked: ${checkedAdj}</small></div>
    <div class="stat-card"><div class="label">Saved Allocations</div><div class="value">${allocs.length}</div><small>Across all exams</small></div>`;
  const insights = [];
  if (!allocs.length) insights.push('Generate at least one seating allocation to unlock insights.');
  else {
    insights.push(`Seat utilization is ${fillPct}%. ${fillPct >= 80 ? 'Rooms are being used efficiently.' : 'Consider selecting fewer rooms or reviewing capacity.'}`);
    insights.push(`${sameCourseAdj} horizontal adjacent pairs share the same course in the saved maps. The allocator aims to reduce this; it cannot guarantee separation in every layout.`);
    const unallocated = db.students.filter(st => !allocs.some(a => a.rooms.some(rd => (rd.grid||[]).some(row => row.some(cell => cell && cell.studentId===st.id))))).length;
    insights.push(`${unallocated} student(s) are not present in any saved seating plan.`);
  }
  document.getElementById('intel-insights').innerHTML = `<ul style="padding-left:1.2rem;line-height:1.8;color:var(--text-muted)">${insights.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><div class="alert alert-info" style="margin-top:1rem">Quality index is a simple transparent metric, not a guarantee of exam integrity. Same-course proximity is checked horizontally in each row.</div>`;
  document.getElementById('intel-rooms').innerHTML = roomRows.length ? `<div class="table-wrap"><table><thead><tr><th>Exam</th><th>Room</th><th>Allocated</th><th>Utilization</th></tr></thead><tbody>${roomRows.map(x=>{const e=db.exams.find(ex=>ex.id===x.examId);return `<tr><td>${esc(e?.subject||'Exam')}</td><td>${esc(x.room.code)}</td><td>${x.filled}/${x.room.capacity}</td><td><div style="height:8px;background:#e2e8f0;border-radius:6px;overflow:hidden"><div style="width:${x.percent}%;height:100%;background:var(--primary-light)"></div></div><small>${x.percent}%</small></td></tr>`}).join('')}</tbody></table></div>` : '<p class="empty-state">No room data yet.</p>';
  const history = db.history || [];
  document.getElementById('intel-history').innerHTML = history.length ? `<div class="table-wrap"><table><thead><tr><th>Exam</th><th>Changed</th><th>Action</th></tr></thead><tbody>${history.slice().reverse().map((h,i)=>{const e=db.exams.find(ex=>ex.id===h.examId);return `<tr><td>${esc(e?.subject||'Deleted exam')}</td><td>${new Date(h.at).toLocaleString('en-IN')}</td><td><button class="btn btn-outline btn-sm" onclick="undoAllocationHistory(${history.length-1-i})">↩ Restore Previous</button></td></tr>`}).join('')}</tbody></table></div>` : '<p class="empty-state">No allocation history yet. Every new allocation will be recorded here.</p>';
}
function undoAllocationHistory(index) {
  const entry = (db.history||[])[index]; if (!entry) return;
  if (!confirm('Restore the previous allocation for this exam?')) return;
  db.allocations = db.allocations.filter(a=>a.examId!==entry.examId);
  if (entry.previous) db.allocations.push(JSON.parse(JSON.stringify(entry.previous)));
  db.history.splice(index,1); saveDB(); renderIntelligence(); renderPlans(); renderDashboard();
}


// ==================== EXAM LIVEOPS ====================
function getExamStudents(examId) {
  const alloc = db.allocations.find(a => String(a.examId) === String(examId));
  if (!alloc) return [];
  const ids = new Set();
  alloc.rooms.forEach(rd => (rd.grid||[]).forEach(row => row.forEach(cell => { if(cell) ids.add(cell.studentId); })));
  return [...ids].map(id => db.students.find(st => st.id === id)).filter(Boolean);
}
function getExamSeat(examId, studentId) {
  const alloc = db.allocations.find(a => String(a.examId) === String(examId)); if(!alloc) return null;
  for(const rd of alloc.rooms){ const room=db.rooms.find(r=>r.id===rd.roomId); for(let r=0;r<(rd.grid||[]).length;r++) for(let c=0;c<(rd.grid[r]||[]).length;c++){ const cell=rd.grid[r][c]; if(cell && cell.studentId===studentId) return {room, row:r+1, col:c+1, seat:`R${r+1}-C${c+1}`}; }} return null;
}
function renderLiveOps() {
  const select=document.getElementById('live-exam'); if(!select) return; const prev=select.value;
  select.innerHTML=db.exams.map(e=>`<option value="${e.id}">${esc(e.subject)} • ${formatDate(e.date)} ${e.time}</option>`).join('');
  if(db.exams.some(e=>String(e.id)===prev)) select.value=prev;
  renderLiveOpsTable(); renderIncidents();
}
function renderLiveOpsTable() {
  const examId=document.getElementById('live-exam')?.value; const students=getExamStudents(examId);
  const search=(document.getElementById('live-search')?.value||'').toLowerCase();
  const attendance=db.attendance[examId]||(db.attendance[examId]={});
  const count={present:0,absent:0,late:0,pending:0}; students.forEach(s=>{const v=attendance[s.id]||'pending';count[v]=(count[v]||0)+1;});
  document.getElementById('live-stats').innerHTML=`<div class="stat-card"><div class="label">Allocated</div><div class="value">${students.length}</div></div><div class="stat-card"><div class="label">Present</div><div class="value" style="color:#059669">${count.present}</div></div><div class="stat-card"><div class="label">Absent</div><div class="value" style="color:#dc2626">${count.absent}</div></div><div class="stat-card"><div class="label">Late</div><div class="value" style="color:#d97706">${count.late}</div></div><div class="stat-card"><div class="label">Not Checked</div><div class="value">${count.pending}</div></div>`;
  const filtered=students.filter(s=>`${s.roll} ${s.name} ${s.course}`.toLowerCase().includes(search));
  document.getElementById('live-attendance-table').innerHTML=students.length?`<div class="table-wrap"><table class="live-table"><thead><tr><th>Roll</th><th>Student</th><th>Seat</th><th>Attendance</th></tr></thead><tbody>${filtered.map(s=>{const seat=getExamSeat(examId,s.id);const status=attendance[s.id]||'pending';return `<tr><td>${esc(s.roll)}</td><td>${esc(s.name)}<small style="display:block;color:var(--text-muted)">${esc(s.course)}</small></td><td>${seat?`${esc(seat.room.code)} / ${seat.seat}`:'—'}</td><td><button class="status-btn ${status==='present'?'selected-present':''}" onclick="setAttendance('${examId}',${s.id},'present')">Present</button><button class="status-btn ${status==='absent'?'selected-absent':''}" onclick="setAttendance('${examId}',${s.id},'absent')">Absent</button><button class="status-btn ${status==='late'?'selected-late':''}" onclick="setAttendance('${examId}',${s.id},'late')">Late</button></td></tr>`}).join('')}</tbody></table></div>`:'<div class="alert alert-warning">No seating allocation found for this exam. Allocate seats first to use LiveOps.</div>';
}
function setAttendance(examId,studentId,status){db.attendance[examId]=db.attendance[examId]||{};db.attendance[examId][studentId]=status;saveDB();renderLiveOpsTable();}
function markAllAttendance(status){const id=document.getElementById('live-exam')?.value;if(!id)return;db.attendance[id]=db.attendance[id]||{};getExamStudents(id).forEach(s=>db.attendance[id][s.id]=status);saveDB();renderLiveOpsTable();}
function resetAttendance(){const id=document.getElementById('live-exam')?.value;if(!id)return;if(!confirm('Reset attendance for this exam?'))return;delete db.attendance[id];saveDB();renderLiveOpsTable();}
function exportAttendanceCSV(){const id=document.getElementById('live-exam')?.value;const exam=db.exams.find(e=>String(e.id)===String(id));const rows=[['Exam',exam?.subject||''],['Roll','Name','Course','Seat','Status']];getExamStudents(id).forEach(s=>{const seat=getExamSeat(id,s.id);rows.push([s.roll,s.name,s.course,seat?`${seat.room.code} ${seat.seat}`:'',db.attendance[id]?.[s.id]||'pending']);});const csv=rows.map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(',')).join('\r\n');const blob=new Blob([csv],{type:'text/csv;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=`attendance-${(exam?.subject||'exam').replace(/[^a-z0-9]/gi,'-')}.csv`;a.click();URL.revokeObjectURL(url);}
function liveSeatLookup(){const roll=(document.getElementById('live-roll-lookup').value||'').trim().toLowerCase(),id=document.getElementById('live-exam').value;const s=db.students.find(x=>x.roll.toLowerCase()===roll);const seat=s&&getExamSeat(id,s.id);const out=document.getElementById('live-seat-result');out.innerHTML=seat?`<div class="alert alert-success"><strong>${esc(s.name)}</strong> — ${esc(s.roll)}<br>Room: <strong>${esc(seat.room.code)}</strong> • Seat: <strong>${seat.seat}</strong> • Row ${seat.row}, Column ${seat.col}</div>`:`<div class="alert alert-warning">No allocated seat found for this roll number in the selected exam.</div>`;}
function addIncident(){const id=document.getElementById('live-exam').value, type=document.getElementById('incident-type').value, roll=document.getElementById('incident-roll').value.trim(), note=document.getElementById('incident-note').value.trim();if(!note)return alert('Write a short note first.');db.incidents.unshift({id:Date.now(),examId:id,type,roll,note,at:new Date().toISOString()});document.getElementById('incident-note').value='';saveDB();renderIncidents();}
function renderIncidents(){const id=document.getElementById('live-exam')?.value;const entries=(db.incidents||[]).filter(x=>String(x.examId)===String(id));document.getElementById('incident-list').innerHTML=entries.length?entries.map(x=>`<div class="incident-item"><strong>${esc(x.type)}</strong>${x.roll?` • ${esc(x.roll)}`:''}<small style="display:block;color:var(--text-muted)">${new Date(x.at).toLocaleString('en-IN')}</small><div style="margin-top:.35rem">${esc(x.note)}</div><button class="btn btn-outline btn-sm no-print" style="margin-top:.4rem" onclick="deleteIncident(${x.id})">Delete</button></div>`).join(''):'<p class="empty-state">No incidents recorded for this exam.</p>'; }
function deleteIncident(id){db.incidents=db.incidents.filter(x=>x.id!==id);saveDB();renderIncidents();}

// ==================== REPORTS ====================
function renderReports() {
  const totalAllocated = db.allocations.reduce((sum, a) =>
    sum + a.rooms.reduce((s, r) => s + countFilled(r.grid || []), 0), 0);

  document.getElementById('report-summary').innerHTML = `
    <div class="stats-grid" style="margin:0;">
      <div class="stat-card"><div class="label">Students</div><div class="value">${db.students.length}</div></div>
      <div class="stat-card"><div class="label">Rooms</div><div class="value">${db.rooms.length}</div></div>
      <div class="stat-card"><div class="label">Total Capacity</div><div class="value">${db.rooms.reduce((s,r)=>s+r.capacity,0)}</div></div>
      <div class="stat-card"><div class="label">Exams with Plans</div><div class="value">${db.allocations.length}</div></div>
      <div class="stat-card"><div class="label">Seats Assigned</div><div class="value">${totalAllocated}</div></div>
    </div>`;

  let util = '';
  if (!db.allocations.length) util = '<p class="empty-state">No allocations yet</p>';
  else {
    util = '<div class="table-wrap"><table><thead><tr><th>Exam</th><th>Room</th><th>Filled</th><th>Capacity</th><th>Utilization</th></tr></thead><tbody>';
    db.allocations.forEach(a => {
      const exam = db.exams.find(e => e.id === a.examId);
      a.rooms.forEach(rd => {
        const room = db.rooms.find(x => x.id === rd.roomId);
        if (!room) return;
        const filled = countFilled(rd.grid || []);
        const pct = Math.round((filled / room.capacity) * 100);
        util += `<tr>
          <td>${exam ? esc(exam.subject) : '-'}</td>
          <td>${esc(room.code)}</td>
          <td>${filled}</td>
          <td>${room.capacity}</td>
          <td><span class="badge ${pct>90?'badge-danger':pct>70?'badge-warning':'badge-success'}">${pct}%</span></td>
        </tr>`;
      });
    });
    util += '</tbody></table></div>';
  }
  document.getElementById('report-utilization').innerHTML = util;

  const allocatedIds = new Set();
  db.allocations.forEach(a => a.rooms.forEach(r => {
    (r.grid || []).forEach(row => row.forEach(cell => { if (cell) allocatedIds.add(cell.studentId); }));
  }));
  const unalloc = db.students.filter(s => !allocatedIds.has(s.id));
  document.getElementById('report-unallocated').innerHTML = unalloc.length === 0
    ? '<p style="color:var(--success);">All students appear in at least one plan.</p>'
    : `<ul style="padding-left:1.2rem;">${unalloc.map(s => `<li>${esc(s.roll)} — ${esc(s.name)} (${esc(s.course)})</li>`).join('')}</ul>`;
}

// ==================== DASHBOARD ====================
function renderDashboard() {
  const totalCap = db.rooms.reduce((s,r) => s + r.capacity, 0);
  const allocated = db.allocations.reduce((sum, a) =>
    sum + a.rooms.reduce((s, r) => s + countFilled(r.grid || []), 0), 0);

  document.getElementById('stats-grid').innerHTML = `
    <div class="stat-card"><div class="label">Students</div><div class="value">${db.students.length}</div></div>
    <div class="stat-card"><div class="label">Rooms</div><div class="value">${db.rooms.length}</div></div>
    <div class="stat-card"><div class="label">Capacity</div><div class="value">${totalCap}</div></div>
    <div class="stat-card"><div class="label">Exams</div><div class="value">${db.exams.length}</div></div>
    <div class="stat-card"><div class="label">Plans</div><div class="value">${db.allocations.length}</div></div>
    <div class="stat-card"><div class="label">Seats Assigned</div><div class="value">${allocated}</div></div>`;

  const recent = document.getElementById('recent-allocations');
  if (!db.allocations.length) {
    recent.innerHTML = '<p class="empty-state">No allocations yet. Use Smart Allocate.</p>';
  } else {
    recent.innerHTML = `<div class="table-wrap"><table><thead><tr><th>Exam</th><th>Date</th><th>Students</th><th>Rooms</th></tr></thead><tbody>
      ${db.allocations.slice().reverse().map(a => {
        const exam = db.exams.find(e => e.id === a.examId);
        const count = a.rooms.reduce((s,r) => s + countFilled(r.grid||[]), 0);
        return `<tr>
          <td><strong>${exam ? esc(exam.subject) : '?'}</strong></td>
          <td>${exam ? formatDate(exam.date) : '-'}</td>
          <td>${count}</td>
          <td>${a.rooms.length}</td>
        </tr>`;
      }).join('')}
    </tbody></table></div>`;
  }
}

// ==================== IMPORT ====================
function openImportModal() {
  document.getElementById('import-paste').value = '';
  document.getElementById('csv-file').value = '';
  openModal('import-modal');
}
function handleCSVFile(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => { document.getElementById('import-paste').value = ev.target.result; };
  reader.readAsText(file);
}
function parseImportData(text) {
  const lines = text.trim().split(/\r?\n/).filter(l => l.trim());
  const students = [];
  let start = 0;
  if (lines[0] && /roll|name|course/i.test(lines[0])) start = 1;
  for (let i = start; i < lines.length; i++) {
    let parts = lines[i].includes('\t') ? lines[i].split('\t') : lines[i].split(',');
    parts = parts.map(p => p.trim().replace(/^"|"$/g, ''));
    if (parts.length < 2) continue;
    const roll = parts[0] || '', name = parts[1] || '', course = parts[2] || 'Not Specified';
    let year = (parts[3] || '1').toString().replace(/[^0-9]/g, '') || '1';
    if (!['1','2','3','4'].includes(year)) year = '1';
    if (roll && name) students.push({roll, name, course, year});
  }
  return students;
}
function importStudents() {
  const text = document.getElementById('import-paste').value;
  if (!text.trim()) return alert('Paste data or upload CSV');
  const parsed = parseImportData(text);
  if (!parsed.length) return alert('No valid data found');
  const skip = document.getElementById('import-skip-duplicates').checked;
  let added = 0, skipped = 0;
  parsed.forEach(p => {
    const exists = db.students.some(s => s.roll.toLowerCase() === p.roll.toLowerCase());
    if (exists && skip) { skipped++; return; }
    if (exists) {
      const s = db.students.find(s => s.roll.toLowerCase() === p.roll.toLowerCase());
      Object.assign(s, {name: p.name, course: p.course, year: p.year});
      added++;
    } else {
      db.students.push({id: nextId(db.students), ...p});
      added++;
    }
  });
  saveDB(); closeModal('import-modal'); renderStudents(); renderDashboard();
  alert(`Import done!\nAdded/Updated: ${added}\nSkipped: ${skipped}`);
}

function esc(t) {
  if (!t) return '';
  const d = document.createElement('div');
  d.textContent = t;
  return d.innerHTML;
}

// INIT
// ==================== EXAM COMMAND CENTER ====================
function ccAllocation(examId){return (db.allocations||[]).find(a=>String(a.examId)===String(examId));}
function ccOccupied(rd){return (rd.grid||[]).reduce((n,row)=>n+row.filter(Boolean).length,0);}
function ccStudentsInRoom(rd){return (rd.grid||[]).flat().filter(Boolean).map(cell=>db.students.find(s=>s.id===cell.studentId)).filter(Boolean);}
function ccBlockedKey(examId,roomId){return `${examId}:${roomId}`;}
function ccBlockedSet(examId,roomId){db.commandCenter=db.commandCenter||{blockedSeats:{}};db.commandCenter.blockedSeats=db.commandCenter.blockedSeats||{};return new Set(db.commandCenter.blockedSeats[ccBlockedKey(examId,roomId)]||[]);}
function renderCommandCenter(){
 const examSel=document.getElementById('cc-exam');if(!examSel)return;const old=examSel.value;
 examSel.innerHTML=db.exams.map(e=>`<option value="${e.id}">${esc(e.subject)} • ${formatDate(e.date)}</option>`).join('');if(db.exams.some(e=>String(e.id)===old))examSel.value=old;
 const examId=examSel.value,alloc=ccAllocation(examId);const outage=document.getElementById('cc-outage-room'),oldOut=outage.value;
 outage.innerHTML=(alloc?.rooms||[]).map(rd=>{const r=db.rooms.find(x=>x.id===rd.roomId);return r?`<option value="${r.id}">${esc(r.code)} — ${esc(r.name)}</option>`:''}).join('');if([...outage.options].some(o=>o.value===oldOut))outage.value=oldOut;
 const twin=document.getElementById('cc-twin-room'),oldTwin=twin.value;twin.innerHTML=(alloc?.rooms||[]).map(rd=>{const r=db.rooms.find(x=>x.id===rd.roomId);return r?`<option value="${r.id}">${esc(r.code)} — ${esc(r.name)}</option>`:''}).join('');if([...twin.options].some(o=>o.value===oldTwin))twin.value=oldTwin;
 renderReadiness(examId);renderTwin();renderFairnessAudit(examId);
}
function renderReadiness(examId){const exam=db.exams.find(e=>String(e.id)===String(examId)),alloc=ccAllocation(examId);const checks=[];
 checks.push({ok:!!exam,label:'Exam details exist'});checks.push({ok:!!alloc,label:'Seating plan generated'});
 const students=alloc?new Set(alloc.rooms.flatMap(rd=>(rd.grid||[]).flat().filter(Boolean).map(c=>c.studentId))):new Set();checks.push({ok:!!alloc&&students.size>=db.students.length,label:`All registered students allocated (${students.size}/${db.students.length})`});
 checks.push({ok:!!alloc&&alloc.rooms.every(rd=>{const room=db.rooms.find(r=>r.id===rd.roomId);return room&&ccOccupied(rd)<=room.capacity}),label:'Room capacity respected'});
 checks.push({ok:!!exam&&!!exam.date&&!!exam.time,label:'Exam date and time set'});
 const score=checks.length?Math.round(checks.filter(x=>x.ok).length/checks.length*100):0;
 document.getElementById('cc-readiness').innerHTML=`<div class="stat-card"><div class="label">Readiness Score</div><div class="value" style="color:${score===100?'var(--success)':'var(--warning)'}">${score}%</div><small>${checks.filter(x=>x.ok).length}/${checks.length} checks passed</small></div><div class="stat-card"><div class="label">Exam</div><div class="value" style="font-size:1.1rem">${esc(exam?.subject||'Select exam')}</div><small>${exam?esc(formatDate(exam.date)+' • '+exam.time):'No exam selected'}</small></div><div class="stat-card"><div class="label">Assigned Students</div><div class="value">${students.size}</div><small>Students found in seating map</small></div><div class="stat-card"><div class="label">Rooms in Plan</div><div class="value">${alloc?.rooms.length||0}</div><small>Rooms selected for this exam</small></div>`;
 document.getElementById('cc-checklist').innerHTML=checks.map(c=>`<div class="check-row"><span class="check-icon" style="color:${c.ok?'var(--success)':'var(--danger)'}">${c.ok?'✓':'!'}</span><div>${esc(c.label)}</div></div>`).join('')||'<p class="empty-state">Select an exam to see checks.</p>';
}
function renderTwin(){const examId=document.getElementById('cc-exam')?.value,roomId=document.getElementById('cc-twin-room')?.value,alloc=ccAllocation(examId),rd=alloc?.rooms.find(x=>String(x.roomId)===String(roomId)),room=db.rooms.find(r=>String(r.id)===String(roomId)),map=document.getElementById('cc-twin-map');if(!map)return;
 if(!rd||!room){map.innerHTML='<p class="empty-state">Create an exam and seating plan to preview the hall.</p>';return;}
 const blocked=ccBlockedSet(examId,roomId);let html=`<div class="twin-map" style="grid-template-columns:repeat(${room.cols},62px)">`;
 for(let r=0;r<room.rows;r++)for(let c=0;c<room.cols;c++){const key=`${r}-${c}`,cell=rd.grid?.[r]?.[c],student=cell&&db.students.find(st=>st.id===cell.studentId),isBlocked=blocked.has(key);html+=`<button class="twin-seat ${isBlocked?'blocked':cell?'occupied':''}" onclick="inspectTwinSeat(${r},${c})" title="Row ${r+1}, Column ${c+1}"><span class="seat-label">R${r+1} C${c+1}</span><span class="seat-name">${isBlocked?'BLOCKED':student?esc(student.roll):'Empty'}</span></button>`;}
 html+='</div>';map.innerHTML=html;document.getElementById('cc-twin-detail').textContent=`${room.code}: ${ccOccupied(rd)} occupied / ${room.capacity} seats. Click any seat to inspect or toggle simulation block.`;
}
function inspectTwinSeat(r,c){const examId=document.getElementById('cc-exam').value,roomId=document.getElementById('cc-twin-room').value,alloc=ccAllocation(examId),rd=alloc?.rooms.find(x=>String(x.roomId)===String(roomId)),room=db.rooms.find(x=>String(x.id)===String(roomId));if(!rd||!room)return;const key=`${r}-${c}`,blocked=ccBlockedSet(examId,roomId),cell=rd.grid?.[r]?.[c],student=cell&&db.students.find(st=>st.id===cell.studentId);const detail=document.getElementById('cc-twin-detail');if(!student&&!blocked.has(key)){blocked.add(key);db.commandCenter.blockedSeats[ccBlockedKey(examId,roomId)]=[...blocked];saveDB();renderTwin();detail.textContent=`Simulation only: Row ${r+1}, Column ${c+1} marked blocked. Saved seating plan is unchanged.`;return;}if(blocked.has(key)){blocked.delete(key);db.commandCenter.blockedSeats[ccBlockedKey(examId,roomId)]=[...blocked];saveDB();renderTwin();detail.textContent=`Simulation only: Row ${r+1}, Column ${c+1} unblocked. Saved seating plan is unchanged.`;return;}detail.innerHTML=student?`<strong>${esc(student.name)}</strong> • ${esc(student.roll)}<br>${esc(student.course)}<br>Seat position: Row ${r+1}, Column ${c+1}`:`Seat position: Row ${r+1}, Column ${c+1} — Empty`;
}
function renderFairnessAudit(examId){const alloc=ccAllocation(examId);let same=0,pairs=0,filled=0,capacity=0,empty=0,roomCount=0;if(alloc)alloc.rooms.forEach(rd=>{const room=db.rooms.find(r=>r.id===rd.roomId);if(!room)return;roomCount++;capacity+=room.capacity;filled+=ccOccupied(rd);empty+=Math.max(0,room.capacity-ccOccupied(rd));(rd.grid||[]).forEach(row=>row.forEach((cell,c)=>{if(!cell||!row[c+1])return;const a=db.students.find(s=>s.id===cell.studentId),b=db.students.find(s=>s.id===row[c+1].studentId);if(a&&b){pairs++;if((a.course||'').toLowerCase()===(b.course||'').toLowerCase())same++;}}));});const sep=pairs?Math.round((1-same/pairs)*100):100,util=capacity?Math.round(filled/capacity*100):0;
 document.getElementById('cc-audit').innerHTML=alloc?`<div class="audit-grid"><div class="audit-metric">Horizontal same-course pairs<strong>${same}</strong><small>Pairs checked: ${pairs}</small></div><div class="audit-metric">Neighbor separation<strong>${sep}%</strong><small>Only horizontal neighbors measured</small></div><div class="audit-metric">Seat utilization<strong>${util}%</strong><small>${filled} occupied of ${capacity}</small></div><div class="audit-metric">Unused seats<strong>${empty}</strong><small>${roomCount} room(s) in allocation</small></div></div><p class="muted" style="margin-top:.75rem">Audit is descriptive; it does not guarantee fairness or prevent misconduct.</p>`:'<p class="empty-state">Generate a seating plan to audit its allocation.</p>';
}
let ccLastSimulation=null;
function simulateOutage(){const examId=document.getElementById('cc-exam').value,roomId=document.getElementById('cc-outage-room').value,alloc=ccAllocation(examId),out=document.getElementById('cc-sim-result'),apply=document.getElementById('cc-apply-btn');if(!alloc||!roomId){out.innerHTML='<div class="alert alert-warning">Choose an exam with an existing allocation and a room.</div>';apply.disabled=true;return;}const failed=alloc.rooms.find(rd=>String(rd.roomId)===String(roomId)),failedRoom=db.rooms.find(r=>String(r.id)===String(roomId));if(!failed||!failedRoom){out.innerHTML='<div class="alert alert-warning">Could not find selected room in the saved plan.</div>';apply.disabled=true;return;}
 const displaced=ccStudentsInRoom(failed).length,remainingRooms=alloc.rooms.filter(rd=>String(rd.roomId)!==String(roomId)),free=remainingRooms.reduce((sum,rd)=>{const room=db.rooms.find(r=>r.id===rd.roomId);return sum+(room?room.capacity-ccOccupied(rd):0)},0),blockedTotal=remainingRooms.reduce((sum,rd)=>sum+ccBlockedSet(examId,rd.roomId).size,0),effectiveFree=Math.max(0,free-blockedTotal),can=displaced<=effectiveFree;ccLastSimulation={examId,roomId,displaced,remainingRooms,can};apply.disabled=!can||displaced===0;
 out.innerHTML=`<div class="alert ${can?'alert-success':'alert-warning'}"><strong>${can?'Recovery feasible':'Insufficient free seats'}</strong><br>Unavailable room: ${esc(failedRoom.code)}<br>Students displaced: ${displaced}<br>Available capacity in other selected rooms: ${effectiveFree}<br>${can?'Recovery can preserve students already seated in other rooms.':'Select additional rooms in a new allocation to recover everyone.'}</div>`;
}
function applyOutageRecovery(){const sim=ccLastSimulation;if(!sim||!sim.can)return alert('Run a feasible simulation first.');const old=ccAllocation(sim.examId);if(!old)return;const snapshot=JSON.parse(JSON.stringify(old));const failed=old.rooms.find(rd=>String(rd.roomId)===String(sim.roomId));const displaced=ccStudentsInRoom(failed);const rooms=old.rooms.filter(rd=>String(rd.roomId)!==String(sim.roomId));let placed=0;
 // Keep all seats in unaffected rooms unchanged; place displaced students into their remaining empty cells.
 for(const student of displaced){let done=false;for(const rd of rooms){const room=db.rooms.find(r=>r.id===rd.roomId);const blocked=ccBlockedSet(sim.examId,rd.roomId);for(let r=0;r<room.rows&&!done;r++)for(let c=0;c<room.cols&&!done;c++){if(blocked.has(`${r}-${c}`))continue;if(!rd.grid[r][c]){rd.grid[r][c]={studentId:student.id};done=true;placed++;}}if(done)break;}}
 if(placed!==displaced.length){alert('Recovery could not place all students. Saved plan remains unchanged.');return;}
 old.rooms=rooms;db.history=db.history||[];db.history.push({examId:sim.examId,at:new Date().toISOString(),previous:snapshot});db.allocations=db.allocations.filter(a=>String(a.examId)!==String(sim.examId));db.allocations.push(old);saveDB();ccLastSimulation=null;document.getElementById('cc-sim-result').innerHTML=`<div class="alert alert-success">Recovery applied. ${placed} displaced students were reassigned. Original plan is available in Allocation History.</div>`;document.getElementById('cc-apply-btn').disabled=true;renderCommandCenter();renderIntelligence();renderPlans();renderDashboard();
}

// ==================== SIGNATURE: HALL RADAR / PALETTE / BACKUP ====================
const rdStu=id=>db.students.find(s=>s.id===id);
function rdRisk(g,r,c){const m=g[r]?.[c];if(!m)return -1;const a=rdStu(m.studentId);let n=0;for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){if(!dr&&!dc)continue;const o=g[r+dr]?.[c+dc];if(!o)continue;const b=rdStu(o.studentId);if(a&&b&&(a.course||'').toLowerCase()===(b.course||'').toLowerCase())n+=dr===0?1.5:1}return n}
function rdTotal(g){let t=0;g.forEach((row,r)=>row.forEach((_,c)=>{const v=rdRisk(g,r,c);if(v>0)t+=v}));return t}
function renderRadar(){const ex=document.getElementById('rd-exam'),keep=ex.value;ex.innerHTML=db.exams.map(e=>`<option value="${e.id}">${esc(e.subject)} — ${esc(e.date)}</option>`).join('');if(keep)ex.value=keep;const al=ccAllocation(ex.value),rs=document.getElementById('rd-room');rs.innerHTML=(al?.rooms||[]).map(rd=>{const rm=db.rooms.find(r=>r.id===rd.roomId);return`<option value="${rd.roomId}">${esc(rm?rm.code:rd.roomId)}</option>`}).join('');renderRadarMap();rdTick()}
function renderRadarMap(){const ex=document.getElementById('rd-exam').value,rid=document.getElementById('rd-room').value,al=ccAllocation(ex),rd=al?.rooms.find(x=>String(x.roomId)===String(rid)),map=document.getElementById('rd-map'),st=document.getElementById('rd-stats');if(!rd){map.innerHTML='<div class="empty-state"><div class="icon">🛰️</div>Allocate this exam first to see its heatmap.</div>';st.innerHTML='';return}const g=rd.grid;let hot=0,risky=0,seats=0;const cols=g[0]?.length||1;map.innerHTML='<div class="rd-grid" style="grid-template-columns:repeat('+cols+',auto)">'+g.map((row,r)=>row.map((cell,c)=>{if(!cell)return`<div class="rd-cell" style="background:#f8fafc;color:#94a3b8">empty</div>`;const k=rdRisk(g,r,c),s=rdStu(cell.studentId);seats++;if(k>=3.5)hot++;else if(k>=2)risky++;const bg=k>=3.5?'#f87171':k>=2?'#fdba74':k>=1?'#fde68a':'#bbf7d0';return`<div class="rd-cell" style="background:${bg}" title="${esc(s?.course||'')} • risk ${k}"><b>${String.fromCharCode(65+r)}${c+1}</b><span style="max-width:58px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc((s?.name||'?').split(' ')[0])}</span></div>`}).join('')).join('')+'</div>';const score=seats?Math.max(0,Math.round(100-(hot*100+risky*45)/seats)):100;st.innerHTML=`<div class="audit-metric">Hall Safety Score<strong>${score}/100</strong></div><div class="audit-metric">Hot seats<strong>${hot}</strong></div><div class="audit-metric">Risky seats<strong>${risky}</strong></div><div class="audit-metric">Seated<strong>${seats}</strong></div>`}
function healRoom(){const ex=document.getElementById('rd-exam').value,rid=document.getElementById('rd-room').value,al=ccAllocation(ex),rd=al?.rooms.find(x=>String(x.roomId)===String(rid));if(!rd)return alert('Allocate this exam first.');const snap=JSON.parse(JSON.stringify(al)),g=rd.grid,before=rdTotal(g);let swaps=0;for(let r=0;r<g.length;r++)for(let c=0;c<g[0].length;c++){if(rdRisk(g,r,c)<2)continue;let done=false;for(let r2=0;r2<g.length&&!done;r2++)for(let c2=0;c2<g[0].length&&!done;c2++){if(r2===r&&c2===c)continue;const t=rdTotal(g);[g[r][c],g[r2][c2]]=[g[r2][c2],g[r][c]];if(rdTotal(g)<t){swaps++;done=true}else[g[r][c],g[r2][c2]]=[g[r2][c2],g[r][c]]}}if(!swaps)return alert('No better arrangement found — this room is already as safe as it can be.');db.history=db.history||[];db.history.push({examId:ex,at:new Date().toISOString(),previous:snap});saveDB();renderRadarMap();alert(`Healed: ${swaps} swaps. Risk points ${before} → ${rdTotal(g)}.`)}
let rdAnnounceMsg={en:'Attention students. Entry to the examination hall is now open. Please carry your admit card and sit at your allotted seat.',start:'The examination has now started. Please begin.',15:'Fifteen minutes remaining. Please check your answer sheets.',stop:'Time is up. Pens down, please. Remain seated until papers are collected.'};
function announce(k){if(!window.speechSynthesis)return alert('Speech is not supported in this browser.');speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(rdAnnounceMsg[k]);u.rate=.92;speechSynthesis.speak(u)}
function rdTick(){const clk=document.getElementById('rd-clock');if(!clk||!document.getElementById('page-radar').classList.contains('active'))return;const e=db.exams.find(x=>String(x.id)===String(document.getElementById('rd-exam').value));if(!e){clk.textContent='--:--:--';return}const st=new Date(e.date+'T'+e.time),en=new Date(+st+(+e.duration||180)*6e4),now=new Date();let tgt,ph,sub;if(now<new Date(+st-18e5)){tgt=new Date(+st-18e5);ph='Waiting';sub='until entry opens (30 min before start)'}else if(now<st){tgt=st;ph='Entry open';sub='until exam starts'}else if(now<new Date(+en-9e5)){tgt=new Date(+en-9e5);ph='Running';sub='until final 15 minutes'}else if(now<en){tgt=en;ph='Last 15 min';sub='until pens down'}else{clk.textContent='00:00:00';document.getElementById('rd-phase').textContent='Finished';document.getElementById('rd-clock-sub').textContent='This exam has ended.';return}let d=Math.max(0,Math.floor((tgt-now)/1e3));const p=n=>String(n).padStart(2,'0'),days=Math.floor(d/86400);d%=86400;clk.textContent=(days?days+'d ':'')+p(Math.floor(d/3600))+':'+p(Math.floor(d%3600/60))+':'+p(d%60);document.getElementById('rd-phase').textContent=ph;document.getElementById('rd-clock-sub').textContent=sub+' • '+e.subject}
setInterval(rdTick,1000);
(function(){const h=new Date().getHours(),e=document.getElementById('hero-hi');if(e)e.textContent=(h<12?'Good morning':h<17?'Good afternoon':'Good evening')+' 👋'})();
// Quick-jump command palette (Ctrl/Cmd+K)
const PAL_PAGES=[['dashboard','📊 Dashboard'],['students','👨‍🎓 Students'],['rooms','🏫 Rooms'],['exams','📝 Exams'],['allocate','⚡ Smart Allocate'],['plans','🗺️ Seating Maps'],['search','🔍 Find Seat'],['reports','📈 Reports'],['intelligence','🧠 Seating Intelligence'],['liveops','🎛️ Exam LiveOps'],['command','🚀 Command Center'],['radar','🛰️ Hall Radar']];
function openPalette(){if(document.body.classList.contains('locked'))return;const p=document.getElementById('pal');p.classList.add('show');const i=document.getElementById('pal-in');i.value='';palRender();i.focus()}
function closePalette(){document.getElementById('pal').classList.remove('show')}
function goPage(n){document.querySelector(`.nav-item[data-page="${n}"]`).click();closePalette()}
function palRender(){const q=document.getElementById('pal-in').value.trim().toLowerCase(),out=[];PAL_PAGES.filter(p=>!q||p[1].toLowerCase().includes(q)).slice(0,5).forEach(p=>out.push(`<div class="it" onclick="goPage('${p[0]}')">${p[1]}<small>Go to page</small></div>`));if(q)db.students.filter(s=>s.roll.toLowerCase().includes(q)||s.name.toLowerCase().includes(q)).slice(0,6).forEach(s=>{const seats=db.exams.map(e=>{const k=getExamSeat(e.id,s.id);return k?`${esc(e.subject)}: <b>${esc(k.room.code)} / ${k.seat}</b>`:''}).filter(Boolean).join(' • ');out.push(`<div class="it">${esc(s.name)} <small>${esc(s.roll)} • ${esc(s.course)}<br>${seats||'No seat allocated yet'}</small></div>`)});document.getElementById('pal-list').innerHTML=out.join('')||'<div class="it">No match</div>'}
document.body.insertAdjacentHTML('beforeend','<div id="pal" onclick="if(event.target.id===\'pal\')closePalette()"><div class="box"><input id="pal-in" placeholder="Type a page, student name or roll number…" oninput="palRender()"><div id="pal-list"></div></div></div>');
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openPalette()}if(e.key==='Escape')closePalette()});
function toggleTheme(){const d=document.body.dataset.theme==='dark'?'light':'dark';document.body.dataset.theme=d;try{localStorage.setItem('swTheme',d)}catch(e){}}
document.body.dataset.theme='light';
// Full backup / restore
function backupDB(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'}));a.download='seatwise-backup-'+new Date().toISOString().slice(0,10)+'.json';a.click()}
function restoreDB(ev){const f=ev.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);if(!d.students||!d.rooms||!d.exams)throw 0;if(!confirm('Replace ALL current data with this backup?'))return;db=Object.assign(db,d);saveDB();location.reload()}catch(x){alert('Not a valid SeatWise backup file.')}};r.readAsText(f)}

// ==================== ACCESS CONTROL (Admin vs Student) ====================
const gtH=t=>{let a=0xdeadbeef,b=0x41c6ce57;for(let i=0,c;i<t.length;i++){c=t.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909);b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909);return(4294967296*(2097151&b)+(a>>>0)).toString(36)};
const gt=id=>document.getElementById(id);let gtPIN=null;try{gtPIN=localStorage.getItem('swAdminPin')}catch(e){}
document.body.insertAdjacentHTML('beforeend',`<div id="gate"><div class="gbox"><h1>SeatWise</h1><p>Choose how you want to continue.</p>
<div class="gtabs"><button id="gt-s" class="on" onclick="gtTab('s')">🎓 Student</button><button id="gt-a" onclick="gtTab('a')">🔐 Admin</button></div>
<div id="gp-s"><input id="gt-roll" placeholder="Enter your roll number" onkeydown="if(event.key==='Enter')gtFind()"><button class="gbtn" onclick="gtFind()">Show my room</button><div class="gres" id="gt-res"></div></div>
<div id="gp-a" style="display:none"><input id="gt-pin" type="password" placeholder="${gtPIN?'Admin PIN':'Create an admin PIN (min 4 characters)'}" onkeydown="if(event.key==='Enter')gtAdmin()">${gtPIN?'':'<input id="gt-pin2" type="password" placeholder="Confirm PIN">'}<button class="gbtn" onclick="gtAdmin()">${gtPIN?'Unlock admin':'Create PIN & enter'}</button></div>
<div class="gmsg" id="gt-msg"></div></div></div>`);
function gtTab(t){gt('gp-s').style.display=t==='s'?'':'none';gt('gp-a').style.display=t==='a'?'':'none';gt('gt-s').className=t==='s'?'on':'';gt('gt-a').className=t==='a'?'on':'';gt('gt-msg').textContent=''}
function gtFind(){const q=gt('gt-roll').value.trim().toLowerCase(),o=gt('gt-res');gt('gt-msg').textContent='';o.innerHTML='';const st=db.students.find(s=>String(s.roll).toLowerCase()===q);if(!q||!st){gt('gt-msg').textContent='Roll number not found.';return}const rows=db.exams.map(e=>({e,k:getExamSeat(e.id,st.id)})).filter(x=>x.k);if(!rows.length){gt('gt-msg').textContent='No room has been allotted yet.';return}o.innerHTML=rows.map(x=>`<div class="r"><span>${esc(x.e.subject)} · ${esc(x.e.date)} ${esc(x.e.time)}</span><h2>Room ${esc(x.k.room.code)} · Seat ${esc(x.k.seat)}</h2></div>`).join('')}
function gtAdmin(){const p=gt('gt-pin').value,m=gt('gt-msg');if(!gtPIN){if(p.length<4)return m.textContent='Use at least 4 characters.';if(p!==gt('gt-pin2').value)return m.textContent='PINs do not match.';gtPIN=gtH('sw::'+p);try{localStorage.setItem('swAdminPin',gtPIN)}catch(e){}}else if(gtH('sw::'+p)!==gtPIN)return m.textContent='Wrong PIN.';document.body.classList.remove('locked')}
function gtChangePin(){const p=prompt('New admin PIN (min 4 characters)');if(!p)return;if(p.length<4)return alert('Use at least 4 characters.');gtPIN=gtH('sw::'+p);try{localStorage.setItem('swAdminPin',gtPIN)}catch(e){}alert('PIN changed.')}
function gtPortal(){const D={};db.students.forEach(st=>{const a=db.exams.map(e=>({e,k:getExamSeat(e.id,st.id)})).filter(x=>x.k).map(x=>({s:esc(x.e.subject),d:esc(x.e.date),t:esc(x.e.time),r:esc(x.k.room.code),c:esc(x.k.seat)}));if(a.length)D[String(st.roll).toLowerCase()]=a});
 const h='<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Find my room</title><style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:1rem;font-family:system-ui,sans-serif;background:linear-gradient(135deg,#0f766e,#0b3b38)}.b{background:#fff;border-radius:22px;padding:2rem;width:min(440px,100%)}h1{color:#0f766e;margin:0 0 1rem}input{width:100%;box-sizing:border-box;padding:.8rem 1rem;border:1.5px solid #cbd5e1;border-radius:12px;font-size:1rem;margin-bottom:.7rem}button{width:100%;border:0;background:#f97316;color:#fff;font-weight:800;font-size:1rem;padding:.85rem;border-radius:12px;cursor:pointer}.r{background:#f0fdfa;border:1px solid #99f6e4;border-radius:14px;padding:.9rem 1rem;margin-top:.7rem}.r span{display:block;color:#475569;font-size:.8rem}.r h2{color:#0f766e;margin:.2rem 0 0}</style></head><body><div class="b"><h1>Find my room</h1><input id="q" placeholder="Enter your roll number" onkeydown="if(event.key===\'Enter\')f()"><button onclick="f()">Show my room</button><div id="o"></div></div><scr'+'ipt>var D='+JSON.stringify(D).replace(/</g,'\\u003c')+';function f(){var a=D[document.getElementById("q").value.trim().toLowerCase()],o=document.getElementById("o");o.innerHTML=a?a.map(function(x){return\'<div class="r"><span>\'+x.s+" · "+x.d+" "+x.t+"</span><h2>Room "+x.r+" · Seat "+x.c+"</h2></div>"}).join(""):\'<div class="r">Roll number not found or no room allotted yet.</div>\'}<\/script></body></html>';
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([h],{type:'text/html'}));a.download='student-room-finder.html';a.click()}
(function(){const f=document.querySelector('.sidebar-footer .no-print');if(f)f.insertAdjacentHTML('beforeend','<button class="btn btn-outline btn-sm" style="color:var(--primary);border-color:var(--border)" onclick="gtPortal()">🎓 Student file</button><button class="btn btn-outline btn-sm" style="color:var(--primary);border-color:var(--border)" onclick="gtChangePin()">🔑 PIN</button><button class="btn btn-outline btn-sm" style="color:var(--primary);border-color:var(--border)" onclick="location.reload()">🔒 Lock</button>')})();

// ---- Student login (roll + name) and restricted dashboard ----
(function(){const box=document.querySelector('#gate .gbox');
box.insertAdjacentHTML('afterbegin','<div class="gside"><div><div class="gbrand">seatwise.</div><h2>Your exam day,<br><em>sorted.</em></h2><p>Students: log in to see your room and seat. Admins: manage everything securely.</p></div><small>Private · Offline · Nothing leaves this device</small></div>');
gt('gt-roll').placeholder='Roll number';
gt('gt-roll').insertAdjacentHTML('afterend','<input id="gt-name" placeholder="Full name (as registered)" onkeydown="if(event.key===\'Enter\')gtFind()">');
gt('gp-s').querySelector('button.gbtn').textContent='Log in as student';
const r=gt('gt-res');if(r)r.remove();
document.body.insertAdjacentHTML('beforeend','<div id="sdash"></div>')})();
function gtFind(){const q=gt('gt-roll').value.trim().toLowerCase(),n=gt('gt-name').value.trim().toLowerCase().replace(/\s+/g,' '),m=gt('gt-msg');if(!q||!n)return m.textContent='Enter both roll number and name.';const st=db.students.find(s=>String(s.roll).toLowerCase()===q);if(!st||String(st.name).trim().toLowerCase().replace(/\s+/g,' ')!==n)return m.textContent="These details don't match our records.";sdShow(st)}
function sdShow(st){const rows=db.exams.map(e=>({e,k:getExamSeat(e.id,st.id)})).filter(x=>x.k).sort((a,b)=>(a.e.date+a.e.time).localeCompare(b.e.date+b.e.time));
gt('sdash').innerHTML=`<div class="sd-top"><div class="sd-logo">seatwise.<span>Student portal</span></div><button onclick="location.reload()">Log out</button></div><div class="sd-wrap"><div class="sd-hero"><span>Welcome back</span><h1>Hi ${esc(String(st.name).split(' ')[0])} 👋</h1><p>${esc(st.roll)} · ${esc(st.course)}</p><div class="sd-pill">🔒 You can only see your own seating details</div></div>`+(rows.length?`<div class="sd-stats"><div><b>${rows.length}</b><small>exam${rows.length>1?'s':''} scheduled</small></div><div><b id="sd-next">—</b><small>until your next exam</small></div></div><div class="sd-grid">`+rows.map(x=>`<div class="sd-card" data-st="${esc(x.e.date)}T${esc(x.e.time)}"><div class="sd-sub">${esc(x.e.subject)}</div><div class="sd-when">📅 ${esc(x.e.date)} · 🕘 ${esc(x.e.time)}</div><div class="sd-room"><small>ROOM</small>${esc(x.k.room.code)}</div><div class="sd-seat"><small>SEAT</small>${esc(x.k.seat)}</div></div>`).join('')+`</div><div class="sd-tips"><b>Before you go</b><ul><li>Reach 30 minutes early</li><li>Carry your admit card and ID</li><li>Sit only on your allotted seat</li></ul></div>`:'<div class="sd-empty">🕒 No room has been allotted to you yet.<br>Please check again later.</div>')+'</div>';document.body.classList.add('student');sdTick()}
function sdTick(){const el=gt('sd-next');if(!el)return;const now=Date.now();let best=null;document.querySelectorAll('.sd-card').forEach(c=>{const t=new Date(c.dataset.st).getTime();if(t>now&&(!best||t<best))best=t});if(!best){el.textContent='Done';return}let d=Math.floor((best-now)/1e3);const dd=Math.floor(d/86400);d%=86400;const p=x=>String(x).padStart(2,'0');el.textContent=(dd?dd+'d ':'')+p(Math.floor(d/3600))+':'+p(Math.floor(d%3600/60))+':'+p(d%60)}
setInterval(sdTick,1000);

loadDB();
renderDashboard();
renderStudents();
renderRooms();
renderExams();
