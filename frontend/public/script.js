 const API_URL = 'http://localhost:3000/api/users';
    let editMode = false;

    // Fetch and display users
    async function fetchUsers() {
      try {
        document.getElementById('loading').classList.remove('hidden');
        const res = await fetch(API_URL);
        const users = await res.json();
        
        const tbody = document.getElementById('usersBody');
        tbody.innerHTML = users.map(user => `
          <tr class="border-b border-white/10 hover:bg-white/5 transition-colors">
            <td class="py-3 px-4">${user.id}</td>
            <td class="py-3 px-4 font-medium">${user.name}</td>
            <td class="py-3 px-4">${user.email}</td>
            <td class="py-3 px-4">
              <span class="px-3 py-1 rounded-full text-xs font-semibold ${
                user.role === 'admin' ? 'bg-purple-500/30 text-purple-200' : 
                user.role === 'moderator' ? 'bg-blue-500/30 text-blue-200' : 
                'bg-gray-500/30 text-gray-200'
              }">
                ${user.role}
              </span>
            </td>
            <td class="py-3 px-4">
              <span class="px-3 py-1 rounded-full text-xs font-semibold ${
                user.status === 'active' ? 'bg-green-500/30 text-green-200' : 
                user.status === 'suspended' ? 'bg-red-500/30 text-red-200' : 
                'bg-yellow-500/30 text-yellow-200'
              }">
                ${user.status}
              </span>
            </td>
            <td class="py-3 px-4">
              <button onclick="editUser(${user.id})" class="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded-lg text-sm mr-2 transition-colors">
                Edit
              </button>
              <button onclick="deleteUser(${user.id})" class="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-lg text-sm transition-colors">
                Delete
              </button>
            </td>
          </tr>
        `).join('');
        
        document.getElementById('loading').classList.add('hidden');
        document.getElementById('usersTable').classList.remove('hidden');
      } catch (err) {
        showError('Failed to fetch users. Make sure the backend server is running.');
        document.getElementById('loading').classList.add('hidden');
      }
    }

    // Add or update user
    document.getElementById('userForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const userId = document.getElementById('userId').value;
      const userData = {
        name: document.getElementById('name').value,
        email: document.getElementById('email').value,
        role: document.getElementById('role').value,
        status: document.getElementById('status').value
      };

      try {
        const url = editMode ? `${API_URL}/${userId}` : API_URL;
        const method = editMode ? 'PUT' : 'POST';
        
        const res = await fetch(url, {
          method,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(userData)
        });

        if (!res.ok) {
          const error = await res.json();
          console.error('Server error:', error);
          throw new Error(error.error || error.details || 'Failed to save user');
        }

        const result = await res.json();
        showSuccess(editMode ? 'User updated successfully!' : 'User added successfully!');
        resetForm();
        fetchUsers();
      } catch (err) {
        console.error('Error submitting form:', err);
        showError(err.message || 'An error occurred');
      }
    });

    // Edit user
    window.editUser = async (id) => {
      try {
        const res = await fetch(`${API_URL}/${id}`);
        const user = await res.json();
        
        document.getElementById('userId').value = user.id;
        document.getElementById('name').value = user.name;
        document.getElementById('email').value = user.email;
        document.getElementById('role').value = user.role;
        document.getElementById('status').value = user.status;
        
        document.getElementById('formTitle').textContent = 'Edit User';
        document.getElementById('submitBtn').textContent = 'Update User';
        document.getElementById('cancelBtn').classList.remove('hidden');
        editMode = true;
        
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } catch (err) {
        showError('Failed to load user data');
      }
    };

    // Delete user
    window.deleteUser = async (id) => {
      if (!confirm('Are you sure you want to delete this user?')) return;
      
      try {
        const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        
        if (!res.ok) throw new Error('Failed to delete user');
        
        showSuccess('User deleted successfully!');
        fetchUsers();
      } catch (err) {
        showError(err.message);
      }
    };

    // Cancel edit
    document.getElementById('cancelBtn').addEventListener('click', resetForm);

    function resetForm() {
      document.getElementById('userForm').reset();
      document.getElementById('userId').value = '';
      document.getElementById('formTitle').textContent = 'Add New User';
      document.getElementById('submitBtn').textContent = 'Add User';
      document.getElementById('cancelBtn').classList.add('hidden');
      editMode = false;
    }

    function showSuccess(msg) {
      const el = document.getElementById('success');
      el.textContent = msg;
      el.classList.remove('hidden');
      setTimeout(() => el.classList.add('hidden'), 3000);
    }

    function showError(msg) {
      const el = document.getElementById('error');
      el.textContent = msg;
      el.classList.remove('hidden');
      setTimeout(() => el.classList.add('hidden'), 5000);
    }

    // Initial load
    fetchUsers();