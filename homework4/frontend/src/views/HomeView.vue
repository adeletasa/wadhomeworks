<script setup>
import { computed, onMounted, ref } from "vue";
import { useStore } from "vuex";
import Post from "../components/Post.vue";

const store = useStore();

// Keep the displayed list in sync with the posts in the Vuex store.
const posts = computed(() => store.state.posts);

// Track the initial request and its error separately from deletion.
const loading = ref(true)
const error = ref('')

const deletingAll = ref(false)
const deleteError = ref('')

// Fetch the latest posts whenever the Home view is mounted.
onMounted(async() => {
  try {
    await store.dispatch('fetchPosts');
  } catch (err) {
    error.value = 'Loading posts failed.'
    console.error(err)
  } finally {
    // Stop showing the loading message whether the request succeeds or fails.
    loading.value = false
  }
})

async function deleteAllPosts() {
  // Cancel the operation unless the user confirms the permanent deletion.
  if (!window.confirm('Delete ALL posts? This cannot be undone.')) {
    return
  }

  deleteError.value = ''
  deletingAll.value = true

  try {
    // Omitting a post ID targets the endpoint that deletes all posts.
    const response = await fetch('http://localhost:3000/api/posts', {
      method: 'DELETE'
    })

    if (!response.ok) {
      throw new Error('Failed to delete all posts')
    }

    // Clear the displayed list only after the backend confirms success.
    store.commit('setPosts', [])
  } catch (err) {
    // Keeping the existing list visible if the deletion fails.
    deleteError.value = 'Deleting all posts failed. Please try again.'
    console.error(err)
  } finally {
    deletingAll.value = false
  }
}

</script>

<template>
  <main>
    <h1>Posts</h1>

    <div class="post-actions">
      <!-- Navigate to the form without reloading the whole page. -->
      <RouterLink :to="{ name: 'add-post' }"
      class="button-link"
      >
        Add post
      </RouterLink>

      <!-- Prevent repeated deletion requests and deletion of an empty list. -->
      <button
        type="button"
        :disabled="loading || deletingAll || posts.length === 0"
        @click="deleteAllPosts"
      >
        {{ deletingAll ? 'Deleting...' : 'Delete all' }}
      </button>
    </div>

    <p v-if="deleteError" role="alert">{{ deleteError }}</p>

    <!-- Display the current loading, error, empty, or populated state. -->
    <p v-if="loading">Loading posts...</p>
    <p v-else-if="error" role="alert">{{ error }}</p>
    <p v-else-if="posts.length === 0">No posts yet.</p>

    <div v-else class="posts">
      <!-- Use a stable ID to identify each rendered post component. -->
      <Post
          v-for="post in posts"
          :key="post.id"
          :post-id="post.id"
      />
    </div>
  </main>
</template>

<style scoped>
/* Center the content and limit its width on larger screens. */
main {
  width: 100%;
  max-width: 600px;
  margin: 0 auto;
}

/* Keep actions spaced apart and allow wrapping on smaller screens. */
.post-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin: 20px 0;
}

</style>