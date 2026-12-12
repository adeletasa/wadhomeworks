<script setup>
import { ref, watch } from "vue";
import { useRouter, useRoute } from "vue-router";

const router = useRouter();
const route = useRoute();
const isAuthenticated = ref(false);

// Check if the user is authenticated
async function checkAuth() {
  try {
    const response = await fetch("http://localhost:3000/api/auth", {
      credentials: "include",
    });

    isAuthenticated.value = response.ok;
  } catch (error) {
    isAuthenticated.value = false;
  }
}

// Check authentication when the route changes
watch(() => route.path, checkAuth, { immediate: true });

// Log out the user
async function logout() {
  try {
    const response = await fetch("http://localhost:3000/api/logout", {
      method: "POST",
      credentials: "include",
    });

    if (response.ok) {
      isAuthenticated.value = false;
      router.push("/login");
    } else {
      alert("Logout failed");
    }
  } catch (error) {
    alert("Logout failed");
  }
}
</script>

<template>
  <header class="app-header">
    <!-- Navigating between views without reloading the whole page. -->
    <nav>
      <RouterLink to="/">Home</RouterLink>
      <RouterLink to="/contacts">Contacts</RouterLink>

      <RouterLink v-if="!isAuthenticated" to="/signup"> Sign up </RouterLink>

      <RouterLink v-if="!isAuthenticated" to="/login"> Log in </RouterLink>

      <button v-if="isAuthenticated" @click="logout">Logout</button>
    </nav>
  </header>
</template>

<style scoped>
/* Keeping the header background consistent in both themes. */
.app-header {
  background-color: #80c29d;
  padding: 20px;
}

/* Placing navigation links in a row with consistent spacing. */
nav {
  display: flex;
  gap: 20px;
}

a {
  color: #14251b;
  text-decoration: none;
}

a:hover {
  text-decoration: underline;
}

/* Keeping the logout button consistent with navigation links. */
button {
  background: none;
  border: none;
  padding: 0;
  color: #14251b;
  font: inherit;
  cursor: pointer;
}

button:hover {
  text-decoration: underline;
}
</style>
