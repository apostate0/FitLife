package com.simran.fitlife.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.firestore.Query
import com.simran.fitlife.model.Post
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import kotlinx.coroutines.tasks.await

class CommunityViewModel : ViewModel() {
    private val firestore = FirebaseFirestore.getInstance()
    private val auth = FirebaseAuth.getInstance()
    
    private val _posts = MutableStateFlow<List<Post>>(emptyList())
    val posts: StateFlow<List<Post>> = _posts.asStateFlow()
    
    private val _isLoading = MutableStateFlow(false)
    val isLoading: StateFlow<Boolean> = _isLoading.asStateFlow()
    
    private val _error = MutableStateFlow<String?>(null)
    val error: StateFlow<String?> = _error.asStateFlow()

    init {
        fetchPosts()
    }

    fun fetchPosts() {
        viewModelScope.launch {
            _isLoading.value = true
            _error.value = null
            try {
                val result = firestore.collection("posts")
                    .orderBy("timestamp", Query.Direction.DESCENDING)
                    .get()
                    .await()
                _posts.value = result.toObjects(Post::class.java)
            } catch (e: Exception) {
                _error.value = e.message ?: "Failed to fetch posts"
            } finally {
                _isLoading.value = false
            }
        }
    }

    fun createPost(content: String) {
        val user = auth.currentUser ?: return
        if (content.isBlank()) return

        viewModelScope.launch {
            val newPost = Post(
                id = firestore.collection("posts").document().id,
                userId = user.uid,
                authorName = user.displayName ?: "Anonymous",
                content = content,
                timestamp = System.currentTimeMillis()
            )
            try {
                firestore.collection("posts").document(newPost.id).set(newPost).await()
                fetchPosts()
            } catch (e: Exception) {
                _error.value = e.message
            }
        }
    }
}
