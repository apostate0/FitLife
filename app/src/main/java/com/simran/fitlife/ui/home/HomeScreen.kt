package com.simran.fitlife.ui.home

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.ExperimentalMaterialApi
import androidx.compose.material.pullrefresh.PullRefreshIndicator
import androidx.compose.material.pullrefresh.pullRefresh
import androidx.compose.material.pullrefresh.rememberPullRefreshState
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Notifications
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.Star
import androidx.compose.material.icons.filled.Favorite
import androidx.compose.material.icons.filled.DateRange
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import coil.compose.AsyncImage
import com.simran.fitlife.data.MealTemplate
import com.simran.fitlife.data.mealLibrary
import com.simran.fitlife.data.workoutTemplates
import com.simran.fitlife.model.MealLog
import com.simran.fitlife.model.Workout
import com.simran.fitlife.model.WorkoutLog
import com.simran.fitlife.ui.theme.*
import com.simran.fitlife.viewmodel.UserViewModel
import kotlinx.coroutines.delay
import java.util.Calendar

@OptIn(ExperimentalMaterialApi::class)
@Composable
fun HomeScreen(
    onLogout: () -> Unit,
    userViewModel: UserViewModel
) {
    val userProfile by userViewModel.userProfile.collectAsState()
    val todayProgress by userViewModel.todayProgress.collectAsState()
    val weekWorkouts by userViewModel.weekWorkouts.collectAsState()

    val userName = userProfile?.name?.ifEmpty { "Fitness Enthusiast" } ?: "Fitness Enthusiast"
    val caloriesBurned = todayProgress?.totalCaloriesBurned ?: 0
    val workoutsThisWeek = weekWorkouts.size
    val minutesToday = todayProgress?.minutesExercised ?: 0

    // State for dialogs
    var showWorkoutPicker by remember { mutableStateOf(false) }
    var showActiveWorkout by remember { mutableStateOf<Workout?>(null) }
    var showMealPicker by remember { mutableStateOf(false) }

    // Pull to refresh state - GESTURE 1
    var refreshing by remember { mutableStateOf(false) }
    val pullRefreshState = rememberPullRefreshState(
        refreshing = refreshing,
        onRefresh = {
            refreshing = true
            userViewModel.loadUserData()
        }
    )

    LaunchedEffect(refreshing) {
        if (refreshing) {
            delay(1000)
            refreshing = false
        }
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .pullRefresh(pullRefreshState)
    ) {
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .background(Background)
        ) {
            item {
                // Header
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 16.dp)
                        .padding(top = 50.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Text(getGreeting(), fontSize = 14.sp, color = TextSecondary)
                                Spacer(Modifier.width(8.dp))
                                // Pull to refresh hint
                                Icon(Icons.Default.Refresh, null, tint = TextMuted, modifier = Modifier.size(12.dp))
                            }
                            Text(userName, fontSize = 22.sp, fontWeight = FontWeight.Bold, color = TextPrimary)
                        }
                        Row {
                            Box(
                                modifier = Modifier.size(44.dp).clip(CircleShape).background(CardDark),
                                contentAlignment = Alignment.Center
                            ) {
                                Icon(Icons.Default.Notifications, "Notifications", tint = Color.White)
                                Box(modifier = Modifier.size(8.dp).clip(CircleShape).background(Accent).align(Alignment.TopEnd).offset(x = (-10).dp, y = 10.dp))
                            }
                            Spacer(modifier = Modifier.width(8.dp))
                            Box(modifier = Modifier.size(44.dp).clip(CircleShape).background(Primary), contentAlignment = Alignment.Center) {
                                Text(
                                    text = userName.firstOrNull()?.uppercase() ?: "U",
                                    color = Color.White,
                                    fontWeight = FontWeight.Bold
                                )
                            }
                        }
                    }

                    Spacer(modifier = Modifier.height(16.dp))

                    // Search Bar
                    Row(
                        modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(16.dp)).background(CardDark).padding(horizontal = 12.dp, vertical = 12.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Icon(Icons.Default.Search, "Search", tint = TextMuted)
                        Spacer(modifier = Modifier.width(8.dp))
                        Text("Search workouts, meals, articles...", color = TextMuted, fontSize = 14.sp)
                    }
                }
            }

            item { Spacer(modifier = Modifier.height(24.dp)) }

            item {
                // Quick Stats - Using Real Data
                Row(modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    StatCard(modifier = Modifier.weight(1f), icon = Icons.Default.Favorite, iconColor = Primary, value = "$caloriesBurned", label = "Calories")
                    StatCard(modifier = Modifier.weight(1f), icon = Icons.Default.Star, iconColor = Accent, value = "$workoutsThisWeek", label = "Workouts")
                    StatCard(modifier = Modifier.weight(1f), icon = Icons.Default.DateRange, iconColor = Color(0xFF4CAF50), value = "$minutesToday", label = "Minutes")
                }
            }

            item { Spacer(modifier = Modifier.height(24.dp)) }

            // Daily Goal Progress
            if (userProfile != null) {
                item {
                    Card(
                        modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp),
                        colors = CardDefaults.cardColors(containerColor = CardDark),
                        shape = RoundedCornerShape(16.dp)
                    ) {
                        Column(modifier = Modifier.padding(16.dp)) {
                            Text("Daily Calorie Goal", color = TextSecondary, fontSize = 12.sp)
                            Spacer(Modifier.height(8.dp))
                            val consumed = todayProgress?.totalCaloriesConsumed ?: 0
                            val goal = userProfile?.dailyCalorieGoal ?: 2000
                            val progress = (consumed.toFloat() / goal).coerceIn(0f, 1f)
                            Row(verticalAlignment = Alignment.Bottom) {
                                Text("$consumed", fontSize = 28.sp, fontWeight = FontWeight.Bold, color = Primary)
                                Spacer(Modifier.width(4.dp))
                                Text("/ $goal kcal", color = TextSecondary, fontSize = 14.sp, modifier = Modifier.padding(bottom = 4.dp))
                            }
                            Spacer(Modifier.height(8.dp))
                            LinearProgressIndicator(
                                progress = { progress },
                                modifier = Modifier.fillMaxWidth().height(8.dp).clip(RoundedCornerShape(4.dp)),
                                color = Primary,
                                trackColor = Border
                            )
                        }
                    }
                }
                item { Spacer(modifier = Modifier.height(24.dp)) }
            }

            // Featured Workout Card - GESTURE 2: Double tap to start
            item {
                Text("Featured Workout", fontSize = 18.sp, fontWeight = FontWeight.Bold, color = TextPrimary, modifier = Modifier.padding(horizontal = 16.dp))
                Text("Double-tap to quick start", fontSize = 10.sp, color = TextMuted, modifier = Modifier.padding(horizontal = 16.dp))
                Spacer(modifier = Modifier.height(12.dp))
            }

            item {
                Card(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 16.dp)
                        .pointerInput(Unit) {
                            detectTapGestures(
                                onDoubleTap = {
                                    showActiveWorkout = workoutTemplates.first()
                                },
                                onTap = {
                                    showWorkoutPicker = true
                                }
                            )
                        },
                    colors = CardDefaults.cardColors(containerColor = CardDark),
                    shape = RoundedCornerShape(16.dp)
                ) {
                    Box {
                        AsyncImage(
                            model = workoutTemplates.first().imageUrl,
                            contentDescription = null,
                            contentScale = ContentScale.Crop,
                            modifier = Modifier.fillMaxWidth().height(180.dp)
                        )
                        Box(modifier = Modifier.fillMaxWidth().height(180.dp).background(Color.Black.copy(alpha = 0.4f)))
                        Column(modifier = Modifier.padding(16.dp).align(Alignment.BottomStart)) {
                            Text(workoutTemplates.first().title, fontSize = 18.sp, fontWeight = FontWeight.Bold, color = Color.White)
                            Text("${workoutTemplates.first().durationMinutes} min • ${workoutTemplates.first().caloriesBurned} kcal", fontSize = 12.sp, color = Color.White.copy(alpha = 0.8f))
                        }
                        Box(
                            modifier = Modifier
                                .align(Alignment.CenterEnd)
                                .padding(16.dp)
                                .size(48.dp)
                                .clip(CircleShape)
                                .background(Primary),
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(Icons.Default.PlayArrow, "Start", tint = Color.White)
                        }
                    }
                }
            }

            item { Spacer(modifier = Modifier.height(24.dp)) }

            // Quick Actions
            item {
                Text("Quick Actions", fontSize = 18.sp, fontWeight = FontWeight.Bold, color = TextPrimary, modifier = Modifier.padding(horizontal = 16.dp, vertical = 8.dp))
            }

            item {
                Row(modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    QuickActionCard(
                        modifier = Modifier.weight(1f),
                        icon = Icons.Default.PlayArrow,
                        iconColor = Primary,
                        title = "Start Workout",
                        subtitle = "Begin a session",
                        onClick = { showWorkoutPicker = true }
                    )
                    QuickActionCard(
                        modifier = Modifier.weight(1f),
                        icon = Icons.Default.Add,
                        iconColor = Accent,
                        title = "Log Meal",
                        subtitle = "Track nutrition",
                        onClick = { showMealPicker = true }
                    )
                }
            }

            item { Spacer(modifier = Modifier.height(100.dp)) }
        }

        // Pull to refresh indicator
        PullRefreshIndicator(
            refreshing = refreshing,
            state = pullRefreshState,
            modifier = Modifier.align(Alignment.TopCenter),
            backgroundColor = CardDark,
            contentColor = Primary
        )
    }

    // Workout Picker Dialog
    if (showWorkoutPicker) {
        WorkoutPickerDialog(
            onDismiss = { showWorkoutPicker = false },
            onSelectWorkout = { workout ->
                showWorkoutPicker = false
                showActiveWorkout = workout
            }
        )
    }

    // Meal Picker Dialog
    if (showMealPicker) {
        QuickMealPickerDialog(
            onDismiss = { showMealPicker = false },
            onSelectMeal = { meal ->
                userViewModel.addMeal(
                    MealLog(
                        name = meal.name,
                        calories = meal.calories,
                        protein = meal.protein,
                        carbs = meal.carbs,
                        fat = meal.fat,
                        mealType = meal.category,
                        imageUrl = meal.imageUrl
                    )
                ) {}
                showMealPicker = false
            }
        )
    }

    // Active Workout Dialog
    showActiveWorkout?.let { workout ->
        QuickWorkoutDialog(
            workout = workout,
            onComplete = { duration, calories ->
                userViewModel.logWorkout(
                    WorkoutLog(
                        workoutId = workout.id,
                        workoutTitle = workout.title,
                        durationMinutes = duration,
                        caloriesBurned = calories
                    )
                ) {}
                showActiveWorkout = null
            },
            onCancel = { showActiveWorkout = null }
        )
    }
}

@Composable
private fun getGreeting(): String {
    val hour = Calendar.getInstance().get(Calendar.HOUR_OF_DAY)
    return when { hour < 12 -> "Good Morning ↓"; hour < 18 -> "Good Afternoon ↓"; else -> "Good Evening ↓" }
}

@Composable
fun StatCard(modifier: Modifier = Modifier, icon: ImageVector, iconColor: Color, value: String, label: String) {
    Column(modifier = modifier.clip(RoundedCornerShape(16.dp)).background(CardDark).padding(12.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        Box(modifier = Modifier.size(40.dp).clip(CircleShape).background(iconColor.copy(alpha = 0.2f)), contentAlignment = Alignment.Center) {
            Icon(icon, null, tint = iconColor)
        }
        Spacer(modifier = Modifier.height(8.dp))
        Text(value, fontSize = 18.sp, fontWeight = FontWeight.Bold, color = TextPrimary)
        Text(label, fontSize = 10.sp, color = TextSecondary)
    }
}

@Composable
fun QuickActionCard(modifier: Modifier = Modifier, icon: ImageVector, iconColor: Color, title: String, subtitle: String, onClick: () -> Unit) {
    Column(modifier = modifier.clip(RoundedCornerShape(16.dp)).background(CardDark).clickable { onClick() }.padding(16.dp)) {
        Box(modifier = Modifier.size(48.dp).clip(CircleShape).background(iconColor), contentAlignment = Alignment.Center) {
            Icon(icon, null, tint = Color.White)
        }
        Spacer(modifier = Modifier.height(12.dp))
        Text(title, fontSize = 14.sp, fontWeight = FontWeight.SemiBold, color = TextPrimary)
        Text(subtitle, fontSize = 10.sp, color = TextSecondary)
    }
}

@Composable
fun WorkoutPickerDialog(onDismiss: () -> Unit, onSelectWorkout: (Workout) -> Unit) {
    Dialog(onDismissRequest = onDismiss) {
        Card(
            modifier = Modifier.fillMaxWidth(),
            colors = CardDefaults.cardColors(containerColor = CardDark),
            shape = RoundedCornerShape(16.dp)
        ) {
            Column(Modifier.padding(20.dp)) {
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                    Text("Choose Workout", fontSize = 20.sp, fontWeight = FontWeight.Bold, color = TextPrimary)
                    IconButton(onClick = onDismiss) { Icon(Icons.Default.Close, null, tint = TextSecondary) }
                }
                Spacer(Modifier.height(16.dp))
                workoutTemplates.take(5).forEach { workout ->
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(12.dp))
                            .clickable { onSelectWorkout(workout) }
                            .padding(12.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        AsyncImage(
                            model = workout.imageUrl,
                            contentDescription = null,
                            contentScale = ContentScale.Crop,
                            modifier = Modifier.size(50.dp).clip(RoundedCornerShape(8.dp))
                        )
                        Spacer(Modifier.width(12.dp))
                        Column(Modifier.weight(1f)) {
                            Text(workout.title, fontSize = 14.sp, fontWeight = FontWeight.SemiBold, color = TextPrimary)
                            Text("${workout.durationMinutes} min • ${workout.caloriesBurned} kcal", fontSize = 10.sp, color = TextMuted)
                        }
                        Icon(Icons.Default.PlayArrow, null, tint = Primary)
                    }
                }
            }
        }
    }
}

@Composable
fun QuickMealPickerDialog(onDismiss: () -> Unit, onSelectMeal: (MealTemplate) -> Unit) {
    var selectedCategory by remember { mutableStateOf("All") }
    val categories = listOf("All", "breakfast", "lunch", "dinner", "snack")
    val filteredMeals = if (selectedCategory == "All") mealLibrary.take(12) else mealLibrary.filter { it.category == selectedCategory }.take(8)

    Dialog(onDismissRequest = onDismiss) {
        Card(
            modifier = Modifier.fillMaxWidth().fillMaxHeight(0.8f),
            colors = CardDefaults.cardColors(containerColor = CardDark),
            shape = RoundedCornerShape(16.dp)
        ) {
            Column(Modifier.padding(16.dp)) {
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                    Text("Quick Add Meal", fontSize = 20.sp, fontWeight = FontWeight.Bold, color = TextPrimary)
                    IconButton(onClick = onDismiss) { Icon(Icons.Default.Close, null, tint = TextSecondary) }
                }
                
                Spacer(Modifier.height(12.dp))
                
                // Category Chips
                Row(Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    categories.forEach { cat ->
                        val emoji = when (cat) { "breakfast" -> "🍳"; "lunch" -> "🥗"; "dinner" -> "🍽️"; "snack" -> "🍎"; else -> "📋" }
                        Text(
                            "$emoji ${cat.replaceFirstChar { it.uppercase() }}",
                            color = if (selectedCategory == cat) Color.White else TextSecondary,
                            fontSize = 11.sp,
                            modifier = Modifier
                                .clip(RoundedCornerShape(16.dp))
                                .background(if (selectedCategory == cat) Primary else Background)
                                .clickable { selectedCategory = cat }
                                .padding(horizontal = 10.dp, vertical = 6.dp)
                        )
                    }
                }

                Spacer(Modifier.height(12.dp))

                LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    items(filteredMeals) { meal ->
                        Row(
                            modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(12.dp)).background(Background).clickable { onSelectMeal(meal) }.padding(12.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            AsyncImage(model = meal.imageUrl, contentDescription = null, contentScale = ContentScale.Crop, modifier = Modifier.size(48.dp).clip(RoundedCornerShape(8.dp)))
                            Spacer(Modifier.width(12.dp))
                            Column(Modifier.weight(1f)) {
                                Text(meal.name, fontSize = 13.sp, fontWeight = FontWeight.SemiBold, color = TextPrimary)
                                Text("${meal.calories} kcal • P:${meal.protein}g C:${meal.carbs}g F:${meal.fat}g", fontSize = 10.sp, color = TextMuted)
                            }
                            Icon(Icons.Default.Add, null, tint = Primary)
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun QuickWorkoutDialog(workout: Workout, onComplete: (Int, Int) -> Unit, onCancel: () -> Unit) {
    var elapsedMinutes by remember { mutableStateOf(0) }

    LaunchedEffect(Unit) {
        while (true) {
            kotlinx.coroutines.delay(60000)
            elapsedMinutes++
        }
    }

    Dialog(onDismissRequest = {}) {
        Card(
            modifier = Modifier.fillMaxWidth(),
            colors = CardDefaults.cardColors(containerColor = CardDark),
            shape = RoundedCornerShape(16.dp)
        ) {
            Column(Modifier.padding(24.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                Text("💪 Workout Active", fontSize = 20.sp, fontWeight = FontWeight.Bold, color = TextPrimary)
                Spacer(Modifier.height(8.dp))
                Text(workout.title, fontSize = 14.sp, color = TextSecondary)
                Spacer(Modifier.height(32.dp))
                Text("$elapsedMinutes", fontSize = 64.sp, fontWeight = FontWeight.Bold, color = Primary)
                Text("minutes", fontSize = 14.sp, color = TextSecondary)
                Spacer(Modifier.height(32.dp))
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    OutlinedButton(onClick = onCancel, modifier = Modifier.weight(1f).height(48.dp), shape = RoundedCornerShape(12.dp)) {
                        Text("Cancel", color = TextSecondary)
                    }
                    Button(
                        onClick = {
                            val mins = elapsedMinutes.coerceAtLeast(1)
                            val cals = (workout.caloriesBurned.toFloat() / workout.durationMinutes * mins).toInt().coerceAtLeast(10)
                            onComplete(mins, cals)
                        },
                        modifier = Modifier.weight(1f).height(48.dp),
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF4CAF50)),
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        Icon(Icons.Default.Check, null)
                        Spacer(Modifier.width(4.dp))
                        Text("Done")
                    }
                }
            }
        }
    }
}
