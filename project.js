 //global variable

    let currentUser = null;

    //dom elements
    const signInText = document.querySelector(".login-form h1");
    const signInButton = document.querySelector(".login-form .sign-in-button");
    const bottomText = document.getElementById("left-bottom-text");

    // Get input fields
    const loginInputs = document.querySelectorAll(".login-form .username");
    const loginEmail = loginInputs[0];   // Username
    const loginPassword = loginInputs[1]; // Password


    // TOGGLE SIGN IN / SIGN UP

    function addSignupListener() {
      const switchToSignup = document.getElementById("switchToSignup");
      if (!switchToSignup) return;
      switchToSignup.addEventListener("click", function () {
        signInText.textContent = "Sign Up";
        signInButton.textContent = "Sign Up";
        bottomText.innerHTML = 'Already have an account? <span id="switchToSignin">Sign In</span>';
        addSigninListener();
      });
    };

    function addSigninListener() {
      const switchToSignin = document.getElementById("switchToSignin");
      if (!switchToSignin) return;
      switchToSignin.addEventListener("click", function () {
        signInText.textContent = "Sign In";
        signInButton.textContent = "Sign In";
        bottomText.innerHTML = 'Don\'t have an account? <span id="switchToSignup">Sign Up</span>';
        addSignupListener();
      });
    }
    addSignupListener(); // initialize


    // NAVBAR SIGNUP BUTTON

    document.getElementById("signup").addEventListener("click", function () {
      signInText.textContent = "Sign Up";
      signInButton.textContent = "Sign Up";
      bottomText.innerHTML = 'Already have an account? <span id="switchToSignin">Sign In</span>';
      addSigninListener();
    });


    // SIGN IN / SIGN UP BUTTON

    signInButton.addEventListener("click", function (e) {
      e.preventDefault();

      const email = loginEmail.value.trim();
      const password = loginPassword.value.trim();

      if (!email || !password) { alert("Enter username and password"); return; }

      let users = JSON.parse(localStorage.getItem("users")) || {};

      if (signInButton.textContent === "Sign In") {
        // LOGIN
        if (email === "admin" && password === "admin123") {
          currentUser = "admin";
          alert("Admin logged in!");
          showAdminFiles();
          return;
        }

        if (users[email] && users[email].password === password) {
          currentUser = email;
          alert("Login successful!");
          showUserFiles();
        } else { alert("Invalid username or password"); }

      } else {
        // SIGN UP
        if (users[email]) {
          alert("User exists! Please login.");
        } else {
          users[email] = { password: password, files: [] };
          localStorage.setItem("users", JSON.stringify(users));
          alert("Signup successful! Please login.");

          // Switch back to Sign In
          signInText.textContent = "Sign In";
          signInButton.textContent = "Sign In";
          bottomText.innerHTML = 'Don\'t have an account? <span id="switchToSignup">Sign Up</span>';
          addSignupListener();
        }
      }

      // clear inputs
      loginEmail.value = "";
      loginPassword.value = "";
    });


    // FILE UPLOAD

    document.getElementById("Upload").addEventListener("click", function () {
      if (!currentUser) { alert("Login first!"); return; }

      const fileInput = document.getElementById("fileInput");
      if (!fileInput.files.length) { alert("Choose a file"); return; }

      const file = fileInput.files[0];
      const reader = new FileReader();
      reader.onload = function (e) {
        saveFile(file.name, e.target.result);
      };
      reader.readAsDataURL(file);
    });


    // SAVE FILE

    function saveFile(name, data) {
      if (!currentUser || currentUser === "admin") { alert("Only normal users can upload files"); return; }

      let users = JSON.parse(localStorage.getItem("users")) || {};
      users[currentUser].files.push({ name, data });
      localStorage.setItem("users", JSON.stringify(users));
      alert("File uploaded!");
      showUserFiles();
    }


    // SHOW USER FILES

    function showUserFiles() {
      if (!currentUser || currentUser === "admin") return;
      const filesDiv = document.querySelector(".rightBottom");
      filesDiv.innerHTML = "<h2>Your Files</h2>";

      const users = JSON.parse(localStorage.getItem("users")) || {};
      users[currentUser].files.forEach((file, index) => {
        const div = document.createElement("div");

        if (file.name.match(/\.(jpg|jpeg|png|gif)$/i)) {
          // show image
          div.innerHTML = `
        <p>${file.name}</p>
        <img src="${file.data}" style="max-width:200px;display:block;margin:5px 0;">
        <button onclick="deleteFile('${currentUser}',${index})">Delete</button>
      `;
        } else {
          // show link for other files
          div.innerHTML = `
        <a href="${file.data}" target="_blank">${file.name}</a>
        <button onclick="deleteFile('${currentUser}',${index})">Delete</button>
      `;
        }

        filesDiv.appendChild(div);
      });
    }


    // DELETE FILE

    function deleteFile(user, index) {
      const users = JSON.parse(localStorage.getItem("users")) || {};
      users[user].files.splice(index, 1);
      localStorage.setItem("users", JSON.stringify(users));
      if (user === currentUser) showUserFiles();
      else if (currentUser === "admin") showAdminFiles();
    }


    // SHOW ADMIN FILES

    function showAdminFiles() {
      const adminDiv = document.querySelector(".admin-files");
      adminDiv.innerHTML = "<h2>All Uploaded Files (Admin)</h2>";

      const users = JSON.parse(localStorage.getItem("users")) || {};
      for (let user in users) {
        const userDiv = document.createElement("div");
        userDiv.innerHTML = `<h3>${user}</h3>`;

        users[user].files.forEach((file, index) => {
          const fileDiv = document.createElement("div");
          if (file.name.match(/\.(jpg|jpeg|png|gif)$/i)) {
            fileDiv.innerHTML = `
          <p>${file.name}</p>
          <img src="${file.data}" style="max-width:150px;display:block;margin:5px 0;">
          <button onclick="deleteFile('${user}',${index})">Delete</button>
        `;
          } else {
            fileDiv.innerHTML = `
          <a href="${file.data}" target="_blank">${file.name}</a>
          <button onclick="deleteFile('${user}',${index})">Delete</button>
        `;
          }
          userDiv.appendChild(fileDiv);
        });

        adminDiv.appendChild(userDiv);
      }
    }