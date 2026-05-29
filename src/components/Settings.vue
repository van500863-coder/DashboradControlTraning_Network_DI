<script setup>
import { ref, onMounted } from 'vue';
import { db } from '../firebase';
import { collection, addDoc, getDocs, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { Palette, Shield, Database, BookOpen, Plus, Trash2, Edit2, Check, X } from 'lucide-vue-next';

const activeSettingTab = ref('courses');
const newCourseName = ref("");
const coursesList = ref([]);
const loading = ref(true);

// State សម្រាប់មុខងារកែប្រែវគ្គសិក្សា
const editingCourseId = ref(null);
const editingCourseName = ref("");

const bgColors = [
  { id: 'slate', hex: '#f8fafc', name: 'ពណ៌ដើម (Slate)' },
  { id: 'blue', hex: '#eff6ff', name: 'ផ្ទៃមេឃខ្ចី (Light Blue)' },
  { id: 'green', hex: '#f0fdf4', name: 'បៃតងខ្ចី (Light Green)' },
  { id: 'rose', hex: '#fff1f2', name: 'ផ្កាឈូកខ្ចី (Light Rose)' },
  { id: 'amber', hex: '#fffbeb', name: 'លឿងខ្ចី (Light Amber)' },
  { id: 'dark', hex: '#1e293b', name: 'ងងឹត (Dark Mode)' }
];

const changeAppBackground = (colorHex) => {
  document.body.style.backgroundColor = colorHex;
  if(colorHex === '#1e293b') {
    document.body.style.color = '#f8fafc';
  } else {
    document.body.style.color = '#1e293b';
  }
};

const fetchCourses = async () => {
  loading.value = true;
  const data = await getDocs(collection(db, "courses"));
  coursesList.value = data.docs.map(doc => ({ ...doc.data(), id: doc.id }));
  loading.value = false;
};

onMounted(fetchCourses);

const addCourse = async () => {
  if (!newCourseName.value.trim()) return alert("សូមបញ្ចូលឈ្មោះវគ្គសិក្សា!");
  
  const exists = coursesList.value.some(c => c.name.toLowerCase() === newCourseName.value.trim().toLowerCase());
  if (exists) return alert("វគ្គសិក្សានេះមានរួចហើយ!");

  await addDoc(collection(db, "courses"), { name: newCourseName.value.trim() });
  newCourseName.value = "";
  fetchCourses();
};

const removeCourse = async (id, name) => {
  if (confirm(`តើអ្នកពិតជាចង់លុបវគ្គ "${name}" នេះមែនទេ?`)) {
    await deleteDoc(doc(db, "courses", id));
    fetchCourses();
  }
};

// --- អនុគមន៍ថ្មីសម្រាប់មុខងារកែប្រែវគ្គសិក្សា ---
const startEditCourse = (course) => {
  editingCourseId.value = course.id;
  editingCourseName.value = course.name;
};

const cancelEditCourse = () => {
  editingCourseId.value = null;
  editingCourseName.value = "";
};

const saveEditedCourse = async (id) => {
  if (!editingCourseName.value.trim()) return alert("ឈ្មោះវគ្គសិក្សាមិនអាចទទេបានទេ!");

  // ឆែកមើលក្រែងលោវាយឈ្មោះជាន់នឹងវគ្គផ្សេងដែលមានស្រាប់
  const exists = coursesList.value.some(c => c.id !== id && c.name.toLowerCase() === editingCourseName.value.trim().toLowerCase());
  if (exists) return alert("វគ្គសិក្សានេះមានរួចហើយ!");

  // ធ្វើការ Update ទៅកាន់ Firebase
  const courseRef = doc(db, "courses", id);
  await updateDoc(courseRef, { name: editingCourseName.value.trim() });

  editingCourseId.value = null;
  fetchCourses();
};
</script>

<template>
  <div class="animate-in fade-in duration-500 h-full flex flex-col">
    <div class="mb-8 border-b border-slate-200 pb-4">
      <h2 class="text-3xl font-black text-slate-800">ការកំណត់ប្រព័ន្ធ (Settings)</h2>
      <p class="text-slate-500 font-medium mt-2">គ្រប់គ្រងរូបរាង និងវគ្គសិក្សានៃប្រព័ន្ធរបស់អ្នក</p>
    </div>
    
    <div class="flex flex-col md:flex-row gap-8 flex-1">
      <div class="w-full md:w-72 space-y-2 shrink-0">
        <button @click="activeSettingTab = 'courses'" :class="['w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all font-bold', activeSettingTab === 'courses' ? `bg-slate-800 text-white shadow-lg` : 'text-slate-600 hover:bg-slate-100']"><BookOpen class="w-5 h-5" /> គ្រប់គ្រងវគ្គសិក្សា</button>
        <button @click="activeSettingTab = 'appearance'" :class="['w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all font-bold', activeSettingTab === 'appearance' ? `bg-slate-800 text-white shadow-lg` : 'text-slate-600 hover:bg-slate-100']"><Palette class="w-5 h-5" /> រូបរាង & រចនាប័ទ្ម</button>
        <button @click="activeSettingTab = 'security'" :class="['w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all font-bold', activeSettingTab === 'security' ? `bg-slate-800 text-white shadow-lg` : 'text-slate-600 hover:bg-slate-100']"><Shield class="w-5 h-5" /> គណនី & សុវត្ថិភាព</button>
      </div>

      <div class="flex-1 bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
        
        <div v-if="activeSettingTab === 'courses'" class="space-y-8 animate-in slide-in-from-right-4 duration-300">
          <div>
            <h3 class="text-xl font-black text-slate-800 mb-2 flex items-center gap-2"><BookOpen class="text-indigo-600" /> បញ្ជីវគ្គសិក្សា</h3>
            <p class="text-slate-500 font-medium mb-6 text-sm">វគ្គសិក្សាដែលបញ្ចូលទីនេះ នឹងបង្ហាញនៅលើផ្ទាំងចុះឈ្មោះសិស្ស។</p>
            
            <form @submit.prevent="addCourse" class="flex gap-3 mb-8">
              <input type="text" v-model="newCourseName" placeholder="វាយឈ្មោះវគ្គសិក្សាថ្មី..." class="flex-1 px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-indigo-500 focus:bg-white transition-all font-bold text-slate-700"/>
              <button type="submit" class="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3.5 rounded-2xl font-black flex items-center gap-2 shadow-md transition-colors">
                <Plus class="w-5 h-5" /> បន្ថែមវគ្គថ្មី
              </button>
            </form>

            <div class="bg-slate-50 rounded-3xl border border-slate-200 overflow-hidden shadow-inner">
              <div v-if="loading" class="p-8 text-center font-bold text-slate-400">កំពុងទាញទិន្នន័យ...</div>
              <div v-else-if="coursesList.length === 0" class="p-8 text-center font-bold text-slate-400">មិនទាន់មានវគ្គសិក្សាទេ សូមបញ្ចូលនៅខាងលើ។</div>
              
              <ul v-else class="divide-y divide-slate-200">
                <li v-for="course in coursesList" :key="course.id" class="flex items-center justify-between p-5 bg-white hover:bg-slate-50 transition-colors">
                  
                  <div v-if="editingCourseId === course.id" class="flex-1 flex items-center gap-3 mr-4">
                    <input type="text" v-model="editingCourseName" class="flex-1 px-4 py-2 border-2 border-indigo-400 rounded-xl outline-none focus:ring-2 focus:ring-indigo-200 font-bold text-slate-700" @keyup.enter="saveEditedCourse(course.id)" autofocus />
                    <button @click="saveEditedCourse(course.id)" class="p-2.5 bg-emerald-500 text-white rounded-xl hover:bg-emerald-600 transition-colors shadow-sm" title="រក្សាទុក">
                      <Check class="w-5 h-5" />
                    </button>
                    <button @click="cancelEditCourse" class="p-2.5 bg-slate-200 text-slate-700 rounded-xl hover:bg-slate-300 transition-colors shadow-sm" title="បោះបង់">
                      <X class="w-5 h-5" />
                    </button>
                  </div>
                  
                  <template v-else>
                    <span class="font-black text-lg text-slate-700">{{ course.name }}</span>
                    <div class="flex items-center gap-2">
                      <button @click="startEditCourse(course)" class="p-2.5 text-blue-500 hover:text-blue-700 hover:bg-blue-50 rounded-xl transition-colors shadow-sm" title="កែប្រែឈ្មោះវគ្គ">
                        <Edit2 class="w-5 h-5" />
                      </button>
                      <button @click="removeCourse(course.id, course.name)" class="p-2.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors shadow-sm" title="លុបវគ្គចោល">
                        <Trash2 class="w-5 h-5" />
                      </button>
                    </div>
                  </template>

                </li>
              </ul>
            </div>
          </div>
        </div>

        <div v-if="activeSettingTab === 'appearance'" class="space-y-10 animate-in slide-in-from-right-4 duration-300">
          <div>
            <h3 class="text-xl font-black text-slate-800 mb-2 flex items-center gap-2"><Palette class="text-indigo-600" /> ពណ៌ផ្ទៃខាងក្រោយ</h3>
            <div class="grid grid-cols-2 md:grid-cols-3 gap-4 mt-6">
              <div v-for="bg in bgColors" :key="bg.id" @click="changeAppBackground(bg.hex)" class="flex flex-col items-center gap-3 p-5 rounded-3xl border-2 border-slate-100 cursor-pointer hover:border-indigo-400 hover:shadow-lg transition-all bg-white">
                <div :style="{ backgroundColor: bg.hex }" class="w-14 h-14 rounded-full shadow-inner border border-slate-200"></div>
                <span class="font-black text-slate-700 text-sm text-center">{{ bg.name }}</span>
              </div>
            </div>
          </div>
        </div>

        <div v-if="activeSettingTab === 'security'" class="flex flex-col items-center justify-center h-64 text-center">
          <Shield class="w-16 h-16 text-slate-200 mb-4" />
          <h3 class="text-xl font-bold text-slate-400">មុខងារនេះកំពុងស្ថិតក្នុងការអភិវឌ្ឍន៍...</h3>
        </div>

      </div>
    </div>
  </div>
</template>