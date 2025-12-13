package com.simran.fitlife.ui.routine

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImage
import com.simran.fitlife.data.ExerciseTemplate
import com.simran.fitlife.data.exerciseLibrary
import com.simran.fitlife.model.RoutineExercise
import com.simran.fitlife.model.UserRoutine
import com.simran.fitlife.ui.theme.*
import com.simran.fitlife.viewmodel.RoutineViewModel
import java.util.UUID

enum class CreateRoutineStep { INFO, EXERCISES, EQUIPMENT, REVIEW }

val routineImages = listOf(
    "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800",
    "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800",
    "https://images.unsplash.com/photo-1517963879433-6ad2b056d712?w=800",
    "https://images.unsplash.com/photo-1574680096145-d05b474e2155?w=800",
    "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=800",
    "https://images.unsplash.com/photo-1601422407692-ec4eeec1d9b3?w=800"
)

val commonEquipment = listOf(
    "Dumbbells", "Barbell", "Resistance Bands", "Yoga Mat", "Pull-up Bar",
    "Kettlebell", "Jump Rope", "Foam Roller", "Medicine Ball", "Bench",
    "Treadmill", "Exercise Ball", "Weight Plates", "Towel", "Water Bottle"
)

@Composable
fun CreateRoutineScreen(
    routineViewModel: RoutineViewModel,
    onComplete: () -> Unit,
    onCancel: () -> Unit
) {
    var currentStep by remember { mutableStateOf(CreateRoutineStep.INFO) }
    var routineName by remember { mutableStateOf("") }
    var routineDescription by remember { mutableStateOf("") }
    var selectedImage by remember { mutableStateOf(routineImages[0]) }
    var exercises by remember { mutableStateOf<List<RoutineExercise>>(emptyList()) }
    var equipment by remember { mutableStateOf<List<String>>(emptyList()) }
    var isLoading by remember { mutableStateOf(false) }
    var showExercisePicker by remember { mutableStateOf(false) }

    val steps = CreateRoutineStep.values()
    val currentIndex = steps.indexOf(currentStep)
    val progress = (currentIndex + 1).toFloat() / steps.size

    fun handleNext() {
        when (currentStep) {
            CreateRoutineStep.INFO -> if (routineName.isNotEmpty()) currentStep = CreateRoutineStep.EXERCISES
            CreateRoutineStep.EXERCISES -> if (exercises.isNotEmpty()) currentStep = CreateRoutineStep.EQUIPMENT
            CreateRoutineStep.EQUIPMENT -> currentStep = CreateRoutineStep.REVIEW
            CreateRoutineStep.REVIEW -> {
                isLoading = true
                val routine = UserRoutine(
                    name = routineName,
                    description = routineDescription,
                    exercises = exercises,
                    equipment = equipment,
                    imageUrl = selectedImage
                )
                routineViewModel.createRoutine(routine) { success, _ ->
                    isLoading = false
                    if (success) onComplete()
                }
            }
        }
    }

    fun handleBack() {
        val prevIndex = currentIndex - 1
        if (prevIndex >= 0) currentStep = steps[prevIndex]
        else onCancel()
    }

    Column(modifier = Modifier.fillMaxSize().background(Background)) {
        // Header
        Row(
            modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp).padding(top = 50.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            IconButton(onClick = { handleBack() }) {
                Icon(Icons.Default.ArrowBack, null, tint = TextPrimary)
            }
            Column(modifier = Modifier.weight(1f).padding(horizontal = 8.dp)) {
                LinearProgressIndicator(
                    progress = { progress },
                    modifier = Modifier.fillMaxWidth().height(4.dp).clip(RoundedCornerShape(2.dp)),
                    color = Primary,
                    trackColor = Border
                )
                Spacer(Modifier.height(4.dp))
                Text("Step ${currentIndex + 1} of ${steps.size}", color = TextSecondary, fontSize = 12.sp)
            }
            TextButton(onClick = onCancel) { Text("Cancel", color = TextSecondary) }
        }

        // Content - weight(1f) fills remaining space
        Box(modifier = Modifier.weight(1f)) {
            when (currentStep) {
                CreateRoutineStep.INFO -> RoutineInfoStep(routineName, routineDescription, selectedImage,
                    { routineName = it }, { routineDescription = it }, { selectedImage = it })
                CreateRoutineStep.EXERCISES -> ExercisesStep(exercises,
                    onAddExercise = { showExercisePicker = true },
                    onRemoveExercise = { exercises = exercises.filter { e -> e.id != it } },
                    onUpdateExercise = { updated -> exercises = exercises.map { if (it.id == updated.id) updated else it } })
                CreateRoutineStep.EQUIPMENT -> EquipmentStep(equipment) { equipment = it }
                CreateRoutineStep.REVIEW -> ReviewStep(routineName, routineDescription, selectedImage, exercises, equipment)
            }
        }

        // Footer - always visible at bottom
        Button(
            onClick = { handleNext() },
            modifier = Modifier.fillMaxWidth().padding(horizontal = 24.dp).padding(bottom = 40.dp).height(56.dp),
            colors = ButtonDefaults.buttonColors(containerColor = Primary),
            shape = RoundedCornerShape(16.dp),
            enabled = !isLoading && when (currentStep) {
                CreateRoutineStep.INFO -> routineName.isNotEmpty()
                CreateRoutineStep.EXERCISES -> exercises.isNotEmpty()
                else -> true
            }
        ) {
            if (isLoading) {
                CircularProgressIndicator(color = Color.White, modifier = Modifier.size(24.dp))
            } else {
                Text(if (currentStep == CreateRoutineStep.REVIEW) "Create Routine" else "Continue", fontWeight = FontWeight.Bold)
                Spacer(Modifier.width(8.dp))
                Icon(if (currentStep == CreateRoutineStep.REVIEW) Icons.Default.Check else Icons.Default.ArrowForward, null)
            }
        }
    }

    // Exercise Picker
    if (showExercisePicker) {
        ExercisePickerDialog(
            onDismiss = { showExercisePicker = false },
            onSelect = { template ->
                exercises = exercises + RoutineExercise(
                    id = UUID.randomUUID().toString(),
                    name = template.name,
                    imageUrl = template.imageUrl,
                    sets = 3,
                    reps = 10,
                    restSeconds = 60
                )
                showExercisePicker = false
            }
        )
    }
}

@Composable
fun RoutineInfoStep(name: String, description: String, selectedImage: String, onNameChange: (String) -> Unit, onDescChange: (String) -> Unit, onImageChange: (String) -> Unit) {
    Column(modifier = Modifier.padding(24.dp).verticalScroll(rememberScrollState())) {
        Text("Create New Routine", fontSize = 28.sp, fontWeight = FontWeight.ExtraBold, color = TextPrimary)
        Spacer(Modifier.height(8.dp))
        Text("Give your routine a name and description", color = TextSecondary)
        Spacer(Modifier.height(32.dp))

        Text("Routine Name *", color = TextPrimary, fontWeight = FontWeight.SemiBold)
        Spacer(Modifier.height(8.dp))
        BasicTextField(
            value = name, onValueChange = onNameChange,
            modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(12.dp)).background(CardDark).border(1.dp, Border, RoundedCornerShape(12.dp)).padding(16.dp),
            textStyle = LocalTextStyle.current.copy(color = TextPrimary, fontSize = 16.sp),
            cursorBrush = SolidColor(Primary),
            decorationBox = { inner -> Box { if (name.isEmpty()) Text("e.g. Morning Workout", color = TextMuted); inner() } }
        )

        Spacer(Modifier.height(24.dp))

        Text("Description", color = TextPrimary, fontWeight = FontWeight.SemiBold)
        Spacer(Modifier.height(8.dp))
        BasicTextField(
            value = description, onValueChange = onDescChange,
            modifier = Modifier.fillMaxWidth().height(100.dp).clip(RoundedCornerShape(12.dp)).background(CardDark).border(1.dp, Border, RoundedCornerShape(12.dp)).padding(16.dp),
            textStyle = LocalTextStyle.current.copy(color = TextPrimary, fontSize = 14.sp),
            cursorBrush = SolidColor(Primary),
            decorationBox = { inner -> Box { if (description.isEmpty()) Text("Describe your workout...", color = TextMuted); inner() } }
        )

        Spacer(Modifier.height(24.dp))

        Text("Cover Image", color = TextPrimary, fontWeight = FontWeight.SemiBold)
        Spacer(Modifier.height(8.dp))
        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            routineImages.take(3).forEach { url ->
                AsyncImage(
                    model = url, contentDescription = null, contentScale = ContentScale.Crop,
                    modifier = Modifier.size(80.dp).clip(RoundedCornerShape(12.dp))
                        .border(3.dp, if (selectedImage == url) Primary else Color.Transparent, RoundedCornerShape(12.dp))
                        .clickable { onImageChange(url) }
                )
            }
        }
        Spacer(Modifier.height(8.dp))
        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            routineImages.drop(3).forEach { url ->
                AsyncImage(
                    model = url, contentDescription = null, contentScale = ContentScale.Crop,
                    modifier = Modifier.size(80.dp).clip(RoundedCornerShape(12.dp))
                        .border(3.dp, if (selectedImage == url) Primary else Color.Transparent, RoundedCornerShape(12.dp))
                        .clickable { onImageChange(url) }
                )
            }
        }
    }
}

@Composable
fun ExercisesStep(exercises: List<RoutineExercise>, onAddExercise: () -> Unit, onRemoveExercise: (String) -> Unit, onUpdateExercise: (RoutineExercise) -> Unit) {
    Column(modifier = Modifier.padding(24.dp)) {
        Text("Add Exercises", fontSize = 28.sp, fontWeight = FontWeight.ExtraBold, color = TextPrimary)
        Spacer(Modifier.height(8.dp))
        Text("Add exercises to your routine (${exercises.size} added)", color = TextSecondary)
        Spacer(Modifier.height(24.dp))

        Button(
            onClick = onAddExercise,
            modifier = Modifier.fillMaxWidth().height(56.dp),
            colors = ButtonDefaults.buttonColors(containerColor = CardDark),
            shape = RoundedCornerShape(12.dp)
        ) {
            Icon(Icons.Default.Add, null, tint = Primary)
            Spacer(Modifier.width(8.dp))
            Text("Add Exercise from Library", color = TextPrimary)
        }

        Spacer(Modifier.height(16.dp))

        LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.weight(1f, false)) {
            items(exercises) { exercise ->
                ExerciseListItem(exercise, onRemove = { onRemoveExercise(exercise.id) }, onUpdate = onUpdateExercise)
            }
        }
    }
}

@Composable
fun ExerciseListItem(exercise: RoutineExercise, onRemove: () -> Unit, onUpdate: (RoutineExercise) -> Unit) {
    var sets by remember { mutableStateOf(exercise.sets.toString()) }
    var reps by remember { mutableStateOf(exercise.reps.toString()) }

    Row(
        modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(12.dp)).background(CardDark).padding(12.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        AsyncImage(model = exercise.imageUrl, contentDescription = null, contentScale = ContentScale.Crop, modifier = Modifier.size(50.dp).clip(RoundedCornerShape(8.dp)))
        Spacer(Modifier.width(12.dp))
        Column(Modifier.weight(1f)) {
            Text(exercise.name, fontWeight = FontWeight.SemiBold, color = TextPrimary, fontSize = 14.sp)
            Spacer(Modifier.height(4.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                SmallInput("Sets", sets) { sets = it; onUpdate(exercise.copy(sets = it.toIntOrNull() ?: 3)) }
                SmallInput("Reps", reps) { reps = it; onUpdate(exercise.copy(reps = it.toIntOrNull() ?: 10)) }
            }
        }
        IconButton(onClick = onRemove) { Icon(Icons.Default.Delete, null, tint = Accent) }
    }
}

@Composable
fun SmallInput(label: String, value: String, onChange: (String) -> Unit) {
    Column {
        Text(label, fontSize = 10.sp, color = TextMuted)
        BasicTextField(
            value = value, onValueChange = onChange,
            modifier = Modifier.width(50.dp).clip(RoundedCornerShape(6.dp)).background(Background).padding(8.dp),
            textStyle = LocalTextStyle.current.copy(color = TextPrimary, fontSize = 12.sp),
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
            cursorBrush = SolidColor(Primary)
        )
    }
}

@Composable
fun EquipmentStep(selected: List<String>, onUpdate: (List<String>) -> Unit) {
    LazyColumn(
        modifier = Modifier.fillMaxSize().padding(horizontal = 24.dp),
        contentPadding = PaddingValues(top = 24.dp, bottom = 16.dp)
    ) {
        item {
            Text("Equipment Needed", fontSize = 28.sp, fontWeight = FontWeight.ExtraBold, color = TextPrimary)
            Spacer(Modifier.height(8.dp))
            Text("Select equipment for this routine (optional)", color = TextSecondary)
            Spacer(Modifier.height(24.dp))
        }

        items(commonEquipment.size) { index ->
            val item = commonEquipment[index]
            val isSelected = item in selected
            Row(
                modifier = Modifier.fillMaxWidth().padding(vertical = 6.dp)
                    .clip(RoundedCornerShape(12.dp)).background(if (isSelected) Primary.copy(alpha = 0.15f) else CardDark)
                    .clickable { onUpdate(if (isSelected) selected - item else selected + item) }
                    .padding(16.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Box(
                    modifier = Modifier.size(24.dp).clip(RoundedCornerShape(6.dp))
                        .background(if (isSelected) Primary else Color.Transparent)
                        .border(2.dp, if (isSelected) Primary else Border, RoundedCornerShape(6.dp)),
                    contentAlignment = Alignment.Center
                ) { if (isSelected) Icon(Icons.Default.Check, null, tint = Color.White, modifier = Modifier.size(16.dp)) }
                Spacer(Modifier.width(12.dp))
                Text(item, color = TextPrimary, fontWeight = FontWeight.Medium)
            }
        }
    }
}

@Composable
fun ReviewStep(name: String, description: String, imageUrl: String, exercises: List<RoutineExercise>, equipment: List<String>) {
    Column(modifier = Modifier.padding(24.dp).verticalScroll(rememberScrollState())) {
        Text("Review Routine", fontSize = 28.sp, fontWeight = FontWeight.ExtraBold, color = TextPrimary)
        Spacer(Modifier.height(8.dp))
        Text("Review your routine before creating", color = TextSecondary)
        Spacer(Modifier.height(24.dp))

        AsyncImage(model = imageUrl, contentDescription = null, contentScale = ContentScale.Crop, modifier = Modifier.fillMaxWidth().height(150.dp).clip(RoundedCornerShape(16.dp)))
        Spacer(Modifier.height(16.dp))
        Text(name, fontSize = 22.sp, fontWeight = FontWeight.Bold, color = TextPrimary)
        if (description.isNotEmpty()) {
            Spacer(Modifier.height(4.dp))
            Text(description, fontSize = 14.sp, color = TextSecondary)
        }

        Spacer(Modifier.height(24.dp))
        Text("Exercises (${exercises.size})", fontWeight = FontWeight.SemiBold, color = TextPrimary)
        Spacer(Modifier.height(8.dp))
        exercises.forEach { ex ->
            Row(modifier = Modifier.padding(vertical = 4.dp), verticalAlignment = Alignment.CenterVertically) {
                Text("•", color = Primary, fontWeight = FontWeight.Bold)
                Spacer(Modifier.width(8.dp))
                Text("${ex.name} - ${ex.sets}x${ex.reps}", color = TextSecondary, fontSize = 14.sp)
            }
        }

        if (equipment.isNotEmpty()) {
            Spacer(Modifier.height(24.dp))
            Text("Equipment (${equipment.size})", fontWeight = FontWeight.SemiBold, color = TextPrimary)
            Spacer(Modifier.height(8.dp))
            Text(equipment.joinToString(", "), color = TextSecondary, fontSize = 14.sp)
        }
    }
}

@Composable
fun ExercisePickerDialog(onDismiss: () -> Unit, onSelect: (ExerciseTemplate) -> Unit) {
    var searchQuery by remember { mutableStateOf("") }
    val filtered = exerciseLibrary.filter { searchQuery.isEmpty() || it.name.contains(searchQuery, ignoreCase = true) }

    AlertDialog(
        onDismissRequest = onDismiss,
        modifier = Modifier.fillMaxHeight(0.8f),
        containerColor = Background,
        title = { Text("Select Exercise", color = TextPrimary, fontWeight = FontWeight.Bold) },
        text = {
            Column {
                BasicTextField(
                    value = searchQuery, onValueChange = { searchQuery = it },
                    modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(12.dp)).background(CardDark).padding(12.dp),
                    textStyle = LocalTextStyle.current.copy(color = TextPrimary),
                    cursorBrush = SolidColor(Primary),
                    decorationBox = { inner -> Row(verticalAlignment = Alignment.CenterVertically) { Icon(Icons.Default.Search, null, tint = TextMuted); Spacer(Modifier.width(8.dp)); Box { if (searchQuery.isEmpty()) Text("Search...", color = TextMuted); inner() } } }
                )
                Spacer(Modifier.height(12.dp))
                LazyColumn(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    items(filtered.take(15)) { exercise ->
                        Row(
                            modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(10.dp)).background(CardDark).clickable { onSelect(exercise) }.padding(12.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            AsyncImage(model = exercise.imageUrl, contentDescription = null, contentScale = ContentScale.Crop, modifier = Modifier.size(40.dp).clip(RoundedCornerShape(8.dp)))
                            Spacer(Modifier.width(12.dp))
                            Column {
                                Text(exercise.name, color = TextPrimary, fontWeight = FontWeight.Medium, fontSize = 14.sp)
                                Text(exercise.muscleGroup, color = TextMuted, fontSize = 10.sp)
                            }
                        }
                    }
                }
            }
        },
        confirmButton = { TextButton(onClick = onDismiss) { Text("Cancel", color = TextSecondary) } }
    )
}
