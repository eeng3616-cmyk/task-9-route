document.addEventListener("DOMContentLoaded", function () {
  const modal = document.getElementById("contactModal");
  const nameInput = document.getElementById("nameInput");
  const phoneInput = document.getElementById("phoneInput");
  const emailInput = document.getElementById("emailInput");
  const groupInput = document.getElementById("groupInput");
  const cards = document.getElementById("cards");
  const noData = document.getElementById("noData");
  const searchInput = document.querySelector(".search");
  const totalCount = document.getElementById("totalCount");
  const favoriteCount = document.getElementById("favoriteCount");
  const emergencyCount = document.getElementById("emergencyCount");
  const photoInput = document.getElementById("photoInput");
  const avatarCircle = document.getElementById("avatarCircle");
  const favList = document.getElementById("favList");
  const emgList = document.getElementById("emgList");

  let contacts = JSON.parse(localStorage.getItem("contacts")) || [];
  let currentEditId = null;
  let currentImage = "";

  window.openModal = function () {
    currentEditId = null;
    clearForm();
    modal.style.display = "flex";
  };

  window.closeModal = function () {
    modal.style.display = "none";
    clearForm();
    currentEditId = null;
  };

  window.triggerPhotoInput = function () {
    photoInput.click();
  };
  window.handlePhotoChange = function (event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = function (e) {
      currentImage = e.target.result;

      avatarCircle.innerHTML = `
      <img src="${currentImage}" alt="Avatar">
    `;
    };

    reader.readAsDataURL(file);
  };
  photoInput.addEventListener("change", handlePhotoChange);

  window.saveContact = function () {
    const name = nameInput.value.trim();
    const phone = phoneInput.value.trim();
    const email = emailInput.value.trim();

    if (name === "" || phone === "") {
      Swal.fire("Error", "Name and phone are required", "error");
      return;
    }

    if (currentEditId !== null) {
      for (let i = 0; i < contacts.length; i++) {
        if (contacts[i].id === currentEditId) {
          contacts[i].name = name;
          contacts[i].phone = phone;
          contacts[i].email = email;
          contacts[i].group = groupInput.value;
          contacts[i].image = currentImage;
        }
      }
    } else {
      contacts.push({
        id: Date.now(),
        name,
        phone,
        email,
        group: groupInput.value,
        image: currentImage,
        favorite: false,
        emergency: false,
      });
    }

    saveAndRender();
    modal.style.display = "none";
  };

  function displayContacts(list = contacts) {
    cards.innerHTML = "";

    if (list.length === 0) {
      noData.style.display = "block";
      return;
    } else {
      noData.style.display = "none";
    }

    list.forEach((contact) => {
      const firstLetter = contact.name.charAt(0).toUpperCase();

      cards.innerHTML += `
      <div class="contact-card">

        <!-- Header -->
        <div class="card-header">
          <div class="avatar">
            ${contact.image ? `<img src="${contact.image}" />` : firstLetter}
          </div>

          <div>
            <h4>${contact.name}</h4>
            <p class="phone">${contact.phone}</p>
          </div>
        </div>

        <!-- Email -->
        ${
          contact.email
            ? `
        <div class="info email">
          <i class="fa-solid fa-envelope"></i>
          <span>${contact.email}</span>
        </div>`
            : ""
        }

        <!-- Group / Emergency -->
        <div class="tags">
          ${
            contact.group
              ? `<span class="tag family">${contact.group}</span>`
              : ""
          }
          ${
            contact.emergency
              ? `<span class="tag emergency">Emergency</span>`
              : ""
          }
        </div>

        <!-- Actions -->
        <div class="actions">
          <div class="left">
            <button class="icon-btn star ${contact.favorite ? "active" : ""}"
              onclick="toggleFavorite(${contact.id})">
              <i class="fa-solid fa-star"></i>
            </button>

            <button class="icon-btn heart ${contact.emergency ? "active" : ""}"
              onclick="toggleEmergency(${contact.id})">
              <i class="fa-solid fa-heart"></i>
            </button>
          </div>

          <div class="right">
            <button class="icon-btn"
              onclick="editContact(${contact.id})">
              <i class="fa-solid fa-pen"></i>
            </button>

            <button class="icon-btn delete"
              onclick="deleteContact(${contact.id})">
              <i class="fa-solid fa-trash"></i>
            </button>
          </div>
        </div>

      </div>
    `;
    });
  }

  window.editContact = function (id) {
    for (let i = 0; i < contacts.length; i++) {
      if (contacts[i].id === id) {
        nameInput.value = contacts[i].name;
        phoneInput.value = contacts[i].phone;
        emailInput.value = contacts[i].email;
        groupInput.value = contacts[i].group || "";

        currentImage = contacts[i].image || "";
        avatarCircle.innerHTML = currentImage
          ? `<img src="${currentImage}">`
          : `<i class="fa-solid fa-user"></i>`;

        currentEditId = id;
        modal.style.display = "flex";
      }
    }
  };

  window.deleteContact = function (id) {
    Swal.fire({
      title: "Delete contact?",
      text: "This action cannot be undone",
      icon: "warning",
      showCancelButton: true,
    }).then(function (result) {
      if (result.isConfirmed) {
        let newContacts = [];

        for (let i = 0; i < contacts.length; i++) {
          if (contacts[i].id !== id) {
            newContacts.push(contacts[i]);
          }
        }

        contacts = newContacts;

        localStorage.setItem("contacts", JSON.stringify(contacts));
        displayContacts();
        updateStats();
        renderFavorites();
        renderEmergency();
      }
    });
  };

  window.searchContacts = function () {
    let value = searchInput.value;
    let result = [];

    for (let i = 0; i < contacts.length; i++) {
      if (
        contacts[i].name.indexOf(value) != -1 ||
        contacts[i].phone.indexOf(value) != -1
      ) {
        result.push(contacts[i]);
      }
    }

    displayContacts(result);
  };

  window.toggleFavorite = function (id) {
    for (let i = 0; i < contacts.length; i++) {
      if (contacts[i].id === id) {
        contacts[i].favorite = !contacts[i].favorite;
      }
    }
    saveAndRender();
  };

  window.toggleEmergency = function (id) {
    for (let i = 0; i < contacts.length; i++) {
      if (contacts[i].id === id) {
        contacts[i].emergency = !contacts[i].emergency;
      }
    }
    saveAndRender();
  };

  function saveAndRender() {
    localStorage.setItem("contacts", JSON.stringify(contacts));
    updateStats();
    displayContacts();
    renderFavorites();
    renderEmergency();
  }

  function updateStats() {
    totalCount.textContent = contacts.length;
    favoriteCount.textContent = contacts.filter((c) => c.favorite).length;
    emergencyCount.textContent = contacts.filter((c) => c.emergency).length;
  }

  function clearForm() {
    nameInput.value = "";
    phoneInput.value = "";
    emailInput.value = "";
    groupInput.value = "";
    currentImage = "";
    avatarCircle.innerHTML = `<i class="fa-solid fa-user"></i>`;
  }
  function renderFavorites() {
    favList.innerHTML = "";

    const favs = contacts.filter((c) => c.favorite);

    if (favs.length === 0) {
      favList.innerHTML = "<p>No favorites yet</p>";
      return;
    }

    favs.forEach((c) => {
      favList.innerHTML += `
      <div class="mini-card">
        <strong>${c.name}</strong>
        <p>${c.phone}</p>
      </div>
    `;
    });
  }

  function renderEmergency() {
    emgList.innerHTML = "";

    const emgs = contacts.filter((c) => c.emergency);

    if (emgs.length === 0) {
      emgList.innerHTML = "<p>No emergency contacts</p>";
      return;
    }

    emgs.forEach((c) => {
      emgList.innerHTML += `
      <div class="mini-card">
        <strong>${c.name}</strong>
        <p>${c.phone}</p>
      </div>
    `;
    });
  }

  displayContacts();
  updateStats();
  renderFavorites();
  renderEmergency();
});
