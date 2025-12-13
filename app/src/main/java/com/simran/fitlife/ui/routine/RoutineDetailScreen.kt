package com.simran.fitlife.ui.routine

import android.content.Intent
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImage
import com.simran.fitlife.model.EquipmentItem
import com.simran.fitlife.model.RoutineExercise
import com.simran.fitlife.model.UserRoutine
import com.simran.fitlife.ui.theme.*
import com.simran.fitlife.viewmodel.RoutineViewModel

@Composable
fun RoutineDetailScreen(
    routine: UserRoutine,
    routineViewModel: RoutineViewModel,
    onBack: () -> Unit,
    onEdit: () -> Unit
) {
    val context = LocalContext.current
    var showDeleteDialog by remember { mutableStateOf(false) }
    var showEquipmentChecklist by remember { mutableStateOf(false) }
    var equipmentChecklist by remember { mutableStateOf(routine.equipment.map { EquipmentItem(it, false) }) }
    var localRoutine by remember { mutableStateOf(routine) }

    LazyColumn(
        modifier = Modifier.fillMaxSize().background(Background),
        contentPadding = PaddingValues(bottom = 100.dp)
    ) {
        // Header Image
        item {
            Box {
                AsyncImage(
                    model = routine.imageUrl,
                    contentDescription = null,
                    contentScale = ContentScale.Crop,
                    modifier = Modifier.fillMaxWidth().height(220.dp)
                )
                Box(modifier = Modifier.fillMaxWidth().height(220.dp).background(Color.Black.copy(alpha = 0.4f)))
                
                Row(
                    modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp).padding(top = 50.dp),
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    IconButton(onClick = onBack, modifier = Modifier.clip(CircleShape).background(Color.Black.copy(alpha = 0.3f))) {
                        Icon(Icons.Default.ArrowBack, null, tint = Color.White)
                    }
                    Row {
                        IconButton(onClick = onEdit, modifier = Modifier.clip(CircleShape).background(Color.Black.copy(alpha = 0.3f))) {
                            Icon(Icons.Default.Edit, null, tint = Color.White)
                        }
                        Spacer(Modifier.width(8.dp))
                        IconButton(onClick = { showDeleteDialog = true }, modifier = Modifier.clip(CircleShape).background(Color.Black.copy(alpha = 0.3f))) {
                            Icon(Icons.Default.Delete, null, tint = Accent)
                        }
                    }
                }

                Column(modifier = Modifier.align(Alignment.BottomStart).padding(16.dp)) {
                    if (localRoutine.isCompleted) {
                        Row(
                            modifier = Modifier.clip(RoundedCornerShape(8.dp)).background(Color(0xFF4CAF50)).padding(horizontal = 8.dp, vertical = 4.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Icon(Icons.Default.Check, null, tint = Color.White, modifier = Modifier.size(14.dp))
                            Spacer(Modifier.width(4.dp))
                            Text("Completed", color = Color.White, fontSize = 12.sp, fontWeight = FontWeight.Medium)
                        }
                        Spacer(Modifier.height(8.dp))
                    }
                    Text(routine.name, fontSize = 24.sp, fontWeight = FontWeight.Bold, color = Color.White)
                    if (routine.description.isNotEmpty()) {
                        Text(routine.description, fontSize = 14.sp, color = Color.White.copy(alpha = 0.8f))
                    }
                }
            }
        }

        // Stats Row
        item {
            Row(
                modifier = Modifier.fillMaxWidth().padding(16.dp),
                horizontalArrangement = Arrangement.SpaceEvenly
            ) {
                StatChip("💪", "${routine.exercises.size}", "Exercises")
                StatChip("🔧", "${routine.equipment.size}", "Equipment")
                StatChip("✓", "${routine.exercises.count { it.isCompleted }}/${routine.exercises.size}", "Done")
            }
        }

        // Action Buttons
        item {
            Row(
                modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp),
                horizontalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Button(
                    onClick = {
                        routineViewModel.markRoutineCompleted(routine.id, !localRoutine.isCompleted) {
                            localRoutine = localRoutine.copy(isCompleted = !localRoutine.isCompleted)
                        }
                    },
                    modifier = Modifier.weight(1f).height(48.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = if (localRoutine.isCompleted) CardDark else Color(0xFF4CAF50)),
                    shape = RoundedCornerShape(12.dp)
                ) {
                    Icon(if (localRoutine.isCompleted) Icons.Default.Refresh else Icons.Default.Check, null)
                    Spacer(Modifier.width(8.dp))
                    Text(if (localRoutine.isCompleted) "Undo" else "Complete", fontWeight = FontWeight.Bold)
                }
                
                if (routine.equipment.isNotEmpty()) {
                    Button(
                        onClick = { showEquipmentChecklist = true },
                        modifier = Modifier.weight(1f).height(48.dp),
                        colors = ButtonDefaults.buttonColors(containerColor = Primary),
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        Icon(Icons.Default.List, null)
                        Spacer(Modifier.width(8.dp))
                        Text("Checklist", fontWeight = FontWeight.Bold)
                    }
                }
            }
        }

        item { Spacer(Modifier.height(24.dp)) }

        // Exercises Section
        item {
            Text("Exercises", fontSize = 18.sp, fontWeight = FontWeight.Bold, color = TextPrimary, modifier = Modifier.padding(horizontal = 16.dp))
            Spacer(Modifier.height(12.dp))
        }

        items(localRoutine.exercises) { exercise ->
            ExerciseDetailCard(
                exercise = exercise,
                onToggleComplete = {
                    routineViewModel.toggleExerciseCompleted(localRoutine, exercise.id) { success ->
                        if (success) {
                            val updated = localRoutine.exercises.map { 
                                if (it.id == exercise.id) it.copy(isCompleted = !it.isCompleted) else it 
                            }
                            val allComplete = updated.all { it.isCompleted }
                            localRoutine = localRoutine.copy(exercises = updated, isCompleted = allComplete)
                        }
                    }
                }
            )
        }

        // Equipment Section
        if (routine.equipment.isNotEmpty()) {
            item { Spacer(Modifier.height(24.dp)) }
            item {
                Text("Equipment", fontSize = 18.sp, fontWeight = FontWeight.Bold, color = TextPrimary, modifier = Modifier.padding(horizontal = 16.dp))
                Spacer(Modifier.height(12.dp))
            }
            item {
                Row(
                    modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    routine.equipment.forEach { item ->
                        Text(
                            item,
                            modifier = Modifier.clip(RoundedCornerShape(20.dp)).background(CardDark).padding(horizontal = 12.dp, vertical = 6.dp),
                            color = TextSecondary,
                            fontSize = 12.sp
                        )
                    }
                }
            }
        }
    }

    // Delete Dialog
    if (showDeleteDialog) {
        AlertDialog(
            onDismissRequest = { showDeleteDialog = false },
            title = { Text("Delete Routine?", color = TextPrimary) },
            text = { Text("Are you sure you want to delete \"${routine.name}\"?", color = TextSecondary) },
            confirmButton = {
                TextButton(onClick = {
                    routineViewModel.deleteRoutine(routine.id) { onBack() }
                }) { Text("Delete", color = Accent) }
            },
            dismissButton = { TextButton(onClick = { showDeleteDialog = false }) { Text("Cancel", color = TextSecondary) } },
            containerColor = CardDark
        )
    }

    // Equipment Checklist Dialog
    if (showEquipmentChecklist) {
        EquipmentChecklistDialog(
            equipment = equipmentChecklist,
            onUpdate = { equipmentChecklist = it },
            onDismiss = { showEquipmentChecklist = false },
            onShare = {
                val checkedItems = equipmentChecklist.filter { it.isChecked }.map { "✓ ${it.name}" }
                val uncheckedItems = equipmentChecklist.filter { !it.isChecked }.map { "○ ${it.name}" }
                val message = "Equipment for ${routine.name}:\n${(uncheckedItems + checkedItems).joinToString("\n")}"
                val intent = Intent(Intent.ACTION_SEND).apply {
                    type = "text/plain"
                    putExtra(Intent.EXTRA_TEXT, message)
                }
                context.startActivity(Intent.createChooser(intent, "Share Equipment List"))
            }
        )
    }
}

@Composable
fun StatChip(emoji: String, value: String, label: String) {
    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        Text(emoji, fontSize = 24.sp)
        Spacer(Modifier.height(4.dp))
        Text(value, fontSize = 16.sp, fontWeight = FontWeight.Bold, color = TextPrimary)
        Text(label, fontSize = 10.sp, color = TextMuted)
    }
}

@Composable
fun ExerciseDetailCard(exercise: RoutineExercise, onToggleComplete: () -> Unit) {
    Row(
        modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 6.dp)
            .clip(RoundedCornerShape(12.dp)).background(CardDark)
            .clickable { onToggleComplete() }
            .padding(12.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Box(
            modifier = Modifier.size(28.dp).clip(RoundedCornerShape(8.dp))
                .background(if (exercise.isCompleted) Color(0xFF4CAF50) else Color.Transparent)
                .border(2.dp, if (exercise.isCompleted) Color(0xFF4CAF50) else Border, RoundedCornerShape(8.dp)),
            contentAlignment = Alignment.Center
        ) {
            if (exercise.isCompleted) Icon(Icons.Default.Check, null, tint = Color.White, modifier = Modifier.size(18.dp))
        }
        Spacer(Modifier.width(12.dp))
        AsyncImage(model = exercise.imageUrl, contentDescription = null, contentScale = ContentScale.Crop, modifier = Modifier.size(50.dp).clip(RoundedCornerShape(8.dp)))
        Spacer(Modifier.width(12.dp))
        Column(Modifier.weight(1f)) {
            Text(
                exercise.name,
                fontSize = 14.sp,
                fontWeight = FontWeight.SemiBold,
                color = if (exercise.isCompleted) TextMuted else TextPrimary,
                textDecoration = if (exercise.isCompleted) TextDecoration.LineThrough else null
            )
            Text("${exercise.sets} sets × ${exercise.reps} reps", fontSize = 12.sp, color = TextMuted)
        }
    }
}

@Composable
fun EquipmentChecklistDialog(
    equipment: List<EquipmentItem>,
    onUpdate: (List<EquipmentItem>) -> Unit,
    onDismiss: () -> Unit,
    onShare: () -> Unit
) {
    AlertDialog(
        onDismissRequest = onDismiss,
        containerColor = CardDark,
        title = { Text("Equipment Checklist", color = TextPrimary, fontWeight = FontWeight.Bold) },
        text = {
            Column {
                equipment.forEachIndexed { index, item ->
                    Row(
                        modifier = Modifier.fillMaxWidth().padding(vertical = 8.dp)
                            .clickable {
                                onUpdate(equipment.mapIndexed { i, e -> if (i == index) e.copy(isChecked = !e.isChecked) else e })
                            },
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Box(
                            modifier = Modifier.size(24.dp).clip(RoundedCornerShape(6.dp))
                                .background(if (item.isChecked) Color(0xFF4CAF50) else Color.Transparent)
                                .border(2.dp, if (item.isChecked) Color(0xFF4CAF50) else Border, RoundedCornerShape(6.dp)),
                            contentAlignment = Alignment.Center
                        ) { if (item.isChecked) Icon(Icons.Default.Check, null, tint = Color.White, modifier = Modifier.size(16.dp)) }
                        Spacer(Modifier.width(12.dp))
                        Text(
                            item.name,
                            color = if (item.isChecked) TextMuted else TextPrimary,
                            textDecoration = if (item.isChecked) TextDecoration.LineThrough else null
                        )
                    }
                }
            }
        },
        confirmButton = {
            Button(onClick = onShare, colors = ButtonDefaults.buttonColors(containerColor = Primary)) {
                Icon(Icons.Default.Share, null)
                Spacer(Modifier.width(8.dp))
                Text("Share via SMS")
            }
        },
        dismissButton = { TextButton(onClick = onDismiss) { Text("Close", color = TextSecondary) } }
    )
}
