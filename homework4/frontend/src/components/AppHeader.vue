<script setup>
</script>
<template>
  <header class="app-header">
    <!-- Navigating between views without reloading the whole page. -->
    <nav>
      <RouterLink to="/">Home</RouterLink>
      <RouterLink to="/contacts">Contacts</RouterLink>
      <RouterLink to="/signup">Sign up</RouterLink>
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
</style>
