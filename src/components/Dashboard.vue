<script setup>
import { ref, onMounted, computed } from 'vue';
import { db } from '../firebase';
import { collection, addDoc, getDocs, deleteDoc, doc, query, updateDoc } from 'firebase/firestore';
import { Users, BookOpen, Search, Trash2, UserPlus, Edit2 } from 'lucide-vue-next';

const students = ref([]);
const availableCourses = ref([]);
const searchTerm = ref("");
const loading = ref(true);

const isEditing = ref(false);
const editingId = ref(null);

const formData = ref({
  name: "", gender: "ប្រុស", generation: "ជំនាន់ទី ១", course: "", phone: "", score: ""
});

const studentsRef = collection(db, "students");

const fetchData = async () => {
  loading.value = true;
  // ទាញវគ្គសិក្សា
  const courseData = await getDocs(collection(db, "courses"));
  availableCourses.value = courseData.docs.map(doc => doc.data().name);
  
  if (availableCourses.value.length > 0 && !formData.value.course) {
    formData.value.course = availableCourses.value[0];
  }

  // ទាញសិស្ស
  const data = await getDocs(query(studentsRef));
  students.value = data.docs.map(doc => ({ ...doc.data(), id: doc.id }));
  loading.value = false;
};

onMounted(fetchData);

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

const handleSubmit = async () => {
  if (!formData.value.name || !formData.value.phone || !formData.value.course) {
    return alert("សូមបំពេញព័ត៌មាន និងជ្រើសរើសវគ្គឲ្យគ្រប់!");
  }

  const studentData = {
    ...formData.value,
    score: formData.value.score !== "" ? Number(formData.value.score) : ""
  };

  if (isEditing.value) {
    const studentDoc = doc(db, "students", editingId.value);
    await updateDoc(studentDoc, studentData);
    isEditing.value = false;
    editingId.value = null;
  } else {
    await addDoc(studentsRef, studentData);
  }
  
  formData.value = { 
    name: "", gender: "ប្រុស", generation: "ជំនាន់ទី ១", 
    course: availableCourses.value.length > 0 ? availableCourses.value[0] : "", 
    phone: "", score: "" 
  };
  fetchData();
};

const handleEdit = (student) => {
  isEditing.value = true;
  editingId.value = student.id;
  formData.value = {
    name: student.name,
    gender: student.gender || "ប្រុស",
    generation: student.generation || "ជំនាន់ទី ១",
    course: student.course || "",
    phone: student.phone,
    score: student.score !== undefined ? student.score : ""
  };
};

const cancelEdit = () => {
  isEditing.value = false;
  editingId.value = null;
  formData.value = { 
    name: "", gender: "ប្រុស", generation: "ជំនាន់ទី ១", 
    course: availableCourses.value.length > 0 ? availableCourses.value[0] : "", 
    phone: "", score: "" 
  };
};

const handleDelete = async (id) => {
  if (confirm("តើអ្នកពិតជាចង់លុបទិន្នន័យនេះមែនទេ?")) {
    await deleteDoc(doc(db, "students", id));
    fetchData();
  }
};

const filteredStudents = computed(() => students.value.filter(s => s.name.toLowerCase().includes(searchTerm.value.toLowerCase())));
</script>

<template>
  <div class="space-y-8 animate-in fade-in duration-500">
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 hover:shadow-md transition">
        <div class="bg-blue-100 p-4 rounded-xl text-blue-600"><Users class="w-6 h-6" /></div>
        <div><p class="text-sm font-bold text-slate-500">សិស្សសរុប</p><h3 class="text-2xl font-black text-slate-800">{{ students.length }} នាក់</h3></div>
      </div>
      <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 hover:shadow-md transition">
        <div class="bg-purple-100 p-4 rounded-xl text-purple-600"><BookOpen class="w-6 h-6" /></div>
        <div><p class="text-sm font-bold text-slate-500">វគ្គសិក្សាសរុប</p><h3 class="text-2xl font-black text-slate-800">{{ availableCourses.length }} វគ្គ</h3></div>
      </div>
    </div>

    <div class="grid grid-cols-1 xl:grid-cols-3 gap-8">
      <div class="xl:col-span-1 bg-white p-6 rounded-3xl shadow-sm border border-slate-100 h-fit sticky top-6">
        <div class="flex items-center gap-2 mb-6 border-b border-slate-100 pb-4">
          <Edit2 v-if="isEditing" class="w-5 h-5 text-orange-500" />
          <UserPlus v-else class="w-5 h-5 text-indigo-600" />
          <h2 class="text-lg font-black" :class="isEditing ? 'text-orange-600' : 'text-slate-800'">
            {{ isEditing ? 'កែប្រែព័ត៌មានសិស្ស' : 'ចុះឈ្មោះសិស្ស' }}
          </h2>
        </div>
        
        <form @submit.prevent="handleSubmit" class="space-y-4">
          <div>
            <label class="block text-xs font-bold text-slate-500 mb-1">ឈ្មោះសិស្ស</label>
            <input type="text" v-model="formData.name" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500"/>
          </div>
          
          <div>
            <label class="block text-xs font-bold text-slate-500 mb-1">ជ្រើសរើសវគ្គសិក្សា</label>
            <select v-model="formData.course" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 cursor-pointer">
              <option v-if="availableCourses.length === 0" value="">-- មិនទាន់មានវគ្គសិក្សាទេ (សូមទៅបញ្ជូលក្នុង Setting) --</option>
              <option v-for="c in availableCourses" :key="c" :value="c">{{ c }}</option>
            </select>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-bold text-slate-500 mb-1">ភេទ</label>
              <select v-model="formData.gender" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none">
                <option>ប្រុស</option>
                <option>ស្រី</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-bold text-slate-500 mb-1">ជំនាន់</label>
              <select v-model="formData.generation" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none">
                <option>ជំនាន់ទី ១</option>
                <option>ជំនាន់ទី ២</option>
                <option>ជំនាន់ទី ៣</option>
              </select>
            </div>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-bold text-slate-500 mb-1">លេខទូរស័ព្ទ</label>
              <input type="text" v-model="formData.phone" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500"/>
            </div>
            <div>
              <label class="block text-xs font-black text-indigo-600 mb-1">ពិន្ទុ (ស្រេចចិត្ត)</label>
              <input type="number" min="0" max="100" v-model="formData.score" placeholder="ឧ: 95" class="w-full px-4 py-2.5 bg-indigo-50 border border-indigo-200 text-indigo-800 font-bold rounded-xl outline-none focus:border-indigo-500"/>
              <p v-if="formData.score !== ''" class="text-[11px] font-bold mt-1.5" :class="formData.score >= 50 ? 'text-emerald-600' : 'text-red-500'">
                👉 និទ្ទេស: {{ getGrade(formData.score) }}
              </p>
            </div>
          </div>
          
          <div class="flex gap-3 mt-6">
            <button type="submit" :class="['flex-1 font-bold py-3 px-4 rounded-xl shadow-md transition-all', isEditing ? 'bg-orange-500 hover:bg-orange-600 text-white' : 'bg-indigo-600 hover:bg-indigo-700 text-white']">
              {{ isEditing ? 'កែប្រែទិន្នន័យ' : 'រក្សាទុក' }}
            </button>
            <button v-if="isEditing" type="button" @click="cancelEdit" class="bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold py-3 px-4 rounded-xl transition-all">បោះបង់</button>
          </div>
        </form>
      </div>

      <div class="xl:col-span-2 bg-white rounded-3xl shadow-sm border border-slate-100 p-6">
        <div class="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
          <h2 class="text-lg font-black text-slate-800">បញ្ជីឈ្មោះសិស្ស</h2>
          <div class="relative w-full sm:w-64">
            <Search class="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input type="text" v-model="searchTerm" placeholder="ស្វែងរកឈ្មោះ..." class="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 text-sm"/>
          </div>
        </div>
        
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead class="bg-slate-50 text-slate-500 text-xs uppercase font-bold">
              <tr>
                <th class="py-3 px-4 border-b">ឈ្មោះសិស្ស</th>
                <th class="py-3 px-4 border-b">វគ្គសិក្សា</th>
                <th class="py-3 px-4 border-b text-center">ពិន្ទុ / និទ្ទេស</th>
                <th class="py-3 px-4 border-b text-center">សកម្មភាព</th>
              </tr>
            </thead>
            <tbody class="text-sm">
              <tr v-if="loading"><td colspan="4" class="text-center py-10 font-bold text-slate-400">កំពុងទាញទិន្នន័យ...</td></tr>
              <tr v-else-if="filteredStudents.length === 0"><td colspan="4" class="text-center py-10 font-bold text-slate-400">គ្មានទិន្នន័យសិស្សទេ</td></tr>
              <tr v-else v-for="student in filteredStudents" :key="student.id" :class="['border-b transition-colors', editingId === student.id ? 'bg-orange-50' : 'hover:bg-slate-50']">
                <td class="py-4 px-4 font-bold text-slate-800">{{ student.name }}</td>
                <td class="py-4 px-4 text-slate-600 font-medium">{{ student.course || 'មិនមាន' }}</td>
                <td class="py-4 px-4 text-center">
                  <span v-if="student.score !== undefined && student.score !== ''" class="bg-indigo-100 text-indigo-800 px-3 py-1 rounded-lg font-bold text-xs border border-indigo-200">
                    {{ student.score }} - {{ getGrade(student.score) }}
                  </span>
                  <span v-else class="text-slate-400 italic text-xs">មិនទាន់មាន</span>
                </td>
                <td class="py-4 px-4">
                  <div class="flex items-center justify-center gap-2">
                    <button @click="handleEdit(student)" class="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"><Edit2 class="w-4 h-4" /></button>
                    <button @click="handleDelete(student.id)" class="p-2 text-red-400 hover:bg-red-50 rounded-lg transition-colors"><Trash2 class="w-4 h-4" /></button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>