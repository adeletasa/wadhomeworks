<script setup>
import { ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";

// Read the current post ID from the route and navigate after deletion.
const route = useRoute();
const router = useRouter();

// Keep loading errors separate from update and deletion errors.
const post = ref(null);
const loading = ref(false);
const error = ref("");

// Store the editable text and the result of an update.
const body = ref("");
const saving = ref(false);
const updateError = ref("");
const success = ref("");

const deleting = ref(false);

async function fetchPost(id) {
  // Clear the previous post and messages before loading another post.
  loading.value = true;
  error.value = "";
  post.value = null;
  updateError.value = "";
  success.value = "";

  try {
    // Fetch directly from the API so this page also works after a refresh.
    const response = await fetch(
      `http://localhost:3000/api/posts/${encodeURIComponent(id)}`,
      {
        credentials: "include",
      },
    );

    // Handle a missing post separately from other request errors.
    if (response.status === 404) {
      error.value = "Post not found.";
      return;
    }

    if (!response.ok) {
      throw new Error("Failed to fetch post");
    }

    post.value = await response.json();

    // Fill the form with the existing post text.
    body.value = post.value.body;
  } catch (err) {
    error.value = "Loading the post failed. Please try again.";
    console.error(err);
  } finally {
    loading.value = false;
  }
}

// Displaying the date and time
function formatDate(value) {
  if (!value) {
    return "";
  }

  return new Date(value).toLocaleString("et-EE");
}

async function updatePost() {
  updateError.value = "";
  success.value = "";

  // Reject empty or whitespace-only text before sending the request.
  const text = body.value.trim();

  if (!text) {
    updateError.value = "Please enter a post.";
    return;
  }

  saving.value = true;

  try {
    // Update the post identified by the current route parameter.
    const response = await fetch(
      `http://localhost:3000/api/posts/${encodeURIComponent(route.params.id)}`,
      {
        method: "PUT",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ body: text }),
      },
    );

    if (!response.ok) {
      throw new Error("Failed to update post");
    }

    // Use the saved post returned by the backend to refresh the form.
    post.value = await response.json();
    body.value = post.value.body;
    success.value = "Post updated.";
  } catch (err) {
    // Preserve the entered text so the user can retry.
    updateError.value = "Updating the post failed. Please try again.";
    console.error(err);
  } finally {
    saving.value = false;
  }
}

async function deletePost() {
  // Do not send a deletion request unless the user confirms.
  if (!window.confirm("Delete this post?")) {
    return;
  }

  updateError.value = "";
  success.value = "";
  deleting.value = true;

  try {
    // The post ID in the URL tells the backend which post to delete.
    const response = await fetch(
      `http://localhost:3000/api/posts/${encodeURIComponent(route.params.id)}`,
      {
        method: "DELETE",
        credentials: "include",
      },
    );

    if (!response.ok) {
      throw new Error("Failed to delete post");
    }

    // Return to Home, which fetches the updated list when mounted.
    await router.push({ name: "home" });
  } catch (err) {
    updateError.value = "Deleting the post failed. Please try again.";
    console.error(err);
  } finally {
    deleting.value = false;
  }
}

// Load immediately and reload if navigation changes the post ID
// while Vue reuses the same view component.
watch(
  () => route.params.id,
  (id) => fetchPost(id),
  { immediate: true },
);
</script>

<template>
  <main class="post-page">
    <h1>A post</h1>

    <!-- Show the form only after the post has loaded successfully. -->
    <p v-if="loading">Loading post...</p>
    <p v-else-if="error" role="alert">{{ error }}</p>

    <article v-else-if="post">
      <p>{{ formatDate(post.created_at) }}</p>

      <!-- Handle submission in Vue without reloading the page. -->
      <form @submit.prevent="updatePost">
        <label for="post-body">Post body</label>

        <!-- Match the backend's length limit and block editing during requests. -->
        <textarea
          id="post-body"
          v-model="body"
          maxlength="200"
          rows="6"
          required
          :disabled="saving || deleting"
        ></textarea>

        <p>{{ body.length }} / 200</p>

        <p v-if="updateError" role="alert">{{ updateError }}</p>
        <p v-if="success" role="status">{{ success }}</p>

        <!-- Prevent updates and deletions from being started at the same time. -->
        <button type="submit" :disabled="saving || deleting || !body.trim()">
          {{ saving ? "Saving..." : "Update" }}
        </button>

        <button
          type="button"
          :disabled="saving || deleting"
          @click="deletePost"
        >
          {{ deleting ? "Deleting..." : "Delete" }}
        </button>
      </form>
    </article>

    <RouterLink :to="{ name: 'home' }">Back to home</RouterLink>
  </main>
</template>

<style scoped>
.post-page {
  max-width: 600px;
  margin: 0 auto;
  padding: 24px 0;
}

article {
  margin-bottom: 20px;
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

form button {
  align-self: flex-start;
}
</style>
