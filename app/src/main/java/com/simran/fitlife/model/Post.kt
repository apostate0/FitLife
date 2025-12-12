package com.simran.fitlife.model

data class Post(
    val id: String = "",
    val userId: String = "",
    val authorName: String = "",
    val content: String = "",
    val timestamp: Long = System.currentTimeMillis(),
    val likes: Int = 0
)
