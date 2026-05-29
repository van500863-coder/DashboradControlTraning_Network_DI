<script setup>
import { ref } from 'vue';
import Dashboard from './components/Dashboard.vue';
import Courses from './components/Courses.vue';
import Certificate from './components/Certificate.vue';
import Settings from './components/Settings.vue';
import { GraduationCap, LayoutDashboard, Award, Settings as SettingsIcon, BookOpen } from 'lucide-vue-next';

const activeTab = ref('dashboard');
</script>

<template>
  <div class="flex h-screen overflow-hidden transition-colors duration-500">
    
    <aside class="w-64 bg-white border-r border-slate-200 hidden md:flex flex-col print:hidden z-10 shadow-sm">
      <div class="h-16 flex items-center px-6 border-b border-slate-100">
        <GraduationCap class="w-6 h-6 text-indigo-600 mr-2"/>
        <h1 class="text-xl font-black text-slate-800">EduManage</h1>
      </div>
      <nav class="flex-1 p-4 space-y-2">
        <button @click="activeTab = 'dashboard'" :class="['w-full flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all font-bold text-sm', activeTab === 'dashboard' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50 hover:text-indigo-600']">
          <LayoutDashboard class="w-5 h-5"/> ផ្ទាំងគ្រប់គ្រង
        </button>
        
        <button @click="activeTab = 'courses'" :class="['w-full flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all font-bold text-sm', activeTab === 'courses' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50 hover:text-indigo-600']">
          <BookOpen class="w-5 h-5"/> វគ្គសិក្សា
        </button>

        <button @click="activeTab = 'certificates'" :class="['w-full flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all font-bold text-sm', activeTab === 'certificates' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50 hover:text-indigo-600']">
          <Award class="w-5 h-5"/> វិញ្ញាបនបត្រ
        </button>
        
        <button @click="activeTab = 'settings'" :class="['w-full flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all font-bold text-sm', activeTab === 'settings' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50 hover:text-indigo-600']">
          <SettingsIcon class="w-5 h-5"/> ការកំណត់
        </button>
      </nav>
    </aside>

    <main class="flex-1 flex flex-col h-screen overflow-y-auto p-6 md:p-8 relative">
      <Dashboard v-if="activeTab === 'dashboard'" />
      <Courses v-if="activeTab === 'courses'" />
      <Certificate v-if="activeTab === 'certificates'" />
      <Settings v-if="activeTab === 'settings'" />
    </main>

  </div>
</template>