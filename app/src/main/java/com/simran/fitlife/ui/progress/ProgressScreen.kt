package com.simran.fitlife.ui.progress

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.DateRange
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.Favorite
import androidx.compose.material.icons.filled.Star
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.simran.fitlife.model.WorkoutLog
import com.simran.fitlife.ui.theme.*
import com.simran.fitlife.viewmodel.UserViewModel
import java.text.SimpleDateFormat
import java.util.*

@Composable
fun ProgressScreen(userViewModel: UserViewModel) {
    val weekProgress by userViewModel.weekProgress.collectAsState()
    val weekWorkouts by userViewModel.weekWorkouts.collectAsState()
    val todayProgress by userViewModel.todayProgress.collectAsState()

    // Calculate stats
    val totalWorkouts = weekWorkouts.size
    val totalCaloriesBurned = weekWorkouts.sumOf { it.caloriesBurned }
    val totalMinutes = weekWorkouts.sumOf { it.durationMinutes }

    // Calculate streak from real data
    val streak = userViewModel.calculateStreak()

    var workoutToDelete by remember { mutableStateOf<WorkoutLog?>(null) }

    LazyColumn(
        modifier = Modifier.fillMaxSize().background(Background),
        contentPadding = PaddingValues(bottom = 100.dp)
    ) {
        item {
            Text(
                "Progress",
                fontSize = 28.sp,
                fontWeight = FontWeight.ExtraBold,
                color = TextPrimary,
                modifier = Modifier.padding(horizontal = 16.dp).padding(top = 50.dp, bottom = 16.dp)
            )
        }

        item {
            // Weekly Summary Card
            Card(
                modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp),
                colors = CardDefaults.cardColors(containerColor = CardDark),
                shape = RoundedCornerShape(16.dp)
            ) {
                Column(modifier = Modifier.padding(20.dp)) {
                    Text("This Week", color = TextSecondary, fontSize = 14.sp)
                    Spacer(modifier = Modifier.height(16.dp))
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceEvenly) {
                        WeekStatItem(Icons.Default.Star, "$totalWorkouts", "Workouts", Primary)
                        WeekStatItem(Icons.Default.Favorite, "$totalCaloriesBurned", "Calories", Accent)
                        WeekStatItem(Icons.Default.DateRange, "$totalMinutes", "Minutes", Color(0xFF4CAF50))
                    }
                }
            }
        }

        item { Spacer(modifier = Modifier.height(24.dp)) }

        item {
            // Streak
            Card(
                modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp),
                colors = CardDefaults.cardColors(containerColor = if (streak > 0) Primary.copy(alpha = 0.15f) else CardDark),
                shape = RoundedCornerShape(16.dp)
            ) {
                Row(
                    modifier = Modifier.padding(20.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(if (streak > 0) "🔥" else "❄️", fontSize = 40.sp)
                    Spacer(modifier = Modifier.width(16.dp))
                    Column {
                        Text(
                            if (streak > 0) "$streak Day Streak!" else "No streak yet",
                            fontSize = 20.sp,
                            fontWeight = FontWeight.Bold,
                            color = if (streak > 0) Primary else TextSecondary
                        )
                        Text(
                            if (streak > 0) "Keep it up! You're doing great." else "Complete a workout to start your streak!",
                            fontSize = 14.sp,
                            color = TextSecondary
                        )
                    }
                }
            }
        }

        item { Spacer(modifier = Modifier.height(24.dp)) }

        item {
            Text("Weekly Activity", fontSize = 18.sp, fontWeight = FontWeight.Bold, color = TextPrimary, modifier = Modifier.padding(horizontal = 16.dp))
            Spacer(modifier = Modifier.height(12.dp))
        }

        item {
            // Week Days Chart based on real data
            Row(
                modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp),
                horizontalArrangement = Arrangement.SpaceEvenly
            ) {
                val dateFormat = SimpleDateFormat("yyyy-MM-dd", Locale.getDefault())
                val dayFormat = SimpleDateFormat("EEE", Locale.getDefault())
                val calendar = Calendar.getInstance()

                (6 downTo 0).forEach { daysAgo ->
                    calendar.time = Date()
                    calendar.add(Calendar.DAY_OF_YEAR, -daysAgo)
                    val dateStr = dateFormat.format(calendar.time)
                    val dayName = dayFormat.format(calendar.time)
                    val dayProgress = weekProgress.find { it.date == dateStr }
                    val value = dayProgress?.minutesExercised ?: 0
                    val maxValue = 60 // Max display value

                    DayBar(dayName, (value.toFloat() / maxValue * 100).toInt().coerceIn(0, 100), value > 0)
                }
            }
        }

        item { Spacer(modifier = Modifier.height(24.dp)) }

        item {
            Text("Recent Workouts", fontSize = 18.sp, fontWeight = FontWeight.Bold, color = TextPrimary, modifier = Modifier.padding(horizontal = 16.dp))
            Text("Swipe left to delete", fontSize = 12.sp, color = TextMuted, modifier = Modifier.padding(horizontal = 16.dp))
            Spacer(modifier = Modifier.height(12.dp))
        }

        if (weekWorkouts.isEmpty()) {
            item {
                Box(
                    modifier = Modifier.fillMaxWidth().padding(32.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Text("💪", fontSize = 48.sp)
                        Spacer(Modifier.height(16.dp))
                        Text("No workouts this week", color = TextSecondary)
                        Text("Complete a workout to see your progress!", fontSize = 12.sp, color = TextMuted)
                    }
                }
            }
        } else {
            items(weekWorkouts.size) { index ->
                val workout = weekWorkouts[index]
                WorkoutLogCard(
                    workout = workout,
                    onDelete = { workoutToDelete = workout }
                )
            }
        }
    }

    // Delete confirmation dialog
    workoutToDelete?.let { workout ->
        AlertDialog(
            onDismissRequest = { workoutToDelete = null },
            title = { Text("Delete Workout?", color = TextPrimary) },
            text = { Text("Are you sure you want to delete \"${workout.workoutTitle}\"? This action cannot be undone.", color = TextSecondary) },
            confirmButton = {
                TextButton(onClick = {
                    userViewModel.deleteWorkout(workout.id) {}
                    workoutToDelete = null
                }) {
                    Text("Delete", color = Accent)
                }
            },
            dismissButton = {
                TextButton(onClick = { workoutToDelete = null }) {
                    Text("Cancel", color = TextSecondary)
                }
            },
            containerColor = CardDark
        )
    }
}

@Composable
fun WeekStatItem(icon: ImageVector, value: String, label: String, color: Color) {
    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        Box(
            modifier = Modifier.size(48.dp).clip(CircleShape).background(color.copy(alpha = 0.2f)),
            contentAlignment = Alignment.Center
        ) { Icon(icon, null, tint = color) }
        Spacer(modifier = Modifier.height(8.dp))
        Text(value, fontSize = 20.sp, fontWeight = FontWeight.Bold, color = TextPrimary)
        Text(label, fontSize = 12.sp, color = TextSecondary)
    }
}

@Composable
fun DayBar(day: String, value: Int, active: Boolean) {
    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        Box(
            modifier = Modifier
                .width(28.dp)
                .height(80.dp)
                .clip(RoundedCornerShape(8.dp))
                .background(CardDark),
            contentAlignment = Alignment.BottomCenter
        ) {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .fillMaxHeight(value / 100f)
                    .clip(RoundedCornerShape(8.dp))
                    .background(if (active) Primary else Primary.copy(alpha = 0.3f))
            )
        }
        Spacer(modifier = Modifier.height(8.dp))
        Text(day, fontSize = 10.sp, color = if (active) TextPrimary else TextMuted)
    }
}

@Composable
fun WorkoutLogCard(workout: WorkoutLog, onDelete: () -> Unit) {
    val timeAgo = getTimeAgo(workout.completedAt)

    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 6.dp)
            .clip(RoundedCornerShape(12.dp))
            .background(CardDark)
            .padding(16.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Box(
            modifier = Modifier.size(48.dp).clip(CircleShape).background(Primary.copy(alpha = 0.2f)),
            contentAlignment = Alignment.Center
        ) {
            Text("💪", fontSize = 20.sp)
        }
        Spacer(Modifier.width(16.dp))
        Column(Modifier.weight(1f)) {
            Text(workout.workoutTitle, fontSize = 14.sp, fontWeight = FontWeight.SemiBold, color = TextPrimary)
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Text("${workout.durationMinutes}min", fontSize = 12.sp, color = TextMuted)
                Text("•", color = TextMuted)
                Text("${workout.caloriesBurned}kcal", fontSize = 12.sp, color = TextMuted)
            }
        }
        Text(timeAgo, fontSize = 10.sp, color = TextMuted)
        Spacer(Modifier.width(8.dp))
        IconButton(onClick = onDelete, modifier = Modifier.size(32.dp)) {
            Icon(Icons.Default.Delete, "Delete", tint = Accent, modifier = Modifier.size(18.dp))
        }
    }
}

fun getTimeAgo(timestamp: Long): String {
    val diff = System.currentTimeMillis() - timestamp
    val minutes = diff / (1000 * 60)
    val hours = minutes / 60
    val days = hours / 24

    return when {
        days > 0 -> "${days}d ago"
        hours > 0 -> "${hours}h ago"
        minutes > 0 -> "${minutes}m ago"
        else -> "Just now"
    }
}
