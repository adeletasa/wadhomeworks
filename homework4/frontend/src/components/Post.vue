
<script setup>
import { computed } from 'vue'
import { useStore } from 'vuex'

// Receive the ID of the post that this card should display.
const props = defineProps({
  postId: {
    type: [Number, String],
    required: true
  }
})

const store = useStore()

// Find the post in shared state and react to changes in the store or prop.
const post = computed(() =>
    store.state.posts.find(p => p.id === props.postId)
)

function formatDate(value) {
  if (!value) {
    return ''
  }

  return new Date(value).toLocaleDateString('et-EE')
}
</script>

<template>
  <!-- Render the card only if its post exists in the store. -->
  <article v-if="post" class="post">
    <div class="post-header">
      <strong>Post #{{ post.id }}</strong>
      <span>{{ formatDate(post.created_at) }}</span>
    </div>

    <!-- Open the detail view with this post's ID as a route parameter. -->
    <RouterLink
        :to="{ name: 'post', params: { id: post.id } }"
        class="post-link"
    >
      <p>{{ post.body }}</p>
    </RouterLink>
  </article>
</template>

<style scoped>
/* Using theme variables so the card follows the system's light or dark theme. */
.post {
  background-color: var(--color-background-soft);
  border: 1px solid var(--color-border);
  color: var(--color-text);
  border-radius: 10px;
  padding: 20px;
  margin-bottom: 20px;
  max-width: 600px;
  width: 100%;
  margin-left: auto;
  margin-right: auto;
}

.post-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
}

.post-header strong {
  font-size: 18px;
}

.post-header span {
  color: gray;
  font-size: 14px;
}

.post p {
  margin-bottom: 15px;
}

.post-image {
  display: block;
  max-width: 100%;
  width: auto;
  max-height: 300px;
  object-fit: contain;
  border-radius: 8px;
  margin: 0 auto 15px;
}

.post button {
  background-color: #f5f5f5;
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 8px 15px;
  cursor: pointer;
}

.post button:hover {
  background-color: #ffe5e9;
}

.post-link {
  display: block;
  color: inherit;
  text-decoration: none;
}

.post-link:hover {
  text-decoration: underline;
}
</style>

