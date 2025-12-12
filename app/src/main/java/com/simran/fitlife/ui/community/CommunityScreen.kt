package com.simran.fitlife.ui.community

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.Send
import androidx.compose.material.icons.filled.Favorite
import androidx.compose.material.icons.filled.MailOutline
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.simran.fitlife.model.Post
import com.simran.fitlife.ui.theme.*
import com.simran.fitlife.viewmodel.CommunityViewModel
import java.text.SimpleDateFormat
import java.util.*

@Composable
fun CommunityScreen(communityViewModel: CommunityViewModel = viewModel()) {
    val posts by communityViewModel.posts.collectAsState()
    val isLoading by communityViewModel.isLoading.collectAsState()
    val error by communityViewModel.error.collectAsState()

    var newPostContent by remember { mutableStateOf("") }

    Column(modifier = Modifier.fillMaxSize().background(Background)) {
        // Header
        Text(
            "Community",
            fontSize = 28.sp,
            fontWeight = FontWeight.ExtraBold,
            color = TextPrimary,
            modifier = Modifier.padding(horizontal = 16.dp).padding(top = 50.dp, bottom = 16.dp)
        )

        // Post Input
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp)
                .clip(RoundedCornerShape(16.dp))
                .background(CardDark)
                .border(1.dp, Border, RoundedCornerShape(16.dp))
                .padding(horizontal = 12.dp, vertical = 8.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            BasicTextField(
                value = newPostContent,
                onValueChange = { newPostContent = it },
                modifier = Modifier.weight(1f),
                textStyle = LocalTextStyle.current.copy(color = TextPrimary, fontSize = 14.sp),
                cursorBrush = SolidColor(Primary),
                decorationBox = { innerTextField ->
                    Box(Modifier.padding(vertical = 8.dp), Alignment.CenterStart) {
                        if (newPostContent.isEmpty()) Text("Share your progress...", color = TextMuted, fontSize = 14.sp)
                        innerTextField()
                    }
                }
            )
            IconButton(onClick = {
                if (newPostContent.isNotBlank()) {
                    communityViewModel.createPost(newPostContent)
                    newPostContent = ""
                }
            }) { Icon(Icons.Default.Send, "Post", tint = Primary) }
        }

        Spacer(Modifier.height(16.dp))

        // Content
        when {
            isLoading -> Box(Modifier.fillMaxSize(), Alignment.Center) { CircularProgressIndicator(color = Primary) }
            error != null -> Box(Modifier.fillMaxSize().padding(16.dp), Alignment.Center) { Text(error ?: "Error", color = Error, fontSize = 14.sp) }
            posts.isEmpty() -> Box(Modifier.fillMaxSize().padding(32.dp), Alignment.Center) {
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Icon(Icons.Default.MailOutline, null, tint = TextMuted, modifier = Modifier.size(64.dp))
                    Spacer(Modifier.height(16.dp))
                    Text("No Posts Yet", fontSize = 18.sp, fontWeight = FontWeight.Bold, color = TextPrimary)
                    Spacer(Modifier.height(8.dp))
                    Text("Be the first to share!", fontSize = 14.sp, color = TextSecondary)
                }
            }
            else -> LazyColumn(
                Modifier.fillMaxSize(),
                contentPadding = PaddingValues(horizontal = 16.dp, vertical = 8.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                items(posts) { post -> PostCard(post) }
                item { Spacer(Modifier.height(100.dp)) }
            }
        }
    }
}

@Composable
fun PostCard(post: Post) {
    Column(Modifier.fillMaxWidth().clip(RoundedCornerShape(16.dp)).background(CardDark).padding(16.dp)) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Box(Modifier.size(40.dp).clip(CircleShape).background(Primary), Alignment.Center) {
                Icon(Icons.Default.Person, null, tint = Color.White)
            }
            Spacer(Modifier.width(12.dp))
            Column {
                Text(post.authorName, fontSize = 14.sp, fontWeight = FontWeight.SemiBold, color = TextPrimary)
                Text(formatTimestamp(post.timestamp), fontSize = 10.sp, color = TextMuted)
            }
        }
        Spacer(Modifier.height(12.dp))
        Text(post.content, fontSize = 14.sp, color = TextPrimary, lineHeight = 20.sp)
        Spacer(Modifier.height(12.dp))
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(16.dp)) {
            Row(Modifier.clickable { }, verticalAlignment = Alignment.CenterVertically) {
                Icon(Icons.Default.Favorite, "Like", tint = Accent, modifier = Modifier.size(18.dp))
                Spacer(Modifier.width(4.dp))
                Text("${post.likes}", fontSize = 12.sp, color = TextSecondary)
            }
            Row(Modifier.clickable { }, verticalAlignment = Alignment.CenterVertically) {
                Icon(Icons.Default.MailOutline, "Comment", tint = TextSecondary, modifier = Modifier.size(18.dp))
                Spacer(Modifier.width(4.dp))
                Text("Reply", fontSize = 12.sp, color = TextSecondary)
            }
        }
    }
}

fun formatTimestamp(timestamp: Long): String {
    val date = Date(timestamp)
    val now = Date()
    val diffMs = now.time - date.time
    val diffMinutes = diffMs / (1000 * 60)
    val diffHours = diffMinutes / 60
    val diffDays = diffHours / 24
    return when {
        diffMinutes < 1 -> "Just now"
        diffMinutes < 60 -> "${diffMinutes}m ago"
        diffHours < 24 -> "${diffHours}h ago"
        diffDays < 7 -> "${diffDays}d ago"
        else -> SimpleDateFormat("MMM d", Locale.getDefault()).format(date)
    }
}
