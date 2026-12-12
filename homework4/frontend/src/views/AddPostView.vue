<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";

const router = useRouter();

// Track the form text, request progress, and user-facing error message.
const body = ref("");
const saving = ref(false);
const error = ref("");

async function addPost() {
  error.value = "";

  // Remove surrounding whitespace and reject whitespace-only posts.
  const text = body.value.trim();

  if (!text) {
    error.value = "Please enter a post.";
    return;
  }

  saving.value = true;

  try {
    // Send the field expected by the API as JSON.
    // PostgreSQL assigns the post ID and creation date automatically.
    const response = await fetch("http://localhost:3000/api/posts", {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ body: text }),
    });

    if (!response.ok) {
      throw new Error("Failed to add post");
    }

    // Return to Home, where mounting the view fetches the updated list.
    await router.push({ name: "home" });
  } catch (err) {
    // Keep the entered text so the user can retry after a failed request.
    error.value = "Saving the post failed. Please try again.";
    console.error(err);
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <main class="add-post">
    <h1>Add post</h1>

    <!-- Handle submission in Vue instead of performing a browser form reload. -->
    <form @submit.prevent="addPost">
      <label for="post-body">Post body</label>

      <!-- Bind the input to body and match the backend's 200-character limit. -->
      <textarea
        id="post-body"
        v-model="body"
        maxlength="200"
        rows="6"
        required
      ></textarea>

      <p>{{ body.length }} / 200</p>

      <p v-if="error" role="alert">{{ error }}</p>

      <!-- Prevent empty submissions and repeated clicks while saving. -->
      <button type="submit" :disabled="saving || !body.trim()">
        {{ saving ? "Saving..." : "Add post" }}
      </button>
    </form>

    <!-- Leave the form without saving a post. -->
    <RouterLink :to="{ name: 'home' }" class="back-link">
      Back to home
    </RouterLink>
  </main>
</template>

<style scoped>
.add-post {
  max-width: 600px;
  margin: 0 auto;
  padding: 24px 0;
}

form {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

textarea {
  box-sizing: border-box;
  width: 100%;
  padding: 12px;
  font: inherit;
  resize: vertical;
}

/* Keep the button at its natural width inside the column layout. */
form button {
  align-self: flex-start;
}

.back-link {
  display: inline-block;
  margin-top: 20px;
}
</style>
