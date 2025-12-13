package com.simran.fitlife.ui.workout

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.viewmodel.compose.viewModel
import coil.compose.AsyncImage
import com.simran.fitlife.data.ExerciseTemplate
import com.simran.fitlife.data.exerciseLibrary
import com.simran.fitlife.data.workoutTemplates
import com.simran.fitlife.model.UserRoutine
import com.simran.fitlife.model.Workout
import com.simran.fitlife.model.WorkoutLog
import com.simran.fitlife.ui.theme.*
import com.simran.fitlife.viewmodel.RoutineViewModel
import com.simran.fitlife.viewmodel.UserViewModel
import com.simran.fitlife.viewmodel.WorkoutViewModel

@Composable
fun WorkoutScreen(
    workoutViewModel: WorkoutViewModel = viewModel(),
    userViewModel: UserViewModel = viewModel(),
    routineViewModel: RoutineViewModel = viewModel(),
    onNavigateToCreateRoutine: () -> Unit = {},
    onNavigateToRoutineDetail: (UserRoutine) -> Unit = {}
) {
    val workouts by workoutViewModel.workouts.collectAsState()
    val isLoading by workoutViewModel.isLoading.collectAsState()
    val userRoutines by routineViewModel.routines.collectAsState()

    var searchQuery by remember { mutableStateOf("") }
    var selectedCategory by remember { mutableStateOf("All") }
    var activeTab by remember { mutableStateOf(0) }
    var showExerciseLibrary by remember { mutableStateOf(false) }
    var showWorkoutDetail by remember { mutableStateOf<Workout?>(null) }
    var showActiveWorkout by remember { mutableStateOf<Workout?>(null) }

    // Load routines when screen is shown or tab changes to My Routines
    LaunchedEffect(Unit) {
        routineViewModel.loadRoutines()
    }

    LaunchedEffect(activeTab) {
        if (activeTab == 1) {
            routineViewModel.loadRoutines()
        }
    }

    val categories = listOf("All", "chest", "back", "legs", "arms", "shoulders", "core", "cardio")

    val filteredWorkouts = workoutTemplates.filter {
        searchQuery.isEmpty() || it.title.contains(searchQuery, ignoreCase = true)
    }

    val filteredRoutines = userRoutines.filter {
        searchQuery.isEmpty() || it.name.contains(searchQuery, ignoreCase = true)
    }

    Column(modifier = Modifier.fillMaxSize().background(Background)) {
        // Header
        Row(
            modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp).padding(top = 50.dp, bottom = 12.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text("Workouts", fontSize = 28.sp, fontWeight = FontWeight.ExtraBold, color = TextPrimary)
            Row {
                Box(
                    modifier = Modifier.size(44.dp).clip(CircleShape).background(CardDark).clickable { showExerciseLibrary = true },
                    contentAlignment = Alignment.Center
                ) { Icon(Icons.Default.Search, "Browse", tint = TextSecondary) }
                Spacer(Modifier.width(8.dp))
                Box(
                    modifier = Modifier.size(44.dp).clip(CircleShape).background(Primary).clickable { onNavigateToCreateRoutine() },
                    contentAlignment = Alignment.Center
                ) { Icon(Icons.Default.Add, "Create", tint = Color.White) }
            }
        }

        // Search
        Row(
            modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp).clip(RoundedCornerShape(16.dp)).background(CardDark).padding(horizontal = 12.dp, vertical = 4.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Icon(Icons.Default.Search, "Search", tint = TextMuted)
            Spacer(modifier = Modifier.width(8.dp))
            BasicTextField(
                value = searchQuery,
                onValueChange = { searchQuery = it },
                modifier = Modifier.weight(1f).padding(vertical = 12.dp),
                textStyle = LocalTextStyle.current.copy(color = TextPrimary, fontSize = 14.sp),
                cursorBrush = SolidColor(Primary),
                decorationBox = { innerTextField -> if (searchQuery.isEmpty()) Text("Search workouts or routines...", color = TextMuted, fontSize = 14.sp); innerTextField() }
            )
            if (searchQuery.isNotEmpty()) Icon(Icons.Default.Close, "Clear", tint = TextMuted, modifier = Modifier.clickable { searchQuery = "" })
        }

        Spacer(modifier = Modifier.height(12.dp))

        // Tabs
        Row(modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp)) {
            TabItem("Preset Workouts", activeTab == 0, Modifier.weight(1f)) { activeTab = 0 }
            TabItem("My Routines", activeTab == 1, Modifier.weight(1f)) { activeTab = 1; routineViewModel.loadRoutines() }
        }

        Spacer(modifier = Modifier.height(16.dp))

        // Content
        when (activeTab) {
            0 -> {
                // Preset Workouts
                if (filteredWorkouts.isEmpty()) {
                    EmptyWorkoutState { showExerciseLibrary = true }
                } else {
                    LazyColumn(
                        modifier = Modifier.fillMaxSize(),
                        contentPadding = PaddingValues(horizontal = 16.dp, vertical = 8.dp),
                        verticalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        items(filteredWorkouts) { workout ->
                            WorkoutCard(workout) { showWorkoutDetail = workout }
                        }
                        item { Spacer(Modifier.height(100.dp)) }
                    }
                }
            }
            1 -> {
                // My Routines
                if (filteredRoutines.isEmpty()) {
                    EmptyRoutinesState(onCreateClick = onNavigateToCreateRoutine)
                } else {
                    LazyColumn(
                        modifier = Modifier.fillMaxSize(),
                        contentPadding = PaddingValues(horizontal = 16.dp, vertical = 8.dp),
                        verticalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        items(filteredRoutines) { routine ->
                            RoutineCard(
                                routine = routine,
                                onClick = { onNavigateToRoutineDetail(routine) },
                                onComplete = { routineViewModel.markRoutineCompleted(routine.id, !routine.isCompleted) {} },
                                onDelete = { routineViewModel.deleteRoutine(routine.id) {} }
                            )
                        }
                        item { Spacer(Modifier.height(100.dp)) }
                    }
                }
            }
        }
    }

    // Exercise Library Dialog
    if (showExerciseLibrary) {
        ExerciseLibraryDialog(
            selectedCategory = selectedCategory,
            onCategoryChange = { selectedCategory = it },
            onDismiss = { showExerciseLibrary = false }
        )
    }

    // Workout Detail Dialog
    showWorkoutDetail?.let { workout ->
        WorkoutDetailDialog(
            workout = workout,
            onDismiss = { showWorkoutDetail = null },
            onStartWorkout = {
                showWorkoutDetail = null
                showActiveWorkout = workout
            }
        )
    }

    // Active Workout Dialog
    showActiveWorkout?.let { workout ->
        ActiveWorkoutDialog(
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
fun TabItem(text: String, selected: Boolean, modifier: Modifier = Modifier, onClick: () -> Unit) {
    Column(modifier = modifier.clickable { onClick() }, horizontalAlignment = Alignment.CenterHorizontally) {
        Text(text, color = if (selected) Primary else TextSecondary, fontWeight = FontWeight.SemiBold, fontSize = 14.sp, modifier = Modifier.padding(vertical = 12.dp))
        Box(Modifier.fillMaxWidth().height(2.dp).background(if (selected) Primary else Color.Transparent))
    }
}

@Composable
fun WorkoutCard(workout: Workout, onClick: () -> Unit) {
    Row(
        modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(16.dp)).background(CardDark).clickable { onClick() }.padding(12.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        if (workout.imageUrl.isNotEmpty()) {
            AsyncImage(model = workout.imageUrl, contentDescription = null, contentScale = ContentScale.Crop, modifier = Modifier.size(80.dp).clip(RoundedCornerShape(12.dp)))
        } else {
            Box(modifier = Modifier.size(80.dp).clip(RoundedCornerShape(12.dp)).background(BackgroundTertiary), contentAlignment = Alignment.Center) {
                Icon(Icons.Default.Star, null, tint = Primary, modifier = Modifier.size(32.dp))
            }
        }
        Spacer(Modifier.width(12.dp))
        Column(Modifier.weight(1f)) {
            Text(workout.title, fontSize = 16.sp, fontWeight = FontWeight.Bold, color = TextPrimary)
            Spacer(Modifier.height(4.dp))
            Text(workout.description, fontSize = 12.sp, color = TextSecondary, maxLines = 2)
            Spacer(Modifier.height(8.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.Default.DateRange, null, tint = TextMuted, modifier = Modifier.size(14.dp))
                    Spacer(Modifier.width(4.dp))
                    Text("${workout.durationMinutes} min", fontSize = 10.sp, color = TextMuted)
                }
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.Default.Favorite, null, tint = TextMuted, modifier = Modifier.size(14.dp))
                    Spacer(Modifier.width(4.dp))
                    Text("${workout.caloriesBurned} kcal", fontSize = 10.sp, color = TextMuted)
                }
            }
        }
        Box(modifier = Modifier.size(40.dp).clip(CircleShape).background(Primary), contentAlignment = Alignment.Center) {
            Icon(Icons.Default.PlayArrow, "Start", tint = Color.White)
        }
    }
}

@Composable
fun RoutineCard(routine: UserRoutine, onClick: () -> Unit, onComplete: () -> Unit, onDelete: () -> Unit) {
    var showDeleteConfirm by remember { mutableStateOf(false) }

    Row(
        modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(16.dp)).background(CardDark).clickable { onClick() }.padding(12.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        if (routine.imageUrl.isNotEmpty()) {
            AsyncImage(model = routine.imageUrl, contentDescription = null, contentScale = ContentScale.Crop, modifier = Modifier.size(80.dp).clip(RoundedCornerShape(12.dp)))
        } else {
            Box(modifier = Modifier.size(80.dp).clip(RoundedCornerShape(12.dp)).background(BackgroundTertiary), contentAlignment = Alignment.Center) {
                Icon(Icons.Default.List, null, tint = Primary, modifier = Modifier.size(32.dp))
            }
        }
        Spacer(Modifier.width(12.dp))
        Column(Modifier.weight(1f)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(routine.name, fontSize = 16.sp, fontWeight = FontWeight.Bold, color = TextPrimary)
                if (routine.isCompleted) {
                    Spacer(Modifier.width(8.dp))
                    Icon(Icons.Default.Check, null, tint = Color(0xFF4CAF50), modifier = Modifier.size(16.dp))
                }
            }
            Spacer(Modifier.height(4.dp))
            Text("${routine.exercises.size} exercises • ${routine.equipment.size} equipment", fontSize = 12.sp, color = TextSecondary)
            Spacer(Modifier.height(8.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(
                    if (routine.isCompleted) "Undo" else "Complete",
                    fontSize = 11.sp,
                    color = if (routine.isCompleted) TextSecondary else Color(0xFF4CAF50),
                    fontWeight = FontWeight.Medium,
                    modifier = Modifier.clip(RoundedCornerShape(8.dp)).background(if (routine.isCompleted) CardDark else Color(0xFF4CAF50).copy(alpha = 0.15f)).clickable { onComplete() }.padding(horizontal = 10.dp, vertical = 6.dp)
                )
                Text(
                    "Delete",
                    fontSize = 11.sp,
                    color = Accent,
                    fontWeight = FontWeight.Medium,
                    modifier = Modifier.clip(RoundedCornerShape(8.dp)).background(Accent.copy(alpha = 0.15f)).clickable { showDeleteConfirm = true }.padding(horizontal = 10.dp, vertical = 6.dp)
                )
            }
        }
    }

    if (showDeleteConfirm) {
        AlertDialog(
            onDismissRequest = { showDeleteConfirm = false },
            title = { Text("Delete Routine?", color = TextPrimary) },
            text = { Text("\"${routine.name}\" will be deleted.", color = TextSecondary) },
            confirmButton = { TextButton(onClick = { onDelete(); showDeleteConfirm = false }) { Text("Delete", color = Accent) } },
            dismissButton = { TextButton(onClick = { showDeleteConfirm = false }) { Text("Cancel", color = TextSecondary) } },
            containerColor = CardDark
        )
    }
}

@Composable
fun EmptyWorkoutState(onCreateClick: () -> Unit) {
    Column(Modifier.fillMaxSize().padding(32.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.Center) {
        Text("💪", fontSize = 64.sp)
        Spacer(Modifier.height(16.dp))
        Text("No Workouts Found", fontSize = 18.sp, fontWeight = FontWeight.Bold, color = TextPrimary)
        Spacer(Modifier.height(8.dp))
        Text("Browse our exercise library to get started", fontSize = 14.sp, color = TextSecondary)
        Spacer(Modifier.height(24.dp))
        Button(onClick = onCreateClick, colors = ButtonDefaults.buttonColors(containerColor = Primary), shape = RoundedCornerShape(16.dp)) {
            Icon(Icons.Default.Search, null); Spacer(Modifier.width(8.dp)); Text("Browse Exercises")
        }
    }
}

@Composable
fun EmptyRoutinesState(onCreateClick: () -> Unit) {
    Column(Modifier.fillMaxSize().padding(32.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.Center) {
        Text("📋", fontSize = 64.sp)
        Spacer(Modifier.height(16.dp))
        Text("No Custom Routines", fontSize = 18.sp, fontWeight = FontWeight.Bold, color = TextPrimary)
        Spacer(Modifier.height(8.dp))
        Text("Create your own workout routine", fontSize = 14.sp, color = TextSecondary)
        Spacer(Modifier.height(24.dp))
        Button(onClick = onCreateClick, colors = ButtonDefaults.buttonColors(containerColor = Primary), shape = RoundedCornerShape(16.dp)) {
            Icon(Icons.Default.Add, null); Spacer(Modifier.width(8.dp)); Text("Create Routine")
        }
    }
}

@Composable
fun ExerciseLibraryDialog(selectedCategory: String, onCategoryChange: (String) -> Unit, onDismiss: () -> Unit) {
    val categories = listOf("All", "chest", "back", "legs", "arms", "shoulders", "core", "cardio")
    val filteredExercises = if (selectedCategory == "All") exerciseLibrary else exerciseLibrary.filter { it.category == selectedCategory }

    AlertDialog(
        onDismissRequest = onDismiss,
        modifier = Modifier.fillMaxHeight(0.85f),
        containerColor = Background,
        title = { Text("Exercise Library", color = TextPrimary, fontWeight = FontWeight.Bold) },
        text = {
            Column {
                Row(Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    categories.forEach { cat ->
                        Text(
                            cat.replaceFirstChar { it.uppercase() },
                            color = if (selectedCategory == cat) Color.White else TextSecondary,
                            fontSize = 11.sp,
                            modifier = Modifier.clip(RoundedCornerShape(16.dp)).background(if (selectedCategory == cat) Primary else CardDark).clickable { onCategoryChange(cat) }.padding(horizontal = 10.dp, vertical = 6.dp)
                        )
                    }
                }
                Spacer(Modifier.height(12.dp))
                LazyColumn(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    items(filteredExercises) { exercise ->
                        ExerciseCard(exercise)
                    }
                }
            }
        },
        confirmButton = { TextButton(onClick = onDismiss) { Text("Close", color = TextSecondary) } }
    )
}

@Composable
fun ExerciseCard(exercise: ExerciseTemplate) {
    Row(
        modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(12.dp)).background(CardDark).padding(10.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        AsyncImage(model = exercise.imageUrl, contentDescription = null, contentScale = ContentScale.Crop, modifier = Modifier.size(50.dp).clip(RoundedCornerShape(8.dp)))
        Spacer(Modifier.width(10.dp))
        Column(Modifier.weight(1f)) {
            Text(exercise.name, fontSize = 13.sp, fontWeight = FontWeight.SemiBold, color = TextPrimary)
            Text(exercise.muscleGroup, fontSize = 10.sp, color = TextMuted)
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(exercise.difficulty.replaceFirstChar { it.uppercase() }, fontSize = 10.sp, color = Primary)
                Text("${exercise.caloriesPerMinute} cal/min", fontSize = 10.sp, color = TextMuted)
            }
        }
    }
}

@Composable
fun WorkoutDetailDialog(workout: Workout, onDismiss: () -> Unit, onStartWorkout: () -> Unit) {
    AlertDialog(
        onDismissRequest = onDismiss,
        containerColor = CardDark,
        title = null,
        text = {
            Column {
                if (workout.imageUrl.isNotEmpty()) {
                    AsyncImage(model = workout.imageUrl, contentDescription = null, contentScale = ContentScale.Crop, modifier = Modifier.fillMaxWidth().height(150.dp).clip(RoundedCornerShape(12.dp)))
                    Spacer(Modifier.height(16.dp))
                }
                Text(workout.title, fontSize = 20.sp, fontWeight = FontWeight.Bold, color = TextPrimary)
                Spacer(Modifier.height(8.dp))
                Text(workout.description, fontSize = 14.sp, color = TextSecondary)
                Spacer(Modifier.height(16.dp))
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceEvenly) {
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Text("${workout.durationMinutes}", fontSize = 24.sp, fontWeight = FontWeight.Bold, color = Primary)
                        Text("minutes", fontSize = 12.sp, color = TextSecondary)
                    }
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Text("${workout.caloriesBurned}", fontSize = 24.sp, fontWeight = FontWeight.Bold, color = Accent)
                        Text("calories", fontSize = 12.sp, color = TextSecondary)
                    }
                }
            }
        },
        confirmButton = {
            Button(onClick = onStartWorkout, colors = ButtonDefaults.buttonColors(containerColor = Primary), shape = RoundedCornerShape(12.dp)) {
                Icon(Icons.Default.PlayArrow, null); Spacer(Modifier.width(8.dp)); Text("Start", fontWeight = FontWeight.Bold)
            }
        },
        dismissButton = { TextButton(onClick = onDismiss) { Text("Cancel", color = TextSecondary) } }
    )
}

@Composable
fun ActiveWorkoutDialog(workout: Workout, onComplete: (Int, Int) -> Unit, onCancel: () -> Unit) {
    var elapsedMinutes by remember { mutableStateOf(0) }

    LaunchedEffect(Unit) {
        while (true) {
            kotlinx.coroutines.delay(60000)
            elapsedMinutes++
        }
    }

    AlertDialog(
        onDismissRequest = {},
        containerColor = CardDark,
        title = { Text("💪 Workout Active", fontSize = 20.sp, fontWeight = FontWeight.Bold, color = TextPrimary) },
        text = {
            Column(horizontalAlignment = Alignment.CenterHorizontally, modifier = Modifier.fillMaxWidth()) {
                Text(workout.title, fontSize = 14.sp, color = TextSecondary)
                Spacer(Modifier.height(24.dp))
                Text("$elapsedMinutes", fontSize = 56.sp, fontWeight = FontWeight.Bold, color = Primary)
                Text("minutes", fontSize = 14.sp, color = TextSecondary)
            }
        },
        confirmButton = {
            Button(
                onClick = {
                    val mins = elapsedMinutes.coerceAtLeast(1)
                    val cals = (workout.caloriesBurned.toFloat() / workout.durationMinutes * mins).toInt().coerceAtLeast(10)
                    onComplete(mins, cals)
                },
                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF4CAF50)),
                shape = RoundedCornerShape(12.dp)
            ) { Icon(Icons.Default.Check, null); Spacer(Modifier.width(4.dp)); Text("Done") }
        },
        dismissButton = { TextButton(onClick = onCancel) { Text("Cancel", color = TextSecondary) } }
    )
}
