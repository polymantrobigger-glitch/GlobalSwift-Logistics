/* global authFetch, showMessage, getUser, logout */

document.addEventListener('DOMContentLoaded', () => {
  const authForm = document.getElementById('authForm');
  const registerForm = document.getElementById('registerForm');
  const quickTrackForm = document.getElementById('quickTrackForm');
  const trackForm = document.getElementById('trackForm');
  const shipmentForm = document.getElementById('shipmentForm');
  const statusForm = document.getElementById('statusForm');

  if (authForm) {
    authForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const message = document.getElementById('authMessage');
      try {
        const payload = Object.fromEntries(new FormData(authForm).entries());
        const data = await authFetch('/auth/login', { method: 'POST', body: JSON.stringify(payload) });
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        window.location.href = data.user.role === 'admin' ? '/admin.html' : '/dashboard.html';
      } catch (error) {
        showMessage(message, error.message);
      }
    });
  }

  if (registerForm) {
    registerForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const message = document.getElementById('registerMessage');
      try {
        const payload = Object.fromEntries(new FormData(registerForm).entries());
        const data = await authFetch('/auth/register', { method: 'POST', body: JSON.stringify(payload) });
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        window.location.href = '/dashboard.html';
      } catch (error) {
        showMessage(message, error.message);
      }
    });
  }

  if (quickTrackForm) {
    quickTrackForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const trackingNumber = document.getElementById('quickTracking').value;
      window.location.href = `/track.html?trackingNumber=${encodeURIComponent(trackingNumber)}`;
    });
  }

  const doTrack = async (trackingNumber) => {
    const result = document.getElementById('trackingResult');
    const loader = document.getElementById('trackLoader');
    if (loader) loader.classList.add('show');
    try {
      const data = await authFetch(`/shipments/${trackingNumber}`, { method: 'GET' });
      if (result) {
        const timeline = data.trackingHistory
          .map(
            (entry) => `<div class="timeline-item"><strong>${entry.status}</strong><p>${entry.description}</p><small>${entry.location} • ${new Date(entry.timestamp).toLocaleString()}</small></div>`
          )
          .join('');
        result.innerHTML = `
          <h3>Tracking #${data.trackingNumber}</h3>
          <p><strong>Sender:</strong> ${data.sender.name}, ${data.sender.country}</p>
          <p><strong>Receiver:</strong> ${data.receiver.name}, ${data.receiver.country}</p>
          <p><strong>Status:</strong> <span class="status">${data.status}</span></p>
          <p><strong>Current Location:</strong> ${data.currentLocation}</p>
          <p><strong>Estimated Delivery:</strong> ${new Date(data.estimatedDelivery).toDateString()}</p>
          <div class="timeline">${timeline}</div>
        `;
      }
    } catch (error) {
      showMessage(result, error.message);
    } finally {
      if (loader) loader.classList.remove('show');
    }
  };

  if (trackForm) {
    const params = new URLSearchParams(window.location.search);
    const prefill = params.get('trackingNumber');
    if (prefill) {
      document.getElementById('trackingNumber').value = prefill;
      doTrack(prefill);
    }
    trackForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      await doTrack(document.getElementById('trackingNumber').value.trim());
    });
  }

  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) logoutBtn.addEventListener('click', logout);

  const protectPage = (adminOnly = false) => {
    const user = getUser();
    if (!user) {
      window.location.href = '/login.html';
      return null;
    }
    if (adminOnly && user.role !== 'admin') {
      window.location.href = '/dashboard.html';
      return null;
    }
    return user;
  };

  const renderShipments = async () => {
    const tableBody = document.getElementById('shipmentRows');
    if (!tableBody) return;
    try {
      const shipments = await authFetch('/shipments/my');
      tableBody.innerHTML = shipments
        .map(
          (item) => `<tr><td>${item.trackingNumber}</td><td>${item.receiver.name}</td><td>${item.shippingType}</td><td>${item.status}</td><td>${item.currentLocation}</td></tr>`
        )
        .join('');
    } catch (error) {
      tableBody.innerHTML = `<tr><td colspan="5">${error.message}</td></tr>`;
    }
  };

  if (shipmentForm) {
    const user = protectPage(false);
    if (!user) return;
    renderShipments();
    shipmentForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const message = document.getElementById('shipmentMessage');
      const loader = document.getElementById('shipmentLoader');
      loader.classList.add('show');
      try {
        const payload = {
          sender: {
            name: shipmentForm.senderName.value,
            address: shipmentForm.senderAddress.value,
            country: shipmentForm.senderCountry.value,
          },
          receiver: {
            name: shipmentForm.receiverName.value,
            address: shipmentForm.receiverAddress.value,
            country: shipmentForm.receiverCountry.value,
          },
          weight: Number(shipmentForm.weight.value),
          shippingType: shipmentForm.shippingType.value,
        };
        const data = await authFetch('/shipments/create', { method: 'POST', body: JSON.stringify(payload) });
        showMessage(message, `${data.message} ${data.emailSimulation}`, 'success');
        shipmentForm.reset();
        renderShipments();
      } catch (error) {
        showMessage(message, error.message);
      } finally {
        loader.classList.remove('show');
      }
    });
  }

  const renderAdminData = async () => {
    const usersEl = document.getElementById('userRows');
    const shipmentsEl = document.getElementById('adminShipmentRows');
    const statsEl = document.getElementById('statsGrid');
    try {
      const [users, shipments, stats] = await Promise.all([
        authFetch('/admin/users'),
        authFetch('/admin/shipments'),
        authFetch('/admin/stats'),
      ]);

      if (statsEl) {
        statsEl.innerHTML = `
          <div class="card"><h4>Total Users</h4><p>${stats.users}</p></div>
          <div class="card"><h4>Total Shipments</h4><p>${stats.shipments}</p></div>
          <div class="card"><h4>Delivered</h4><p>${stats.delivered}</p></div>
          <div class="card"><h4>In Transit</h4><p>${stats.inTransit}</p></div>
        `;
      }

      usersEl.innerHTML = users
        .map(
          (u) => `<tr><td>${u.name}</td><td>${u.email}</td><td>${u.role}</td><td><button class="btn btn-secondary make-admin" data-id="${u._id}">Make Admin</button></td></tr>`
        )
        .join('');

      shipmentsEl.innerHTML = shipments
        .map(
          (s) => `<tr><td>${s.trackingNumber}</td><td>${s.user?.email || 'n/a'}</td><td>${s.status}</td><td>${s.currentLocation}</td><td><button class="btn btn-danger delete-shipment" data-id="${s._id}">Delete</button></td></tr>`
        )
        .join('');

      document.querySelectorAll('.make-admin').forEach((btn) => {
        btn.addEventListener('click', async () => {
          await authFetch(`/admin/users/${btn.dataset.id}/make-admin`, { method: 'PATCH' });
          renderAdminData();
        });
      });
      document.querySelectorAll('.delete-shipment').forEach((btn) => {
        btn.addEventListener('click', async () => {
          await authFetch(`/admin/shipments/${btn.dataset.id}`, { method: 'DELETE' });
          renderAdminData();
        });
      });
    } catch (error) {
      if (usersEl) usersEl.innerHTML = `<tr><td colspan="4">${error.message}</td></tr>`;
    }
  };

  if (statusForm) {
    const user = protectPage(true);
    if (!user) return;
    renderAdminData();
    statusForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const message = document.getElementById('adminMessage');
      try {
        const payload = Object.fromEntries(new FormData(statusForm).entries());
        await authFetch('/admin/update-status', { method: 'PATCH', body: JSON.stringify(payload) });
        showMessage(message, 'Shipment status updated.', 'success');
        renderAdminData();
      } catch (error) {
        showMessage(message, error.message);
      }
    });
  }
});
