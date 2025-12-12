import { IMAGES } from './theme';

// User profile types
export type Gender = 'male' | 'female' | 'other';
export type Goal = 'lose_weight' | 'build_muscle' | 'stay_fit' | 'gain_strength' | 'improve_endurance';
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
export type WorkoutLevel = 'Beginner' | 'Intermediate' | 'Advanced' | 'Custom';

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  gender: Gender;
  age: number;
  weight_kg: number;
  height_cm: number;
  goal: Goal;
  activity_level: ActivityLevel;
  favorites: string[];
  created_at: string;
}

export interface Exercise {
  id: string;
  name: string;
  reps?: number;
  sets: number;
  duration_sec?: number;
  rest_sec: number;
  description?: string;
}

export interface WorkoutRoutine {
  id: string;
  title: string;
  level: WorkoutLevel;
  duration_min: number;
  exercises: Exercise[];
  source: 'preset' | 'user';
  video_url?: string;
  tags: string[];
  image: string;
  calories: number;
  description: string;
}

export interface WorkoutLog {
  id: string;
  user_id: string;
  routine_id: string;
  routine_title: string;
  date: string;
  duration: number;
  calories_burned: number;
  notes?: string;
}

export interface Meal {
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface MealPlan {
  id: string;
  title: string;
  description: string;
  image: string;
  totalCalories: number;
  meals: {
    type: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack';
    items: Meal[];
  }[];
  tags: string[];
}

export interface MealIdea {
  id: string;
  title: string;
  type: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack';
  image: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  prepTime: number;
  ingredients: string[];
  instructions: string[];
}

export interface Article {
  id: string;
  title: string;
  content: string;
  image: string;
  tags: string[];
  type: 'article' | 'video';
  readTime?: number;
  videoUrl?: string;
  author: string;
  date: string;
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  duration_days: number;
  participants: number;
  image: string;
  progress?: number;
  enrolled?: boolean;
}

export interface ForumPost {
  id: string;
  title: string;
  content: string;
  author: string;
  date: string;
  replies: number;
  likes: number;
  category: string;
}

// Preset workout routines
export const PRESET_WORKOUTS: WorkoutRoutine[] = [
  {
    id: 'w1',
    title: 'Full Body Burn',
    level: 'Beginner',
    duration_min: 25,
    calories: 200,
    description: 'A complete full-body workout perfect for beginners. Build strength and endurance with compound movements.',
    image: IMAGES.workouts[0],
    source: 'preset',
    tags: ['Full Body', 'Strength', 'Beginner'],
    exercises: [
      { id: 'e1', name: 'Jumping Jacks', sets: 3, reps: 20, rest_sec: 30 },
      { id: 'e2', name: 'Bodyweight Squats', sets: 3, reps: 15, rest_sec: 45 },
      { id: 'e3', name: 'Push-ups', sets: 3, reps: 10, rest_sec: 45 },
      { id: 'e4', name: 'Lunges', sets: 3, reps: 12, rest_sec: 45 },
      { id: 'e5', name: 'Plank', sets: 3, duration_sec: 30, rest_sec: 30 },
    ],
  },
  {
    id: 'w2',
    title: 'HIIT Cardio Blast',
    level: 'Intermediate',
    duration_min: 30,
    calories: 350,
    description: 'High-intensity interval training to maximize calorie burn and improve cardiovascular fitness.',
    image: IMAGES.workouts[1],
    source: 'preset',
    tags: ['HIIT', 'Cardio', 'Fat Burn'],
    exercises: [
      { id: 'e6', name: 'Burpees', sets: 4, reps: 10, rest_sec: 30 },
      { id: 'e7', name: 'Mountain Climbers', sets: 4, duration_sec: 45, rest_sec: 20 },
      { id: 'e8', name: 'High Knees', sets: 4, duration_sec: 45, rest_sec: 20 },
      { id: 'e9', name: 'Jump Squats', sets: 4, reps: 15, rest_sec: 30 },
      { id: 'e10', name: 'Box Jumps', sets: 3, reps: 12, rest_sec: 45 },
    ],
  },
  {
    id: 'w3',
    title: 'Core Crusher',
    level: 'Intermediate',
    duration_min: 20,
    calories: 180,
    description: 'Intense core workout targeting all abdominal muscles for a stronger midsection.',
    image: IMAGES.workouts[2],
    source: 'preset',
    tags: ['Core', 'Abs', 'Strength'],
    exercises: [
      { id: 'e11', name: 'Crunches', sets: 4, reps: 20, rest_sec: 30 },
      { id: 'e12', name: 'Russian Twists', sets: 3, reps: 30, rest_sec: 30 },
      { id: 'e13', name: 'Leg Raises', sets: 3, reps: 15, rest_sec: 30 },
      { id: 'e14', name: 'Bicycle Crunches', sets: 3, reps: 20, rest_sec: 30 },
      { id: 'e15', name: 'Plank Hold', sets: 3, duration_sec: 60, rest_sec: 30 },
    ],
  },
  {
    id: 'w4',
    title: 'Upper Body Power',
    level: 'Advanced',
    duration_min: 45,
    calories: 400,
    description: 'Build serious upper body strength with this challenging workout targeting chest, back, and arms.',
    image: IMAGES.workouts[3],
    source: 'preset',
    tags: ['Upper Body', 'Strength', 'Muscle'],
    exercises: [
      { id: 'e16', name: 'Pull-ups', sets: 4, reps: 10, rest_sec: 60 },
      { id: 'e17', name: 'Diamond Push-ups', sets: 4, reps: 12, rest_sec: 45 },
      { id: 'e18', name: 'Dips', sets: 4, reps: 12, rest_sec: 45 },
      { id: 'e19', name: 'Pike Push-ups', sets: 3, reps: 10, rest_sec: 45 },
      { id: 'e20', name: 'Chin-ups', sets: 3, reps: 8, rest_sec: 60 },
    ],
  },
  {
    id: 'w5',
    title: 'Leg Day Destroyer',
    level: 'Advanced',
    duration_min: 50,
    calories: 450,
    description: 'Comprehensive lower body workout for building powerful legs and glutes.',
    image: IMAGES.workouts[4],
    source: 'preset',
    tags: ['Legs', 'Glutes', 'Strength'],
    exercises: [
      { id: 'e21', name: 'Barbell Squats', sets: 5, reps: 8, rest_sec: 90 },
      { id: 'e22', name: 'Romanian Deadlifts', sets: 4, reps: 10, rest_sec: 60 },
      { id: 'e23', name: 'Walking Lunges', sets: 4, reps: 20, rest_sec: 60 },
      { id: 'e24', name: 'Calf Raises', sets: 4, reps: 15, rest_sec: 45 },
      { id: 'e25', name: 'Glute Bridges', sets: 4, reps: 15, rest_sec: 45 },
    ],
  },
  {
    id: 'w6',
    title: 'Morning Energizer',
    level: 'Beginner',
    duration_min: 15,
    calories: 120,
    description: 'Quick morning routine to wake up your body and boost energy for the day ahead.',
    image: IMAGES.workouts[5],
    source: 'preset',
    tags: ['Morning', 'Energy', 'Quick'],
    exercises: [
      { id: 'e26', name: 'Arm Circles', sets: 2, duration_sec: 30, rest_sec: 15 },
      { id: 'e27', name: 'Bodyweight Squats', sets: 2, reps: 15, rest_sec: 30 },
      { id: 'e28', name: 'Push-ups', sets: 2, reps: 10, rest_sec: 30 },
      { id: 'e29', name: 'High Knees', sets: 2, duration_sec: 30, rest_sec: 20 },
      { id: 'e30', name: 'Stretching', sets: 1, duration_sec: 120, rest_sec: 0 },
    ],
  },
  {
    id: 'w7',
    title: 'Yoga Flow',
    level: 'Beginner',
    duration_min: 30,
    calories: 150,
    description: 'Relaxing yoga sequence for flexibility, balance, and mental clarity.',
    image: IMAGES.workouts[6],
    source: 'preset',
    tags: ['Yoga', 'Flexibility', 'Mindfulness'],
    exercises: [
      { id: 'e31', name: 'Sun Salutation', sets: 3, duration_sec: 120, rest_sec: 30 },
      { id: 'e32', name: 'Warrior Pose', sets: 2, duration_sec: 60, rest_sec: 15 },
      { id: 'e33', name: 'Downward Dog', sets: 3, duration_sec: 45, rest_sec: 15 },
      { id: 'e34', name: 'Tree Pose', sets: 2, duration_sec: 45, rest_sec: 15 },
      { id: 'e35', name: 'Savasana', sets: 1, duration_sec: 180, rest_sec: 0 },
    ],
  },
  {
    id: 'w8',
    title: 'Strength Circuit',
    level: 'Intermediate',
    duration_min: 40,
    calories: 320,
    description: 'Circuit training combining strength and cardio for maximum efficiency.',
    image: IMAGES.workouts[7],
    source: 'preset',
    tags: ['Circuit', 'Strength', 'Cardio'],
    exercises: [
      { id: 'e36', name: 'Kettlebell Swings', sets: 4, reps: 15, rest_sec: 30 },
      { id: 'e37', name: 'Push-ups', sets: 4, reps: 15, rest_sec: 30 },
      { id: 'e38', name: 'Goblet Squats', sets: 4, reps: 12, rest_sec: 30 },
      { id: 'e39', name: 'Rows', sets: 4, reps: 12, rest_sec: 30 },
      { id: 'e40', name: 'Burpees', sets: 3, reps: 10, rest_sec: 45 },
    ],
  },
  {
    id: 'w9',
    title: 'Athletic Performance',
    level: 'Advanced',
    duration_min: 55,
    calories: 500,
    description: 'Elite-level training for athletes looking to improve speed, power, and agility.',
    image: IMAGES.workouts[8],
    source: 'preset',
    tags: ['Athletic', 'Performance', 'Power'],
    exercises: [
      { id: 'e41', name: 'Box Jumps', sets: 5, reps: 10, rest_sec: 60 },
      { id: 'e42', name: 'Power Cleans', sets: 4, reps: 6, rest_sec: 90 },
      { id: 'e43', name: 'Sprint Intervals', sets: 6, duration_sec: 30, rest_sec: 60 },
      { id: 'e44', name: 'Agility Ladder', sets: 4, duration_sec: 45, rest_sec: 30 },
      { id: 'e45', name: 'Medicine Ball Slams', sets: 4, reps: 12, rest_sec: 45 },
    ],
  },
];

// Meal plans
export const MEAL_PLANS: MealPlan[] = [
  {
    id: 'mp1',
    title: 'Lean Muscle Builder',
    description: 'High protein meal plan designed to support muscle growth and recovery.',
    image: IMAGES.meals[0],
    totalCalories: 2200,
    tags: ['High Protein', 'Muscle', 'Bulking'],
    meals: [
      {
        type: 'Breakfast',
        items: [
          { name: 'Egg White Omelette', calories: 250, protein: 25, carbs: 5, fat: 8 },
          { name: 'Whole Grain Toast', calories: 120, protein: 4, carbs: 22, fat: 2 },
        ],
      },
      {
        type: 'Lunch',
        items: [
          { name: 'Grilled Chicken Breast', calories: 350, protein: 45, carbs: 0, fat: 8 },
          { name: 'Brown Rice', calories: 200, protein: 5, carbs: 42, fat: 2 },
          { name: 'Steamed Vegetables', calories: 80, protein: 3, carbs: 15, fat: 1 },
        ],
      },
      {
        type: 'Dinner',
        items: [
          { name: 'Salmon Fillet', calories: 400, protein: 40, carbs: 0, fat: 22 },
          { name: 'Sweet Potato', calories: 180, protein: 4, carbs: 40, fat: 0 },
          { name: 'Mixed Salad', calories: 100, protein: 2, carbs: 12, fat: 5 },
        ],
      },
      {
        type: 'Snack',
        items: [
          { name: 'Greek Yogurt', calories: 150, protein: 15, carbs: 10, fat: 5 },
          { name: 'Almonds', calories: 170, protein: 6, carbs: 6, fat: 15 },
        ],
      },
    ],
  },
  {
    id: 'mp2',
    title: 'Fat Loss Focus',
    description: 'Calorie-controlled plan with balanced macros for sustainable fat loss.',
    image: IMAGES.meals[1],
    totalCalories: 1600,
    tags: ['Low Calorie', 'Fat Loss', 'Cutting'],
    meals: [
      {
        type: 'Breakfast',
        items: [
          { name: 'Overnight Oats', calories: 280, protein: 12, carbs: 45, fat: 6 },
          { name: 'Berries', calories: 50, protein: 1, carbs: 12, fat: 0 },
        ],
      },
      {
        type: 'Lunch',
        items: [
          { name: 'Turkey Wrap', calories: 320, protein: 28, carbs: 30, fat: 10 },
          { name: 'Side Salad', calories: 60, protein: 2, carbs: 8, fat: 3 },
        ],
      },
      {
        type: 'Dinner',
        items: [
          { name: 'Grilled Fish', calories: 280, protein: 35, carbs: 0, fat: 12 },
          { name: 'Quinoa', calories: 180, protein: 8, carbs: 32, fat: 3 },
          { name: 'Roasted Vegetables', calories: 100, protein: 3, carbs: 18, fat: 3 },
        ],
      },
      {
        type: 'Snack',
        items: [
          { name: 'Protein Shake', calories: 150, protein: 25, carbs: 5, fat: 2 },
          { name: 'Apple', calories: 80, protein: 0, carbs: 20, fat: 0 },
        ],
      },
    ],
  },
  {
    id: 'mp3',
    title: 'Energy Boost',
    description: 'Carb-focused plan for active individuals needing sustained energy.',
    image: IMAGES.meals[2],
    totalCalories: 2500,
    tags: ['High Carb', 'Energy', 'Performance'],
    meals: [
      {
        type: 'Breakfast',
        items: [
          { name: 'Banana Pancakes', calories: 400, protein: 12, carbs: 65, fat: 10 },
          { name: 'Maple Syrup', calories: 100, protein: 0, carbs: 25, fat: 0 },
        ],
      },
      {
        type: 'Lunch',
        items: [
          { name: 'Pasta with Chicken', calories: 550, protein: 35, carbs: 70, fat: 12 },
          { name: 'Garlic Bread', calories: 150, protein: 4, carbs: 25, fat: 5 },
        ],
      },
      {
        type: 'Dinner',
        items: [
          { name: 'Beef Stir Fry', calories: 450, protein: 35, carbs: 40, fat: 15 },
          { name: 'Jasmine Rice', calories: 250, protein: 5, carbs: 55, fat: 1 },
        ],
      },
      {
        type: 'Snack',
        items: [
          { name: 'Energy Bar', calories: 250, protein: 10, carbs: 35, fat: 8 },
          { name: 'Orange Juice', calories: 120, protein: 2, carbs: 28, fat: 0 },
        ],
      },
    ],
  },
];

// Meal ideas
export const MEAL_IDEAS: MealIdea[] = [
  {
    id: 'mi1',
    title: 'Protein Power Bowl',
    type: 'Breakfast',
    image: IMAGES.meals[0],
    calories: 380,
    protein: 28,
    carbs: 35,
    fat: 12,
    prepTime: 10,
    ingredients: ['Greek yogurt', 'Granola', 'Mixed berries', 'Honey', 'Chia seeds', 'Almonds'],
    instructions: ['Add Greek yogurt to bowl', 'Top with granola and berries', 'Drizzle with honey', 'Sprinkle chia seeds and almonds'],
  },
  {
    id: 'mi2',
    title: 'Avocado Toast Supreme',
    type: 'Breakfast',
    image: IMAGES.meals[1],
    calories: 420,
    protein: 18,
    carbs: 38,
    fat: 22,
    prepTime: 8,
    ingredients: ['Whole grain bread', 'Avocado', 'Eggs', 'Cherry tomatoes', 'Feta cheese', 'Red pepper flakes'],
    instructions: ['Toast bread until golden', 'Mash avocado and spread on toast', 'Top with poached eggs', 'Add tomatoes and feta', 'Season with pepper flakes'],
  },
  {
    id: 'mi3',
    title: 'Grilled Chicken Salad',
    type: 'Lunch',
    image: IMAGES.meals[2],
    calories: 450,
    protein: 42,
    carbs: 18,
    fat: 24,
    prepTime: 20,
    ingredients: ['Chicken breast', 'Mixed greens', 'Cherry tomatoes', 'Cucumber', 'Olive oil', 'Balsamic vinegar'],
    instructions: ['Season and grill chicken', 'Prepare salad base with greens', 'Add vegetables', 'Slice chicken and place on top', 'Dress with oil and vinegar'],
  },
  {
    id: 'mi4',
    title: 'Quinoa Buddha Bowl',
    type: 'Lunch',
    image: IMAGES.meals[3],
    calories: 520,
    protein: 22,
    carbs: 65,
    fat: 18,
    prepTime: 25,
    ingredients: ['Quinoa', 'Chickpeas', 'Sweet potato', 'Kale', 'Tahini', 'Lemon'],
    instructions: ['Cook quinoa according to package', 'Roast sweet potato and chickpeas', 'Massage kale with olive oil', 'Assemble bowl', 'Drizzle with tahini dressing'],
  },
  {
    id: 'mi5',
    title: 'Salmon with Vegetables',
    type: 'Dinner',
    image: IMAGES.meals[4],
    calories: 580,
    protein: 45,
    carbs: 28,
    fat: 32,
    prepTime: 30,
    ingredients: ['Salmon fillet', 'Asparagus', 'Lemon', 'Garlic', 'Olive oil', 'Dill'],
    instructions: ['Preheat oven to 400°F', 'Season salmon with garlic and dill', 'Arrange asparagus around salmon', 'Drizzle with olive oil and lemon', 'Bake for 20 minutes'],
  },
  {
    id: 'mi6',
    title: 'Lean Beef Stir Fry',
    type: 'Dinner',
    image: IMAGES.meals[5],
    calories: 490,
    protein: 38,
    carbs: 42,
    fat: 18,
    prepTime: 25,
    ingredients: ['Lean beef strips', 'Bell peppers', 'Broccoli', 'Soy sauce', 'Ginger', 'Brown rice'],
    instructions: ['Cook rice according to package', 'Stir fry beef until browned', 'Add vegetables and stir fry', 'Add soy sauce and ginger', 'Serve over rice'],
  },
];

// Articles
export const ARTICLES: Article[] = [
  {
    id: 'a1',
    title: '10 Tips for Building Muscle Naturally',
    content: 'Building muscle requires a combination of proper nutrition, consistent training, and adequate rest. Focus on compound movements, progressive overload, and eating enough protein to support muscle growth.',
    image: IMAGES.articles[0],
    tags: ['Muscle', 'Training', 'Nutrition'],
    type: 'article',
    readTime: 5,
    author: 'Coach Mike',
    date: '2024-12-10',
  },
  {
    id: 'a2',
    title: 'The Science of Fat Loss',
    content: 'Understanding the science behind fat loss can help you achieve your goals more effectively. Learn about caloric deficit, metabolism, and the role of exercise in burning fat.',
    image: IMAGES.articles[1],
    tags: ['Fat Loss', 'Science', 'Nutrition'],
    type: 'article',
    readTime: 7,
    author: 'Dr. Sarah Johnson',
    date: '2024-12-08',
  },
  {
    id: 'a3',
    title: 'Perfect Your Squat Form',
    content: 'The squat is one of the most effective exercises for building lower body strength. Learn proper form to maximize results and prevent injury.',
    image: IMAGES.articles[2],
    tags: ['Technique', 'Legs', 'Strength'],
    type: 'video',
    readTime: 12,
    videoUrl: 'https://example.com/squat-video',
    author: 'Fitness Pro',
    date: '2024-12-05',
  },
  {
    id: 'a4',
    title: 'Recovery: The Missing Piece',
    content: 'Many athletes overlook the importance of recovery. Learn about sleep, nutrition timing, and active recovery techniques to optimize your results.',
    image: IMAGES.articles[3],
    tags: ['Recovery', 'Sleep', 'Performance'],
    type: 'article',
    readTime: 6,
    author: 'Coach Lisa',
    date: '2024-12-01',
  },
];

// Challenges
export const CHALLENGES: Challenge[] = [
  {
    id: 'c1',
    title: '30-Day Transformation',
    description: 'Complete daily workouts for 30 days and transform your body and mind.',
    duration_days: 30,
    participants: 2847,
    image: IMAGES.workouts[0],
    progress: 0,
    enrolled: false,
  },
  {
    id: 'c2',
    title: 'Core Strength Challenge',
    description: 'Build a rock-solid core with this 14-day ab challenge.',
    duration_days: 14,
    participants: 1523,
    image: IMAGES.workouts[2],
    progress: 0,
    enrolled: false,
  },
  {
    id: 'c3',
    title: '10K Steps Daily',
    description: 'Walk 10,000 steps every day for a week. Simple but effective!',
    duration_days: 7,
    participants: 4210,
    image: IMAGES.workouts[5],
    progress: 0,
    enrolled: false,
  },
];

// Forum posts
export const FORUM_POSTS: ForumPost[] = [
  {
    id: 'fp1',
    title: 'Best pre-workout meals?',
    content: 'What do you all eat before your workouts? Looking for some quick and easy ideas.',
    author: 'FitnessFan123',
    date: '2024-12-12',
    replies: 24,
    likes: 45,
    category: 'Nutrition',
  },
  {
    id: 'fp2',
    title: 'How to stay motivated during winter?',
    content: 'Finding it hard to stay motivated with the cold weather. Any tips?',
    author: 'WinterWarrior',
    date: '2024-12-11',
    replies: 18,
    likes: 32,
    category: 'Motivation',
  },
  {
    id: 'fp3',
    title: 'Beginner routine recommendations',
    content: 'Just starting out on my fitness journey. What routines would you recommend?',
    author: 'NewToFitness',
    date: '2024-12-10',
    replies: 35,
    likes: 67,
    category: 'Workouts',
  },
  {
    id: 'fp4',
    title: 'Progress pics - 3 months in!',
    content: 'Sharing my progress after 3 months of consistent training. So proud!',
    author: 'TransformationKing',
    date: '2024-12-09',
    replies: 52,
    likes: 128,
    category: 'Progress',
  },
];

// Available exercises for custom routine builder
export const AVAILABLE_EXERCISES: Exercise[] = [
  { id: 'ae1', name: 'Push-ups', sets: 3, reps: 10, rest_sec: 30 },
  { id: 'ae2', name: 'Pull-ups', sets: 3, reps: 8, rest_sec: 45 },
  { id: 'ae3', name: 'Squats', sets: 3, reps: 15, rest_sec: 45 },
  { id: 'ae4', name: 'Lunges', sets: 3, reps: 12, rest_sec: 30 },
  { id: 'ae5', name: 'Plank', sets: 3, duration_sec: 30, rest_sec: 30 },
  { id: 'ae6', name: 'Burpees', sets: 3, reps: 10, rest_sec: 45 },
  { id: 'ae7', name: 'Mountain Climbers', sets: 3, duration_sec: 30, rest_sec: 30 },
  { id: 'ae8', name: 'Jumping Jacks', sets: 3, reps: 20, rest_sec: 20 },
  { id: 'ae9', name: 'Crunches', sets: 3, reps: 20, rest_sec: 30 },
  { id: 'ae10', name: 'Russian Twists', sets: 3, reps: 20, rest_sec: 30 },
  { id: 'ae11', name: 'Leg Raises', sets: 3, reps: 15, rest_sec: 30 },
  { id: 'ae12', name: 'Dips', sets: 3, reps: 12, rest_sec: 45 },
  { id: 'ae13', name: 'Box Jumps', sets: 3, reps: 10, rest_sec: 45 },
  { id: 'ae14', name: 'High Knees', sets: 3, duration_sec: 30, rest_sec: 20 },
  { id: 'ae15', name: 'Bicycle Crunches', sets: 3, reps: 20, rest_sec: 30 },
  { id: 'ae16', name: 'Deadlifts', sets: 3, reps: 10, rest_sec: 60 },
  { id: 'ae17', name: 'Bench Press', sets: 3, reps: 10, rest_sec: 60 },
  { id: 'ae18', name: 'Shoulder Press', sets: 3, reps: 10, rest_sec: 45 },
  { id: 'ae19', name: 'Bicep Curls', sets: 3, reps: 12, rest_sec: 30 },
  { id: 'ae20', name: 'Tricep Extensions', sets: 3, reps: 12, rest_sec: 30 },
];

// Goal options
export const GOAL_OPTIONS = [
  { value: 'lose_weight', label: 'Lose Weight', icon: 'trending-down' },
  { value: 'build_muscle', label: 'Build Muscle', icon: 'fitness' },
  { value: 'stay_fit', label: 'Stay Fit', icon: 'heart' },
  { value: 'gain_strength', label: 'Gain Strength', icon: 'flash' },
  { value: 'improve_endurance', label: 'Improve Endurance', icon: 'speedometer' },
];

// Activity level options
export const ACTIVITY_LEVEL_OPTIONS = [
  { value: 'sedentary', label: 'Sedentary', description: 'Little to no exercise' },
  { value: 'light', label: 'Lightly Active', description: '1-3 days/week' },
  { value: 'moderate', label: 'Moderately Active', description: '3-5 days/week' },
  { value: 'active', label: 'Very Active', description: '6-7 days/week' },
  { value: 'very_active', label: 'Extremely Active', description: 'Athlete level' },
];
