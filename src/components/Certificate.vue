<script setup>
import { ref, onMounted } from 'vue';
import { db } from '../firebase';
import { collection, getDocs } from 'firebase/firestore';
import { Award, Printer, X, Image as ImageIcon, Move } from 'lucide-vue-next';

const students = ref([]);
const selectedStudent = ref(null);
const isModalOpen = ref(false);
const photoUrl = ref(null);
const position = ref({ x: 0, y: 0 });
const scale = ref(1);
const isDragging = ref(false);
const startPos = ref({ x: 0, y: 0 });

onMounted(async () => {
  const data = await getDocs(collection(db, "students"));
  students.value = data.docs.map(doc => ({ ...doc.data(), id: doc.id }));
});

const openCert = (student) => {
  selectedStudent.value = student;
  photoUrl.value = null;
  position.value = { x: 0, y: 0 };
  scale.value = 1;
  isModalOpen.value = true;
};

const getCertificateGrade = (score) => {
  const s = Number(score);
  if (score === "" || score === null || score === undefined || isNaN(s)) return "N/A";
  if (s >= 90) return "A (EXCELLENT)";
  if (s >= 80) return "B (VERY GOOD)";
  if (s >= 70) return "C (GOOD)";
  if (s >= 60) return "D (FAIR)";
  if (s >= 50) return "E (POOR)";
  return "F (FAIL)";
};

const printCertificate = () => { 
  if (!selectedStudent.value) return;
  const originalTitle = document.title;
  const courseName = selectedStudent.value.course || 'វិញ្ញាបនបត្រ';
  const studentName = selectedStudent.value.name || 'សិស្ស';
  document.title = `${courseName} - ${studentName}`;
  window.print(); 
  document.title = originalTitle;
};

const handlePhotoUpload = (event) => {
  const file = event.target.files[0];
  if (file) {
    photoUrl.value = URL.createObjectURL(file);
    position.value = { x: 0, y: 0 };
    scale.value = 1;
  }
};

const startDrag = (e) => {
  if (!photoUrl.value) return;
  isDragging.value = true;
  startPos.value = { x: e.clientX - position.value.x, y: e.clientY - position.value.y };
};
const onDrag = (e) => {
  if (!isDragging.value) return;
  position.value = { x: e.clientX - startPos.value.x, y: e.clientY - startPos.value.y };
};
const stopDrag = () => { isDragging.value = false; };
</script>

<template>
  <div class="space-y-6 animate-in fade-in duration-500 print:hidden">
    <div class="bg-white rounded-3xl shadow-sm border border-slate-100 p-6">
      <h2 class="text-2xl font-black text-slate-800 mb-6 flex items-center gap-2 border-b border-slate-100 pb-4">
        <Award class="text-yellow-500" /> បញ្ជីចេញវិញ្ញាបនបត្រ
      </h2>
      <table class="w-full text-left border-collapse">
        <thead class="bg-slate-50 text-slate-500 text-xs uppercase font-bold">
          <tr>
            <th class="py-4 px-4 border-b border-slate-100">ឈ្មោះសិស្ស</th>
            <th class="py-4 px-4 border-b border-slate-100 text-center">ពិន្ទុ</th>
            <th class="py-4 px-4 border-b border-slate-100 text-right">សកម្មភាព</th>
          </tr>
        </thead>
        <tbody class="text-sm">
          <tr v-for="student in students" :key="student.id" class="border-b border-slate-50 hover:bg-slate-50 transition-colors">
            <td class="py-4 px-4 font-black text-slate-800">
              {{ student.name }}
              <span class="block text-xs font-bold text-slate-400 mt-1">{{ student.course }}</span>
            </td>
            <td class="py-4 px-4 text-center">
              <span class="bg-blue-100 text-blue-800 px-3 py-1 rounded-lg font-black text-xs border border-blue-200 shadow-sm">{{ student.score !== undefined && student.score !== "" ? student.score : 'N/A' }}</span>
            </td>
            <td class="py-4 px-4 text-right">
              <button @click="openCert(student)" class="bg-indigo-600 text-white px-4 py-2 rounded-xl font-bold hover:bg-indigo-700 transition-colors shadow-md">
                មើល & ព្រីន
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <div id="cert-modal" v-if="isModalOpen" class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/90 backdrop-blur-sm p-8 overflow-auto print:p-0 print:overflow-hidden">
    
    <div class="fixed top-6 right-6 flex gap-4 print:hidden z-[60]">
      <button @click="printCertificate" class="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl shadow-lg flex items-center gap-2 font-bold transition-all">
        <Printer class="w-5 h-5"/> ព្រីនឯកសារ A4
      </button>
      <button @click="isModalOpen = false" class="bg-white hover:bg-red-50 p-2.5 rounded-xl shadow-lg text-slate-600 hover:text-red-500 transition-colors">
        <X class="w-6 h-6"/>
      </button>
    </div>

    <div id="cert-container" class="bg-white w-[1123px] h-[794px] shrink-0 relative p-10 shadow-2xl flex items-center justify-center mx-auto my-auto print:shadow-none print:m-0">
      
      <div class="w-full h-full border-[12px] border-double border-yellow-600 p-2 flex flex-col items-center justify-center relative bg-[url('https://www.transparenttextures.com/patterns/cream-paper.png')]">
        
        <div class="text-center w-full px-20 z-10 flex flex-col items-center justify-center h-full">
          
          <h1 class="text-[52px] font-black text-slate-800 mb-1 uppercase tracking-[0.25em]" style="font-family: 'Times New Roman', serif;">CERTIFICATE</h1>
          <h3 class="text-xl font-bold text-yellow-600 tracking-[0.2em] uppercase mb-8">of Completion</h3>
          
          <p class="text-slate-600 text-xl mb-4 italic" style="font-family: 'Times New Roman', serif;">This is proudly presented to</p>
          
          <h2 class="text-6xl font-bold text-slate-900 mb-6 border-b-2 border-slate-400 inline-block px-24 pb-3" style="font-family: 'Times New Roman', serif;">
            {{ selectedStudent?.name }}
          </h2>
          
          <p class="text-slate-700 text-lg mb-4 max-w-3xl mx-auto leading-relaxed">
            For successfully completing the rigorous training course in <br>
            <span class="font-bold text-slate-800 text-2xl block mt-2 mb-1">{{ selectedStudent?.course || 'General Program' }}</span> 
          </p>

          <div class="mb-6 text-base font-semibold text-slate-600 uppercase tracking-widest">
            With the Overall Grade of <br>
            <span class="text-2xl font-black text-indigo-900 mt-2 inline-block border-b-[3px] border-yellow-500 pb-1">
              {{ getCertificateGrade(selectedStudent?.score) }}
            </span>
          </div>

          <div class="flex justify-between items-end mt-4 px-12 w-full">
            
            <div class="text-center pb-2 w-1/3">
              <div class="w-56 border-b-[3px] border-slate-800 mb-3 mx-auto"></div>
              <p class="font-bold text-slate-800 uppercase text-sm tracking-wider">Date of Issue</p>
            </div>
            
            <div class="relative group flex flex-col items-center z-30 w-1/3">
              <div 
                class="relative w-[100px] h-[150px] border-[3px] border-slate-300 flex items-center justify-center bg-white overflow-hidden shadow-sm"
                :class="{ 'cursor-grab hover:shadow-md': photoUrl, 'cursor-grabbing': isDragging }"
                @mousedown="startDrag" @mousemove="onDrag" @mouseup="stopDrag" @mouseleave="stopDrag"
              >
                <img v-if="photoUrl" :src="photoUrl" draggable="false" class="absolute pointer-events-none max-w-none origin-center" :style="{ width: '100%', height: '100%', objectFit: 'cover', transform: `translate(${position.x}px, ${position.y}px) scale(${scale})` }"/>
                <div v-else class="text-slate-400 text-sm font-bold text-center leading-tight">រូបថត<br>៤x៦</div>
                <label v-if="!photoUrl" class="absolute inset-0 bg-black/60 text-white flex-col items-center justify-center opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity hide-on-print flex">
                  <ImageIcon class="w-6 h-6 mb-1" />
                  <span class="text-xs font-bold">បញ្ចូលរូប</span>
                  <input type="file" accept="image/*" class="hidden" @change="handlePhotoUpload" />
                </label>
              </div>
              
              <div v-if="photoUrl" class="hide-on-print absolute -bottom-16 w-[180px] bg-white p-3 rounded-xl shadow-xl border border-slate-200 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <div class="flex items-center gap-2">
                  <input type="range" min="0.5" max="3" step="0.05" v-model="scale" class="flex-1 w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer" />
                </div>
                <label class="text-xs text-center text-blue-600 font-bold cursor-pointer hover:underline mt-1">
                  + ប្តូររូបថត <input type="file" accept="image/*" class="hidden" @change="handlePhotoUpload" />
                </label>
              </div>
              <div v-if="photoUrl" class="hide-on-print absolute -top-3 -right-3 bg-white p-1.5 rounded-full shadow-md text-slate-400 pointer-events-none">
                <Move class="w-4 h-4" />
              </div>
            </div>

            <div class="text-center pb-2 w-1/3">
              <div class="w-56 border-b-[3px] border-slate-800 mb-3 mx-auto"></div>
              <p class="font-bold text-slate-800 uppercase text-sm tracking-wider">Trainer Signature</p>
            </div>

          </div>

        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
@media print { 
  /* បង្ខំឱ្យលាក់រាល់ Control ទាំងអស់ពេល Print */
  .hide-on-print, .print\:hidden {
    display: none !important;
  }

  @page { 
    size: A4 landscape; 
    margin: 0 !important; 
  } 

  html, body { 
    width: 100% !important; 
    height: 100% !important; 
    margin: 0 !important; 
    padding: 0 !important; 
    overflow: hidden !important; 
    -webkit-print-color-adjust: exact !important; 
    print-color-adjust: exact !important; 
    background-color: white !important;
  } 

  /* ធ្វើឱ្យ Modal លាតពេញទំហំក្រដាស ហើយនៅចំកណ្តាលជានិច្ច */
  #cert-modal { 
    position: fixed !important; 
    inset: 0 !important;
    width: 100vw !important; 
    height: 100vh !important; 
    background: white !important; 
    margin: 0 !important; 
    padding: 0 !important; 
    overflow: hidden !important; 
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    z-index: 9999 !important;
  }

  #cert-container { 
    width: 297mm !important; 
    height: 210mm !important; 
    /* កែសម្រួល Padding ឱ្យស្មើគ្នាលើក្រោមឆ្វេងស្តាំ ដើម្បីឱ្យគែមពណ៌មាសនៅកណ្តាលល្អ */
    padding: 12mm 15mm !important; 
    margin: 0 !important; 
    border: none !important; 
    box-shadow: none !important; 
    box-sizing: border-box !important;
    transform: none !important;
  }
}
</style>
