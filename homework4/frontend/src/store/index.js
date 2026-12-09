import { createStore } from 'vuex'

export default createStore({
    state: {
        // Store the posts shared between components.
        posts: []
    },

    mutations: {
        // Replace the current list after fetching or deleting posts.
        setPosts(state, posts) {
            state.posts = posts
        }
    },

    actions: {
        async fetchPosts({ commit }) {
            // Request posts from the backend API.
            // The backend handles the connection to PostgreSQL.
            const response = await fetch('http://localhost:3000/api/posts', {
                credentials: 'include'
            })

            // Fetch does not automatically throw an error for HTTP error responses.
            // Let the calling view handle the error and display a message.
            if (!response.ok) {
                throw new Error('Failed to load posts')
            }

            // Parse the JSON response and update the shared state through a mutation.
            const posts = await response.json()
            commit('setPosts', posts)
        }
    }
})