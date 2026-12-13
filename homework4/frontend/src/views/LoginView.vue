<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";

const router = useRouter();
const email = ref("");
const password = ref("");
const serverError = ref("");

// Log in the user
async function submitForm() {
  serverError.value = "";

  try {
    const response = await fetch("http://localhost:3000/api/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({
        email: email.value,
        password: password.value,
      }),
    });

    const data = await response.json();

    // Display login errors
    if (!response.ok) {
      serverError.value = data.error || "Login failed";
      return;
    }

    // Redirect to the home page
    router.push("/");
  } catch (error) {
    serverError.value = "Could not connect to the server";
  }
}
</script>

<template>
  <main class="login-page">
    <h1>Log In</h1>

    <!-- Login form -->
    <form @submit.prevent="submitForm">
      <div class="form-row">
        <label for="email">Email</label>
        <input
          id="email"
          v-model="email"
          type="email"
          placeholder="Email"
          required
        />
      </div>

      <div class="form-row">
        <label for="password">Password</label>
        <input
          id="password"
          v-model="password"
          type="password"
          placeholder="Password"
          required
        />
      </div>

      <!-- Display backend errors -->
      <p v-if="serverError" class="error-message">
        {{ serverError }}
      </p>

      <button type="submit">Log In</button>

      <p class="signup-link">
        Don't have an account?
        <RouterLink to="/signup">Sign Up</RouterLink>
      </p>
    </form>
  </main>
</template>

<style scoped>
.login-page {
  width: 100%;
  max-width: 460px;
  margin: 15px auto;
  padding: 16px 24px;
  box-sizing: border-box;
}

h1 {
  margin-top: 0;
  margin-bottom: 16px;
  text-align: center;
}

form {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 28px;
  background-color: #eaf0df;
  border-radius: 18px;
}

.form-row {
  display: flex;
  align-items: center;
  gap: 14px;
}

label {
  width: 90px;
  flex-shrink: 0;
  color: #25283f;
  font-size: 16px;
}

input {
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 12px;
  font-size: 16px;
  background-color: white;
  color: #25283f;
}

input:focus {
  outline: 2px solid #468065;
  outline-offset: 1px;
}

button {
  align-self: center;
  margin-top: 8px;
  padding: 10px 28px;
  background-color: #468065;
  color: white;
  border: none;
  border-radius: 20px;
  cursor: pointer;
  font-size: 16px;
}

button:hover {
  background-color: #35694f;
}

.error-message {
  color: #b42318;
  font-size: 14px;
}

.signup-link {
  text-align: center;
  color: #25283f;
}

.signup-link a {
  color: #468065;
}

@media (max-width: 480px) {
  .login-page {
    padding: 16px;
  }

  form {
    padding: 18px;
  }

  .form-row {
    flex-direction: column;
    align-items: stretch;
    gap: 6px;
  }

  label {
    width: auto;
  }
}
</style>
