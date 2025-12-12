package com.simran.fitlife.data

import com.simran.fitlife.model.Workout

// Pre-built exercise library
data class ExerciseTemplate(
    val id: String,
    val name: String,
    val description: String,
    val category: String,  // chest, back, legs, arms, shoulders, core, cardio
    val muscleGroup: String,
    val difficulty: String,  // beginner, intermediate, advanced
    val caloriesPerMinute: Int,
    val imageUrl: String
)

val exerciseLibrary = listOf(
    // Chest
    ExerciseTemplate("ex_1", "Push-Ups", "Classic bodyweight chest exercise", "chest", "Chest, Triceps", "beginner", 8, "https://images.unsplash.com/photo-1598971639058-fab3c3109a00?w=400"),
    ExerciseTemplate("ex_2", "Bench Press", "Barbell chest press on flat bench", "chest", "Chest, Triceps", "intermediate", 6, "https://images.unsplash.com/photo-1534368959876-26bf04f2c947?w=400"),
    ExerciseTemplate("ex_3", "Incline Dumbbell Press", "Upper chest focused press", "chest", "Upper Chest", "intermediate", 6, "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=400"),
    ExerciseTemplate("ex_4", "Chest Fly", "Isolation chest movement", "chest", "Chest", "beginner", 5, "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400"),
    
    // Back
    ExerciseTemplate("ex_5", "Pull-Ups", "Bodyweight back builder", "back", "Lats, Biceps", "intermediate", 9, "https://images.unsplash.com/photo-1598971457999-ca4ef48a9a71?w=400"),
    ExerciseTemplate("ex_6", "Lat Pulldown", "Machine lat isolation", "back", "Lats", "beginner", 5, "https://images.unsplash.com/photo-1534368959876-26bf04f2c947?w=400"),
    ExerciseTemplate("ex_7", "Bent Over Row", "Barbell back compound", "back", "Back, Biceps", "intermediate", 7, "https://images.unsplash.com/photo-1534368959876-26bf04f2c947?w=400"),
    ExerciseTemplate("ex_8", "Deadlift", "Full body posterior chain", "back", "Back, Glutes, Hamstrings", "advanced", 10, "https://images.unsplash.com/photo-1517963879433-6ad2b056d712?w=400"),
    
    // Legs
    ExerciseTemplate("ex_9", "Squats", "King of leg exercises", "legs", "Quads, Glutes", "beginner", 8, "https://images.unsplash.com/photo-1574680096145-d05b474e2155?w=400"),
    ExerciseTemplate("ex_10", "Lunges", "Unilateral leg builder", "legs", "Quads, Glutes", "beginner", 7, "https://images.unsplash.com/photo-1434682881908-b43d0467b798?w=400"),
    ExerciseTemplate("ex_11", "Leg Press", "Machine quad focus", "legs", "Quads", "beginner", 6, "https://images.unsplash.com/photo-1434682881908-b43d0467b798?w=400"),
    ExerciseTemplate("ex_12", "Romanian Deadlift", "Hamstring and glute focus", "legs", "Hamstrings, Glutes", "intermediate", 7, "https://images.unsplash.com/photo-1517963879433-6ad2b056d712?w=400"),
    ExerciseTemplate("ex_13", "Calf Raises", "Lower leg isolation", "legs", "Calves", "beginner", 4, "https://images.unsplash.com/photo-1434682881908-b43d0467b798?w=400"),
    
    // Arms
    ExerciseTemplate("ex_14", "Bicep Curls", "Classic arm builder", "arms", "Biceps", "beginner", 4, "https://images.unsplash.com/photo-1581009146145-b5ef050c149a?w=400"),
    ExerciseTemplate("ex_15", "Tricep Dips", "Bodyweight tricep exercise", "arms", "Triceps", "intermediate", 6, "https://images.unsplash.com/photo-1598971457999-ca4ef48a9a71?w=400"),
    ExerciseTemplate("ex_16", "Hammer Curls", "Forearm and bicep builder", "arms", "Biceps, Forearms", "beginner", 4, "https://images.unsplash.com/photo-1581009146145-b5ef050c149a?w=400"),
    ExerciseTemplate("ex_17", "Skull Crushers", "Tricep isolation", "arms", "Triceps", "intermediate", 5, "https://images.unsplash.com/photo-1598971457999-ca4ef48a9a71?w=400"),
    
    // Shoulders
    ExerciseTemplate("ex_18", "Overhead Press", "Shoulder compound movement", "shoulders", "Shoulders, Triceps", "intermediate", 6, "https://images.unsplash.com/photo-1532029837206-abbe2b7620e3?w=400"),
    ExerciseTemplate("ex_19", "Lateral Raises", "Side delt isolation", "shoulders", "Side Delts", "beginner", 4, "https://images.unsplash.com/photo-1532029837206-abbe2b7620e3?w=400"),
    ExerciseTemplate("ex_20", "Front Raises", "Front delt focus", "shoulders", "Front Delts", "beginner", 4, "https://images.unsplash.com/photo-1532029837206-abbe2b7620e3?w=400"),
    ExerciseTemplate("ex_21", "Face Pulls", "Rear delt and posture", "shoulders", "Rear Delts", "beginner", 4, "https://images.unsplash.com/photo-1532029837206-abbe2b7620e3?w=400"),
    
    // Core
    ExerciseTemplate("ex_22", "Plank", "Core stability exercise", "core", "Core", "beginner", 5, "https://images.unsplash.com/photo-1566241142559-40e1dab266c6?w=400"),
    ExerciseTemplate("ex_23", "Crunches", "Basic ab exercise", "core", "Abs", "beginner", 5, "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400"),
    ExerciseTemplate("ex_24", "Russian Twists", "Oblique focus", "core", "Obliques", "intermediate", 6, "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400"),
    ExerciseTemplate("ex_25", "Mountain Climbers", "Dynamic core and cardio", "core", "Core, Cardio", "intermediate", 10, "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400"),
    ExerciseTemplate("ex_26", "Leg Raises", "Lower ab focus", "core", "Lower Abs", "intermediate", 5, "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400"),
    
    // Cardio
    ExerciseTemplate("ex_27", "Running", "Classic cardio exercise", "cardio", "Full Body", "beginner", 12, "https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?w=400"),
    ExerciseTemplate("ex_28", "Jumping Jacks", "Bodyweight cardio", "cardio", "Full Body", "beginner", 8, "https://images.unsplash.com/photo-1601422407692-ec4eeec1d9b3?w=400"),
    ExerciseTemplate("ex_29", "Burpees", "Full body cardio blast", "cardio", "Full Body", "advanced", 14, "https://images.unsplash.com/photo-1601422407692-ec4eeec1d9b3?w=400"),
    ExerciseTemplate("ex_30", "High Knees", "Running in place", "cardio", "Legs, Core", "beginner", 10, "https://images.unsplash.com/photo-1601422407692-ec4eeec1d9b3?w=400"),
    ExerciseTemplate("ex_31", "Jump Rope", "Coordination and cardio", "cardio", "Full Body", "intermediate", 13, "https://images.unsplash.com/photo-1601422407692-ec4eeec1d9b3?w=400"),
    ExerciseTemplate("ex_32", "Cycling", "Low impact cardio", "cardio", "Legs", "beginner", 8, "https://images.unsplash.com/photo-1517649763962-0c623066013b?w=400")
)

// Pre-built workout templates
val workoutTemplates = listOf(
    Workout(
        id = "wt_1",
        title = "Full Body Blast",
        description = "Complete full body workout for all fitness levels",
        durationMinutes = 45,
        caloriesBurned = 350,
        imageUrl = "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800"
    ),
    Workout(
        id = "wt_2",
        title = "Upper Body Strength",
        description = "Build chest, back, and arm strength",
        durationMinutes = 40,
        caloriesBurned = 280,
        imageUrl = "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800"
    ),
    Workout(
        id = "wt_3",
        title = "Lower Body Power",
        description = "Legs and glutes focused workout",
        durationMinutes = 35,
        caloriesBurned = 320,
        imageUrl = "https://images.unsplash.com/photo-1574680096145-d05b474e2155?w=800"
    ),
    Workout(
        id = "wt_4",
        title = "HIIT Cardio",
        description = "High intensity interval training for fat burn",
        durationMinutes = 25,
        caloriesBurned = 400,
        imageUrl = "https://images.unsplash.com/photo-1601422407692-ec4eeec1d9b3?w=800"
    ),
    Workout(
        id = "wt_5",
        title = "Core Crusher",
        description = "Intense ab and core workout",
        durationMinutes = 20,
        caloriesBurned = 180,
        imageUrl = "https://images.unsplash.com/photo-1566241142559-40e1dab266c6?w=800"
    ),
    Workout(
        id = "wt_6",
        title = "Morning Stretch",
        description = "Gentle stretching to start your day",
        durationMinutes = 15,
        caloriesBurned = 80,
        imageUrl = "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=800"
    ),
    Workout(
        id = "wt_7",
        title = "Beginner Fitness",
        description = "Perfect for those just starting out",
        durationMinutes = 30,
        caloriesBurned = 200,
        imageUrl = "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800"
    ),
    Workout(
        id = "wt_8",
        title = "Advanced Strength",
        description = "Challenging workout for experienced lifters",
        durationMinutes = 60,
        caloriesBurned = 500,
        imageUrl = "https://images.unsplash.com/photo-1517963879433-6ad2b056d712?w=800"
    )
)
