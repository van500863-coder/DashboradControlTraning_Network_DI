<script setup>
import { ref, onMounted, computed } from 'vue';
import { db } from '../firebase';
import { collection, getDocs, doc, updateDoc } from 'firebase/firestore';
import { BookOpen, Edit2, Check, X } from 'lucide-vue-next';

const students = ref([]);
const coursesList = ref([]);
const activeCourse = ref('');
const loading = ref(true);

const editingId = ref(null);
const editScore = ref("");

const fetchData = async () => {
  loading.value = true;
  
  const courseData = await getDocs(collection(db, "courses"));
  coursesList.value = courseData.docs.map(doc => doc.data().name);
  
  if (coursesList.value.length > 0 && !activeCourse.value) {
    activeCourse.value = coursesList.value[0];
  }

  const studentData = await getDocs(collection(db, "students"));
  students.value = studentData.docs.map(doc => ({ ...doc.data(), id: doc.id }));
  
  loading.value = false;
};

onMounted(fetchData);

const filteredStudents = computed(() => {
  return students.value.filter(s => s.course === activeCourse.value);
});

const getGrade = (score) => {
  const s = Number(score);
  if (score === "" || score === null || score === undefined || isNaN(s)) return "មិនទាន់មាន";
  if (s >= 90) return "A (ល្អណាស់)";
  if (s >= 80) return "B (ល្អ)";
  if (s >= 70) return "C (បង្គួរ)";
  if (s >= 60) return "D (មធ្យម)";
  if (s >= 50) return "E (ខ្សោយ)";
  return "F (ធ្លាក់)";
};

const startEdit = (student) => {
  editingId.value = student.id;
  editScore.value = student.score !== undefined ? student.score : "";
};

const saveScore = async (id) => {
  const studentDoc = doc(db, "students", id);
  await updateDoc(studentDoc, { score: editScore.value !== "" ? Number(editScore.value) : "" });
  editingId.value = null;
  fetchData();
};

const cancelEdit = () => {
  editingId.value = null;
};
</script>

<template>
  <div class="space-y-6 animate-in fade-in duration-500">
    <div class="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 mb-6">
      <h2 class="text-2xl font-black text-slate-800 mb-6 flex items-center gap-2 border-b border-slate-100 pb-4">
        <BookOpen class="text-indigo-600" /> គ្រប់គ្រងពិន្ទុតាមវគ្គសិក្សា
      </h2>
      
      <div class="flex flex-wrap gap-3 mb-8 bg-slate-50 p-2 rounded-2xl border border-slate-100">
        <div v-if="coursesList.length === 0" class="text-slate-400 font-bold text-sm p-2">មិនទាន់មានវគ្គសិក្សាទេ (សូមទៅបន្ថែមក្នុង Setting)</div>
        <button 
          v-for="course in coursesList" :key="course"
          @click="activeCourse = course"
          :class="['px-6 py-2.5 rounded-xl font-bold transition-all text-sm', 
            activeCourse === course ? 'bg-indigo-600 text-white shadow-md' : 'bg-transparent text-slate-500 hover:bg-slate-200']"
        >
          {{ course }}
        </button>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead class="bg-slate-50 text-slate-500 text-xs uppercase font-bold">
            <tr>
              <th class="py-4 px-4 border-b border-slate-100">ឈ្មោះសិស្ស</th>
              <th class="py-4 px-4 border-b border-slate-100">ជំនាន់</th>
              <th class="py-4 px-4 border-b border-slate-100 text-center">ពិន្ទុ (Score)</th>
              <th class="py-4 px-4 border-b border-slate-100 text-center">និទ្ទេស (Grade)</th>
              <th class="py-4 px-4 border-b border-slate-100 text-center">សកម្មភាព</th>
            </tr>
          </thead>
          <tbody class="text-sm">
            <tr v-if="loading"><td colspan="5" class="text-center py-10 font-bold text-slate-400">កំពុងទាញទិន្នន័យ...</td></tr>
            <tr v-else-if="filteredStudents.length === 0"><td colspan="5" class="text-center py-10 font-bold text-slate-400">មិនទាន់មានសិស្សក្នុងវគ្គនេះទេ</td></tr>
            <tr v-else v-for="student in filteredStudents" :key="student.id" class="border-b border-slate-50 hover:bg-slate-50 transition-colors">
              <td class="py-4 px-4 font-black text-slate-800">{{ student.name }}</td>
              <td class="py-4 px-4 font-bold text-slate-600">{{ student.generation }}</td>
              
              <td class="py-4 px-4 text-center">
                <div v-if="editingId === student.id" class="flex items-center justify-center gap-2">
                  <input type="number" min="0" max="100" v-model="editScore" class="w-24 px-3 py-1.5 bg-indigo-50 border-2 border-indigo-400 rounded-lg text-center font-bold text-indigo-800 outline-none focus:ring-2 focus:ring-indigo-300" autofocus />
                </div>
                <span v-else class="font-black text-lg" :class="student.score !== undefined && student.score !== '' ? 'text-indigo-600' : 'text-slate-300'">
                  {{ student.score !== undefined && student.score !== '' ? student.score : '-' }}
                </span>
              </td>

              <td class="py-4 px-4 text-center">
                <span v-if="editingId !== student.id && student.score !== undefined && student.score !== ''" class="px-3 py-1 rounded-lg font-black text-xs" :class="student.score >= 50 ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'">
                  {{ getGrade(student.score) }}
                </span>
                <span v-else-if="editingId !== student.id" class="text-xs text-slate-400 italic font-bold">គ្មាន</span>
              </td>

              <td class="py-4 px-4 text-center">
                <div v-if="editingId === student.id" class="flex items-center justify-center gap-2">
                  <button @click="saveScore(student.id)" class="p-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 shadow-sm transition-colors"><Check class="w-4 h-4" /></button>
                  <button @click="cancelEdit" class="p-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 shadow-sm transition-colors"><X class="w-4 h-4" /></button>
                </div>
                <button v-else @click="startEdit(student)" class="flex items-center gap-2 mx-auto text-xs font-black text-indigo-600 bg-indigo-50 px-4 py-2 rounded-lg hover:bg-indigo-100 transition-colors">
                  <Edit2 class="w-3 h-3" /> កែពិន្ទុ
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>