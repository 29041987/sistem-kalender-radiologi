const stepButtons = document.querySelectorAll('.step-btn');
const stepPanels = document.querySelectorAll('.step');

const loginForm = document.getElementById('loginForm');
const searchBtn = document.getElementById('searchBtn');
const searchInput = document.getElementById('patientSearch');
const searchResult = document.getElementById('searchResult');
const waitingForm = document.getElementById('waitingForm');
const waitingBody = document.getElementById('waitingBody');
const approvalList = document.getElementById('approvalList');
const approvedPatientSelect = document.getElementById('approvedPatient');
const calendarForm = document.getElementById('calendarForm');
const confirmation = document.getElementById('confirmation');

const sampleHistory = [
  { name: 'Nur Aisyah', lastVisit: '12 Jan 2026', modality: 'MRI' },
  { name: 'Ahmad Faiz', lastVisit: '26 Dis 2025', modality: 'CT Scan' },
];

const waitingList = [];

function showStep(stepNum) {
  stepButtons.forEach((btn) => btn.classList.toggle('active', btn.dataset.step === String(stepNum)));
  stepPanels.forEach((panel) => panel.classList.toggle('active', panel.id === `step-${stepNum}`));
}

stepButtons.forEach((btn) => {
  btn.addEventListener('click', () => showStep(btn.dataset.step));
});

document.querySelectorAll('.next-btn').forEach((btn) => {
  btn.addEventListener('click', () => showStep(btn.dataset.next));
});

loginForm.addEventListener('submit', (e) => {
  e.preventDefault();
  showStep(2);
});

searchBtn.addEventListener('click', () => {
  const keyword = searchInput.value.trim().toLowerCase();
  if (!keyword) {
    searchResult.textContent = 'Sila masukkan nama pesakit.';
    return;
  }

  const found = sampleHistory.find((patient) => patient.name.toLowerCase().includes(keyword));
  if (found) {
    searchResult.innerHTML = `Pesakit dijumpai: <strong>${found.name}</strong> (Temujanji terakhir: ${found.lastVisit}, ${found.modality}).`;
  } else {
    searchResult.textContent = 'Tiada rekod lama. Boleh teruskan pesakit baharu ke waiting list.';
  }
});

function refreshWaitingTable() {
  waitingBody.innerHTML = '';
  waitingList.forEach((item, index) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${item.name}</td>
      <td>${item.mrn}</td>
      <td><span class="badge">${item.formCollected}</span></td>
      <td>${item.approved ? 'Diluluskan' : 'Menunggu'}</td>
    `;
    waitingBody.appendChild(row);

    if (index === waitingList.length - 1) {
      document.getElementById('wlName').value = item.name;
    }
  });
}

function refreshApprovalList() {
  approvalList.innerHTML = '';
  waitingList.forEach((item, index) => {
    const wrapper = document.createElement('div');
    wrapper.className = 'inline';
    wrapper.style.marginBottom = '0.6rem';

    const label = document.createElement('div');
    label.textContent = `${item.name} (${item.mrn}) - Borang: ${item.formCollected}`;
    label.style.flex = '1';

    const approveBtn = document.createElement('button');
    approveBtn.textContent = item.approved ? 'Sudah Diluluskan' : 'Luluskan';
    approveBtn.disabled = item.approved;
    approveBtn.addEventListener('click', () => {
      waitingList[index].approved = true;
      refreshWaitingTable();
      refreshApprovalList();
      refreshApprovedPatientSelect();
    });

    wrapper.append(label, approveBtn);
    approvalList.appendChild(wrapper);
  });

  if (!waitingList.length) {
    approvalList.textContent = 'Tiada pesakit dalam waiting list.';
  }
}

function refreshApprovedPatientSelect() {
  approvedPatientSelect.innerHTML = '<option value="">-- Pilih pesakit diluluskan --</option>';
  waitingList
    .filter((item) => item.approved)
    .forEach((item) => {
      const option = document.createElement('option');
      option.value = item.name;
      option.textContent = `${item.name} (${item.mrn})`;
      approvedPatientSelect.appendChild(option);
    });
}

waitingForm.addEventListener('submit', (e) => {
  e.preventDefault();

  waitingList.push({
    name: document.getElementById('wlName').value.trim(),
    mrn: document.getElementById('wlMrn').value.trim(),
    formCollected: document.getElementById('formCollected').value,
    approved: false,
  });

  waitingForm.reset();
  refreshWaitingTable();
  refreshApprovalList();
});

calendarForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const patient = approvedPatientSelect.value;
  const modality = document.getElementById('modality').value;
  const slot = document.getElementById('availableSlot').value;

  confirmation.innerHTML = `Temujanji disahkan untuk <strong>${patient}</strong> | Modaliti: <strong>${modality}</strong> | Slot: <strong>${slot}</strong>.`;
});

refreshWaitingTable();
refreshApprovalList();
refreshApprovedPatientSelect();
